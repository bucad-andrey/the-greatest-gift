"use client";

import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { PRAYER_LINES } from "@/lib/storyConfig";

interface Scene8PrayerProps {
  title: string;
  subtitle: string;
  prayerResetTick: number;
  prayerAudioFinished: boolean;
  activeCaptionIndex: number;
  shouldReduceMotion: boolean;
}

export function Scene8Prayer({
  title,
  subtitle,
  prayerResetTick,
  prayerAudioFinished,
  activeCaptionIndex,
  shouldReduceMotion,
}: Scene8PrayerProps) {
  return (
    <div
      className="prayer-reading pointer-events-auto flex min-h-0 w-full max-w-sm flex-col items-center overflow-y-auto overscroll-contain text-center"
      tabIndex={0}
      role="region"
      aria-label="Prayer text"
    >
      <div
        className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border border-salvation/40 bg-salvation/15 shadow-[0_0_24px_rgba(16,185,129,0.22)]"
        aria-hidden="true"
      >
        <Sparkles className="h-7 w-7 text-salvation" />
      </div>
      <h2 className="max-w-xs font-serif text-3xl font-semibold leading-tight text-cream">
        {title}
      </h2>
      <p className="mt-2 max-w-xs text-sm leading-relaxed text-cream/85 sm:text-base">
        {subtitle}
      </p>
      <div
        key={prayerResetTick}
        className="mt-3.5 w-full max-w-sm space-y-2 rounded-2xl border border-salvation/30 bg-midnight/70 p-3.5 text-left backdrop-blur-sm"
      >
        {PRAYER_LINES.map((line, idx) => {
          const isActive = !prayerAudioFinished && idx === activeCaptionIndex;
          const isSpoken =
            prayerAudioFinished ||
            (activeCaptionIndex >= 0 && idx < activeCaptionIndex);

          return (
            <motion.p
              key={line}
              data-active={isActive ? "true" : "false"}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={
                shouldReduceMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.45,
                      delay: idx * 0.14,
                      ease: "easeOut",
                    }
              }
              className={`rounded-lg px-2.5 py-1.5 font-serif text-sm leading-relaxed transition-colors duration-300 ${
                isActive
                  ? "bg-salvation/20 font-semibold text-cream ring-1 ring-salvation/50 shadow-[0_0_16px_rgba(16,185,129,0.2)]"
                  : isSpoken
                    ? "text-cream/95"
                    : "text-cream/70"
              }`}
            >
              {line}
            </motion.p>
          );
        })}
      </div>
    </div>
  );
}

export function PrayerActions({
  onAmen,
  onReadAgain,
}: {
  onAmen: () => void;
  onReadAgain: () => void;
}) {
  return (
    <div className="pointer-events-auto relative z-30 mx-auto flex w-full max-w-xs shrink-0 flex-col gap-2.5 pt-3">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAmen();
        }}
        className="min-h-[50px] w-full cursor-pointer rounded-full bg-salvation px-6 py-3 text-base font-semibold text-midnight shadow-[0_0_24px_rgba(16,185,129,0.4)] transition hover:brightness-105 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-salvation"
      >
        Amen, I Prayed This
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onReadAgain();
        }}
        className="min-h-[48px] w-full cursor-pointer rounded-full border border-white/15 bg-midnight/50 px-4 py-2 text-xs font-medium text-cream/80 transition hover:border-starlight/40 hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
      >
        Read again
      </button>
    </div>
  );
}
