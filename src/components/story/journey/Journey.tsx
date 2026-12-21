"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Hand,
  SkipForward,
  Sparkles,
  Star,
} from "lucide-react";
import { audioManager } from "@/lib/audioManager";
import {
  canAutoProceed,
  getConstellationStep,
  getShotCta,
  journey,
} from "@/lib/journey";
import type { StoryGift } from "@/lib/storyConfig";
import { EnvelopeOpening } from "./EnvelopeOpening";
import { StoryPlayer } from "../StoryPlayer";
import { ConstellationProgress } from "./ConstellationProgress";
import { control } from "./control";
import { Stage } from "./Stage";
import {
  StardustCanvas,
  type StardustCanvasHandle,
} from "./StardustCanvas";

function isAmbientElementVisible(
  el: Element,
  boundary: HTMLElement | null,
): boolean {
  let cur: Element | null = el;
  while (cur && cur !== boundary) {
    if (cur instanceof HTMLElement || cur instanceof SVGElement) {
      if (
        cur.style.visibility === "hidden" ||
        cur.style.opacity === "0"
      ) {
        return false;
      }
    }
    cur = cur.parentElement;
  }
  return true;
}

export function Journey({
  gift,
  demo,
  allowSkip = false,
}: {
  gift: StoryGift | null;
  demo: boolean;
  allowSkip?: boolean;
}) {
  const [opened, open] = useState(false);
  const [light, simplify] = useState(false);
  const [index, setIndex] = useState(0);
  const [ended, end] = useState(false);
  const [spoken, speak] = useState(false);
  const [escalated, setEscalated] = useState(false);
  const [voiceProgress, setVoiceProgress] = useState(0);
  const [shotProgress, setShotProgress] = useState(0);
  const [muted, mute] = useState(false);
  const [hidden, hide] = useState(
    () =>
      typeof document !== "undefined" && document.visibilityState === "hidden",
  );
  const [replay, repeat] = useState(0);

  const reduced = !!useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const stardustRef = useRef<StardustCanvasHandle>(null);
  const controller = useRef<ReturnType<typeof control> | null>(null);
  const ambientTimersRef = useRef<Set<number>>(new Set());

  const shots = useMemo(
    () => journey(demo),
    [demo],
  );
  const shot = shots[index];
  const stopped = hidden;
  const prevStoppedRef = useRef(stopped);

  const jump = useCallback((i: number) => {
    setIndex(i);
    end(false);
    speak(false);
    setEscalated(false);
    setVoiceProgress(0);
    setShotProgress(0);
    repeat((t) => t + 1);
  }, []);

  const toStageCoords = useCallback((clientX: number, clientY: number) => {
    const el = stage.current;
    if (!el) return { x: clientX, y: clientY };
    const rect = el.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }, []);

  const handleDragTrail = useCallback(
    (clientX: number, clientY: number) => {
      const { x, y } = toStageCoords(clientX, clientY);
      stardustRef.current?.spawnTrail(x, y);
    },
    [toStageCoords],
  );

  const triggerAmbientPop = useCallback(
    (target: Element | null) => {
      if (!target || reduced) return;
      target.classList.remove("ambient-pop");
      void target.getBoundingClientRect();
      target.classList.add("ambient-pop");
      const timerId = window.setTimeout(() => {
        target.classList.remove("ambient-pop");
        ambientTimersRef.current.delete(timerId);
      }, 620);
      ambientTimersRef.current.add(timerId);
    },
    [reduced],
  );

  const handleAmbientTap = useCallback(
    (clientX: number, clientY: number) => {
      const { x, y } = toStageCoords(clientX, clientY);
      stardustRef.current?.spawnBurst(x, y, 10);

      let target: Element | null = null;
      if (typeof document !== "undefined") {
        const hit = document.elementFromPoint(clientX, clientY);
        const direct = hit?.closest("[data-ambient='true']") ?? null;
        if (direct && isAmbientElementVisible(direct, stage.current)) {
          target = direct;
        } else if (stage.current) {
          const candidates = stage.current.querySelectorAll(
            "[data-ambient='true']",
          );
          let bestDist = Infinity;
          candidates.forEach((candidate) => {
            if (!isAmbientElementVisible(candidate, stage.current)) return;
            const rect = candidate.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) return;
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const dist = Math.hypot(clientX - cx, clientY - cy);
            if (dist < bestDist) {
              bestDist = dist;
              target = candidate;
            }
          });
        }
      }

      triggerAmbientPop(target);
    },
    [toStageCoords, triggerAmbientPop],
  );

  useEffect(() => {
    const timers = ambientTimersRef.current;
    const onChange = () => hide(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onChange);
    return () => {
      document.removeEventListener("visibilitychange", onChange);
      for (const id of timers) window.clearTimeout(id);
      timers.clear();
      audioManager.dispose();
      audioManager.setMuted(false);
    };
  }, []);

  useLayoutEffect(() => {
    if (!opened || !stage.current || !shot) return;
    end(false);
    speak(false);
    setEscalated(false);
    setVoiceProgress(0);
    setShotProgress(0);

    const c = control(stage.current, shots, index, reduced, {
      progress: end,
      finished: () => jump(index + 1),
      ready: () => speak(true),
      help: () => setEscalated(true),
      activity: () => setEscalated(false),
      voiceProgress: setVoiceProgress,
      shotProgress: setShotProgress,
      escalateHint: setEscalated,
      ambientTap: handleAmbientTap,
      dragTrail: handleDragTrail,
    });
    controller.current = c;

    return () => {
      c.dispose();
      controller.current = null;
    };
  }, [
    opened,
    index,
    reduced,
    replay,
    shot,
    shots,
    jump,
    handleAmbientTap,
    handleDragTrail,
  ]);

  useLayoutEffect(() => {
    if (stopped !== prevStoppedRef.current || stopped) {
      controller.current?.pause(stopped);
      prevStoppedRef.current = stopped;
    }
  }, [opened, index, replay, stopped]);

  if (!shot && !demo) {
    return (
      <StoryPlayer
        gift={gift}
        allowSkip={allowSkip}
        prayerEntry={{
          muted,
          onRestart: (back, currentMute) => {
            mute(currentMute);
            audioManager.setMuted(currentMute);
            jump(back ? shots.length - 1 : 0);
          },
        }}
      />
    );
  }

  const Arrow = shot
    ? { up: ArrowUp, down: ArrowDown, left: ArrowLeft, right: ArrowRight }[
        shot.direction
      ]
    : ArrowUp;

  const words = shot ? shot.caption.split(" ") : [];
  const activeWordIndex =
    spoken || voiceProgress >= 1
      ? words.length
      : voiceProgress > 0
        ? Math.min(words.length - 1, Math.floor(voiceProgress * words.length))
        : -1;

  const guidanceNote = !shot
    ? ""
    : !spoken
      ? "Tap anywhere for starlight sparkles while listening"
      : escalated
        ? canAutoProceed(shot)
          ? "Swipe or tap the glowing pill — or wait gently to continue"
          : "Take your time — this moment waits for you"
        : shot.action === "hold"
          ? "Press & hold the Cross (1.2s) or tap the glowing pill"
          : shot.action === "tap"
            ? "Tap the open hands or the glowing pill to receive"
            : "";

  return (
    <main className="relative mx-auto h-[100dvh] max-w-[480px] select-none overflow-hidden bg-midnight text-cream">
      {!opened ? (
        <EnvelopeOpening
          gift={gift}
          allowSkip={allowSkip}
          onUnlock={() => {
            const device = navigator as Navigator & {
              connection?: { saveData?: boolean };
              deviceMemory?: number;
            };
            simplify(
              !!device.connection?.saveData ||
                (device.deviceMemory ?? 8) <= 2 ||
                navigator.hardwareConcurrency <= 4,
            );
            audioManager.unlockAndStartBgm();
          }}
          onComplete={() => open(true)}
        />
      ) : !shot ? (
        <div className="grid h-full place-content-center justify-items-center gap-6 bg-gradient-to-b from-navy to-midnight">
          <Star className="size-14 text-starlight" />
          <h1 className="font-serif text-3xl">The star still shines</h1>
          <button
            type="button"
            className="min-h-12 underline"
            onClick={() => jump(0)}
          >
            Replay the preview
          </button>
          <a className="min-h-12" href="?preview=journey">
            Explore the full storyboard →
          </a>
        </div>
      ) : (
        <>
          <div
            ref={stage}
            data-shot={shot.id}
            aria-label={shot.title}
            role="group"
            style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
            onContextMenu={(e) => e.preventDefault()}
            className="journey-stage-enter absolute inset-0 cursor-grab select-none touch-none active:cursor-grabbing"
          >
            <Stage light={light || reduced} />
            <div
              data-testid="gesture-overlay"
              aria-hidden="true"
              style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
              onContextMenu={(e) => e.preventDefault()}
              className="absolute inset-0 z-20 select-none touch-none bg-transparent"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050e20] via-transparent to-transparent" />
          </div>

          <StardustCanvas
            ref={stardustRef}
            reducedMotion={reduced}
            isHidden={hidden}
          />

          <ConstellationProgress
            activeStep={getConstellationStep(shot)}
            reducedMotion={reduced}
          />

          {allowSkip && (
            <div className="safe-top pointer-events-auto absolute top-11 right-3 z-40 flex items-center gap-1.5">
              <span className="rounded-full border border-white/15 bg-midnight/75 px-2.5 py-1 text-[11px] font-medium text-cream/80 backdrop-blur-md">
                {index + 1}/{shots.length}
              </span>
              <button
                type="button"
                data-testid="skip-scene-btn"
                aria-label={`Skip ${shot.title}`}
                onPointerDown={(e) => e.stopPropagation()}
                onTouchStart={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  jump(index + 1);
                }}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-full border border-starlight/45 bg-midnight/80 px-3 py-1.5 text-xs font-semibold text-starlight shadow-md backdrop-blur-md transition hover:border-starlight hover:bg-starlight/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-starlight"
              >
                <span>Skip</span>
                <SkipForward className="size-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {shot.action === "hold" && (
            <div
              data-testid="cross-hold-ring"
              aria-hidden="true"
              className={`pointer-events-none absolute top-[39%] left-1/2 z-28 size-[152px] -translate-x-1/2 -translate-y-1/2 transition-opacity duration-300 ${
                spoken || shotProgress > 0 ? "opacity-100" : "opacity-0"
              }`}
            >
              <svg viewBox="0 0 140 140" className="size-full">
                <circle
                  cx="70"
                  cy="70"
                  r="58"
                  fill="none"
                  stroke="rgba(254,243,199,0.22)"
                  strokeWidth="5"
                />
                <circle
                  cx="70"
                  cy="70"
                  r="58"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray={364.4}
                  strokeDashoffset={
                    364.4 * (1 - Math.max(0, Math.min(1, shotProgress)))
                  }
                  transform="rotate(-90 70 70)"
                />
              </svg>
            </div>
          )}

          {shot.id === "receive" && (
            <div
              data-testid="receive-ripple"
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 z-28 flex items-center justify-center transition-opacity duration-500 ${
                shotProgress > 0 ? "opacity-100" : "opacity-0"
              }`}
            >
              <div
                className="size-56 rounded-full bg-[radial-gradient(circle,rgba(16,185,129,0.36)_0%,rgba(245,158,11,0.28)_48%,transparent_72%)]"
                style={
                  reduced
                    ? undefined
                    : {
                        transform: `scale(${0.7 + Math.max(0, Math.min(1, shotProgress)) * 0.75})`,
                        transition: "transform 0.35s ease-out",
                      }
                }
              />
            </div>
          )}

          {escalated && spoken && !ended && (
            <div
              data-testid="ghost-hint"
              aria-hidden="true"
              className={`ghost-hint pointer-events-none absolute top-[56%] left-1/2 z-30 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1.5 ${
                reduced
                  ? ""
                  : shot.action === "hold" || shot.action === "tap"
                    ? "ghost-pulse"
                    : `ghost-${shot.direction}`
              }`}
            >
              <div className="ghost-dot" />
            </div>
          )}

          <section className="safe-bottom pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2.5 bg-gradient-to-t from-[#060c1a]/95 via-[#081022]/75 to-transparent px-6 pt-8 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-amber-400">
              {shot.title}
            </p>
            <h1
              data-testid="live-caption"
              aria-live="polite"
              className="max-w-[33ch] font-serif text-[clamp(17px,2.6dvh,23px)] leading-snug"
            >
              {words.map((word, i) => {
                const stateClass =
                  spoken || voiceProgress >= 1 || i < activeWordIndex
                    ? "karaoke-word spoken"
                    : i === activeWordIndex
                      ? "karaoke-word current"
                      : "karaoke-word";
                return (
                  <Fragment key={`${shot.id}-w-${i}`}>
                    <span className={stateClass}>{word}</span>
                    {i < words.length - 1 ? " " : ""}
                  </Fragment>
                );
              })}
            </h1>

            <button
              type="button"
              data-testid="action-pill"
              aria-disabled={!spoken || undefined}
              disabled={stopped || ended}
              aria-label={
                !spoken
                  ? "Listening to narration"
                  : ended
                    ? getShotCta(shot)
                    : `Advance ${shot.title}`
              }
              onClick={(e) => {
                e.stopPropagation();
                if (!spoken) return;
                controller.current?.move();
              }}
              className={`pointer-events-auto inline-flex min-h-12 items-center gap-2.5 rounded-full border px-5 py-2.5 text-[13px] font-semibold backdrop-blur-md transition-all duration-300 ${
                !spoken
                  ? "cursor-default border-starlight/30 bg-navy/80 text-cream/85"
                  : escalated
                    ? "cursor-pointer scale-[1.04] border-amber-200 bg-starlight/30 text-[#FFFBEB] shadow-[0_0_32px_rgba(245,158,11,0.58)]"
                    : "cursor-pointer border-starlight/80 bg-starlight/20 text-[#FFFBEB] shadow-[0_0_24px_rgba(245,158,11,0.34)] hover:bg-starlight/30"
              }`}
            >
              {!spoken ? (
                <>
                  <span className="voice-wave" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                  <span>Listening…</span>
                </>
              ) : (
                <>
                  {shot.action === "travel" ? (
                    <Arrow size={18} aria-hidden="true" />
                  ) : shot.action === "hold" ? (
                    <Hand size={18} aria-hidden="true" />
                  ) : (
                    <Sparkles size={18} aria-hidden="true" />
                  )}
                  <span>
                    {getShotCta(shot)}
                    {escalated ? " (or Tap Here)" : ""}
                  </span>
                </>
              )}
            </button>

            <p
              data-testid="idle-note"
              className="min-h-4 text-[11px] text-cream/65"
            >
              {guidanceNote}
            </p>
          </section>
        </>
      )}
    </main>
  );
}
