"use client";

import { ChevronDown } from "lucide-react";
import { useCallback, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Screen } from "@/components/ui/screen";
import { Segmented } from "@/components/ui/segmented";
import { Sheet } from "@/components/ui/sheet";
import {
  EMPTY_DAY,
  LIMITS,
  MAX_DAYS,
  parsePassageList,
  type ReadingRoute,
  type RouteDay,
} from "./route-model";
import { newRouteId, saveRoute } from "./routes-store";

const LENGTH_PRESETS = [3, 7, 14, 30];

type RouteEditorScreenProps = {
  /** Ruta de partida; null para empezar en blanco. */
  source: ReadingRoute | null;
  /** True si se edita `source`; false si se crea una ruta nueva a partir de ella. */
  editing: boolean;
  onCancel: () => void;
  onSaved: (id: string) => void;
};

export function RouteEditorScreen({ source, editing, onCancel, onSaved }: RouteEditorScreenProps) {
  const [name, setName] = useState(
    source ? (editing ? source.name : `${source.name} (copia)`) : "",
  );
  const [night, setNight] = useState(source ? source.moment === "night" : true);
  const [length, setLength] = useState(source?.days.length ?? 7);
  // Conserva las citas que sobran al acortar, por si se vuelve a alargar.
  const [days, setDays] = useState<RouteDay[]>(source?.days ?? []);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [list, setList] = useState("");
  const [error, setError] = useState("");
  const [dirty, setDirty] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const stay = useCallback(() => setLeaving(false), []);

  const visible = Array.from({ length }, (_, index) => days[index] ?? EMPTY_DAY);
  const pasted = parsePassageList(list);

  function updateDay(index: number, patch: Partial<RouteDay>) {
    setDirty(true);
    setError("");
    setDays(
      Array.from({ length: Math.max(days.length, index + 1) }, (_, i) => {
        const day = days[i] ?? EMPTY_DAY;
        return i === index ? { ...day, ...patch } : day;
      }),
    );
  }

  /** Reparte varias citas desde un día; alarga la ruta si no caben. */
  function fill(passages: string[], from: number) {
    const fitting = passages.slice(0, MAX_DAYS - from);
    const end = from + fitting.length;
    setDirty(true);
    setError("");
    setLength((value) => Math.max(value, end));
    setDays(
      Array.from({ length: Math.max(days.length, end) }, (_, i) =>
        i >= from && i < end
          ? { ...EMPTY_DAY, passage: fitting[i - from] }
          : (days[i] ?? EMPTY_DAY),
      ),
    );
  }

  function applyList() {
    fill(pasted, 0);
    setLength(pasted.length);
    setList("");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Ponle un nombre a la ruta.");
      document.getElementById("route-name")?.focus();
      return;
    }
    if (!visible.some(({ passage }) => passage.trim())) {
      setError("Agrega al menos una cita.");
      document.getElementById("day-0")?.focus();
      return;
    }
    const id = editing && source ? source.id : newRouteId();
    const saved = saveRoute({
      id,
      name: name.trim(),
      description: source?.description ?? "",
      moment: night ? "night" : source && source.moment !== "night" ? source.moment : "any",
      days: visible.map((day) => ({
        title: day.title.trim(),
        passage: day.passage.trim(),
        question: day.question.trim(),
      })),
    });
    if (saved) onSaved(id);
    else setError("No se pudo guardar en este dispositivo. Revisa el espacio disponible.");
  }

  return (
    <Screen
      title={editing ? "Editar ruta" : "Nueva ruta"}
      onBack={() => (dirty ? setLeaving(true) : onCancel())}
    >
      <form onSubmit={submit} noValidate className="space-y-7">
        <div>
          <label htmlFor="route-name" className="mb-2 block text-[0.9375rem] text-muted">
            Nombre
          </label>
          <input
            id="route-name"
            value={name}
            maxLength={LIMITS.name}
            autoComplete="off"
            enterKeyHint="done"
            placeholder="Cuaresma en familia"
            onChange={(event) => {
              setName(event.target.value);
              setDirty(true);
              setError("");
            }}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              event.currentTarget.blur();
            }}
            className="field"
          />
        </div>

        <div>
          <h2 className="mb-2 text-[0.9375rem] text-muted">Ritmo</h2>
          <Segmented
            label="Ritmo"
            value={night ? "night" : "day"}
            options={[
              { value: "night", label: "Noches" },
              { value: "day", label: "Días" },
            ]}
            onChange={(value) => {
              setNight(value === "night");
              setDirty(true);
            }}
          />
        </div>

        <div>
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className="text-[0.9375rem] text-muted">Duración</h2>
            <p className="tabular-nums" aria-live="polite">
              {length} {length === 1 ? "día" : "días"}
            </p>
          </div>
          <Segmented
            label="Duración de la ruta"
            value={length}
            options={LENGTH_PRESETS.map((value) => ({
              value,
              label: String(value),
              ariaLabel: `${value} días`,
            }))}
            onChange={(value) => {
              setLength(value);
              setDirty(true);
            }}
          />
        </div>

        <div>
          <label htmlFor="route-list" className="mb-2 block text-[0.9375rem] text-muted">
            Pegar una lista, una cita por línea
          </label>
          <textarea
            id="route-list"
            value={list}
            rows={3}
            autoCapitalize="words"
            placeholder={"Salmo 23\nLucas 15, 11-32"}
            onChange={(event) => setList(event.target.value)}
            className="field block resize-none"
          />
          {pasted.length > 0 && (
            <button
              type="button"
              onClick={applyList}
              className="min-h-12 text-accent active:opacity-70"
            >
              {pasted.length === 1 ? "Usar esta cita" : `Usar estas ${pasted.length} citas`}
              {days.some(({ passage }) => passage) && " y reemplazar las de abajo"}
            </button>
          )}
        </div>

        <div>
          <h2 className="mb-2 text-[0.9375rem] text-muted">Citas</h2>
          <ol className="space-y-2">
            {visible.map((day, index) => {
              const open = expanded === index;
              const unit = night ? "Noche" : "Día";
              return (
                <li key={index}>
                  <div className="flex items-center gap-2">
                    <span
                      className="w-[1.75em] shrink-0 text-right text-muted tabular-nums"
                      aria-hidden
                    >
                      {index + 1}
                    </span>
                    <input
                      id={`day-${index}`}
                      value={day.passage}
                      maxLength={LIMITS.passage}
                      autoComplete="off"
                      aria-label={`Cita, ${unit.toLowerCase()} ${index + 1}`}
                      placeholder={index === 0 ? "Salmo 23" : ""}
                      onChange={(event) => updateDay(index, { passage: event.target.value })}
                      onPaste={(event) => {
                        const passages = parsePassageList(event.clipboardData.getData("text"));
                        if (passages.length < 2) return;
                        event.preventDefault();
                        fill(passages, index);
                      }}
                      onKeyDown={(event) => {
                        if (event.key !== "Enter") return;
                        event.preventDefault();
                        const next = document.getElementById(`day-${index + 1}`);
                        if (next) next.focus();
                        else event.currentTarget.blur();
                      }}
                      className="field min-w-0"
                    />
                    <button
                      type="button"
                      aria-expanded={open}
                      aria-label={`Título y pregunta, ${unit.toLowerCase()} ${index + 1}`}
                      onClick={() => setExpanded(open ? null : index)}
                      className="-mr-3 grid size-12 shrink-0 place-items-center text-muted"
                    >
                      <ChevronDown
                        size="1.375rem"
                        strokeWidth={1.75}
                        className={`transition ${open ? "rotate-180" : ""}`}
                        aria-hidden
                      />
                    </button>
                  </div>
                  {open && (
                    <div className="mt-2 mb-4 space-y-2 pl-[calc(1.75em+8px)]">
                      <input
                        value={day.title}
                        maxLength={LIMITS.title}
                        autoComplete="off"
                        aria-label="Título breve (opcional)"
                        placeholder="Título breve (opcional)"
                        onChange={(event) => updateDay(index, { title: event.target.value })}
                        onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
                        className="field"
                      />
                      <textarea
                        value={day.question}
                        rows={2}
                        maxLength={LIMITS.question}
                        aria-label="Pregunta para Meditatio (opcional)"
                        placeholder="Pregunta para Meditatio (opcional)"
                        onChange={(event) => updateDay(index, { question: event.target.value })}
                        className="field block resize-none"
                      />
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        <div>
          <p role="alert" className="reading pb-2 text-center">
            {error}
          </p>
          <Button type="submit">Guardar ruta</Button>
        </div>
      </form>

      <Sheet open={leaving} onClose={stay} title="¿Salir sin guardar?">
        <p className="reading pb-5 text-muted">Se perderán los cambios de esta ruta.</p>
        <Button onClick={stay}>Seguir editando</Button>
        <Button variant="quiet" onClick={onCancel}>
          Salir sin guardar
        </Button>
      </Sheet>
    </Screen>
  );
}
