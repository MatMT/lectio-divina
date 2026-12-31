import { createPersistedStore } from "@/lib/persisted-store";
import { parseJournal, type JournalDraft, type JournalEntry } from "./journal-entry";

export const journalStore = createPersistedStore<JournalEntry[]>(
  "lectio:journal",
  [],
  parseJournal,
);

/** Agrega la entrada al inicio. Devuelve false si el dispositivo no la guardó. */
export function addEntry(entry: JournalDraft): boolean {
  const previous = journalStore.get();
  const now = new Date();
  const id = `${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const saved = journalStore.set([{ ...entry, id, date: now.toISOString() }, ...previous]);
  if (!saved) journalStore.set(previous);
  else void navigator.storage?.persist?.().catch(() => {});
  return saved;
}

export function removeEntry(id: string) {
  journalStore.set(journalStore.get().filter((entry) => entry.id !== id));
}
