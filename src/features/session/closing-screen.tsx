"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EntryDetails } from "@/features/journal/entry-details";
import { addEntry, type JournalEntry } from "@/features/journal/journal-store";

type ClosingScreenProps = {
  entry: Omit<JournalEntry, "id" | "date">;
  onDone: () => void;
};

export function ClosingScreen({ entry, onDone }: ClosingScreenProps) {
  const [status, setStatus] = useState<"open" | "saved" | "failed">("open");

  return (
    <main className="safe-x safe-top safe-bottom mx-auto flex min-h-dvh w-full max-w-md animate-appear flex-col">
      <div className="flex flex-1 flex-col justify-center gap-10 py-10">
        <div className="text-center">
          <h1 className="text-[1.75rem] leading-snug font-light text-balance">
            En paz me acuesto y me duermo
          </h1>
          <p className="mt-3 text-ash">Salmo 4, 9</p>
        </div>
        <EntryDetails entry={entry} />
      </div>

      <div aria-live="polite">
        {status === "saved" && <p className="pb-5 text-center text-ash">Guardado en tu cuaderno.</p>}
        {status === "failed" && (
          <p className="pb-5 text-center text-ash">
            No se pudo guardar en este dispositivo. Revisa el espacio o si estás en navegación
            privada.
          </p>
        )}
      </div>
      {status === "saved" ? (
        <Button onClick={onDone}>Volver al inicio</Button>
      ) : (
        <>
          <Button onClick={() => setStatus(addEntry(entry) ? "saved" : "failed")}>
            Guardar en el cuaderno
          </Button>
          <Button variant="quiet" onClick={onDone}>
            Terminar sin guardar
          </Button>
        </>
      )}
    </main>
  );
}
