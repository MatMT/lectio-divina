import { useEffect } from "react";

/**
 * Mantiene la pantalla encendida mientras `active` sea true.
 * El sistema suelta el bloqueo al ocultar la página, así que se vuelve a pedir
 * al regresar. Si el navegador no lo soporta, no hace nada.
 */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let pending = false;
    let disposed = false;

    async function acquire() {
      if (disposed || pending || document.visibilityState !== "visible") return;
      if (lock && !lock.released) return;
      pending = true;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (disposed) void next.release();
        else lock = next;
      } catch {
        // Batería baja o permiso denegado: se reintenta con el siguiente toque.
      } finally {
        pending = false;
      }
    }

    void acquire();
    document.addEventListener("visibilitychange", acquire);
    document.addEventListener("click", acquire);
    return () => {
      disposed = true;
      document.removeEventListener("visibilitychange", acquire);
      document.removeEventListener("click", acquire);
      void lock?.release().catch(() => {});
    };
  }, [active]);
}
