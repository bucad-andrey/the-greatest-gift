"use client";

export const CONSTELLATION_LABELS = [
  "Nativity",
  "Magi",
  "Gospel",
  "Prayer",
] as const;

const STAR_X = [16, 105, 195, 284] as const;
const THREAD_LENGTH = 268;

export interface ConstellationProgressProps {
  activeStep: number;
  reducedMotion: boolean;
}

export function ConstellationProgress({
  activeStep,
  reducedMotion,
}: ConstellationProgressProps) {
  const clampedStep = Math.max(
    0,
    Math.min(CONSTELLATION_LABELS.length - 1, Math.round(activeStep)),
  );
  const dashOffset = THREAD_LENGTH * (1 - clampedStep / (CONSTELLATION_LABELS.length - 1));

  return (
    <header
      className="safe-top pointer-events-none absolute inset-x-0 top-0 z-30 flex flex-col items-center gap-1 bg-gradient-to-b from-[#070C18]/70 to-transparent px-6 pt-3 pb-2"
      aria-label="Story progress"
    >
      <svg
        className="h-7 w-[min(86%,300px)] overflow-visible"
        viewBox="0 0 300 28"
        aria-hidden="true"
      >
        <line
          x1="16"
          y1="14"
          x2="284"
          y2="14"
          stroke="rgba(254,243,199,0.2)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <line
          x1="16"
          y1="14"
          x2="284"
          y2="14"
          stroke="#F59E0B"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray={THREAD_LENGTH}
          strokeDashoffset={dashOffset}
          style={
            reducedMotion
              ? undefined
              : { transition: "stroke-dashoffset 0.55s ease" }
          }
        />
        {STAR_X.map((x, i) => {
          const active = i === clampedStep;
          const done = i < clampedStep;
          const fill = active
            ? "#FFFBEB"
            : done
              ? "#F59E0B"
              : "rgba(254,243,199,0.28)";
          return (
            <g key={CONSTELLATION_LABELS[i]}>
              {active && (
                <circle
                  cx={x}
                  cy="14"
                  r="10"
                  fill="rgba(245,158,11,0.34)"
                />
              )}
              <circle cx={x} cy="14" r={active ? 5.5 : 3.6} fill={fill} />
            </g>
          );
        })}
      </svg>
      <div className="flex w-[min(88%,312px)] justify-between text-[9px] tracking-[0.14em] uppercase">
        {CONSTELLATION_LABELS.map((label, i) => {
          const active = i === clampedStep;
          const done = i < clampedStep;
          return (
            <span
              key={label}
              aria-current={active ? "step" : undefined}
              className={
                active
                  ? "font-bold text-cream [text-shadow:0_0_10px_rgba(245,158,11,0.7)]"
                  : done
                    ? "text-starlight/85"
                    : "text-cream/40"
              }
            >
              {label}
            </span>
          );
        })}
      </div>
    </header>
  );
}
