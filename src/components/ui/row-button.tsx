import { ChevronRight, type LucideIcon } from "lucide-react";

type RowButtonProps = { icon: LucideIcon; label: string; value?: string; onClick: () => void };

/** Fila que lleva a otra pantalla o abre un panel. */
export function RowButton({ icon: Icon, label, value, onClick }: RowButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-16 w-full items-center gap-3 py-2 text-left active:opacity-70"
    >
      <Icon size="1.375rem" strokeWidth={1.75} className="shrink-0 text-accent" aria-hidden />
      <span className="flex-1">{label}</span>
      {value && <span className="text-right text-muted">{value}</span>}
      <ChevronRight size="1.25rem" strokeWidth={1.75} className="shrink-0 text-muted" aria-hidden />
    </button>
  );
}
