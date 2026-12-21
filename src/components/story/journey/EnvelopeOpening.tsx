"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { SkipForward, Sparkles } from "lucide-react";
import { audioManager } from "@/lib/audioManager";
import type { StoryGift } from "@/lib/storyConfig";

/*
 * Minimal envelope opening (Dribbble "Minimal Envelope Animation" inspired).
 *
 * idle  -> tap the envelope: seal fades, flap flips open, the paper card
 *          slides out of the pocket, rises and settles in front.
 * card1 -> "Merry Christmas" + sender photo (+ narration)
 * swap  -> card 2 rises from the bottom of card 1 while card 1 fades out
 * card2 -> the sender's message (only when a note exists)
 * close -> the card slips back into the pocket and the flap folds shut
 * leave -> the closed envelope flies up and fades out, then `onComplete`
 *
 * Without a sender photo AND note there are no cards: the envelope opens
 * its seal and goes straight to the fly-up.
 */

const STAGE_W = 340;
const STAGE_H = 520;
const ENV_W = 300;
const ENV_H = 200;
const ENV_L = (STAGE_W - ENV_W) / 2;
const ENV_T = 300;
const FLAP_H = 112;
const CARD_W = 280;
const CARD_H = 340;
const CARD_L = (STAGE_W - CARD_W) / 2;
const CARD_IN_SCALE = 0.72;
const CARD_IN_Y = ENV_T + 40;
const CARD_RISEN_Y = ENV_T - CARD_H * CARD_IN_SCALE - 14;
const CARD_FORWARD_Y = 36;
const IDLE_STAGE_Y = -140;
const EASE_OUT = [0.22, 1, 0.36, 1] as const;

type Phase = "idle" | "opening" | "card1" | "swap" | "card2" | "closing" | "leaving";

export interface EnvelopeOpeningProps {
  gift?: StoryGift | null;
  allowSkip?: boolean;
  /** Fired on the first tap (user gesture): unlock audio, tune quality. */
  onUnlock: () => void;
  /** Fired once the envelope has flown up and vanished. */
  onComplete: () => void;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "✦";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "";
  return (first + last).toUpperCase();
}

function SenderAvatar({ photoUrl, name }: { photoUrl?: string; name: string }) {
  const [failed, setFailed] = useState(false);
  const showPhoto = Boolean(photoUrl) && !failed;
  return (
    <div className="relative size-[84px] shrink-0 overflow-hidden rounded-full bg-[#131E3A] ring-[3px] ring-starlight shadow-[0_6px_18px_rgba(120,53,15,0.35)]">
      {showPhoto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={photoUrl}
          alt={name ? `Photo of ${name}` : "Sender photo"}
          draggable={false}
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <span className="grid size-full place-content-center font-serif text-3xl font-bold text-cream">
          {initialsOf(name)}
        </span>
      )}
    </div>
  );
}

function PaperCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[18px] border border-amber-500/70 bg-gradient-to-b from-[#FFFBEB] via-[#FEF3C7] to-[#FDE9A8] text-[#0B1120] shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
      <div className="pointer-events-none absolute inset-[7px] rounded-[12px] border border-dashed border-amber-600/35" />
      <div className="relative flex h-full flex-col items-center justify-center gap-2.5 px-6 py-5 text-center">
        {children}
      </div>
    </div>
  );
}

