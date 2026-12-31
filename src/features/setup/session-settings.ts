import { createPersistedStore } from "@/lib/persisted-store";
import { STEPS } from "@/features/session/steps";
import { clampMinutes, DEFAULT_TOTAL, distribute } from "./durations";

const DEFAULTS = distribute(DEFAULT_TOTAL);

/** Minutos de cada paso; se recuerdan para la noche siguiente. */
export const durationSettings = createPersistedStore<number[]>(
  "lectio:durations",
  DEFAULTS,
  (raw) =>
    Array.isArray(raw) &&
    raw.length === STEPS.length &&
    raw.every((value) => Number.isFinite(value))
      ? raw.map(clampMinutes)
      : DEFAULTS,
);
