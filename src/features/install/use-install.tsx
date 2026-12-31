"use client";

import { useCallback, useState } from "react";
import { InstallSheet } from "./install-sheet";
import { openInstallPrompt, useInstallWay } from "./install-store";

/** Instalar con un toque donde se puede; donde no, un panel con los pasos. */
export function useInstall() {
  const way = useInstallWay();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  return {
    available: way !== null,
    start: () => {
      if (way === "prompt") void openInstallPrompt();
      else setOpen(true);
    },
    sheet: <InstallSheet open={open} onClose={close} android={way === "android"} />,
  };
}
