"use client";

import { motion, useReducedMotion } from "framer-motion";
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
  reducedMotion,
}: StorySceneComponentProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);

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

      {/* Centerpiece 8-point Starlight SVG emblem */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.84 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.65, ease: "easeOut" }}
        className="relative mb-4 flex items-center justify-center"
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
          className="absolute h-28 w-28 rounded-full bg-starlight/20 blur-2xl"
        />

        <svg
          viewBox="0 0 120 120"
          className="relative h-28 w-28 drop-shadow-[0_0_20px_rgba(245,158,11,0.45)]"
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
            {/* Diagonal 4-point rays */}
            <path
              d="M60 22 L66 54 L98 60 L66 66 L60 98 L54 66 L22 60 L54 54 Z"
              fill="#F59E0B"
              fillOpacity="0.45"
              transform="rotate(45 60 60)"
            />
            {/* Primary cardinal 4-point star */}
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
        transition={{ duration: shouldReduceMotion ? 0 : 0.55, delay: shouldReduceMotion ? 0 : 0.12, ease: "easeOut" }}
        className="max-w-xs font-serif text-3xl font-semibold leading-tight text-cream drop-shadow-[0_0_18px_rgba(245,158,11,0.28)] sm:text-4xl"
      >
        {scene.title}
      </motion.h2>

      {/* Staggered subtitle */}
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

export default Scene1Greeting;
