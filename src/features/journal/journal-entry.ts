export type JournalEntry = {
  id: string;
  /** Fecha y hora en formato ISO. */
  date: string;
  passage: string;
  intention: string;
  commitment: string;
  /** Ruta y día, si la oración fue parte de una. */
  route?: string;
};

export type JournalDraft = Omit<JournalEntry, "id" | "date">;

function isEntry(value: unknown): value is JournalEntry {
  const entry = value as JournalEntry | null;
  return (
    typeof entry === "object" &&
    entry !== null &&
    [entry.id, entry.date, entry.passage, entry.intention, entry.commitment].every(
      (field) => typeof field === "string",
    ) &&
    (entry.route === undefined || typeof entry.route === "string") &&
    !Number.isNaN(Date.parse(entry.date))
  );
}

export function parseJournal(raw: unknown): JournalEntry[] {
  return Array.isArray(raw) ? raw.filter(isEntry) : [];
}
