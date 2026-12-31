import { createPersistedStore } from "@/lib/persisted-store";

export type JournalEntry = {
  id: string;
  /** Fecha y hora en formato ISO. */
  date: string;
  passage: string;
  intention: string;
  commitment: string;
};

function isEntry(value: unknown): value is JournalEntry {
  const entry = value as JournalEntry | null;
  return (
    typeof entry === "object" &&
    entry !== null &&
    [entry.id, entry.date, entry.passage, entry.intention, entry.commitment].every(
      (field) => typeof field === "string",
    ) &&
    !Number.isNaN(Date.parse(entry.date))
  );
}

const store = createPersistedStore<JournalEntry[]>("lectio:journal", [], (raw) =>
  Array.isArray(raw) ? raw.filter(isEntry) : [],
);

export const useJournal = store.useStore;

/** Agrega la entrada al inicio. Devuelve false si el dispositivo no la guardó. */
export function addEntry(entry: Omit<JournalEntry, "id" | "date">): boolean {
  const previous = store.get();
  const now = new Date();
  const id = `${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  const saved = store.set([{ ...entry, id, date: now.toISOString() }, ...previous]);
  if (!saved) store.set(previous);
  else void navigator.storage?.persist?.().catch(() => {});
  return saved;
}

export function removeEntry(id: string) {
  store.set(store.get().filter((entry) => entry.id !== id));
}
