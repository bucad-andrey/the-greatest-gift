"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { StorySceneComponentProps } from "./types";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "★";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function Scene2SenderTribute({
  scene,
  gift,
  reducedMotion,
}: StorySceneComponentProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);

  const senderName = gift?.senderName?.trim() || "A Friend";
  const photoUrl = gift?.photoUrl?.trim() || "";
  const shortNote = gift?.shortNote?.trim() || "";

  const [failedPhotoUrl, setFailedPhotoUrl] = useState<string | null>(null);
  const showPhoto = Boolean(photoUrl) && failedPhotoUrl !== photoUrl;

  return (
    <div className="relative flex min-h-0 w-full max-w-sm flex-col items-center text-center">
      {/* Circular sender portrait with pulsing outer aura + rotating dashed golden halo */}
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.86 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.55, ease: "easeOut" }}
        className="relative mb-3 flex items-center justify-center"
      >
        {/* Pulsing warm golden aura */}
        <motion.div
          aria-hidden="true"
          animate={
            shouldReduceMotion
              ? { opacity: 0.65 }
              : { scale: [1, 1.12, 1], opacity: [0.45, 0.85, 0.45] }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
          }
          className="absolute h-32 w-32 rounded-full bg-starlight/20 blur-xl"
        />

        {/* Rotating dashed golden halo ring */}
        <motion.svg
          viewBox="0 0 128 128"
          aria-hidden="true"
          animate={shouldReduceMotion ? { rotate: 0 } : { rotate: 360 }}
          transition={
            shouldReduceMotion
              ? undefined
              : { duration: 22, repeat: Infinity, ease: "linear" }
          }
          className="pointer-events-none absolute h-32 w-32"
        >
          <circle
            cx="64"
            cy="64"
            r="60"
            fill="none"
            stroke="#F59E0B"
            strokeOpacity="0.65"
            strokeWidth="1.6"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />
          <circle
            cx="64"
            cy="4"
            r="2.5"
            fill="#FEF3C7"
          />
          <circle
            cx="64"
            cy="124"
            r="2"
            fill="#F59E0B"
          />
        </motion.svg>

        {/* Portrait frame */}
        <div className="relative flex h-28 w-28 items-center justify-center rounded-full border-2 border-starlight/80 bg-navy/90 p-1 shadow-[0_0_28px_rgba(245,158,11,0.32)]">
          {showPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={photoUrl}
              alt={senderName}
              onError={() => setFailedPhotoUrl(photoUrl)}
              className="h-full w-full rounded-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-starlight/30 via-crimson/35 to-navy font-serif text-3xl font-bold text-cream">
              {getInitials(senderName)}
            </div>
          )}
        </div>
      </motion.div>

      {/* Spring-animated gold sender badge */}
      <motion.span
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.88, y: 6 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={
          shouldReduceMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 240, damping: 20, delay: 0.1 }
        }
        className="mb-3 max-w-full break-words rounded-full border border-starlight/35 bg-starlight/15 px-4 py-1 font-sans text-xs font-semibold tracking-wide text-starlight"
      >
        From {senderName}
      </motion.span>

      {/* Heading & subtitle */}
      <motion.h2
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: shouldReduceMotion ? 0 : 0.18, ease: "easeOut" }}
        className="max-w-xs font-serif text-2xl font-semibold leading-tight text-cream sm:text-3xl"
      >
        {scene.title}
      </motion.h2>

      <motion.p
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.5, delay: shouldReduceMotion ? 0 : 0.26, ease: "easeOut" }}
        className="mt-2 max-w-xs font-sans text-sm leading-relaxed text-cream/85 sm:text-base"
      >
        {scene.subtitle}
      </motion.p>

      {/* Conditional illuminated frosted-glass note card */}
      {shortNote && (
        <motion.blockquote
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.55, delay: shouldReduceMotion ? 0 : 0.34, ease: "easeOut" }}
          className="mt-3 w-full max-w-xs break-words rounded-2xl border border-starlight/25 bg-midnight/65 px-4 py-3 font-serif text-sm italic leading-relaxed text-cream shadow-lg backdrop-blur-sm sm:text-base"
        >
          &ldquo;{shortNote}&rdquo;
        </motion.blockquote>
      )}
    </div>
  );
}

export default Scene2SenderTribute;
