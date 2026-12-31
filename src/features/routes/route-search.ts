import type { ReadingRoute } from "./route-model.ts";

export type RouteMatch = {
  route: ReadingRoute;
  /** Día que coincide, si lo que coincide es una cita o su título. */
  day: number | null;
};

const MOMENT_WORDS = { night: "noche", morning: "manana", any: "cualquier momento" };

/** Sin tildes ni mayúsculas, para que «isaias» encuentre «Isaías». */
export function normalize(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/** Busca por nombre, descripción, momento, duración, cita o título del día. */
export function searchRoutes(routes: ReadingRoute[], query: string): RouteMatch[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const matches = (text: string) => {
    const target = normalize(text);
    return words.every((word) => target.includes(word));
  };
  return routes.flatMap((route): RouteMatch[] => {
    const about = `${route.name} ${route.description} ${MOMENT_WORDS[route.moment]} ${route.days.length} dias`;
    if (matches(about)) return [{ route, day: null }];
    const day = route.days.findIndex(({ passage, title }) => matches(`${passage} ${title}`));
    return day === -1 ? [] : [{ route, day }];
  });
}
