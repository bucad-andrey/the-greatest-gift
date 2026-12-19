"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { StorySceneComponentProps } from "./types";

const RAY_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330] as const;

const FLOATING_SPARKLES = [
  { x: 24, y: 24, delay: 0, size: 4.5 },
  { x: 118, y: 22, delay: 0.45, size: 4 },
  { x: 18, y: 88, delay: 0.8, size: 3.5 },
  { x: 122, y: 92, delay: 1.2, size: 4.5 },
] as const;

const HOLD_DURATION_MS = 1200;
const RING_RADIUS = 58;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function Scene5PerfectGift({
  scene,
  reducedMotion,
  onContinue,
  onRequestNext,
}: StorySceneComponentProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);

  const [holdProgress, setHoldProgress] = useState(0);
  const [isHolding, setIsHolding] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const rafRef = useRef<number | null>(null);
  const holdStartRef = useRef<number | null>(null);
  const isCompletedRef = useRef(false);

  const stopHoldLoop = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    holdStartRef.current = null;
  }, []);

  useEffect(() => stopHoldLoop, [stopHoldLoop]);

  const completeHold = useCallback(() => {
    stopHoldLoop();
    isCompletedRef.current = true;
    setIsHolding(false);
    setHoldProgress(1);
    setIsCompleted(true);
  }, [stopHoldLoop]);

  const beginHold = useCallback(() => {
    if (isCompletedRef.current) return;
    if (shouldReduceMotion) {
      completeHold();
      return;
    }

    stopHoldLoop();
    setIsHolding(true);
    holdStartRef.current = performance.now();

    const tick = (now: number) => {
      if (isCompletedRef.current || holdStartRef.current === null) {
        return;
      }
      const elapsed = now - holdStartRef.current;
      const next = Math.min(1, Math.max(0, elapsed / HOLD_DURATION_MS));
      setHoldProgress(next);

      if (next >= 1) {
        completeHold();
        return;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, [completeHold, shouldReduceMotion, stopHoldLoop]);

  const cancelHold = useCallback(() => {
    if (isCompletedRef.current) return;
    stopHoldLoop();
    setIsHolding(false);
    setHoldProgress(0);
  }, [stopHoldLoop]);

  const handleContinue = () => {
    (onContinue ?? onRequestNext)?.();
  };

  const shadowOverlayOpacity = isCompleted
    ? 0
    : Math.max(0, 0.72 * (1 - holdProgress));
  const ringOffset = RING_CIRCUMFERENCE * (1 - holdProgress);

  return (
    <div className="relative flex min-h-0 w-full max-w-sm flex-col items-center text-center">
      {/* Dark shadow veil that dissolves into golden light as burdens are laid at the Cross */}
      <div
        aria-hidden="true"
        style={{ opacity: shadowOverlayOpacity }}
        className="pointer-events-none fixed inset-0 z-0 bg-midnight/75 transition-opacity duration-300"
      />

      {/* Centered Cross with crimson & gold gift ribbon motif + circular progress ring */}
      <div
        aria-hidden="true"
        className="relative z-10 mb-3 flex h-32 w-32 items-center justify-center sm:h-36 sm:w-36"
      >
        {/* Rotating golden light rays behind the Cross */}
        <motion.svg
          viewBox="0 0 140 140"
          aria-hidden="true"
          animate={
            shouldReduceMotion
              ? { rotate: 0, opacity: isCompleted ? 1 : 0.45 }
              : {
                  rotate: 360,
                  scale: isCompleted ? 1.14 : 0.96 + holdProgress * 0.16,
                  opacity: isCompleted ? 1 : 0.42 + holdProgress * 0.52,
                }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : {
                  rotate: { duration: 28, repeat: Infinity, ease: "linear" },
                  scale: { duration: 0.35, ease: "easeOut" },
                  opacity: { duration: 0.35, ease: "easeOut" },
                }
          }
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="scene5RayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </linearGradient>
          </defs>
          {RAY_ANGLES.map((angle) => (
            <polygon
              key={angle}
              points="70,70 63,4 77,4"
              fill="url(#scene5RayGrad)"
              transform={`rotate(${angle} 70 70)`}
            />
          ))}
        </motion.svg>

        {/* Warm ambient radial glow */}
        <div
          aria-hidden="true"
          className={`absolute h-24 w-24 rounded-full blur-xl transition-all duration-500 ${
            isCompleted ? "scale-125 bg-starlight/45" : "bg-crimson/20"
          }`}
        />

        {/* Custom SVG: Centered Cross with Crimson & Starlight Gold gift ribbon/bow + circular hold ring */}
        <motion.svg
          viewBox="0 0 140 140"
          aria-hidden="true"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.84 }}
          animate={{ opacity: 1, scale: isHolding ? 0.97 : 1 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 220, damping: 18 }
          }
          className="relative h-32 w-32 drop-shadow-[0_6px_22px_rgba(220,38,38,0.42)] sm:h-36 sm:w-36"
        >
          <defs>
            <linearGradient id="scene5CrossCrimson" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="55%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#991B1B" />
            </linearGradient>
            <linearGradient id="scene5RibbonGold" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#D97706" />
            </linearGradient>
          </defs>

          {/* Circular golden progress ring track & fill */}
          <circle
            cx="70"
            cy="70"
            r={RING_RADIUS}
            fill="none"
            stroke="#FEF3C7"
            strokeOpacity="0.16"
            strokeWidth="3.5"
          />
          <circle
            cx="70"
            cy="70"
            r={RING_RADIUS}
            fill="none"
            stroke="#F59E0B"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={RING_CIRCUMFERENCE}
            strokeDashoffset={ringOffset}
            transform="rotate(-90 70 70)"
          />

          {/* Centered Cross beams */}
          <rect
            x="61"
            y="24"
            width="18"
            height="92"
            rx="4"
            fill="url(#scene5CrossCrimson)"
            stroke="#F59E0B"
            strokeOpacity="0.6"
            strokeWidth="1.4"
          />
          <rect
            x="34"
            y="45"
            width="72"
            height="17"
            rx="4"
            fill="url(#scene5CrossCrimson)"
            stroke="#F59E0B"
            strokeOpacity="0.6"
            strokeWidth="1.4"
          />

          {/* Starlight Gold gift ribbon & bow honoring the Cross as the Perfect Gift */}
          <rect x="66.5" y="25" width="7" height="90" fill="url(#scene5RibbonGold)" opacity="0.9" />
          <rect x="35" y="50" width="70" height="7" fill="url(#scene5RibbonGold)" opacity="0.9" />

          {/* Sculptural golden bow at the heart of the Cross */}
          <path
            d="M70 53.5 C57 41, 45 45, 50 53.5 C54 58, 63 55.5, 70 53.5 Z"
            fill="url(#scene5RibbonGold)"
          />
          <path
            d="M70 53.5 C83 41, 95 45, 90 53.5 C86 58, 77 55.5, 70 53.5 Z"
            fill="url(#scene5RibbonGold)"
          />
          <circle cx="70" cy="53.5" r="5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />

          {/* Floating sparkles */}
          {FLOATING_SPARKLES.map((sp, idx) => (
            <motion.path
              key={idx}
              d={`M${sp.x} ${sp.y - sp.size} L${sp.x + sp.size * 0.28} ${sp.y - sp.size * 0.28} L${sp.x + sp.size} ${sp.y} L${sp.x + sp.size * 0.28} ${sp.y + sp.size * 0.28} L${sp.x} ${sp.y + sp.size} L${sp.x - sp.size * 0.28} ${sp.y + sp.size * 0.28} L${sp.x - sp.size} ${sp.y} L${sp.x - sp.size * 0.28} ${sp.y - sp.size * 0.28} Z`}
              fill="#FEF3C7"
              initial={shouldReduceMotion ? { opacity: 0.85 } : { opacity: 0.3, y: 0 }}
              animate={
                shouldReduceMotion
                  ? { opacity: 0.85 }
                  : { opacity: [0.3, 1, 0.3], y: [0, -4, 0] }
              }
              transition={
                shouldReduceMotion
                  ? undefined
                  : {
                      duration: 2.6,
                      delay: sp.delay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
            />
          ))}
        </motion.svg>
      </div>

      <motion.h2
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.55,
          delay: shouldReduceMotion ? 0 : 0.12,
          ease: "easeOut",
        }}
        className="relative z-10 max-w-xs font-serif text-2xl font-semibold leading-tight text-cream sm:text-3xl"
      >
        {scene.title}
      </motion.h2>

      <motion.p
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.55,
          delay: shouldReduceMotion ? 0 : 0.22,
          ease: "easeOut",
        }}
        className="relative z-10 mt-2 max-w-xs font-sans text-xs leading-relaxed text-cream/85 sm:text-sm"
      >
        {scene.subtitle}
      </motion.p>

      {/* Press & Hold Interactive Stage + Accessibility Fallback */}
      <div
        data-interactive-stage="true"
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="pointer-events-auto relative z-10 mt-3.5 flex w-full max-w-xs flex-col items-center gap-2"
      >
        {!isCompleted ? (
          <>
            <button
              type="button"
              data-interactive-stage="true"
              aria-label="Hold to lay your burdens at the Cross"
              onTouchStart={(e) => {
                e.stopPropagation();
                beginHold();
              }}
              onTouchEnd={(e) => {
                e.stopPropagation();
                cancelHold();
              }}
              onTouchCancel={(e) => {
                e.stopPropagation();
                cancelHold();
              }}
              onPointerDown={(e) => {
                e.stopPropagation();
                if (e.pointerType !== "touch") {
                  beginHold();
                }
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                if (e.pointerType !== "touch") {
                  cancelHold();
                }
              }}
              onPointerLeave={() => {
                if (isHolding) {
                  cancelHold();
                }
              }}
              onPointerCancel={() => cancelHold()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  completeHold();
                }
              }}
              onClick={(e) => {
                e.stopPropagation();
              }}
              className={`relative min-h-[48px] w-full touch-none select-none overflow-hidden rounded-full border px-5 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight ${
                isHolding
                  ? "scale-[0.98] border-starlight bg-starlight/25 text-cream shadow-[0_0_24px_rgba(245,158,11,0.35)]"
                  : "cursor-pointer border-starlight/50 bg-crimson/25 text-cream shadow-[0_0_18px_rgba(220,38,38,0.28)] hover:bg-crimson/35"
              }`}
            >
              <span
                aria-hidden="true"
                style={{ width: `${Math.round(holdProgress * 100)}%` }}
                className="pointer-events-none absolute inset-y-0 left-0 bg-starlight/30 transition-[width] duration-75"
              />
              <span className="relative z-10">
                {isHolding
                  ? `Laying burdens down... ${Math.round(holdProgress * 100)}%`
                  : "Hold to lay your burdens at the Cross"}
              </span>
            </button>

            <button
              type="button"
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                completeHold();
              }}
              className="min-h-[48px] w-full cursor-pointer rounded-full border border-white/15 bg-midnight/60 px-4 py-2 text-xs font-medium text-cream/80 transition hover:border-starlight/45 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
            >
              Tap to lay burdens at the Cross
            </button>
          </>
        ) : (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.4, ease: "easeOut" }}
            className="flex w-full flex-col items-center gap-2.5"
          >
            <p className="text-xs font-medium text-starlight">
              He paid our penalty on the Cross — the Perfect Gift paid in full.
            </p>
            <button
              type="button"
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                handleContinue();
              }}
              className="min-h-[48px] w-full cursor-pointer rounded-full bg-starlight px-6 py-2.5 text-sm font-semibold text-midnight shadow-[0_0_24px_rgba(245,158,11,0.4)] transition hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
            >
              Continue →
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default Scene5PerfectGift;
