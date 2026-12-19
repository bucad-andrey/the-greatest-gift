import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

import {
  PRAYER_LINES,
  STORY_SCENES,
  getActiveCaptionIndex,
  getSceneCaptions,
} from "../src/lib/storyConfig.ts";
import {
  AudioManager,
  BGM_BASE_VOLUME,
  BGM_DUCK_VOLUME,
  FADE_MS,
  SOUNDTRACK_PATH,
  audioManager,
} from "../src/lib/audioManager.ts";
import {
  importWhisperDirectory,
  normalizeWhisperSegments,
} from "../scripts/import-whisper.mjs";

const execFileAsync = promisify(execFile);
const ROOT_DIR = process.cwd();

const EXPECTED_AUDIO_FILES = [
  "soundtrack.mp3",
  "vo-01-greeting.mp3",
  "vo-02-sender.mp3",
  "vo-03-birth.mp3",
  "vo-04-reason.mp3",
  "vo-05-perfect-gift.mp3",
  "vo-06-eternal-life.mp3",
  "vo-07-receive.mp3",
  "vo-08-prayer.mp3",
];

const AUDIO_BUNDLE_MAX_BYTES = 350 * 1024;

/**
 * Strips single-line and block comments from source text so invariant checks
 * target executable code rather than explanatory comments.
 */
function stripJsComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
}

describe("transcripts.json and getSceneCaptions contract", () => {
  it("contains valid, monotonic, non-overlapping cues for Scenes 1..8", async () => {
    const raw = await readFile(
      path.join(ROOT_DIR, "src", "data", "transcripts.json"),
      "utf8",
    );
    const transcripts = JSON.parse(raw);

    assert.equal(typeof transcripts, "object");
    assert.notEqual(transcripts, null);

    const expectedKeys = ["1", "2", "3", "4", "5", "6", "7", "8"];
    assert.deepEqual(Object.keys(transcripts).sort(), expectedKeys);

    for (const scene of STORY_SCENES) {
      const key = String(scene.id);
      const cues = transcripts[key];

      assert.ok(Array.isArray(cues), `Scene ${key} cues must be an array`);
      if (scene.id === 8) {
        assert.equal(
          cues.length,
          4,
          "Scene 8 must have exactly 4 cues matching PRAYER_LINES",
        );
      } else {
        assert.ok(
          cues.length >= 2 && cues.length <= 3,
          `Scene ${key} must have 2-3 subtitle cues (got ${cues.length})`,
        );
      }

      let prevEndMs = 0;
      for (let idx = 0; idx < cues.length; idx += 1) {
        const cue = cues[idx];
        assert.equal(typeof cue.text, "string");
        assert.ok(
          cue.text.trim().length > 0,
          `Scene ${key} cue ${idx} text must be non-empty`,
        );
        assert.ok(
          Number.isFinite(cue.startMs) && cue.startMs >= 0,
          `Scene ${key} cue ${idx} startMs must be >= 0`,
        );
        assert.ok(
          Number.isFinite(cue.endMs) && cue.endMs > cue.startMs,
          `Scene ${key} cue ${idx} endMs must be > startMs`,
        );
        assert.ok(
          cue.startMs >= prevEndMs,
          `Scene ${key} cue ${idx} startMs (${cue.startMs}) must be >= prevEndMs (${prevEndMs})`,
        );
        prevEndMs = cue.endMs;
      }

      if (scene.id === 8) {
        assert.equal(PRAYER_LINES.length, 4);
        cues.forEach((cue, idx) => {
          assert.equal(
            cue.text,
            PRAYER_LINES[idx],
            `Scene 8 cue ${idx} must match PRAYER_LINES[${idx}] verbatim`,
          );
        });
      }

      assert.deepEqual(getSceneCaptions(scene.id), cues);
    }

    assert.deepEqual(getSceneCaptions(99), []);
  });
});

