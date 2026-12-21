import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { access, readFile, stat } from "node:fs/promises";
import path from "node:path";

import {
  NATIVITY_LAYERS,
  NATIVITY_SVG_URLS,
  preloadNativityAssets,
} from "../src/lib/nativityAssets.ts";
import {
  NATIVITY_BEATS,
  clampBeatIndex,
  computeInteractiveNativityCamera,
  computeLayerReveal,
  computeNativityCamera,
  computeParallaxOffsetPct,
  computePeripheralOpacity,
  getAngelDescentOffsetPct,
  isLayerVisibleInBeat,
} from "../src/lib/nativityChoreography.ts";
import {
  AudioManager,
  JOY_TO_THE_WORLD_PATH,
  audioManager,
} from "../src/lib/audioManager.ts";

const ROOT_DIR = process.cwd();
const NATIVITY_DIR = path.join(ROOT_DIR, "public", "scenes", "nativity");
const SCENES_DIR = path.join(ROOT_DIR, "src", "components", "story", "scenes");

const FULL_STAGE_SVGS = [
  "01-sky-stars.svg",
  "02-bethlehem-star.svg",
  "03-pine-trees.svg",
  "04-snow-hill.svg",
  "05-stable-arch.svg",
  "06-manger-glow.svg",
  "07-baby-jesus-manger.svg",
  "08-mary.svg",
  "09-joseph.svg",
  "11a-angels-glow.svg",
  "12-shepherds.svg",
  "13-shepherds-sheep.svg",
  "14-three-wise-men.svg",
  "15-three-camels.svg",
];

const ANGEL_SPRITE_SVGS = [
  "11b-angel-trumpet.svg",
  "11c-angel-praise.svg",
];

const ALL_EXPECTED_SVGS = [...FULL_STAGE_SVGS, ...ANGEL_SPRITE_SVGS].sort();
const SVG_BUNDLE_MAX_BYTES = 60 * 1024;

const PREMATURE_DAY5_TO_10_PATHS = [
  "src/lib/supabase.ts",
  "src/app/create/page.tsx",
  "src/app/api/gifts/route.ts",
  "src/app/g/[slug]/page.tsx",
  "src/app/g/[slug]/opengraph-image.tsx",
];

/**
 * Strips single-line and block comments from source text so invariant checks
 * target executable code rather than explanatory comments.
 */
function stripJsComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
}

async function pathExists(relativePath) {
  try {
    await access(path.join(ROOT_DIR, relativePath));
    return true;
  } catch {
    return false;
  }
}

