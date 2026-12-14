#!/usr/bin/env node

import { mkdir, readdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SCENE_IDS = ["1", "2", "3", "4", "5", "6", "7", "8"];
const DEFAULT_OUT_PATH = path.join("src", "data", "transcripts.json");

function parseFiniteSeconds(value, fieldName, index) {
  if (
    value === null ||
    value === undefined ||
    value === "" ||
    typeof value === "boolean"
  ) {
    throw new Error(
      `Invalid Whisper segment[${index}].${fieldName}: expected a finite number, got ${String(value)}.`,
    );
  }
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) {
    throw new Error(
      `Invalid Whisper segment[${index}].${fieldName}: expected a finite number, got ${String(value)}.`,
    );
  }
  return numeric;
}

/**
 * Converts OpenAI Whisper / faster-whisper output ({ segments: [...] } or segment[])
 * into validated, monotonic, non-overlapping CaptionCue[] in integer milliseconds.
 */
export function normalizeWhisperSegments(payload) {
  const segments = Array.isArray(payload) ? payload : payload?.segments;
  if (!Array.isArray(segments)) {
    throw new Error(
      "Invalid Whisper payload: expected an array or an object with a `segments` array.",
    );
  }

  const cues = [];
  let prevEndMs = 0;

  for (let i = 0; i < segments.length; i += 1) {
    const seg = segments[i];
    if (!seg || typeof seg !== "object") {
      throw new Error(`Invalid Whisper segment[${i}]: expected an object.`);
    }

    const startSec = parseFiniteSeconds(seg.start, "start", i);
    const endSec = parseFiniteSeconds(seg.end, "end", i);

    const text = String(seg.text ?? "")
      .trim()
      .replace(/\s+/g, " ");
    if (!text) {
      continue;
    }

    const rawStartMs = Math.max(0, Math.round(startSec * 1000));
    const rawEndMs = Math.round(endSec * 1000);
    const startMs = Math.max(rawStartMs, prevEndMs);
    const endMs = Math.max(startMs + 1, rawEndMs);

    cues.push({ text, startMs, endMs });
    prevEndMs = endMs;
  }

  return cues;
}

function extractSceneIdFromKeyOrFilename(name) {
  const base = path.basename(name, path.extname(name)).trim().toLowerCase();
  const patterns = [
    /^vo-0?([1-8])(?:[-_].*)?$/,
    /^scene-0?([1-8])(?:[-_].*)?$/,
    /^0?([1-8])$/,
  ];

  for (const pattern of patterns) {
    const match = base.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return null;
}

function validateTranscriptMap(transcripts) {
  const validated = {};

  for (const sceneId of SCENE_IDS) {
    const cues = transcripts[sceneId];
    if (!Array.isArray(cues) || cues.length === 0) {
      throw new Error(
        `Missing or empty caption cues for scene "${sceneId}". All scenes 1..8 must be present.`,
      );
    }

    let prevEndMs = 0;
    for (let i = 0; i < cues.length; i += 1) {
      const cue = cues[i];
      if (!cue || typeof cue !== "object") {
        throw new Error(`Scene "${sceneId}" cue[${i}] must be an object.`);
      }
      if (typeof cue.text !== "string" || cue.text.trim().length === 0) {
        throw new Error(`Scene "${sceneId}" cue[${i}].text must be non-empty.`);
      }
      if (!Number.isInteger(cue.startMs) || cue.startMs < 0) {
        throw new Error(
          `Scene "${sceneId}" cue[${i}].startMs must be a non-negative integer.`,
        );
      }
      if (!Number.isInteger(cue.endMs) || cue.endMs <= cue.startMs) {
        throw new Error(
          `Scene "${sceneId}" cue[${i}].endMs must be an integer > startMs.`,
        );
      }
      if (i > 0 && cue.startMs < prevEndMs) {
        throw new Error(
          `Scene "${sceneId}" cue[${i}] overlaps previous cue (${cue.startMs} < ${prevEndMs}).`,
        );
      }
      prevEndMs = cue.endMs;
    }

    validated[sceneId] = cues;
  }

  return validated;
}

async function readJsonFile(filePath) {
  const raw = await readFile(filePath, "utf8");
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(
      `Failed to parse JSON in "${filePath}": ${err instanceof Error ? err.message : String(err)}`,
    );
  }
}

