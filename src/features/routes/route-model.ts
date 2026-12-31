import { clampMinutes, DEFAULT_TOTAL, distribute } from "../setup/durations.ts";

/** Lógica pura de las rutas de lectura: sin React ni almacenamiento. */

export type Rhythm = "night" | "day";
export type Moment = "night" | "morning" | "any";

export type RouteDay = { title: string; passage: string; question: string };

export type ReadingRoute = {
  id: string;
  name: string;
  description: string;
  moment: Moment;
  days: RouteDay[];
};

export type RouteProgress = {
  /** Días completados; también es el índice del próximo. */
  day: number;
  rhythm: Rhythm;
  durations: number[];
};

export type RoutesState = {
  custom: ReadingRoute[];
  progress: Record<string, RouteProgress>;
  activeId: string | null;
  /** Orden elegido para rutas de la biblioteca: posiciones originales de sus días. */
  order: Record<string, number[]>;
};

export const EMPTY_ROUTES: RoutesState = { custom: [], progress: {}, activeId: null, order: {} };
export const MAX_DAYS = 60;
export const EMPTY_DAY: RouteDay = { title: "", passage: "", question: "" };
export const LIMITS = { name: 60, description: 200, title: 80, passage: 80, question: 240 };

const ID = /^[a-z0-9-]{1,64}$/;

export function defaultProgress(route: ReadingRoute): RouteProgress {
  return {
    day: 0,
    rhythm: route.moment === "night" ? "night" : "day",
    durations: distribute(DEFAULT_TOTAL),
  };
}

export function isFinished(route: ReadingRoute, progress: RouteProgress): boolean {
  return progress.day >= route.days.length;
}

/** "Noche 3 de 7" o "Día 3 de 7". */
export function dayLabel(route: ReadingRoute, index: number, rhythm: Rhythm): string {
  return `${rhythm === "night" ? "Noche" : "Día"} ${index + 1} de ${route.days.length}`;
}

export function countLabel(count: number, rhythm: Rhythm): string {
  const unit = rhythm === "night" ? "noche" : "día";
  return `${count} ${unit}${count === 1 ? "" : "s"}`;
}

/**
 * Convierte una lista pegada (una cita por línea) en citas limpias. Quita
 * viñetas y numeración, sin tocar libros que empiezan con número ("1 Reyes 19").
 */
export function parsePassageList(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) =>
      line
        .trim()
        .replace(/^[-*•–—]\s*/, "")
        .replace(/^(?:d[ií]a|noche)\s*\d+\s*[:.)\-–—]*\s*/i, "")
        .replace(/^\d+\s*[.):]\s+/, "")
        .trim()
        .slice(0, LIMITS.passage),
    )
    .filter(Boolean)
    .slice(0, MAX_DAYS);
}

const text = (value: unknown, limit: number) =>
  typeof value === "string" ? value.slice(0, limit) : "";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export function parseRoute(raw: unknown): ReadingRoute | null {
  if (!isRecord(raw) || typeof raw.id !== "string" || !ID.test(raw.id)) return null;
  const name = text(raw.name, LIMITS.name).trim();
  if (!name || !Array.isArray(raw.days)) return null;
  const days = raw.days
    .filter(isRecord)
    .slice(0, MAX_DAYS)
    .map((day) => ({
      title: text(day.title, LIMITS.title),
      passage: text(day.passage, LIMITS.passage),
      question: text(day.question, LIMITS.question),
    }));
  if (days.length === 0) return null;
  const moment = raw.moment === "night" || raw.moment === "morning" ? raw.moment : "any";
  return { id: raw.id, name, description: text(raw.description, LIMITS.description), moment, days };
}

function parseProgress(raw: unknown): RouteProgress | null {
  if (!isRecord(raw)) return null;
  const { day, rhythm, durations } = raw;
  const valid =
    Array.isArray(durations) &&
    durations.length === 5 &&
    durations.every((value) => Number.isFinite(value));
  return {
    day: Number.isInteger(day) ? Math.min(MAX_DAYS, Math.max(0, day as number)) : 0,
    rhythm: rhythm === "day" ? "day" : "night",
    durations: valid ? (durations as number[]).map(clampMinutes) : distribute(DEFAULT_TOTAL),
  };
}