describe("getActiveCaptionIndex contract", () => {
  const sampleCues = [
    { text: "Cue 0", startMs: 500, endMs: 2000 },
    { text: "Cue 1", startMs: 2000, endMs: 3500 },
    { text: "Cue 2", startMs: 4000, endMs: 6000 },
  ];

  it("returns -1 for empty cues, negative, non-finite, pre-start, gaps, and post-end", () => {
    assert.equal(getActiveCaptionIndex([], 0), -1);
    assert.equal(getActiveCaptionIndex([], 1000), -1);

    assert.equal(getActiveCaptionIndex(sampleCues, -1), -1);
    assert.equal(getActiveCaptionIndex(sampleCues, -500), -1);
    assert.equal(getActiveCaptionIndex(sampleCues, Number.NaN), -1);
    assert.equal(getActiveCaptionIndex(sampleCues, Number.POSITIVE_INFINITY), -1);

    assert.equal(getActiveCaptionIndex(sampleCues, 0), -1);
    assert.equal(getActiveCaptionIndex(sampleCues, 499), -1);

    assert.equal(getActiveCaptionIndex(sampleCues, 3500), -1);
    assert.equal(getActiveCaptionIndex(sampleCues, 3750), -1);
    assert.equal(getActiveCaptionIndex(sampleCues, 3999), -1);

    assert.equal(getActiveCaptionIndex(sampleCues, 6000), -1);
    assert.equal(getActiveCaptionIndex(sampleCues, 9000), -1);
  });

  it("resolves half-open [startMs, endMs) boundaries cleanly", () => {
    assert.equal(getActiveCaptionIndex(sampleCues, 500), 0);
    assert.equal(getActiveCaptionIndex(sampleCues, 1250), 0);
    assert.equal(getActiveCaptionIndex(sampleCues, 1999), 0);

    assert.equal(getActiveCaptionIndex(sampleCues, 2000), 1);
    assert.equal(getActiveCaptionIndex(sampleCues, 3499), 1);

    assert.equal(getActiveCaptionIndex(sampleCues, 4000), 2);
    assert.equal(getActiveCaptionIndex(sampleCues, 5999), 2);
  });
});

describe("scripts/import-whisper.mjs conversion pipeline", () => {
  it("normalizes Whisper segments from seconds to monotonic ms and cleans whitespace", () => {
    assert.equal(typeof normalizeWhisperSegments, "function");

    const normalized = normalizeWhisperSegments({
      segments: [
        { start: 0.0, end: 2.456, text: "  Merry   Christmas! \n" },
        { start: 2.46, end: 2.9, text: "   \t  " },
        { start: 2.1, end: 4.8, text: "A\tseason   of hope." },
        { start: 4.8, end: 4.8, text: "Minimum width clamp" },
      ],
    });

    assert.deepEqual(normalized, [
      { text: "Merry Christmas!", startMs: 0, endMs: 2456 },
      { text: "A season of hope.", startMs: 2456, endMs: 4800 },
      { text: "Minimum width clamp", startMs: 4800, endMs: 4801 },
    ]);

    assert.throws(() => {
      normalizeWhisperSegments({
        segments: [{ start: "not-a-number", end: 1.5, text: "Invalid" }],
      });
    });
  });

  it("imports an 8-scene temporary Whisper JSON directory via CLI", async () => {
    assert.equal(typeof importWhisperDirectory, "function");

    const tmpDir = await mkdtemp(path.join(os.tmpdir(), "gospel-whisper-"));
    try {
      const inputDir = path.join(tmpDir, "whisper");
      const outPath = path.join(tmpDir, "transcripts.out.json");
      await mkdir(inputDir, { recursive: true });

      const fixtures = [
        ["vo-01-greeting.json", [{ start: 0.0, end: 2.4, text: "  Merry   Christmas. " }, { start: 2.2, end: 5.0, text: "Welcome to this gift." }]],
        ["vo-02-sender.json", [{ start: 0.0, end: 3.0, text: "Someone sent you this gift." }, { start: 3.0, end: 6.0, text: "You are special to them." }]],
        ["vo-03-birth.json", [{ start: 0.0, end: 3.0, text: "Under a starry sky." }, { start: 3.1, end: 6.0, text: "Hope entered the world." }]],
        ["vo-04-reason.json", [{ start: 0.0, end: 2.5, text: "The true reason." }, { start: 2.5, end: 5.0, text: "The birth of Jesus." }]],
        ["vo-05-perfect-gift.json", [{ start: 0.0, end: 2.5, text: "He is the Perfect Gift." }, { start: 2.5, end: 5.0, text: "Given out of love." }]],
        ["vo-06-eternal-life.json", [{ start: 0.0, end: 3.0, text: "The gift of eternal life." }, { start: 3.0, end: 6.0, text: "Peace that never ends." }]],
        ["vo-07-receive.json", [{ start: 0.0, end: 2.5, text: "Just open your heart." }, { start: 2.5, end: 5.0, text: "And receive the gift." }]],
        ["vo-08-prayer.json", [
          { start: 0.0, end: 2.0, text: PRAYER_LINES[0] },
          { start: 2.0, end: 4.0, text: PRAYER_LINES[1] },
          { start: 4.0, end: 6.0, text: PRAYER_LINES[2] },
          { start: 6.0, end: 8.0, text: PRAYER_LINES[3] },
        ]],
      ];

      await Promise.all(
        fixtures.map(([filename, segments]) =>
          writeFile(
            path.join(inputDir, filename),
            JSON.stringify({ segments }, null, 2),
            "utf8",
          ),
        ),
      );

      await execFileAsync(
        process.execPath,
        [
          path.join(ROOT_DIR, "scripts", "import-whisper.mjs"),
          "--input",
          inputDir,
          "--out",
          outPath,
        ],
        { cwd: ROOT_DIR },
      );

      const generated = JSON.parse(await readFile(outPath, "utf8"));
      assert.deepEqual(
        Object.keys(generated).sort(),
        ["1", "2", "3", "4", "5", "6", "7", "8"],
      );

      // Scene 1 checks whitespace + overlap clamping (2.2s clamped to 2400ms)
      assert.deepEqual(generated["1"], [
        { text: "Merry Christmas.", startMs: 0, endMs: 2400 },
        { text: "Welcome to this gift.", startMs: 2400, endMs: 5000 },
      ]);
      assert.equal(generated["8"].length, 4);
    } finally {
      await rm(tmpDir, { recursive: true, force: true });
    }
  });
});

