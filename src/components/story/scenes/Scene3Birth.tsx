"use client";

import type { CSSProperties } from "react";
import { useReducedMotion } from "framer-motion";
import { NATIVITY_LAYERS, type NativityAmbientRole } from "@/lib/nativityAssets";
import {
  computeLayerReveal,
  computeNativityCamera,
  computeParallaxOffsetPct,
  computePeripheralOpacity,
} from "@/lib/nativityChoreography";
import type { StorySceneComponentProps } from "./types";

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
  sceneProgress = 0,
  isPaused = false,
}: StorySceneComponentProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);

  const camera = computeNativityCamera(sceneProgress, shouldReduceMotion);

  const copyStyle = (start: number): CSSProperties => {
    const { opacity, offsetYPx } = computeLayerReveal(
      sceneProgress, start / 12, (start + 0.7) / 12, shouldReduceMotion
    );
    return { opacity, transform: `translateY(${offsetYPx}px)` };
  };

  return (
    <div className="flex min-h-0 w-full flex-col items-center text-center">
      {/* Edge-to-edge Nativity stage */}
      <div
        aria-hidden="true"
        className="relative -mx-6 w-[calc(100%+3rem)] overflow-hidden bg-midnight"
      >
        {/* Top & bottom soft midnight edge vignette gradients */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[7%] bg-gradient-to-b from-midnight to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[7%] bg-gradient-to-t from-midnight to-transparent" />

        {/* Strictly 800:500-locked viewport wrapper */}
        <div className="relative mx-auto aspect-[800/500] w-full max-w-[calc(44dvh*1.6)] overflow-hidden">
          {/* Camera Stage Container */}
          <div
            data-testid="nativity-camera"
            className="relative h-full w-full will-change-transform"
            style={{
              transform: `translate3d(${camera.translateXPct}%, ${camera.translateYPct}%, 0) scale(${camera.scale})`,
              transformOrigin: "50% 50%",
            }}
          >
            {NATIVITY_LAYERS.map((layer) => {
              const reveal = computeLayerReveal(
                sceneProgress,
                layer.revealStartAt,
                layer.revealEndAt,
                shouldReduceMotion
              );
              const focusOpacity = computePeripheralOpacity(
                layer.id, sceneProgress, shouldReduceMotion
              );
              const parallaxXPct = computeParallaxOffsetPct(
                camera.translateXPct,
                layer.parallaxDepth,
                shouldReduceMotion
              );

              if (layer.sprites) {
                return (
                  <div
                    key={layer.id}
                    className="pointer-events-none absolute inset-0"
                    style={{
                      zIndex: layer.zIndex,
                      opacity: focusOpacity,
                      transform: `translate3d(${parallaxXPct}%, ${reveal.offsetYPx}px, 0)`,
                    }}
                  >
                    {layer.sprites.map((sp, idx) => {
                      const stagger = (idx * 0.12) / 12;
                      const sprite = computeLayerReveal(
                        sceneProgress,
                        layer.revealStartAt + stagger,
                        layer.revealEndAt + stagger,
                        shouldReduceMotion
                      );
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
                            opacity: sprite.opacity,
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
                  className="pointer-events-none absolute inset-0"
                  style={{
                    zIndex: layer.zIndex,
                    opacity: reveal.opacity * focusOpacity,
                    transform: `translate3d(${parallaxXPct}%, ${reveal.offsetYPx}px, 0)`,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={layer.url}
                    alt=""
                    draggable={false}
                    className="absolute inset-0 h-full w-full select-none object-contain"
                    style={{
                      ...(layer.ambientRole === "manger-breathe" && !shouldReduceMotion
                        ? { scale: 0.82 + 0.18 * reveal.opacity }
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

      {/* Title & subtitle below the snowy hill */}
      <div className="mt-5 flex max-w-xs flex-col items-center px-2">
        <h2
          style={copyStyle(1)}
          className="font-serif text-3xl font-semibold leading-tight text-cream drop-shadow-[0_0_18px_rgba(245,158,11,0.25)]"
        >
          {scene.title}
        </h2>
        <p
          style={copyStyle(1.5)}
          className="mt-2.5 font-sans text-sm leading-relaxed text-cream/85 sm:text-base"
        >
          {scene.subtitle}
        </p>
      </div>
    </div>
  );
}

export default Scene3Birth;
