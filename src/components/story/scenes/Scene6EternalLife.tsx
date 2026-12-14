"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { StorySceneComponentProps } from "./types";

const LIGHT_EMBERS = [
  { left: "16%", size: "h-2 w-2", duration: 4.2, delay: 0 },
  { left: "32%", size: "h-1.5 w-1.5", duration: 5.0, delay: 0.6 },
  { left: "50%", size: "h-2 w-2", duration: 4.6, delay: 1.1 },
  { left: "68%", size: "h-1.5 w-1.5", duration: 5.3, delay: 0.3 },
  { left: "84%", size: "h-2 w-2", duration: 4.4, delay: 0.9 },
] as const;

export function Scene6EternalLife({
  scene,
  reducedMotion,
}: StorySceneComponentProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);

  const scriptureRef = scene.scriptureRef ?? "John 3:16 · Romans 6:23";

  return (
    <div className="relative flex min-h-0 w-full max-w-sm flex-col items-center text-center">
      {/* Rising ethereal golden light embers */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-2 bottom-0 overflow-hidden"
      >
        {LIGHT_EMBERS.map((ember, idx) => (
          <motion.span
            key={idx}
            style={{ left: ember.left }}
            initial={
              shouldReduceMotion
                ? { opacity: 0.45, bottom: "35%" }
                : { opacity: 0, y: 12, bottom: "6%" }
            }
            animate={
              shouldReduceMotion
                ? { opacity: 0.45, bottom: "35%" }
                : { opacity: [0, 0.85, 0], y: [0, -140] }
            }
            transition={
              shouldReduceMotion
                ? undefined
                : {
                    duration: ember.duration,
                    delay: ember.delay,
                    repeat: Infinity,
                    ease: "easeOut",
                  }
            }
            className={`absolute rounded-full bg-starlight shadow-[0_0_10px_rgba(245,158,11,0.75)] ${ember.size}`}
          />
        ))}
      </div>

      {/* Custom SVG ethereal eternal-life radiance emblem */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.88 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.55, ease: "easeOut" }}
        className="relative mb-3 flex items-center justify-center"
      >
        <svg
          viewBox="0 0 112 112"
          className="h-24 w-24 drop-shadow-[0_0_18px_rgba(245,158,11,0.4)]"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="scene6Aura" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.9" />
              <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="56" cy="56" r="46" fill="url(#scene6Aura)" />

          {/* Concentric eternal rings */}
          <motion.circle
            cx="56"
            cy="56"
            r="34"
            fill="none"
            stroke="#F59E0B"
            strokeOpacity="0.45"
            strokeWidth="1.4"
            animate={
              shouldReduceMotion
                ? { scale: 1 }
                : { scale: [1, 1.06, 1], opacity: [0.45, 0.8, 0.45] }
            }
            style={{ transformOrigin: "56px 56px" }}
            transition={
              shouldReduceMotion
                ? undefined
                : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
            }
          />
          <circle
            cx="56"
            cy="56"
            r="24"
            fill="none"
            stroke="#FEF3C7"
            strokeOpacity="0.55"
            strokeWidth="1.2"
          />

          {/* Cross & radiant starlight */}
          <path
            d="M56 26 L56 86 M34 48 L78 48"
            stroke="#FEF3C7"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <circle cx="56" cy="48" r="5" fill="#F59E0B" />
        </svg>
      </motion.div>

      <motion.h2
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: shouldReduceMotion ? 0 : 0.12, ease: "easeOut" }}
        className="max-w-xs font-serif text-2xl font-semibold leading-tight text-cream sm:text-3xl"
      >
        {scene.title}
      </motion.h2>

      <motion.p
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: shouldReduceMotion ? 0 : 0.2, ease: "easeOut" }}
        className="mt-2 max-w-xs font-sans text-sm leading-relaxed text-cream/85 sm:text-base"
      >
        {scene.subtitle}
      </motion.p>

      {/* Illuminated frosted-glass Scripture card */}
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.55, delay: shouldReduceMotion ? 0 : 0.3, ease: "easeOut" }}
        className="mt-3 w-full max-w-xs rounded-2xl border border-starlight/30 bg-midnight/70 px-5 py-4 shadow-[0_0_28px_rgba(245,158,11,0.16)] backdrop-blur-sm"
      >
        <p className="font-serif text-base italic leading-relaxed text-cream sm:text-lg">
          &ldquo;The gift of God is eternal life in Christ Jesus our Lord.&rdquo;
        </p>

        <div className="mt-3 flex justify-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-starlight/30 bg-starlight/10 px-3.5 py-1 font-sans text-xs font-medium tracking-wide text-starlight">
            {scriptureRef}
          </span>
        </div>
      </motion.div>
    </div>
  );
}

export default Scene6EternalLife;
