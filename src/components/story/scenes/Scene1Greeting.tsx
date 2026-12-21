"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useIsPresent, useReducedMotion } from "framer-motion";
import type { StorySceneComponentProps } from "./types";

const BOKEH_ORBS = [
  { className: "left-3 top-2 h-16 w-16 bg-starlight/15", dy: -10, duration: 5.2, delay: 0 },
  { className: "right-4 top-6 h-12 w-12 bg-cream/12", dy: -8, duration: 4.6, delay: 0.5 },
  { className: "left-8 bottom-8 h-14 w-14 bg-starlight/12", dy: -12, duration: 5.8, delay: 0.9 },
  { className: "right-6 bottom-4 h-20 w-20 bg-starlight/10", dy: -9, duration: 6.1, delay: 0.3 },
] as const;

const CORNER_SPARKLES = [
  { cx: 22, cy: 26, r: 5, delay: 0 },
  { cx: 98, cy: 22, r: 4.2, delay: 0.45 },
  { cx: 20, cy: 94, r: 4, delay: 0.9 },
  { cx: 100, cy: 96, r: 4.8, delay: 1.3 },
] as const;

export function Scene1Greeting({
  scene,
  gift,
  reducedMotion,
  onContinue,
  isLastLetterScene,
  onRequestNext,
}: StorySceneComponentProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);
  const isPresent = useIsPresent();
  const isPresentRef = useRef(isPresent);
  isPresentRef.current = isPresent;
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const hasSender = Boolean(gift?.senderName && gift.senderName.trim().length > 0);
  const effectiveIsLastLetter =
    isLastLetterScene !== undefined ? isLastLetterScene : !hasSender;

  const [isFlyingOut, setIsFlyingOut] = useState(false);
  const hasTransitionedRef = useRef(false);
  const completedCallbackRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  const triggerAdvance = (withFlyUp: boolean) => {
    if (hasTransitionedRef.current || !isPresentRef.current || !isMountedRef.current) {
      return;
    }
    hasTransitionedRef.current = true;

    const advance = onContinue ?? onRequestNext;
    if (!withFlyUp || shouldReduceMotion) {
      if (!completedCallbackRef.current) {
        completedCallbackRef.current = true;
        advance?.();
      }
      return;
    }

    setIsFlyingOut(true);
  };

  return (
    <div className="relative flex min-h-0 w-full max-w-sm flex-col items-center text-center">
      {/* Floating golden bokeh orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {BOKEH_ORBS.map((orb, idx) => (
          <motion.span
            key={idx}
            initial={shouldReduceMotion ? { opacity: 0.5 } : { opacity: 0.35, y: 0, scale: 0.96 }}
            animate={
              shouldReduceMotion
                ? { opacity: 0.5 }
                : {
                    opacity: [0.35, 0.7, 0.35],
                    y: [0, orb.dy, 0],
                    scale: [0.96, 1.06, 0.96],
                  }
            }
            transition={
              shouldReduceMotion
                ? undefined
                : {
                    duration: orb.duration,
                    delay: orb.delay,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
            className={`absolute rounded-full blur-xl ${orb.className}`}
          />
        ))}
      </div>

      {/* Opened Christmas Letter Card resting above an unsealed envelope pocket */}
      <motion.div
        data-interactive-stage="true"
        onTouchStart={(e) => {
          e.stopPropagation();
          if (effectiveIsLastLetter && e.touches.length === 1) {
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
          if (!effectiveIsLastLetter || !start || e.changedTouches.length === 0) {
            return;
          }
          const deltaX = e.changedTouches[0].clientX - start.x;
          const deltaY = e.changedTouches[0].clientY - start.y;
          if (deltaY <= -36 && Math.abs(deltaY) >= Math.abs(deltaX)) {
            triggerAdvance(true);
          }
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          if (effectiveIsLastLetter && e.pointerType !== "touch") {
            pointerStartRef.current = { x: e.clientX, y: e.clientY };
          }
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          const start = pointerStartRef.current;
          pointerStartRef.current = null;
          if (!effectiveIsLastLetter || !start) return;
          const deltaX = e.clientX - start.x;
          const deltaY = e.clientY - start.y;
          if (deltaY <= -36 && Math.abs(deltaY) >= Math.abs(deltaX)) {
            triggerAdvance(true);
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
        }}
        initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18, scale: 0.97 }}
        animate={
          isFlyingOut
            ? { y: -240, scale: 0.72, opacity: 0 }
            : { y: 0, scale: 1, opacity: 1 }
        }
        transition={{
          duration: shouldReduceMotion ? 0 : isFlyingOut ? 0.48 : 0.55,
          ease: [0.22, 1, 0.36, 1],
        }}
        onAnimationComplete={() => {
          if (
            isFlyingOut &&
            isMountedRef.current &&
            isPresentRef.current &&
            !completedCallbackRef.current
          ) {
            completedCallbackRef.current = true;
            (onContinue ?? onRequestNext)?.();
          }
        }}
        className={`pointer-events-auto relative z-10 w-full max-w-[332px] ${
          effectiveIsLastLetter ? "touch-none" : ""
        }`}
      >
        {/* Opened Letter Card */}
        <div className="relative z-10 mx-2 rounded-t-2xl rounded-b-xl border border-starlight/35 bg-gradient-to-b from-navy/95 via-midnight/95 to-navy/95 px-5 pt-4 pb-5 shadow-[0_14px_34px_rgba(0,0,0,0.45)] backdrop-blur-md">
          {/* Subtle gold letterpress top rule */}
          <div
            aria-hidden="true"
            className="mx-auto mb-2.5 h-0.5 w-16 rounded-full bg-gradient-to-r from-transparent via-starlight/65 to-transparent"
          />

          {/* Centerpiece 8-point Starlight SVG emblem */}
          <motion.div
            aria-hidden="true"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.84 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.65, ease: "easeOut" }}
            className="relative mb-2 flex items-center justify-center"
          >
            <motion.div
              animate={
                shouldReduceMotion
                  ? { opacity: 0.65 }
                  : { scale: [1, 1.09, 1], opacity: [0.5, 0.82, 0.5] }
              }
              transition={
                shouldReduceMotion
                  ? undefined
                  : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
              }
              className="absolute h-24 w-24 rounded-full bg-starlight/20 blur-2xl"
            />

            <svg
              viewBox="0 0 120 120"
              className="relative h-20 w-20 drop-shadow-[0_0_20px_rgba(245,158,11,0.45)] sm:h-24 sm:w-24"
              aria-hidden="true"
            >
              <defs>
                <radialGradient id="scene1StarGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
                  <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="scene1StarGold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FEF3C7" />
                  <stop offset="55%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#D97706" />
                </linearGradient>
              </defs>

              <circle cx="60" cy="60" r="48" fill="url(#scene1StarGlow)" />

              {/* Outer halo ring */}
              <circle
                cx="60"
                cy="60"
                r="38"
                fill="none"
                stroke="#F59E0B"
                strokeOpacity="0.35"
                strokeWidth="1.2"
              />

              {/* 8-point Starlight emblem */}
              <motion.g
                style={{ transformOrigin: "60px 60px" }}
                animate={shouldReduceMotion ? { rotate: 0 } : { rotate: [0, 360] }}
                transition={
                  shouldReduceMotion
                    ? undefined
                    : { duration: 36, repeat: Infinity, ease: "linear" }
                }
              >
                <path
                  d="M60 22 L66 54 L98 60 L66 66 L60 98 L54 66 L22 60 L54 54 Z"
                  fill="#F59E0B"
                  fillOpacity="0.45"
                  transform="rotate(45 60 60)"
                />
                <path
                  d="M60 12 L67 51 L108 60 L67 69 L60 108 L53 69 L12 60 L53 51 Z"
                  fill="url(#scene1StarGold)"
                />
              </motion.g>

              {/* Warm luminous core */}
              <circle cx="60" cy="60" r="6.5" fill="#FEF3C7" />

              {/* 4 twinkling corner sparkles */}
              {CORNER_SPARKLES.map((sp, idx) => (
                <motion.path
                  key={idx}
                  d={`M${sp.cx} ${sp.cy - sp.r} L${sp.cx + sp.r * 0.28} ${sp.cy - sp.r * 0.28} L${sp.cx + sp.r} ${sp.cy} L${sp.cx + sp.r * 0.28} ${sp.cy + sp.r * 0.28} L${sp.cx} ${sp.cy + sp.r} L${sp.cx - sp.r * 0.28} ${sp.cy + sp.r * 0.28} L${sp.cx - sp.r} ${sp.cy} L${sp.cx - sp.r * 0.28} ${sp.cy - sp.r * 0.28} Z`}
                  fill="#FEF3C7"
                  initial={shouldReduceMotion ? { opacity: 0.85 } : { opacity: 0.25, scale: 0.7 }}
                  animate={
                    shouldReduceMotion
                      ? { opacity: 0.85 }
                      : { opacity: [0.25, 1, 0.25], scale: [0.75, 1.15, 0.75] }
                  }
                  transition={
                    shouldReduceMotion
                      ? undefined
                      : {
                          duration: 2.4,
                          delay: sp.delay,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                  }
                />
              ))}
            </svg>
          </motion.div>

          {/* Kinetic Playfair Display heading */}
          <motion.h2
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.55,
              delay: shouldReduceMotion ? 0 : 0.12,
              ease: "easeOut",
            }}
            className="mx-auto max-w-xs font-serif text-2xl font-semibold leading-tight text-cream drop-shadow-[0_0_18px_rgba(245,158,11,0.28)] sm:text-3xl"
          >
            {scene.title}
          </motion.h2>

          {/* Staggered subtitle */}
          <motion.p
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.55,
              delay: shouldReduceMotion ? 0 : 0.24,
              ease: "easeOut",
            }}
            className="mx-auto mt-2 max-w-xs font-sans text-xs leading-relaxed text-cream/85 sm:text-sm"
          >
            {scene.subtitle}
          </motion.p>

          {/* Letter CTA */}
          <div className="mt-4 flex flex-col items-center gap-1.5">
            {effectiveIsLastLetter ? (
              <>
                <button
                  type="button"
                  disabled={isFlyingOut}
                  onTouchStart={(e) => e.stopPropagation()}
                  onTouchEnd={(e) => e.stopPropagation()}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    triggerAdvance(true);
                  }}
                  className="min-h-[48px] w-full cursor-pointer rounded-full border border-starlight/50 bg-starlight/15 px-5 py-2.5 text-sm font-semibold text-starlight shadow-[0_0_18px_rgba(245,158,11,0.2)] transition hover:bg-starlight/25 active:scale-[0.98] disabled:cursor-default disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
                >
                  Follow the Star ↑
                </button>
                <span className="text-[11px] font-medium text-cream/60">
                  Swipe up or tap to begin the journey
                </span>
              </>
            ) : (
              <button
                type="button"
                onTouchStart={(e) => e.stopPropagation()}
                onTouchEnd={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  triggerAdvance(false);
                }}
                className="min-h-[48px] w-full cursor-pointer rounded-full border border-starlight/40 bg-starlight/12 px-5 py-2.5 text-sm font-semibold text-cream transition hover:border-starlight/70 hover:bg-starlight/20 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
              >
                Read Note →
              </button>
            )}
          </div>
        </div>

        {/* Unsealed Envelope Pocket Base */}
        <div
          aria-hidden="true"
          className="relative -mt-3 h-10 w-full overflow-hidden rounded-b-2xl border border-t-0 border-starlight/30 bg-gradient-to-b from-[#172547] to-[#0E172E] shadow-xl"
        >
          <svg
            viewBox="0 0 320 40"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <path
              d="M0 0 L160 30 L320 0 L320 40 L0 40 Z"
              fill="#131E3A"
              stroke="#F59E0B"
              strokeOpacity="0.28"
              strokeWidth="1"
            />
            <circle cx="160" cy="24" r="5" fill="#DC2626" fillOpacity="0.8" />
          </svg>
        </div>
      </motion.div>
    </div>
  );
}

export default Scene1Greeting;
