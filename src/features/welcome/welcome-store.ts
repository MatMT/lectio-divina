import { createPersistedStore } from "@/lib/persisted-store";
import { WELCOME_KEY } from "./welcome-model";

export const welcomeStore = createPersistedStore<"pending" | "done">(WELCOME_KEY, "done", (raw) =>
  raw === "pending" ? "pending" : "done",
);

/** Explicación breve bajo cada paso de la oración. */
export const guideStore = createPersistedStore<boolean>(
  "lectio:guide",
  false,
  (raw) => raw === true,
);