describe("Day 4 Nativity SVG assets, manifest.json alignment, and preloader", () => {
  it("validates all 16 SVG files, total size < 60 KB, and exact 800x500 vs 180x180 viewBoxes", async () => {
    let totalBytes = 0;

    for (const filename of ALL_EXPECTED_SVGS) {
      const fullPath = path.join(NATIVITY_DIR, filename);
      const fileStat = await stat(fullPath);
      assert.ok(fileStat.isFile(), `${filename} must be a regular file`);
      assert.ok(fileStat.size > 0, `${filename} must be non-empty`);
      totalBytes += fileStat.size;

      const xml = (await readFile(fullPath, "utf8")).trim();
      assert.match(xml, /^<svg\b[^>]*>/, `${filename} must start with <svg ...>`);
      assert.match(xml, /<\/svg>$/, `${filename} must end with </svg>`);
    }

    assert.ok(
      totalBytes < SVG_BUNDLE_MAX_BYTES,
      `Combined Nativity SVG size (${totalBytes} bytes) must be < ${SVG_BUNDLE_MAX_BYTES} bytes`,
    );

    for (const filename of FULL_STAGE_SVGS) {
      const xml = await readFile(path.join(NATIVITY_DIR, filename), "utf8");
      assert.match(
        xml,
        /<svg\b[^>]*\bviewBox=["']0 0 800 500["']/,
        `${filename} must declare viewBox="0 0 800 500"`,
      );
    }

    for (const filename of ANGEL_SPRITE_SVGS) {
      const xml = await readFile(path.join(NATIVITY_DIR, filename), "utf8");
      assert.match(
        xml,
        /<svg\b[^>]*\bviewBox=["']0 0 180 180["']/,
        `${filename} must declare viewBox="0 0 180 180"`,
      );
    }
  });

  it("aligns NATIVITY_SVG_URLS and NATIVITY_LAYERS 1:1 with public/scenes/nativity/manifest.json", async () => {
    const manifestRaw = await readFile(
      path.join(NATIVITY_DIR, "manifest.json"),
      "utf8",
    );
    const manifest = JSON.parse(manifestRaw);

    assert.equal(manifest.sceneId, 3);
    assert.equal(manifest.viewBox, "0 0 800 500");
    assert.ok(Array.isArray(manifest.layers));
    assert.equal(manifest.layers.length, 17);

    assert.equal(NATIVITY_SVG_URLS.length, 16);
    assert.equal(
      new Set(NATIVITY_SVG_URLS).size,
      16,
      "NATIVITY_SVG_URLS must contain 16 unique URLs",
    );
    assert.deepEqual(
      [...NATIVITY_SVG_URLS].sort(),
      ALL_EXPECTED_SVGS.map((file) => `/scenes/nativity/${file}`).sort(),
    );

    assert.equal(NATIVITY_LAYERS.length, manifest.layers.length);

    for (let i = 0; i < manifest.layers.length; i += 1) {
      const manifestLayer = manifest.layers[i];
      const layer = NATIVITY_LAYERS[i];

      assert.equal(layer.id, manifestLayer.id, `Layer ${i} id mismatch`);
      assert.equal(layer.file, manifestLayer.file, `Layer ${i} file mismatch`);
      assert.equal(
        layer.url,
        `/scenes/nativity/${manifestLayer.file}`,
        `Layer ${i} url mismatch`,
      );
      assert.equal(
        layer.zIndex,
        manifestLayer.zIndex,
        `Layer ${layer.id} zIndex mismatch`,
      );
      assert.equal(
        layer.parallaxDepth,
        manifestLayer.parallaxDepth,
        `Layer ${layer.id} parallaxDepth mismatch`,
      );
      assert.equal(
        layer.shotEntrance,
        manifestLayer.shotEntrance,
        `Layer ${layer.id} shotEntrance mismatch`,
      );
      assert.equal(
        layer.mirrorX,
        Boolean(manifestLayer.mirrorX),
        `Layer ${layer.id} mirrorX mismatch`,
      );

      assert.ok(
        Number.isFinite(layer.revealStartAt) &&
          Number.isFinite(layer.revealEndAt) &&
          layer.revealStartAt >= 0 &&
          layer.revealEndAt <= 1 &&
          layer.revealStartAt <= layer.revealEndAt,
        `Layer ${layer.id} reveal window must be valid within [0, 1]`,
      );
      assert.ok(
        layer.revealEndAt + ((layer.sprites?.length ?? 1) - 1) * 0.01 <= 10 / 12,
        `Layer ${layer.id} must finish revealing before Shot 5 wide pull-back`,
      );

      if (Array.isArray(manifestLayer.sprites)) {
        assert.ok(
          Array.isArray(layer.sprites),
          `Layer ${layer.id} must include sprites array`,
        );
        assert.equal(
          layer.sprites.length,
          manifestLayer.sprites.length,
          `Layer ${layer.id} sprite count mismatch`,
        );

        for (let s = 0; s < manifestLayer.sprites.length; s += 1) {
          const mSprite = manifestLayer.sprites[s];
          const sprite = layer.sprites[s];

          assert.equal(sprite.file, mSprite.file);
          assert.equal(sprite.url, `/scenes/nativity/${mSprite.file}`);
          assert.equal(sprite.leftPct, mSprite.leftPct);
          assert.equal(sprite.topPct, mSprite.topPct);
          assert.equal(sprite.widthPct, mSprite.widthPct);
          assert.equal(sprite.mirrorX, Boolean(mSprite.mirrorX));
          assert.ok(
            Number.isFinite(sprite.animationDelaySec) &&
              sprite.animationDelaySec >= 0,
            `Layer ${layer.id} sprite ${s} must have non-negative animationDelaySec`,
          );
        }
      } else {
        assert.equal(layer.sprites, undefined);
      }
    }

    const skyStars = NATIVITY_LAYERS.find((l) => l.id === "sky-stars");
    assert.ok(skyStars);
    assert.equal(skyStars.revealStartAt, 0);
    assert.equal(skyStars.revealEndAt, 0);
  });

  it("preloadNativityAssets() is SSR-safe in Node and idempotent when window/Image are mocked", () => {
    // 1. SSR safety in Node (typeof window === "undefined") must not throw or lock out browser preloading
    assert.equal(typeof globalThis.window, "undefined");
    assert.doesNotThrow(() => preloadNativityAssets());

    const hasWindow = Object.prototype.hasOwnProperty.call(globalThis, "window");
    const hasImage = Object.prototype.hasOwnProperty.call(globalThis, "Image");
    const origWindow = globalThis.window;
    const origImage = globalThis.Image;

    const createdImages = [];

    class MockImage {
      constructor() {
        this.decoding = "";
        this.src = "";
        createdImages.push(this);
      }
    }

    try {
      globalThis.window = {};
      globalThis.Image = MockImage;

      preloadNativityAssets();
      assert.equal(
        createdImages.length,
        16,
        "First browser preload call must instantiate 16 Image objects",
      );
      assert.deepEqual(
        createdImages.map((img) => img.src),
        [...NATIVITY_SVG_URLS],
        "Preloader must load every URL in NATIVITY_SVG_URLS",
      );
      for (const img of createdImages) {
        assert.equal(img.decoding, "async");
      }

      // 2. Idempotency: second call must not create additional Image instances
      preloadNativityAssets();
      assert.equal(
        createdImages.length,
        16,
        "Subsequent preloadNativityAssets() calls must be idempotent",
      );
    } finally {
      if (hasWindow) {
        globalThis.window = origWindow;
      } else {
        delete globalThis.window;
      }

      if (hasImage) {
        globalThis.Image = origImage;
      } else {
        delete globalThis.Image;
      }
    }
  });
});

describe("Day 4 pure choreography math (src/lib/nativityChoreography.ts)", () => {
  it("frames the star, shepherds, manger, visitors and panorama", () => {
    const at = (seconds) => computeNativityCamera(seconds / 12, false);
    for (const [time, scale, translateXPct, translateYPct] of [
      [0, 1.55, 0, 26], [2, 1.1, 0, 4], [3.2, 1.08, 3.6, 0.6],
      [5.5, 1.15, 0, -5], [6.5, 1.4, 0, -19], [9.2, 1.08, -3.6, 0.6],
      [11, 1, 0, 0],
    ]) {
      assert.deepEqual(at(time), { scale, translateXPct, translateYPct });
    }
    for (const [a, b] of [[3.2, 4], [6.5, 8], [9.2, 10], [11, 12]]) {
      assert.deepEqual(at(a), at(b));
      assert.deepEqual(at(a), at((a + b) / 2));
    }
    for (const t of [-1, NaN, Infinity, -Infinity]) assert.deepEqual(at(t), at(0));
    assert.deepEqual(at(13), at(12));
    for (const p of [0, 0.3, 0.55, 0.8, 1, NaN]) {
      assert.deepEqual(computeNativityCamera(p, true), at(12));
    }
  });

  it("moves continuously with no exposed sky edges, including depth offsets", () => {
    let previous = computeNativityCamera(0, false);
    for (let i = 1; i <= 12000; i++) {
      const frame = computeNativityCamera(i / 12000, false);
      const { scale, translateXPct: x, translateYPct: y } = frame;
      const margin = (scale - 1) * 50 + 1e-8;
      const skyX = x + scale * computeParallaxOffsetPct(x, NATIVITY_LAYERS[0].parallaxDepth, false);
      assert.ok(Math.abs(skyX) <= margin && Math.abs(y) <= margin);
      assert.ok(Math.abs(previous.scale - scale) < 0.002);
      assert.ok(Math.abs(previous.translateXPct - x) < 0.02);
      assert.ok(Math.abs(previous.translateYPct - y) < 0.06);
      previous = frame;
    }
  });

  it("reveals each group in its own shot and keeps the family aligned", () => {
    const visible = (t) => NATIVITY_LAYERS.filter((l) =>
      computeLayerReveal(t / 12, l.revealStartAt, l.revealEndAt, false).opacity > 0
    ).map((l) => l.id);
    assert.deepEqual(visible(0), ["sky-stars"]);
    assert.deepEqual(visible(2), ["sky-stars", "bethlehem-star"]);
    assert.ok(visible(4).includes("shepherds-sheep"));
    assert.ok(!visible(4).includes("baby-jesus-manger"));
    assert.ok(visible(8).includes("joseph"));
    assert.ok(!visible(8).includes("three-wise-men"));
    assert.equal(visible(10).length, 17);
    const family = NATIVITY_LAYERS.filter((l) =>
      ["mary", "joseph", "manger-glow", "baby-jesus-manger", "stable-arch", "three-wise-men"].includes(l.id));
    assert.equal(new Set(family.map((l) => l.parallaxDepth)).size, 1);
  });

  it("clears cropped figures for the close-up and restores the wide composition", () => {
    for (const { id } of NATIVITY_LAYERS) {
      assert.equal(computePeripheralOpacity(id, 11 / 12, false), 1);
      assert.equal(computePeripheralOpacity(id, 7 / 12, true), 1);
    }
    for (const id of ["angels-group-left", "shepherds", "bethlehem-star"]) {
      assert.equal(computePeripheralOpacity(id, 3.8 / 12, false), 1);
      assert.equal(computePeripheralOpacity(id, 7 / 12, false), 0);
    }
    assert.equal(computePeripheralOpacity("baby-jesus-manger", 7 / 12, false), 1);
  });

  it("aligns the Scene 3 generator, fallback and captions to 12 seconds", async () => {
    const { STORY_SCENES, getSceneCaptions } = await import("../src/lib/storyConfig.ts");
    assert.equal(STORY_SCENES.find((scene) => scene.id === 3).defaultDurationMs, 12000);
    assert.deepEqual(getSceneCaptions(3).map(({ startMs, endMs }) => [startMs, endMs]),
      [[0, 4000], [4000, 8000], [8000, 12000]]);
    const generator = await readFile("scripts/generate-placeholder-audio.mjs", "utf8");
    assert.match(generator, /vo-03-birth[.]mp3[^}]*durationSec: 12,/);
    // The generator encodes constant 32 kbps with a small metadata/padding allowance.
    const { size } = await stat("public/audio/vo-03-birth.mp3");
    assert.ok(Math.abs(size / 4000 - 12) < 0.2);
  });

  it("computeLayerReveal produces monotonic opacity 0->1, offsetYPx 10->0, sky-stars instant visibility, and reducedMotion lock", () => {
    // sky-stars (0 -> 0) is immediately visible at progress 0
    assert.deepEqual(computeLayerReveal(0, 0, 0, false), {
      opacity: 1,
      offsetYPx: 0,
    });
    assert.deepEqual(computeLayerReveal(0.5, 0, 0, false), {
      opacity: 1,
      offsetYPx: 0,
    });

    // Zero-width window at non-zero threshold
    assert.deepEqual(computeLayerReveal(0.19, 0.2, 0.2, false), {
      opacity: 0,
      offsetYPx: 10,
    });
    assert.deepEqual(computeLayerReveal(0.2, 0.2, 0.2, false), {
      opacity: 1,
      offsetYPx: 0,
    });

    // Standard reveal window [0.2, 0.6]
    assert.deepEqual(computeLayerReveal(0.2, 0.2, 0.6, false), {
      opacity: 0,
      offsetYPx: 10,
    });
    assert.deepEqual(computeLayerReveal(0.6, 0.2, 0.6, false), {
      opacity: 1,
      offsetYPx: 0,
    });

    const mid = computeLayerReveal(0.4, 0.2, 0.6, false);
    assert.ok(Math.abs(mid.opacity - 0.5) < 1e-9);
    assert.ok(Math.abs(mid.offsetYPx - 5) < 1e-9);

    const samples = [0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6].map((p) =>
      computeLayerReveal(p, 0.2, 0.6, false),
    );
    for (let i = 1; i < samples.length; i += 1) {
      assert.ok(
        samples[i].opacity >= samples[i - 1].opacity,
        "opacity must increase monotonically across reveal window",
      );
      assert.ok(
        samples[i].offsetYPx <= samples[i - 1].offsetYPx,
        "offsetYPx must decrease monotonically from 10 to 0",
      );
    }

    // Reduced motion locks reveal immediately
    assert.deepEqual(computeLayerReveal(0, 0.5, 0.8, true), {
      opacity: 1,
      offsetYPx: 0,
    });
  });

  it("computeParallaxOffsetPct differentiates background vs foreground depth and returns 0 when centered or reducedMotion", () => {
    assert.equal(Object.is(computeParallaxOffsetPct(0, 0.1, false), 0), true);
    assert.equal(Object.is(computeParallaxOffsetPct(0, 0.88, false), 0), true);
    assert.equal(Object.is(computeParallaxOffsetPct(-0, 0.88, false), 0), true);
    assert.equal(computeParallaxOffsetPct(13, 0.88, true), 0);
    assert.equal(computeParallaxOffsetPct(Number.NaN, 0.88, false), 0);
    assert.equal(computeParallaxOffsetPct(13, Number.NaN, false), 0);
    assert.equal(Object.is(computeParallaxOffsetPct(13, 0.5, false), 0), true);

    const bgLeft = computeParallaxOffsetPct(13, 0.1, false);
    const fgLeft = computeParallaxOffsetPct(13, 0.88, false);
    assert.ok(bgLeft < 0, "Background (depth < 0.5) must shift opposite foreground");
    assert.ok(fgLeft > 0, "Foreground (depth > 0.5) must shift with foreground parallax");
    assert.ok(bgLeft * fgLeft < 0);

    const bgRight = computeParallaxOffsetPct(-13, 0.1, false);
    const fgRight = computeParallaxOffsetPct(-13, 0.88, false);
    assert.ok(bgRight > 0);
    assert.ok(fgRight < 0);
    assert.ok(bgRight * fgRight < 0);
  });
});

describe("Day 4 interactive 6-beat Nativity state machine (src/lib/nativityChoreography.ts)", () => {
  it("defines 6 ordered beats with expected IDs and gesture directions", () => {
    assert.equal(NATIVITY_BEATS.length, 6);
    assert.deepEqual(
      NATIVITY_BEATS.map((b) => b.index),
      [0, 1, 2, 3, 4, 5],
    );
    assert.deepEqual(
      NATIVITY_BEATS.map((b) => b.id),
      ["star", "manger", "wise-men", "jesus", "shepherds", "gathering-angels"],
    );
    assert.deepEqual(
      NATIVITY_BEATS.map((b) => b.gesture),
      ["down", "right", "left", "left", "right", "continue"],
    );
    for (const beat of NATIVITY_BEATS) {
      assert.ok(beat.title.trim().length > 0);
      assert.ok(beat.narration.trim().length > 0);
      assert.ok(beat.promptLabel.trim().length > 0);
    }
    assert.equal(NATIVITY_BEATS[5].playJoyChime, true);
  });

  it("clampBeatIndex normalizes out-of-range and non-finite values safely", () => {
    assert.equal(clampBeatIndex(-5), 0);
    assert.equal(clampBeatIndex(-0), 0);
    assert.equal(clampBeatIndex(Number.NaN), 0);
    assert.equal(clampBeatIndex(Number.POSITIVE_INFINITY), 0);
    assert.equal(clampBeatIndex(Number.NEGATIVE_INFINITY), 0);
    assert.equal(clampBeatIndex(2.9), 2);
    assert.equal(clampBeatIndex(5), 5);
    assert.equal(clampBeatIndex(99), 5);
  });

  it("computeInteractiveNativityCamera stays within overscan bounds and locks under reducedMotion", () => {
    for (let i = 0; i < NATIVITY_BEATS.length; i += 1) {
      assert.deepEqual(computeInteractiveNativityCamera(i, true), {
        scale: 1,
        translateXPct: 0,
        translateYPct: 0,
      });

      const cam = computeInteractiveNativityCamera(i, false);
      const maxOverscan = Math.max(0, (cam.scale - 1) * 50) + 1e-8;
      assert.ok(
        Math.abs(cam.translateXPct) <= maxOverscan,
        `Beat ${i} translateXPct (${cam.translateXPct}) exceeds overscan (${maxOverscan})`,
      );
      assert.ok(
        Math.abs(cam.translateYPct) <= maxOverscan,
        `Beat ${i} translateYPct (${cam.translateYPct}) exceeds overscan (${maxOverscan})`,
      );
    }

    assert.deepEqual(computeInteractiveNativityCamera(5, false), {
      scale: 1,
      translateXPct: 0,
      translateYPct: 0,
    });
  });

  it("isLayerVisibleInBeat reveals each group in sequence, clears peripherals on Jesus zoom, and restores all 17 layers on Beat 5", () => {
    const visibleAt = (beatIdx) =>
      NATIVITY_LAYERS.filter((l) => isLayerVisibleInBeat(l.id, beatIdx)).map((l) => l.id);

    assert.deepEqual(visibleAt(0), ["sky-stars", "bethlehem-star"]);

    assert.ok(isLayerVisibleInBeat("stable-arch", 1));
    assert.ok(!isLayerVisibleInBeat("baby-jesus-manger", 1));
    assert.ok(!isLayerVisibleInBeat("three-wise-men", 1));

    assert.ok(isLayerVisibleInBeat("three-camels", 2));
    assert.ok(isLayerVisibleInBeat("three-wise-men", 2));

    assert.ok(isLayerVisibleInBeat("manger-glow", 3));
    assert.ok(isLayerVisibleInBeat("baby-jesus-manger", 3));
    assert.ok(isLayerVisibleInBeat("mary", 3));
    assert.ok(isLayerVisibleInBeat("joseph", 3));
    for (const peripheralId of [
      "bethlehem-star",
      "three-camels",
      "three-wise-men",
      "shepherds",
      "shepherds-sheep",
      "angels-glow-left",
      "angels-group-left",
      "angels-glow-right",
      "angels-group-right",
    ]) {
      assert.equal(
        isLayerVisibleInBeat(peripheralId, 3),
        false,
        `Beat 3 (jesus) must clear peripheral layer ${peripheralId}`,
      );
    }

    assert.ok(isLayerVisibleInBeat("shepherds", 4));
    assert.ok(isLayerVisibleInBeat("shepherds-sheep", 4));
    assert.ok(isLayerVisibleInBeat("angels-group-left", 4));
    assert.ok(!isLayerVisibleInBeat("angels-group-right", 4));

    assert.equal(visibleAt(5).length, 17);
  });

  it("getAngelDescentOffsetPct keeps left angels in-frame on Beat 4, descends right angels -28->0 on Beat 5, and honors reducedMotion", () => {
    for (let i = 0; i < NATIVITY_BEATS.length; i += 1) {
      assert.equal(getAngelDescentOffsetPct("angels-group-left", i, true), 0);
      assert.equal(getAngelDescentOffsetPct("angels-group-right", i, true), 0);
      assert.equal(getAngelDescentOffsetPct("baby-jesus-manger", i, false), 0);
    }

    for (let i = 0; i <= 3; i += 1) {
      assert.equal(getAngelDescentOffsetPct("angels-group-left", i, false), -28);
      assert.equal(getAngelDescentOffsetPct("angels-group-right", i, false), -28);
    }

    assert.equal(getAngelDescentOffsetPct("angels-group-left", 4, false), 0);
    assert.equal(getAngelDescentOffsetPct("angels-group-right", 4, false), -28);

    assert.equal(getAngelDescentOffsetPct("angels-group-left", 5, false), 0);
    assert.equal(getAngelDescentOffsetPct("angels-group-right", 5, false), 0);
  });
});

describe("Day 4 Joy to the World chime & audio bundle budget", () => {
  const ALL_AUDIO_FILES = [
    "soundtrack.mp3",
    "joy-to-the-world.mp3",
    "vo-01-greeting.mp3",
    "vo-02-sender.mp3",
    "vo-03-birth.mp3",
    "vo-04-reason.mp3",
    "vo-05-perfect-gift.mp3",
    "vo-06-eternal-life.mp3",
    "vo-07-receive.mp3",
    "vo-08-prayer.mp3",
  ];
  const MAX_TOTAL_AUDIO_BYTES = 350 * 1024;

  it("includes joy-to-the-world.mp3 and keeps all 10 public/audio/*.mp3 files strictly < 350 KB", async () => {
    const audioDir = path.join(ROOT_DIR, "public", "audio");
    let totalBytes = 0;

    for (const filename of ALL_AUDIO_FILES) {
      const fileStat = await stat(path.join(audioDir, filename));
      assert.ok(fileStat.isFile(), `${filename} must be a regular file`);
      assert.ok(fileStat.size > 0, `${filename} must be non-empty`);
      totalBytes += fileStat.size;
    }

    assert.ok(
      totalBytes < MAX_TOTAL_AUDIO_BYTES,
      `Combined public/audio/*.mp3 size (${totalBytes} bytes) must be < ${MAX_TOTAL_AUDIO_BYTES} bytes`,
    );
  });

  it("exports JOY_TO_THE_WORLD_PATH and SSR-safe playChime/stopChimes respecting mute, pause, visibility, and scene transitions", async () => {
    assert.equal(JOY_TO_THE_WORLD_PATH, "/audio/joy-to-the-world.mp3");
    assert.ok(audioManager instanceof AudioManager);
    assert.equal(typeof audioManager.playChime, "function");
    assert.equal(typeof audioManager.stopChimes, "function");

    assert.equal(typeof window, "undefined");
    assert.doesNotThrow(() => {
      audioManager.playChime(JOY_TO_THE_WORLD_PATH, 0.75);
      audioManager.stopChimes();
    });

    const raw = await readFile(
      path.join(ROOT_DIR, "src", "lib", "audioManager.ts"),
      "utf8",
    );
    const code = stripJsComments(raw);

    assert.ok(code.includes("JOY_TO_THE_WORLD_PATH"));
    assert.ok(code.includes("activeChimes"));
    assert.ok(code.includes("preloadJoyChime"));
    assert.match(code, /playChime[\s\S]*?this\.muted\s*\|\|\s*this\.paused/);
    assert.match(code, /playChime[\s\S]*?visibilityState\s*===\s*["']hidden["']/);
    assert.match(code, /playScene[\s\S]*?this\.stopChimes\s*\(/);
    assert.match(code, /stopVoice[\s\S]*?this\.stopChimes\s*\(/);
    assert.match(code, /replayCurrentScene[\s\S]*?this\.stopChimes\s*\(/);
    assert.match(code, /dispose[\s\S]*?this\.stopChimes\s*\(/);
  });
});

describe("Day 4 Scene3Birth, globals.css, and StoryPlayer.tsx structural invariants", () => {
  it("extends StorySceneComponentProps with optional sceneProgress & isPaused and exports Scene3Birth", async () => {
    const [typesRaw, indexRaw] = await Promise.all([
      readFile(path.join(SCENES_DIR, "types.ts"), "utf8"),
      readFile(path.join(SCENES_DIR, "index.ts"), "utf8"),
    ]);

    const typesCode = stripJsComments(typesRaw);
    const indexCode = stripJsComments(indexRaw);

    assert.match(typesCode, /\bsceneProgress\?\s*:\s*number\b/);
    assert.match(typesCode, /\bisPaused\?\s*:\s*boolean\b/);
    assert.match(typesCode, /\bonPlayChime\?\s*:/);
    assert.match(
      indexCode,
      /export\s*\{[^}]*\bScene3Birth\b[^}]*\}\s*from\s*["']\.\/Scene3Birth["']/,
    );
  });

  it("enforces Scene3Birth.tsx 800:500 frame lock, 6-beat choreography wiring, chime, gesture guards, pause/reduced-motion safety, and zero 100vh", async () => {
    const [scene3Raw, globalsRaw] = await Promise.all([
      readFile(path.join(SCENES_DIR, "Scene3Birth.tsx"), "utf8"),
      readFile(path.join(ROOT_DIR, "src", "app", "globals.css"), "utf8"),
    ]);

    const code = stripJsComments(scene3Raw);
    const css = globalsRaw.replace(/\/\*[\s\S]*?\*\//g, "");

    assert.match(code, /^\s*["']use client["'];/m);
    assert.match(code, /export\s+(?:function|const)\s+Scene3Birth\b/);
    assert.ok(code.includes("useReducedMotion"));
    assert.match(code, /\breducedMotion\b/);
    assert.ok(code.includes("NATIVITY_LAYERS"));
    assert.ok(code.includes("NATIVITY_BEATS"));
    assert.ok(code.includes("computeInteractiveNativityCamera"));
    assert.ok(code.includes("isLayerVisibleInBeat"));
    assert.ok(code.includes("getAngelDescentOffsetPct"));
    assert.ok(code.includes("computeParallaxOffsetPct"));

    // Interactive 6-beat stage, dot indicator, and Joy to the World chime/banner
    assert.ok(code.includes('data-interactive-stage="true"'));
    assert.ok(code.includes('data-testid="nativity-camera"'));
    assert.ok(code.includes('data-testid="nativity-beat-dot"'));
    assert.ok(code.includes('data-testid="nativity-beat-prompt"'));
    assert.ok(code.includes("touch-none"));
    assert.ok(code.includes("stopPropagation"));
    assert.ok(code.includes("Joy to the World!"));
    assert.ok(code.includes("/audio/joy-to-the-world.mp3"));
    assert.ok(code.includes("onPlayChime"));
    assert.ok(code.includes("transition-transform"));
    assert.ok(code.includes("duration-700"));
    assert.ok(code.includes("duration-0"));

    // Pause-aware ambient animations
    assert.ok(code.includes("animationPlayState"));
    assert.ok(code.includes("camera.translateYPct"));
    assert.ok(code.includes("getAmbientBreatheStyle"));
    assert.doesNotMatch(code, /requestAnimationFrame|setInterval|setTimeout/);
    assert.match(code, /isPaused\s*\?\s*["']paused["']\s*:\s*["']running["']/);

    // Strict 800:500 aspect lock and short-viewport height cap
    assert.ok(code.includes("aspect-[800/500]"));
    assert.ok(code.includes("max-w-[calc(44dvh*1.6)]"));

    // Transform origins for star-breathe, manger-breathe, and camera zoom
    assert.ok(code.includes("transformOrigin"));
    assert.ok(code.includes("50% 22%"));
    assert.ok(code.includes("50% 65%"));

    // Accessible scene copy
    assert.ok(code.includes("scene.title"));
    assert.ok(code.includes("scene.subtitle"));

    // Zero 100vh
    assert.doesNotMatch(code, /\b100vh\b/);
    assert.doesNotMatch(css, /\b100vh\b/);

    // Ambient CSS keyframes
    assert.match(css, /@keyframes\s+nativity-angel-float\b/);
    assert.match(css, /@keyframes\s+nativity-glow-breathe\b/);
    assert.match(css, /@keyframes\s+nativity-note-float\b/);
  });

  it("wires preloadNativityAssets() on gift open and <Scene3Birth /> in StoryPlayer.tsx while preserving Day 1-3 invariants", async () => {
    const raw = await readFile(
      path.join(ROOT_DIR, "src", "components", "story", "StoryPlayer.tsx"),
      "utf8",
    );
    const code = stripJsComments(raw);

    assert.ok(code.includes("preloadNativityAssets"));
    assert.match(
      code,
      /handleOpenGift[\s\S]*?preloadNativityAssets\s*\(\s*\)/,
      "preloadNativityAssets() must run inside handleOpenGift (not before user gesture)",
    );

    const scene3CaseMatch = code.match(
      /case\s+3\s*:([\s\S]*?)(?=case\s+\d|default\s*:)/,
    );
    assert.ok(scene3CaseMatch, "StoryPlayer.tsx must include a case 3 branch");
    assert.match(scene3CaseMatch[1], /<Scene3Birth\b/);
    assert.match(scene3CaseMatch[1], /\bsceneProgress\b/);
    assert.match(scene3CaseMatch[1], /\bisPaused\b/);
    assert.match(scene3CaseMatch[1], /\bonPlayChime\b/);

    // Old <Star /> placeholder removed
    assert.doesNotMatch(code, /<Star\b/);

    // Preserve core Day 1-3 invariants
    assert.ok(code.includes("h-[100dvh]"));
    assert.ok(code.includes("max-w-[480px]"));
    assert.ok(code.includes('data-testid="live-caption"'));
    assert.ok((await readFile("src/components/story/scenes/Scene8Prayer.tsx", "utf8")).includes("PRAYER_LINES"));
    assert.ok((await readFile("src/components/story/scenes/Scene8Prayer.tsx", "utf8")).includes("Amen, I Prayed This"));
    assert.match(code, /goNext[\s\S]*?currentScene\.id\s*===\s*8[\s\S]*?return/);
    assert.doesNotMatch(code, /\b100vh\b/);
  });
});

describe("Day 4 scope guard (no premature Day 5-10 files)", () => {
  it("does not pre-create Day 5-10 files", async () => {
    for (const relPath of PREMATURE_DAY5_TO_10_PATHS) {
      const exists = await pathExists(relPath);
      assert.equal(
        exists,
        false,
        `Premature Day 5-10 file must not exist yet: ${relPath}`,
      );
    }
  });
});
