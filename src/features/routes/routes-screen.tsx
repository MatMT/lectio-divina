"use client";

import { ChevronRight, Link2, Plus, Search } from "lucide-react";
import { useCallback, useState } from "react";
import { Screen } from "@/components/ui/screen";
import { BackupPanel } from "@/features/backup/backup-panel";
import { SourcesLink } from "@/features/welcome/sources";
import { AddLinkSheet } from "./add-link-sheet";
import { dayLabel, isFinished, type Moment, type ReadingRoute } from "./route-model";
import { searchRoutes } from "./route-search";
import { LIBRARY, libraryRoutes, progressOf, routesStore } from "./routes-store";

const MOMENT_LABELS: Record<Moment, string> = {
  night: "Noche",
  morning: "Mañana",
  any: "Cualquier momento",
};

const LENGTHS = [...new Set(LIBRARY.map(({ days }) => days.length))].sort((a, b) => a - b);

type RoutesScreenProps = {
  onBack: () => void;
  onOpen: (id: string) => void;
  onCreate: () => void;
  onToken: (token: string) => void;
};

export function RoutesScreen({ onBack, onOpen, onCreate, onToken }: RoutesScreenProps) {
  const state = routesStore.useStore();
  const [query, setQuery] = useState("");
  const [pasting, setPasting] = useState(false);
  const closePaste = useCallback(() => setPasting(false), []);
  const library = libraryRoutes(state);
  const searching = query.trim() !== "";
  const matches = searching ? searchRoutes([...state.custom, ...library], query) : [];
  const matchedDay = new Map(matches.map(({ route, day }) => [route.id, day]));

  function status(route: ReadingRoute): string | null {
    const progress = progressOf(state, route);
    if (isFinished(route, progress)) return "Completada";
    if (state.activeId === route.id || progress.day > 0) {
      return dayLabel(route, progress.day, progress.rhythm);
    }
    return null;
  }

  function list(title: string, routes: ReadingRoute[], showLength = false) {
    return (
      <section key={title} className="mb-7">
        <h2 className="pb-1 text-[0.9375rem] text-muted">{title}</h2>
        <ul>
          {routes.map((route) => {
            const note = status(route);
            const day = matchedDay.get(route.id) ?? null;
            return (
              <li key={route.id} className="border-b border-line">
                <button
                  type="button"
                  onClick={() => onOpen(route.id)}
                  className="flex w-full items-center gap-3 py-4 text-left active:opacity-70"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-[1.0625rem] font-medium wrap-anywhere">
                      {route.name}
                    </span>
                    <span className="mt-0.5 block text-[0.9375rem] text-muted">
                      {showLength && `${route.days.length} días · `}
                      {MOMENT_LABELS[route.moment]}
                      {note && <span className="text-accent"> · {note}</span>}
                    </span>
                    {day !== null && (
                      <span className="mt-0.5 block text-[0.9375rem] wrap-anywhere">
                        {[route.days[day].passage, route.days[day].title]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    )}
                  </span>
                  <ChevronRight
                    size="1.25rem"
                    strokeWidth={1.75}
                    className="shrink-0 text-muted"
                    aria-hidden
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  return (
    <Screen title="Rutas de lectura" onBack={onBack} backLabel="Volver al inicio">
      <div className="relative mb-7">
        <Search
          size="1.25rem"
          strokeWidth={1.75}
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted"
          aria-hidden
        />
        <input
          type="search"
          value={query}
          maxLength={80}
          autoComplete="off"
          enterKeyHint="search"
          aria-label="Buscar rutas"
          placeholder="Nombre, tema o cita"
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
          className="field pl-[calc(1.25rem+28px)]!"
        />
      </div>
      {searching ? (
        <div aria-live="polite">
          {matches.length > 0 ? (
            list(
              matches.length === 1 ? "1 ruta" : `${matches.length} rutas`,
              matches.map(({ route }) => route),
              true,
            )
          ) : (
            <p className="reading pb-7 text-muted">Ninguna ruta coincide con «{query.trim()}».</p>
          )}
        </div>
      ) : (
        <>
          {state.custom.length > 0 && list("Mis rutas", state.custom, true)}
          {LENGTHS.map((length) =>
            list(
              `${length} días`,
              library.filter(({ days }) => days.length === length),
            ),
          )}
        </>
      )}
      <button
        type="button"
        onClick={onCreate}
        className="flex min-h-14 w-full items-center gap-3 text-accent active:opacity-70"
      >
        <Plus size="1.375rem" strokeWidth={1.75} aria-hidden />
        Crear mi propia ruta
      </button>
      <button
        type="button"
        onClick={() => setPasting(true)}
        className="flex min-h-14 w-full items-center gap-3 text-accent active:opacity-70"
      >
        <Link2 size="1.375rem" strokeWidth={1.75} aria-hidden />
        Agregar desde un link
      </button>
      <SourcesLink label="De dónde salen estas rutas" className="w-full text-left" />
      <BackupPanel />
      <AddLinkSheet open={pasting} onClose={closePaste} onToken={onToken} />
    </Screen>
  );
}
