import { dayLabel, isFinished, type ReadingRoute, type RouteProgress } from "./route-model";

type RouteProgressLineProps = { route: ReadingRoute; progress: RouteProgress };

/** Indicador sereno: dónde vas, sin rachas ni fechas perdidas. */
export function RouteProgressLine({ route, progress }: RouteProgressLineProps) {
  const position = Math.min(progress.day + 1, route.days.length);
  return (
    <div>
      <p className="text-[0.9375rem] text-muted">
        {isFinished(route, progress)
          ? "Ruta completada"
          : dayLabel(route, progress.day, progress.rhythm)}
      </p>
      <div className="mt-2 h-0.5 overflow-hidden rounded-full bg-line" aria-hidden>
        <div
          className="h-full rounded-full bg-accent transition-[width] duration-700"
          style={{ width: `${(position / route.days.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
