"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { audioEngine } from "./audio-engine";
import { audioSettings, type AudioSettings } from "./audio-settings";
import { AudioSheet } from "./audio-sheet";

/** live: durante la oración. idle: en el inicio. ended: al cerrar, todo en silencio. */
export type AudioPhase = "live" | "idle" | "ended";

type AudioContextValue = {
  settings: AudioSettings;
  muted: boolean;
  toggleMute: () => void;
  openSheet: () => void;
};

const Context = createContext<AudioContextValue | null>(null);

export function useAudio(): AudioContextValue {
  const value = useContext(Context);
  if (!value) throw new Error("useAudio debe usarse dentro de AudioProvider");
  return value;
}

export function AudioProvider({ phase, children }: { phase: AudioPhase; children: ReactNode }) {
  const settings = audioSettings.useStore();
  const [muted, setMuted] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  // En el inicio solo suena mientras el panel está abierto, como prueba.
  const awake = phase === "live" || (phase === "idle" && sheetOpen);
  const { mode, ambient, volumes } = settings;

  useEffect(() => {
    audioEngine.update({
      ambient: awake && mode === "ambient" ? ambient : null,
      volume: volumes[ambient],
      muted,
      awake,
      mixWithOthers: mode === "embed",
    });
  }, [awake, mode, ambient, volumes, muted]);

  const openSheet = useCallback(() => {
    void audioEngine.unlock();
    setSheetOpen(true);
  }, []);
  const closeSheet = useCallback(() => setSheetOpen(false), []);
  const toggleMute = useCallback(() => {
    void audioEngine.unlock();
    setMuted((value) => !value);
  }, []);

  const value = useMemo(
    () => ({ settings, muted, toggleMute, openSheet }),
    [settings, muted, toggleMute, openSheet],
  );

  return (
    <Context value={value}>
      {children}
      <AudioSheet
        open={sheetOpen}
        onClose={closeSheet}
        settings={settings}
        muted={muted}
        onToggleMute={toggleMute}
        ended={phase === "ended"}
      />
    </Context>
  );
}
