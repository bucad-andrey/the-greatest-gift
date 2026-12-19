import { StoryPlayer } from "@/components/story/StoryPlayer";
import type { StoryGift } from "@/lib/storyConfig";

interface HomePageProps {
  searchParams: Promise<{ demoSender?: string | string[]; preview?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const raw = Array.isArray(params.demoSender)
    ? params.demoSender[0]
    : params.demoSender;
  const trimmed = typeof raw === "string" ? raw.trim().slice(0, 40) : "";
  const gift: StoryGift | null = trimmed.length > 0 ? { senderName: trimmed } : null;

  const allowPreview =
    process.env.NODE_ENV === "development" ||
    process.env.VERCEL_ENV === "preview";

  if (allowPreview &&
      (params.preview === "cinema" || params.preview === "journey")) {
    const { Journey } = await import("@/components/story/journey/Journey");
    return <Journey demo={params.preview === "cinema"} gift={gift} />;
  }
  return <StoryPlayer gift={gift} />;
}
