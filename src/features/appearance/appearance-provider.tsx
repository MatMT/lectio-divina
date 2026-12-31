"use client";

import { ALargeSmall } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { AppearanceSheet } from "./appearance-sheet";
import { applyAppearance } from "./appearance-model";
import { appearanceStore } from "./appearance-store";

const OpenSheet = createContext<() => void>(() => {});

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const appearance = appearanceStore.useStore();
  const [open, setOpen] = useState(false);
  const show = useCallback(() => setOpen(true), []);
  const hide = useCallback(() => setOpen(false), []);

  useEffect(() => {
    // En el primer render el valor aún es el de fábrica; se aplica el guardado.
    applyAppearance(appearanceStore.get());
  }, [appearance]);

  return (
    <OpenSheet value={show}>
      {children}
      <AppearanceSheet open={open} onClose={hide} appearance={appearance} />
    </OpenSheet>
  );
}

/** Acceso rápido «Aa». */
export function AppearanceButton({ className }: { className?: string }) {
  const open = useContext(OpenSheet);
  return (
    <IconButton
      icon={ALargeSmall}
      label="Tamaño de letra y tema"
      onClick={open}
      className={className}
    />
  );
}
