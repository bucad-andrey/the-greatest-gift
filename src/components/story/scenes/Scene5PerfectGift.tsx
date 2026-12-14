"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { StorySceneComponentProps } from "./types";

const RAY_ANGLES = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330] as const;

const FLOATING_SPARKLES = [
  { x: 24, y: 24, delay: 0, size: 4.5 },
  { x: 118, y: 22, delay: 0.45, size: 4 },
  { x: 18, y: 88, delay: 0.8, size: 3.5 },
  { x: 122, y: 92, delay: 1.2, size: 4.5 },
] as const;

export function Scene5PerfectGift({
  scene,
  reducedMotion,
}: StorySceneComponentProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);

  return (
    <div className="relative flex min-h-0 w-full max-w-sm flex-col items-center text-center">
      {/* Radiant Gift centerpiece with rotating golden light rays */}
      <div
        aria-hidden="true"
        className="relative mb-4 flex h-32 w-32 items-center justify-center"
      >
        {/* Rotating golden light rays behind the gift */}
        <motion.svg
          viewBox="0 0 140 140"
          aria-hidden="true"
          animate={shouldReduceMotion ? { rotate: 0 } : { rotate: 360 }}
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 28, repeat: Infinity, ease: "linear" }
          }
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="scene5RayGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </linearGradient>
          </defs>
          {RAY_ANGLES.map((angle) => (
            <polygon
              key={angle}
              points="70,70 64,6 76,6"
              fill="url(#scene5RayGrad)"
              transform={`rotate(${angle} 70 70)`}
            />
          ))}
        </motion.svg>

        {/* Warm ambient radial glow */}
        <div
          aria-hidden="true"
          className="absolute h-24 w-24 rounded-full bg-starlight/25 blur-xl"
        />

        {/* Custom SVG Radiant Gift: Crimson box + Starlight Gold ribbon & bow */}
        <motion.svg
          viewBox="0 0 140 140"
          aria-hidden="true"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.78, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 210, damping: 18 }
          }
          className="relative h-32 w-32 drop-shadow-[0_6px_20px_rgba(220,38,38,0.42)]"
        >
          <defs>
            <linearGradient id="scene5BoxCrimson" x1="0%" y1="0%" x2="100%" y2="100%">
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

          {/* Gift box base */}
          <rect
            x="34"
            y="58"
            width="72"
            height="54"
            rx="8"
            fill="url(#scene5BoxCrimson)"
            stroke="#F59E0B"
            strokeOpacity="0.45"
            strokeWidth="1.5"
          />

          {/* Vertical ribbon on base */}
          <rect x="64" y="58" width="12" height="54" fill="url(#scene5RibbonGold)" />
          {/* Horizontal ribbon on base */}
          <rect x="34" y="80" width="72" height="10" fill="url(#scene5RibbonGold)" />

          {/* Box lid */}
          <rect
            x="30"
            y="45"
            width="80"
            height="16"
            rx="5"
            fill="url(#scene5BoxCrimson)"
            stroke="#FEF3C7"
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />
          {/* Vertical ribbon on lid */}
          <rect x="64" y="45" width="12" height="16" fill="url(#scene5RibbonGold)" />

          {/* Sculptural golden bow */}
          <path
            d="M70 45 C56 32, 42 35, 48 45 C52 50, 62 47, 70 45 Z"
            fill="url(#scene5RibbonGold)"
          />
          <path
            d="M70 45 C84 32, 98 35, 92 45 C88 50, 78 47, 70 45 Z"
            fill="url(#scene5RibbonGold)"
          />
          <circle cx="70" cy="44" r="5.5" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.5" />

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
        transition={{ duration: shouldReduceMotion ? 0 : 0.55, delay: shouldReduceMotion ? 0 : 0.14, ease: "easeOut" }}
        className="max-w-xs font-serif text-3xl font-semibold leading-tight text-cream"
      >
        {scene.title}
      </motion.h2>

      <motion.p
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.55, delay: shouldReduceMotion ? 0 : 0.26, ease: "easeOut" }}
        className="mt-3 max-w-xs font-sans text-sm leading-relaxed text-cream/85 sm:text-base"
      >
        {scene.subtitle}
      </motion.p>
    </div>
  );
}

export default Scene5PerfectGift;
