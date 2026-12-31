import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { AppearanceButton } from "@/features/appearance/appearance-provider";

type ScreenProps = {
  title: string;
  onBack: () => void;
  backLabel?: string;
  children: ReactNode;
};

/** Pantalla secundaria: volver con texto, ajustes de lectura y un título grande. */
export function Screen({ title, onBack, backLabel = "Volver", children }: ScreenProps) {
  return (
    <main className="safe-x safe-top safe-bottom mx-auto min-h-dvh w-full max-w-lg animate-appear">
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="-ml-2 flex min-h-12 min-w-0 items-center gap-1 pr-3 text-left text-accent active:opacity-70"
        >
          <ChevronLeft size="1.5rem" strokeWidth={1.75} className="shrink-0" aria-hidden />
          {backLabel}
        </button>
        <AppearanceButton className="-mr-3" />
      </header>
      <h1 className="pt-3 pb-5 text-[1.75rem] leading-tight font-semibold tracking-tight text-balance wrap-anywhere">
        {title}
      </h1>
      {children}
    </main>
  );
}
