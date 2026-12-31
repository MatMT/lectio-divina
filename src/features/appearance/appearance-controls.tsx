import { BookOpen, Moon, Sun } from "lucide-react";
import type { CSSProperties } from "react";
import { Segmented } from "@/components/ui/segmented";
import { SIZES, THEME_LABELS, THEMES, type Appearance } from "./appearance-model";
import { appearanceStore } from "./appearance-store";

const THEME_ICONS = { night: Moon, light: Sun, sepia: BookOpen };

const change = (patch: Partial<Appearance>) =>
  appearanceStore.set({ ...appearanceStore.get(), ...patch });

export function SizeSlider({ size }: { size: number }) {
  const last = SIZES.length - 1;
  return (
    <>
      <div className="flex items-center gap-4 pt-2">
        <span className="text-[16px] text-muted" aria-hidden>
          A
        </span>
        <input
          type="range"
          min={0}
          max={last}
          step={1}
          value={size}
          aria-label="Tamaño de letra"
          aria-valuetext={SIZES[size].label}
          onChange={(event) => change({ size: Number(event.target.value) })}
          className="slider"
          style={{ "--fill": `${(size / last) * 100}%` } as CSSProperties}
        />
        <span className="text-[26px] text-muted" aria-hidden>
          A
        </span>
      </div>
      <p className="text-center text-sm text-muted" aria-hidden>
        {SIZES[size].label}
      </p>
    </>
  );
}

export function LeadingPicker({ wide }: { wide: boolean }) {
  return (
    <Segmented
      label="Interlineado"
      value={wide ? "wide" : "normal"}
      options={[
        { value: "normal", label: "Estándar", ariaLabel: "Interlineado estándar" },
        { value: "wide", label: "Amplio", ariaLabel: "Interlineado amplio" },
      ]}
      onChange={(value) => change({ wide: value === "wide" })}
    />
  );
}

export function ThemePicker({ theme }: { theme: Appearance["theme"] }) {
  return (
    <Segmented
      label="Tema"
      value={theme}
      options={THEMES.map((id) => ({ value: id, label: THEME_LABELS[id], icon: THEME_ICONS[id] }))}
      onChange={(value) => change({ theme: value })}
    />
  );
}
