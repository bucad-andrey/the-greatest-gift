import transcriptsJson from "../data/transcripts.json" with { type: "json" };

export interface StoryGift {
  slug?: string;
  senderName: string;
  recipientName?: string;
  shortNote?: string;
  photoUrl?: string;
}

export type StorySceneId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface CaptionCue {
  text: string;
  startMs: number;
  endMs: number;
}

export type SceneTranscriptMap = Record<StorySceneId, readonly CaptionCue[]>;

export interface StoryScene {
  id: StorySceneId;
  title: string;
  subtitle: string;
  audioPath: string;
  defaultDurationMs: number;
  optional?: boolean;
  scriptureRef?: string;
}

export const STORY_SCENES: readonly StoryScene[] = [
  {
    id: 1,
    title: "Merry Christmas",
    subtitle: "A celebration of light, hope, and the greatest gift ever given.",
    audioPath: "/audio/vo-01-greeting.mp3",
    defaultDurationMs: 6000,
  },
  {
    id: 2,
    title: "A Gift From Someone Who Cares",
    subtitle: "Someone sent you this gift because you are very special to them.",
    audioPath: "/audio/vo-02-sender.mp3",
    defaultDurationMs: 7000,
    optional: true,
  },
  {
    id: 3,
    title: "The Birth of Jesus",
    subtitle: "Under a starry Bethlehem sky, hope entered the world in a humble manger.",
    audioPath: "/audio/vo-03-birth.mp3",
    defaultDurationMs: 12000,
  },
  {
    id: 4,
    title: "Why He Came",
    subtitle: "Sin separated us from God with a penalty we could never pay — so Jesus came for us.",
    audioPath: "/audio/vo-04-reason.mp3",
    defaultDurationMs: 7000,
  },
  {
    id: 5,
    title: "The Perfect Gift",
    subtitle: "On the cross, Jesus took the penalty of our sin upon Himself — paid in full.",
    audioPath: "/audio/vo-05-perfect-gift.mp3",
    defaultDurationMs: 7000,
  },
  {
    id: 6,
    title: "Buried & Risen",
    subtitle: "He was buried, and on the third day He rose again — offering us the Gift of Eternal Life.",
    audioPath: "/audio/vo-06-eternal-life.mp3",
    defaultDurationMs: 8000,
    scriptureRef: "John 3:16 · Romans 6:23",
  },
  {
    id: 7,
    title: "Receive the Free Gift",
    subtitle: "Forgiveness and eternal life are already paid for — simply believe and open your heart to receive Him.",
    audioPath: "/audio/vo-07-receive.mp3",
    defaultDurationMs: 7000,
  },
  {
    id: 8,
    title: "Prayer of Salvation",
    subtitle: "Take a quiet moment to pray this simple prayer from your heart.",
    audioPath: "/audio/vo-08-prayer.mp3",
    defaultDurationMs: 12000,
  },
] as const;

export const PRAYER_LINES: readonly string[] = [
  "Lord Jesus, thank You for coming into this world for me.",
  "I believe You are the Son of God, and that You died and rose again so I could be forgiven.",
  "Right now, I open my heart and receive Your free gift of eternal life.",
  "Be my Savior and my Lord, today and forever. Amen.",
] as const;

export function getActiveScenes(gift?: StoryGift | null): StoryScene[] {
  const hasSender = Boolean(
    gift && typeof gift.senderName === "string" && gift.senderName.trim().length > 0
  );

  return STORY_SCENES.filter((scene) => hasSender || !scene.optional).map((scene) => ({
    ...scene,
  }));
}

const rawTranscripts = transcriptsJson as Record<string, readonly CaptionCue[]>;

export const SCENE_TRANSCRIPTS: SceneTranscriptMap = {
  1: rawTranscripts["1"] ?? [],
  2: rawTranscripts["2"] ?? [],
  3: rawTranscripts["3"] ?? [],
  4: rawTranscripts["4"] ?? [],
  5: rawTranscripts["5"] ?? [],
  6: rawTranscripts["6"] ?? [],
  7: rawTranscripts["7"] ?? [],
  8: rawTranscripts["8"] ?? [],
};

export function getSceneCaptions(sceneId: StorySceneId): readonly CaptionCue[] {
  return SCENE_TRANSCRIPTS[sceneId] ?? [];
}

export function getActiveCaptionIndex(
  cues: readonly CaptionCue[],
  positionMs: number
): number {
  if (cues.length === 0 || !Number.isFinite(positionMs) || positionMs < 0) {
    return -1;
  }

  for (let i = 0; i < cues.length; i += 1) {
    const cue = cues[i];
    if (positionMs >= cue.startMs && positionMs < cue.endMs) {
      return i;
    }
  }

  return -1;
}
