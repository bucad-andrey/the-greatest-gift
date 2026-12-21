import { StoryPlayer } from "@/components/story/StoryPlayer";
import type { StoryGift } from "@/lib/storyConfig";

type Param = string | string[] | undefined;

interface HomePageProps {
  searchParams: Promise<{
    demoSender?: Param;
    demoPhoto?: Param;
    demoNote?: Param;
    preview?: string;
  }>;
}

/** Preview-only samples so the envelope cards can be reviewed with a photo and a note. */
const DEMO_PHOTO_PLACEHOLDER = "/demo/sender-placeholder.svg";
const DEMO_NOTE_SAMPLE =
  "Merry Christmas! I'm so thankful for you. May this season fill your heart with peace, joy, and the love of Jesus.";

function firstParam(value: Param): string {
  const raw = Array.isArray(value) ? value[0] : value;
  return typeof raw === "string" ? raw.trim() : "";
}

function safePhotoUrl(value: string): string | undefined {
  if (/^\/(?!\/)/.test(value) || /^https:\/\//i.test(value)) return value;
  return undefined;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const trimmed = firstParam(params.demoSender).slice(0, 40);
  const gift: StoryGift | null = trimmed.length > 0 ? { senderName: trimmed } : null;

  const allowPreview =
    process.env.NODE_ENV === "development" ||
    process.env.VERCEL_ENV === "preview";

  if (allowPreview &&
      (params.preview === "cinema" || params.preview === "journey")) {
    if (gift) {
      // Preview defaults to a placeholder photo + sample note. Pass
      // demoPhoto=none / demoNote=none to preview the name-only path, or give
      // your own demoPhoto (https or site path) / demoNote text.
      const photo = firstParam(params.demoPhoto);
      const note = firstParam(params.demoNote).slice(0, 240);
      if (photo.toLowerCase() !== "none") {
        gift.photoUrl = safePhotoUrl(photo) ?? DEMO_PHOTO_PLACEHOLDER;
      }
      if (note.toLowerCase() !== "none") {
        gift.shortNote = note || DEMO_NOTE_SAMPLE;
      }
    }
    const { Journey } = await import("@/components/story/journey/Journey");
    return <Journey demo={params.preview === "cinema"} gift={gift} />;
  }
  return <StoryPlayer gift={gift} />;
}
