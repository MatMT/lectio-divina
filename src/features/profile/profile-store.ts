import { createPersistedStore } from "@/lib/persisted-store";

/** Datos opcionales de quien reza. Solo viven en este dispositivo. */
export type Profile = { name: string; age: number | null };

export const MAX_NAME = 30;

export function parseAge(value: unknown): number | null {
  const age = typeof value === "string" && value.trim() ? Number(value) : value;
  return typeof age === "number" && Number.isInteger(age) && age >= 1 && age <= 120 ? age : null;
}

export const profileStore = createPersistedStore<Profile>(
  "lectio:profile",
  { name: "", age: null },
  (raw) => {
    const { name, age } = (raw ?? {}) as Record<string, unknown>;
    return {
      name: typeof name === "string" ? name.slice(0, MAX_NAME) : "",
      age: parseAge(age),
    };
  },
);
