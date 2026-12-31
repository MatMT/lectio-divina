"use client";

import { useEffect } from "react";

/** Registra el modo sin conexión. En desarrollo no existe, para no servir caché vieja. */
export function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
  }, []);
  return null;
}
