"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, RotateCcw, Share2, Sparkles } from "lucide-react";

const rays = Array.from({ length: 12 }, (_, index) => index * 30);

export function CelebrationScreen({
  reducedMotion,
  onReplay,
}: {
  reducedMotion: boolean;
  onReplay: () => void;
}) {
  const [sharedLink, setSharedLink] = useState("");
  const [feedback, setFeedback] = useState("");

  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus({ preventScroll: true });
  }, []);

  const publicGiftLink = () => new URL("/", window.location.origin).href;

  async function shareGift() {
    const url = publicGiftLink();
    const gift = {
      title: "The Greatest Gift",
      text: "A Christmas story about the greatest gift.",
      url,
    };
    setFeedback("");
    if (navigator.share) {
      try {
        await navigator.share(gift);
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError")
          return;
      }
    }
    await copyGiftLink();
  }

  async function copyGiftLink() {
    const url = publicGiftLink();
    setSharedLink("");
    try {
      await navigator.clipboard.writeText(url);
      setFeedback("Gift link copied.");
    } catch {
      setSharedLink(url);
      setFeedback("Select and copy the link to share it.");
    }
  }

  return (
    <section
      aria-labelledby="celebration-title"
      className="safe-top safe-bottom relative z-30 flex h-full w-full flex-col items-center overflow-y-auto px-6 text-center"
    >
      <div className="my-auto w-full max-w-sm space-y-4 py-4">
        <div
          className="relative mx-auto grid size-24 place-items-center"
          aria-hidden="true"
        >
          {rays.map((angle) => (
            <div
              key={angle}
              className="pointer-events-none absolute inset-0"
              style={{ rotate: angle + "deg" }}
            >
              <motion.span
                className="absolute left-1/2 top-0 h-3 w-px bg-starlight"
                initial={reducedMotion ? false : { opacity: 0, y: 27 }}
                animate={{ opacity: [0, 1, 0.75], y: 0 }}
                transition={{
                  duration: reducedMotion ? 0 : 0.65,
                  delay: reducedMotion ? 0 : angle / 1800,
                }}
              />
            </div>
          ))}
          <div className="starlight-glow grid size-14 place-items-center rounded-full border border-starlight/45 bg-starlight/15">
            <Sparkles className="size-7 text-starlight" />
          </div>
        </div>
        <h2
          id="celebration-title"
          ref={heading}
          tabIndex={-1}
          className="font-serif text-3xl text-cream"
        >
          Heaven rejoices with you
        </h2>
        <p className="text-sm leading-relaxed text-cream/85">
          Take your next step with Jesus. Read about God’s love, talk to Him in
          prayer, or share this moment with someone you trust.
        </p>
        <div className="space-y-1 rounded-2xl border border-starlight/25 bg-midnight/80 px-3">
          <a
            className="flex min-h-12 items-center gap-3 text-left text-sm text-cream hover:underline"
            href="https://www.bible.com/bible/116/JHN.3.NLT"
            target="_blank"
            rel="noreferrer"
          >
            <BookOpen
              size={18}
              aria-hidden="true"
              className="shrink-0 text-starlight"
            />
            John 3 · God’s love
          </a>
          <a
            className="flex min-h-12 items-center gap-3 border-t border-cream/15 text-left text-sm text-cream hover:underline"
            href="https://www.bible.com/bible/116/ROM.8.NLT"
            target="_blank"
            rel="noreferrer"
          >
            <BookOpen
              size={18}
              aria-hidden="true"
              className="shrink-0 text-starlight"
            />
            Romans 8 · Life with Christ
          </a>
        </div>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            void shareGift();
          }}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-starlight px-3 py-2 text-sm font-bold text-midnight hover:brightness-110"
        >
          <Share2 size={16} aria-hidden="true" className="shrink-0" />
          Send This Gift to Someone You Love
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            void copyGiftLink();
          }}
          className="min-h-12 rounded-full px-4 text-sm text-cream underline hover:bg-cream/10"
        >
          Copy Link
        </button>
        {sharedLink && (
          <input
            value={sharedLink}
            aria-label="Gift link"
            readOnly
            onFocus={(event) => event.currentTarget.select()}
            className="w-full rounded-md border border-cream/40 bg-midnight p-2 text-sm text-cream"
          />
        )}
        <p aria-live="polite" className="empty:hidden text-sm text-cream">
          {feedback}
        </p>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onReplay();
          }}
          className="mx-auto flex min-h-12 items-center justify-center gap-2 rounded-full px-4 text-sm text-cream hover:bg-cream/10"
        >
          <RotateCcw size={16} aria-hidden="true" /> Replay Story
        </button>
      </div>
    </section>
  );
}
