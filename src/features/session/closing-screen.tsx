"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EntryDetails } from "@/features/journal/entry-details";
import { addEntry } from "@/features/journal/journal-store";
import type { Prayer } from "@/features/setup/prayer";

const VERSES = {
  night: { text: "En paz me acuesto y me duermo", source: "Salmo 4, 9" },
  day: { text: "Este es el día que hizo el Señor", source: "Salmo 118, 24" },
};

type ClosingScreenProps = { prayer: Prayer; commitment: string; onDone: () => void };

export function ClosingScreen({ prayer, commitment, onDone }: ClosingScreenProps) {
  const [status, setStatus] = useState<"open" | "saved" | "failed">("open");
  const { passage, intention, rhythm, step } = prayer;
  const verse = VERSES[rhythm];
  const entry = { passage, intention, commitment, ...(step && { route: step.label }) };
  const completed = step !== null && step.index === step.route.days.length - 1;

  return (
    <main className="safe-x safe-top safe-bottom mx-auto flex min-h-dvh w-full max-w-md animate-appear flex-col">
      <div className="flex flex-1 flex-col justify-center gap-10 py-10">
        <div className="text-center">
          <h1 className="text-[1.75rem] leading-snug font-light text-balance">{verse.text}</h1>
          <p className="mt-3 text-muted">{verse.source}</p>
          {completed && (
            <p className="reading mt-6 text-accent">Has llegado al final de esta ruta.</p>
          )}
        </div>
        <EntryDetails entry={entry} />
      </div>

      <div aria-live="polite">
        {status === "saved" && (
          <p className="pb-5 text-center text-muted">Guardado en tu cuaderno.</p>
        )}
        {status === "failed" && (
          <p className="reading pb-5 text-center text-muted">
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
