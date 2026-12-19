#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { mkdir, stat } from "node:fs/promises";
import path from "node:path";

const OUTPUT_DIR = path.resolve(process.cwd(), "public", "audio");
const MAX_TOTAL_BYTES = 350 * 1024;
const WINGET_FFMPEG_PATH =
  "C:\\Users\\andrey bucad\\AppData\\Local\\Microsoft\\WinGet\\Packages\\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\\ffmpeg-9.1-full_build\\bin\\ffmpeg.exe";

const ASSET_SPECS = [
  {
    filename: "soundtrack.mp3",
    role: "Soft 12s looping warm ambient sine-chord pad",
    durationSec: 12,
    buildFilter: (durationSec) => {
      const fadeOutStart = (durationSec - 1.2).toFixed(2);
      return (
        `aevalsrc=0.14*sin(2*PI*220*t)+0.11*sin(2*PI*277.18*t)+0.10*sin(2*PI*329.63*t)+0.06*sin(2*PI*440*t):s=24000:d=${durationSec},` +
        `lowpass=f=1100,afade=t=in:st=0:d=1.2,afade=t=out:st=${fadeOutStart}:d=1.2,volume=0.55`
      );
    },
  },
  {
    filename: "vo-01-greeting.mp3",
    role: "Scene 1 placeholder chime + soft room-tone tail",
    durationSec: 5,
    baseHz: 523.25,
    fifthHz: 783.99,
  },
  {
    filename: "vo-02-sender.mp3",
    role: "Scene 2 placeholder chime + soft room-tone tail",
    durationSec: 6,
    baseHz: 587.33,
    fifthHz: 880.0,
  },
  {
    filename: "vo-03-birth.mp3",
    role: "Scene 3 placeholder chime + soft room-tone tail",
    durationSec: 12,
    baseHz: 440.0,
    fifthHz: 659.25,
  },
  {
    filename: "vo-04-reason.mp3",
    role: "Scene 4 placeholder chime + soft room-tone tail",
    durationSec: 6,
    baseHz: 493.88,
    fifthHz: 739.99,
  },
  {
    filename: "vo-05-perfect-gift.mp3",
    role: "Scene 5 placeholder chime + soft room-tone tail",
    durationSec: 6,
    baseHz: 523.25,
    fifthHz: 783.99,
  },
  {
    filename: "vo-06-eternal-life.mp3",
    role: "Scene 6 placeholder chime + soft room-tone tail",
    durationSec: 8,
    baseHz: 587.33,
    fifthHz: 880.0,
  },
  {
    filename: "vo-07-receive.mp3",
    role: "Scene 7 placeholder chime + soft room-tone tail",
    durationSec: 6,
    baseHz: 659.25,
    fifthHz: 987.77,
  },
  {
    filename: "vo-08-prayer.mp3",
    role: "Scene 8 placeholder chime + 4x2s cue intervals",
    durationSec: 8,
    baseHz: 440.0,
    fifthHz: 659.25,
    cueStepSec: 2,
  },
  {
    filename: "joy-to-the-world.mp3",
    role: "Scene 3 Beat 5 Joy to the World descending bell melody chime",
    durationSec: 6,
    buildFilter: (durationSec) => {
      const notes = [
        [0.0, 523.25, 3.2], // C5
        [0.75, 493.88, 3.5], // B4
        [1.35, 440.0, 3.8], // A4
        [1.8, 392.0, 2.8], // G4
        [2.7, 349.23, 3.6], // F4
        [3.25, 329.63, 3.5], // E4
        [3.85, 293.66, 3.5], // D4
        [4.45, 261.63, 2.0], // C4
      ];
      const noteExprs = notes.map(([t0, hz, decay]) => {
        const dt = `(t-${t0.toFixed(2)})`;
        return `gte(t\\,${t0.toFixed(2)})*(1-exp(-80*${dt}))*exp(-${decay}*${dt})*(0.24*sin(2*PI*${hz}*${dt})+0.08*sin(2*PI*${(hz * 2).toFixed(2)}*${dt})+0.03*sin(2*PI*${(hz * 3).toFixed(2)}*${dt}))`;
      });
      const fadeOutStart = (durationSec - 0.6).toFixed(2);
      return (
        `aevalsrc=(${noteExprs.join("+")}):s=24000:d=${durationSec},` +
        `lowpass=f=2400,afade=t=in:st=0:d=0.02,afade=t=out:st=${fadeOutStart}:d=0.6,volume=0.85`
      );
    },
  },
];

function isExecutableFfmpeg(candidate) {
  if (!candidate) {
    return false;
  }
  const result = spawnSync(candidate, ["-version"], {
    stdio: "ignore",
    windowsHide: true,
  });
  return result.status === 0;
}

