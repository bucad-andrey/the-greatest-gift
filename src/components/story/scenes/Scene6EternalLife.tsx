"use client";

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type { StorySceneComponentProps } from "./types";

const LIGHT_EMBERS = [
  { left: "16%", size: "h-2 w-2", duration: 4.2, delay: 0 },
  { left: "32%", size: "h-1.5 w-1.5", duration: 5.0, delay: 0.6 },
  { left: "50%", size: "h-2 w-2", duration: 4.6, delay: 1.1 },
  { left: "68%", size: "h-1.5 w-1.5", duration: 5.3, delay: 0.3 },
  { left: "84%", size: "h-2 w-2", duration: 4.4, delay: 0.9 },
] as const;

const ROLL_THRESHOLD = 0.7;

export function Scene6EternalLife({
  scene,
  reducedMotion,
  onContinue,
  onRequestNext,
}: StorySceneComponentProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(reducedMotion || prefersReducedMotion);

  const scriptureRef = scene.scriptureRef ?? "John 3:16 · Romans 6:23";

  const [rollProgress, setRollProgress] = useState(0);
  const [isTombOpen, setIsTombOpen] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragStartRef = useRef<{ x: number; width: number } | null>(null);

  const openTomb = () => {
    dragStartRef.current = null;
    setRollProgress(1);
    setIsTombOpen(true);
  };

  const updateDragProgress = (clientX: number) => {
    const start = dragStartRef.current;
    if (!start || isTombOpen) return;
    const usable = Math.max(110, start.width - 56);
    const next = Math.min(1, Math.max(0, (clientX - start.x) / usable));
    setRollProgress(next);
    if (next >= ROLL_THRESHOLD) {
      openTomb();
    }
  };

  const finishDrag = () => {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    if (!start || isTombOpen) return;
    if (rollProgress >= ROLL_THRESHOLD) {
      openTomb();
    } else {
      setRollProgress(0);
    }
  };

  const handleContinue = () => {
    (onContinue ?? onRequestNext)?.();
  };

  const effectiveRoll = isTombOpen ? 1 : rollProgress;
  const stoneShiftPx = Math.round(effectiveRoll * 58);

  return (
    <div className="relative flex min-h-0 w-full max-w-sm flex-col items-center text-center">
      {/* Resurrection sunrise flood glow when the tomb is open */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_50%_42%,rgba(245,158,11,0.34),rgba(254,243,199,0.1)_42%,transparent_72%)] transition-opacity duration-700 ${
          isTombOpen ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Rising ethereal golden light embers */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 -top-2 bottom-0 z-0 overflow-hidden transition-opacity duration-500 ${
          isTombOpen ? "opacity-100" : "opacity-35"
        }`}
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
                ? { opacity: isTombOpen ? 0.85 : 0.4, bottom: "35%" }
                : { opacity: [0, isTombOpen ? 0.95 : 0.5, 0], y: [0, -145] }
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
            className={`absolute rounded-full bg-starlight shadow-[0_0_10px_rgba(245,158,11,0.85)] ${ember.size}`}
          />
        ))}
      </div>

      {/* Custom SVG: Stone Tomb on Bethlehem hillside with rolling stone */}
      <motion.div
        aria-hidden="true"
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.55, ease: "easeOut" }}
        className="relative z-10 mb-2.5 flex w-full max-w-[248px] items-center justify-center"
      >
        <svg
          viewBox="0 0 220 124"
          className="h-26 w-full overflow-visible drop-shadow-[0_0_20px_rgba(245,158,11,0.3)] sm:h-28"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="scene6Sunrise" cx="50%" cy="60%" r="60%">
              <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.98" />
              <stop offset="45%" stopColor="#F59E0B" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="scene6HillGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1E293B" />
              <stop offset="100%" stopColor="#0B1120" />
            </linearGradient>
            <linearGradient id="scene6StoneGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="55%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
          </defs>

          {/* Resurrection sunrise aura behind tomb */}
          <circle
            cx="100"
            cy="72"
            r="58"
            fill="url(#scene6Sunrise)"
            opacity={isTombOpen ? 0.95 : 0.12 + effectiveRoll * 0.65}
          />

          {/* Bethlehem hillside & rock tomb mound */}
          <path
            d="M8 114 Q42 54 102 48 Q164 52 212 114 Z"
            fill="url(#scene6HillGrad)"
            stroke="#F59E0B"
            strokeOpacity={isTombOpen ? 0.6 : 0.28}
            strokeWidth="1.2"
          />

          {/* Stone Tomb arch framing the doorway */}
          <path
            d="M72 114 L72 78 C72 58 128 58 128 78 L128 114 Z"
            fill="#070B14"
            stroke="#64748B"
            strokeOpacity="0.65"
            strokeWidth="2"
          />

          {/* Warm golden light spilling out of the empty tomb */}
          <g opacity={isTombOpen ? 1 : 0.15 + effectiveRoll * 0.85}>
            <path
              d="M76 114 L76 80 C76 63 124 63 124 80 L124 114 Z"
              fill="url(#scene6Sunrise)"
            />
            <polygon
              points="100,66 56,118 144,118"
              fill="url(#scene6Sunrise)"
              opacity="0.7"
            />
          </g>

          {/* Rolling Stone moving right as user swipes */}
          <g
            style={{
              transform: `translateX(${stoneShiftPx}px) rotate(${Math.round(
                effectiveRoll * 110
              )}deg)`,
              transformOrigin: "100px 88px",
              transition:
                shouldReduceMotion || isTombOpen
                  ? "transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)"
                  : undefined,
            }}
          >
            <circle
              cx="100"
              cy="88"
              r="25"
              fill="url(#scene6StoneGrad)"
              stroke="#FEF3C7"
              strokeOpacity={isTombOpen ? 0.55 : 0.35}
              strokeWidth="1.6"
            />
            <path
              d="M86 80 Q100 72 114 82 M84 94 Q98 102 112 92"
              fill="none"
              stroke="#0F172A"
              strokeOpacity="0.45"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </g>

          {/* Foreground ground line */}
          <path
            d="M0 114 L220 114"
            stroke="#F59E0B"
            strokeOpacity="0.4"
            strokeWidth="1.2"
          />
        </svg>
      </motion.div>

      <motion.h2
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.5,
          delay: shouldReduceMotion ? 0 : 0.1,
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
          duration: shouldReduceMotion ? 0 : 0.5,
          delay: shouldReduceMotion ? 0 : 0.18,
          ease: "easeOut",
        }}
        className="relative z-10 mt-1.5 max-w-xs font-sans text-xs leading-relaxed text-cream/85 sm:text-sm"
      >
        {scene.subtitle}
      </motion.p>

      {!isTombOpen ? (
        <div
          data-interactive-stage="true"
          onTouchStart={(e) => e.stopPropagation()}
          onTouchEnd={(e) => e.stopPropagation()}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-auto relative z-10 mt-3 flex w-full max-w-xs flex-col items-center gap-2"
        >
          {/* Swipe Right to Roll the Stone Away horizontal drag track */}
          <div
            ref={trackRef}
            role="slider"
            aria-label="Swipe right to roll the stone away"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(effectiveRoll * 100)}
            tabIndex={0}
            data-interactive-stage="true"
            onTouchStart={(e) => {
              e.stopPropagation();
              if (e.touches.length !== 1) return;
              const width = trackRef.current?.getBoundingClientRect().width ?? 260;
              dragStartRef.current = { x: e.touches[0].clientX, width };
            }}
            onTouchMove={(e) => {
              e.stopPropagation();
              if (e.touches.length === 1) {
                updateDragProgress(e.touches[0].clientX);
              }
            }}
            onTouchEnd={(e) => {
              e.stopPropagation();
              finishDrag();
            }}
            onTouchCancel={(e) => {
              e.stopPropagation();
              finishDrag();
            }}
            onPointerDown={(e) => {
              e.stopPropagation();
              if (e.pointerType === "touch") return;
              const width = trackRef.current?.getBoundingClientRect().width ?? 260;
              dragStartRef.current = { x: e.clientX, width };
              try {
                e.currentTarget.setPointerCapture(e.pointerId);
              } catch {
                // Ignore if pointer capture is unavailable
              }
            }}
            onPointerMove={(e) => {
              e.stopPropagation();
              if (e.pointerType !== "touch") {
                updateDragProgress(e.clientX);
              }
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              if (e.pointerType !== "touch") {
                finishDrag();
              }
            }}
            onPointerCancel={() => finishDrag()}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                openTomb();
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex min-h-[48px] w-full touch-none select-none items-center overflow-hidden rounded-full border border-starlight/45 bg-midnight/75 p-1.5 shadow-[0_0_20px_rgba(245,158,11,0.18)] backdrop-blur-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
          >
            <div
              aria-hidden="true"
              style={{ width: `${Math.round(effectiveRoll * 100)}%` }}
              className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-starlight/25"
            />
            <div
              aria-hidden="true"
              style={{
                transform: `translateX(${Math.round(effectiveRoll * 176)}px)`,
              }}
              className="relative z-10 flex h-9 w-11 shrink-0 items-center justify-center rounded-full bg-starlight text-xs font-bold text-midnight shadow-md"
            >
              →
            </div>
            <span className="pointer-events-none flex-1 pr-3 text-center text-xs font-semibold text-cream/90">
              Swipe right to roll the stone away
            </span>
          </div>

          <button
            type="button"
            onTouchStart={(e) => e.stopPropagation()}
            onTouchEnd={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              openTomb();
            }}
            className="min-h-[48px] w-full cursor-pointer rounded-full border border-white/15 bg-midnight/60 px-4 py-2 text-xs font-medium text-cream/85 transition hover:border-starlight/45 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
          >
            Tap to roll the stone away →
          </button>
        </div>
      ) : (
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.45, ease: "easeOut" }}
          className="relative z-10 mt-2.5 flex w-full max-w-xs flex-col items-center gap-2.5"
        >
          {/* Illuminated frosted-glass Scripture card */}
          <div className="w-full rounded-2xl border border-starlight/45 bg-midnight/75 px-4 py-3 shadow-[0_0_28px_rgba(245,158,11,0.26)] backdrop-blur-sm">
            <p className="font-serif text-sm italic leading-relaxed text-cream sm:text-base">
              &ldquo;The gift of God is eternal life in Christ Jesus our Lord.&rdquo;
            </p>

            <div className="mt-2 flex justify-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-starlight/35 bg-starlight/15 px-3 py-0.5 font-sans text-xs font-medium tracking-wide text-starlight">
                {scriptureRef}
              </span>
            </div>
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
            className="min-h-[48px] w-full cursor-pointer rounded-full bg-starlight px-6 py-2.5 text-sm font-semibold text-midnight shadow-[0_0_24px_rgba(245,158,11,0.4)] transition hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
          >
            Continue →
          </button>
        </motion.div>
      )}
    </div>
  );
}

export default Scene6EternalLife;
