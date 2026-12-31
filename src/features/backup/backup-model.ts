import { parseJournal, type JournalEntry } from "../journal/journal-entry.ts";
import { parseRoutesState, type RoutesState } from "../routes/route-model.ts";

export type AppData = { journal: JournalEntry[]; routes: RoutesState };

const APP = "lectio-divina";

export function serializeBackup(data: AppData, now: Date): string {
  return JSON.stringify({ app: APP, version: 1, exportedAt: now.toISOString(), ...data }, null, 2);
}

/** Devuelve null si el archivo no es una copia de esta app. */
export function parseBackup(text: string): AppData | null {
  try {
    const raw = JSON.parse(text);
    if (raw?.app !== APP) return null;
    return { journal: parseJournal(raw.journal), routes: parseRoutesState(raw.routes) };
  } catch {
    return null;
  }
}

/** El orden y el avance van juntos: con avance propio, se ignora el orden de la copia. */
function mergeOrder(current: RoutesState, incoming: RoutesState): RoutesState["order"] {
  const added = Object.entries(incoming.order).filter(([id]) => !current.progress[id]);
  return { ...Object.fromEntries(added), ...current.order };
}

/**
 * Suma la copia a lo que ya hay. Nunca borra ni reemplaza: si algo existe en
 * los dos lados, se queda lo de este dispositivo.
 */
export function mergeBackup(current: AppData, incoming: AppData) {
  const entryIds = new Set(current.journal.map(({ id }) => id));
  const routeIds = new Set(current.routes.custom.map(({ id }) => id));
  const entries = incoming.journal.filter(({ id }) => !entryIds.has(id));
  const custom = incoming.routes.custom.filter(({ id }) => !routeIds.has(id));
  const data: AppData = {
    journal: [...current.journal, ...entries].sort(
      (a, b) => Date.parse(b.date) - Date.parse(a.date),
    ),
    routes: {
      custom: [...current.routes.custom, ...custom],
      progress: { ...incoming.routes.progress, ...current.routes.progress },
      order: mergeOrder(current.routes, incoming.routes),
      activeId: current.routes.activeId ?? incoming.routes.activeId,
    },
  };
  return { data, addedEntries: entries.length, addedRoutes: custom.length };
}
