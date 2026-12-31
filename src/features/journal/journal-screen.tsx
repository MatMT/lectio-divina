"use client";

import { Trash2 } from "lucide-react";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Screen } from "@/components/ui/screen";
import { Sheet } from "@/components/ui/sheet";
import { BackupPanel } from "@/features/backup/backup-panel";
import { formatDate } from "@/lib/format";
import { EntryDetails } from "./entry-details";
import { journalStore, removeEntry } from "./journal-store";

export function JournalScreen({ onBack }: { onBack: () => void }) {
  const entries = journalStore.useStore();
  const [deleting, setDeleting] = useState<string | null>(null);
  const cancel = useCallback(() => setDeleting(null), []);

  return (
    <Screen title="Cuaderno espiritual" onBack={onBack} backLabel="Volver al inicio">
      {entries.length === 0 ? (
        <p className="reading text-muted">
          Aquí aparecerán las oraciones que guardes al terminar. Se quedan solo en este dispositivo.
        </p>
      ) : (
        <ul>
          {entries.map((entry) => (
            <li key={entry.id} className="border-b border-line py-4">
              <div className="flex items-center justify-between">
                <time dateTime={entry.date} className="text-[0.9375rem] text-accent">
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

      <BackupPanel />

      <Sheet open={deleting !== null} onClose={cancel} title="¿Eliminar esta entrada?">
        <p className="pb-5 text-muted">No se puede recuperar.</p>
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
    </Screen>
  );
}
