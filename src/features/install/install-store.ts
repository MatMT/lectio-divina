import { useSyncExternalStore } from "react";
import { createPersistedStore } from "@/lib/persisted-store";

/**
 * prompt: el navegador ofrece instalar con un toque (Chrome, Edge, Samsung).
 * ios / android: solo se puede desde el menú, así que se muestran los pasos.
 */
export type InstallWay = "prompt" | "ios" | "android";

type InstallPromptEvent = Event & { prompt: () => Promise<unknown> };

let promptEvent: InstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    promptEvent = event as InstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    installed = true;
    promptEvent = null;
    notify();
  });
}

/** null si ya está instalada o si este navegador no puede instalarla. */
function installWay(): InstallWay | null {
  const standalone =
    matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (installed || standalone) return null;
  if (promptEvent) return "prompt";
  const agent = navigator.userAgent;
  // El iPad se presenta como Mac; lo delata la pantalla táctil.
  if (/iPhone|iPad|iPod/.test(agent) || (/Mac/.test(agent) && navigator.maxTouchPoints > 1)) {
    return "ios";
  }
  return /Android/.test(agent) ? "android" : null;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useInstallWay(): InstallWay | null {
  return useSyncExternalStore(subscribe, installWay, () => null);
}

/** Abre el cuadro del navegador. Solo sirve una vez; si se rechaza, avisará de nuevo. */
export async function openInstallPrompt() {
  const event = promptEvent;
  if (!event) return;
  promptEvent = null;
  await event.prompt().catch(() => {});
  notify();
}

/** True cuando la persona cerró el aviso del inicio. */
export const installDismissed = createPersistedStore<boolean>(
  "lectio:install-dismissed",
  false,
  (raw) => raw === true,
);
