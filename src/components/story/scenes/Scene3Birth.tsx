"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { NATIVITY_LAYERS, type NativityAmbientRole } from "@/lib/nativityAssets";
import {
  NATIVITY_BEATS,
  clampBeatIndex,
  computeInteractiveNativityCamera,
  computeParallaxOffsetPct,
  getAngelDescentOffsetPct,
  isLayerVisibleInBeat,
} from "@/lib/nativityChoreography";
import type { StorySceneComponentProps } from "./types";

const SWIPE_THRESHOLD_PX = 36;

const MUSICAL_NOTES = [
  { symbol: "♪", leftPct: 14, topPct: 16, delaySec: 0 },
  { symbol: "♫", leftPct: 24, topPct: 11, delaySec: 0.65 },
  { symbol: "♪", leftPct: 74, topPct: 11, delaySec: 0.35 },
  { symbol: "♫", leftPct: 84, topPct: 16, delaySec: 1.0 },
] as const;

function getAmbientBreatheStyle(
  role: NativityAmbientRole,
  shouldReduceMotion: boolean,
  isPaused: boolean
): CSSProperties | undefined {
  if (shouldReduceMotion) {
    return undefined;
  }

  if (role === "star-breathe") {
    return {
      animation: "nativity-glow-breathe 4.2s ease-in-out infinite",
      transformOrigin: "50% 22%",
      animationPlayState: isPaused ? "paused" : "running",
    };
  }

  if (role === "manger-breathe") {
    return {
      animation: "nativity-glow-breathe 4.2s ease-in-out infinite",
      transformOrigin: "50% 65%",
      animationPlayState: isPaused ? "paused" : "running",
    };
  }

  return undefined;
}

