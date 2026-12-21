"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Pause,
  Play,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { audioManager } from "@/lib/audioManager";
import { preloadNativityAssets } from "@/lib/nativityAssets";
import {
  getActiveCaptionIndex,
  getActiveScenes,
  getSceneCaptions,
  type StoryGift,
  type StoryScene,
} from "@/lib/storyConfig";
import { CelebrationScreen } from "./CelebrationScreen";
import { Journey } from "./journey/Journey";
import { Scene8Prayer, PrayerActions } from "./scenes/Scene8Prayer";
import { GiftLanding } from "./GiftLanding";
import { SnowfallCanvas } from "./SnowfallCanvas";
import {
  Scene1Greeting,
  Scene2SenderTribute,
  Scene3Birth,
  Scene4Reason,
  Scene5PerfectGift,
  Scene6EternalLife,
  Scene7Receive,
} from "./scenes";

export interface StoryPlayerProps {
  gift?: StoryGift | null;
  demo?: boolean;
  allowSkip?: boolean;
  prayerEntry?: { muted: boolean; onRestart: (back: boolean, muted: boolean) => void };
}

type StoryPhase = "landing" | "playing" | "celebration";

export function StoryPlayer({
  gift,
  demo = false,
  allowSkip = false,
  prayerEntry,
}: StoryPlayerProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(prefersReducedMotion);
  const activeScenes = useMemo(() => getActiveScenes(gift), [gift]);

  const [phase, setPhase] = useState<StoryPhase>(prayerEntry ? "playing" : "landing");
  const [activeIndex, setActiveIndex] = useState(prayerEntry ? activeScenes.length - 1 : 0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(prayerEntry?.muted ?? false);
  const [audioUnlocked, setAudioUnlocked] = useState(!!prayerEntry);
  const [sceneProgress, setSceneProgress] = useState(0);
  const [activeCaptionIndex, setActiveCaptionIndex] = useState(-1);
  const [prayerResetTick, setPrayerResetTick] = useState(0);
  const [prayerAudioFinished, setPrayerAudioFinished] = useState(false);

  const clampedIndex = Math.min(
    Math.max(activeIndex, 0),
    Math.max(0, activeScenes.length - 1)
  );
  const currentScene: StoryScene = activeScenes[clampedIndex];
  const sceneCaptions = useMemo(
    () => getSceneCaptions(currentScene.id),
    [currentScene.id]
  );
  const activeCaptionCue =
    currentScene.id !== 8 && activeCaptionIndex >= 0
      ? (sceneCaptions[activeCaptionIndex] ?? null)
      : null;

  const activeScenesRef = useRef(activeScenes);
  activeScenesRef.current = activeScenes;
  const clampedIndexRef = useRef(clampedIndex);
  clampedIndexRef.current = clampedIndex;
  const isPausedRef = useRef(isPaused);
  isPausedRef.current = isPaused;
  const prevPausedRef = useRef(false);

  const elapsedRef = useRef(0);
  const lastTickRef = useRef<number | null>(null);
  const fallbackModeRef = useRef(false);
  const completedRef = useRef(false);
  const completeSceneRef = useRef<() => void>(() => {});
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const lastSwipeAtRef = useRef(0);

  const fromJourney = !!prayerEntry;
  useEffect(() => () => { if (!fromJourney) audioManager.dispose(); }, [fromJourney]);

  useEffect(() => {
    setActiveIndex((prev) =>
      Math.min(Math.max(prev, 0), Math.max(0, activeScenes.length - 1))
    );
  }, [activeScenes.length]);

  // Scene playback effect (keyed strictly on phase, currentScene.id, and activeScenes.length)
  useEffect(() => {
    if (phase !== "playing") {
      return;
    }

    elapsedRef.current = 0;
    lastTickRef.current = null;
    fallbackModeRef.current = false;
    completedRef.current = false;
    setSceneProgress(0);
    setActiveCaptionIndex(-1);
    setPrayerAudioFinished(false);

    const sceneId = currentScene.id;
    const handleSceneComplete = () => {
      if (completedRef.current) return;
      completedRef.current = true;

      if (sceneId === 8) {
        audioManager.swellBgm();
        setPrayerAudioFinished(true);
        setActiveCaptionIndex(-1);
        return;
      }

      setSceneProgress(1);
      setActiveCaptionIndex(-1);
    };
    completeSceneRef.current = handleSceneComplete;

    audioManager.playScene(sceneId, {
      onEnd: handleSceneComplete,
      onLoadError: () => {
        fallbackModeRef.current = true;
      },
    });

    const nextScene = activeScenesRef.current[clampedIndexRef.current + 1];
    if (nextScene) {
      audioManager.preloadScene(nextScene.id);
    }
  }, [phase, currentScene.id, activeScenes.length]);

  // Pause / resume sync with audioManager
  useEffect(() => {
    if (phase !== "playing" && phase !== "celebration") {
      prevPausedRef.current = false;
      return;
    }

    if (isPaused) {
      prevPausedRef.current = true;
      audioManager.pause();
    } else if (prevPausedRef.current) {
      prevPausedRef.current = false;
      audioManager.resume();
    }
  }, [phase, isPaused]);

  // Auto-pause when tab/app is backgrounded; resume ambient BGM on return during celebration
  useEffect(() => {
    if (phase !== "playing" && phase !== "celebration") {
      return;
    }

    const handleVisibilityChange = () => {
      if (phase === "playing") {
        if (document.visibilityState === "hidden") {
          setIsPaused(true);
          audioManager.pause();
        }
        return;
      }

      if (phase === "celebration") {
        if (document.visibilityState === "hidden") {
          audioManager.pause();
        } else if (
          document.visibilityState === "visible" &&
          !isPausedRef.current
        ) {
          audioManager.resume();
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [phase]);

  // RAF progress & live caption / prayer-line sync loop
  useEffect(() => {
    if (phase !== "playing" || isPaused || completedRef.current) {
      lastTickRef.current = null;
      return;
    }

    let rafId: number | null = null;
    lastTickRef.current = performance.now();

    const updateProgress = (now: number) => {
      if (completedRef.current) {
        return;
      }

      const deltaMs = Math.max(0, now - (lastTickRef.current ?? now));
      lastTickRef.current = now;

      const voiceDurationMs = audioManager.getVoiceDurationMs();
      const voicePosMs = audioManager.getVoicePositionMs();

      if (voicePosMs > 0 && !fallbackModeRef.current) {
        elapsedRef.current = voicePosMs;
      } else {
        elapsedRef.current += deltaMs;
      }

      const effectivePosMs = elapsedRef.current;
      const fallbackDurationMs =
        currentScene.id === 8
          ? (sceneCaptions[sceneCaptions.length - 1]?.endMs ??
            currentScene.defaultDurationMs)
          : currentScene.defaultDurationMs;
      const effectiveDurationMs =
        voiceDurationMs > 0 ? voiceDurationMs : fallbackDurationMs;

      if (currentScene.id !== 8) {
        const ratio = Math.min(
          1,
          Math.max(0, effectivePosMs / Math.max(1, effectiveDurationMs))
        );
        setSceneProgress(ratio);
      }

      const nextCaptionIdx = getActiveCaptionIndex(sceneCaptions, effectivePosMs);
      setActiveCaptionIndex((prev) =>
        prev === nextCaptionIdx ? prev : nextCaptionIdx
      );

      if (
        (fallbackModeRef.current || voiceDurationMs === 0) &&
        effectivePosMs >= effectiveDurationMs
      ) {
        completeSceneRef.current();
        return;
      }

      if (
        voiceDurationMs > 0 &&
        voicePosMs === 0 &&
        effectivePosMs >= effectiveDurationMs + 250
      ) {
        completeSceneRef.current();
        return;
      }

      rafId = window.requestAnimationFrame(updateProgress);
    };

    rafId = window.requestAnimationFrame(updateProgress);

    return () => {
      lastTickRef.current = null;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [
    phase,
    isPaused,
    currentScene.id,
    currentScene.defaultDurationMs,
    sceneCaptions,
    prayerResetTick,
  ]);

  const handleOpenGift = useCallback(() => {
    audioManager.unlockAndStartBgm();
    preloadNativityAssets();
    setAudioUnlocked(true);
    setActiveIndex(0);
    setIsPaused(false);
    setPrayerResetTick(0);
    setPhase("playing");
  }, []);

  const goPrev = useCallback(() => {
    if (prayerEntry) return prayerEntry.onRestart(true, isMuted);
    if (clampedIndex <= 0) return;
    setIsPaused(false);
    setActiveIndex((prev) => Math.max(0, prev - 1));
  }, [clampedIndex, prayerEntry, isMuted]);

  const goNext = useCallback(() => {
    if (currentScene.id === 8) return;
    setIsPaused(false);
    setActiveIndex((prev) =>
      prev < activeScenesRef.current.length - 1 ? prev + 1 : prev
    );
  }, [currentScene.id]);

  const handleTapPrev = useCallback(() => {
    if (Date.now() - lastSwipeAtRef.current < 350) return;
    goPrev();
  }, [goPrev]);

  const handleTapNext = useCallback(() => {
    if (Date.now() - lastSwipeAtRef.current < 350) return;
    goNext();
  }, [goNext]);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      if (phase !== "playing" || e.touches.length !== 1) {
        touchStartRef.current = null;
        return;
      }

      const target = e.target;
      if (
        target instanceof Element &&
        target.closest(
          'button, a, input, textarea, select, [role="button"], [data-interactive-stage="true"]'
        )
      ) {
        touchStartRef.current = null;
        return;
      }

      touchStartRef.current = {
        x: e.touches[0].clientX,
        y: e.touches[0].clientY,
      };
    },
    [phase]
  );

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
      const start = touchStartRef.current;
      touchStartRef.current = null;

      if (!start || phase !== "playing" || e.changedTouches.length === 0) {
        return;
      }

      const deltaX = e.changedTouches[0].clientX - start.x;
      const deltaY = e.changedTouches[0].clientY - start.y;

      if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY) * 1.2) {
        return;
      }

      lastSwipeAtRef.current = Date.now();
      if (deltaX < 0) {
        goNext();
      } else {
        goPrev();
      }
    },
    [phase, goNext, goPrev]
  );

  const handleTouchCancel = useCallback(() => {
    touchStartRef.current = null;
  }, []);

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const nextMuted = !prev;
      audioManager.setMuted(nextMuted);
      return nextMuted;
    });
  }, []);

  const handleReadAgain = useCallback(() => {
    elapsedRef.current = 0;
    lastTickRef.current = performance.now();
    fallbackModeRef.current = false;
    completedRef.current = false;
    setIsPaused(false);
    setPrayerAudioFinished(false);
    setActiveCaptionIndex(0);
    setPrayerResetTick((prev) => prev + 1);
    audioManager.replayCurrentScene();
  }, []);

  const handleAmen = useCallback(() => {
    audioManager.swellBgm();
    setIsPaused(false);
    setPhase("celebration");
  }, []);

  const handleReplay = useCallback(() => {
    if (prayerEntry) return prayerEntry.onRestart(false, isMuted);
    setActiveIndex(0);
    setIsPaused(false);
    setPrayerResetTick(0);
    setPhase("playing");
  }, [prayerEntry, isMuted]);

  // Keyboard navigation while playing
  useEffect(() => {
    if (phase !== "playing") return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target;
      if (
        target instanceof Element &&
        target.closest('button, a, input, textarea, select, [role="button"]')
      ) {
        return;
      }

      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === " ") {
        e.preventDefault();
        handleTogglePause();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [phase, goPrev, goNext, handleTogglePause]);

  const handlePlayChime = useCallback((path: string, volume?: number) => {
    audioManager.playChime(path, volume);
  }, []);

  const isLastLetterScene =
    currentScene.id === 2 ||
    (currentScene.id === 1 && activeScenes.length === 7);

  const renderSceneContent = () => {
    const sharedProps = {
      scene: currentScene,
      gift,
      reducedMotion: shouldReduceMotion,
      sceneProgress,
      isPaused,
      onContinue: goNext,
      onRequestNext: goNext,
      onRequestPrev: goPrev,
    };

    switch (currentScene.id) {
      case 1:
        return (
          <Scene1Greeting
            {...sharedProps}
            isLastLetterScene={isLastLetterScene}
          />
        );
      case 2:
        return (
          <Scene2SenderTribute
            {...sharedProps}
            isLastLetterScene={isLastLetterScene}
          />
        );
      case 3:
        return (
          <Scene3Birth
            scene={currentScene}
            gift={gift}
            reducedMotion={shouldReduceMotion}
            sceneProgress={sceneProgress}
            isPaused={isPaused}
            onContinue={goNext}
            onRequestNext={goNext}
            onRequestPrev={goPrev}
            onPlayChime={handlePlayChime}
          />
        );
      case 4:
        return <Scene4Reason {...sharedProps} />;
      case 5:
        return <Scene5PerfectGift {...sharedProps} />;
      case 6:
        return <Scene6EternalLife {...sharedProps} />;
      case 7:
        return <Scene7Receive {...sharedProps} />;
      case 8:
      default:
        return (
          <Scene8Prayer
            title={currentScene.title}
            subtitle={currentScene.subtitle}
            activeCaptionIndex={activeCaptionIndex}
            prayerAudioFinished={prayerAudioFinished}
            prayerResetTick={prayerResetTick}
            shouldReduceMotion={shouldReduceMotion}
          />
        );
    }
  };

  if (!prayerEntry) {
    return (
      <Journey
        gift={gift ?? null}
        demo={demo}
        allowSkip={allowSkip}
      />
    );
  }

  return (
    <main
      data-audio-unlocked={audioUnlocked ? "true" : "false"}
      className="min-h-[100dvh] w-full bg-[#050811] flex items-center justify-center"
    >
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchCancel}
        className="relative h-[100dvh] w-full max-w-[480px] mx-auto overflow-hidden touch-pan-y bg-gradient-to-b from-midnight via-navy to-midnight text-cream shadow-2xl"
      >
        {/* Ambient Snow & Starlight Particle Layer */}
        <SnowfallCanvas className="z-0" />

        {/* Soft Ambient Bethlehem Radial Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-72 bg-[radial-gradient(circle_at_50%_0%,rgba(245,158,11,0.16),transparent_70%)]"
        />

        {phase === "landing" && (
          <GiftLanding gift={gift} onOpen={handleOpenGift} />
        )}

        {phase === "playing" && (
          <>
            {/* Top HUD: Segmented Progress Bar + Pause/Play & Mute/Unmute */}
            <header className="absolute inset-x-0 top-0 z-30 safe-top px-4 pt-3">
              <div
                aria-label="Story progress"
                hidden={fromJourney}
                className="flex w-full items-center gap-1.5"
              >
                {activeScenes.map((scene, i) => {
                  const isCompleted = i < clampedIndex;
                  const isCurrent = i === clampedIndex;
                  const isPrayerHold = isCurrent && scene.id === 8;

                  let widthPercent = 0;
                  if (isCompleted || isPrayerHold) {
                    widthPercent = 100;
                  } else if (isCurrent) {
                    widthPercent = Math.round(sceneProgress * 100);
                  }

                  return (
                    <div
                      key={scene.id}
                      data-testid="progress-segment"
                      role="progressbar"
                      aria-label={`Scene ${i + 1} of ${activeScenes.length}: ${scene.title}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={widthPercent}
                      className="h-1 flex-1 overflow-hidden rounded-full bg-white/20"
                    >
                      <div
                        style={{ width: `${widthPercent}%` }}
                        className={`h-full rounded-full bg-starlight ${
                          isPrayerHold
                            ? "shadow-[0_0_8px_rgba(245,158,11,0.75)]"
                            : ""
                        }`}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between">
                {fromJourney ? (
                  <button className="min-h-12 px-3 text-sm" onClick={(event) => {
                    event.stopPropagation();
                    goPrev();
                  }}>← Back</button>
                ) : <span className="rounded-full border border-white/10 bg-midnight/50 px-3 py-1 text-xs font-medium text-cream/80 backdrop-blur-sm">
                  {clampedIndex + 1} / {activeScenes.length}
                </span>}

                <div className="flex items-center gap-2">
                  {allowSkip && currentScene.id === 8 && (
                    <button
                      type="button"
                      data-testid="skip-scene-btn"
                      aria-label="Skip prayer scene"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAmen();
                      }}
                      className="flex h-10 cursor-pointer items-center gap-1.5 rounded-full border border-starlight/40 bg-midnight/70 px-3 text-xs font-semibold text-starlight backdrop-blur-sm transition hover:border-starlight hover:bg-starlight/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
                    >
                      <span>Skip</span>
                      <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    aria-label={isPaused ? "Play story" : "Pause story"}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTogglePause();
                    }}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-midnight/60 text-cream backdrop-blur-sm transition hover:border-starlight/50 hover:text-starlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
                  >
                    {isPaused ? (
                      <Play className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>

                  <button
                    type="button"
                    aria-label={isMuted ? "Unmute audio" : "Mute audio"}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleMute();
                    }}
                    className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-midnight/60 text-cream backdrop-blur-sm transition hover:border-starlight/50 hover:text-starlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
                  >
                    {isMuted ? (
                      <VolumeX className="h-4 w-4 text-cream/70" aria-hidden="true" />
                    ) : (
                      <Volume2 className="h-4 w-4 text-starlight" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </header>

            {/* Tap Navigation Zones: Left 25% / Right 75% */}
            <div className="absolute inset-0 z-10 flex">
              <div
                aria-hidden="true"
                onClick={handleTapPrev}
                className="h-full w-1/4 cursor-pointer select-none"
              />
              <div
                aria-hidden="true"
                onClick={handleTapNext}
                className={`h-full w-3/4 select-none ${
                  currentScene.id === 8 ? "cursor-default" : "cursor-pointer"
                }`}
              />
            </div>

            {/* Active Scene Stage */}
            <div className="pointer-events-none relative z-20 flex h-full min-h-0 w-full flex-col justify-between px-6 pt-24 pb-6 safe-bottom">
              {/* Upper Live Caption Zone (Scenes 1–7) */}
              {currentScene.id !== 8 && (
                <div
                  role="status"
                  aria-live="polite"
                  data-testid="live-caption"
                  className="flex min-h-[52px] w-full shrink-0 items-center justify-center"
                  style={currentScene.id === 3 ? { minHeight: 64 } : undefined}
                >
                  <AnimatePresence mode="wait">
                    {activeCaptionCue && (
                      <motion.p
                        key={`${currentScene.id}-${activeCaptionIndex}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: shouldReduceMotion ? 0 : 0.22 }}
                        className="mx-auto max-w-sm rounded-2xl border border-white/15 bg-midnight/80 px-4 py-2 text-center text-xs font-medium leading-relaxed text-cream shadow-lg backdrop-blur-md sm:text-sm"
                      >
                        {activeCaptionCue.text}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              )}

              <AnimatePresence mode="wait">
                <motion.article
                  key={currentScene.id}
                  initial={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 14 }
                  }
                  animate={
                    shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
                  }
                  exit={
                    shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -12 }
                  }
                  transition={{
                    duration: shouldReduceMotion ? 0.15 : 0.35,
                    ease: "easeOut",
                  }}
                  className="flex min-h-0 flex-1 flex-col items-center justify-center text-center"
                >
                  {renderSceneContent()}
                </motion.article>
              </AnimatePresence>

              {/* Bottom Bar: Scene 8 Prayer Gate OR Navigation Hint */}
              {currentScene.id === 8 ? (
                <PrayerActions onAmen={handleAmen} onReadAgain={handleReadAgain} />
              ) : (
                <footer className="pointer-events-auto relative z-30 flex shrink-0 items-center justify-between pt-2 text-xs text-cream/70">
                  <button
                    type="button"
                    disabled={clampedIndex <= 0}
                    aria-hidden={clampedIndex <= 0}
                    tabIndex={clampedIndex <= 0 ? -1 : 0}
                    onTouchStart={(e) => e.stopPropagation()}
                    onTouchEnd={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      goPrev();
                    }}
                    className={`min-h-[40px] rounded-full border border-white/10 bg-midnight/45 px-3 py-1.5 font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight ${
                      clampedIndex <= 0
                        ? "pointer-events-none invisible"
                        : "cursor-pointer hover:border-starlight/40 hover:text-cream"
                    }`}
                  >
                    ← Back
                  </button>
                  <span className="px-2 text-center text-[11px] text-cream/55">
                    {isPaused
                      ? "Paused"
                      : sceneProgress >= 1
                        ? "Ready to continue"
                        : "Tap or swipe"}
                  </span>
                  <button
                    type="button"
                    onTouchStart={(e) => e.stopPropagation()}
                    onTouchEnd={(e) => e.stopPropagation()}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      goNext();
                    }}
                    className="min-h-[40px] cursor-pointer rounded-full border border-white/10 bg-midnight/45 px-3 py-1.5 font-medium transition hover:border-starlight/40 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
                  >
                    Next →
                  </button>
                </footer>
              )}
            </div>
          </>
        )}

        {phase === "celebration" && (
          <CelebrationScreen reducedMotion={shouldReduceMotion} onReplay={handleReplay} />
        )}
      </div>
    </main>
  );
}

export default StoryPlayer;
