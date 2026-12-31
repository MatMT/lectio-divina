import type { LucideIcon } from "lucide-react";

type SegmentedProps<T extends string | number> = {
  label: string;
  value: T | null;
  options: readonly { value: T; label: string; ariaLabel?: string; icon?: LucideIcon }[];
  onChange: (value: T) => void;
};

export function Segmented<T extends string | number>({
  label,
  value,
  options,
  onChange,
}: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex rounded-2xl border border-line/60 bg-surface p-1"
    >
      {options.map(({ value: option, label: text, ariaLabel, icon: Icon }) => (
        <button
          key={option}
          type="button"
          aria-label={ariaLabel}
          aria-pressed={value === option}
          onClick={() => onChange(option)}
          className="flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[0.9375rem] text-muted tabular-nums transition aria-pressed:bg-line aria-pressed:text-ink"
        >
          {Icon && <Icon size="1.25rem" strokeWidth={1.75} className="shrink-0" aria-hidden />}
          {text}
        </button>
      ))}
    </div>
  );
}