async function loadInputsFromPath(inputPath) {
  const resolved = path.resolve(inputPath);
  const info = await stat(resolved);

  if (info.isFile()) {
    const parsed = await readJsonFile(resolved);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error(
        `Manifest file "${resolved}" must be a JSON object keyed by "1".."8" or "vo-01".."vo-08".`,
      );
    }

    const mapped = {};
    for (const [key, value] of Object.entries(parsed)) {
      const sceneId = extractSceneIdFromKeyOrFilename(key);
      if (!sceneId) {
        continue;
      }
      mapped[sceneId] = normalizeWhisperSegments(value);
    }
    return mapped;
  }

  if (!info.isDirectory()) {
    throw new Error(`Input path "${resolved}" is neither a file nor a directory.`);
  }

  const entries = await readdir(resolved, { withFileTypes: true });
  const jsonFiles = entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".json"))
    .map((entry) => entry.name)
    .sort();

  const mapped = {};
  for (const fileName of jsonFiles) {
    const sceneId = extractSceneIdFromKeyOrFilename(fileName);
    if (!sceneId) {
      continue;
    }
    const payload = await readJsonFile(path.join(resolved, fileName));
    mapped[sceneId] = normalizeWhisperSegments(payload);
  }

  return mapped;
}

/**
 * Reads Whisper JSON files from a directory or single manifest file, normalizes
 * cues into `CaptionCue[]`, validates scenes "1".."8", and writes `transcripts.json`.
 */
export async function importWhisperDirectory(options = {}) {
  const inputTarget = options.input ?? options.inputDir ?? options.inputPath;
  if (!inputTarget || typeof inputTarget !== "string") {
    throw new Error("importWhisperDirectory requires `input` (or `inputDir`).");
  }

  const outPath = path.resolve(
    options.out ?? options.outPath ?? DEFAULT_OUT_PATH,
  );
  const merge = Boolean(options.merge);

  const imported = await loadInputsFromPath(inputTarget);
  let combined = {};

  if (merge) {
    try {
      const existing = await readJsonFile(outPath);
      if (existing && typeof existing === "object" && !Array.isArray(existing)) {
        combined = { ...existing };
      }
    } catch (err) {
      if (!(err && typeof err === "object" && "code" in err && err.code === "ENOENT")) {
        throw err;
      }
    }
  }

  for (const sceneId of SCENE_IDS) {
    if (sceneId in imported) {
      combined[sceneId] = imported[sceneId];
    }
  }

  const validated = validateTranscriptMap(combined);
  await mkdir(path.dirname(outPath), { recursive: true });
  await writeFile(outPath, `${JSON.stringify(validated, null, 2)}\n`, "utf8");

  return validated;
}

function parseCliArgs(argv) {
  let input = "";
  let out = DEFAULT_OUT_PATH;
  let merge = false;
  const positional = [];

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--input" || arg === "-i") {
      input = argv[++i] ?? "";
    } else if (arg === "--out" || arg === "-o") {
      out = argv[++i] ?? DEFAULT_OUT_PATH;
    } else if (arg === "--merge" || arg === "-m") {
      merge = true;
    } else if (arg === "--help" || arg === "-h") {
      return { help: true, input, out, merge };
    } else if (!arg.startsWith("-")) {
      positional.push(arg);
    } else {
      throw new Error(`Unknown CLI flag: ${arg}`);
    }
  }

  if (!input && positional[0]) {
    input = positional[0];
  }
  if (out === DEFAULT_OUT_PATH && positional[1]) {
    out = positional[1];
  }

  return { help: false, input, out, merge };
}

async function runCli() {
  const parsed = parseCliArgs(process.argv.slice(2));
  if (parsed.help || !parsed.input) {
    console.log(
      "Usage: node scripts/import-whisper.mjs --input <dirOrFile> [--out src/data/transcripts.json] [--merge]",
    );
    if (!parsed.help && !parsed.input) {
      process.exitCode = 1;
    }
    return;
  }

  const result = await importWhisperDirectory({
    input: parsed.input,
    out: parsed.out,
    merge: parsed.merge,
  });

  const totalCues = SCENE_IDS.reduce(
    (sum, id) => sum + result[id].length,
    0,
  );
  console.log(
    `Wrote ${totalCues} cues across 8 scenes to ${path.resolve(parsed.out)}`,
  );
}

const isDirectExecution =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isDirectExecution) {
  runCli().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exitCode = 1;
  });
}
