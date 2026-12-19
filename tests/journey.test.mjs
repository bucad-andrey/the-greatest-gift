import test from "node:test";
import { gsap } from "gsap";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { statSync } from "node:fs";
import {
  journey,
  lockAxis,
  travel,
  canLeave,
  script,
} from "../src/lib/journey.ts";
import { audioManager, AudioManager } from "../src/lib/audioManager.ts";

const hooks = registerHooks({
  resolve(spec, ctx, next) {
    if (spec.startsWith("@/lib/"))
      return next(
        new URL("../src/" + spec.slice(2) + ".ts", import.meta.url).href,
        ctx,
      );
    if (spec === "./timeline") return next("./timeline.ts", ctx);
    return next(spec, ctx);
  },
});
const { control } = await import("../src/components/story/journey/control.ts");
hooks.deregister();

test("each travel shot takes one swipe and rejects an ambiguous diagonal", async (t) => {
  for (const shot of script.filter((s) => s.action === "travel")) {
    await t.test(shot.id, (sub) => {
      const { send, callbacks, advance, exits } = setup(sub, shot.id);
      callbacks.onEnd();
      send("pointerdown", 190, 300);
      send("pointerup", 260, 372);
      advance(1800);
      assert.equal(exits(), 0);
      const [dx, dy] = {
        down: [0, 80],
        up: [0, -80],
        left: [-80, 0],
        right: [80, 0],
      }[shot.direction];
      send("pointerdown", 190, 300);
      send("pointerup", 190 + dx, 300 + dy);
      advance(1800);
      assert.equal(exits(), 1);
    });
  }
});

test("the later visit uses a house, with gifts appearing after the caravan exits", async () => {
  const { buildTimeline } = await import(
    "../src/components/story/journey/timeline.ts"
  );
  const layers = Object.fromEntries(
    ["house", "gifts", "caravan", "family", "newborn"].map((layer) => [
      layer,
      { dataset: { layer }, style: {} },
    ]),
  );
  const stage = {
    querySelectorAll: (q) =>
      q === "[data-layer]" ? Object.values(layers) : [],
  };
  const timeline = buildTimeline(
    stage,
    script,
    script.findIndex((s) => s.id === "gifts"),
  );
  timeline.progress(0.5);
  assert.equal(layers.caravan.style.visibility, "hidden");
  assert.equal(layers.house.style.visibility, "visible");
  assert.equal(layers.gifts.style.visibility, "hidden");
  timeline.progress(1);
  assert.equal(layers.gifts.style.visibility, "visible");
  assert.equal(layers.family.style.visibility, "hidden");
  assert.equal(layers.newborn.style.visibility, "hidden");
  timeline.kill();
});

