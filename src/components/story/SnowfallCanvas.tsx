"use client";

import { useEffect, useRef } from "react";

export interface SnowfallCanvasProps {
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  isStarlight: boolean;
}

const PARTICLE_COUNT = 54;

function createParticle(width: number, height: number, randomY = true): Particle {
  const isStarlight = Math.random() < 0.28;
  return {
    x: Math.random() * Math.max(width, 1),
    y: randomY ? Math.random() * Math.max(height, 1) : -8,
    radius: isStarlight ? 1.2 + Math.random() * 1.8 : 0.9 + Math.random() * 1.9,
    vx: (Math.random() - 0.5) * 0.24,
    vy: isStarlight ? 0.14 + Math.random() * 0.22 : 0.26 + Math.random() * 0.42,
    alpha: isStarlight ? 0.45 + Math.random() * 0.5 : 0.25 + Math.random() * 0.45,
    twinkleSpeed: 0.015 + Math.random() * 0.03,
    twinklePhase: Math.random() * Math.PI * 2,
    isStarlight,
  };
}

export function SnowfallCanvas({ className = "" }: SnowfallCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId: number | null = null;
    let particles: Particle[] = [];

    const motionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    let prefersReducedMotion = Boolean(motionQuery?.matches);
    let isDocumentHidden =
      typeof document !== "undefined" && document.visibilityState === "hidden";

    const syncCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const nextWidth = Math.max(1, Math.round(rect.width || canvas.clientWidth || 390));
      const nextHeight = Math.max(1, Math.round(rect.height || canvas.clientHeight || 844));
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);

      if (nextWidth === width && nextHeight === height && nextDpr === dpr) {
        return;
      }

      const prevWidth = width;
      const prevHeight = height;
      width = nextWidth;
      height = nextHeight;
      dpr = nextDpr;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length === 0) {
        particles = Array.from({ length: PARTICLE_COUNT }, () =>
          createParticle(width, height, true)
        );
      } else if (prevWidth > 0 && prevHeight > 0) {
        const scaleX = width / prevWidth;
        const scaleY = height / prevHeight;
        for (const p of particles) {
          p.x *= scaleX;
          p.y *= scaleY;
        }
      }
    };

    const drawFrame = (animate: boolean) => {
      if (width <= 0 || height <= 0) return;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];

        if (animate) {
          p.x += p.vx + Math.sin(p.twinklePhase * 0.5) * 0.08;
          p.y += p.vy;
          p.twinklePhase += p.twinkleSpeed;

          if (p.y - p.radius > height) {
            particles[i] = createParticle(width, height, false);
            continue;
          }
          if (p.x < -8) p.x = width + 8;
          if (p.x > width + 8) p.x = -8;
        }

        const twinkle = animate
          ? 0.65 + 0.35 * Math.sin(p.twinklePhase)
          : 0.85;
        const finalAlpha = Math.max(0.08, Math.min(1, p.alpha * twinkle));

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);

        if (p.isStarlight) {
          ctx.fillStyle = `rgba(245, 158, 11, ${finalAlpha.toFixed(3)})`;
          ctx.shadowColor = "rgba(254, 243, 199, 0.55)";
          ctx.shadowBlur = 8;
        } else {
          ctx.fillStyle = `rgba(254, 243, 199, ${(finalAlpha * 0.78).toFixed(3)})`;
          ctx.shadowBlur = 0;
        }

        ctx.fill();
      }

      ctx.shadowBlur = 0;
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const startOrRender = () => {
      stopLoop();
      syncCanvasSize();

      if (prefersReducedMotion) {
        drawFrame(false);
        return;
      }

      if (isDocumentHidden) {
        return;
      }

      const tick = () => {
        if (prefersReducedMotion || isDocumentHidden) {
          rafId = null;
          return;
        }
        drawFrame(true);
        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibilityChange = () => {
      isDocumentHidden = document.visibilityState === "hidden";
      if (isDocumentHidden) {
        stopLoop();
      } else {
        startOrRender();
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      startOrRender();
    };

    let resizeObserver: ResizeObserver | null = null;
    const handleWindowResize = () => {
      syncCanvasSize();
      if (prefersReducedMotion) {
        drawFrame(false);
      }
    };

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        syncCanvasSize();
        if (prefersReducedMotion) {
          drawFrame(false);
        }
      });
      resizeObserver.observe(canvas);
    } else {
      window.addEventListener("resize", handleWindowResize);
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);

    if (motionQuery) {
      if (typeof motionQuery.addEventListener === "function") {
        motionQuery.addEventListener("change", handleMotionChange);
      } else if (typeof motionQuery.addListener === "function") {
        motionQuery.addListener(handleMotionChange);
      }
    }

    startOrRender();

    return () => {
      stopLoop();
      document.removeEventListener("visibilitychange", handleVisibilityChange);

      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener("resize", handleWindowResize);
      }

      if (motionQuery) {
        if (typeof motionQuery.removeEventListener === "function") {
          motionQuery.removeEventListener("change", handleMotionChange);
        } else if (typeof motionQuery.removeListener === "function") {
          motionQuery.removeListener(handleMotionChange);
        }
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`.trim()}
    />
  );
}

export default SnowfallCanvas;
