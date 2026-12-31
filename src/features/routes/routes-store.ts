import { createPersistedStore } from "@/lib/persisted-store";
import library from "./library.json";
import {
  applyOrder,
  completeDay,
  defaultProgress,
  deleteRoute,
  EMPTY_ROUTES,
  isFinished,
  moveDay,
  parseRoutesState,
  upsertRoute,
  type ReadingRoute,
  type RouteProgress,
  type RoutesState,
} from "./route-model";

export const LIBRARY = library as ReadingRoute[];

export const routesStore = createPersistedStore<RoutesState>(
  "lectio:routes",
  EMPTY_ROUTES,
  parseRoutesState,
);

/** La biblioteca, con el orden que la persona haya elegido. */
export function libraryRoutes(state: RoutesState): ReadingRoute[] {
  return LIBRARY.map((route) => applyOrder(route, state.order[route.id]));
}

export function findRoute(state: RoutesState, id: string | null): ReadingRoute | null {
  if (id === null) return null;
  return [...libraryRoutes(state), ...state.custom].find((route) => route.id === id) ?? null;
}

export function progressOf(state: RoutesState, route: ReadingRoute): RouteProgress {
  return state.progress[route.id] ?? defaultProgress(route);
}

export type ActiveRoute = { route: ReadingRoute; progress: RouteProgress };

export function activeRoute(state: RoutesState): ActiveRoute | null {
  const route = findRoute(state, state.activeId);
  if (!route) return null;
  const progress = progressOf(state, route);
  return isFinished(route, progress) ? null : { route, progress };
}

export function updateProgress(route: ReadingRoute, patch: Partial<RouteProgress>) {
  const state = routesStore.get();
  const next = { ...progressOf(state, route), ...patch };
  routesStore.set({ ...state, progress: { ...state.progress, [route.id]: next } });
}

/** Activa la ruta, si se quiere en un día concreto. Si ya se había terminado, vuelve a empezar. */
export function followRoute(route: ReadingRoute, day?: number) {
  const progress = progressOf(routesStore.get(), route);
  updateProgress(route, { day: day ?? (isFinished(route, progress) ? 0 : progress.day) });
  routesStore.set({ ...routesStore.get(), activeId: route.id });
}

export function leaveRoute() {
  routesStore.set({ ...routesStore.get(), activeId: null });
}

export function markDayDone(route: ReadingRoute, index: number) {
  routesStore.set(completeDay(routesStore.get(), route, index));
}

/** Devuelve false si el dispositivo no lo guardó. */
export function reorderRoute(route: ReadingRoute, from: number, to: number): boolean {
  return routesStore.set(moveDay(routesStore.get(), route, from, to));
}

/** Devuelve false si el dispositivo no la guardó. */
export function saveRoute(route: ReadingRoute): boolean {
  return routesStore.set(upsertRoute(routesStore.get(), route));
}

export function removeRoute(id: string) {
  routesStore.set(deleteRoute(routesStore.get(), id));
}

export function newRouteId(): string {
  return `propia-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
