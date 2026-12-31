import { Download, X } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { installDismissed } from "./install-store";

/** Aviso flotante del inicio. Al cerrarlo no vuelve; queda la opción en el perfil. */
export function InstallBanner({ onInstall }: { onInstall: () => void }) {
  if (installDismissed.useStore()) return null;
  return (
    <div className="pointer-events-auto mb-3 flex items-center rounded-2xl border border-accent/50 bg-surface">
      <button
        type="button"
        onClick={onInstall}
        className="flex min-h-14 min-w-0 flex-1 items-center gap-3 py-2 pl-4 text-left active:opacity-70"
      >
        <Download size="1.5rem" strokeWidth={1.75} className="shrink-0 text-accent" aria-hidden />
        <span className="font-medium">Instalar en tu pantalla de inicio</span>
      </button>
      <IconButton
        icon={X}
        label="Cerrar aviso de instalación"
        onClick={() => installDismissed.set(true)}
        className="text-muted!"
      />
    </div>
  );
}
