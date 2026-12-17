"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { StorySceneComponentProps } from "./types";

export function Scene7Receive({
  scene,
  reducedMotion,
  onContinue,
  onRequestNext,
}: StorySceneComponentProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);

  const [hasReceived, setHasReceived] = useState(false);

  const handleOpenHands = () => {
    setHasReceived(true);
  };

  const handleProceedToPrayer = () => {
    (onContinue ?? onRequestNext)?.();
  };

  return (
    <div className="relative flex min-h-0 w-full max-w-sm flex-col items-center text-center">
      {/* Blooming emerald-and-gold background radiance once received */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_50%_42%,rgba(16,185,129,0.28),rgba(245,158,11,0.12)_42%,transparent_72%)] transition-opacity duration-700 ${
          hasReceived ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Interactive SVG Stage: Open Hands & Glowing Heart with #10B981/salvation aura */}
      <motion.div
        data-interactive-stage="true"
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => {
          e.stopPropagation();
          if (!hasReceived) {
            handleOpenHands();
          }
        }}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          if (!hasReceived) {
            handleOpenHands();
          }
        }}
        className="pointer-events-auto relative z-10 mb-3 flex h-32 w-32 cursor-pointer items-center justify-center rounded-full touch-none"
      >
        {/* Breathing emerald-and-gold radial aura */}
        <motion.div
          animate={
            shouldReduceMotion
              ? { opacity: hasReceived ? 0.95 : 0.65, scale: hasReceived ? 1.25 : 1 }
              : hasReceived
                ? { scale: [1.18, 1.32, 1.18], opacity: [0.75, 1, 0.75] }
                : { scale: [1, 1.12, 1], opacity: [0.45, 0.8, 0.45] }
          }
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : { duration: hasReceived ? 3.2 : 4.0, repeat: Infinity, ease: "easeInOut" }
          }
          className="absolute h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.42),rgba(245,158,11,0.24),transparent_72%)] blur-xl"
        />

        <motion.svg
          viewBox="0 0 132 132"
          aria-hidden="true"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: hasReceived ? 1.04 : 1 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.6, ease: "easeOut" }}
          className="relative h-28 w-28 drop-shadow-[0_0_20px_rgba(16,185,129,0.4)] sm:h-32 sm:w-32"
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
          <motion.circle
            cx="66"
            cy="66"
            r="52"
            fill="none"
            stroke="#10B981"
            strokeWidth={hasReceived ? "2" : "1.2"}
            animate={{
              strokeOpacity: hasReceived ? 0.72 : 0.3,
              scale: hasReceived ? 1.06 : 1,
            }}
            style={{ transformOrigin: "66px 66px" }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.5, ease: "easeOut" }}
          />

          {/* Glowing heart settling gently into open hands upon receive */}
          <motion.g
            style={{ transformOrigin: "66px 50px" }}
            animate={
              shouldReduceMotion
                ? { scale: hasReceived ? 1.08 : 1, y: hasReceived ? 8 : 0 }
                : hasReceived
                  ? { scale: [1.06, 1.12, 1.06], y: 8 }
                  : { scale: [1, 1.07, 1], y: [0, -2.5, 0] }
            }
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : hasReceived
                  ? {
                      y: { duration: 0.5, ease: "easeOut" },
                      scale: { duration: 2.8, repeat: Infinity, ease: "easeInOut" },
                    }
                  : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
            }
          >
            <path
              d="M66 67 C66 67 44 53 44 39 C44 31 50 26 57 26 C61.5 26 64.5 28.5 66 31.5 C67.5 28.5 70.5 26 75 26 C82 26 88 31 88 39 C88 53 66 67 66 67 Z"
              fill="url(#scene7HeartGrad)"
            />
            <circle cx="58" cy="37" r="3" fill="#FFFFFF" fillOpacity="0.6" />
          </motion.g>

          {/* Left open cupped hand (opens outward slightly when received) */}
          <motion.path
            d="M22 72 C24 67 30 66 35 70 L53 84 C58 88 62 93 64 98 L40 98 C30 96 22 86 22 72 Z"
            fill="url(#scene7HandGrad)"
            fillOpacity={hasReceived ? 0.34 : 0.24}
            stroke="url(#scene7HandGrad)"
            strokeWidth="2.4"
            strokeLinejoin="round"
            animate={{ rotate: hasReceived ? -5 : 0, x: hasReceived ? -2 : 0 }}
            style={{ transformOrigin: "54px 96px" }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: "easeOut" }}
          />
          {/* Right open cupped hand */}
          <motion.path
            d="M110 72 C108 67 102 66 97 70 L79 84 C74 88 70 93 68 98 L92 98 C102 96 110 86 110 72 Z"
            fill="url(#scene7HandGrad)"
            fillOpacity={hasReceived ? 0.34 : 0.24}
            stroke="url(#scene7HandGrad)"
            strokeWidth="2.4"
            strokeLinejoin="round"
            animate={{ rotate: hasReceived ? 5 : 0, x: hasReceived ? 2 : 0 }}
            style={{ transformOrigin: "78px 96px" }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: "easeOut" }}
          />
          {/* Base cradling curve */}
          <path
            d="M38 102 Q66 112 94 102"
            fill="none"
            stroke="#10B981"
            strokeOpacity={hasReceived ? 0.95 : 0.7}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </motion.svg>
      </motion.div>

      <motion.h2
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.6,
          delay: shouldReduceMotion ? 0 : 0.12,
          ease: "easeOut",
        }}
        className="relative z-10 max-w-xs font-serif text-2xl font-semibold leading-tight text-cream sm:text-3xl"
      >
        {scene.title}
      </motion.h2>

      <motion.p
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.6,
          delay: shouldReduceMotion ? 0 : 0.22,
          ease: "easeOut",
        }}
        className="relative z-10 mt-2 max-w-xs font-sans text-xs leading-relaxed text-cream/85 sm:text-sm"
      >
        {scene.subtitle}
      </motion.p>

      {/* Interactive Beat 4 Receive Trigger & Scene 8 Transition */}
      <div
        data-interactive-stage="true"
        onTouchStart={(e) => e.stopPropagation()}
        onTouchEnd={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="pointer-events-auto relative z-10 mt-4 flex w-full max-w-xs flex-col items-center gap-2.5"
      >
        {!hasReceived ? (
          <button
            type="button"
            onTouchStart={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              handleOpenHands();
            }}
            className="min-h-[48px] w-full cursor-pointer rounded-full border border-salvation/55 bg-salvation/18 px-5 py-2.5 text-sm font-semibold text-cream shadow-[0_0_22px_rgba(16,185,129,0.28)] transition hover:bg-salvation/28 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-salvation"
          >
            Tap to Open Your Hands &amp; Receive
          </button>
        ) : (
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.4, ease: "easeOut" }}
            className="flex w-full flex-col items-center gap-2.5"
          >
            <p className="text-xs font-medium text-salvation">
              His gift of grace is ready for you — let&apos;s pray together.
            </p>
            <button
              type="button"
              onTouchStart={(e) => e.stopPropagation()}
              onTouchEnd={(e) => e.stopPropagation()}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                handleProceedToPrayer();
              }}
              className="min-h-[48px] w-full cursor-pointer rounded-full bg-salvation px-6 py-2.5 text-sm font-semibold text-midnight shadow-[0_0_24px_rgba(16,185,129,0.4)] transition hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-salvation"
            >
              Pray to Receive Him →
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default Scene7Receive;
