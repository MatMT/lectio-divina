import { ListOrdered, PenLine } from "lucide-react";
import { RowButton } from "@/components/ui/row-button";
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
      className="rounded-3xl border border-line/60 bg-surface px-6 pt-8 pb-1 text-center"
    >
      <p className="text-[0.9375rem] text-muted wrap-anywhere">{route.name}</p>
      <h2 className="mt-3 text-[1.75rem] leading-tight font-semibold tracking-tight text-balance wrap-anywhere">
        {day.passage || "Lectura libre"}
      </h2>
      {day.title && <p className="reading mt-1.5 text-[1.0625rem]">{day.title}</p>}
      <div className="mt-8">
        <RouteProgressLine route={route} progress={progress} />
      </div>
      <div className="mt-5 divide-y divide-line border-t border-line">
        <RowButton icon={ListOrdered} label="Ver y ordenar las lecturas" onClick={onOpenRoute} />
        <RowButton icon={PenLine} label="Orar con otra cita esta vez" onClick={onUseOther} />
      </div>
    </section>
  );
}
