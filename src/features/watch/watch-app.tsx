"use client";

import {
  ChevronLeft,
  ChevronRight,
  Check,
  Minus,
  Pause,
  Play,
  Plus,
  Volume2,
  VolumeX,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { audioEngine } from "@/features/audio/audio-engine";
import { AudioProvider, useAudio } from "@/features/audio/audio-provider";
import { AMBIENTS, audioSettings, type Ambient } from "@/features/audio/audio-settings";
import { LAST_STEP, STEPS } from "@/features/session/steps";
import { useSession } from "@/features/session/use-session";
import { distribute } from "@/features/setup/durations";
import { formatClock } from "@/lib/format";
import { useWakeLock } from "@/lib/use-wake-lock";

const MINUTES = [5, 10, 15, 20, 30];
const SOUNDS = [...AMBIENTS, "silence"] as const;
const SOUND_LABELS: Record<Ambient | "silence", string> = {
  rain: "Lluvia",
  wind: "Viento",
  brown: "Ruido cálido",
  silence: "Silencio",
};

type Page = "start" | "session" | "end";

/**
 * Versión para la pantalla de un reloj: los cinco pasos, el temporizador y el
 * sonido. Mide en `vmin` para llenar igual cualquier tamaño.
 */
export function WatchApp() {
  const [page, setPage] = useState<Page>("start");
  const [minutes, setMinutes] = useState(10);

  useEffect(() => {
    delete document.documentElement.dataset.welcome;
  }, []);

  function begin() {
    // El sonido es un extra: si el reloj no lo permite, la oración empieza igual.
    void audioEngine.unlock().then(() => {
      if (audioSettings.get().bell) audioEngine.bell();
    });
    setPage("session");
  }

  return (
    <AudioProvider phase={page === "session" ? "live" : "ended"}>
      {page === "start" && <WatchStart minutes={minutes} onMinutes={setMinutes} onBegin={begin} />}
      {page === "session" && <WatchSession minutes={minutes} onEnd={() => setPage("end")} />}
      {page === "end" && (
        <main className={SCREEN}>
          <h1 className="text-center text-[11vmin] leading-tight font-medium text-balance">
            Ve en paz
          </h1>
          <WatchButton onClick={() => setPage("start")}>Volver</WatchButton>
        </main>
      )}
    </AudioProvider>
  );
}

const SCREEN =
  "flex min-h-dvh animate-appear flex-col items-center justify-center gap-[5vmin] px-[6vmin] py-[5vmin]";

type WatchStartProps = {
  minutes: number;
  onMinutes: (minutes: number) => void;
  onBegin: () => void;
};

function WatchStart({ minutes, onMinutes, onBegin }: WatchStartProps) {
  const { settings } = useAudio();
  const position = MINUTES.indexOf(minutes);
  const sound = settings.mode === "ambient" ? settings.ambient : "silence";

  function nextSound() {
    const next = SOUNDS[(SOUNDS.indexOf(sound) + 1) % SOUNDS.length];
    audioSettings.set({
      ...audioSettings.get(),
      ...(next === "silence" ? { mode: "silence" } : { mode: "ambient", ambient: next }),
    });
  }

  return (
    <main className={SCREEN}>
      <h1 className="text-[7.5vmin] font-medium text-accent">Lectio Divina</h1>
      <div className="flex w-full items-center justify-between">
        <RoundButton
          icon={Minus}
          label="Menos minutos"
          disabled={position === 0}
          onClick={() => onMinutes(MINUTES[position - 1])}
        />
        <p className="text-center leading-none" aria-live="polite">
          <span className="block text-[20vmin] font-light tabular-nums">{minutes}</span>
          <span className="text-[7.5vmin] text-muted">min</span>
        </p>
        <RoundButton
          icon={Plus}
          label="Más minutos"
          disabled={position === MINUTES.length - 1}
          onClick={() => onMinutes(MINUTES[position + 1])}
        />
      </div>
      <button
        type="button"
        aria-label={`Sonido: ${SOUND_LABELS[sound]}. Cambiar`}
        onClick={nextSound}
        className="flex min-h-[18vmin] items-center gap-[3vmin] px-[4vmin] text-[8.5vmin] active:opacity-70"
      >
        {sound === "silence" ? (
          <VolumeX size="9vmin" className="text-accent" aria-hidden />
        ) : (
          <Volume2 size="9vmin" className="text-accent" aria-hidden />
        )}
        {SOUND_LABELS[sound]}
      </button>
      <WatchButton onClick={onBegin}>Comenzar</WatchButton>
    </main>
  );
}

function WatchSession({ minutes, onEnd }: { minutes: number; onEnd: () => void }) {
  const { settings, muted, toggleMute } = useAudio();
  const session = useSession(distribute(minutes), settings.bell);
  const [blocked, setBlocked] = useState(false);
  const { step, running, timeUp, remaining, total } = session;
  const isLast = step === LAST_STEP;
  const quiet = muted || blocked;

  useWakeLock(running);

  useEffect(() => {
    const timer = setTimeout(() => setBlocked(!audioEngine.running), 2_000);
    return () => clearTimeout(timer);
  }, [muted]);

  return (
    <main className="fixed inset-0 flex flex-col items-center px-[4vmin] py-[3vmin]">
      <button
        type="button"
        aria-label={running ? "Pausar" : "Reanudar"}
        disabled={timeUp}
        onClick={() => {
          void audioEngine.unlock();
          session.toggle();
        }}
        className="@container-size relative min-h-0 w-full flex-1"
      >
        <span className="absolute top-1/2 left-1/2 grid size-[min(100cqw,100cqh)] -translate-1/2 place-items-center">
          {/* El destello marca el cambio de paso, por si no hay sonido. */}
          <span
            key={timeUp ? "end" : step}
            aria-hidden
            className="absolute inset-[3%] animate-flash rounded-full bg-accent opacity-0"
          />
          <svg
            viewBox="0 0 200 200"
            className="absolute inset-0 -rotate-90"
            fill="none"
            aria-hidden
          >
            <circle cx="100" cy="100" r="94" className="stroke-line" strokeWidth="8" />
            <circle
              cx="100"
              cy="100"
              r="94"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - remaining / total}
              strokeWidth="8"
              strokeLinecap="round"
              className={`stroke-accent ${remaining === 0 ? "opacity-0" : ""}`}
            />
          </svg>
          <span className="relative flex flex-col items-center leading-none">
            <span className="text-[10cqmin] font-medium text-accent" aria-live="polite">
              {STEPS[step].plain}
            </span>
            <span className="mt-[5cqmin] text-[25cqmin] font-light tabular-nums">
              {formatClock(remaining)}
            </span>
            <span className="mt-[5cqmin] text-muted">
              {running ? (
                <Pause size="12cqmin" strokeWidth={1.75} aria-hidden />
              ) : (
                <Play size="12cqmin" strokeWidth={1.75} aria-hidden />
              )}
            </span>
          </span>
        </span>
      </button>
      <div className="mt-[3vmin] flex w-full shrink-0 items-center justify-between">
        <RoundButton
          icon={ChevronLeft}
          label="Paso anterior"
          disabled={step === 0}
          onClick={() => session.goTo(step - 1)}
        />
        <RoundButton
          icon={quiet ? VolumeX : Volume2}
          label={blocked ? "Sin sonido en este reloj. Reintentar" : muted ? "Activar" : "Silenciar"}
          onClick={() => {
            if (blocked) {
              void audioEngine.unlock().then(() => setBlocked(!audioEngine.running));
            } else toggleMute();
          }}
        />
        <RoundButton
          icon={isLast ? Check : ChevronRight}
          label={isLast ? "Terminar" : "Paso siguiente"}
          onClick={() => {
            void audioEngine.unlock();
            if (isLast) onEnd();
            else session.goTo(step + 1);
          }}
        />
      </div>
    </main>
  );
}

type RoundButtonProps = {
  icon: LucideIcon;
  label: string;
  disabled?: boolean;
  onClick: () => void;
};

function RoundButton({ icon: Icon, label, disabled, onClick }: RoundButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-[23vmin] shrink-0 place-items-center rounded-full bg-surface active:bg-line disabled:opacity-30"
    >
      <Icon size="12vmin" strokeWidth={2} aria-hidden />
    </button>
  );
}

function WatchButton({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="min-h-[23vmin] w-full rounded-full bg-accent text-[9vmin] font-medium text-on-accent active:opacity-80"
    >
      {children}
    </button>
  );
}
