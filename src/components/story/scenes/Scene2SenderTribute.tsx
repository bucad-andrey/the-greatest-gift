"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useIsPresent, useReducedMotion } from "framer-motion";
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

  const effectiveIsLastLetter = isLastLetterScene ?? true;

  const senderName = gift?.senderName?.trim() || "A Friend";
  const photoUrl = gift?.photoUrl?.trim() || "";
  const shortNote = gift?.shortNote?.trim() || "";

  const [failedPhotoUrl, setFailedPhotoUrl] = useState<string | null>(null);
  const [isFlyingOut, setIsFlyingOut] = useState(false);
  const hasTransitionedRef = useRef(false);
  const completedCallbackRef = useRef(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

  const showPhoto = Boolean(photoUrl) && failedPhotoUrl !== photoUrl;

  const triggerFlyUp = () => {
    if (hasTransitionedRef.current || !isPresentRef.current || !isMountedRef.current) {
      return;
    }
    hasTransitionedRef.current = true;

    const advance = onContinue ?? onRequestNext;
    if (shouldReduceMotion) {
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
            triggerFlyUp();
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
            triggerFlyUp();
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
        className={`pointer-events-auto relative z-10 w-full max-w-[344px] ${
          effectiveIsLastLetter ? "touch-none" : ""
        }`}
      >
        {/* Opened Letter Card */}
        <div className="relative z-10 mx-2 flex flex-col items-center rounded-t-2xl rounded-b-xl border border-starlight/35 bg-gradient-to-b from-navy/95 via-midnight/95 to-navy/95 px-4 pt-3.5 pb-4 shadow-[0_14px_34px_rgba(0,0,0,0.45)] backdrop-blur-md">
          {/* Circular sender portrait with pulsing outer aura + rotating dashed golden halo */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.86 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.55, ease: "easeOut" }}
            className="relative mb-2 flex items-center justify-center"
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
              <circle cx="64" cy="4" r="2.5" fill="#FEF3C7" />
              <circle cx="64" cy="124" r="2" fill="#F59E0B" />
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
            className="mb-2 max-w-full break-words rounded-full border border-starlight/35 bg-starlight/15 px-3.5 py-0.5 font-sans text-xs font-semibold tracking-wide text-starlight"
          >
            From {senderName}
          </motion.span>

          {/* Heading & subtitle */}
          <motion.h2
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.5,
              delay: shouldReduceMotion ? 0 : 0.18,
              ease: "easeOut",
            }}
            className="max-w-xs font-serif text-xl font-semibold leading-tight text-cream sm:text-2xl"
          >
            {scene.title}
          </motion.h2>

          <motion.p
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.5,
              delay: shouldReduceMotion ? 0 : 0.24,
              ease: "easeOut",
            }}
            className="mt-1.5 max-w-xs font-sans text-xs leading-relaxed text-cream/85 sm:text-sm"
          >
            {scene.subtitle}
          </motion.p>

          {/* Conditional illuminated frosted-glass note card */}
          {shortNote && (
            <motion.blockquote
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.55,
                delay: shouldReduceMotion ? 0 : 0.3,
                ease: "easeOut",
              }}
              className="mt-2.5 w-full max-w-xs break-words rounded-xl border border-starlight/25 bg-midnight/65 px-3.5 py-2 font-serif text-xs italic leading-relaxed text-cream shadow-lg backdrop-blur-sm sm:text-sm"
            >
              &ldquo;{shortNote}&rdquo;
            </motion.blockquote>
          )}

          {/* Follow the Star Swipe-Up / Tap Action */}
          {effectiveIsLastLetter && (
            <div className="mt-3 w-full">
              <button
                type="button"
                disabled={isFlyingOut}
                onTouchStart={(e) => e.stopPropagation()}
                onTouchEnd={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  triggerFlyUp();
                }}
                className="min-h-[48px] w-full cursor-pointer rounded-full border border-starlight/50 bg-starlight/15 px-4 py-2 text-xs font-semibold text-starlight shadow-[0_0_18px_rgba(245,158,11,0.2)] transition hover:bg-starlight/25 active:scale-[0.98] disabled:cursor-default disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight sm:text-sm"
              >
                Swipe up or tap to Follow the Star ↑
              </button>
            </div>
          )}
        </div>

        {/* Unsealed Envelope Pocket Base */}
        <div
          aria-hidden="true"
          className="relative -mt-3 h-9 w-full overflow-hidden rounded-b-2xl border border-t-0 border-starlight/30 bg-gradient-to-b from-[#172547] to-[#0E172E] shadow-xl"
        >
          <svg
            viewBox="0 0 320 36"
            preserveAspectRatio="none"
            className="h-full w-full"
          >
            <path
              d="M0 0 L160 27 L320 0 L320 36 L0 36 Z"
              fill="#131E3A"
              stroke="#F59E0B"
              strokeOpacity="0.28"
              strokeWidth="1"
            />
            <circle cx="160" cy="21" r="4.5" fill="#DC2626" fillOpacity="0.8" />
          </svg>
        </div>
      </motion.div>
    </div>
  );
}

export default Scene2SenderTribute;
