import { gsap } from "gsap";
import { audioManager, JOY_TO_THE_WORLD_PATH } from "@/lib/audioManager";
import {
  canLeave,
  lockAxis,
  travel,
  type StorySequence,
  type Axis,
} from "@/lib/journey";
import { buildTimeline } from "./timeline";

interface Events {
  progress: (ended: boolean) => void;
  finished: () => void;
  ready: () => void;
  help: () => void;
  activity: () => void;
}

export function control(
  surface: HTMLElement,
  shots: StorySequence[],
  index: number,
  reduced: boolean,
  events: Events,
) {
  const shot = shots[index];
  const timeline = buildTimeline(surface, shots, index);
  const horizontal = ["left", "right"].includes(shot.direction);
  const clock = { p: 0 };
  let stopped = false,
    leaving = false,
    narrated = false,
    chimed = false,
    assisted = false;
  let tween: gsap.core.Tween | undefined;
  let pointer:
    | {
        id: number;
        x: number;
        y: number;
        start: number;
        axis?: Axis;
        time: number;
      }
    | undefined;
  let lastWheel = performance.now(),
    wheelSum = 36,
    failures = 0,
    idle = 0,
    elapsed = 0,
    failed = false;
  let last = performance.now();
  const fallback = Math.max(3000, shot.caption.split(" ").length * 400);
  function render() {
    timeline.progress(reduced ? Number(clock.p === 1) : clock.p);
  }
  function land() {
    idle = 0;
    events.progress(clock.p === 1);
    if (clock.p === 1 && shot.id === "choir" && !chimed) {
      chimed = true;
      audioManager.playChime(JOY_TO_THE_WORLD_PATH);
    }
  }
  function go(p: number, duration = 0.34) {
    tween?.kill();
    if (reduced) {
      clock.p = p;
      render();
      land();
      return;
    }
    tween = gsap.to(clock, {
      p,
      duration,
      ease: "power2.out",
      onUpdate: render,
      onComplete: () => {
        clock.p = p;
        render();
        land();
      },
    });
  }
  function activity() {
    idle = 0;
    events.activity();
  }
  function miss() {
    if (++failures >= 2) events.help();
  }
  function move(sign = 1) {
    if (stopped || leaving || pointer || tween?.isActive()) return;
    if (clock.p === 1 && sign > 0) return;
    activity();
    go(sign > 0 ? 1 : 0, 1.15);
  }
  function down(e: PointerEvent) {
    if (
      stopped ||
      leaving ||
      !e.isPrimary ||
      e.button !== 0 ||
      pointer ||
      tween?.isActive()
    )
      return;
    if (e.clientX < 20 || e.clientX > window.innerWidth - 20) return;
    activity();
    surface.setPointerCapture(e.pointerId);
    pointer = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      start: clock.p,
      time: e.timeStamp,
    };
    if (shot.action === "hold" && clock.p < 1) {
      tween = gsap.to(clock, {
        p: 1,
        duration: 1.2,
        ease: "none",
        onUpdate: reduced ? undefined : render,
        onComplete: () => {
          render();
          land();
        },
      });
    }
  }
  function drag(e: PointerEvent) {
    if (!pointer || pointer.id !== e.pointerId || stopped) return;
    const dx = e.clientX - pointer.x;
    const dy = e.clientY - pointer.y;
    if (shot.action === "hold" && clock.p < 1 && Math.hypot(dx, dy) >= 16) {
      cancel(e);
      return;
    }
    if (shot.action !== "travel") return;
    if (!pointer.axis && lockAxis(dx, dy) === (horizontal ? "x" : "y"))
      pointer.axis = horizontal ? "x" : "y";
    if (pointer.axis !== (horizontal ? "x" : "y")) return;
    clock.p = travel(
      shot,
      pointer.start,
      dx,
      dy,
      surface.clientWidth,
      surface.clientHeight,
    );
    if (!reduced) render();
  }
  function up(e: PointerEvent) {
    if (!pointer || pointer.id !== e.pointerId) return;
    drag(e);
    if (!pointer) return;
    const downPoint = pointer;
    const start = pointer.start;
    const axis = pointer.axis;
    pointer = undefined;
    if (shot.action === "tap" || (start === 1 && shot.action === "hold")) {
      if (Math.hypot(e.clientX - downPoint.x, e.clientY - downPoint.y) < 8)
        move();
      return;
    }
    if (shot.action === "hold") {
      if (clock.p < 1) {
        const tap =
          e.timeStamp - downPoint.time < 230 &&
          Math.hypot(e.clientX - downPoint.x, e.clientY - downPoint.y) < 8;
        go(tap ? 1 : start);
      }
      return;
    }
    const delta = horizontal
      ? e.clientX - downPoint.x
      : e.clientY - downPoint.y;
    const forward = delta * (["left", "up"].includes(shot.direction) ? -1 : 1);
    const aligned =
      axis &&
      lockAxis(e.clientX - downPoint.x, e.clientY - downPoint.y) === axis;
    const end =
      aligned && Math.abs(forward) >= 36 ? Number(forward > 0) : start;
    if (end === start) miss();
    else failures = 0;
    go(
      end,
      end === start ? 0.24 : Math.max(0.35, 1.35 * Math.abs(end - clock.p)),
    );
  }
  function cancel(e?: PointerEvent) {
    if (!pointer || (e && e.pointerId !== pointer.id)) return;
    const { start, id } = pointer;
    pointer = undefined;
    if (surface.hasPointerCapture(id)) surface.releasePointerCapture(id);
    tween?.kill();
    tween = undefined;
    clock.p = start;
    render();
    events.progress(start === 1);
  }
  function wheel(e: WheelEvent) {
    if (e.ctrlKey || stopped || pointer || shot.action !== "travel") return;
    e.preventDefault();
    const now = performance.now();
    if (now - lastWheel > 190) wheelSum = 0;
    lastWheel = now;
    // A vertical wheel always reads down the story. Horizontal trackpads
    // follow the indicated finger direction (scroll deltas invert the drag).
    const axis = lockAxis(e.deltaX * 40, e.deltaY * 40);
    if (!axis || (axis === "x" && !horizontal)) return;
    const amount =
      axis === "y"
        ? e.deltaY
        : shot.direction === "left"
          ? e.deltaX
          : -e.deltaX;
    if (Math.abs(wheelSum) >= 36) return;
    wheelSum += amount * (e.deltaMode ? 40 : 1);
    if (Math.abs(wheelSum) >= 36) move(Math.sign(wheelSum));
  }
  function key(e: KeyboardEvent) {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || stopped) return;
    if (
      e.target instanceof Element &&
      e.target.closest("button,a,input,textarea,select")
    )
      return;
    const dir = e.key.slice(5).toLowerCase();
    if (e.key === " " || e.key === "Enter") move();
    else if (
      e.key.startsWith("Arrow") &&
      ["left", "right", "up", "down"].includes(dir) &&
      horizontal === ["left", "right"].includes(dir)
    )
      move(dir === shot.direction ? 1 : -1);
    else return;
    e.preventDefault();
  }
  function ready() {
    if (narrated) return;
    narrated = true;
    events.ready();
  }
  audioManager.playMoment(shot.narrationId, shots[index + 1]?.narrationId, {
    onEnd: ready,
    onLoadError: () => {
      failed = true;
    },
  });
  const interval = window.setInterval(() => {
    const now = performance.now(),
      dt = now - last;
    last = now;
    if (stopped || document.hidden || leaving) return;
    elapsed += dt;
    if (
      !narrated &&
      elapsed >= (failed ? fallback : Math.max(12000, fallback * 2))
    ) {
      audioManager.swellBgm();
      ready();
    }
    if (pointer || tween?.isActive()) return;
    idle += dt;
    // One gesture owns one shot. The following shot waits for new input.
    if (canLeave(clock.p, narrated, 1) && idle >= (chimed ? 1500 : 450)) {
      leaving = true;
      events.finished();
    } else if (assisted && idle > 1050 && clock.p < 1) move();
    else if (!assisted && idle > 8000) {
      events.help();
      idle = 0;
    }
  }, 100);
  surface.addEventListener("pointerdown", down);
  surface.addEventListener("pointermove", drag);
  surface.addEventListener("pointerup", up);
  surface.addEventListener("pointercancel", cancel);
  surface.addEventListener("lostpointercapture", cancel);
  surface.addEventListener("wheel", wheel, { passive: false });
  window.addEventListener("keydown", key);
  return {
    move,
    pause(value: boolean) {
      stopped = value;
      if (value) {
        cancel();
        tween?.pause();
        audioManager.pause();
      } else {
        tween?.resume();
        audioManager.resume();
      }
      last = performance.now();
    },
    assist(value: boolean) {
      assisted = value;
      idle = 0;
    },
    dispose() {
      leaving = true;
      clearInterval(interval);
      cancel();
      tween?.kill();
      timeline.kill();
      surface.removeEventListener("pointerdown", down);
      surface.removeEventListener("pointermove", drag);
      surface.removeEventListener("pointerup", up);
      surface.removeEventListener("pointercancel", cancel);
      surface.removeEventListener("lostpointercapture", cancel);
      surface.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", key);
      audioManager.stopVoice();
    },
  };
}
