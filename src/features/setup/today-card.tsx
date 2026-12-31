import { RouteProgressLine } from "@/features/routes/route-progress-line";
import type { ActiveRoute } from "@/features/routes/routes-store";

type TodayCardProps = { active: ActiveRoute; onOpenRoute: () => void; onUseOther: () => void };

/** La lectura que toca hoy según la ruta activa. */
export function TodayCard({ active, onOpenRoute, onUseOther }: TodayCardProps) {
  const { route, progress } = active;
  const day = route.days[progress.day];
  return (
    <section
      aria-label="Lectura de hoy"
      className="rounded-3xl border border-line/60 bg-surface px-6 pt-8 pb-3 text-center"
    >
      <p className="text-[0.9375rem] text-muted wrap-anywhere">{route.name}</p>
      <h2 className="mt-3 text-[1.75rem] leading-tight font-semibold tracking-tight text-balance wrap-anywhere">
        {day.passage || "Lectura libre"}
      </h2>
      {day.title && <p className="reading mt-1.5 text-[1.0625rem]">{day.title}</p>}
      <div className="mt-8">
        <RouteProgressLine route={route} progress={progress} />
      </div>
      <div className="mt-4 flex flex-wrap justify-between gap-x-4 text-[0.9375rem] text-accent">
        <button type="button" onClick={onOpenRoute} className="min-h-12 active:opacity-70">
          Ver la ruta
        </button>
        <button type="button" onClick={onUseOther} className="min-h-12 active:opacity-70">
          Usar otra cita
        </button>
      </div>
    </section>
  );
}
