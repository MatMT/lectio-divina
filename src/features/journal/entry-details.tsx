import type { JournalEntry } from "./journal-store";

const FIELDS = [
  { key: "passage", label: "Cita" },
  { key: "intention", label: "Intención" },
  { key: "commitment", label: "Compromiso" },
] as const;

/** Muestra solo los campos que la persona llenó. */
export function EntryDetails({ entry }: { entry: Omit<JournalEntry, "id" | "date"> }) {
  const filled = FIELDS.filter(({ key }) => entry[key]);
  if (filled.length === 0) return null;
  return (
    <dl className="space-y-3">
      {filled.map(({ key, label }) => (
        <div key={key}>
          <dt className="text-sm text-ash">{label}</dt>
          <dd className="text-[1.0625rem] leading-relaxed wrap-anywhere">{entry[key]}</dd>
        </div>
      ))}
    </dl>
  );
}
