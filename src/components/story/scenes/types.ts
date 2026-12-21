import type { StoryGift, StoryScene } from "@/lib/storyConfig";

export interface StorySceneComponentProps {
  scene: StoryScene;
  gift?: StoryGift | null;
  reducedMotion?: boolean;
  sceneProgress?: number;
  isPaused?: boolean;
  onContinue?: () => void;
  isLastLetterScene?: boolean;
  onRequestNext?: () => void;
  onRequestPrev?: () => void;
  onPlayChime?: (path: string, volume?: number) => void;
}
