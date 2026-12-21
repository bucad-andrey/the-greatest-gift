import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import net from "node:net";
import path from "node:path";

import {
  PRAYER_LINES,
  STORY_SCENES,
  getActiveScenes,
} from "../src/lib/storyConfig.ts";

const ROOT_DIR = process.cwd();
const REQUIRED_DRAWIO_PAGES = [
  "1. User Flow",
  "2. System Architecture",
  "3. Storyboard (Visual Flow)",
  "4. 10-Day Roadmap",
];

/**
 * Strips single-line and block comments from source text so invariant checks
 * target executable code rather than explanatory Day 2/doc comments.
 */
function stripJsComments(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
}

/**
 * Extracts visible text from SSR HTML by removing script/style blocks,
 * HTML comments (e.g. React SSR hydration markers), and tags.
 */
function extractVisibleText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Binds an ephemeral TCP port on 127.0.0.1 and returns the free port number.
 */
function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        server.close(() => reject(new Error("Failed to acquire TCP port")));
        return;
      }
      const { port } = address;
      server.close((closeErr) => {
        if (closeErr) {
          reject(closeErr);
          return;
        }
        resolve(port);
      });
    });
  });
}

async function stopChildProcess(child) {
  if (!child) {
    return;
  }

  child.stdout?.destroy();
  child.stderr?.destroy();

  if (child.exitCode !== null || child.signalCode !== null) {
    return;
  }

  const exitPromise = new Promise((resolve) => {
    child.once("exit", resolve);
  });

  try {
    child.kill("SIGTERM");
  } catch {
    // Process may already be gone.
  }

  const exitedGracefully = await Promise.race([
    exitPromise.then(() => true),
    new Promise((resolve) => {
      const timer = setTimeout(() => resolve(false), 2000);
      timer.unref();
    }),
  ]);

  if (!exitedGracefully && child.exitCode === null && child.signalCode === null) {
    try {
      child.kill("SIGKILL");
    } catch {
      // Ignore if already terminated.
    }
    await Promise.race([
      exitPromise,
      new Promise((resolve) => {
        const timer = setTimeout(resolve, 2000);
        timer.unref();
      }),
    ]);
  }
}

async function waitForServer(url, child, getLogs, timeoutMs = 20000) {
  const deadline = Date.now() + timeoutMs;
  let lastError = null;

  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(
        `Next.js server exited early (code=${child.exitCode}, signal=${child.signalCode}).\n${getLogs()}`,
      );
    }

    try {
      const res = await fetch(url, { headers: { connection: "close" } });
      await res.body?.cancel();
      if (res.status < 500) {
        return;
      }
      lastError = new Error(`Server responded with status ${res.status}`);
    } catch (err) {
      lastError = err;
    }

    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  throw new Error(
    `Timed out waiting for Next.js server at ${url}: ${String(lastError)}\n${getLogs()}`,
  );
}

