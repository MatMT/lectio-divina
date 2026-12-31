import { Minus, Plus } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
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
  const total = totalMinutes(durations);

  function adjust(index: number, delta: number) {
    onChange(durations.map((value, i) => (i === index ? clampMinutes(value + delta) : value)));
  }

  return (
    <section aria-labelledby="duration-title">
      <div className="mb-2 flex items-baseline justify-between">
        <h2 id="duration-title" className="text-[0.9375rem] text-ash">
          Duración
        </h2>
        <p className="tabular-nums" aria-live="polite">
          {total} min
        </p>
      </div>

      <div role="group" aria-label="Duración total" className="flex rounded-2xl bg-raised p-1">
        {TOTAL_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            aria-label={`${preset} minutos`}
            aria-pressed={total === preset}
            onClick={() => onChange(distribute(preset))}
            className="min-h-11 flex-1 rounded-xl text-ash tabular-nums transition aria-pressed:bg-line aria-pressed:text-smoke"
          >
            {preset}
          </button>
        ))}
      </div>

      <ul className="mt-2">
        {STEPS.map((step, index) => (
          <li key={step.id} className="flex min-h-12 items-center border-b border-line">
            <span className="flex-1">{step.name}</span>
            <IconButton
              icon={Minus}
              label={`Menos tiempo para ${step.name}`}
              disabled={durations[index] <= MIN_MINUTES}
              onClick={() => adjust(index, -1)}
            />
            <span className="w-14 text-center tabular-nums">{durations[index]} min</span>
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
    </section>
  );
}