function resolveFfmpegPath() {
  const envPath = process.env.FFMPEG_PATH?.trim();
  if (envPath) {
    if (existsSync(envPath) && isExecutableFfmpeg(envPath)) {
      return envPath;
    }
    throw new Error(
      `FFMPEG_PATH is set to "${envPath}", but it is not executable.`,
    );
  }

  if (isExecutableFfmpeg("ffmpeg")) {
    return "ffmpeg";
  }

  if (existsSync(WINGET_FFMPEG_PATH) && isExecutableFfmpeg(WINGET_FFMPEG_PATH)) {
    return WINGET_FFMPEG_PATH;
  }

  throw new Error(
    "Unable to locate a working ffmpeg binary. Set FFMPEG_PATH or add ffmpeg to PATH.",
  );
}

function buildVoicePlaceholderFilter(spec) {
  const { durationSec, baseHz, fifthHz, cueStepSec } = spec;
  const fadeOutStart = (durationSec - 0.35).toFixed(2);

  if (cueStepSec) {
    // Gentle soft chimes at 0s, 2s, 4s, 6s to mark the 4 prayer cue intervals,
    // blended with a faint warm room-tone pad across the full 8s.
    const pulseExpr = `exp(-3.5*mod(t\\,${cueStepSec}))`;
    return (
      `aevalsrc=(0.24*${pulseExpr}*sin(2*PI*${baseHz}*t)+0.12*${pulseExpr}*sin(2*PI*${fifthHz}*t)+0.015*sin(2*PI*220*t)):s=24000:d=${durationSec},` +
      `lowpass=f=1800,afade=t=in:st=0:d=0.05,afade=t=out:st=${fadeOutStart}:d=0.35,volume=0.55`
    );
  }

  // Initial warm bell chime decaying smoothly into soft room-tone tail.
  return (
    `aevalsrc=(0.30*exp(-2.8*t)*sin(2*PI*${baseHz}*t)+0.15*exp(-3.4*t)*sin(2*PI*${fifthHz}*t)+0.012*sin(2*PI*220*t)):s=24000:d=${durationSec},` +
    `lowpass=f=1800,afade=t=in:st=0:d=0.04,afade=t=out:st=${fadeOutStart}:d=0.35,volume=0.55`
  );
}

async function main() {
  const ffmpegBin = resolveFfmpegPath();
  await mkdir(OUTPUT_DIR, { recursive: true });

  console.log(`Using ffmpeg: ${ffmpegBin}`);
  const targets = process.argv.slice(2);
  for (const target of targets) {
    if (!ASSET_SPECS.some((spec) => spec.filename === target)) {
      throw new Error(`Unknown placeholder: ${target}`);
    }
  }
  const targetSet = targets.length > 0 ? new Set(targets) : null;
  let totalBytes = 0;

  for (const spec of ASSET_SPECS) {
    const outPath = path.join(OUTPUT_DIR, spec.filename);
    if (targetSet && !targetSet.has(spec.filename)) {
      totalBytes += (await stat(outPath)).size;
      continue;
    }
    const filterExpr = spec.buildFilter
      ? spec.buildFilter(spec.durationSec)
      : buildVoicePlaceholderFilter(spec);

    const args = [
      "-y",
      "-hide_banner",
      "-loglevel",
      "error",
      "-f",
      "lavfi",
      "-i",
      filterExpr,
      "-t",
      String(spec.durationSec),
      "-ac",
      "1",
      "-ar",
      "24000",
      "-b:a",
      "32k",
      "-codec:a",
      "libmp3lame",
      outPath,
    ];

    const proc = spawnSync(ffmpegBin, args, {
      encoding: "utf8",
      windowsHide: true,
    });

    if (proc.status !== 0) {
      throw new Error(
        `ffmpeg failed for ${spec.filename} (exit ${proc.status}): ${proc.stderr || "unknown error"}`,
      );
    }

    const fileStat = await stat(outPath);
    if (fileStat.size <= 0) {
      throw new Error(`Generated file ${spec.filename} is empty.`);
    }

    totalBytes += fileStat.size;
    console.log(
      `  ${spec.filename.padEnd(22)} ${String(spec.durationSec).padStart(2)}s  ${String(fileStat.size).padStart(7)} bytes  (${spec.role})`,
    );
  }

  console.log(
    `Total audio bundle size: ${totalBytes} bytes (${(totalBytes / 1024).toFixed(1)} KB)`,
  );

  if (totalBytes >= MAX_TOTAL_BYTES) {
    throw new Error(
      `Total placeholder audio bundle (${totalBytes} bytes) exceeds budget (< ${MAX_TOTAL_BYTES} bytes).`,
    );
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
