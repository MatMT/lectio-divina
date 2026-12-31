import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { AppearanceButton } from "@/features/appearance/appearance-provider";
import { IconButton } from "./icon-button";

type ScreenProps = {
  title: string;
  onBack: () => void;
  backLabel?: string;
  children: ReactNode;
};

/** Pantalla secundaria: volver, ajustes de lectura y un título grande. */
export function Screen({ title, onBack, backLabel = "Volver", children }: ScreenProps) {
  return (
    <main className="safe-x safe-top safe-bottom mx-auto min-h-dvh w-full max-w-lg animate-appear">
      <header className="flex items-center justify-between">
        <IconButton icon={ChevronLeft} label={backLabel} onClick={onBack} className="-ml-3" />
        <AppearanceButton className="-mr-3" />
      </header>
      <h1 className="pt-3 pb-5 text-[1.75rem] leading-tight font-semibold tracking-tight text-balance wrap-anywhere">
        {title}
      </h1>
      {children}
    </main>
  );
}
