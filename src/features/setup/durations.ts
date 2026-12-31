export const MIN_MINUTES = 1;
export const MAX_MINUTES = 60;
export const TOTAL_PRESETS = [10, 15, 20, 30] as const;
export const DEFAULT_TOTAL = 20;

/** Peso de cada paso al repartir una duración total. */
const WEIGHTS = [0.2, 0.25, 0.2, 0.25, 0.1];

/** Reparte minutos enteros entre los 5 pasos; la suma siempre da el total. */
export function distribute(total: number): number[] {
  const exact = WEIGHTS.map((weight) => weight * total);
  const minutes = exact.map((value) => Math.max(MIN_MINUTES, Math.floor(value)));
  const byRemainder = exact
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest);
  let missing = total - totalMinutes(minutes);
  for (let i = 0; missing > 0; i = (i + 1) % byRemainder.length, missing--) {
    minutes[byRemainder[i].index]++;
  }
  return minutes;
}

export function totalMinutes(durations: readonly number[]): number {
  return durations.reduce((sum, minutes) => sum + minutes, 0);
}

export function clampMinutes(value: number): number {
  return Math.min(MAX_MINUTES, Math.max(MIN_MINUTES, Math.round(value)));
}
