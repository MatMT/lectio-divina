"use client";

import { useCallback, useState } from "react";
import { audioEngine } from "@/features/audio/audio-engine";
import { AudioProvider } from "@/features/audio/audio-provider";
import { audioSettings } from "@/features/audio/audio-settings";
import { JournalScreen } from "@/features/journal/journal-screen";
import { ClosingScreen } from "@/features/session/closing-screen";
import { SessionScreen } from "@/features/session/session-screen";
import { durationSettings } from "@/features/setup/session-settings";
import { SetupScreen, type Prayer } from "@/features/setup/setup-screen";

type View = "setup" | "session" | "closing" | "journal";

const EMPTY: Prayer = { passage: "", intention: "" };

export function LectioApp() {
  const [view, setView] = useState<View>("setup");
  const [prayer, setPrayer] = useState<Prayer>(EMPTY);
  const [commitment, setCommitment] = useState("");
  /** El último paso terminó hace rato: se apaga el sonido por si la persona ya duerme. */
  const [resting, setResting] = useState(false);
  const durations = durationSettings.useStore();

  const goHome = useCallback(() => {
    setPrayer(EMPTY);
    setCommitment("");
    setView("setup");
  }, []);

  function begin() {
    void audioEngine.unlock().then(() => {
      if (audioSettings.get().bell) audioEngine.bell();
    });
    // Cierra el teclado antes de pasar a pantalla completa.
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    window.scrollTo(0, 0);
    setView("session");
  }

  return (
    <AudioProvider phase={view === "session" && !resting ? "live" : view === "setup" ? "idle" : "ended"}>
      {view === "setup" && (
        <SetupScreen
          prayer={prayer}
          onChange={setPrayer}
          onBegin={begin}
          onOpenJournal={() => setView("journal")}
        />
      )}
      {view === "session" && (
        <SessionScreen
          durations={durations}
          passage={prayer.passage.trim()}
          commitment={commitment}
          onCommitmentChange={setCommitment}
          onRest={setResting}
          onFinish={() => setView("closing")}
          onExit={() => setView("setup")}
        />
      )}
      {view === "closing" && (
        <ClosingScreen
          entry={{
            passage: prayer.passage.trim(),
            intention: prayer.intention.trim(),
            commitment: commitment.trim(),
          }}
          onDone={goHome}
        />
      )}
      {view === "journal" && <JournalScreen onBack={() => setView("setup")} />}
    </AudioProvider>
  );
}
