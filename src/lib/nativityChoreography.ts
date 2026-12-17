export interface NativityCameraState {
  scale: number;
  translateXPct: number;
  translateYPct: number;
}

export interface LayerRevealState {
  opacity: number;
  offsetYPx: number;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(0, value));
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function lerp(start: number, end: number, t: number): number {
  return t === 1 ? end : start + (end - start) * t;
}

function normalizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

// Author in seconds on the review track. Playback supplies a normalized ratio.
// With a centered origin, each edge has (scale - 1) * 50 percent of overscan.
const CAMERA_KEYS = [
  // time, zoom, x%, y%
  [0, 1.55, 0, 26],
  [2, 1.10, 0, 4],
  [3.2, 1.08, 3.6, 0.6],
  [4, 1.08, 3.6, 0.6],
  [5.5, 1.15, 0, -5],
  [6.5, 1.40, 0, -19],
  [8, 1.40, 0, -19],
  [9.2, 1.08, -3.6, 0.6],
  [10, 1.08, -3.6, 0.6],
  [11, 1, 0, 0],
  [12, 1, 0, 0],
] as const;

export function computeNativityCamera(
  progress: number,
  reducedMotion: boolean
): NativityCameraState {
  const time = reducedMotion ? 12 : clamp01(progress) * 12;
  for (let i = 1; i < CAMERA_KEYS.length; i++) {
    const [end, zoom, x, y] = CAMERA_KEYS[i];
    if (time > end) continue;
    const [start, fromZoom, fromX, fromY] = CAMERA_KEYS[i - 1];
    const t = easeInOutCubic((time - start) / (end - start));
    return {
      scale: lerp(fromZoom, zoom, t),
      translateXPct: lerp(fromX, x, t),
      translateYPct: lerp(fromY, y, t),
    };
  }
  return { scale: 1, translateXPct: 0, translateYPct: 0 };
}

// Let the side group recede before the close-up crops it. Bring it back
// during the final pull-back, once there is room on the left again.
export function computePeripheralOpacity(
  id: string,
  progress: number,
  reducedMotion: boolean
): number {
  if (reducedMotion) return 1;
  const seconds = clamp01(progress) * 12;
  if (id === "bethlehem-star") {
    return 1 - easeInOutCubic((seconds - 5) / 0.8) + easeInOutCubic((seconds - 8.6) / 0.6);
  }
  if (id === "angels-group-left" || id === "angels-glow-left" ||
      id === "shepherds" || id === "shepherds-sheep") {
    return 1 - easeInOutCubic((seconds - 4) / 1.2) + easeInOutCubic((seconds - 10) / 0.9);
  }
  return 1;
}

export function computeLayerReveal(
  progress: number,
  startAt: number,
  endAt: number,
  reducedMotion: boolean
): LayerRevealState {
  if (reducedMotion) {
    return { opacity: 1, offsetYPx: 0 };
  }

  const p = clamp01(progress);

  if (endAt <= startAt) {
    return p >= startAt
      ? { opacity: 1, offsetYPx: 0 }
      : { opacity: 0, offsetYPx: 10 };
  }

  const t = easeInOutCubic((p - startAt) / (endAt - startAt));
  return {
    opacity: normalizeZero(t),
    offsetYPx: normalizeZero((1 - t) * 10),
  };
}

export function computeParallaxOffsetPct(
  cameraXPct: number,
  parallaxDepth: number,
  reducedMotion: boolean
): number {
  if (
    reducedMotion ||
    !Number.isFinite(cameraXPct) ||
    !Number.isFinite(parallaxDepth)
  ) {
    return 0;
  }
  const offset = cameraXPct * (parallaxDepth - 0.5) * 0.22;
  return normalizeZero(offset);
}

export type NativityBeatId =
  | "star"
  | "manger"
  | "wise-men"
  | "jesus"
  | "shepherds"
  | "gathering-angels";

export type NativityGestureDirection = "down" | "right" | "left" | "continue";

export interface NativityBeatSpec {
  readonly index: number;
  readonly id: NativityBeatId;
  readonly title: string;
  readonly narration: string;
  readonly gesture: NativityGestureDirection;
  readonly promptLabel: string;
  readonly camera: NativityCameraState;
  readonly visibleLayerIds: readonly string[];
  readonly angelDescentOffsetPct: number;
  readonly playJoyChime?: boolean;
}

