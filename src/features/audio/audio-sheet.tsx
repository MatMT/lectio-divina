"use client";

import { AudioWaveform, Check, CloudRain, Volume2, VolumeX, Wind } from "lucide-react";
import type { CSSProperties } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { Segmented } from "@/components/ui/segmented";
import { Sheet } from "@/components/ui/sheet";
import { audioEngine } from "./audio-engine";
import {
  AMBIENT_LABELS,
  AMBIENTS,
  AUDIO_MODES,
  audioSettings,
  type AudioMode,
  type AudioSettings,
} from "./audio-settings";
import { EmbedPanel } from "./embed-panel";

const MODE_LABELS: Record<AudioMode, string> = {
  ambient: "Ambiente",
  embed: "Música",
  silence: "Silencio",
};

const AMBIENT_ICONS = { rain: CloudRain, wind: Wind, brown: AudioWaveform };

type AudioSheetProps = {
  open: boolean;
  onClose: () => void;
  settings: AudioSettings;
  muted: boolean;
  onToggleMute: () => void;
  ended: boolean;
};

export function AudioSheet({
  open,
  onClose,
  settings,
  muted,
  onToggleMute,
  ended,
}: AudioSheetProps) {
  const { mode, ambient, volumes, link, bell } = settings;
  const volume = volumes[ambient];

  function change(patch: Partial<AudioSettings>) {
    void audioEngine.unlock();
    audioSettings.set({ ...audioSettings.get(), ...patch });
  }

  return (
    <Sheet open={open} onClose={onClose} title="Sonido">
      <Segmented
        label="Tipo de sonido"
        value={mode}
        options={AUDIO_MODES.map((id) => ({ value: id, label: MODE_LABELS[id] }))}
        onChange={(next) => change({ mode: next })}
      />

      <div className="min-h-72 py-4">
        {mode === "ambient" && (
          <>
            {AMBIENTS.map((id) => {
              const Icon = AMBIENT_ICONS[id];
              const selected = ambient === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => change({ ambient: id })}
                  className="flex min-h-14 w-full items-center gap-4 border-b border-line text-left text-muted transition aria-pressed:text-ink"
                >
                  <Icon size="1.375rem" strokeWidth={1.75} aria-hidden />
                  <span className="flex-1">{AMBIENT_LABELS[id]}</span>
                  {selected && (
                    <Check size="1.25rem" strokeWidth={1.75} className="text-accent" aria-hidden />
                  )}
                </button>
              );
            })}
            <div className="mt-3 flex items-center gap-2">
              <IconButton
                icon={muted ? VolumeX : Volume2}
                label={muted ? "Activar sonido" : "Silenciar"}
                aria-pressed={muted}
                onClick={onToggleMute}
                className="-ml-3"
              />
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(volume * 100)}
                aria-label={`Volumen de ${AMBIENT_LABELS[ambient]}`}
                onChange={(event) =>
                  change({ volumes: { ...volumes, [ambient]: Number(event.target.value) / 100 } })
                }
                className="slider"
                style={{ "--fill": `${volume * 100}%` } as CSSProperties}
              />
            </div>
          </>
        )}
        {mode === "embed" && (
          <EmbedPanel
            key={link}
            link={link}
            onLinkChange={(next) => change({ link: next })}
            muted={muted}
            ended={ended}
          />
        )}
        {mode === "silence" && <p className="py-3 text-muted">Sin música ni ambiente.</p>}
      </div>

      <label className="flex min-h-14 cursor-pointer items-center justify-between border-t border-line">
        Campana entre pasos
        <input
          type="checkbox"
          role="switch"
          checked={bell}
          onChange={(event) => {
            const on = event.target.checked;
            change({ bell: on });
            if (on) audioEngine.bell();
          }}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className="relative h-8 w-13 rounded-full bg-line transition peer-checked:bg-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent after:absolute after:top-1 after:left-1 after:size-6 after:rounded-full after:bg-ink after:transition peer-checked:after:translate-x-5 peer-checked:after:bg-on-accent"
        />
      </label>
    </Sheet>
  );
}
