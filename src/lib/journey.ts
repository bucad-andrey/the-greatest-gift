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
  const long = ["star", "caravan", "journey", "choir", "shepherds"].includes(
    id,
  );
  return {
    id,
    chapterId,
    direction,
    title,
    caption,
    action,
    timelineId: id,
    narrationId: id,
    travelViewports: long ? 1.12 : 0.54,
    reversible: action === "travel",
    checkpoints: long ? [0, 1 / 3, 2 / 3, 1] : [0, 0.5, 1],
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
    "up",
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

export function journey(demo: boolean, sender: boolean) {
  const selected = demo
    ? ["star", "caravan", "choir"].map((id) => script.find((s) => s.id === id)!)
    : script.filter((s) => sender || s.chapterId !== 2);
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
export function settle(s: StorySequence, p: number) {
  return s.checkpoints.reduce((a, b) =>
    Math.abs(p - b) < Math.abs(p - a) ? b : a,
  );
}
export function step(s: StorySequence, p: number, forward: boolean) {
  return forward
    ? (s.checkpoints.find((v) => v > p) ?? 1)
    : ([...s.checkpoints].reverse().find((v) => v < p) ?? 0);
}
export function canLeave(
  progress: number,
  narrated: boolean,
  direction: number,
) {
  return progress === 1 && narrated && direction > 0;
}
