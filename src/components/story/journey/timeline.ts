import { gsap } from "gsap";
import type { StorySequence } from "@/lib/journey";

type Pose = [number, number, number]; // x, y, opacity in the shared 420 × 840 viewBox
const tracks: Record<string, Record<string, [number, number]>> = {
  star: { letter: [0, 0.55], clouds: [0.1, 0.8], star: [0.18, 0.82] },
  caravan: { town: [0.24, 0.76], caravan: [0, 0.93] },
  choir: { angel: [0, 0.62], choir: [0.28, 0.72], dawn: [0.4, 0.6] },
  birth: { family: [0, 0.6], newborn: [0.22, 0.78] },
  risen: { dawn: [0.18, 0.82], sunrise: [0.18, 0.82] },
  gifts: { caravan: [0, 0.5], house: [0.23, 0.5], gifts: [0.5, 0.5] },
  cross: { "cross-glow": [0, 1], shadow: [0, 1] },
  receive: { "emerald-glow": [0.2, 0.8] },
};

function pose(layer: string, id: string, pan: number): Pose {
  const heaven = id === "star" || id === "time";
  const dawn = ["light", "risen", "life", "receive"].includes(id);
  const hidden: Pose = [0, 0, 0];
  switch (layer) {
    case "sky":
      return [pan * 0.07, heaven ? 105 : 0, 1];
    case "constellations":
      return [
        pan * 0.12,
        heaven ? 60 : 0,
        ["star", "time", "angel", "choir"].includes(id) ? 1 : 0,
      ];
    case "twilight":
      return [pan * 0.08, 0, ["time", "gifts", "light"].includes(id) ? 1 : 0];
    case "heavenly":
      return [0, 0, ["angel", "choir"].includes(id) ? 1 : 0];
    case "starlight":
      return [
        0,
        0,
        ["star", "angel", "choir", "caravan", "light"].includes(id) ? 1 : 0,
      ];
    case "sunrise":
      return [0, 0, ["risen", "life", "receive"].includes(id) ? 1 : 0];
    case "star":
      return [
        0,
        heaven ? 0 : ["choir", "angel"].includes(id) ? -58 : 49,
        dawn ? 0 : 1,
      ];
    case "clouds":
      return [pan * 0.18, heaven ? 172 : 0, 0.35];
    case "mountains":
      return [pan * 0.27, heaven ? 194 : 0, 1];
    case "ground":
      return [pan * 0.53, heaven ? 172 : 0, 1];
    case "front":
      return [pan, heaven ? 131 : 0, 1];
    case "dawn":
      return [0, 0, dawn ? 1 : id === "choir" ? 0.52 : 0];
    case "town":
      return [
        heaven ? -335 : 0,
        heaven ? 147 : 0,
        [
          "village",
          "journey",
          "caravan",
          "gifts",
          "choir",
          "angel",
          "ministry",
        ].includes(id)
          ? 1
          : 0,
      ];
    case "letter":
      return [
        0,
        id === "opening"
          ? 0
          : id === "letter"
            ? -24
            : id === "sender"
              ? -24
              : -620,
        ["opening", "letter", "sender"].includes(id) ? 1 : 0,
      ];
    case "shepherds-manger":
      return [0, 0, id === "shepherds" ? 1 : 0];
    case "newborn":
      return [
        0,
        id === "stable" ? -36 : 0,
        ["birth", "shepherds"].includes(id) ? 1 : 0,
      ];
    case "family":
      return [
        0,
        id === "stable" ? 25 : 0,
        ["stable", "birth", "shepherds"].includes(id) ? 1 : 0,
      ];
    case "travel-arrival":
      return [0, 0, id === "stable" ? 1 : 0];
    case "road":
      return [
        id === "village" ? 342 : id === "journey" ? 0 : -340,
        0,
        id === "journey" ? 1 : 0,
      ];
    case "sheep":
      return [
        id === "birth" ? -360 : 0,
        0,
        ["fields", "angel", "choir"].includes(id) ? 1 : 0,
      ];
    case "magi-walk":
      return [id === "time" ? 0 : -240, 0, id === "time" ? 1 : 0];
    case "caravan":
      return [
        id === "caravan" ? 0 : id === "gifts" ? -420 : 391,
        0,
        id === "caravan" ? 1 : 0,
      ];
    case "angel":
      return [0, id === "angel" || id === "choir" ? 0 : -480, 1];
    case "choir":
      return [0, id === "choir" ? 0 : -490, 1];
    case "house":
      return [id === "gifts" ? 0 : -120, 0, id === "gifts" ? 1 : 0];
    case "fire":
      return [0, 0, ["fields", "angel", "choir"].includes(id) ? 1 : 0];
    case "villagers":
      return [id === "village" ? 0 : -60, 0, id === "village" ? 1 : 0];
    case "water":
      return [0, id === "life" ? 0 : 120, id === "life" ? 1 : 0];
    case "guards":
      return [0, 0, id === "burial" ? 1 : 0];
    case "witnesses":
      return [id === "risen" ? 0 : -135, 0, id === "risen" ? 1 : 0];
    case "gifts":
      return [0, id === "gifts" ? 0 : -70, id === "gifts" ? 1 : 0];
    case "people":
      return [id === "light" ? 390 : 0, 0, id === "ministry" ? 1 : 0];
    case "recipient":
      return [
        0,
        0,
        ["sin", "reason", "cross", "life", "receive"].includes(id) ? 1 : 0,
      ];
    case "shadow":
      return [0, 0, id === "sin" || id === "reason" ? 1 : 0];
    case "cross-glow":
      return [0, 0, id === "cross" ? 1 : id === "reason" ? 0.35 : 0];
    case "cross":
      return [
        0,
        id === "sin" ? 250 : 0,
        ["reason", "cross"].includes(id) ? 1 : 0,
      ];
    case "tomb":
      return [
        id === "cross" ? 380 : 0,
        0,
        id === "burial" || id === "risen" ? 1 : 0,
      ];
    case "stone":
      return [
        id === "cross" ? 380 : ["risen", "life"].includes(id) ? 191 : 0,
        0,
        id === "burial" || id === "risen" ? 1 : 0,
      ];
    case "hands":
      return [
        0,
        id === "life" ? 103 : 0,
        ["life", "receive"].includes(id) ? 1 : 0,
      ];
    case "emerald-glow":
      return [0, 0, id === "receive" ? 1 : 0];
    default:
      return hidden;
  }
}

