import { formatClock } from "@/lib/format";

const RADIUS = 98;

type TimerRingProps = { remaining: number; total: number; compact?: boolean };

/** Ocupa el espacio que deja el texto: con letra grande, el círculo se encoge. */
export function TimerRing({ remaining, total, compact = false }: TimerRingProps) {
  return (
    <div className={`relative w-full ${compact ? "h-32 shrink-0" : "max-h-60 min-h-36 flex-1"}`}>
      <div
        role="timer"
        aria-label={`Quedan ${formatClock(remaining)}`}
        className="@container absolute inset-y-0 left-1/2 grid aspect-square -translate-x-1/2 place-items-center"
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
            className={`stroke-accent transition-[stroke-dashoffset] duration-300 ease-linear ${remaining === 0 ? "opacity-0" : ""}`}
          />
        </svg>
        <span
          className={`font-light text-muted tabular-nums ${compact ? "text-[min(1.5rem,26cqw)]" : "text-[min(2.75rem,26cqw)]"}`}
        >
          {formatClock(remaining)}
        </span>
      </div>
    </div>
  );
}
