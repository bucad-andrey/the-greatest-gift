import type { StorySceneId } from "./storyConfig";

export type Direction = "up" | "down" | "left" | "right";
export interface StorySequence {
  id: string;
  chapterId: StorySceneId;
  direction: Direction;
  travelViewports: number;
  reversible: boolean;
  checkpoints: number[];
  timelineId: string;
  narrationId: string;
  nextSequenceId?: string;
  title: string;
  caption: string;
  action: "travel" | "hold" | "tap";
}

function shot(
  id: string,
  chapterId: StorySceneId,
  direction: Direction,
  title: string,
  caption: string,
  action: StorySequence["action"] = "travel",
): StorySequence {
  return {
    id,
    chapterId,
    direction,
    title,
    caption,
    action,
    timelineId: id,
    narrationId: id,
    travelViewports: 0.55,
    reversible: action === "travel",
    checkpoints: [0, 1],
  };
}

export const script = [
  shot(
    "letter",
    1,
    "up",
    "A Christmas letter",
    "Merry Christmas! There is a special gift waiting for you.",
  ),
  shot(
    "sender",
    2,
    "up",
    "With love",
    "Someone sent you this gift because you are very special to them.",
  ),
  shot(
    "star",
    3,
    "down",
    "Follow the star",
    "Above Bethlehem, a star shone in the night sky.",
  ),
  shot(
    "village",
    3,
    "down",
    "Bethlehem",
    "In the little town of Bethlehem, the night grew still.",
  ),
  shot(
    "journey",
    3,
    "left",
    "The long road",
    "Mary and Joseph had travelled a long way to reach the town.",
  ),
  shot(
    "stable",
    3,
    "left",
    "A humble shelter",
    "There was no guest room available for them.",
  ),
  shot(
    "birth",
    3,
    "down",
    "The newborn King",
    "Mary gave birth to Jesus, wrapped Him in cloths and laid Him in a manger.",
  ),
  shot(
    "fields",
    3,
    "right",
    "The night watch",
    "In the fields nearby, shepherds kept watch over their sheep.",
  ),
  shot(
    "angel",
    3,
    "down",
    "Good news",
    "An angel told them, Do not be afraid. A Savior has been born to you!",
  ),
  shot(
    "choir",
    3,
    "down",
    "Glory to God",
    "A multitude of angels praised God, singing glory to God in the highest!",
  ),
  shot(
    "shepherds",
    3,
    "right",
    "To the manger",
    "The shepherds hurried to Bethlehem and found the baby just as the angel had said.",
  ),
  shot(
    "time",
    3,
    "up",
    "As time passed",
    "The nights passed, and the star guided visitors from far away.",
  ),
  shot(
    "caravan",
    3,
    "left",
    "The Wise Men",
    "Wise men from the East followed the star in search of the King.",
  ),
  shot(
    "gifts",
    3,
    "down",
    "Treasures for the King",
    "They bowed before Jesus and offered gold, frankincense and myrrh.",
  ),
  shot(
    "light",
    3,
    "up",
    "The greatest gift",
    "God had given the world His Son.",
  ),
  shot(
    "ministry",
    4,
    "left",
    "Jesus among us",
    "Jesus grew up and taught His disciples about the love of God.",
  ),
  shot(
    "sin",
    4,
    "down",
    "The separation",
    "We have all sinned, and our sin separates us from God.",
  ),
  shot("reason", 4, "up", "Why He came", "Jesus came to bring us back to God."),
  shot(
    "cross",
    5,
    "up",
    "At the Cross",
    "Jesus died on the Cross, taking the penalty for our sins.",
    "hold",
  ),
  shot(
    "burial",
    6,
    "left",
    "The tomb",
    "He was buried, and a stone sealed the tomb.",
  ),
  shot(
    "risen",
    6,
    "right",
    "Roll the stone away",
    "On the third day, Jesus rose again. The tomb was empty!",
  ),
  shot(
    "life",
    6,
    "up",
    "Eternal life",
    "God offers eternal life to everyone who believes in His Son.",
  ),
  shot(
    "receive",
    7,
    "up",
    "Receive the gift",
    "You can receive this gift by putting your trust in Jesus.",
    "tap",
  ),
];

/**
 * The opening letter and sender tribute (chapters 1–2) now play inside the
 * animated envelope landing, so the journey itself starts at the Nativity.
 */
export function journey(demo: boolean) {
  const selected = demo
    ? ["star", "caravan", "choir"].map((id) => script.find((s) => s.id === id)!)
    : script.filter((s) => s.chapterId > 2);
  return selected.map((s, i) => ({
    ...s,
    nextSequenceId: selected[i + 1]?.id,
  }));
}

export type Axis = "x" | "y";
export function lockAxis(x: number, y: number): Axis | undefined {
  const a = Math.abs(x),
    b = Math.abs(y);
  if (Math.max(a, b) < 8 || Math.max(a, b) < 1.3 * Math.min(a, b)) return;
  return a > b ? "x" : "y";
}
export function travel(
  s: StorySequence,
  origin: number,
  dx: number,
  dy: number,
  width: number,
  height: number,
) {
  const delta = {
    up: -dy / height,
    down: dy / height,
    left: -dx / width,
    right: dx / width,
  }[s.direction];
  return Math.min(
    1,
    Math.max(s.reversible ? 0 : origin, origin + delta / s.travelViewports),
  );
}
export function canLeave(
  progress: number,
  narrated: boolean,
  direction: number,
) {
  return progress === 1 && narrated && direction > 0;
}

const MAGI_SHOT_IDS = new Set(["time", "caravan", "gifts", "light"]);

const DIRECTION_ARROWS: Readonly<Record<Direction, string>> = {
  up: "↑",
  down: "↓",
  left: "←",
  right: "→",
};

const SHOT_CTA_OVERRIDES: Readonly<Record<string, string>> = {
  letter: "Follow the Star ↑",
  sender: "Follow the Star ↑",
  star: "Follow the Star ↓",
  caravan: "Guide the Caravan ←",
  cross: "Hold at the Cross (1.2s)",
  risen: "Roll the Stone →",
  receive: "Tap to Open Your Hands ✦",
};

export function canAutoProceed(shot: StorySequence): boolean {
  return shot.action === "travel" && shot.id !== "risen";
}

export function getConstellationStep(shot: StorySequence): number {
  // 0 Nativity · 1 Magi · 2 Gospel · 3 Prayer (the opening lives in the envelope)
  if (shot.chapterId <= 2) return 0;
  if (shot.chapterId === 3) {
    return MAGI_SHOT_IDS.has(shot.id) ? 1 : 0;
  }
  if (shot.chapterId <= 7) return 2;
  return 3;
}

export function getShotCta(shot: StorySequence): string {
  const override = SHOT_CTA_OVERRIDES[shot.id];
  if (override) return override;
  if (shot.action === "hold") return "Hold to Continue";
  if (shot.action === "tap") return "Tap to Continue";
  return `${shot.title} ${DIRECTION_ARROWS[shot.direction]}`;
}
