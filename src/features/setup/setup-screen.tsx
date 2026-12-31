"use client";

import { ChevronRight, NotebookText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { useAudio } from "@/features/audio/audio-provider";
import { AMBIENT_LABELS } from "@/features/audio/audio-settings";
import { DurationPicker } from "./duration-picker";
import { durationSettings } from "./session-settings";

export type Prayer = { passage: string; intention: string };

type SetupScreenProps = {
  prayer: Prayer;
  onChange: (prayer: Prayer) => void;
  onBegin: () => void;
  onOpenJournal: () => void;
};

export function SetupScreen({ prayer, onChange, onBegin, onOpenJournal }: SetupScreenProps) {
  const { settings, openSheet } = useAudio();
  const durations = durationSettings.useStore();
  const sound = {
    ambient: AMBIENT_LABELS[settings.ambient],
    embed: "Música",
    silence: "Silencio",
  }[settings.mode];

  return (
    <main className="safe-x safe-top mx-auto flex min-h-dvh w-full max-w-md animate-appear flex-col md:justify-center lg:max-w-4xl">
      <header className="flex items-center justify-between pb-3">
        <h1 className="text-2xl font-medium tracking-tight">Lectio Divina</h1>
        <IconButton
          icon={NotebookText}
          label="Cuaderno espiritual"
          onClick={onOpenJournal}
          className="-mr-3"
        />
      </header>

      <div className="grid flex-1 content-start gap-5 md:flex-none lg:grid-cols-2 lg:gap-16">
        <div className="space-y-4">
          <div>
            <label htmlFor="passage" className="mb-2 block text-[0.9375rem] text-ash">
              Cita bíblica (opcional)
            </label>
            <input
              id="passage"
              value={prayer.passage}
              maxLength={80}
              autoComplete="off"
              enterKeyHint="done"
              placeholder="1 Reyes 19, 9-16"
              onChange={(event) => onChange({ ...prayer, passage: event.target.value })}
              onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
              className="field"
            />
          </div>
          <div>
            <label htmlFor="intention" className="mb-2 block text-[0.9375rem] text-ash">
              Intención o pregunta (opcional)
            </label>
            <textarea
              id="intention"
              value={prayer.intention}
              rows={2}
              maxLength={240}
              placeholder="¿Qué traigo hoy a la oración?"
              onChange={(event) => onChange({ ...prayer, intention: event.target.value })}
              className="field block resize-none"
            />
          </div>
        </div>

        <div>
          <DurationPicker durations={durations} onChange={(next) => durationSettings.set(next)} />
          <button
            type="button"
            onClick={openSheet}
            className="mt-3 flex min-h-14 w-full items-center text-left active:opacity-70"
          >
            <span className="flex-1">Sonido</span>
            <span className="text-ash">{sound}</span>
            <ChevronRight size={18} strokeWidth={1.5} className="ml-2 text-ash" aria-hidden />
          </button>
        </div>
      </div>

      <div className="safe-bottom pointer-events-none sticky bottom-0 bg-linear-to-t from-night from-75% to-transparent pt-6 lg:mx-auto lg:w-full lg:max-w-md">
        <Button onClick={onBegin} className="pointer-events-auto">Iniciar oración</Button>
      </div>
    </main>
  );
}
