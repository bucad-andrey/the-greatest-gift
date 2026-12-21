import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { access, readFile, stat } from "node:fs/promises";
import path from "node:path";

import { STORY_SCENES } from "../src/lib/storyConfig.ts";

const ROOT_DIR = process.cwd();
const SCENES_DIR = path.join(ROOT_DIR, "src", "components", "story", "scenes");

const SCENE_COMPONENT_SPECS = [
  { file: "Scene1Greeting.tsx", symbol: "Scene1Greeting" },
  { file: "Scene2SenderTribute.tsx", symbol: "Scene2SenderTribute" },
  { file: "Scene4Reason.tsx", symbol: "Scene4Reason" },
  { file: "Scene5PerfectGift.tsx", symbol: "Scene5PerfectGift" },
  { file: "Scene6EternalLife.tsx", symbol: "Scene6EternalLife" },
  { file: "Scene7Receive.tsx", symbol: "Scene7Receive" },
];

const EXPECTED_SCENE_FILES = [
  "types.ts",
  "index.ts",
  ...SCENE_COMPONENT_SPECS.map((item) => item.file),
];

const PREMATURE_DAY4_TO_10_PATHS = [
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

describe("Day 3 scene modules and barrel exports", () => {
  it("has all 8 required files under src/components/story/scenes/", async () => {
    for (const filename of EXPECTED_SCENE_FILES) {
      const fullPath = path.join(SCENES_DIR, filename);
      const fileStat = await stat(fullPath);
      assert.ok(fileStat.isFile(), `${filename} must be a regular file`);
      assert.ok(fileStat.size > 0, `${filename} must be non-empty`);
    }
  });

  it("defines StorySceneComponentProps in types.ts and exports it with all 6 scenes from index.ts", async () => {
    const [typesRaw, indexRaw] = await Promise.all([
      readFile(path.join(SCENES_DIR, "types.ts"), "utf8"),
      readFile(path.join(SCENES_DIR, "index.ts"), "utf8"),
    ]);

    const typesCode = stripJsComments(typesRaw);
    const indexCode = stripJsComments(indexRaw);

    assert.match(
      typesCode,
      /export\s+interface\s+StorySceneComponentProps\b/,
      "types.ts must export StorySceneComponentProps",
    );
    assert.match(typesCode, /\bscene\s*:\s*StoryScene\b/);
    assert.match(typesCode, /\bgift\??\s*:\s*StoryGift\s*\|\s*null\b/);
    assert.match(typesCode, /\breducedMotion\??\s*:\s*boolean\b/);
    assert.match(typesCode, /\bonContinue\?\s*:\s*\(\s*\)\s*=>\s*void\b/);
    assert.match(typesCode, /\bisLastLetterScene\?\s*:\s*boolean\b/);
    assert.match(typesCode, /\bonRequestNext\?\s*:\s*\(\s*\)\s*=>\s*void\b/);
    assert.match(typesCode, /\bonRequestPrev\?\s*:\s*\(\s*\)\s*=>\s*void\b/);
    assert.match(typesCode, /\bonPlayChime\?\s*:\s*\(path:\s*string,\s*volume\?:\s*number\)\s*=>\s*void\b/);

    assert.match(
      indexCode,
      /export\s+type\s*\{[^}]*\bStorySceneComponentProps\b[^}]*\}\s*from\s*["']\.\/types["']/,
      "index.ts must re-export StorySceneComponentProps from ./types",
    );

    for (const { symbol } of SCENE_COMPONENT_SPECS) {
      const exportPattern = new RegExp(
        `export\\s*\\{[^}]*\\b${symbol}\\b[^}]*\\}\\s*from\\s*["']\\.\\/${symbol}["']`,
      );
      assert.match(
        indexCode,
        exportPattern,
        `index.ts must export ${symbol} from ./${symbol}`,
      );
    }
  });
});

