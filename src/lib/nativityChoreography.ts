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