describe("placeholder MP3 assets in public/audio/", () => {
  it("has all 9 non-empty MP3 files totaling strictly under 350 KB", async () => {
    const audioDir = path.join(ROOT_DIR, "public", "audio");
    let totalBytes = 0;

    for (const filename of EXPECTED_AUDIO_FILES) {
      const fileStat = await stat(path.join(audioDir, filename));
      assert.ok(fileStat.isFile(), `${filename} must be a regular file`);
      assert.ok(fileStat.size > 0, `${filename} must be > 0 bytes`);
      totalBytes += fileStat.size;
    }

    assert.ok(
      totalBytes < AUDIO_BUNDLE_MAX_BYTES,
      `Combined public/audio/*.mp3 size (${totalBytes} bytes) must be < ${AUDIO_BUNDLE_MAX_BYTES} bytes`,
    );
  });
});

describe("audioManager.ts SSR safety, exports, and structural invariants", () => {
  it("exports expected constants, singleton, and SSR-safe methods without executing new Howl on import", () => {
    assert.equal(BGM_BASE_VOLUME, 0.35);
    assert.equal(BGM_DUCK_VOLUME, 0.18);
    assert.equal(FADE_MS, 350);
    assert.equal(SOUNDTRACK_PATH, "/audio/soundtrack.mp3");
    assert.ok(audioManager instanceof AudioManager);

    const requiredMethods = [
      "unlockAndStartBgm",
      "playScene",
      "preloadScene",
      "pause",
      "resume",
      "setMuted",
      "getVoicePositionMs",
      "getVoiceDurationMs",
      "stopVoice",
      "swellBgm",
      "replayCurrentScene",
      "dispose",
    ];

    for (const method of requiredMethods) {
      assert.equal(
        typeof audioManager[method],
        "function",
        `audioManager.${method} must be a function`,
      );
    }

    // Node SSR environment (typeof window === "undefined") must remain safe and side-effect free.
    assert.equal(typeof window, "undefined");
    assert.doesNotThrow(() => {
      audioManager.preloadScene(1);
      audioManager.unlockAndStartBgm();
      audioManager.playScene(1);
      audioManager.pause();
      audioManager.resume();
      audioManager.setMuted(true);
      audioManager.setMuted(false);
      audioManager.stopVoice();
      audioManager.swellBgm();
      audioManager.replayCurrentScene();
      audioManager.dispose();
    });
    assert.equal(audioManager.getVoicePositionMs(), 0);
    assert.equal(audioManager.getVoiceDurationMs(), 0);
  });

  it("enforces SSR guards, coalesced BGM tracking, mid-prayer stop, and error eviction in audioManager.ts", async () => {
    const raw = await readFile(
      path.join(ROOT_DIR, "src", "lib", "audioManager.ts"),
      "utf8",
    );
    const code = stripJsComments(raw);

    assert.match(code, /typeof\s+window\s*[!=]==\s*["']undefined["']/);
    assert.ok(code.includes("targetBgmVolume"));
    assert.ok(code.includes("stopVoice()"));
    assert.ok(code.includes("onloaderror"));
  });
});

describe("StoryPlayer.tsx and docs/SCRIPT.md Day 2 invariants", () => {
  it("wires audioManager cleanly in StoryPlayer.tsx while preserving pre-tap & Scene 8 gate invariants", async () => {
    const raw = await readFile(
      path.join(ROOT_DIR, "src", "components", "story", "StoryPlayer.tsx"),
      "utf8",
    );
    const code = stripJsComments(raw);

    // Zero direct Howl instantiation or raw /audio/ fetch inside StoryPlayer
    assert.doesNotMatch(
      code,
      /new\s+Howl\s*\(/,
      "StoryPlayer.tsx must delegate Howl instantiation to audioManager.ts",
    );
    assert.doesNotMatch(
      code,
      /fetch\s*\([^)]*\/audio\//,
      "StoryPlayer.tsx must not fetch /audio/ directly",
    );

    // Gift-open audio unlock
    assert.match(
      code,
      /handleOpenGift[\s\S]*?audioManager\.unlockAndStartBgm\s*\(/,
      "unlockAndStartBgm() must run inside handleOpenGift",
    );

    // Audio lifecycle & controls
    assert.ok(code.includes("audioManager.playScene("));
    assert.ok(code.includes("audioManager.preloadScene("));
    assert.ok(code.includes("audioManager.pause("));
    assert.ok(code.includes("audioManager.resume("));
    assert.ok(code.includes("audioManager.setMuted("));
    assert.ok(code.includes("audioManager.getVoicePositionMs("));
    assert.ok(code.includes("audioManager.getVoiceDurationMs("));
    assert.ok(code.includes("audioManager.swellBgm("));
    assert.ok(code.includes("audioManager.replayCurrentScene("));
    assert.ok(code.includes("audioManager.dispose("));

    // Visibility auto-pause
    assert.ok(code.includes("visibilitychange"));
    assert.ok(code.includes("visibilityState"));

    // Captions & Scene 8 highlight + gate
    assert.ok(code.includes("getSceneCaptions("));
    assert.ok(code.includes("getActiveCaptionIndex("));
    assert.ok(code.includes('data-testid="live-caption"'));
    assert.ok(code.includes('role="status"'));
    assert.ok(code.includes('aria-live="polite"'));
    assert.ok((await readFile("src/components/story/scenes/Scene8Prayer.tsx", "utf8")).includes("data-active="));
    assert.ok((await readFile("src/components/story/scenes/Scene8Prayer.tsx", "utf8")).includes("Amen, I Prayed This"));
    assert.ok((await readFile("src/components/story/scenes/Scene8Prayer.tsx", "utf8")).includes("Read again"));
    assert.match(code, /goNext[\s\S]*?currentScene\.id\s*===\s*8[\s\S]*?return/);
  });

  it("includes all 8 scenes, English & Taglish labels, universal Scene 2 phrasing, and PRAYER_LINES in docs/SCRIPT.md", async () => {
    const scriptMd = await readFile(
      path.join(ROOT_DIR, "docs", "SCRIPT.md"),
      "utf8",
    );

    const expectedAudioSlugs = [
      "vo-01-greeting",
      "vo-02-sender",
      "vo-03-birth",
      "vo-04-reason",
      "vo-05-perfect-gift",
      "vo-06-eternal-life",
      "vo-07-receive",
      "vo-08-prayer",
    ];

    for (const slug of expectedAudioSlugs) {
      assert.ok(
        scriptMd.includes(slug),
        `docs/SCRIPT.md must reference ${slug}`,
      );
    }

    assert.match(scriptMd, /Primary\s*\([^)]*English[^)]*\)/i);
    assert.match(scriptMd, /Alternative\s*\([^)]*Taglish[^)]*\)/i);
    assert.ok(
      scriptMd.includes(
        "Someone sent you this gift because you are very special to them",
      ),
      "docs/SCRIPT.md Scene 2 must use universal sender phrasing",
    );

    for (const line of PRAYER_LINES) {
      assert.ok(
        scriptMd.includes(line),
        `docs/SCRIPT.md must include exact PRAYER_LINES entry: ${line}`,
      );
    }
  });
});
