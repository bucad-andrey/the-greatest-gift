"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { StorySceneComponentProps } from "./types";

const GUIDE_STARS = [
  { cx: 36, cy: 48, r: 2.2, delay: 0.1 },
  { cx: 166, cy: 42, r: 2.5, delay: 0.6 },
  { cx: 58, cy: 76, r: 1.8, delay: 1.1 },
  { cx: 146, cy: 72, r: 2, delay: 0.4 },
] as const;

export function Scene4Reason({
  scene,
  reducedMotion,
}: StorySceneComponentProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);

  return (
    <div className="relative flex min-h-0 w-full max-w-sm flex-col items-center text-center">
      {/* Custom SVG: Star of Bethlehem casting light beams over Bethlehem ridge silhouette */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.65, ease: "easeOut" }}
        className="relative mb-4 flex w-full max-w-[260px] items-center justify-center"
      >
        <svg
          viewBox="0 0 200 132"
          className="h-32 w-full overflow-visible drop-shadow-[0_0_20px_rgba(245,158,11,0.28)]"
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
          </defs>

          {/* Pulsing radial light beams descending from Star of Bethlehem */}
          <motion.g
            animate={
              shouldReduceMotion
                ? { opacity: 0.78 }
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
          {/* Foreground dark hills with subtle golden horizon rim */}
          <path
            d="M0 126 Q44 106 94 116 Q144 102 200 126 L200 132 L0 132 Z"
            fill="#0B1120"
            stroke="#F59E0B"
            strokeOpacity="0.4"
            strokeWidth="1"
          />
          {/* Humble Bethlehem rooftop/arch silhouette */}
          <path
            d="M91 116 L91 107 L100 101 L109 107 L109 116 Z"
            fill="#131E3A"
            stroke="#F59E0B"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <circle cx="100" cy="111" r="1.8" fill="#F59E0B" />
        </svg>
      </motion.div>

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
        transition={{ duration: shouldReduceMotion ? 0 : 0.55, delay: shouldReduceMotion ? 0 : 0.28, ease: "easeOut" }}
        className="mt-3 max-w-xs font-sans text-sm leading-relaxed text-cream/85 sm:text-base"
      >
        {scene.subtitle}
      </motion.p>
    </div>
  );
}

export default Scene4Reason;
