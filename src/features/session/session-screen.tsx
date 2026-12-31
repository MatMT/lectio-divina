"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Sheet } from "@/components/ui/sheet";
import { audioEngine } from "@/features/audio/audio-engine";
import { useAudio } from "@/features/audio/audio-provider";
import { useWakeLock } from "@/lib/use-wake-lock";
import { SessionControls } from "./session-controls";
import { LAST_STEP, STEPS } from "./steps";
import { TimerRing } from "./timer-ring";
import { useIdle } from "./use-idle";
import { useSession } from "./use-session";

const DIM_AFTER = 8_000;
/** Margen tras el último paso antes de apagar el sonido. */
const REST_AFTER = 2 * 60_000;

type SessionScreenProps = {
  durations: number[];
  passage: string;
  commitment: string;
  onCommitmentChange: (value: string) => void;
  onRest: (resting: boolean) => void;
  onFinish: () => void;
  onExit: () => void;
};

export function SessionScreen({
  durations,
  passage,
  commitment,
  onCommitmentChange,
  onRest,
  onFinish,
  onExit,
}: SessionScreenProps) {
  const { settings } = useAudio();
  const session = useSession(durations, settings.bell);
  const [confirmingExit, setConfirmingExit] = useState(false);
  const closeConfirm = useCallback(() => setConfirmingExit(false), []);
  const idle = useIdle(DIM_AFTER);

  const { step, running, timeUp } = session;
  const current = STEPS[step];
  const isLast = step === LAST_STEP;
  const dim = idle && running && !isLast;

  // En pausa o al terminar se permite que la pantalla se apague sola.
  useWakeLock(running);

  useEffect(() => {
    if (!timeUp) return;
    const timer = setTimeout(() => onRest(true), REST_AFTER);
    return () => {
      clearTimeout(timer);
      onRest(false);
    };
  }, [timeUp, onRest]);

  function next() {
    void audioEngine.unlock();
    if (isLast) onFinish();
    else session.goTo(step + 1);
  }

  const fade = `transition-opacity duration-1000 ${dim ? "opacity-35" : ""}`;

  return (
    <main className="safe-x safe-top safe-bottom fixed inset-0 flex animate-appear flex-col overflow-y-auto">
      <header className={`flex items-center justify-between ${fade}`}>
        <IconButton
          icon={X}
          label="Salir de la oración"
          onClick={() => setConfirmingExit(true)}
          className="-ml-3"
        />
        <div
          role="img"
          aria-label={`Paso ${step + 1} de ${STEPS.length}`}
          className="flex items-center gap-2"
        >
          {STEPS.map(({ id }, index) => (
            <span
              key={id}
              className={`h-0.5 w-6 rounded-full transition-colors duration-1000 ${index <= step ? "bg-amber" : "bg-line"}`}
            />
          ))}
        </div>
        <span className="-mr-3 size-12" aria-hidden />
      </header>

      <div
        key={current.id}
        className="mx-auto flex w-full max-w-md flex-1 animate-appear flex-col items-center justify-center gap-8 py-6 text-center"
      >
        <div aria-live="polite">
          <h1 className="text-[2.5rem] leading-tight font-light tracking-tight">{current.name}</h1>
          <p className="mt-2 text-xl text-balance text-smoke/85">{current.question}</p>
          {passage && <p className="mt-4 text-[1.0625rem] text-ash">{passage}</p>}
        </div>

        {isLast && (
          <textarea
            value={commitment}
            rows={2}
            maxLength={160}
            enterKeyHint="done"
            aria-label="Un compromiso breve para mañana"
            placeholder="Un compromiso breve para mañana"
            onChange={(event) => onCommitmentChange(event.target.value.replace(/\n/g, " "))}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              event.currentTarget.blur();
            }}
            className="field resize-none text-center"
          />
        )}

        <TimerRing remaining={session.remaining} total={session.total} compact={isLast} />
      </div>

      <footer className={fade}>
        <SessionControls
          running={running}
          timeUp={timeUp}
          isFirst={step === 0}
          isLast={isLast}
          onToggle={() => {
            void audioEngine.unlock();
            session.toggle();
          }}
          onBack={() => session.goTo(step - 1)}
          onNext={next}
        />
      </footer>

      <Sheet open={confirmingExit} onClose={closeConfirm} title="¿Salir de la oración?">
        <p className="pb-5 text-ash">La sesión se cerrará sin guardarse en el cuaderno.</p>
        <Button onClick={closeConfirm}>Seguir orando</Button>
        <Button variant="quiet" onClick={onExit}>
          Salir
        </Button>
      </Sheet>
    </main>
  );
}