export function EnvelopeOpening({
  gift,
  allowSkip = false,
  onUnlock,
  onComplete,
}: EnvelopeOpeningProps) {
  const reduced = !!useReducedMotion();

  const senderName =
    gift && typeof gift.senderName === "string" ? gift.senderName.trim() : "";
  const photoUrl = gift?.photoUrl?.trim() || undefined;
  const note = gift?.shortNote?.trim() || "";
  const hasNote = note.length > 0;
  const hasCards = Boolean(photoUrl) || hasNote;
  const who = senderName || "Someone";

  const [phase, setPhaseState] = useState<Phase>("idle");
  const [ready, setReady] = useState(false);
  const [front, setFront] = useState(false);
  const [fit, setFit] = useState(1);

  const phaseRef = useRef<Phase>("idle");
  const alive = useRef(true);
  const regionRef = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);

  const setPhase = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhaseState(next);
  }, []);

  // Choreography values
  const stageY = useMotionValue(IDLE_STAGE_Y);
  const assemblyOpacity = useMotionValue(1);
  const assemblyScale = useMotionValue(1);
  const haloOpacity = useMotionValue(1);
  const flapRot = useMotionValue(0);
  const sealOpacity = useMotionValue(1);
  const sealScale = useMotionValue(1);
  const cardY = useMotionValue(CARD_IN_Y);
  const cardScale = useMotionValue(CARD_IN_SCALE);
  const card1Opacity = useMotionValue(1);
  const card2Y = useMotionValue(CARD_H * 0.62);
  const card2Opacity = useMotionValue(0);
  const flapZ = useTransform(flapRot, (v) => (v > 90 ? 0 : 25));

  const run = useCallback(
    async (
      value: MotionValue<number>,
      to: number,
      duration: number,
      ease: "easeInOut" | "easeIn" | "linear" | readonly [number, number, number, number] = "easeInOut",
    ) => {
      await animate(value, to, {
        duration: reduced ? 0.01 : duration,
        ease: ease as never,
      });
    },
    [reduced],
  );

  const later = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current = timers.current.filter((t) => t !== id);
      if (alive.current) fn();
    }, ms);
    timers.current.push(id);
  }, []);

  useEffect(() => {
    alive.current = true;
    const pending = timers.current;
    return () => {
      alive.current = false;
      for (const id of pending) window.clearTimeout(id);
      pending.length = 0;
    };
  }, []);

  // Fit the fixed-size design stage into whatever room the viewport leaves.
  useEffect(() => {
    const el = regionRef.current;
    if (!el) return;
    const measure = () => {
      const { width, height } = el.getBoundingClientRect();
      if (width <= 0 || height <= 0) return;
      setFit(Math.max(0.5, Math.min(1, (width - 8) / STAGE_W, height / STAGE_H)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const flyAway = useCallback(async () => {
    setPhase("leaving");
    const rise = reduced ? 0 : -300;
    await Promise.all([
      animate(stageY, stageY.get() + rise, {
        duration: reduced ? 0.01 : 1.05,
        ease: [0.5, 0, 0.9, 0.6] as never,
      }),
      animate(assemblyScale, reduced ? 1 : 0.84, {
        duration: reduced ? 0.01 : 1.05,
        ease: "easeIn",
      }),
      animate(assemblyOpacity, 0, {
        duration: reduced ? 0.4 : 1.05,
        ease: "linear",
      }),
    ]);
    if (alive.current) onComplete();
  }, [assemblyOpacity, assemblyScale, onComplete, reduced, setPhase, stageY]);

  const startNarration = useCallback(() => {
    setReady(false);
    let done = false;
    const finish = () => {
      if (done || !alive.current) return;
      done = true;
      audioManager.swellBgm();
      setReady(true);
    };
    audioManager.playScene(2, { onEnd: finish, onLoadError: finish });
    later(finish, 15000);
  }, [later]);

  const startReading = useCallback(() => {
    setReady(false);
    const words = note.split(/\s+/).filter(Boolean).length;
    later(() => setReady(true), Math.min(9000, Math.max(3000, 2200 + words * 190)));
  }, [later, note]);

  const openEnvelope = useCallback(async () => {
    if (phaseRef.current !== "idle") return;
    setPhase("opening");
    onUnlock();

    if (!hasCards) {
      // No photo or message: pop the seal, then straight to the fly-up.
      await Promise.all([
        run(sealScale, 1.3, 0.3, EASE_OUT),
        run(sealOpacity, 0, 0.3),
        run(haloOpacity, 0, 0.5),
        run(stageY, 0, 0.5),
      ]);
      if (!alive.current) return;
      await run(flapRot, 0, 0.05);
      await flyAway();
      return;
    }

    await Promise.all([
      run(stageY, 0, 0.9, EASE_OUT),
      run(haloOpacity, 0.35, 0.9),
      (async () => {
        await Promise.all([run(sealOpacity, 0, 0.28), run(sealScale, 1.25, 0.28)]);
        await run(flapRot, 180, 0.6);
      })(),
    ]);
    if (!alive.current) return;
    await run(cardY, CARD_RISEN_Y, 0.8, EASE_OUT);
    if (!alive.current) return;
    setFront(true);
    await Promise.all([
      run(cardScale, 1, 0.55, EASE_OUT),
      run(cardY, CARD_FORWARD_Y, 0.55, EASE_OUT),
    ]);
    if (!alive.current) return;
    setPhase("card1");
    startNarration();
  }, [
    cardScale,
    cardY,
    flapRot,
    flyAway,
    hasCards,
    haloOpacity,
    onUnlock,
    run,
    sealOpacity,
    sealScale,
    setPhase,
    stageY,
    startNarration,
  ]);

  const closeUp = useCallback(async () => {
    setPhase("closing");
    setReady(false);
    audioManager.swellBgm();
    await Promise.all([
      run(cardScale, CARD_IN_SCALE, 0.5),
      run(cardY, CARD_RISEN_Y, 0.5),
    ]);
    if (!alive.current) return;
    setFront(false);
    await run(cardY, CARD_IN_Y, 0.7, EASE_OUT);
    if (!alive.current) return;
    await Promise.all([
      run(flapRot, 0, 0.6),
      (async () => {
        await run(sealScale, 1, 0.01);
        await run(sealOpacity, 1, 0.4);
      })(),
    ]);
    if (!alive.current) return;
    await flyAway();
  }, [cardScale, cardY, flapRot, flyAway, run, sealOpacity, sealScale, setPhase]);

  const goToMessage = useCallback(async () => {
    setPhase("swap");
    setReady(false);
    audioManager.swellBgm();
    await Promise.all([
      run(card2Y, 0, 0.85, EASE_OUT),
      run(card2Opacity, 1, 0.6, "easeOut" as never),
      run(card1Opacity, 0, 0.85),
    ]);
    if (!alive.current) return;
    setPhase("card2");
    startReading();
  }, [card1Opacity, card2Opacity, card2Y, run, setPhase, startReading]);

  const onContinue = useCallback(() => {
    if (!ready) return;
    if (phaseRef.current === "card1") {
      if (hasNote) void goToMessage();
      else void closeUp();
    } else if (phaseRef.current === "card2") {
      void closeUp();
    }
  }, [closeUp, goToMessage, hasNote, ready]);

  const onEnvelopeKey = (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      void openEnvelope();
    }
  };

  const reading = phase === "card1" || phase === "card2";
  const idle = phase === "idle";

  return (
    <section
      aria-label="Christmas gift envelope"
      className="relative z-20 flex h-full w-full flex-col items-center px-4 safe-top safe-bottom"
    >
      {allowSkip && (
        <button
          type="button"
          data-testid="skip-scene-btn"
          aria-label="Skip envelope opening"
          onClick={(e) => {
            e.stopPropagation();
            onUnlock();
            onComplete();
          }}
          className="safe-top absolute top-3 right-3 z-40 inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-starlight/45 bg-midnight/80 px-3 py-1.5 text-xs font-semibold text-starlight shadow-md backdrop-blur-md transition hover:border-starlight hover:bg-starlight/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
        >
          <span>Skip</span>
          <SkipForward className="size-3.5" aria-hidden="true" />
        </button>
      )}
      <AnimatePresence>
        {idle && (
          <motion.div
            key="eyebrow"
            initial={reduced ? false : { opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.7, ease: "easeOut" }}
            className="mt-4 inline-flex h-8 items-center gap-2 rounded-full border border-starlight/30 bg-navy/70 px-4 text-xs font-medium uppercase tracking-[0.2em] text-starlight backdrop-blur-sm"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>The Greatest Gift</span>
          </motion.div>
        )}
      </AnimatePresence>
      {!idle && <div className="mt-4 h-8" aria-hidden="true" />}

      <div ref={regionRef} className="relative min-h-0 w-full flex-1">
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: STAGE_W,
            height: STAGE_H,
            transform: `translate(-50%, -50%) scale(${fit})`,
          }}
        >
          <motion.div
            className="absolute inset-0"
            style={{ y: stageY, opacity: assemblyOpacity, scale: assemblyScale }}
          >
            {/* Ambient starlight halo */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute"
              style={{
                left: ENV_L - 20,
                top: ENV_T - 30,
                width: ENV_W + 40,
                height: ENV_H + 60,
                opacity: haloOpacity,
              }}
            >
              <motion.div
                className="size-full rounded-full bg-starlight/20 blur-2xl"
                animate={
                  reduced || !idle
                    ? { opacity: 0.6 }
                    : { scale: [1, 1.08, 1], opacity: [0.48, 0.82, 0.48] }
                }
                transition={
                  reduced || !idle
                    ? undefined
                    : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
                }
              />
            </motion.div>

            {/* Envelope back (interior) */}
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${ENV_W} ${ENV_H}`}
              className="pointer-events-none absolute drop-shadow-[0_18px_36px_rgba(0,0,0,0.55)]"
              style={{ left: ENV_L, top: ENV_T, width: ENV_W, height: ENV_H, zIndex: 0 }}
            >
              <defs>
                <linearGradient id="eo-gold" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="#FEF3C7" stopOpacity="0.9" />
                  <stop offset="0.5" stopColor="#F59E0B" stopOpacity="0.95" />
                  <stop offset="1" stopColor="#B45309" stopOpacity="0.8" />
                </linearGradient>
              </defs>
              <rect
                x="0.8"
                y="0.8"
                width={ENV_W - 1.6}
                height={ENV_H - 1.6}
                rx="12"
                fill="#0B1226"
                stroke="url(#eo-gold)"
                strokeWidth="1.6"
              />
              <rect
                x="10"
                y="10"
                width={ENV_W - 20}
                height={ENV_H - 20}
                rx="8"
                fill="#101A34"
              />
            </svg>

            {/* Paper cards (clipped inside the pocket until they rise out) */}
            {hasCards && (
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  zIndex: front ? 30 : 10,
                  clipPath: front
                    ? "none"
                    : `inset(-2000px -2000px ${STAGE_H - (ENV_T + ENV_H)}px -2000px)`,
                }}
              >
                <motion.div
                  className="absolute"
                  style={{
                    left: CARD_L,
                    top: 0,
                    width: CARD_W,
                    height: CARD_H,
                    y: cardY,
                    scale: cardScale,
                    transformOrigin: "50% 0%",
                  }}
                >
                  <motion.div
                    className="absolute inset-0"
                    style={{ opacity: card1Opacity }}
                    aria-hidden={phase === "card2" || undefined}
                  >
                    <PaperCard>
                      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-amber-700">
                        A Christmas letter
                      </p>
                      <h2 className="font-serif text-[27px] font-bold leading-tight text-[#7F1D1D]">
                        Merry Christmas
                      </h2>
                      <SenderAvatar photoUrl={photoUrl} name={senderName} />
                      {senderName && (
                        <p className="font-serif text-lg font-semibold">
                          From {senderName}
                        </p>
                      )}
                      <p className="text-[13px] leading-relaxed text-[#0B1120]/80">
                        {who} sent you this because you are very special to
                        them. And they want you to receive a special gift, so
                        please continue.
                      </p>
                    </PaperCard>
                  </motion.div>
                  {hasNote && (
                    <motion.div
                      className="absolute inset-0"
                      style={{ y: card2Y, opacity: card2Opacity }}
                      aria-hidden={phase !== "card2" || undefined}
                    >
                      <PaperCard>
                        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-amber-700">
                          A message for you
                        </p>
                        <p className="text-[13px] leading-relaxed text-[#0B1120]/80">
                          But before that, please read the message {who} left
                          for you.
                        </p>
                        <blockquote className="max-h-[170px] overflow-hidden rounded-xl border border-amber-500/40 bg-white/55 px-4 py-3 font-serif text-[15px] italic leading-relaxed text-[#3B1D0A]">
                          “{note}”
                        </blockquote>
                      </PaperCard>
                    </motion.div>
                  )}
                </motion.div>
              </div>
            )}

            {/* Envelope front pocket */}
            <svg
              aria-hidden="true"
              viewBox={`0 0 ${ENV_W} ${ENV_H}`}
              className="pointer-events-none absolute"
              style={{ left: ENV_L, top: ENV_T, width: ENV_W, height: ENV_H, zIndex: 20 }}
            >
              <defs>
                <clipPath id="eo-pocket-clip">
                  <rect x="0" y="0" width={ENV_W} height={ENV_H} rx="12" />
                </clipPath>
              </defs>
              <g clipPath="url(#eo-pocket-clip)">
                <path d={`M0 0 L150 ${FLAP_H} L0 ${ENV_H} Z`} fill="#101A34" stroke="#F59E0B" strokeOpacity="0.22" strokeWidth="1" />
                <path d={`M${ENV_W} 0 L150 ${FLAP_H} L${ENV_W} ${ENV_H} Z`} fill="#0F1830" stroke="#F59E0B" strokeOpacity="0.22" strokeWidth="1" />
                <path d={`M0 ${ENV_H} L150 ${FLAP_H} L${ENV_W} ${ENV_H} Z`} fill="#172547" stroke="#F59E0B" strokeOpacity="0.38" strokeWidth="1.1" />
                {senderName && (
                  <text
                    x="150"
                    y="172"
                    textAnchor="middle"
                    fill="#FDE68A"
                    style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                    fontSize="14"
                    fontWeight="500"
                    letterSpacing="0.04em"
                  >
                    From {senderName}
                  </text>
                )}
              </g>
              <rect
                x="0.8"
                y="0.8"
                width={ENV_W - 1.6}
                height={ENV_H - 1.6}
                rx="12"
                fill="none"
                stroke="url(#eo-gold)"
                strokeWidth="1.6"
              />
            </svg>

            {/* Flap (flips up around its top edge) */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute"
              style={{
                left: ENV_L,
                top: ENV_T,
                width: ENV_W,
                height: FLAP_H,
                rotateX: flapRot,
                transformPerspective: 900,
                transformOrigin: "50% 0%",
                transformStyle: "preserve-3d",
                zIndex: flapZ,
              }}
            >
              <svg
                viewBox={`0 0 ${ENV_W} ${FLAP_H}`}
                className="absolute inset-0 size-full"
                style={{ backfaceVisibility: "hidden" }}
              >
                <defs>
                  <linearGradient id="eo-flap" x1="0.5" y1="0" x2="0.5" y2="1">
                    <stop offset="0" stopColor="#26396A" />
                    <stop offset="1" stopColor="#172547" />
                  </linearGradient>
                </defs>
                <path
                  d={`M1 1 L${ENV_W - 1} 1 L150 ${FLAP_H - 1} Z`}
                  fill="url(#eo-flap)"
                  stroke="url(#eo-gold)"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d={`M22 10 L150 ${FLAP_H - 18} L${ENV_W - 22} 10`}
                  fill="none"
                  stroke="#FEF3C7"
                  strokeOpacity="0.2"
                  strokeWidth="0.9"
                />
                <text
                  x="150"
                  y="40"
                  textAnchor="middle"
                  fill="#FEF3C7"
                  style={{ fontFamily: "var(--font-playfair), Georgia, serif" }}
                  fontSize="17"
                  fontWeight="600"
                  letterSpacing="0.06em"
                >
                  Merry Christmas
                </text>
              </svg>
              <svg
                viewBox={`0 0 ${ENV_W} ${FLAP_H}`}
                className="absolute inset-0 size-full"
                style={{ backfaceVisibility: "hidden", transform: "rotateX(180deg)" }}
              >
                <path
                  d={`M1 1 L${ENV_W - 1} 1 L150 ${FLAP_H - 1} Z`}
                  fill="#1C2B52"
                  stroke="url(#eo-gold)"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d={`M14 7 L150 ${FLAP_H - 14} L${ENV_W - 14} 7 Z`}
                  fill="#24376A"
                  opacity="0.7"
                />
              </svg>
            </motion.div>

            {/* Wax seal */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute"
              style={{
                left: ENV_L + 150 - 30,
                top: ENV_T + FLAP_H - 30 - 4,
                width: 60,
                height: 60,
                opacity: sealOpacity,
                scale: sealScale,
                zIndex: 26,
              }}
            >
              <motion.svg
                viewBox="0 0 60 60"
                className="size-full drop-shadow-[0_4px_8px_rgba(0,0,0,0.5)]"
                animate={
                  reduced || !idle ? { scale: 1 } : { scale: [1, 1.05, 1] }
                }
                transition={
                  reduced || !idle
                    ? undefined
                    : { duration: 2.8, repeat: Infinity, ease: "easeInOut" }
                }
              >
                <defs>
                  <radialGradient id="eo-wax" cx="0.38" cy="0.34" r="0.65">
                    <stop offset="0" stopColor="#EF4444" />
                    <stop offset="0.55" stopColor="#DC2626" />
                    <stop offset="1" stopColor="#7F1D1D" />
                  </radialGradient>
                </defs>
                <circle cx="30" cy="30" r="27" fill="url(#eo-wax)" stroke="#F59E0B" strokeOpacity="0.7" strokeWidth="1.4" />
                <circle cx="30" cy="30" r="20" fill="none" stroke="#F59E0B" strokeOpacity="0.7" strokeWidth="1.1" />
                <path d="M30 14 L33 27 L46 30 L33 33 L30 46 L27 33 L14 30 L27 27 Z" fill="#FEF3C7" />
                <circle cx="30" cy="30" r="2.4" fill="#F59E0B" />
              </motion.svg>
            </motion.div>

            {/* Tap target (idle only) */}
            {idle && (
              <div
                role="button"
                tabIndex={0}
                aria-label="Open wax-sealed Christmas envelope"
                onClick={() => void openEnvelope()}
                onKeyDown={onEnvelopeKey}
                className="absolute z-40 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-starlight"
                style={{ left: ENV_L, top: ENV_T, width: ENV_W, height: ENV_H }}
              />
            )}
          </motion.div>
        </div>
      </div>

      <div className="relative h-[236px] w-full max-w-xs shrink-0">
        <AnimatePresence mode="wait">
          {idle && (
            <motion.div
              key="idle"
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: reduced ? 0 : 0.55, ease: "easeOut" }}
              className="absolute inset-0 flex flex-col items-center justify-end gap-2.5 pb-1 text-center"
            >
              {senderName ? (
                <h1 className="font-serif text-2xl font-semibold leading-snug tracking-tight text-cream">
                  A special Christmas gift from{" "}
                  <strong className="font-bold text-starlight">{senderName}</strong>
                </h1>
              ) : (
                <h1 className="font-serif text-2xl font-semibold leading-snug tracking-tight text-cream">
                  A Special Christmas Gift For You
                </h1>
              )}
              <p className="text-sm leading-relaxed text-cream/80">
                Take a quiet moment to unwrap a timeless story of hope, light,
                and love.
              </p>
              <motion.button
                type="button"
                onClick={() => void openEnvelope()}
                whileTap={reduced ? undefined : { scale: 0.97 }}
                animate={
                  reduced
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
                  reduced
                    ? undefined
                    : { boxShadow: { duration: 2.4, repeat: Infinity, ease: "easeOut" } }
                }
                className="mt-1 min-h-[52px] w-full cursor-pointer rounded-full bg-gradient-to-r from-starlight via-amber-400 to-starlight px-6 py-3.5 text-base font-semibold text-midnight shadow-lg transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
              >
                Tap to Open Your Gift
              </motion.button>
              <p className="text-xs text-cream/60">
                Tap to break the seal · Sound starts after you open
              </p>
            </motion.div>
          )}
          {reading && (
            <motion.div
              key="reading"
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: reduced ? 0 : 0.45, ease: "easeOut" }}
              className="absolute inset-0 flex flex-col items-center justify-end gap-2.5 pb-1 text-center"
            >
              <button
                type="button"
                data-testid="envelope-continue"
                disabled={!ready}
                aria-disabled={!ready || undefined}
                aria-label={ready ? "Continue" : "Listening to narration"}
                onClick={onContinue}
                className={`inline-flex min-h-12 items-center gap-2.5 rounded-full border px-6 py-2.5 text-[14px] font-semibold backdrop-blur-md transition-all duration-300 ${
                  ready
                    ? "cursor-pointer border-starlight/80 bg-starlight/25 text-[#FFFBEB] shadow-[0_0_28px_rgba(245,158,11,0.45)] hover:bg-starlight/35"
                    : "cursor-default border-starlight/30 bg-navy/80 text-cream/85"
                }`}
              >
                {ready ? (
                  <>
                    <Sparkles size={18} aria-hidden="true" />
                    <span>Continue</span>
                  </>
                ) : (
                  <>
                    <span className="voice-wave" aria-hidden="true">
                      <span />
                      <span />
                      <span />
                    </span>
                    <span>Listening…</span>
                  </>
                )}
              </button>
              <p className="min-h-4 text-[11px] text-cream/65">
                {phase === "card1" && hasNote
                  ? "There is a message waiting for you next"
                  : ready
                    ? "Tap continue to follow the star"
                    : ""}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

export default EnvelopeOpening;
