import test from "node:test";
import { gsap } from "gsap";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readFileSync, statSync } from "node:fs";
import {
  canAutoProceed,
  canLeave,
  getConstellationStep,
  getShotCta,
  journey,
  lockAxis,
  script,
  travel,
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
  for (const shot of script.filter(
    (s) => s.action === "travel" && s.chapterId > 2,
  )) {
    // Chapters 1–2 (letter, sender) now live inside EnvelopeOpening.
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
  assert.equal(
    journey(false, true).some((s) => s.chapterId <= 2),
    false,
  );
  assert.equal(journey(false, true)[0].id, "star");
  assert.equal(script.at(-1).id, "receive");
  assert.ok(
    script.findIndex((s) => s.id === "shepherds") <
      script.findIndex((s) => s.id === "caravan"),
  );
  assert.equal(new Set(script.map((s) => s.id)).size, script.length);
  const route = script.filter((s) => s.chapterId > 2);
  journey(false, true).forEach((s, i) => {
    assert.equal(s.id, route[i].id);
    assert.equal(s.nextSequenceId, route[i + 1]?.id);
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
  globalThis.Element = class Element {};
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
    delete globalThis.Element;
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

function setupPhase2(t, id, reduced = true) {
  const root = new EventTarget();
  let tick,
    callbacks,
    exits = 0,
    now = 1000,
    helps = 0,
    voiceDurMs = 0,
    voicePosMs = 0;
  const voiceProgressEvents = [];
  const shotProgressEvents = [];
  const escalateEvents = [];
  const ambientTaps = [];
  const dragTrails = [];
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
  globalThis.Element = class Element {};
  t.mock.method(performance, "now", () => now);
  t.mock.method(audioManager, "playMoment", (_id, _next, c) => {
    callbacks = c;
  });
  t.mock.method(audioManager, "getVoiceDurationMs", () => voiceDurMs);
  t.mock.method(audioManager, "getVoicePositionMs", () => voicePosMs);
  for (const method of ["stopVoice", "pause", "resume", "swellBgm", "playChime"])
    t.mock.method(audioManager, method, () => {});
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
      help() {
        helps++;
      },
      voiceProgress(p) {
        voiceProgressEvents.push(p);
      },
      shotProgress(p) {
        shotProgressEvents.push(p);
      },
      escalateHint(v) {
        escalateEvents.push(v);
      },
      ambientTap(x, y) {
        ambientTaps.push([x, y]);
      },
      dragTrail(x, y) {
        dragTrails.push([x, y]);
      },
    },
  );
  t.after(() => {
    c.dispose();
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.Element;
  });
  return {
    c,
    callbacks,
    exits: () => exits,
    helps: () => helps,
    voiceProgressEvents,
    shotProgressEvents,
    escalateEvents,
    ambientTaps,
    dragTrails,
    setVoiceTiming(posMs, durMs) {
      voicePosMs = posMs;
      voiceDurMs = durMs;
    },
    advance(ms) {
      now += ms;
      tick();
    },
    send(type, x = 0, y = 0, extra = {}) {
      root.dispatchEvent(
        Object.assign(new Event(type), {
          clientX: x,
          clientY: y,
          deltaX: x,
          deltaY: y,
          pointerId: 1,
          isPrimary: true,
          button: 0,
          ...extra,
        }),
      );
    },
    sendKey(key) {
      window.dispatchEvent(
        Object.assign(new Event("keydown"), {
          key,
          repeat: false,
          ctrlKey: false,
          altKey: false,
          metaKey: false,
        }),
      );
    },
  };
}

test("audioManager.getVoiceProgress and playMoment onProgress are SSR-safe and emit 0..1", () => {
  assert.equal(audioManager.getVoiceProgress(), 0);
  assert.equal(new AudioManager().getVoiceProgress(), 0);

  let mockPos = 0;
  let mockDur = 10;
  const listeners = new Map();
  globalThis.window = {};
  globalThis.document = {};
  const engine = new AudioManager({
    createHowl(options) {
      const clip = {
        src: options.src[0],
        state: () => "loaded",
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
        play: () => 1,
        playing: () => false,
        load() {
          return this;
        },
        stop() {
          return this;
        },
        unload() {
          return this;
        },
        volume: () => 0.35,
        fade() {
          return this;
        },
        seek: () => mockPos,
        duration: () => mockDur,
      };
      return clip;
    },
  });

  try {
    assert.equal(engine.getVoiceProgress(), 0);
    engine.unlockAndStartBgm();
    const events = [];
    engine.playMoment("star", "caravan", {
      onProgress: (p) => events.push(["progress", p]),
      onEnd: () => events.push(["end"]),
    });

    assert.equal(engine.getVoiceProgress(), 0);
    mockPos = 2.5;
    assert.equal(engine.getVoiceProgress(), 0.25);
    mockPos = 15;
    assert.equal(engine.getVoiceProgress(), 1);
    mockDur = 0;
    assert.equal(engine.getVoiceProgress(), 0);

    listeners.get("end")?.();
    assert.deepEqual(events, [["progress", 1], ["end"]]);
    assert.equal(engine.getVoiceProgress(), 1);
  } finally {
    engine.dispose();
    delete globalThis.window;
    delete globalThis.document;
  }
});

test("journey Phase 2 helpers classify auto-proceed, constellation steps, and gesture CTAs", () => {
  const nonAuto = new Set(["cross", "risen", "receive"]);
  for (const shot of script) {
    assert.equal(canAutoProceed(shot), !nonAuto.has(shot.id));
  }

  const expectedSteps = {
    letter: 0,
    sender: 0,
    star: 0,
    village: 0,
    journey: 0,
    stable: 0,
    birth: 0,
    fields: 0,
    angel: 0,
    choir: 0,
    shepherds: 0,
    time: 1,
    caravan: 1,
    gifts: 1,
    light: 1,
    ministry: 2,
    sin: 2,
    reason: 2,
    cross: 2,
    burial: 2,
    risen: 2,
    life: 2,
    receive: 2,
  };
  assert.equal(script.length, 23);
  for (const shot of script) {
    assert.equal(getConstellationStep(shot), expectedSteps[shot.id]);
  }
  assert.equal(getConstellationStep({ ...script[0], chapterId: 8 }), 3);

  const expectedCtas = {
    letter: "Follow the Star ↑",
    sender: "Follow the Star ↑",
    star: "Follow the Star ↓",
    village: "Bethlehem ↓",
    journey: "The long road ←",
    fields: "The night watch →",
    time: "As time passed ↑",
    caravan: "Guide the Caravan ←",
    cross: "Hold at the Cross (1.2s)",
    risen: "Roll the Stone →",
    receive: "Tap to Open Your Hands ✦",
  };
  for (const [id, label] of Object.entries(expectedCtas)) {
    const shot = script.find((s) => s.id === id);
    assert.equal(getShotCta(shot), label);
  }
  assert.equal(
    getShotCta({ ...script[0], id: "custom-hold", action: "hold" }),
    "Hold to Continue",
  );
  assert.equal(
    getShotCta({ ...script[0], id: "custom-tap", action: "tap" }),
    "Tap to Continue",
  );
});

test("listen-then-move emits ambientTap on pre-narration taps and blocks wheel/key skips", async (t) => {
  for (const id of ["star", "cross", "receive"]) {
    await t.test(id, (sub) => {
      const { send, sendKey, advance, exits, helps, ambientTaps, callbacks } =
        setupPhase2(sub, id);

      send("pointerdown", 180, 260);
      send("pointerup", 182, 262);
      send("pointerdown", 200, 310);
      send("pointerup", 201, 311);
      send("pointerdown", 210, 320);
      send("pointerup", 210, 320);

      assert.deepEqual(ambientTaps, [
        [182, 262],
        [201, 311],
        [210, 320],
      ]);

      for (let i = 0; i < 6; i++) {
        send("wheel", 0, 120);
        advance(200);
      }
      sendKey(" ");
      sendKey("Enter");
      sendKey("ArrowDown");
      sendKey("ArrowUp");

      if (id === "star") {
        // Pre-narration incomplete drags must not increment miss() or skip narration.
        for (let i = 0; i < 3; i++) {
          send("pointerdown", 180, 220);
          send("pointermove", 180, 240);
          send("pointerup", 180, 240);
        }
      }

      advance(1200);
      assert.equal(helps(), 0);
      assert.equal(exits(), 0);

      // Verify narration end unlocks normal completion cleanly.
      callbacks.onEnd();
      sendKey("Enter");
      advance(600);
      assert.equal(exits(), 1);
    });
  }
});

test("voiceProgress interpolates when duration is known with seek()===0 and reaches 1 on ready()", (t) => {
  const { advance, setVoiceTiming, voiceProgressEvents, callbacks } =
    setupPhase2(t, "star");

  setVoiceTiming(0, 6000);
  advance(1500);
  const p1 = voiceProgressEvents.at(-1);
  assert.ok(p1 > 0 && p1 <= 0.99);

  advance(1500);
  const p2 = voiceProgressEvents.at(-1);
  assert.ok(p2 > p1 && p2 <= 0.99);

  setVoiceTiming(4500, 6000);
  advance(60);
  assert.equal(voiceProgressEvents.at(-1), 0.75);

  callbacks.onEnd();
  assert.equal(voiceProgressEvents.at(-1), 1);
});

test("escalateHint fires at 3500ms idle after narration and resets on activity", (t) => {
  const { send, advance, callbacks, escalateEvents, helps } = setupPhase2(
    t,
    "cross",
  );
  callbacks.onEnd();
  advance(3400);
  assert.deepEqual(escalateEvents, []);
  assert.equal(helps(), 0);

  advance(150);
  assert.deepEqual(escalateEvents, [true]);
  assert.equal(helps(), 1);

  send("pointerdown", 190, 300);
  assert.deepEqual(escalateEvents, [true, false]);
});

test("12000ms idle auto-proceeds scenic travel shots only and never cross, risen, or receive", async (t) => {
  for (const id of ["star", "caravan"]) {
    await t.test(`auto-proceeds ${id}`, (sub) => {
      const { advance, callbacks, exits } = setupPhase2(sub, id, true);
      callbacks.onEnd();
      advance(11900);
      assert.equal(exits(), 0);
      advance(150);
      advance(600);
      assert.equal(exits(), 1);
    });
  }

  for (const id of ["cross", "risen", "receive"]) {
    await t.test(`never auto-proceeds ${id}`, (sub) => {
      const { advance, callbacks, exits } = setupPhase2(sub, id, true);
      callbacks.onEnd();
      advance(12500);
      advance(12500);
      advance(12500);
      assert.equal(exits(), 0);
    });
  }
});

test("hero haptics fire once per shot via gesture or c.move() and are skipped under reducedMotion", async (t) => {
  const heroExpectations = [
    ["cross", [12, 40, 20]],
    ["risen", 18],
    ["receive", [10, 30, 15]],
  ];

  function mockVibrate(sub) {
    const patterns = [];
    const origDesc = Object.getOwnPropertyDescriptor(globalThis, "navigator");
    Object.defineProperty(globalThis, "navigator", {
      value: { vibrate: (p) => patterns.push(p) },
      configurable: true,
    });
    sub.after(() => {
      if (origDesc) Object.defineProperty(globalThis, "navigator", origDesc);
    });
    return patterns;
  }

  for (const [id, expectedPattern] of heroExpectations) {
    await t.test(`${id} gesture haptic`, (sub) => {
      const patterns = mockVibrate(sub);
      const { send, callbacks } = setupPhase2(sub, id, false);
      callbacks.onEnd();

      if (id === "cross") {
        send("pointerdown", 200, 300);
        const holdTween = gsap.globalTimeline
          .getChildren(false, true, false)
          .find((tw) => tw.duration() === 1.2 && tw.progress() < 1);
        assert.ok(holdTween);
        holdTween.progress(1);
        send("pointerup", 200, 300);
      } else if (id === "risen") {
        send("pointerdown", 100, 300);
        send("pointermove", 260, 300);
        send("pointerup", 260, 300);
        const settleTween = gsap.globalTimeline
          .getChildren(false, true, false)
          .findLast((tw) => !tw.paused() && tw.progress() < 1);
        assert.ok(settleTween);
        settleTween.progress(1);
      } else {
        send("pointerdown", 200, 300);
        send("pointerup", 200, 300);
        const moveTween = gsap.globalTimeline
          .getChildren(false, true, false)
          .findLast((tw) => !tw.paused() && tw.progress() < 1);
        assert.ok(moveTween);
        moveTween.progress(1);
      }

      assert.deepEqual(patterns, [expectedPattern]);
    });

    await t.test(`${id} c.move() fallback haptic deduped`, (sub) => {
      const patterns = mockVibrate(sub);
      const { c, callbacks } = setupPhase2(sub, id, false);
      callbacks.onEnd();
      c.move();
      const moveTween = gsap.globalTimeline
        .getChildren(false, true, false)
        .findLast((tw) => !tw.paused() && tw.progress() < 1);
      assert.ok(moveTween);
      moveTween.progress(1);
      c.move();
      assert.deepEqual(patterns, [expectedPattern]);
    });

    await t.test(`${id} skips haptic under reducedMotion`, (sub) => {
      const patterns = mockVibrate(sub);
      const { c, callbacks } = setupPhase2(sub, id, true);
      callbacks.onEnd();
      c.move();
      assert.deepEqual(patterns, []);
    });
  }
});

test("timeline animates cross-glow, shadow dissolve on cross, and sunrise bloom on risen", async () => {
  const { buildTimeline } = await import(
    "../src/components/story/journey/timeline.ts"
  );

  const crossLayers = {
    "cross-glow": { dataset: { layer: "cross-glow" }, style: {} },
    shadow: { dataset: { layer: "shadow" }, style: {} },
  };
  const crossStage = {
    querySelectorAll: (q) =>
      q === "[data-layer]" ? Object.values(crossLayers) : [],
  };
  const crossTl = buildTimeline(
    crossStage,
    script,
    script.findIndex((s) => s.id === "cross"),
  );
  crossTl.progress(0);
  assert.equal(crossLayers["cross-glow"].style.opacity, "0.35");
  assert.equal(crossLayers.shadow.style.opacity, "1");
  crossTl.progress(1);
  assert.equal(crossLayers["cross-glow"].style.opacity, "1");
  assert.equal(crossLayers.shadow.style.opacity, "0");
  assert.equal(crossLayers.shadow.style.visibility, "hidden");
  crossTl.kill();

  const sunriseLayer = { dataset: { layer: "sunrise" }, style: {} };
  const risenStage = {
    querySelectorAll: (q) => (q === "[data-layer]" ? [sunriseLayer] : []),
  };
  const risenTl = buildTimeline(
    risenStage,
    script,
    script.findIndex((s) => s.id === "risen"),
  );
  risenTl.progress(0);
  assert.equal(sunriseLayer.style.opacity, "0");
  assert.equal(sunriseLayer.style.visibility, "hidden");
  risenTl.progress(1);
  assert.equal(sunriseLayer.style.opacity, "1");
  assert.equal(sunriseLayer.style.visibility, "visible");
  risenTl.kill();
});

test("Stage wires all 55 manifest SVGs with inner data-ambient hooks and centered tomb stone", () => {
  const manifest = JSON.parse(
    readFileSync("public/scenes/journey-drafts/manifest.json", "utf8"),
  );
  const stageSrc = readFileSync("src/components/story/journey/Stage.tsx", "utf8");
  const svgFiles = manifest.assets
    .map((a) => a.file)
    .filter((f) => f && f.endsWith(".svg") && f !== manifest.composite);

  assert.equal(svgFiles.length, 55);
  // The opening letter moved into EnvelopeOpening, so its Stage ribbon is retired.
  const retired = new Set(["closing-gift-ribbon.svg"]);
  for (const file of svgFiles) {
    assert.ok(
      statSync(`public/scenes/journey-drafts/${file}`).size > 0,
      `Missing SVG asset ${file}`,
    );
    if (retired.has(file)) continue;
    assert.ok(
      stageSrc.includes(`ASSET("${file}")`),
      `Stage.tsx must wire ${file}`,
    );
  }

  // data-ambient="true" must never be placed directly on a [data-layer] container.
  assert.equal(/data-layer="[^"]+"[^>]*data-ambient="true"/.test(stageSrc), false);
  assert.ok(stageSrc.includes('data-ambient="true"'));

  // Tomb stone geometric center: x=122, y=422, width=176, height=176 -> (210, 510).
  assert.match(
    stageSrc,
    /gospel-tomb-stone\.svg[\s\S]*?x="122"[\s\S]*?y="422"[\s\S]*?width="176"[\s\S]*?height="176"/,
  );
});

test("Phase 2 HUD, StardustCanvas, ConstellationProgress, and Journey invariants hold", () => {
  const journeySrc = readFileSync(
    "src/components/story/journey/Journey.tsx",
    "utf8",
  );
  const constellationSrc = readFileSync(
    "src/components/story/journey/ConstellationProgress.tsx",
    "utf8",
  );
  const stardustSrc = readFileSync(
    "src/components/story/journey/StardustCanvas.tsx",
    "utf8",
  );
  const globalsCss = readFileSync("src/app/globals.css", "utf8");

  assert.equal(journeySrc.includes("Chapters"), false);
  assert.equal(journeySrc.includes("Watch the story for me"), false);
  assert.equal(journeySrc.includes("<dialog"), false);
  assert.equal(/aria-label="(?:Mute|Pause|Chapters)"/.test(journeySrc), false);
  assert.ok(journeySrc.includes("<ConstellationProgress"));
  assert.ok(journeySrc.includes("<StardustCanvas"));
  assert.ok(journeySrc.includes("visibilitychange"));
  assert.ok(journeySrc.includes("prayerEntry"));
  assert.ok(journeySrc.includes("h-[100dvh]"));
  assert.equal(journeySrc.includes("100vh"), false);
  assert.equal(globalsCss.includes("100vh"), false);

  assert.ok(constellationSrc.includes(".safe-top") || constellationSrc.includes("safe-top"));
  assert.equal(constellationSrc.includes("<button"), false);
  for (const label of ["Nativity", "Magi", "Gospel", "Prayer"]) {
    assert.ok(constellationSrc.includes(`"${label}"`));
  }
  assert.equal(constellationSrc.includes('"Opening"'), false);

  assert.match(stardustSrc, /MAX_PARTICLES\s*=\s*48/);
  assert.ok(stardustSrc.includes("pointer-events-none"));
  assert.ok(stardustSrc.includes("visibilitychange"));
  assert.ok(stardustSrc.includes("prefers-reduced-motion: reduce"));
  assert.ok(stardustSrc.includes("reducedMotion"));

  // Gate 2 regression: separating space between .karaoke-word spans for assistive technologies
  const captionBlock = journeySrc.match(
    /data-testid="live-caption"[\s\S]*?<\/h1>/,
  )?.[0];
  assert.ok(captionBlock);
  assert.ok(captionBlock.includes('className={stateClass}'));
  assert.ok(captionBlock.includes('{i < words.length - 1 ? " " : ""}'));
});

test("Stage nests manger glow, kneeling Mary, and standing Joseph inside newborn for stable vs birth", async () => {
  const stageSrc = readFileSync("src/components/story/journey/Stage.tsx", "utf8");
  const familyMatch = stageSrc.match(
    /<g data-layer="family">([\s\S]*?)<g data-layer="newborn">([\s\S]*?)<\/g>\s*<\/g>/,
  );
  assert.ok(familyMatch, "Expected <g data-layer=\"newborn\"> nested inside <g data-layer=\"family\">");

  const [, beforeNewborn, insideNewborn] = familyMatch;
  for (const file of [
    "nativity-glow-manger.svg",
    "nativity-mary-kneel.svg",
    "nativity-joseph-stand.svg",
  ]) {
    assert.equal(
      beforeNewborn.includes(file),
      false,
      `${file} must not sit directly under family outside newborn`,
    );
    assert.ok(
      insideNewborn.includes(file),
      `${file} must be nested inside newborn`,
    );
  }
  assert.ok(insideNewborn.includes("nativity-manger-baby-jesus.svg"));

  const { buildTimeline } = await import(
    "../src/components/story/journey/timeline.ts"
  );
  const layers = Object.fromEntries(
    ["family", "newborn", "travel-arrival"].map((layer) => [
      layer,
      { dataset: { layer }, style: {} },
    ]),
  );
  const stage = {
    querySelectorAll: (q) =>
      q === "[data-layer]" ? Object.values(layers) : [],
  };

  const stableTl = buildTimeline(
    stage,
    script,
    script.findIndex((s) => s.id === "stable"),
  );
  stableTl.progress(1);
  assert.equal(layers.family.style.visibility, "visible");
  assert.equal(layers["travel-arrival"].style.visibility, "visible");
  assert.equal(layers.newborn.style.visibility, "hidden");
  stableTl.kill();

  const birthTl = buildTimeline(
    stage,
    script,
    script.findIndex((s) => s.id === "birth"),
  );
  birthTl.progress(1);
  assert.equal(layers.newborn.style.visibility, "visible");
  assert.equal(layers["travel-arrival"].style.visibility, "hidden");
  birthTl.kill();
});

test("risen pre-narration complete swipe fires haptic 18 once ready() triggers", (t) => {
  const patterns = [];
  const origDesc = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  Object.defineProperty(globalThis, "navigator", {
    value: { vibrate: (p) => patterns.push(p) },
    configurable: true,
  });
  t.after(() => {
    if (origDesc) Object.defineProperty(globalThis, "navigator", origDesc);
  });

  const { send, callbacks, advance, exits } = setupPhase2(t, "risen", false);
  send("pointerdown", 100, 300);
  send("pointermove", 260, 300);
  send("pointerup", 260, 300);
  const settleTween = gsap.globalTimeline
    .getChildren(false, true, false)
    .findLast((tw) => !tw.paused() && tw.progress() < 1);
  assert.ok(settleTween);
  settleTween.progress(1);

  assert.deepEqual(patterns, []);
  assert.equal(exits(), 0);

  callbacks.onEnd();
  assert.deepEqual(patterns, [18]);
  advance(600);
  assert.equal(exits(), 1);
  assert.deepEqual(patterns, [18]);
});

test("Cross hold started before narration starts 1.2s tween across ready() and completes", (t) => {
  const patterns = [];
  const origDesc = Object.getOwnPropertyDescriptor(globalThis, "navigator");
  Object.defineProperty(globalThis, "navigator", {
    value: { vibrate: (p) => patterns.push(p) },
    configurable: true,
  });
  t.after(() => {
    if (origDesc) Object.defineProperty(globalThis, "navigator", origDesc);
  });

  const holdTween = () =>
    gsap.globalTimeline
      .getChildren(false, true, false)
      .find((tw) => tw.duration() === 1.2 && tw.progress() < 1);

  const { send, callbacks, advance, exits } = setupPhase2(t, "cross", false);
  send("pointerdown", 200, 300);
  assert.equal(holdTween(), undefined);

  callbacks.onEnd();
  const activeHold = holdTween();
  assert.ok(activeHold);
  activeHold.progress(1);
  send("pointerup", 200, 300);
  advance(600);

  assert.equal(exits(), 1);
  assert.deepEqual(patterns, [[12, 40, 20]]);
});

test("audioManager.getVoiceProgress returns 0 after playMoment or playScene loaderror/playerror", () => {
  globalThis.window = {};
  globalThis.document = {};

  function createEngine(triggerEvent, missingPath = false) {
    const listeners = new Map();
    const engine = new AudioManager({
      getAudioPath: missingPath ? () => undefined : undefined,
      createHowl(options) {
        return {
          src: options.src[0],
          state: () => "loaded",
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
          play: () => 1,
          playing: () => false,
          load() {
            return this;
          },
          stop() {
            return this;
          },
          unload() {
            return this;
          },
          volume: () => 0.35,
          fade() {
            return this;
          },
          seek: () => 5,
          duration: () => 10,
        };
      },
    });
    return { engine, fire: () => listeners.get(triggerEvent)?.(1, new Error(triggerEvent)) };
  }

  try {
    for (const errEvent of ["loaderror", "playerror"]) {
      const m = createEngine(errEvent);
      let errored = 0;
      m.engine.unlockAndStartBgm();
      m.engine.playMoment("star", "caravan", { onLoadError: () => errored++ });
      m.fire();
      assert.equal(errored, 1);
      assert.equal(m.engine.getVoiceProgress(), 0);
      m.engine.dispose();

      const s = createEngine(errEvent);
      let sceneErrored = 0;
      s.engine.unlockAndStartBgm();
      s.engine.playScene(1, { onLoadError: () => sceneErrored++ });
      s.fire();
      assert.equal(sceneErrored, 1);
      assert.equal(s.engine.getVoiceProgress(), 0);
      s.engine.dispose();
    }

    const missing = createEngine("loaderror", true);
    let missingErrored = 0;
    missing.engine.unlockAndStartBgm();
    missing.engine.playScene(1, { onLoadError: () => missingErrored++ });
    assert.equal(missingErrored, 1);
    assert.equal(missing.engine.getVoiceProgress(), 0);
    missing.engine.dispose();
  } finally {
    delete globalThis.window;
    delete globalThis.document;
  }
});

test("Envelope opening replaces the opening shots and previews sample photo + note", () => {
  const envelopeSrc = readFileSync(
    "src/components/story/journey/EnvelopeOpening.tsx",
    "utf8",
  );
  const journeySrc = readFileSync(
    "src/components/story/journey/Journey.tsx",
    "utf8",
  );
  const pageSrc = readFileSync("src/app/page.tsx", "utf8");

  // Journey starts straight at the Nativity, with or without a sender.
  for (const sender of [false, true]) {
    const route = journey(false, sender);
    assert.equal(route[0].id, "star");
    assert.equal(route.some((s) => s.id === "letter" || s.id === "sender"), false);
  }
  assert.ok(journeySrc.includes("<EnvelopeOpening"));
  assert.equal(journeySrc.includes("<GiftLanding"), false);

  // Cards only exist for a sender photo and/or message.
  assert.match(envelopeSrc, /const hasCards = Boolean\(photoUrl\) \|\| hasNote/);
  assert.ok(envelopeSrc.includes("flyAway"));
  assert.ok(envelopeSrc.includes("useReducedMotion"));
  for (const phase of ["card1", "swap", "card2", "closing", "leaving"]) {
    assert.ok(envelopeSrc.includes(`"${phase}"`), `missing phase ${phase}`);
  }
  // Zero audio before the first tap: unlock only runs from openEnvelope.
  assert.match(envelopeSrc, /setPhase\("opening"\);\s*onUnlock\(\);/);

  // Preview/demo links carry a placeholder photo and a sample note.
  assert.ok(pageSrc.includes("/demo/sender-placeholder.svg"));
  assert.ok(pageSrc.includes("DEMO_NOTE_SAMPLE"));
  assert.ok(statSync("public/demo/sender-placeholder.svg").size > 0);
});