export function Scene3Birth({
  scene,
  reducedMotion,
  isPaused = false,
  onContinue,
  onRequestNext,
  onPlayChime,
}: StorySceneComponentProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);

  const [beatIndex, setBeatIndex] = useState(0);
  const [maxReachedBeat, setMaxReachedBeat] = useState(0);

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const onPlayChimeRef = useRef(onPlayChime);
  onPlayChimeRef.current = onPlayChime;
  const lastChimedBeatRef = useRef<number | null>(null);

  const safeBeatIndex = clampBeatIndex(beatIndex);
  const currentBeat = NATIVITY_BEATS[safeBeatIndex];
  const camera = computeInteractiveNativityCamera(
    safeBeatIndex,
    shouldReduceMotion
  );
  const isGatheringBeat = currentBeat.id === "gathering-angels";

  useEffect(() => {
    if (currentBeat.playJoyChime) {
      if (lastChimedBeatRef.current !== safeBeatIndex) {
        lastChimedBeatRef.current = safeBeatIndex;
        onPlayChimeRef.current?.("/audio/joy-to-the-world.mp3");
      }
    } else {
      lastChimedBeatRef.current = null;
    }
  }, [safeBeatIndex, currentBeat.playJoyChime]);

  const goToBeat = (nextIndex: number) => {
    const clamped = clampBeatIndex(nextIndex);
    setBeatIndex(clamped);
    setMaxReachedBeat((prev) => Math.max(prev, clamped));
  };

  const handleBeatContinue = () => {
    if (safeBeatIndex < NATIVITY_BEATS.length - 1) {
      goToBeat(safeBeatIndex + 1);
      return;
    }
    (onContinue ?? onRequestNext)?.();
  };

  const handleStageSwipe = (deltaX: number, deltaY: number) => {
    const absX = Math.abs(deltaX);
    const absY = Math.abs(deltaY);

    switch (currentBeat.gesture) {
      case "down":
        if (deltaY >= SWIPE_THRESHOLD_PX && absY >= absX) {
          handleBeatContinue();
        }
        break;
      case "right":
        if (deltaX >= SWIPE_THRESHOLD_PX && absX >= absY) {
          handleBeatContinue();
        }
        break;
      case "left":
        if (deltaX <= -SWIPE_THRESHOLD_PX && absX >= absY) {
          handleBeatContinue();
        }
        break;
      case "continue":
        if (deltaX <= -SWIPE_THRESHOLD_PX && absX >= absY) {
          handleBeatContinue();
        }
        break;
    }
  };

  return (
    <div className="flex min-h-0 w-full flex-col items-center text-center">
      {/* Edge-to-edge interactive Nativity stage */}
      <div
        data-interactive-stage="true"
        onTouchStart={(e) => {
          e.stopPropagation();
          if (e.touches.length === 1) {
            touchStartRef.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            };
          }
        }}
        onTouchEnd={(e) => {
          e.stopPropagation();
          const start = touchStartRef.current;
          touchStartRef.current = null;
          if (!start || e.changedTouches.length === 0) {
            return;
          }
          const deltaX = e.changedTouches[0].clientX - start.x;
          const deltaY = e.changedTouches[0].clientY - start.y;
          handleStageSwipe(deltaX, deltaY);
        }}
        onTouchCancel={(e) => {
          e.stopPropagation();
          touchStartRef.current = null;
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          if (e.pointerType !== "touch") {
            pointerStartRef.current = { x: e.clientX, y: e.clientY };
            try {
              e.currentTarget.setPointerCapture?.(e.pointerId);
            } catch {
              // Ignore unsupported or synthetic pointer events
            }
          }
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          if (e.pointerType !== "touch") {
            try {
              if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
                e.currentTarget.releasePointerCapture?.(e.pointerId);
              }
            } catch {
              // Ignore if capture was already released
            }
          }
          const start = pointerStartRef.current;
          pointerStartRef.current = null;
          if (e.pointerType === "touch" || !start) {
            return;
          }
          const deltaX = e.clientX - start.x;
          const deltaY = e.clientY - start.y;
          handleStageSwipe(deltaX, deltaY);
        }}
        onPointerCancel={(e) => {
          e.stopPropagation();
          pointerStartRef.current = null;
          if (e.pointerType !== "touch") {
            try {
              if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
                e.currentTarget.releasePointerCapture?.(e.pointerId);
              }
            } catch {
              // Ignore if capture was already released
            }
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
        }}
        className="pointer-events-auto relative -mx-6 w-[calc(100%+3rem)] touch-none select-none overflow-hidden bg-midnight"
      >
        {/* Top & bottom soft midnight edge vignette gradients */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[7%] bg-gradient-to-b from-midnight to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[7%] bg-gradient-to-t from-midnight to-transparent" />

        {/* Strictly 800:500-locked viewport wrapper */}
        <div className="relative mx-auto aspect-[800/500] w-full max-w-[calc(44dvh*1.6)] overflow-hidden">
          {/* Envelope-to-Star 650ms arrival burst on Beat 0 mount */}
          {!shouldReduceMotion && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-30 flex items-start justify-center"
            >
              <motion.div
                initial={{ opacity: 0.95, y: 128, scale: 1.05 }}
                animate={{ opacity: 0, y: 20, scale: 0.28 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex h-12 w-16 items-center justify-center rounded-lg border border-starlight/80 bg-gradient-to-b from-navy to-midnight shadow-[0_0_24px_rgba(245,158,11,0.65)]"
              >
                <svg
                  viewBox="0 0 64 44"
                  className="h-full w-full"
                  aria-hidden="true"
                >
                  <path
                    d="M2 4 L32 25 L62 4"
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="32" cy="24" r="5" fill="#FEF3C7" />
                </svg>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: [0, 0.9, 0], scale: [0.4, 1.5, 1.85] }}
                transition={{ duration: 0.65, ease: "easeOut" }}
                className="absolute top-[14%] h-20 w-20 rounded-full bg-starlight/35 blur-xl"
              />
            </div>
          )}

          {/* Beat 5 ("gathering-angels") Joy to the World banner & floating notes */}
          {isGatheringBeat && (
            <>
              <motion.div
                initial={
                  shouldReduceMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: -8, scale: 0.94 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: shouldReduceMotion ? 0 : 0.45,
                  ease: "easeOut",
                }}
                className="pointer-events-none absolute inset-x-0 top-2.5 z-30 flex justify-center"
              >
                <div className="inline-flex items-center gap-1.5 rounded-full border border-starlight/55 bg-midnight/85 px-3.5 py-1 text-xs font-semibold tracking-wide text-starlight shadow-[0_0_20px_rgba(245,158,11,0.35)] backdrop-blur-sm">
                  <span aria-hidden="true">♫</span>
                  <span>Joy to the World!</span>
                  <span aria-hidden="true">♪</span>
                </div>
              </motion.div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20"
              >
                {MUSICAL_NOTES.map((note, idx) => (
                  <span
                    key={idx}
                    style={{
                      left: `${note.leftPct}%`,
                      top: `${note.topPct}%`,
                      ...(shouldReduceMotion
                        ? { opacity: 0.9 }
                        : {
                            animation:
                              "nativity-note-float 2.8s ease-in-out infinite",
                            animationDelay: `${note.delaySec}s`,
                            animationPlayState: isPaused
                              ? "paused"
                              : "running",
                          }),
                    }}
                    className="absolute text-sm font-bold text-starlight drop-shadow-[0_0_8px_rgba(245,158,11,0.75)] sm:text-base"
                  >
                    {note.symbol}
                  </span>
                ))}
              </div>
            </>
          )}

          {/* Camera Stage Container */}
          <div
            data-testid="nativity-camera"
            className={`relative h-full w-full will-change-transform transition-transform ease-out ${
              shouldReduceMotion ? "duration-0" : "duration-700"
            }`}
            style={{
              transform: `translate3d(${camera.translateXPct}%, ${camera.translateYPct}%, 0) scale(${camera.scale})`,
              transformOrigin: "50% 50%",
            }}
          >
            {NATIVITY_LAYERS.map((layer) => {
              const isVisible = isLayerVisibleInBeat(layer.id, safeBeatIndex);
              const parallaxXPct = computeParallaxOffsetPct(
                camera.translateXPct,
                layer.parallaxDepth,
                shouldReduceMotion
              );
              const angelDescentPct = getAngelDescentOffsetPct(
                layer.id,
                safeBeatIndex,
                shouldReduceMotion
              );

              if (layer.sprites) {
                return (
                  <div
                    key={layer.id}
                    className={`pointer-events-none absolute inset-0 transition-opacity ease-out ${
                      shouldReduceMotion ? "duration-0" : "duration-500"
                    }`}
                    style={{
                      zIndex: layer.zIndex,
                      opacity: isVisible ? 1 : 0,
                      transform: `translate3d(${parallaxXPct}%, 0, 0)`,
                    }}
                  >
                    <div
                      className={`pointer-events-none absolute inset-0 transition-transform ease-out ${
                        shouldReduceMotion ? "duration-0" : "duration-700"
                      }`}
                      style={{
                        transform: `translate3d(0, ${angelDescentPct}%, 0)`,
                      }}
                    >
                      {layer.sprites.map((sp, idx) => {
                        const ambientFloatStyle: CSSProperties =
                          !shouldReduceMotion &&
                          layer.ambientRole === "angels-float"
                            ? {
                                animation:
                                  "nativity-angel-float 3.8s ease-in-out infinite",
                                animationDelay: `-${sp.animationDelaySec}s`,
                                animationPlayState: isPaused
                                  ? "paused"
                                  : "running",
                              }
                            : {};

                        return (
                          <div
                            key={`${layer.id}-${idx}`}
                            style={{
                              position: "absolute",
                              left: `${sp.leftPct}%`,
                              top: `${sp.topPct}%`,
                              width: `${sp.widthPct}%`,
                              ...ambientFloatStyle,
                            }}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={sp.url}
                              alt=""
                              draggable={false}
                              className="block h-auto w-full select-none"
                              style={
                                sp.mirrorX
                                  ? { transform: "scaleX(-1)" }
                                  : undefined
                              }
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              }

              const ambientBreatheStyle = getAmbientBreatheStyle(
                layer.ambientRole,
                shouldReduceMotion,
                isPaused
              );

              return (
                <div
                  key={layer.id}
                  className={`pointer-events-none absolute inset-0 transition-[opacity,transform] ease-out ${
                    shouldReduceMotion ? "duration-0" : "duration-500"
                  }`}
                  style={{
                    zIndex: layer.zIndex,
                    opacity: isVisible ? 1 : 0,
                    transform: `translate3d(${parallaxXPct}%, ${
                      isVisible || shouldReduceMotion ? 0 : 8
                    }px, 0)`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={layer.url}
                    alt=""
                    draggable={false}
                    className="absolute inset-0 h-full w-full select-none object-contain"
                    style={{
                      ...(layer.ambientRole === "manger-breathe" &&
                      !shouldReduceMotion
                        ? { scale: isVisible ? 1 : 0.85 }
                        : {}),
                      ...(layer.mirrorX ? { transform: "scaleX(-1)" } : {}),
                      ...ambientBreatheStyle,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 6-dot beat progress indicator */}
      <div
        role="tablist"
        aria-label="Nativity story beats"
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="pointer-events-auto mt-2.5 flex items-center justify-center gap-1"
      >
        {NATIVITY_BEATS.map((beat) => {
          const isCurrent = beat.index === safeBeatIndex;
          const isReached = beat.index <= maxReachedBeat;
          return (
            <button
              key={beat.id}
              type="button"
              role="tab"
              data-testid="nativity-beat-dot"
              aria-selected={isCurrent}
              aria-label={`Beat ${beat.index + 1} of ${NATIVITY_BEATS.length}: ${beat.title}`}
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                goToBeat(beat.index);
              }}
              className="flex h-7 min-w-[28px] cursor-pointer items-center justify-center rounded-full px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
            >
              <span
                aria-hidden="true"
                className={`block h-2 rounded-full transition-all ${
                  shouldReduceMotion ? "duration-0" : "duration-300"
                } ${
                  isCurrent
                    ? "w-6 bg-starlight shadow-[0_0_10px_rgba(245,158,11,0.65)]"
                    : isReached
                      ? "w-2 bg-starlight/60"
                      : "w-2 bg-white/25"
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Beat title, narration, and accessible tap prompt */}
      <div className="mt-2 flex max-w-xs flex-col items-center px-2">
        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-starlight/85">
          {scene.title}
        </span>
        <h2 className="mt-0.5 font-serif text-2xl font-semibold leading-tight text-cream drop-shadow-[0_0_18px_rgba(245,158,11,0.25)]">
          {currentBeat.title}
        </h2>
        <p className="mt-1.5 font-sans text-xs leading-relaxed text-cream/85 sm:text-sm">
          {currentBeat.narration}
        </p>
        <p className="sr-only">{scene.subtitle}</p>

        <div
          onTouchStart={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-auto mt-3 w-full"
        >
          <button
            type="button"
            data-testid="nativity-beat-prompt"
            onTouchStart={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              handleBeatContinue();
            }}
            className={`min-h-[48px] w-full cursor-pointer rounded-full border px-5 py-2.5 text-sm font-semibold transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight ${
              currentBeat.gesture === "continue"
                ? "border-starlight/70 bg-starlight text-midnight shadow-[0_0_22px_rgba(245,158,11,0.4)] hover:brightness-105"
                : "border-starlight/45 bg-starlight/15 text-starlight shadow-[0_0_16px_rgba(245,158,11,0.18)] hover:bg-starlight/25"
            }`}
          >
            {currentBeat.promptLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export default Scene3Birth;
