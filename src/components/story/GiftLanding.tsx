"use client";

import { motion } from "framer-motion";
import { Gift, Sparkles } from "lucide-react";
import type { StoryGift } from "@/lib/storyConfig";

export interface GiftLandingProps {
  gift?: StoryGift | null;
  onOpen: () => void;
}

export function GiftLanding({ gift, onOpen }: GiftLandingProps) {
  const senderName =
    gift && typeof gift.senderName === "string" ? gift.senderName.trim() : "";
  const hasSender = senderName.length > 0;

  return (
    <section
      aria-label="Christmas Gift Landing"
      className="relative z-20 flex h-full w-full flex-col items-center justify-between px-6 py-8 text-center safe-top safe-bottom"
    >
      {/* Top Starlight Eyebrow */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="mt-4 inline-flex items-center gap-2 rounded-full border border-starlight/30 bg-navy/70 px-4 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-starlight backdrop-blur-sm"
      >
        <Sparkles className="h-3.5 w-3.5 text-starlight" aria-hidden="true" />
        <span>The Greatest Gift</span>
      </motion.div>

      {/* Center Emblem & Invitation */}
      <div className="flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.72, opacity: 0, rotate: -6 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{
            type: "spring",
            stiffness: 180,
            damping: 16,
            mass: 0.9,
          }}
          className="relative mb-8 flex items-center justify-center"
        >
          {/* Ambient Starlight & Crimson Halo */}
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.08, 1], opacity: [0.55, 0.85, 0.55] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
            className="absolute h-40 w-40 rounded-full bg-starlight/20 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="absolute h-32 w-32 rounded-full border border-starlight/25"
          />

          <motion.div
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
            className="relative flex h-28 w-28 items-center justify-center rounded-3xl border border-starlight/45 bg-gradient-to-br from-crimson/90 via-crimson/75 to-navy shadow-2xl starlight-glow"
          >
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-1/2 h-3 -translate-y-1/2 bg-starlight/25"
            />
            <div
              aria-hidden="true"
              className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-starlight/25"
            />
            <Gift
              className="relative z-10 h-12 w-12 text-cream drop-shadow-[0_2px_10px_rgba(245,158,11,0.55)]"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
          className="max-w-xs space-y-3"
        >
          {hasSender ? (
            <h1 className="font-serif text-3xl font-semibold leading-snug tracking-tight text-cream sm:text-[2rem]">
              A special Christmas gift from{" "}
              <strong className="font-bold text-starlight">{senderName}</strong>
            </h1>
          ) : (
            <h1 className="font-serif text-3xl font-semibold leading-snug tracking-tight text-cream sm:text-[2rem]">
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
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.28, ease: "easeOut" }}
        className="w-full max-w-xs space-y-3 pb-2"
      >
        <motion.button
          type="button"
          onClick={onOpen}
          whileTap={{ scale: 0.97 }}
          animate={{
            boxShadow: [
              "0 0 0 0 rgba(245, 158, 11, 0.45)",
              "0 0 0 12px rgba(245, 158, 11, 0)",
              "0 0 0 0 rgba(245, 158, 11, 0)",
            ],
          }}
          transition={{
            boxShadow: { duration: 2.4, repeat: Infinity, ease: "easeOut" },
          }}
          className="min-h-[52px] w-full cursor-pointer rounded-full bg-gradient-to-r from-starlight via-amber-400 to-starlight px-6 py-3.5 text-base font-semibold text-midnight shadow-lg transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
        >
          Tap to Open Your Gift
        </motion.button>
        <p className="text-xs text-cream/60">
          Tap to begin · Sound starts after you open
        </p>
      </motion.div>
    </section>
  );
}

export default GiftLanding;