export const NATIVITY_BEATS: readonly NativityBeatSpec[] = [
  {
    index: 0,
    id: "star",
    title: "The Star of Bethlehem",
    narration:
      "A radiant star appeared in the quiet midnight sky, signaling that heaven's promise had arrived.",
    gesture: "down",
    promptLabel: "Drag down to the Manger ↓",
    camera: { scale: 1.55, translateXPct: 0, translateYPct: 26 },
    visibleLayerIds: ["sky-stars", "bethlehem-star"],
    angelDescentOffsetPct: -28,
  },
  {
    index: 1,
    id: "manger",
    title: "A Humble Manger",
    narration:
      "Under the snowy hills of Bethlehem stood a quiet wooden stable, waiting to welcome the newborn King.",
    gesture: "right",
    promptLabel: "Swipe right → Wise Men",
    camera: { scale: 1.1, translateXPct: 0, translateYPct: 4 },
    visibleLayerIds: [
      "sky-stars",
      "bethlehem-star",
      "pine-trees",
      "snow-hill",
      "stable-arch",
    ],
    angelDescentOffsetPct: -28,
  },
  {
    index: 2,
    id: "wise-men",
    title: "The Wise Men Follow the Star",
    narration:
      "From the East, Wise Men journeyed with treasures in hand, guided by the light of His star.",
    gesture: "left",
    promptLabel: "← Swipe left · See Baby Jesus",
    camera: { scale: 1.08, translateXPct: -3.6, translateYPct: 0.6 },
    visibleLayerIds: [
      "sky-stars",
      "bethlehem-star",
      "pine-trees",
      "snow-hill",
      "stable-arch",
      "three-camels",
      "three-wise-men",
    ],
    angelDescentOffsetPct: -28,
  },
  {
    index: 3,
    id: "jesus",
    title: "Baby Jesus Is Born",
    narration:
      "God did not stay far away — He stepped into our world as a newborn baby, lying in a humble manger.",
    gesture: "left",
    promptLabel: "← Swipe left · Visit the Shepherds",
    camera: { scale: 1.4, translateXPct: 0, translateYPct: -19 },
    visibleLayerIds: [
      "sky-stars",
      "pine-trees",
      "snow-hill",
      "stable-arch",
      "manger-glow",
      "baby-jesus-manger",
      "mary",
      "joseph",
    ],
    angelDescentOffsetPct: -28,
  },
  {
    index: 4,
    id: "shepherds",
    title: "The Shepherds Hear Good News",
    narration:
      "Angels lit up the hillside to call humble shepherds: Do not be afraid — a Savior has been born for you.",
    gesture: "right",
    promptLabel: "Swipe right → Gather at the Manger",
    camera: { scale: 1.08, translateXPct: 3.6, translateYPct: 0.6 },
    visibleLayerIds: [
      "sky-stars",
      "bethlehem-star",
      "pine-trees",
      "snow-hill",
      "stable-arch",
      "manger-glow",
      "baby-jesus-manger",
      "mary",
      "joseph",
      "angels-glow-left",
      "angels-group-left",
      "shepherds",
      "shepherds-sheep",
    ],
    angelDescentOffsetPct: -28,
  },
  {
    index: 5,
    id: "gathering-angels",
    title: "Joy to the World!",
    narration:
      "Heaven and earth gathered around the manger in worship, singing Glory to God and peace on earth.",
    gesture: "continue",
    promptLabel: "Why did He come? →",
    camera: { scale: 1, translateXPct: 0, translateYPct: 0 },
    visibleLayerIds: [
      "sky-stars",
      "bethlehem-star",
      "angels-glow-left",
      "angels-glow-right",
      "angels-group-left",
      "angels-group-right",
      "pine-trees",
      "three-camels",
      "snow-hill",
      "manger-glow",
      "stable-arch",
      "baby-jesus-manger",
      "mary",
      "joseph",
      "three-wise-men",
      "shepherds",
      "shepherds-sheep",
    ],
    angelDescentOffsetPct: 0,
    playJoyChime: true,
  },
] as const;

const BEAT_VISIBLE_LAYER_SETS: readonly ReadonlySet<string>[] =
  NATIVITY_BEATS.map((beat) => new Set(beat.visibleLayerIds));

export function clampBeatIndex(beatIndex: number): number {
  if (!Number.isFinite(beatIndex)) {
    return 0;
  }
  const truncated = Math.trunc(beatIndex);
  return normalizeZero(
    Math.min(NATIVITY_BEATS.length - 1, Math.max(0, truncated))
  );
}

export function computeInteractiveNativityCamera(
  beatIndex: number,
  reducedMotion: boolean
): NativityCameraState {
  if (reducedMotion) {
    return { scale: 1, translateXPct: 0, translateYPct: 0 };
  }
  const { camera } = NATIVITY_BEATS[clampBeatIndex(beatIndex)];
  const maxOverscan = Math.max(0, (camera.scale - 1) * 50);
  const clampOverscan = (value: number) =>
    normalizeZero(Math.min(maxOverscan, Math.max(-maxOverscan, value)));

  return {
    scale: camera.scale,
    translateXPct: clampOverscan(camera.translateXPct),
    translateYPct: clampOverscan(camera.translateYPct),
  };
}

export function isLayerVisibleInBeat(
  layerId: string,
  beatIndex: number
): boolean {
  const idx = clampBeatIndex(beatIndex);
  return BEAT_VISIBLE_LAYER_SETS[idx].has(layerId);
}

export function getAngelDescentOffsetPct(
  layerId: string,
  beatIndex: number,
  reducedMotion: boolean
): number {
  if (reducedMotion) {
    return 0;
  }
  const idx = clampBeatIndex(beatIndex);
  if (layerId === "angels-group-left") {
    return idx >= 4 ? 0 : NATIVITY_BEATS[idx].angelDescentOffsetPct;
  }
  if (layerId === "angels-group-right") {
    return NATIVITY_BEATS[idx].angelDescentOffsetPct;
  }
  return 0;
}
