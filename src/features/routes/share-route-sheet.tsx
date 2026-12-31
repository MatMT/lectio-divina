"use client";

import { Copy, Share } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { encode } from "uqr";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { encodeRoute, MAX_QR_LINK, routeLink } from "./route-link";
import type { ReadingRoute } from "./route-model";
import { LIBRARY, routesStore } from "./routes-store";

type ShareRouteSheetProps = { open: boolean; onClose: () => void; route: ReadingRoute };

export function ShareRouteSheet({ open, onClose, route }: ShareRouteSheetProps) {
  const [link, setLink] = useState("");
  const [status, setStatus] = useState("");

  useEffect(() => {
    if (!open) return;
    let stale = false;
    // Con otro orden viaja entera, para que llegue como se ve aquí.
    const original =
      LIBRARY.some(({ id }) => id === route.id) && !routesStore.get().order[route.id];
    encodeRoute(route, original).then(
      (token) => {
        if (stale) return;
        setStatus("");
        setLink(routeLink(location.origin + location.pathname, token));
      },
      () => !stale && setStatus("No se pudo crear el link en este navegador."),
    );
    return () => {
      stale = true;
    };
  }, [open, route]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setStatus("Link copiado.");
    } catch {
      setStatus("No se pudo copiar el link.");
    }
  }

  async function share() {
    if (!navigator.share) return copy();
    try {
      await navigator.share({ title: route.name, url: link });
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) await copy();
    }
  }

  return (
    <Sheet open={open} onClose={onClose} title="Compartir ruta">
      {link && link.length <= MAX_QR_LINK && (
        <>
          <QrCode text={link} label={`Código QR de ${route.name}`} />
          <p className="reading pt-3 text-center text-[0.9375rem] text-muted">
            Quien lo escanee con la cámara recibe la ruta completa.
          </p>
        </>
      )}
      {link.length > MAX_QR_LINK && (
        <p className="reading py-3 text-muted">
          Esta ruta tiene demasiado texto para un QR. Compártela con el link.
        </p>
      )}
      <p role="status" className="min-h-[1.5em] py-2 text-center text-[0.9375rem] text-muted">
        {status}
      </p>
      <Button onClick={share} disabled={!link} className="flex items-center justify-center gap-3">
        <Share size="1.375rem" strokeWidth={1.75} aria-hidden />
        Compartir link
      </Button>
      <Button
        variant="quiet"
        onClick={copy}
        disabled={!link}
        className="flex items-center justify-center gap-3"
      >
        <Copy size="1.25rem" strokeWidth={1.75} aria-hidden />
        Copiar link
      </Button>
    </Sheet>
  );
}

/** Siempre negro sobre blanco: en los temas de color algunas cámaras no lo leen. */
function QrCode({ text, label }: { text: string; label: string }) {
  const { path, size } = useMemo(() => {
    const { data, size } = encode(text, { ecc: "L", border: 4 });
    const path = data
      .flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : "")))
      .join("");
    return { path, size };
  }, [text]);
  return (
    <svg
      role="img"
      aria-label={label}
      viewBox={`0 0 ${size} ${size}`}
      shapeRendering="crispEdges"
      className="mx-auto mt-2 w-full max-w-[300px] rounded-2xl bg-white"
    >
      <path d={path} fill="#000" />
    </svg>
  );
}
