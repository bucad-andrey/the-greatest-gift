"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { StorySceneComponentProps } from "./types";

export function Scene7Receive({
  scene,
  reducedMotion,
}: StorySceneComponentProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);

  return (
    <div className="relative flex min-h-0 w-full max-w-sm flex-col items-center text-center">
      {/* Custom SVG: Open Hands & Glowing Heart with breathing emerald-and-gold aura */}
      <div
        aria-hidden="true"
        className="relative mb-4 flex h-32 w-32 items-center justify-center"
      >
        {/* Breathing emerald-and-gold radial aura */}
        <motion.div
          animate={
            shouldReduceMotion
              ? { opacity: 0.65 }
              : { scale: [1, 1.12, 1], opacity: [0.45, 0.8, 0.45] }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 4.0, repeat: Infinity, ease: "easeInOut" }
          }
          className="absolute h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.34),rgba(245,158,11,0.22),transparent_72%)] blur-xl"
        />

        <motion.svg
          viewBox="0 0 132 132"
          aria-hidden="true"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.7, ease: "easeOut" }}
          className="relative h-28 w-28 drop-shadow-[0_0_18px_rgba(16,185,129,0.35)]"
        >
          <defs>
            <linearGradient id="scene7HeartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FEF3C7" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <linearGradient id="scene7HandGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.7" />
            </linearGradient>
          </defs>

          {/* Soft outer halo */}
          <circle
            cx="66"
            cy="66"
            r="52"
            fill="none"
            stroke="#10B981"
            strokeOpacity="0.3"
            strokeWidth="1.2"
          />

          {/* Glowing heart floating above open hands */}
          <motion.g
            style={{ transformOrigin: "66px 50px" }}
            animate={
              shouldReduceMotion
                ? { scale: 1, y: 0 }
                : { scale: [1, 1.07, 1], y: [0, -2.5, 0] }
            }
            transition={
              shouldReduceMotion
                ? undefined
                : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
            }
          >
            <path
              d="M66 67 C66 67 44 53 44 39 C44 31 50 26 57 26 C61.5 26 64.5 28.5 66 31.5 C67.5 28.5 70.5 26 75 26 C82 26 88 31 88 39 C88 53 66 67 66 67 Z"
              fill="url(#scene7HeartGrad)"
            />
            <circle cx="58" cy="37" r="3" fill="#FFFFFF" fillOpacity="0.55" />
          </motion.g>

          {/* Left open cupped hand */}
          <path
            d="M22 72 C24 67 30 66 35 70 L53 84 C58 88 62 93 64 98 L40 98 C30 96 22 86 22 72 Z"
            fill="url(#scene7HandGrad)"
            fillOpacity="0.24"
            stroke="url(#scene7HandGrad)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Right open cupped hand */}
          <path
            d="M110 72 C108 67 102 66 97 70 L79 84 C74 88 70 93 68 98 L92 98 C102 96 110 86 110 72 Z"
            fill="url(#scene7HandGrad)"
            fillOpacity="0.24"
            stroke="url(#scene7HandGrad)"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Base cradling curve */}
          <path
            d="M38 102 Q66 112 94 102"
            fill="none"
            stroke="#10B981"
            strokeOpacity="0.7"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </motion.svg>
      </div>

      <motion.h2
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.7, delay: shouldReduceMotion ? 0 : 0.14, ease: "easeOut" }}
        className="max-w-xs font-serif text-3xl font-semibold leading-tight text-cream"
      >
        {scene.title}
      </motion.h2>

      <motion.p
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.7, delay: shouldReduceMotion ? 0 : 0.28, ease: "easeOut" }}
        className="mt-3 max-w-xs font-sans text-sm leading-relaxed text-cream/85 sm:text-base"
      >
        {scene.subtitle}
      </motion.p>
    </div>
  );
}

export default Scene7Receive;
