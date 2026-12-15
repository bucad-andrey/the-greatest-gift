import type { StoryGift, StoryScene } from "@/lib/storyConfig";

export interface StorySceneComponentProps {
  scene: StoryScene;
  gift?: StoryGift | null;
  reducedMotion?: boolean;
  sceneProgress?: number;
  isPaused?: boolean;
}
