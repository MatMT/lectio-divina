"use client";

import { ChevronLeft, Trash2 } from "lucide-react";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Sheet } from "@/components/ui/sheet";
import { formatDate } from "@/lib/format";
import { EntryDetails } from "./entry-details";
import { removeEntry, useJournal } from "./journal-store";

export function JournalScreen({ onBack }: { onBack: () => void }) {
  const entries = useJournal();
  const [deleting, setDeleting] = useState<string | null>(null);
  const cancel = useCallback(() => setDeleting(null), []);

  return (
    <main className="safe-x safe-top safe-bottom mx-auto min-h-dvh w-full max-w-md animate-appear">
      <header className="flex items-center gap-1 pb-4">
        <IconButton icon={ChevronLeft} label="Volver al inicio" onClick={onBack} className="-ml-3" />
        <h1 className="text-xl font-medium">Cuaderno espiritual</h1>
      </header>

      {entries.length === 0 ? (
        <p className="pt-10 text-ash">
          Aquí aparecerán las oraciones que guardes al terminar. Se quedan solo en este dispositivo.
        </p>
      ) : (
        <ul>
          {entries.map((entry) => (
            <li key={entry.id} className="border-b border-line py-4">
              <div className="flex items-center justify-between">
                <time dateTime={entry.date} className="text-[0.9375rem] text-amber">
                  {formatDate(entry.date)}
                </time>
                <IconButton
                  icon={Trash2}
                  label={`Eliminar la entrada del ${formatDate(entry.date)}`}
                  onClick={() => setDeleting(entry.id)}
                  className="-mr-3"
                />
              </div>
              <EntryDetails entry={entry} />
            </li>
          ))}
        </ul>
      )}

      <Sheet open={deleting !== null} onClose={cancel} title="¿Eliminar esta entrada?">
        <p className="pb-5 text-ash">No se puede recuperar.</p>
        <Button
          onClick={() => {
            if (deleting) removeEntry(deleting);
            setDeleting(null);
          }}
        >
          Eliminar
        </Button>
        <Button variant="quiet" onClick={cancel}>
          Conservar
        </Button>
      </Sheet>
    </main>
  );
}
