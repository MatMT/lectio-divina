"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import type { ReadingRoute } from "./route-model";
import { routeLink } from "./route-link";
import { saveRoute } from "./routes-store";

type ReceivedRouteScreenProps = {
  /** null si el link venía incompleto o dañado. */
  route: ReadingRoute | null;
  token: string;
  onClose: () => void;
  onSaved: (id: string) => void;
};

/** iPhone o iPad en Safari: la app instalada guarda sus datos aparte. */
function inTouchBrowser() {
  return (
    matchMedia("(pointer: coarse)").matches && !matchMedia("(display-mode: standalone)").matches
  );
}

export function ReceivedRouteScreen({ route, token, onClose, onSaved }: ReceivedRouteScreenProps) {
  const [status, setStatus] = useState("");

  if (!route) {
    return (
      <Screen title="No se pudo abrir la ruta" onBack={onClose} backLabel="Volver a las rutas">
        <p className="reading pb-6 text-muted">
          El link está incompleto o dañado. Pide que te lo envíen de nuevo.
        </p>
        <Button onClick={onClose}>Ver las rutas</Button>
      </Screen>
    );
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(routeLink(location.origin + location.pathname, token));
      setStatus("Link copiado.");
    } catch {
      setStatus("No se pudo copiar el link.");
    }
  }

  return (
    <Screen title={route.name} onBack={onClose} backLabel="Volver a las rutas">
      <p className="reading -mt-2 pb-5 text-[1.0625rem] text-muted">
        {route.description || "Te compartieron esta ruta de lectura."}
      </p>
      <Button
        onClick={() =>
          saveRoute(route)
            ? onSaved(route.id)
            : setStatus("No se pudo guardar en este dispositivo.")
        }
      >
        Guardar en mis rutas
      </Button>
      <Button variant="quiet" onClick={onClose}>
        Ahora no
      </Button>
      <p role="status" className="min-h-[1.5em] text-center text-[0.9375rem] text-muted">
        {status}
      </p>
      {inTouchBrowser() && (
        <div className="mb-4 border-y border-line py-3">
          <p className="reading text-[0.9375rem] text-muted">
            Si tienes Lectio en tu pantalla de inicio, copia el link y pégalo allí, en Rutas de
            lectura.
          </p>
          <button type="button" onClick={copy} className="min-h-12 text-accent active:opacity-70">
            Copiar link
          </button>
        </div>
      )}
      <ol>
        {route.days.map((day, index) => (
          <li key={index} className="flex items-baseline gap-4 border-b border-line py-3.5">
            <span className="w-[1.75em] shrink-0 text-right text-muted tabular-nums">
              {index + 1}
            </span>
            <span className="min-w-0 flex-1 wrap-anywhere">
              <span className="block">{day.passage || "Lectura libre"}</span>
              {day.title && <span className="block text-[0.9375rem] text-muted">{day.title}</span>}
            </span>
          </li>
        ))}
      </ol>
    </Screen>
  );
}