test("the camera reveals the child at birth and rolls the stone in both directions", async () => {
  const { buildTimeline } = await import(
    "../src/components/story/journey/timeline.ts"
  );
  for (const [id, layer] of [
    ["birth", "newborn"],
    ["risen", "stone"],
    ["choir", "choir"],
    ["star", "letter"],
  ]) {
    const el = { dataset: { layer }, style: {} };
    const stage = {
      querySelectorAll: (q) => (q === "[data-layer]" ? [el] : []),
    };
    const timeline = buildTimeline(
      stage,
      script,
      script.findIndex((s) => s.id === id),
    );
    const start = { ...el.style };
    if (id === "birth") assert.equal(start.visibility, "hidden");
    timeline.progress(0.2);
    if (id === "choir" || id === "birth") assert.deepEqual(el.style, start);
    timeline.progress(1);
    if (id === "birth") assert.equal(el.style.opacity, "1");
    if (id === "risen") assert.match(el.style.transform, /rotate\(2\./);
    if (id === "star") assert.equal(el.style.visibility, "hidden");
    timeline.progress(0);
    assert.deepEqual(el.style, start);
    timeline.kill();
  }
});

test("reduced motion keeps the star scene still until a swipe is accepted", (t) => {
  const { send, layer, callbacks, advance, exits } = setup(t, "star");
  callbacks.onEnd();
  const origin = layer.style.transform;
  send("pointerdown", 180, 200);
  send("pointermove", 180, 710);
  assert.equal(layer.style.transform, origin);
  send("pointercancel");
  advance(1000);
  assert.equal(exits(), 0);
  send("pointerdown", 180, 200);
  send("pointerup", 180, 280);
  assert.notEqual(layer.style.transform, origin);
  advance(650);
  assert.equal(exits(), 1);
});

test("one downward swipe completes the star and cues the next shot once", (t) => {
  const { send, callbacks, advance, exits } = setup(t, "star", false);
  callbacks.onEnd();
  send("pointerdown", 180, 200);
  send("pointermove", 180, 280);
  send("pointerup", 180, 280);
  const tween = gsap.globalTimeline
    .getChildren(false, true, false)
    .find((item) => item.duration() > 0.35);
  assert.ok(tween);
  tween.progress(1);
  assert.equal(exits(), 0);
  advance(600);
  advance(2000);
  assert.equal(exits(), 1);
});

test("review routes preserve chronology, narration inventory, optional sender and prayer boundary", () => {
  assert.deepEqual(
    journey(true, false).map((s) => s.id),
    ["star", "caravan", "choir"],
  );
  assert.equal(
    journey(false, false).some((s) => s.chapterId === 2),
    false,
  );
  assert.equal(journey(false, true)[1].chapterId, 2);
  assert.equal(script.at(-1).id, "receive");
  assert.ok(
    script.findIndex((s) => s.id === "shepherds") <
      script.findIndex((s) => s.id === "caravan"),
  );
  assert.equal(new Set(script.map((s) => s.id)).size, script.length);
  journey(false, true).forEach((s, i) => {
    assert.equal(s.nextSequenceId, script[i + 1]?.id);
    assert.ok(
      statSync("public/rehearsal/" + s.narrationId + ".mp3").size > 1000,
    );
    assert.ok(s.chapterId < 8);
  });
});
test("axis threshold, diagonal rejection and four directions at five portrait widths", () => {
  assert.equal(lockAxis(7, 0), undefined);
  assert.equal(lockAxis(8, 0), "x");
  assert.equal(lockAxis(6, 8), "y");
  assert.equal(lockAxis(71, 70), undefined);
  for (const w of [360, 375, 390, 412, 430]) {
    for (const [direction, x, y] of [
      ["left", -w, 0],
      ["right", w, 0],
      ["up", 0, -844],
      ["down", 0, 844],
    ]) {
      const shot = { ...script[0], direction, travelViewports: 1 };
      assert.equal(travel(shot, 0, x / 2, y / 2, w, 844), 0.5);
      assert.equal(travel(shot, 0.5, -x / 2, -y / 2, w, 844), 0);
      assert.equal(travel(shot, 0.5, x, y, w, 844), 1);
    }
  }
});
test("step and settle respect shot boundaries", () => {
  for (const shot of script) assert.deepEqual(shot.checkpoints, [0, 1]);
  for (const [p, ready, dir] of [
    [0.9, true, 1],
    [1, false, 1],
    [1, true, -1],
  ])
    assert.equal(canLeave(p, ready, dir), false);
  assert.ok(canLeave(1, true, 1));
});

function setup(t, id, reduced = true) {
  const root = new EventTarget();
  let tick,
    callbacks,
    exits = 0,
    now = 1000,
    chimes = 0;
  const layer = { dataset: { layer: "front" }, style: {} };
  Object.assign(root, {
    querySelectorAll: (q) => (q === "[data-layer]" ? [layer] : []),
    clientWidth: 390,
    clientHeight: 844,
    setPointerCapture() {},
    hasPointerCapture() {
      return false;
    },
  });
  globalThis.window = Object.assign(new EventTarget(), {
    innerWidth: 390,
    setInterval(fn) {
      tick = fn;
      return 0;
    },
  });
  globalThis.document = { hidden: false };
  t.mock.method(performance, "now", () => now);
  t.mock.method(audioManager, "playMoment", (_id, _next, c) => {
    callbacks = c;
  });
  for (const method of ["stopVoice", "pause", "resume", "swellBgm"])
    t.mock.method(audioManager, method, () => {});
  t.mock.method(audioManager, "playChime", () => chimes++);
  const shots = journey(false, true);
  const c = control(
    root,
    shots,
    shots.findIndex((s) => s.id === id),
    reduced,
    {
      ready() {},
      finished() {
        exits++;
      },
      activity() {},
      progress() {},
      help() {},
    },
  );
  t.after(() => {
    c.dispose();
    delete globalThis.window;
    delete globalThis.document;
  });
  return {
    c,
    layer,
    callbacks,
    exits: () => exits,
    chimes: () => chimes,
    advance(ms) {
      now += ms;
      tick();
    },
    send(type, x = 0, y = 0) {
      root.dispatchEvent(
        Object.assign(new Event(type), {
          clientX: x,
          clientY: y,
          deltaX: x,
          deltaY: y,
          pointerId: 1,
          isPrimary: true,
          button: 0,
        }),
      );
    },
  };
}

test("camera reverses and cancellation restores the checkpoint", (t) => {
  const { send, layer } = setup(t, "caravan", false);
  const initial = layer.style.transform;
  send("pointerdown", 330, 410);
  send("pointermove", 120, 410);
  assert.notEqual(layer.style.transform, initial);
  send("pointermove", 330, 410);
  assert.equal(layer.style.transform, initial);
  send("pointermove", 120, 410);
  send("pointercancel");
  assert.equal(layer.style.transform, initial);
});
test("a single wheel burst cannot skip the shot, sideways noise is ignored", (t) => {
  const { send, advance, callbacks, exits } = setup(t, "star");
  callbacks.onEnd();
  advance(210);
  for (let i = 0; i < 8; i++) {
    send("wheel", 100, 0);
    advance(210);
  }
  for (let i = 0; i < 12; i++) send("wheel", 0, 100);
  assert.equal(exits(), 0);
  advance(600);
  assert.equal(exits(), 1);
});
test("choir chime plays once even on reversal and narration gates departure", (t) => {
  const { c, callbacks, chimes, exits, advance } = setup(t, "choir");
  c.move();
  c.move();
  c.move();
  c.move(-1);
  c.move();
  c.move();
  assert.equal(chimes(), 1);
  assert.equal(exits(), 0);
  callbacks.onEnd();
  advance(1600);
  assert.equal(exits(), 1);
});
test("hidden and paused time cannot consume fallback or assisted prayer boundary", (t) => {
  const { c, callbacks, advance, exits } = setup(t, "receive");
  callbacks.onLoadError();
  c.assist(true);
  document.hidden = true;
  advance(15000);
  document.hidden = false;
  c.pause(true);
  advance(20000);
  c.pause(false);
  advance(1200);
  assert.equal(exits(), 0);
  advance(8000);
  assert.equal(exits(), 1);
  advance(20000);
  assert.equal(exits(), 1);
});
test("dragging during a Cross hold cancels it and a fresh hold can finish", (t) => {
  const { send, callbacks, advance, exits } = setup(t, "cross", false);
  const holdTween = () =>
    gsap.globalTimeline
      .getChildren(false, true, false)
      .find((tween) => tween.duration() === 1.2 && tween.progress() < 1);
  callbacks.onEnd();
  send("pointerdown", 200, 300);
  const interrupted = holdTween();
  assert.ok(interrupted);
  interrupted.progress(0.6);
  send("pointermove", 224, 302);
  assert.equal(holdTween(), undefined);
  send("pointerup", 224, 302);
  advance(1800);
  assert.equal(exits(), 0);

  send("pointerdown", 200, 300);
  const deliberate = holdTween();
  assert.ok(deliberate);
  deliberate.progress(1);
  send("pointerup", 200, 300);
  advance(600);
  assert.equal(exits(), 1);
});
test("tap on Cross is a complete fallback", (t) => {
  const { send, callbacks, advance, exits } = setup(t, "cross");
  callbacks.onEnd();
  send("pointerdown", 200, 300);
  send("pointerup", 200, 300);
  advance(600);
  assert.equal(exits(), 1);
});
test("narration cannot allocate a Howl before the opening gesture", () => {
  globalThis.window = {};
  globalThis.document = {};
  try {
    const engine = new AudioManager({
      createHowl() {
        throw new Error("premature audio");
      },
    });
    engine.playMoment("star", "choir", {});
  } finally {
    delete globalThis.window;
    delete globalThis.document;
  }
});

test("a failed rehearsal preload gets a fresh attempt when its shot begins", () => {
  const voices = [];
  globalThis.window = {};
  globalThis.document = {};
  const engine = new AudioManager({
    createHowl(options) {
      const listeners = new Map();
      const clip = {
        src: options.src[0],
        played: false,
        unloaded: false,
        state() {
          return "unloaded";
        },
        off(event) {
          if (event) listeners.delete(event);
          else listeners.clear();
          return this;
        },
        once(event, fn) {
          listeners.set(event, fn);
          return this;
        },
        on(event, fn) {
          listeners.set(event, fn);
          return this;
        },
        play() {
          this.played = true;
          return 1;
        },
        playing() {
          return this.played;
        },
        load() {
          listeners.get("loaderror")?.();
          return this;
        },
        stop() {
          return this;
        },
        unload() {
          this.unloaded = true;
          return this;
        },
        volume() {
          return 0.35;
        },
        fade() {
          return this;
        },
      };
      voices.push(clip);
      return clip;
    },
  });

  try {
    engine.unlockAndStartBgm();
    engine.playMoment("star", "caravan", {});
    const firstCaravan = voices.find(
      (voice) => voice.src === "/rehearsal/caravan.mp3",
    );
    assert.ok(firstCaravan?.unloaded);
    engine.playMoment("caravan", undefined, {});
    const retry = voices.findLast(
      (voice) => voice.src === "/rehearsal/caravan.mp3",
    );
    assert.notEqual(firstCaravan, retry);
    assert.ok(retry.played);
  } finally {
    engine.dispose();
    delete globalThis.window;
    delete globalThis.document;
  }
});
