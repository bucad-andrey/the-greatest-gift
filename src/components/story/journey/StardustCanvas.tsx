"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

export const MAX_PARTICLES = 48;

export interface StardustCanvasHandle {
  spawnTrail: (x: number, y: number) => void;
  spawnBurst: (x: number, y: number, count?: number) => void;
  clear: () => void;
}

export interface StardustCanvasProps {
  reducedMotion: boolean;
  isHidden?: boolean;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  decay: number;
  gold: boolean;
}

function createPool(): Particle[] {
  return Array.from({ length: MAX_PARTICLES }, () => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    r: 2,
    life: 0,
    decay: 0.03,
    gold: true,
  }));
}

export const StardustCanvas = forwardRef<
  StardustCanvasHandle,
  StardustCanvasProps
>(function StardustCanvas({ reducedMotion, isHidden = false, className }, ref) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const poolRef = useRef<Particle[] | null>(null);
  const cursorRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const [mediaReduced, setMediaReduced] = useState(false);
  const [docHidden, setDocHidden] = useState(
    () =>
      typeof document !== "undefined" && document.visibilityState === "hidden",
  );

  const disabled = reducedMotion || mediaReduced || isHidden || docHidden;
  const disabledRef = useRef(disabled);
  disabledRef.current = disabled;

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const clearCanvas = useCallback(() => {
    stopRaf();
    const pool = poolRef.current;
    if (pool) {
      for (let i = 0; i < MAX_PARTICLES; i++) {
        pool[i].life = 0;
      }
    }
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [stopRaf]);

  const drawFrame = useCallback(() => {
    rafRef.current = null;
    if (disabledRef.current) {
      clearCanvas();
      return;
    }

    const canvas = canvasRef.current;
    const pool = poolRef.current;
    if (!canvas || !pool) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height, dpr } = sizeRef.current;
    if (width <= 0 || height <= 0) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    let activeCount = 0;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = pool[i];
      if (p.life <= 0) continue;

      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) {
        p.life = 0;
        continue;
      }

      activeCount++;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.gold ? "#F59E0B" : "#FFFBEB";
      ctx.shadowBlur = 10;
      ctx.shadowColor = "#F59E0B";
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.2, p.r * p.life), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (activeCount > 0 && !disabledRef.current) {
      rafRef.current = requestAnimationFrame(drawFrame);
    }
  }, [clearCanvas]);

  const wakeLoop = useCallback(() => {
    if (disabledRef.current || rafRef.current !== null) return;
    if (typeof requestAnimationFrame === "function") {
      rafRef.current = requestAnimationFrame(drawFrame);
    }
  }, [drawFrame]);

  const writeParticle = useCallback(
    (
      x: number,
      y: number,
      vx: number,
      vy: number,
      r: number,
      decay: number,
      gold: boolean,
    ) => {
      if (!poolRef.current) {
        poolRef.current = createPool();
      }
      const pool = poolRef.current;
      let slot = -1;
      for (let i = 0; i < MAX_PARTICLES; i++) {
        if (pool[i].life <= 0) {
          slot = i;
          break;
        }
      }
      if (slot === -1) {
        slot = cursorRef.current;
        cursorRef.current = (cursorRef.current + 1) % MAX_PARTICLES;
      }
      const p = pool[slot];
      p.x = x;
      p.y = y;
      p.vx = vx;
      p.vy = vy;
      p.r = r;
      p.life = 1;
      p.decay = decay;
      p.gold = gold;
    },
    [],
  );

  useImperativeHandle(
    ref,
    () => ({
      spawnTrail(x: number, y: number) {
        if (disabledRef.current) return;
        for (let i = 0; i < 3; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 0.35 + Math.random() * 0.9;
          writeParticle(
            x,
            y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed - 0.5,
            1.5 + Math.random() * 2,
            0.032,
            Math.random() > 0.35,
          );
        }
        wakeLoop();
      },
      spawnBurst(x: number, y: number, count = 12) {
        if (disabledRef.current) return;
        const n = Math.max(1, Math.min(MAX_PARTICLES, count));
        for (let i = 0; i < n; i++) {
          const angle = (Math.PI * 2 * i) / n + Math.random() * 0.4;
          const speed = 1.1 + Math.random() * 1.9;
          writeParticle(
            x,
            y,
            Math.cos(angle) * speed,
            Math.sin(angle) * speed - 0.3,
            2.2 + Math.random() * 2.2,
            0.024,
            Math.random() > 0.35,
          );
        }
        wakeLoop();
      },
      clear: clearCanvas,
    }),
    [clearCanvas, wakeLoop, writeParticle],
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function")
      return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setMediaReduced(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => setMediaReduced(e.matches);
    mq.addEventListener("change", onMqChange);
    return () => mq.removeEventListener("change", onMqChange);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;
    const onVisibility = () =>
      setDocHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (disabled) {
      clearCanvas();
    }
  }, [disabled, clearCanvas]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const width = Math.max(0, rect.width);
      const height = Math.max(0, rect.height);
      sizeRef.current = { width, height, dpr };
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
    };

    syncSize();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(syncSize);
      ro.observe(canvas);
    }
    window.addEventListener("resize", syncSize);

    return () => {
      ro?.disconnect();
      window.removeEventListener("resize", syncSize);
      stopRaf();
    };
  }, [stopRaf]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={
        className
          ? `pointer-events-none absolute inset-0 z-20 h-full w-full ${className}`
          : "pointer-events-none absolute inset-0 z-20 h-full w-full"
      }
    />
  );
});