export function buildTimeline(
  stage: HTMLElement,
  shots: StorySequence[],
  index: number,
) {
  const timeline = gsap.timeline({
    paused: true,
    defaults: { duration: 1, ease: "none" },
  });
  const after = shots[index].timelineId;
  const before = shots[index - 1]?.timelineId ?? "opening";
  // Preserve each previous end pose exactly, including the accumulated camera offset.
  function offset(end: number) {
    return shots
      .slice(0, end)
      .reduce(
        (v, s) =>
          s.direction === "left"
            ? Math.max(-405, v - 130)
            : s.direction === "right"
              ? Math.min(405, v + 130)
              : v * 0.5,
        0,
      );
  }
  const start = offset(index),
    end = offset(index + 1);
  stage.querySelectorAll<SVGGElement>("[data-layer]").forEach((el) => {
    const name = el.dataset.layer!;
    const [x, y, opacity] = pose(name, before, start);
    const [tx, ty, to] = pose(name, after, end);
    const state = { x, y, opacity };
    const render = () => {
      el.style.transform = "translate(" + state.x + "px," + state.y + "px)";
      if (name === "stone") {
        el.style.transformOrigin = "210px 510px";
        const roll = after === "risen" || before === "risen" ? state.x / 88 : 0;
        el.style.transform += " rotate(" + roll + "rad)";
      }
      el.style.opacity = String(state.opacity);
      el.style.visibility = state.opacity === 0 ? "hidden" : "visible";
    };
    render();
    if ((!opacity && !to) || (x === tx && y === ty && opacity === to)) return;
    // Stagger reveals within a single reversible gesture, never on timers.
    const [at, duration] = tracks[after]?.[name] ?? [0, 1];
    timeline.to(
      state,
      { x: tx, y: ty, opacity: to, duration, onUpdate: render },
      at,
    );
  });
  const riders = stage.querySelectorAll<SVGGElement>("[data-rider]");
  const swing = { p: 0 };
  timeline.to(
    swing,
    {
      p: 1,
      onUpdate: () =>
        riders.forEach((el, i) => {
          const wave =
            after === "caravan"
              ? Math.sin(swing.p * Math.PI * 10 + i) *
                Math.sin(swing.p * Math.PI)
              : 0;
          el.setAttribute(
            "transform",
            `translate(0 ${wave * 4}) rotate(${wave * 3} 65 70)`,
          );
        }),
    },
    0,
  );
  return timeline;
}
