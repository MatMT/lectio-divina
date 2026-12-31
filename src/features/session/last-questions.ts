import { createPersistedStore } from "@/lib/persisted-store";

/** Preguntas de la última oración, para no repetirlas en la siguiente. */
export const lastQuestions = createPersistedStore<string[]>("lectio:questions", [], (raw) =>
  Array.isArray(raw) ? raw.filter((item) => typeof item === "string").slice(0, 5) : [],
);
