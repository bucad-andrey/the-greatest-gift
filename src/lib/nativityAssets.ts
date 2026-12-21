export interface NativitySpritePlacement {
  readonly file: string;
  readonly url: string;
  readonly leftPct: number;
  readonly topPct: number;
  readonly widthPct: number;
  readonly mirrorX: boolean;
  readonly animationDelaySec: number;
}

export type NativityAmbientRole =
  | "none"
  | "star-breathe"
  | "manger-breathe"
  | "angels-float";

export interface NativityLayerSpec {
  readonly id: string;
  readonly file: string;
  readonly url: string;
  readonly label: string;
  readonly zIndex: number;
  readonly parallaxDepth: number;
  // Static preview group from manifest.json. Playback uses the reveal windows below.
  readonly shotEntrance: 1 | 2 | 3;
  readonly mirrorX: boolean;
  readonly revealStartAt: number;
  readonly revealEndAt: number;
  readonly ambientRole: NativityAmbientRole;
  readonly sprites?: readonly NativitySpritePlacement[];
}

export const NATIVITY_SVG_URLS: readonly string[] = [
  "/scenes/nativity/01-sky-stars.svg",
  "/scenes/nativity/02-bethlehem-star.svg",
  "/scenes/nativity/03-pine-trees.svg",
  "/scenes/nativity/04-snow-hill.svg",
  "/scenes/nativity/05-stable-arch.svg",
  "/scenes/nativity/06-manger-glow.svg",
  "/scenes/nativity/07-baby-jesus-manger.svg",
  "/scenes/nativity/08-mary.svg",
  "/scenes/nativity/09-joseph.svg",
  "/scenes/nativity/11a-angels-glow.svg",
  "/scenes/nativity/11b-angel-trumpet.svg",
  "/scenes/nativity/11c-angel-praise.svg",
  "/scenes/nativity/12-shepherds.svg",
  "/scenes/nativity/13-shepherds-sheep.svg",
  "/scenes/nativity/14-three-wise-men.svg",
  "/scenes/nativity/15-three-camels.svg",
];

