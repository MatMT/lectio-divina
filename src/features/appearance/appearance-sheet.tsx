import { BookOpen, Moon, Sun } from "lucide-react";
import type { CSSProperties } from "react";
import { Segmented } from "@/components/ui/segmented";
import { Sheet } from "@/components/ui/sheet";
import { SIZES, THEME_LABELS, THEMES, type Appearance } from "./appearance-model";
import { appearanceStore } from "./appearance-store";

const THEME_ICONS = { night: Moon, light: Sun, sepia: BookOpen };

type AppearanceSheetProps = { open: boolean; onClose: () => void; appearance: Appearance };

export function AppearanceSheet({ open, onClose, appearance }: AppearanceSheetProps) {
  const { theme, size, wide } = appearance;
  const last = SIZES.length - 1;
  const change = (patch: Partial<Appearance>) =>
    appearanceStore.set({ ...appearanceStore.get(), ...patch });

  return (
    <Sheet open={open} onClose={onClose} title="Ajustes de lectura">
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
      <p className="reading min-h-24 py-4 text-center text-[1.0625rem]">
        Lee despacio y deja que una palabra se quede contigo.
      </p>

      <div className="space-y-4 pb-2">
        <Segmented
          label="Interlineado"
          value={wide ? "wide" : "normal"}
          options={[
            { value: "normal", label: "Estándar", ariaLabel: "Interlineado estándar" },
            { value: "wide", label: "Amplio", ariaLabel: "Interlineado amplio" },
          ]}
          onChange={(value) => change({ wide: value === "wide" })}
        />
        <Segmented
          label="Tema"
          value={theme}
          options={THEMES.map((id) => ({
            value: id,
            label: THEME_LABELS[id],
            icon: THEME_ICONS[id],
          }))}
          onChange={(value) => change({ theme: value })}
        />
      </div>
    </Sheet>
  );
}
