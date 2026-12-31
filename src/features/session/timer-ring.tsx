import { formatClock } from "@/lib/format";

const RADIUS = 98;

type TimerRingProps = { remaining: number; total: number; compact?: boolean };

export function TimerRing({ remaining, total, compact = false }: TimerRingProps) {
  return (
    <div
      role="timer"
      aria-label={`Quedan ${formatClock(remaining)}`}
      className={`relative grid aspect-square place-items-center ${compact ? "w-32" : "w-[min(15rem,38dvh)]"}`}
    >
      <svg viewBox="0 0 200 200" className="absolute inset-0 -rotate-90" fill="none" aria-hidden>
        <circle cx="100" cy="100" r={RADIUS} className="stroke-line" strokeWidth="1.5" />
        <circle
          cx="100"
          cy="100"
          r={RADIUS}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - remaining / total}
          strokeWidth="1.5"
          className={`stroke-amber transition-[stroke-dashoffset] duration-300 ease-linear ${remaining === 0 ? "opacity-0" : ""}`}
        />
      </svg>
      <span
        className={`font-light text-ash tabular-nums ${compact ? "text-2xl" : "text-[2.75rem]"}`}
      >
        {formatClock(remaining)}
      </span>
    </div>
  );
}