export function parseRoutesState(raw: unknown): RoutesState {
  if (!isRecord(raw)) return EMPTY_ROUTES;
  const seen = new Set<string>();
  const custom = (Array.isArray(raw.custom) ? raw.custom : [])
    .map(parseRoute)
    .filter((route): route is ReadingRoute => {
      if (!route || seen.has(route.id)) return false;
      seen.add(route.id);
      return true;
    });
  const progress: RoutesState["progress"] = {};
  if (isRecord(raw.progress)) {
    for (const [id, value] of Object.entries(raw.progress)) {
      const parsed = ID.test(id) ? parseProgress(value) : null;
      if (parsed) progress[id] = parsed;
    }
  }
  const order: RoutesState["order"] = {};
  if (isRecord(raw.order)) {
    for (const [id, value] of Object.entries(raw.order)) {
      if (ID.test(id) && Array.isArray(value) && isPermutation(value)) order[id] = value;
    }
  }
  const activeId = typeof raw.activeId === "string" && ID.test(raw.activeId) ? raw.activeId : null;
  return { custom, progress, activeId, order };
}

function isPermutation(order: unknown[]): order is number[] {
  return order.length <= MAX_DAYS && order.every((_, index) => order.includes(index));
}

/** La ruta con el orden elegido. Si la ruta cambió de largo, vuelve al original. */
export function applyOrder(route: ReadingRoute, order: number[] | undefined): ReadingRoute {
  if (order?.length !== route.days.length) return route;
  return { ...route, days: order.map((index) => route.days[index]) };
}

function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = [...items];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Mueve un día. Las rutas propias cambian ellas mismas; las demás guardan solo su orden. */
export function moveDay(
  state: RoutesState,
  route: ReadingRoute,
  from: number,
  to: number,
): RoutesState {
  if (state.custom.some(({ id }) => id === route.id)) {
    return upsertRoute(state, { ...route, days: moveItem(route.days, from, to) });
  }
  const saved = state.order[route.id];
  const current = saved?.length === route.days.length ? saved : route.days.map((_, i) => i);
  const next = moveItem(current, from, to);
  const order = { ...state.order, [route.id]: next };
  if (next.every((value, index) => value === index)) delete order[route.id];
  return { ...state, order };
}

/** Marca un día como hecho. Al terminar el último, la ruta deja de estar activa. */
export function completeDay(state: RoutesState, route: ReadingRoute, index: number): RoutesState {
  const current = state.progress[route.id] ?? defaultProgress(route);
  const day = index + 1;
  const finished = day >= route.days.length;
  return {
    ...state,
    progress: { ...state.progress, [route.id]: { ...current, day } },
    activeId: finished && state.activeId === route.id ? null : state.activeId,
  };
}

/** Guarda una ruta propia y ajusta el progreso si ahora tiene menos días. */
export function upsertRoute(state: RoutesState, route: ReadingRoute): RoutesState {
  const exists = state.custom.some(({ id }) => id === route.id);
  const custom = exists
    ? state.custom.map((item) => (item.id === route.id ? route : item))
    : [...state.custom, route];
  const progress = state.progress[route.id];
  if (!progress || progress.day < route.days.length) return { ...state, custom };
  return {
    ...state,
    custom,
    progress: { ...state.progress, [route.id]: { ...progress, day: route.days.length } },
    activeId: state.activeId === route.id ? null : state.activeId,
  };
}

export function deleteRoute(state: RoutesState, id: string): RoutesState {
  const progress = { ...state.progress };
  delete progress[id];
  return {
    ...state,
    custom: state.custom.filter((route) => route.id !== id),
    progress,
    activeId: state.activeId === id ? null : state.activeId,
  };
}