describe("Day 3 reduced motion, custom SVG, and mobile safety invariants", () => {
  it("enforces useReducedMotion, reducedMotion prop, inline <svg>, and zero 100vh across all 6 scene components", async () => {
    for (const { file, symbol } of SCENE_COMPONENT_SPECS) {
      const raw = await readFile(path.join(SCENES_DIR, file), "utf8");
      const code = stripJsComments(raw);

      assert.match(
        code,
        /^\s*["']use client["'];/m,
        `${file} must start with "use client"`,
      );
      assert.match(
        code,
        new RegExp(`export\\s+(?:function|const)\\s+${symbol}\\b`),
        `${file} must export ${symbol}`,
      );
      assert.ok(
        code.includes("StorySceneComponentProps"),
        `${file} must use StorySceneComponentProps`,
      );
      assert.ok(
        code.includes("useReducedMotion"),
        `${file} must import and call useReducedMotion`,
      );
      assert.match(
        code,
        /\breducedMotion\b/,
        `${file} must accept and handle reducedMotion`,
      );
      assert.match(
        code,
        /<(?:motion\.)?svg\b/i,
        `${file} must render custom inline <svg> artwork`,
      );
      assert.ok(
        code.includes("scene.title") && code.includes("scene.subtitle"),
        `${file} must render scene.title and scene.subtitle`,
      );
      assert.doesNotMatch(
        code,
        /\b100vh\b/,
        `${file} must never use 100vh (use 100dvh)`,
      );
      assert.doesNotMatch(
        code,
        /Scene\s*\{scene\.id\}/,
        `${file} must not render placeholder Scene {scene.id}`,
      );
    }
  });
});

describe("Day 3 scene component content contracts", () => {
  it("Scene2SenderTribute renders circular h-28 w-28 portrait, initials fallback, onError, From badge, and shortNote", async () => {
    const raw = await readFile(
      path.join(SCENES_DIR, "Scene2SenderTribute.tsx"),
      "utf8",
    );
    const code = stripJsComments(raw);

    assert.ok(code.includes("h-28 w-28"), "Must use h-28 w-28 circular portrait");
    assert.ok(code.includes("rounded-full"), "Portrait must be circular");
    assert.match(
      code,
      /getInitials|initials/i,
      "Must compute initials fallback for missing/failed sender photo",
    );
    assert.ok(code.includes("onError"), "Must handle <img> load errors via onError");
    assert.ok(code.includes("From "), "Must display 'From {senderName}' badge");
    assert.ok(code.includes("shortNote"), "Must support gift.shortNote quote");
    assert.match(
      code,
      /<(?:motion\.)?blockquote\b/,
      "Must render shortNote inside <blockquote>",
    );
    assert.match(
      code,
      /<(?:motion\.)?svg\b/,
      "Must include custom rotating halo <svg>",
    );
  });

  it("Scene4Reason renders Star of Bethlehem and ridge silhouette <svg>", async () => {
    const raw = await readFile(path.join(SCENES_DIR, "Scene4Reason.tsx"), "utf8");
    const code = stripJsComments(raw);

    assert.match(
      code,
      /<(?:motion\.)?svg\b/,
      "Scene4Reason must contain inline <svg>",
    );
    assert.match(
      code,
      /<path\b|<polygon\b/,
      "Scene4Reason <svg> must draw Bethlehem star/ridge vector geometry",
    );
    assert.match(
      code,
      /star|bethlehem|ridge|beam/i,
      "Scene4Reason must model Star of Bethlehem / ridge motif",
    );
  });

  it("Scene5PerfectGift renders crimson and gold gift <svg> with light rays", async () => {
    const raw = await readFile(
      path.join(SCENES_DIR, "Scene5PerfectGift.tsx"),
      "utf8",
    );
    const code = stripJsComments(raw);

    assert.match(
      code,
      /<(?:motion\.)?svg\b/,
      "Scene5PerfectGift must contain inline <svg>",
    );
    assert.match(
      code,
      /#DC2626|\bcrimson\b/i,
      "Scene5PerfectGift must use Christmas Crimson palette",
    );
    assert.match(
      code,
      /#F59E0B|\bstarlight\b/i,
      "Scene5PerfectGift must use Starlight Gold palette",
    );
    assert.match(
      code,
      /ray|ribbon|bow|gift/i,
      "Scene5PerfectGift must include gift box, ribbon/bow, and light rays",
    );
  });

  it("Scene6EternalLife includes exact Romans 6:23b quote and John 3:16 + Romans 6:23 references", async () => {
    const raw = await readFile(
      path.join(SCENES_DIR, "Scene6EternalLife.tsx"),
      "utf8",
    );
    const code = stripJsComments(raw);

    assert.ok(
      code.includes("The gift of God is eternal life in Christ Jesus our Lord."),
      "Scene6EternalLife must include exact Romans 6:23b Scripture quote",
    );
    assert.ok(
      code.includes("John 3:16"),
      "Scene6EternalLife must include John 3:16 reference",
    );
    assert.ok(
      code.includes("Romans 6:23"),
      "Scene6EternalLife must include Romans 6:23 reference",
    );

    const scene6Config = STORY_SCENES.find((s) => s.id === 6);
    assert.ok(scene6Config?.scriptureRef?.includes("John 3:16"));
    assert.ok(scene6Config?.scriptureRef?.includes("Romans 6:23"));
  });

  it("Scene7Receive renders open hands and glowing heart <svg>", async () => {
    const raw = await readFile(path.join(SCENES_DIR, "Scene7Receive.tsx"), "utf8");
    const code = stripJsComments(raw);

    assert.match(
      code,
      /<(?:motion\.)?svg\b/,
      "Scene7Receive must contain inline <svg>",
    );
    assert.match(
      code,
      /heart/i,
      "Scene7Receive must include glowing heart motif",
    );
    assert.match(
      code,
      /hand/i,
      "Scene7Receive must include open hands motif",
    );
    assert.match(
      code,
      /#10B981|\bsalvation\b/i,
      "Scene7Receive must include Salvation Emerald aura",
    );
  });

  it("GiftLanding renders animated wax-sealed Christmas envelope while preserving Day 1 copy and safe areas", async () => {
    const raw = await readFile(
      path.join(ROOT_DIR, "src", "components", "story", "GiftLanding.tsx"),
      "utf8",
    );
    const code = stripJsComments(raw);

    assert.match(code, /<(?:motion\.)?svg\b/, "GiftLanding must render envelope SVG");
    assert.ok(code.includes("waxSealFill"), "Must include crimson wax seal gradient");
    assert.ok(code.includes("envelopePaper"), "Must include envelope paper gradient");
    assert.ok(code.includes("envelopeFlap"), "Must include envelope flap gradient");
    assert.ok(code.includes('aria-label="Open wax-sealed Christmas envelope"'));
    assert.ok(code.includes("A Special Christmas Gift For You"));
    assert.ok(code.includes("A special Christmas gift from"));
    assert.ok(code.includes("Tap to Open Your Gift"));
    assert.ok(code.includes("safe-top"));
    assert.ok(code.includes("safe-bottom"));
    assert.doesNotMatch(code, /\b100vh\b/);
  });

  it("Scene1Greeting and Scene2SenderTribute render opened Letter Cards with Follow the Star swipe-up/tap and double-tap guard", async () => {
    const [scene1Raw, scene2Raw] = await Promise.all([
      readFile(path.join(SCENES_DIR, "Scene1Greeting.tsx"), "utf8"),
      readFile(path.join(SCENES_DIR, "Scene2SenderTribute.tsx"), "utf8"),
    ]);
    const scene1Code = stripJsComments(scene1Raw);
    const scene2Code = stripJsComments(scene2Raw);

    for (const [name, code] of [
      ["Scene1Greeting.tsx", scene1Code],
      ["Scene2SenderTribute.tsx", scene2Code],
    ]) {
      assert.ok(
        code.includes('data-interactive-stage="true"'),
        `${name} must mark letter stage with data-interactive-stage="true"`,
      );
      assert.ok(code.includes("pointer-events-auto"), `${name} must use pointer-events-auto`);
      assert.ok(code.includes("touch-none"), `${name} must lock swipe surface with touch-none`);
      assert.ok(code.includes("isLastLetterScene"), `${name} must handle isLastLetterScene`);
      assert.ok(code.includes("hasTransitionedRef"), `${name} must guard against double-tap transitions`);
      assert.ok(code.includes("isFlyingOut"), `${name} must animate fly-up transition`);
      assert.ok(code.includes("onAnimationComplete"), `${name} must advance on fly-up completion`);
      assert.ok(code.includes("stopPropagation"), `${name} must stop event propagation`);
    }

    assert.ok(scene1Code.includes("Follow the Star ↑"));
    assert.ok(scene1Code.includes("Read Note →"));
    assert.ok(scene2Code.includes("Swipe up or tap to Follow the Star ↑"));
  });

  it("Scene4Reason through Scene7Receive implement interactive Redemption beats with accessible fallbacks", async () => {
    const [scene4Raw, scene5Raw, scene6Raw, scene7Raw] = await Promise.all([
      readFile(path.join(SCENES_DIR, "Scene4Reason.tsx"), "utf8"),
      readFile(path.join(SCENES_DIR, "Scene5PerfectGift.tsx"), "utf8"),
      readFile(path.join(SCENES_DIR, "Scene6EternalLife.tsx"), "utf8"),
      readFile(path.join(SCENES_DIR, "Scene7Receive.tsx"), "utf8"),
    ]);
    const scene4Code = stripJsComments(scene4Raw);
    const scene5Code = stripJsComments(scene5Raw);
    const scene6Code = stripJsComments(scene6Raw);
    const scene7Code = stripJsComments(scene7Raw);

    // Scene 4: Why He Came (Penalty of Sin -> Cross silhouette)
    assert.ok(scene4Code.includes('data-interactive-stage="true"'));
    assert.ok(scene4Code.includes("scene4CrossWood"));
    assert.ok(scene4Code.includes("isRevealed"));
    assert.match(scene4Code, /penalty/i);
    assert.ok(scene4Code.includes("Tap or swipe to see why He came →"));
    assert.ok(scene4Code.includes("Continue →"));
    assert.ok(scene4Code.includes("stopPropagation"));

    // Scene 5: The Cross (Press & Hold "Lay It at the Cross" + tap fallback)
    assert.ok(scene5Code.includes('data-interactive-stage="true"'));
    assert.ok(scene5Code.includes("HOLD_DURATION_MS"));
    assert.ok(scene5Code.includes("RING_CIRCUMFERENCE"));
    assert.ok(scene5Code.includes("shadowOverlayOpacity"));
    assert.ok(scene5Code.includes("Hold to lay your burdens at the Cross"));
    assert.ok(scene5Code.includes("Tap to lay burdens at the Cross"));
    assert.ok(scene5Code.includes("Continue →"));
    assert.ok(scene5Code.includes("stopPropagation"));

    // Scene 6: Buried & Risen (Stone Tomb + Swipe Right to Roll Stone Away)
    assert.ok(scene6Code.includes('data-interactive-stage="true"'));
    assert.ok(scene6Code.includes("ROLL_THRESHOLD"));
    assert.ok(scene6Code.includes('role="slider"'));
    assert.ok(scene6Code.includes("scene6StoneGrad"));
    assert.ok(scene6Code.includes("Swipe right to roll the stone away"));
    assert.ok(scene6Code.includes("Tap to roll the stone away →"));
    assert.ok(scene6Code.includes("Continue →"));
    assert.ok(scene6Code.includes("stopPropagation"));

    // Scene 7: Receive the Free Gift (Tap to Open Your Hands & Receive)
    assert.ok(scene7Code.includes('data-interactive-stage="true"'));
    assert.ok(scene7Code.includes("hasReceived"));
    assert.match(scene7Code, /Tap to Open Your Hands.*Receive/);
    assert.ok(scene7Code.includes("Pray to Receive Him →"));
    assert.ok(scene7Code.includes("stopPropagation"));
  });
});

describe("StoryPlayer.tsx Day 3 invariants", () => {
  it("imports and renders all 6 Day 3 scene components while preserving Scene 3 and Scene 8", async () => {
    const raw = await readFile(
      path.join(ROOT_DIR, "src", "components", "story", "StoryPlayer.tsx"),
      "utf8",
    );
    const code = stripJsComments(raw);

    for (const { symbol } of SCENE_COMPONENT_SPECS) {
      assert.ok(
        code.includes(symbol),
        `StoryPlayer.tsx must import ${symbol}`,
      );
      assert.match(
        code,
        new RegExp(`<${symbol}\\b`),
        `StoryPlayer.tsx must render <${symbol} />`,
      );
    }

    assert.doesNotMatch(
      code,
      /Scene\s*\{currentScene\.id\}/,
      "StoryPlayer.tsx must not render placeholder 'Scene {currentScene.id}' label",
    );

    assert.doesNotMatch(
      code,
      /\b100vh\b/,
      "StoryPlayer.tsx must never use 100vh",
    );

    // Scene 3 Day 4 hero Nativity component
    const scene3CaseMatch = code.match(
      /case\s+3\s*:([\s\S]*?)(?=case\s+\d|default\s*:)/,
    );
    assert.ok(scene3CaseMatch, "StoryPlayer.tsx must include a case 3 branch");
    assert.match(
      scene3CaseMatch[1],
      /<Scene3Birth\b/,
      "StoryPlayer.tsx case 3 must render <Scene3Birth />",
    );
    assert.match(
      scene3CaseMatch[1],
      /\bsceneProgress\b/,
      "StoryPlayer.tsx case 3 must pass sceneProgress to <Scene3Birth />",
    );
    assert.match(
      scene3CaseMatch[1],
      /\bisPaused\b/,
      "StoryPlayer.tsx case 3 must pass isPaused to <Scene3Birth />",
    );

    // Scene 8 prayer card & Prayer Gate preserved for Day 5
    assert.ok((await readFile("src/components/story/scenes/Scene8Prayer.tsx", "utf8")).includes("PRAYER_LINES"));
    assert.ok((await readFile("src/components/story/scenes/Scene8Prayer.tsx", "utf8")).includes("Amen, I Prayed This"));
    assert.ok((await readFile("src/components/story/scenes/Scene8Prayer.tsx", "utf8")).includes("Read again"));
    assert.match(code, /goNext[\s\S]*?currentScene\.id\s*===\s*8[\s\S]*?return/);
  });

  it("relocates data-testid='live-caption' to a min-h-[52px] upper container before <motion.article> and <footer>", async () => {
    const raw = await readFile(
      path.join(ROOT_DIR, "src", "components", "story", "StoryPlayer.tsx"),
      "utf8",
    );
    const code = stripJsComments(raw);

    const captionMatches = code.match(/data-testid=["']live-caption["']/g) ?? [];
    assert.equal(
      captionMatches.length,
      1,
      "StoryPlayer.tsx must render exactly one data-testid='live-caption' element",
    );

    const headerEndIdx = code.indexOf("</header>");
    const captionIdx = code.search(/data-testid=["']live-caption["']/);
    const articleIdx = code.indexOf("<motion.article");
    const footerIdx = code.indexOf("<footer");

    assert.ok(headerEndIdx !== -1, "Must include </header>");
    assert.ok(captionIdx !== -1, "Must include data-testid='live-caption'");
    assert.ok(articleIdx !== -1, "Must include <motion.article");
    assert.ok(footerIdx !== -1, "Must include <footer");

    assert.ok(
      headerEndIdx < captionIdx && captionIdx < articleIdx && articleIdx < footerIdx,
      "data-testid='live-caption' must appear after </header>, before <motion.article>, and before <footer>",
    );

    const upperBlock = code.slice(headerEndIdx, articleIdx);
    assert.ok(
      upperBlock.includes("min-h-[52px]"),
      "Upper caption container must reserve min-h-[52px]",
    );
    assert.match(
      upperBlock,
      /currentScene\.id\s*!==\s*8/,
      "Upper caption container must be gated on currentScene.id !== 8",
    );
    assert.match(
      upperBlock,
      /role=["']status["']/,
      "live-caption must include role='status'",
    );
    assert.match(
      upperBlock,
      /aria-live=["']polite["']/,
      "live-caption must include aria-live='polite'",
    );
  });

  it("implements horizontal swipe navigation with threshold >= 48, 1.2 ratio, interactive selector guard, touch-pan-y, and goNext/goPrev", async () => {
    const raw = await readFile(
      path.join(ROOT_DIR, "src", "components", "story", "StoryPlayer.tsx"),
      "utf8",
    );
    const code = stripJsComments(raw);

    assert.ok(code.includes("onTouchStart"), "Must attach onTouchStart handler");
    assert.ok(code.includes("onTouchEnd"), "Must attach onTouchEnd handler");
    assert.ok(code.includes("touch-pan-y"), "Must apply touch-pan-y");
    assert.match(
      code,
      /\b48\b/,
      "Horizontal swipe must enforce 48px minimum distance threshold",
    );
    assert.match(
      code,
      /\b1\.2\b/,
      "Horizontal swipe must enforce 1.2 horizontal-to-vertical ratio",
    );

    for (const selectorToken of [
      "button",
      "a",
      "input",
      "textarea",
      '[role="button"]',
    ]) {
      assert.ok(
        code.includes(selectorToken),
        `Swipe start guard must ignore interactive element selector ${selectorToken}`,
      );
    }

    const touchEndIdx = code.indexOf("handleTouchEnd");
    assert.ok(touchEndIdx !== -1, "Must define handleTouchEnd handler");
    const returnIdx = code.indexOf("return (", touchEndIdx);
    const touchEndBlock = code.slice(
      touchEndIdx,
      returnIdx !== -1 ? returnIdx : undefined,
    );
    assert.match(
      touchEndBlock,
      /\bgoNext\s*\(\s*\)/,
      "handleTouchEnd must call goNext() on swipe left",
    );
    assert.match(
      touchEndBlock,
      /\bgoPrev\s*\(\s*\)/,
      "handleTouchEnd must call goPrev() on swipe right",
    );
  });

  it("enforces Guided Interactive Pacing, interactive stage touch guard, footer Back/Next fallback, and scene callback wiring", async () => {
    const raw = await readFile(
      path.join(ROOT_DIR, "src", "components", "story", "StoryPlayer.tsx"),
      "utf8",
    );
    const code = stripJsComments(raw);

    assert.ok(
      code.includes('[data-interactive-stage="true"]'),
      "StoryPlayer swipe guard must ignore [data-interactive-stage='true']",
    );
    assert.ok(code.includes("isLastLetterScene"));
    assert.ok(code.includes("onContinue: goNext"));
    assert.ok(code.includes("onRequestNext: goNext"));
    assert.ok(code.includes("onRequestPrev: goPrev"));
    assert.ok(code.includes("onPlayChime={handlePlayChime}"));
    assert.ok(code.includes("← Back"));
    assert.ok(code.includes("Next →"));

    // Guided Interactive Pacing: handleSceneComplete on Scenes 1-7 sets progress=1 without advancing index
    const completeMatch = code.match(
      /const\s+handleSceneComplete\s*=\s*\(\)\s*=>\s*\{([\s\S]*?)\n\s*\};/,
    );
    assert.ok(completeMatch, "StoryPlayer must define handleSceneComplete");
    assert.ok(completeMatch[1].includes("setSceneProgress(1)"));
    assert.ok(completeMatch[1].includes("setActiveCaptionIndex(-1)"));
    assert.doesNotMatch(
      completeMatch[1],
      /setActiveIndex\s*\(/,
      "Guided Interactive Pacing must not auto-advance activeIndex when audio ends",
    );
  });
});

describe("Day 3 scope guard (no premature Day 4-10 files)", () => {
  it("does not pre-create Day 4-10 files", async () => {
    for (const relPath of PREMATURE_DAY4_TO_10_PATHS) {
      const exists = await pathExists(relPath);
      assert.equal(
        exists,
        false,
        `Premature Day 4-10 file must not exist yet: ${relPath}`,
      );
    }
  });
});