describe("storyConfig contract", () => {
  it("defines 8 STORY_SCENES with IDs 1..8 and Scene 2 marked optional", () => {
    assert.equal(STORY_SCENES.length, 8);
    assert.deepEqual(
      STORY_SCENES.map((scene) => scene.id),
      [1, 2, 3, 4, 5, 6, 7, 8],
    );

    const scene2 = STORY_SCENES.find((scene) => scene.id === 2);
    assert.ok(scene2, "Scene 2 must exist");
    assert.equal(scene2.optional, true);

    for (const scene of STORY_SCENES) {
      assert.ok(scene.title.trim().length > 0, `Scene ${scene.id} title`);
      assert.ok(
        scene.subtitle.trim().length > 0,
        `Scene ${scene.id} subtitle`,
      );
      assert.match(scene.audioPath, /^\/audio\/vo-0[1-8]-[a-z-]+\.mp3$/);
      assert.ok(
        Number.isFinite(scene.defaultDurationMs) && scene.defaultDurationMs > 0,
        `Scene ${scene.id} defaultDurationMs must be positive`,
      );
    }

    const scene6 = STORY_SCENES.find((scene) => scene.id === 6);
    assert.ok(scene6?.scriptureRef?.includes("John 3:16"));
    assert.ok(scene6?.scriptureRef?.includes("Romans 6:23"));
  });

  it("defines PRAYER_LINES with non-empty lines", () => {
    assert.ok(Array.isArray(PRAYER_LINES));
    assert.ok(PRAYER_LINES.length >= 4);
    for (const line of PRAYER_LINES) {
      assert.equal(typeof line, "string");
      assert.ok(line.trim().length > 0);
    }
  });

  it("excludes Scene 2 when gift or senderName is absent or blank", () => {
    const expectedIds = [1, 3, 4, 5, 6, 7, 8];
    const cases = [
      getActiveScenes(),
      getActiveScenes(undefined),
      getActiveScenes(null),
      getActiveScenes({ senderName: "" }),
      getActiveScenes({ senderName: "   " }),
      getActiveScenes({ senderName: "\t\n " }),
    ];

    for (const scenes of cases) {
      assert.equal(scenes.length, 7);
      assert.deepEqual(
        scenes.map((scene) => scene.id),
        expectedIds,
      );
    }
  });

  it("includes all 8 scenes when senderName is non-empty", () => {
    const scenes = getActiveScenes({ senderName: "Andrey" });
    assert.equal(scenes.length, 8);
    assert.deepEqual(
      scenes.map((scene) => scene.id),
      [1, 2, 3, 4, 5, 6, 7, 8],
    );

    const paddedScenes = getActiveScenes({ senderName: "  Andrey  " });
    assert.equal(paddedScenes.length, 8);
    assert.deepEqual(
      paddedScenes.map((scene) => scene.id),
      [1, 2, 3, 4, 5, 6, 7, 8],
    );
  });

  it("returns a new array without mutating STORY_SCENES", () => {
    const defaultScenes = getActiveScenes();
    const personalizedScenes = getActiveScenes({ senderName: "Andrey" });

    assert.notEqual(defaultScenes, STORY_SCENES);
    assert.notEqual(personalizedScenes, STORY_SCENES);
    assert.notEqual(defaultScenes, personalizedScenes);

    const snapshotIds = STORY_SCENES.map((scene) => scene.id);
    defaultScenes.pop();
    personalizedScenes.reverse();

    assert.deepEqual(
      STORY_SCENES.map((scene) => scene.id),
      snapshotIds,
    );
    assert.equal(STORY_SCENES.length, 8);
  });
});

