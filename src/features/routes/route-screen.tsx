"use client";

import { ArrowUpDown, Check, Copy, Pencil, Share, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { Segmented } from "@/components/ui/segmented";
import { Sheet } from "@/components/ui/sheet";
import { DurationPicker } from "@/features/setup/duration-picker";
import { RouteProgressLine } from "./route-progress-line";
import { isFinished, type ReadingRoute } from "./route-model";
import { ShareRouteSheet } from "./share-route-sheet";
import { SortableDays } from "./sortable-days";
import {
  followRoute,
  leaveRoute,
  LIBRARY,
  progressOf,
  removeRoute,
  reorderRoute,
  routesStore,
  updateProgress,
} from "./routes-store";

type RouteScreenProps = {
  route: ReadingRoute;
  onBack: () => void;
  /** Lleva al inicio con la ruta ya activa. */
  onFollow: () => void;
  /** Edita la ruta propia, o una copia si es de la biblioteca. */
  onEdit: () => void;
};

export function RouteScreen({ route, onBack, onFollow, onEdit }: RouteScreenProps) {
  const state = routesStore.useStore();
  const [deleting, setDeleting] = useState(false);
  const cancel = useCallback(() => setDeleting(false), []);
  const [sharing, setSharing] = useState(false);
  const [sorting, setSorting] = useState(false);
  const [failed, setFailed] = useState(false);
  const closeShare = useCallback(() => setSharing(false), []);

  const progress = progressOf(state, route);
  const active = state.activeId === route.id;
  const finished = isFinished(route, progress);
  const own = !LIBRARY.some(({ id }) => id === route.id);
  // Terminada, vuelve a empezar desde la primera: ya se puede mover todo.
  const locked = finished ? 0 : progress.day;
  const unit = progress.rhythm === "night" ? "Noche" : "Día";

  function follow(day?: number) {
    followRoute(route, day);
    onFollow();
  }

  return (
    <Screen title={route.name} onBack={onBack} backLabel="Volver a las rutas">
      {route.description && (
        <p className="reading -mt-2 pb-5 text-[1.0625rem] text-muted">{route.description}</p>
      )}

      <RouteProgressLine route={route} progress={progress} />

      <div className="pt-5 pb-7">
        <Button onClick={() => follow()}>
          {active
            ? "Ir a la oración"
            : finished
              ? "Volver a empezar"
              : progress.day > 0
                ? "Retomar esta ruta"
                : "Seguir esta ruta"}
        </Button>
        {active && (
          <Button variant="quiet" onClick={leaveRoute}>
            Dejar de seguirla
          </Button>
        )}
      </div>

      <section className="space-y-5 pb-8">
        <div>
          <h2 className="mb-2 text-[0.9375rem] text-muted">Ritmo</h2>
          <Segmented
            label="Ritmo"
            value={progress.rhythm}
            options={[
              { value: "night", label: "Noches" },
              { value: "day", label: "Días" },
            ]}
            onChange={(rhythm) => updateProgress(route, { rhythm })}
          />
        </div>
        <DurationPicker
          durations={progress.durations}
          onChange={(durations) => updateProgress(route, { durations })}
        />
      </section>

      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h2 className="text-[1.0625rem] font-medium">Lecturas</h2>
        <button
          type="button"
          onClick={() => setSorting(!sorting)}
          className="flex min-h-12 items-center gap-2 text-accent active:opacity-70"
        >
          {sorting ? (
            <Check size="1.25rem" strokeWidth={1.75} aria-hidden />
          ) : (
            <ArrowUpDown size="1.25rem" strokeWidth={1.75} aria-hidden />
          )}
          {sorting ? "Listo" : "Cambiar el orden"}
        </button>
      </div>
      <p className="pb-1 text-[0.9375rem] text-muted">
        {sorting
          ? locked > 0
            ? "Arrastra desde los puntos. Las que ya rezaste se quedan en su lugar."
            : "Arrastra desde los puntos."
          : "Toca una para rezar con ella."}
      </p>
      {failed && (
        <p role="alert" className="reading pb-2 text-[0.9375rem]">
          No se pudo guardar el orden en este dispositivo.
        </p>
      )}
      {sorting ? (
        <SortableDays
          days={route.days}
          locked={locked}
          onMove={(from, to) => setFailed(!reorderRoute(route, from, to))}
        />
      ) : (
        <ol>
          {route.days.map((day, index) => {
            const done = index < progress.day;
            const next = index === progress.day;
            return (
              <li key={index} className="border-b border-line">
                <button
                  type="button"
                  onClick={() => follow(index)}
                  aria-current={next ? "step" : undefined}
                  className="flex w-full items-baseline gap-4 py-3.5 text-left active:opacity-70"
                >
                  <span
                    className={`w-[1.75em] shrink-0 text-right tabular-nums ${next ? "text-accent" : "text-muted"}`}
                  >
                    <span className="sr-only">{unit} </span>
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1 wrap-anywhere">
                    <span className={`block ${done ? "text-muted" : ""}`}>
                      {day.passage || "Lectura libre"}
                    </span>
                    {day.title && (
                      <span className="block text-[0.9375rem] text-muted">{day.title}</span>
                    )}
                  </span>
                  {done && (
                    <Check
                      size="1.25rem"
                      strokeWidth={1.75}
                      className="shrink-0 self-center text-muted"
                      aria-label="Rezada"
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      )}

      <div className="pt-5">
        <button
          type="button"
          onClick={() => setSharing(true)}
          className="flex min-h-14 w-full items-center gap-3 text-accent active:opacity-70"
        >
          <Share size="1.375rem" strokeWidth={1.75} aria-hidden />
          Compartir con link o QR
        </button>
        <button
          type="button"
          onClick={onEdit}
          className="flex min-h-14 w-full items-center gap-3 text-accent active:opacity-70"
        >
          {own ? (
            <Pencil size="1.375rem" strokeWidth={1.75} aria-hidden />
          ) : (
            <Copy size="1.375rem" strokeWidth={1.75} aria-hidden />
          )}
          {own ? "Editar ruta" : "Crear una copia para editar"}
        </button>
        {own && (
          <button
            type="button"
            onClick={() => setDeleting(true)}
            className="flex min-h-14 w-full items-center gap-3 text-muted active:opacity-70"
          >
            <Trash2 size="1.375rem" strokeWidth={1.75} aria-hidden />
            Eliminar ruta
          </button>
        )}
      </div>

      <ShareRouteSheet open={sharing} onClose={closeShare} route={route} />
      <Sheet open={deleting} onClose={cancel} title="¿Eliminar esta ruta?">
        <p className="reading pb-5 text-muted">
          Se borran sus citas y su avance. Lo que guardaste en el cuaderno se conserva.
        </p>
        <Button
          onClick={() => {
            onBack();
            removeRoute(route.id);
          }}
        >
          Eliminar
        </Button>
        <Button variant="quiet" onClick={cancel}>
          Conservar
        </Button>
      </Sheet>
    </Screen>
  );
}
