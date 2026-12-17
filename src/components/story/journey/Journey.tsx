"use client";
import {
  useState,
  useRef,
  useMemo,
  useEffect,
  useLayoutEffect,
  useCallback,
} from "react";
import { useReducedMotion } from "framer-motion";
import {
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Menu,
  Pause,
  Play,
  Volume2,
  VolumeX,
  RotateCcw,
  X,
  Hand,
  Sun,
  Star,
  Heart,
} from "lucide-react";
import { audioManager } from "@/lib/audioManager";
import type { StoryGift } from "@/lib/storyConfig";
import { journey } from "@/lib/journey";
import { GiftLanding } from "../GiftLanding";
import { StoryPlayer } from "../StoryPlayer";
import { control } from "./control";
import { Stage } from "./Stage";

export function Journey({
  gift,
  demo,
}: {
  gift: StoryGift | null;
  demo: boolean;
}) {
  const [opened, open] = useState(false);
  const [light, simplify] = useState(false);
  const [index, setIndex] = useState(0);
  const [high, reach] = useState(0);
  const [ended, end] = useState(false);
  const [spoken, speak] = useState(false);
  const [assist, auto] = useState(false);
  const [help, hint] = useState(false);
  const [paused, pause] = useState(false);
  const [menu, show] = useState(false);
  const [muted, mute] = useState(false);
  const [hidden, hide] = useState(false);
  const [replay, repeat] = useState(0);
  const reduced = !!useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const controller = useRef<ReturnType<typeof control> | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const shots = useMemo(
    () => journey(demo, !!gift?.senderName.trim()),
    [demo, gift],
  );
  const shot = shots[index];
  const stopped = paused || menu || hidden;
  const jump = useCallback(
    (i: number) => {
      setIndex(i);
      reach((prev) => Math.max(prev, i));
      end(false);
      speak(false);
      hint(false);
      show(false);
      repeat((t) => t + 1);
      if (i >= shots.length) auto(false);
    },
    [shots.length],
  );
  useEffect(() => {
    const onChange = () => hide(document.hidden);
    document.addEventListener("visibilitychange", onChange);
    return () => {
      document.removeEventListener("visibilitychange", onChange);
      audioManager.dispose();
      audioManager.setMuted(false);
    };
  }, []);
  useLayoutEffect(() => {
    if (!opened || !stage.current || !shot) return;
    end(false);
    speak(false);
    const c = control(stage.current, shots, index, reduced, {
      progress: end,
      finished: () => jump(index + 1),
      ready: () => speak(true),
      help: () => hint(true),
      activity: () => hint(false),
    });
    controller.current = c;
    return () => {
      c.dispose();
      controller.current = null;
    };
  }, [opened, index, reduced, replay, shot, shots, jump]);
  useLayoutEffect(() => {
    controller.current?.pause(stopped);
    controller.current?.assist(assist);
    if (menu) dialog.current?.showModal();
    else dialog.current?.close();
  }, [opened, index, replay, stopped, assist, menu, reduced]);

  const btn =
    "grid size-12 place-items-center rounded-full bg-midnight/30 text-cream hover:bg-midnight/60 focus-visible:outline-2";
  if (!shot && !demo)
    return (
      <StoryPlayer
        gift={gift}
        prayerEntry={{
          muted,
          onRestart: (back, currentMute) => {
            mute(currentMute);
            jump(back ? shots.length - 1 : 0);
          },
        }}
      />
    );
  const Arrow = shot
    ? { up: ArrowUp, down: ArrowDown, left: ArrowLeft, right: ArrowRight }[
        shot.direction
      ]
    : RotateCcw;
  const label = !shot
    ? "Replay"
    : ended
      ? spoken
        ? index === shots.length - 1
          ? demo
            ? "Finish"
            : "Begin prayer"
          : "Continue"
        : "Listen…"
      : shot.action === "hold"
        ? "Hold the Cross or tap here"
        : shot.action === "tap"
          ? "Tap to receive"
          : "Swipe " + shot.direction;
  return (
    <main className="relative mx-auto h-[100dvh] max-w-[480px] select-none overflow-hidden bg-navy text-cream">
      {!opened ? (
        <GiftLanding
          gift={gift}
          onOpen={() => {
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
            audioManager.preloadScene(3);
            open(true);
          }}
        />
      ) : !shot ? (
        <div className="grid h-full place-content-center justify-items-center gap-6 bg-gradient-to-b from-navy to-midnight">
          <Star className="size-14 text-starlight" />
          <h1 className="font-serif text-3xl">The star still shines</h1>
          <button className="min-h-12 underline" onClick={() => jump(0)}>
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
            className="absolute inset-0 cursor-grab touch-none active:cursor-grabbing"
          >
            <Stage gift={gift} light={light || reduced} />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050e20] via-transparent to-transparent" />
          </div>
          <header className="safe-top absolute inset-x-0 top-0 z-30 flex justify-between px-4">
            <button
              aria-label="Chapters"
              className={btn}
              onClick={() => show(true)}
            >
              <Menu size={21} />
            </button>
            <div className="flex gap-2">
              <button
                aria-label={muted ? "Unmute" : "Mute"}
                className={btn}
                onClick={() => {
                  mute(!muted);
                  audioManager.setMuted(!muted);
                }}
              >
                {muted ? <VolumeX /> : <Volume2 size={20} />}
              </button>
              <button
                aria-label={paused ? "Resume" : "Pause"}
                className={btn}
                onClick={() => pause(!paused)}
              >
                {paused ? <Play /> : <Pause size={19} />}
              </button>
            </div>
          </header>
          {shot.id === "sender" && (
            <div className="pointer-events-none absolute inset-x-6 top-1/4 rounded-2xl bg-midnight/95 p-6 text-center">
              {gift?.photoUrl && (
                <div
                  className="mx-auto size-20 rounded-full bg-cover"
                  style={{ backgroundImage: `url("${gift.photoUrl}")` }}
                />
              )}
              <h2 className="font-serif text-3xl">From {gift?.senderName}</h2>
              <p>{gift?.shortNote}</p>
            </div>
          )}
          <section className="safe-bottom pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 bg-gradient-to-t from-[#061022] via-[#08152b]/90 to-transparent px-6 pt-7 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[.24em] text-[#ffd78d]">
              {shot.title}
            </p>
            <h1
              aria-live="polite"
              className="max-w-[36ch] text-balance font-serif text-[clamp(17px,2.6dvh,23px)] leading-snug"
            >
              {shot.caption}
            </h1>
            <button
              className="pointer-events-auto flex min-h-12 items-center gap-2 rounded-full px-5 text-sm text-[#ffdf9b] hover:bg-white/10"
              disabled={stopped || (ended && !spoken)}
              aria-label={ended ? label : "Advance " + shot.title}
              onClick={() => controller.current?.move()}
            >
              {shot.action === "travel" || ended ? (
                <Arrow size={19} />
              ) : (
                <Hand size={19} />
              )}
              {label}
            </button>
            {(assist || help) && (
              <button
                className="pointer-events-auto min-h-12 underline"
                onClick={() => {
                  auto(!assist);
                  hint(false);
                }}
              >
                {assist ? "Stop assisted playback" : "Watch the story for me"}
              </button>
            )}
          </section>
          <dialog
            ref={dialog}
            onCancel={() => show(false)}
            className="m-auto max-h-[80dvh] w-[min(90%,390px)] rounded-3xl border border-cream/20 bg-navy p-5 text-cream backdrop:bg-midnight/75"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl">Your journey</h2>
              <button
                className={btn}
                aria-label="Close"
                onClick={() => show(false)}
              >
                <X />
              </button>
            </div>
            <button
              className="flex min-h-12 items-center gap-3"
              onClick={() => jump(index)}
            >
              <RotateCcw size={18} />
              Replay this moment
            </button>
            {shots.slice(0, high + 1).map((s, i) => {
              const Icon =
                s.chapterId < 4 ? Star : s.chapterId === 6 ? Sun : Heart;
              return (
                <button
                  className="flex min-h-12 w-full items-center gap-3 border-t border-cream/10 text-left"
                  aria-current={i === index ? "step" : undefined}
                  key={s.id}
                  onClick={() => {
                    auto(false);
                    jump(i);
                  }}
                >
                  <Icon className="text-starlight" size={17} />
                  {s.title}
                </button>
              );
            })}
          </dialog>
        </>
      )}
    </main>
  );
}
