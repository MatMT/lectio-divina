"use client";

import { ChevronDown, Minus, Plus } from "lucide-react";
import { useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { Segmented } from "@/components/ui/segmented";
import { STEPS } from "@/features/session/steps";
import {
  clampMinutes,
  distribute,
  MAX_MINUTES,
  MIN_MINUTES,
  TOTAL_PRESETS,
  totalMinutes,
} from "./durations";

type DurationPickerProps = {
  durations: number[];
  onChange: (durations: number[]) => void;
};

export function DurationPicker({ durations, onChange }: DurationPickerProps) {
  const [open, setOpen] = useState(false);
  const total = totalMinutes(durations);

  function adjust(index: number, delta: number) {
    onChange(durations.map((value, i) => (i === index ? clampMinutes(value + delta) : value)));
  }

  return (
    <section aria-labelledby="duration-title">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 id="duration-title" className="text-[0.9375rem] text-muted">
          Duración
        </h2>
        <p className="tabular-nums" aria-live="polite">
          {total} min
        </p>
      </div>

      <Segmented
        label="Duración total"
        value={total}
        options={TOTAL_PRESETS.map((value) => ({
          value,
          label: String(value),
          ariaLabel: `${value} minutos`,
        }))}
        onChange={(value) => onChange(distribute(value))}
      />

      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="mt-1 flex min-h-12 w-full items-center justify-between text-left text-[0.9375rem] text-muted active:opacity-70"
      >
        Tiempo de cada paso
        <ChevronDown
          size="1.25rem"
          strokeWidth={1.75}
          className={`transition ${open ? "rotate-180" : ""}`}
          aria-hidden
        />
      </button>

      {open && (
        <ul className="animate-appear">
          {STEPS.map((step, index) => (
            <li key={step.id} className="flex min-h-12 items-center border-b border-line">
              <span className="flex-1">{step.name}</span>
              <IconButton
                icon={Minus}
                label={`Menos tiempo para ${step.name}`}
                disabled={durations[index] <= MIN_MINUTES}
                onClick={() => adjust(index, -1)}
              />
              <span className="min-w-[3.5em] text-center tabular-nums">{durations[index]} min</span>
              <IconButton
                icon={Plus}
                label={`Más tiempo para ${step.name}`}
                disabled={durations[index] >= MAX_MINUTES}
                onClick={() => adjust(index, 1)}
                className="-mr-3"
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