export const NATIVITY_LAYERS: readonly NativityLayerSpec[] = [
  {
    id: "sky-stars",
    file: "01-sky-stars.svg",
    url: "/scenes/nativity/01-sky-stars.svg",
    label: "01 · Starry Midnight Sky",
    zIndex: 1,
    parallaxDepth: 0.1,
    shotEntrance: 1,
    mirrorX: false,
    revealStartAt: 0 / 12,
    revealEndAt: 0 / 12,
    ambientRole: "none",
  },
  {
    id: "bethlehem-star",
    file: "02-bethlehem-star.svg",
    url: "/scenes/nativity/02-bethlehem-star.svg",
    label: "02 · Star of Bethlehem",
    zIndex: 2,
    parallaxDepth: 0.2,
    shotEntrance: 1,
    mirrorX: false,
    revealStartAt: 0 / 12,
    revealEndAt: 1.25 / 12,
    ambientRole: "star-breathe",
  },
  {
    id: "angels-glow-left",
    file: "11a-angels-glow.svg",
    url: "/scenes/nativity/11a-angels-glow.svg",
    label: "11a · Angels Sky Highlight (Left)",
    zIndex: 3,
    parallaxDepth: 0.24,
    shotEntrance: 1,
    mirrorX: false,
    revealStartAt: 2.15 / 12,
    revealEndAt: 2.85 / 12,
    ambientRole: "none",
  },
  {
    id: "angels-glow-right",
    file: "11a-angels-glow.svg",
    url: "/scenes/nativity/11a-angels-glow.svg",
    label: "11a · Angels Sky Highlight (Right — Mirrored)",
    zIndex: 3,
    parallaxDepth: 0.24,
    shotEntrance: 1,
    mirrorX: true,
    revealStartAt: 8.2 / 12,
    revealEndAt: 9 / 12,
    ambientRole: "none",
  },
  {
    id: "angels-group-left",
    file: "11b-angel-trumpet.svg",
    url: "/scenes/nativity/11b-angel-trumpet.svg",
    label: "11b/c · 3 Angels (Left — 2 Trumpet + 1 Praise)",
    zIndex: 4,
    parallaxDepth: 0.28,
    shotEntrance: 1,
    mirrorX: false,
    revealStartAt: 2.25 / 12,
    revealEndAt: 3.15 / 12,
    ambientRole: "angels-float",
    sprites: [
      {
        file: "11b-angel-trumpet.svg",
        url: "/scenes/nativity/11b-angel-trumpet.svg",
        leftPct: 1.5,
        topPct: 3,
        widthPct: 14,
        mirrorX: false,
        animationDelaySec: 0,
      },
      {
        file: "11c-angel-praise.svg",
        url: "/scenes/nativity/11c-angel-praise.svg",
        leftPct: 12,
        topPct: 14,
        widthPct: 13.5,
        mirrorX: false,
        animationDelaySec: 0.7,
      },
      {
        file: "11b-angel-trumpet.svg",
        url: "/scenes/nativity/11b-angel-trumpet.svg",
        leftPct: 22.5,
        topPct: 7,
        widthPct: 12.5,
        mirrorX: false,
        animationDelaySec: 1.3,
      },
    ],
  },
  {
    id: "angels-group-right",
    file: "11c-angel-praise.svg",
    url: "/scenes/nativity/11c-angel-praise.svg",
    label: "11b/c · 3 Angels (Right — Mirrored)",
    zIndex: 4,
    parallaxDepth: 0.28,
    shotEntrance: 1,
    mirrorX: false,
    revealStartAt: 8.4 / 12,
    revealEndAt: 9.5 / 12,
    ambientRole: "angels-float",
    sprites: [
      {
        file: "11b-angel-trumpet.svg",
        url: "/scenes/nativity/11b-angel-trumpet.svg",
        leftPct: 84.5,
        topPct: 3,
        widthPct: 14,
        mirrorX: true,
        animationDelaySec: 0.35,
      },
      {
        file: "11c-angel-praise.svg",
        url: "/scenes/nativity/11c-angel-praise.svg",
        leftPct: 74.5,
        topPct: 14,
        widthPct: 13.5,
        mirrorX: true,
        animationDelaySec: 1.05,
      },
      {
        file: "11b-angel-trumpet.svg",
        url: "/scenes/nativity/11b-angel-trumpet.svg",
        leftPct: 65,
        topPct: 7,
        widthPct: 12.5,
        mirrorX: true,
        animationDelaySec: 1.65,
      },
    ],
  },
  {
    id: "pine-trees",
    file: "03-pine-trees.svg",
    url: "/scenes/nativity/03-pine-trees.svg",
    label: "03 · Pine Trees",
    zIndex: 5,
    parallaxDepth: 0.35,
    shotEntrance: 2,
    mirrorX: false,
    revealStartAt: 2 / 12,
    revealEndAt: 2.9 / 12,
    ambientRole: "none",
  },
  {
    id: "three-camels",
    file: "15-three-camels.svg",
    url: "/scenes/nativity/15-three-camels.svg",
    label: "15 · 3 Camels With Gifts (Silhouette)",
    zIndex: 6,
    parallaxDepth: 0.42,
    shotEntrance: 2,
    mirrorX: false,
    revealStartAt: 8.15 / 12,
    revealEndAt: 9.1 / 12,
    ambientRole: "none",
  },
  {
    id: "snow-hill",
    file: "04-snow-hill.svg",
    url: "/scenes/nativity/04-snow-hill.svg",
    label: "04 · Snowy Bethlehem Hill",
    zIndex: 7,
    parallaxDepth: 0.45,
    shotEntrance: 2,
    mirrorX: false,
    revealStartAt: 2 / 12,
    revealEndAt: 2.65 / 12,
    ambientRole: "none",
  },
  {
    id: "manger-glow",
    file: "06-manger-glow.svg",
    url: "/scenes/nativity/06-manger-glow.svg",
    label: "06 · Golden Manger Glow",
    zIndex: 8,
    parallaxDepth: 0.55,
    shotEntrance: 3,
    mirrorX: false,
    revealStartAt: 4 / 12,
    revealEndAt: 5.25 / 12,
    ambientRole: "manger-breathe",
  },
  {
    id: "stable-arch",
    file: "05-stable-arch.svg",
    url: "/scenes/nativity/05-stable-arch.svg",
    label: "05 · Arched Wooden Stable",
    zIndex: 9,
    parallaxDepth: 0.55,
    shotEntrance: 2,
    mirrorX: false,
    revealStartAt: 2.15 / 12,
    revealEndAt: 3 / 12,
    ambientRole: "none",
  },
  {
    id: "baby-jesus-manger",
    file: "07-baby-jesus-manger.svg",
    url: "/scenes/nativity/07-baby-jesus-manger.svg",
    label: "07 · Baby Jesus in Manger",
    zIndex: 10,
    parallaxDepth: 0.55,
    shotEntrance: 3,
    mirrorX: false,
    revealStartAt: 4.5 / 12,
    revealEndAt: 5.5 / 12,
    ambientRole: "none",
  },
  {
    id: "mary",
    file: "08-mary.svg",
    url: "/scenes/nativity/08-mary.svg",
    label: "08 · Mary (Kneeling)",
    zIndex: 11,
    parallaxDepth: 0.55,
    shotEntrance: 3,
    mirrorX: false,
    revealStartAt: 5 / 12,
    revealEndAt: 5.9 / 12,
    ambientRole: "none",
  },
  {
    id: "joseph",
    file: "09-joseph.svg",
    url: "/scenes/nativity/09-joseph.svg",
    label: "09 · Joseph (With Staff)",
    zIndex: 11,
    parallaxDepth: 0.55,
    shotEntrance: 3,
    mirrorX: false,
    revealStartAt: 5.25 / 12,
    revealEndAt: 6.15 / 12,
    ambientRole: "none",
  },
  {
    id: "three-wise-men",
    file: "14-three-wise-men.svg",
    url: "/scenes/nativity/14-three-wise-men.svg",
    label: "14 · 3 Wise Men (Behind Joseph, Facing Left)",
    zIndex: 10,
    parallaxDepth: 0.55,
    shotEntrance: 3,
    mirrorX: false,
    revealStartAt: 8 / 12,
    revealEndAt: 8.95 / 12,
    ambientRole: "none",
  },
  {
    id: "shepherds",
    file: "12-shepherds.svg",
    url: "/scenes/nativity/12-shepherds.svg",
    label: "12 · 4 Shepherds (Left — Kneeling & Praising)",
    zIndex: 12,
    parallaxDepth: 0.82,
    shotEntrance: 3,
    mirrorX: false,
    revealStartAt: 2.6 / 12,
    revealEndAt: 3.45 / 12,
    ambientRole: "none",
  },
  {
    id: "shepherds-sheep",
    file: "13-shepherds-sheep.svg",
    url: "/scenes/nativity/13-shepherds-sheep.svg",
    label: "13 · Sheep of Shepherds (Left)",
    zIndex: 13,
    parallaxDepth: 0.88,
    shotEntrance: 3,
    mirrorX: false,
    revealStartAt: 2.95 / 12,
    revealEndAt: 3.8 / 12,
    ambientRole: "none",
  },
];

let hasPreloaded = false;

export function preloadNativityAssets(): void {
  if (typeof window === "undefined" || typeof Image === "undefined") {
    return;
  }
  if (hasPreloaded) {
    return;
  }
  hasPreloaded = true;
  for (const url of NATIVITY_SVG_URLS) {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
  }
}
