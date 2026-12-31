import { dayLabel, type ReadingRoute, type Rhythm } from "@/features/routes/route-model";
import type { ActiveRoute } from "@/features/routes/routes-store";

/** Lo que la persona escribe en el inicio. */
export type PrayerDraft = {
  passage: string;
  intention: string;
  /** Con una ruta activa, reza hoy con otra cita sin avanzar en ella. */
  free: boolean;
};

export const EMPTY_DRAFT: PrayerDraft = { passage: "", intention: "", free: false };

/** Una oración ya decidida: no cambia aunque la ruta avance. */
export type Prayer = {
  passage: string;
  intention: string;
  /** Pregunta de la ruta para este día; se suma a la de Meditatio. */
  question: string;
  /** Pregunta sorteada para cada paso. */
  stepQuestions: string[];
  rhythm: Rhythm;
  durations: number[];
  step: { route: ReadingRoute; index: number; label: string } | null;
};

export function planPrayer(
  draft: PrayerDraft,
  active: ActiveRoute | null,
  durations: number[],
): Omit<Prayer, "stepQuestions"> {
  const intention = draft.intention.trim();
  if (!active || draft.free) {
    return {
      passage: draft.passage.trim(),
      intention,
      question: "",
      rhythm: "night",
      durations,
      step: null,
    };
  }
  const { route, progress } = active;
  const day = route.days[progress.day];
  return {
    passage: day.passage,
    intention,
    question: day.question,
    rhythm: progress.rhythm,
    durations: progress.durations,
    step: {
      route,
      index: progress.day,
      label: `${route.name} · ${dayLabel(route, progress.day, progress.rhythm)}`,
    },
  };
}
