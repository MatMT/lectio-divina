"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { IconButton } from "./icon-button";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
};

/**
 * Panel inferior. El contenido queda montado al cerrarse, para animar la
 * salida y conservar lo escrito.
 */
export function Sheet({ open, onClose, title, children }: SheetProps) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    panel.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    };
  }, [open, onClose]);

  return (
    <div
      inert={!open}
      className={`fixed inset-0 z-20 flex items-end justify-center sm:items-center ${open ? "" : "pointer-events-none"}`}
    >
      <div
        aria-hidden
        onClick={onClose}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${open ? "" : "opacity-0"}`}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className={`safe-bottom relative max-h-[88dvh] w-full max-w-[480px] overflow-y-auto overscroll-contain rounded-t-3xl border border-line max-sm:border-b-0 max-sm:shadow-[0_80px_0_var(--color-ground)] bg-ground px-6 pt-3 outline-none transition duration-300 ease-out sm:rounded-3xl ${open ? "" : "translate-y-8 opacity-0"}`}
      >
        <div className="mb-2 flex items-center justify-between">
          <h2 id={titleId} className="text-lg font-medium">
            {title}
          </h2>
          <IconButton icon={X} label="Cerrar" onClick={onClose} className="-mr-3" />
        </div>
        {children}
      </div>
    </div>
  );
}
