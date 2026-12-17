"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { StorySceneComponentProps } from "./types";

const GUIDE_STARS = [
  { cx: 36, cy: 42, r: 2.2, delay: 0.1 },
  { cx: 166, cy: 36, r: 2.5, delay: 0.6 },
  { cx: 58, cy: 70, r: 1.8, delay: 1.1 },
  { cx: 146, cy: 66, r: 2, delay: 0.4 },
] as const;

export function Scene4Reason({
  scene,
  reducedMotion,
  onContinue,
  onRequestNext,
}: StorySceneComponentProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);

  const [isRevealed, setIsRevealed] = useState(false);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleReveal = () => {
    setIsRevealed(true);
  };

  const handleContinue = () => {
    (onContinue ?? onRequestNext)?.();
  };

  return (
    <div className="relative flex min-h-0 w-full max-w-sm flex-col items-center text-center">
      {/* Interactive SVG Stage: Star of Bethlehem & Ridge morphing Manger Beam → Wooden Cross */}
      <motion.div
        data-interactive-stage="true"
        onTouchStart={(e) => {
          e.stopPropagation();
          if (!isRevealed && e.touches.length === 1) {
            swipeStartRef.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            };
          }
        }}
        onTouchEnd={(e) => {
          e.stopPropagation();
          const start = swipeStartRef.current;
          swipeStartRef.current = null;
          if (isRevealed) return;
          if (!start || e.changedTouches.length === 0) {
            handleReveal();
            return;
          }
          const dx = e.changedTouches[0].clientX - start.x;
          const dy = e.changedTouches[0].clientY - start.y;
          if (Math.hypot(dx, dy) >= 24 || Math.hypot(dx, dy) < 12) {
            handleReveal();
          }
        }}
        onPointerDown={(e) => {
          e.stopPropagation();
          if (!isRevealed && e.pointerType !== "touch") {
            swipeStartRef.current = { x: e.clientX, y: e.clientY };
          }
        }}
        onPointerUp={(e) => {
          e.stopPropagation();
          const start = swipeStartRef.current;
          swipeStartRef.current = null;
          if (!isRevealed && e.pointerType !== "touch" && start) {
            handleReveal();
          }
        }}
        onClick={(e) => {
          e.stopPropagation();
          if (!isRevealed) {
            handleReveal();
          }
        }}
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: "easeOut" }}
        className="pointer-events-auto relative mb-3 flex w-full max-w-[260px] touch-none flex-col items-center justify-center rounded-2xl"
      >
        <svg
          viewBox="0 0 200 132"
          className="h-28 w-full overflow-visible drop-shadow-[0_0_20px_rgba(245,158,11,0.28)] sm:h-32"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="scene4BeamGrad" x1="50%" y1="0%" x2="50%" y2="100%">
              <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="scene4StarAura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="scene4RidgeBack" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#131E3A" />
              <stop offset="100%" stopColor="#0B1120" />
            </linearGradient>
            <linearGradient id="scene4CrossWood" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#92400E" />
              <stop offset="55%" stopColor="#451A03" />
              <stop offset="100%" stopColor="#1C0D04" />
            </linearGradient>
          </defs>

          {/* Pulsing radial light beams descending from Star of Bethlehem */}
          <motion.g
            animate={
              shouldReduceMotion
                ? { opacity: isRevealed ? 0.45 : 0.78 }
                : isRevealed
                  ? { opacity: [0.4, 0.62, 0.4], scaleY: [0.98, 1.02, 0.98] }
                  : { opacity: [0.55, 0.92, 0.55], scaleY: [0.97, 1.03, 0.97] }
            }
            style={{ transformOrigin: "100px 26px" }}
            transition={
              shouldReduceMotion
                ? undefined
                : { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
            }
          >
            <polygon points="100,26 42,122 158,122" fill="url(#scene4BeamGrad)" />
            <polygon points="100,26 74,122 126,122" fill="url(#scene4BeamGrad)" />
          </motion.g>

          {/* Flanking twinkling guide stars */}
          {GUIDE_STARS.map((star, idx) => (
            <motion.circle
              key={idx}
              cx={star.cx}
              cy={star.cy}
              r={star.r}
              fill="#FEF3C7"
              initial={shouldReduceMotion ? { opacity: 0.75 } : { opacity: 0.3 }}
              animate={
                shouldReduceMotion
                  ? { opacity: 0.75 }
                  : { opacity: [0.25, 0.95, 0.25] }
              }
              transition={
                shouldReduceMotion
                  ? undefined
                  : {
                      duration: 2.8,
                      delay: star.delay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
              }
            />
          ))}

          {/* Star of Bethlehem apex */}
          <circle cx="100" cy="26" r="24" fill="url(#scene4StarAura)" />
          <path
            d="M100 4 L104 22 L122 26 L104 30 L100 54 L96 30 L78 26 L96 22 Z"
            fill="#FEF3C7"
          />
          <circle cx="100" cy="26" r="3.6" fill="#FFFFFF" />

          {/* Distant Bethlehem ridge silhouette */}
          <path
            d="M8 122 Q54 92 100 106 Q146 94 192 122 Z"
            fill="url(#scene4RidgeBack)"
            stroke="#F59E0B"
            strokeOpacity="0.28"
            strokeWidth="1"
          />

          {/* Manger beam & rooftop silhouette (morphs out as the Cross emerges) */}
          <motion.g
            animate={{
              opacity: isRevealed ? 0.16 : 1,
              scale: isRevealed ? 0.9 : 1,
            }}
            style={{ transformOrigin: "100px 111px" }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5, ease: "easeOut" }}
          >
            <path
              d="M91 116 L91 107 L100 101 L109 107 L109 116 Z"
              fill="#131E3A"
              stroke="#F59E0B"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            {/* Warm manger wooden beam */}
            <path
              d="M95 113 L105 113 M100 105 L100 115"
              stroke="#F59E0B"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="100" cy="111" r="1.8" fill="#F59E0B" />
          </motion.g>

          {/* Wooden Cross silhouette emerging from the manger beam on the ridge */}
          <motion.g
            initial={false}
            animate={{
              opacity: isRevealed ? 1 : 0,
              scaleY: isRevealed ? 1 : 0.25,
              y: isRevealed ? 0 : 12,
            }}
            style={{ transformOrigin: "100px 114px" }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Warm golden halo behind the Cross */}
            <circle cx="100" cy="70" r="22" fill="#F59E0B" fillOpacity="0.18" />
            {/* Vertical & horizontal wooden Cross beams */}
            <path
              d="M96.5 46 L103.5 46 L104.5 118 L95.5 118 Z"
              fill="url(#scene4CrossWood)"
              stroke="#F59E0B"
              strokeOpacity="0.65"
              strokeWidth="1.2"
            />
            <path
              d="M78 62 L122 62 L122 69 L78 69 Z"
              fill="url(#scene4CrossWood)"
              stroke="#F59E0B"
              strokeOpacity="0.65"
              strokeWidth="1.2"
            />
          </motion.g>

          {/* Foreground dark hills with subtle golden horizon rim */}
          <path
            d="M0 126 Q44 106 94 116 Q144 102 200 126 L200 132 L0 132 Z"
            fill="#0B1120"
            stroke="#F59E0B"
            strokeOpacity="0.45"
            strokeWidth="1"
          />
        </svg>
      </motion.div>

      <motion.h2
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.55,
          delay: shouldReduceMotion ? 0 : 0.1,
          ease: "easeOut",
        }}
        className="max-w-xs font-serif text-2xl font-semibold leading-tight text-cream sm:text-3xl"
      >
        {scene.title}
      </motion.h2>

      <motion.p
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.55,
          delay: shouldReduceMotion ? 0 : 0.2,
          ease: "easeOut",
        }}
        className="mt-2 max-w-xs font-sans text-xs leading-relaxed text-cream/85 sm:text-sm"
      >
        {scene.subtitle}
      </motion.p>

      {/* Interactive Beat 1 Reveal & Continue Controls */}
      <div
        data-interactive-stage="true"
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="pointer-events-auto mt-3.5 flex w-full max-w-xs flex-col items-center gap-2.5"
      >
        {!isRevealed ? (
          <button
            type="button"
            onTouchStart={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              handleReveal();
            }}
            className="min-h-[48px] w-full cursor-pointer rounded-full border border-starlight/50 bg-starlight/15 px-5 py-2.5 text-sm font-semibold text-starlight shadow-[0_0_20px_rgba(245,158,11,0.22)] transition hover:bg-starlight/25 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
          >
            Tap or swipe to see why He came →
          </button>
        ) : (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.4, ease: "easeOut" }}
            className="flex w-full flex-col items-center gap-2.5"
          >
            <div className="w-full rounded-2xl border border-starlight/30 bg-midnight/75 px-4 py-2.5 text-xs leading-relaxed text-cream/90 backdrop-blur-sm">
              Every sin separates us from a holy God and carries a penalty we
              cannot pay — so the Child in the manger came to bear our Cross.
            </div>
            <button
              type="button"
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                handleContinue();
              }}
              className="min-h-[48px] w-full cursor-pointer rounded-full bg-starlight px-6 py-2.5 text-sm font-semibold text-midnight shadow-[0_0_22px_rgba(245,158,11,0.35)] transition hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
            >
              Continue →
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default Scene4Reason;
