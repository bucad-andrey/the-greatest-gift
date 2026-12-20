"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { StoryGift } from "@/lib/storyConfig";

export interface GiftLandingProps {
  gift?: StoryGift | null;
  onOpen: () => void;
}

export function GiftLanding({ gift, onOpen }: GiftLandingProps) {
  const prefersReducedMotion = useReducedMotion();
  const shouldReduceMotion = Boolean(prefersReducedMotion);

  const senderName =
    gift && typeof gift.senderName === "string" ? gift.senderName.trim() : "";
  const hasSender = senderName.length > 0;

  return (
    <section
      aria-label="Christmas Gift Landing"
      className="relative z-20 flex h-full w-full flex-col items-center justify-between px-6 py-6 text-center safe-top safe-bottom sm:py-8"
    >
      {/* Top Starlight Eyebrow */}
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: shouldReduceMotion ? 0 : 0.7, ease: "easeOut" }}
        className="mt-2 inline-flex items-center gap-2 rounded-full border border-starlight/30 bg-navy/70 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-starlight backdrop-blur-sm sm:mt-4"
      >
        <Sparkles className="h-3.5 w-3.5 text-starlight" aria-hidden="true" />
        <span>The Greatest Gift</span>
      </motion.div>

      {/* Center Wax-Sealed Christmas Envelope & Invitation */}
      <div className="flex flex-col items-center">
        <motion.div
          initial={
            shouldReduceMotion
              ? { opacity: 1, scale: 1, rotate: 0 }
              : { scale: 0.78, opacity: 0, rotate: -3 }
          }
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={
            shouldReduceMotion
              ? { duration: 0 }
              : {
                  type: "spring",
                  stiffness: 175,
                  damping: 17,
                  mass: 0.9,
                }
          }
          className="relative mb-5 flex items-center justify-center sm:mb-7"
        >
          {/* Ambient Starlight Halo */}
          <motion.div
            aria-hidden="true"
            animate={
              shouldReduceMotion
                ? { opacity: 0.6 }
                : { scale: [1, 1.08, 1], opacity: [0.48, 0.82, 0.48] }
            }
            transition={
              shouldReduceMotion
                ? undefined
                : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
            }
            className="absolute h-44 w-56 rounded-full bg-starlight/20 blur-2xl"
          />

          {/* Floating Wax-Sealed Envelope */}
          <motion.div
            animate={shouldReduceMotion ? { y: 0 } : { y: [0, -5, 0] }}
            transition={
              shouldReduceMotion
                ? undefined
                : { duration: 3.4, repeat: Infinity, ease: "easeInOut" }
            }
            onClick={onOpen}
            role="button"
            tabIndex={0}
            aria-label="Open wax-sealed Christmas envelope"
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpen();
              }
            }}
            className="group relative w-60 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-starlight sm:w-64"
          >
            <svg
              viewBox="0 0 260 176"
              className="w-full drop-shadow-[0_18px_36px_rgba(0,0,0,0.55)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="envelopePaper" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#1B2A4D" />
                  <stop offset="55%" stopColor="#131E3A" />
                  <stop offset="100%" stopColor="#0E172E" />
                </linearGradient>
                <linearGradient id="envelopeFlap" x1="50%" y1="0%" x2="50%" y2="100%">
                  <stop offset="0%" stopColor="#24355E" />
                  <stop offset="100%" stopColor="#162342" />
                </linearGradient>
                <linearGradient id="envelopeGoldTrim" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.85" />
                  <stop offset="50%" stopColor="#F59E0B" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#B45309" stopOpacity="0.7" />
                </linearGradient>
                <radialGradient id="waxSealFill" cx="38%" cy="34%" r="65%">
                  <stop offset="0%" stopColor="#EF4444" />
                  <stop offset="55%" stopColor="#DC2626" />
                  <stop offset="100%" stopColor="#7F1D1D" />
                </radialGradient>
                <pattern
                  id="envelopePaperGrain"
                  width="12"
                  height="12"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M0 12 L12 0 M-3 3 L3 -3 M9 15 L15 9"
                    stroke="#FEF3C7"
                    strokeOpacity="0.035"
                    strokeWidth="0.7"
                  />
                </pattern>
                <clipPath id="envelopeBodyClip">
                  <rect x="8" y="12" width="244" height="152" rx="14" />
                </clipPath>
              </defs>

              {/* Outer Envelope Body */}
              <rect
                x="8"
                y="12"
                width="244"
                height="152"
                rx="14"
                fill="url(#envelopePaper)"
                stroke="url(#envelopeGoldTrim)"
                strokeWidth="1.6"
              />
              {/* Subtle Paper Texture Overlay */}
              <rect
                x="8"
                y="12"
                width="244"
                height="152"
                rx="14"
                fill="url(#envelopePaperGrain)"
              />
              {/* Inner Gold Letterpress Frame */}
              <rect
                x="15"
                y="19"
                width="230"
                height="138"
                rx="9"
                fill="none"
                stroke="#F59E0B"
                strokeOpacity="0.22"
                strokeWidth="0.9"
                strokeDasharray="4 3"
              />

              {/* Envelope Fold Geometry */}
              <g clipPath="url(#envelopeBodyClip)">
                {/* Left & Right Side Flaps */}
                <path
                  d="M8 14 L124 94 L8 164 Z"
                  fill="#101A34"
                  fillOpacity="0.72"
                  stroke="#F59E0B"
                  strokeOpacity="0.18"
                  strokeWidth="0.9"
                />
                <path
                  d="M252 14 L136 94 L252 164 Z"
                  fill="#0F1830"
                  fillOpacity="0.72"
                  stroke="#F59E0B"
                  strokeOpacity="0.18"
                  strokeWidth="0.9"
                />
                {/* Bottom Fold */}
                <path
                  d="M8 164 L130 82 L252 164 Z"
                  fill="#172547"
                  fillOpacity="0.9"
                  stroke="#F59E0B"
                  strokeOpacity="0.3"
                  strokeWidth="1"
                />

                {/* Top Triangular Flap (subtle breathing lift) */}
                <motion.g
                  style={{ transformOrigin: "130px 14px" }}
                  animate={
                    shouldReduceMotion
                      ? { scaleY: 1 }
                      : { scaleY: [1, 0.96, 1] }
                  }
                  transition={
                    shouldReduceMotion
                      ? undefined
                      : { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
                  }
                >
                  <path
                    d="M8 12 L130 104 L252 12 Z"
                    fill="url(#envelopeFlap)"
                    stroke="url(#envelopeGoldTrim)"
                    strokeWidth="1.25"
                  />
                  {/* Subtle Gold Flap Inner Accent */}
                  <path
                    d="M24 18 L130 96 L236 18"
                    fill="none"
                    stroke="#FEF3C7"
                    strokeOpacity="0.2"
                    strokeWidth="0.85"
                  />
                  {/* Top Flap Greeting */}
                  <text
                    x="130"
                    y="45"
                    textAnchor="middle"
                    fill="#FEF3C7"
                    fontFamily="Georgia, serif"
                    fontSize="13"
                    fontWeight="600"
                    letterSpacing="0.06em"
                  >
                    Merry Christmas
                  </text>
                </motion.g>

                {/* Bottom Flap Sender Name */}
                {hasSender && (
                  <text
                    x="130"
                    y="148"
                    textAnchor="middle"
                    fill="#FDE68A"
                    fontFamily="Georgia, serif"
                    fontSize="12.5"
                    fontWeight="500"
                    letterSpacing="0.04em"
                  >
                    From {senderName}
                  </text>
                )}

                {/* Animated Golden Shimmer Sweep */}
                {!shouldReduceMotion && (
                  <motion.rect
                    x="-90"
                    y="12"
                    width="70"
                    height="152"
                    fill="#FEF3C7"
                    fillOpacity="0.06"
                    transform="skewX(-22)"
                    animate={{ x: [-90, 320] }}
                    transition={{
                      duration: 3.6,
                      repeat: Infinity,
                      repeatDelay: 2.2,
                      ease: "easeInOut",
                    }}
                  />
                )}
              </g>

              {/* Crimson Wax Seal with Golden Starlight Emblem */}
              <motion.g
                style={{ transformOrigin: "130px 98px" }}
                animate={
                  shouldReduceMotion
                    ? { scale: 1 }
                    : { scale: [1, 1.05, 1] }
                }
                transition={
                  shouldReduceMotion
                    ? undefined
                    : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
                }
              >
                {/* Soft Seal Shadow */}
                <circle cx="130" cy="100" r="26" fill="#050811" fillOpacity="0.45" />
                {/* Organic Scalloped Wax Rim */}
                <path
                  d="M130 71 C138 71, 144 74, 150 78 C155 83, 158 90, 157 98 C158 106, 154 113, 148 118 C142 123, 136 125, 130 124 C123 125, 116 122, 111 118 C105 113, 102 106, 103 98 C102 90, 105 83, 111 78 C117 74, 123 71, 130 71 Z"
                  fill="url(#waxSealFill)"
                  stroke="#FEF3C7"
                  strokeOpacity="0.35"
                  strokeWidth="1"
                />
                {/* Stamped Inner Ring */}
                <circle
                  cx="130"
                  cy="98"
                  r="19"
                  fill="none"
                  stroke="#F59E0B"
                  strokeOpacity="0.7"
                  strokeWidth="1.2"
                />
                {/* Embossed 8-point Starlight Emblem */}
                <path
                  d="M130 85 L132.8 94.2 L142 98 L132.8 101.8 L130 111 L127.2 101.8 L118 98 L127.2 94.2 Z"
                  fill="#FEF3C7"
                />
                <path
                  d="M130 89 L131.8 95.8 L138.6 98 L131.8 100.2 L130 107 L128.2 100.2 L121.4 98 L128.2 95.8 Z"
                  fill="#F59E0B"
                  fillOpacity="0.75"
                  transform="rotate(45 130 98)"
                />
                <circle cx="130" cy="98" r="2.2" fill="#FEF3C7" />
              </motion.g>
            </svg>
          </motion.div>
        </motion.div>

        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: shouldReduceMotion ? 0 : 0.7,
            delay: shouldReduceMotion ? 0 : 0.14,
            ease: "easeOut",
          }}
          className="max-w-xs space-y-2.5 sm:space-y-3"
        >
          {hasSender ? (
            <h1 className="font-serif text-2xl font-semibold leading-snug tracking-tight text-cream sm:text-[2rem]">
              A special Christmas gift from{" "}
              <strong className="font-bold text-starlight">{senderName}</strong>
            </h1>
          ) : (
            <h1 className="font-serif text-2xl font-semibold leading-snug tracking-tight text-cream sm:text-[2rem]">
              A Special Christmas Gift For You
            </h1>
          )}

          <p className="text-sm leading-relaxed text-cream/80 sm:text-base">
            Take a quiet moment to unwrap a timeless story of hope, light, and
            love.
          </p>
        </motion.div>
      </div>

      {/* Bottom Primary CTA */}
      <motion.div
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: shouldReduceMotion ? 0 : 0.7,
          delay: shouldReduceMotion ? 0 : 0.26,
          ease: "easeOut",
        }}
        className="w-full max-w-xs space-y-2.5 pb-1 sm:space-y-3 sm:pb-2"
      >
        <motion.button
          type="button"
          onClick={onOpen}
          whileTap={shouldReduceMotion ? undefined : { scale: 0.97 }}
          animate={
            shouldReduceMotion
              ? undefined
              : {
                  boxShadow: [
                    "0 0 0 0 rgba(245, 158, 11, 0.45)",
                    "0 0 0 12px rgba(245, 158, 11, 0)",
                    "0 0 0 0 rgba(245, 158, 11, 0)",
                  ],
                }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  boxShadow: { duration: 2.4, repeat: Infinity, ease: "easeOut" },
                }
          }
          className="min-h-[52px] w-full cursor-pointer rounded-full bg-gradient-to-r from-starlight via-amber-400 to-starlight px-6 py-3.5 text-base font-semibold text-midnight shadow-lg transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
        >
          Tap to Open Your Gift
        </motion.button>
        <p className="text-xs text-cream/60">
          Tap to break the seal · Sound starts after you open
        </p>
      </motion.div>
    </section>
  );
}

export default GiftLanding;
