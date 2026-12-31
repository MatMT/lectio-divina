import { useSyncExternalStore } from "react";

/**
 * Estado pequeño guardado en localStorage. Si el navegador lo bloquea
 * (navegación privada, almacenamiento lleno), sigue funcionando en memoria.
 */
export function createPersistedStore<T>(
  key: string,
  fallback: T,
  parse: (raw: unknown) => T,
) {
  let cache: T | undefined;
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach((listener) => listener());

  function get(): T {
    if (cache === undefined) {
      try {
        const raw = localStorage.getItem(key);
        cache = raw === null ? fallback : parse(JSON.parse(raw));
      } catch {
        cache = fallback;
      }
    }
    return cache;
  }

  /** Devuelve false si no se pudo escribir en el dispositivo. */
  function set(value: T): boolean {
    cache = value;
    let saved = true;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      saved = false;
    }
    notify();
    return saved;
  }

  function onStorage(event: StorageEvent) {
    if (event.key !== key && event.key !== null) return;
    cache = undefined;
    notify();
  }

  function subscribe(listener: () => void) {
    if (listeners.size === 0) window.addEventListener("storage", onStorage);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (listeners.size === 0) window.removeEventListener("storage", onStorage);
    };
  }

  function useStore(): T {
    return useSyncExternalStore(subscribe, get, () => fallback);
  }

  return { get, set, useStore };
}
