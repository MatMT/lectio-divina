import type { JournalDraft } from "./journal-entry";

const FIELDS = [
  { key: "route", label: "Ruta" },
  { key: "passage", label: "Cita" },
  { key: "intention", label: "Intención" },
  { key: "commitment", label: "Compromiso" },
] as const;

/** Muestra solo los campos que la persona llenó. */
export function EntryDetails({ entry }: { entry: JournalDraft }) {
  const filled = FIELDS.filter(({ key }) => entry[key]);
  if (filled.length === 0) return null;
  return (
    <dl className="space-y-3">
      {filled.map(({ key, label }) => (
        <div key={key}>
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="reading text-[1.0625rem] wrap-anywhere">{entry[key]}</dd>
        </div>
      ))}
    </dl>
  );
}