describe("Next.js production HTTP verification", () => {
  let serverChild = null;
  let baseUrl = "";

  after(async () => {
    await stopChildProcess(serverChild);
    serverChild = null;
  });

  async function ensureServerRunning() {
    if (serverChild && baseUrl) {
      return baseUrl;
    }

    const port = await getFreePort();
    const nextBin = path.join(ROOT_DIR, "node_modules", "next", "dist", "bin", "next");
    const stdoutChunks = [];
    const stderrChunks = [];

    serverChild = spawn(
      process.execPath,
      [nextBin, "start", "-H", "127.0.0.1", "-p", String(port)],
      {
        cwd: ROOT_DIR,
        env: {
          ...process.env,
          NODE_ENV: "production",
        },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );

    serverChild.stdout?.on("data", (chunk) => {
      stdoutChunks.push(chunk.toString("utf8"));
    });
    serverChild.stderr?.on("data", (chunk) => {
      stderrChunks.push(chunk.toString("utf8"));
    });

    baseUrl = `http://127.0.0.1:${port}`;
    await waitForServer(baseUrl, serverChild, () =>
      `stdout:\n${stdoutChunks.join("")}\nstderr:\n${stderrChunks.join("")}`,
    );

    return baseUrl;
  }

  it("serves default landing copy on GET / without personalized sender", async () => {
    const url = await ensureServerRunning();
    const response = await fetch(`${url}/`, {
      headers: { connection: "close" },
    });
    assert.equal(response.status, 200);

    const html = await response.text();
    const visibleText = extractVisibleText(html);

    assert.ok(visibleText.includes("A Special Christmas Gift For You"));
    assert.ok(!visibleText.includes("A special Christmas gift from"));
    assert.ok(visibleText.includes("Tap to Open Your Gift"));
  });

  it("serves personalized greeting on GET /?demoSender=Andrey", async () => {
    const url = await ensureServerRunning();
    const response = await fetch(`${url}/?demoSender=Andrey`, {
      headers: { connection: "close" },
    });
    assert.equal(response.status, 200);

    const html = await response.text();
    const visibleText = extractVisibleText(html);

    assert.ok(visibleText.includes("Andrey"));
    assert.ok(visibleText.includes("A special Christmas gift from"));
    assert.ok(visibleText.includes("Tap to Open Your Gift"));
  });

  it("falls back to default landing copy on GET /?demoSender=%20%20", async () => {
    const url = await ensureServerRunning();
    const response = await fetch(`${url}/?demoSender=%20%20`, {
      headers: { connection: "close" },
    });
    assert.equal(response.status, 200);

    const html = await response.text();
    const visibleText = extractVisibleText(html);

    assert.ok(visibleText.includes("A Special Christmas Gift For You"));
    assert.ok(!visibleText.includes("A special Christmas gift from"));
  });
});

describe("static and structural invariants", () => {
  it("keeps christmas-gospel-flow.drawio valid with all required diagram pages", async () => {
    const xml = await readFile(
      path.join(ROOT_DIR, "christmas-gospel-flow.drawio"),
      "utf8",
    );
    assert.ok(xml.includes("<mxfile"), "Must be a multi-page draw.io mxfile");
    assert.ok(xml.includes("</mxfile>"), "Must close mxfile cleanly");
    for (const pageName of REQUIRED_DRAWIO_PAGES) {
      assert.ok(
        xml.includes(`name="${pageName}"`),
        `Missing draw.io page: ${pageName}`,
      );
    }
  });

  it("includes required sections in AGENTS.md, docs/ROADMAP.md, and docs/ARCHITECTURE.md", async () => {
    const [agentsMd, roadmapMd, architectureMd] = await Promise.all([
      readFile(path.join(ROOT_DIR, "AGENTS.md"), "utf8"),
      readFile(path.join(ROOT_DIR, "docs", "ROADMAP.md"), "utf8"),
      readFile(path.join(ROOT_DIR, "docs", "ARCHITECTURE.md"), "utf8"),
    ]);

    assert.match(agentsMd, /December 25, 2026|Dec 25, 2026/i);
    assert.ok(agentsMd.includes("#0B1120"));
    assert.ok(agentsMd.includes("100dvh"));
    assert.ok(agentsMd.includes("480px"));
    assert.ok(agentsMd.includes("christmas-gospel-flow.drawio"));
    assert.ok(agentsMd.includes("Amen, I Prayed This"));

    for (let day = 1; day <= 10; day += 1) {
      const headingPattern = new RegExp(`^#{1,4}.*\\bDay\\s+${day}\\b`, "im");
      assert.match(
        roadmapMd,
        headingPattern,
        `docs/ROADMAP.md must include Day ${day} heading`,
      );
    }
    assert.match(roadmapMd, /- \[[ xX]\]/);

    assert.ok(architectureMd.includes("christmas-gospel-flow.drawio"));
    assert.match(architectureMd, /\bgifts\b/i);
    assert.ok(architectureMd.includes("sender_name"));
    assert.ok(architectureMd.includes("opengraph-image"));
    assert.ok(architectureMd.includes("soundtrack.mp3"));
    assert.match(architectureMd, /vo-01/i);
    assert.match(architectureMd, /vo-08/i);
  });

  it("enforces layout, safe-area, motion, audio-unlock, and prayer gate invariants in source files", async () => {
    const [layoutTsx, globalsCss, storyPlayerTsx, giftLandingTsx, snowfallTsx] =
      await Promise.all([
        readFile(path.join(ROOT_DIR, "src", "app", "layout.tsx"), "utf8"),
        readFile(path.join(ROOT_DIR, "src", "app", "globals.css"), "utf8"),
        readFile(
          path.join(ROOT_DIR, "src", "components", "story", "StoryPlayer.tsx"),
          "utf8",
        ),
        readFile(
          path.join(ROOT_DIR, "src", "components", "story", "GiftLanding.tsx"),
          "utf8",
        ),
        readFile(
          path.join(
            ROOT_DIR,
            "src",
            "components",
            "story",
            "SnowfallCanvas.tsx",
          ),
          "utf8",
        ),
      ]);

    assert.ok(layoutTsx.includes("viewportFit"));
    assert.ok(
      layoutTsx.includes("Playfair_Display") ||
        (layoutTsx.includes("playfair-display") &&
          layoutTsx.includes("--font-playfair")),
    );
    assert.ok(
      layoutTsx.includes("Plus_Jakarta_Sans") ||
        (layoutTsx.includes("plus-jakarta-sans") &&
          layoutTsx.includes("--font-jakarta")),
    );
    assert.ok(layoutTsx.includes("#0B1120"));

    for (const hex of [
      "#0B1120",
      "#131E3A",
      "#F59E0B",
      "#FEF3C7",
      "#DC2626",
      "#10B981",
    ]) {
      assert.ok(
        globalsCss.toUpperCase().includes(hex),
        `globals.css must include palette token ${hex}`,
      );
    }
    assert.ok(globalsCss.includes("safe-top"));
    assert.ok(globalsCss.includes("safe-bottom"));
    assert.ok(globalsCss.includes("safe-area-inset-top"));
    assert.ok(globalsCss.includes("safe-area-inset-bottom"));

    assert.ok(storyPlayerTsx.includes("h-[100dvh]"));
    assert.ok(storyPlayerTsx.includes("max-w-[480px]"));
    assert.ok((await readFile("src/components/story/scenes/Scene8Prayer.tsx", "utf8")).includes("Amen, I Prayed This"));
    assert.ok((await readFile("src/components/story/CelebrationScreen.tsx", "utf8")).includes("Replay Story"));
    assert.ok(storyPlayerTsx.includes("stopPropagation"));

    assert.ok(giftLandingTsx.includes("Tap to Open Your Gift"));
    assert.ok(giftLandingTsx.includes("A Special Christmas Gift For You"));
    assert.ok(giftLandingTsx.includes("A special Christmas gift from"));
    assert.ok(giftLandingTsx.includes("safe-bottom"));

    assert.ok(snowfallTsx.includes("prefers-reduced-motion"));
    assert.ok(snowfallTsx.includes("visibilitychange"));
    assert.ok(snowfallTsx.includes("requestAnimationFrame"));
    assert.ok(snowfallTsx.includes("cancelAnimationFrame"));

    const codeOnlyFiles = [
      ["src/app/layout.tsx", stripJsComments(layoutTsx)],
      ["src/app/globals.css", globalsCss.replace(/\/\*[\s\S]*?\*\//g, "")],
      [
        "src/components/story/StoryPlayer.tsx",
        stripJsComments(storyPlayerTsx),
      ],
      [
        "src/components/story/GiftLanding.tsx",
        stripJsComments(giftLandingTsx),
      ],
      [
        "src/components/story/SnowfallCanvas.tsx",
        stripJsComments(snowfallTsx),
      ],
    ];

    for (const [fileName, code] of codeOnlyFiles) {
      assert.doesNotMatch(
        code,
        /\b100vh\b/,
        `${fileName} must not use 100vh (use 100dvh)`,
      );
    }

    const storyPlayerCode = stripJsComments(storyPlayerTsx);
    assert.doesNotMatch(
      storyPlayerCode,
      /fetch\s*\([^)]*\/audio\//,
      "Day 1 StoryPlayer must not fetch /audio/ assets",
    );
    assert.doesNotMatch(
      storyPlayerCode,
      /new\s+Howl\s*\(/,
      "Day 1 StoryPlayer must not instantiate Howl with Day 2 audio files",
    );
  });
});
