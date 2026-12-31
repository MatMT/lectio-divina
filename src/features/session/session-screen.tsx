"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Sheet } from "@/components/ui/sheet";
import { audioEngine } from "@/features/audio/audio-engine";
import { AppearanceButton } from "@/features/appearance/appearance-provider";
import { useAudio } from "@/features/audio/audio-provider";
import type { Prayer } from "@/features/setup/prayer";
import { guideStore } from "@/features/welcome/welcome-store";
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
  prayer: Prayer;
  commitment: string;
  onCommitmentChange: (value: string) => void;
  onRest: (resting: boolean) => void;
  onFinish: () => void;
  onExit: () => void;
};

export function SessionScreen({
  prayer,
  commitment,
  onCommitmentChange,
  onRest,
  onFinish,
  onExit,
}: SessionScreenProps) {
  const { settings } = useAudio();
  const session = useSession(prayer.durations, settings.bell);
  const [confirmingExit, setConfirmingExit] = useState(false);
  const closeConfirm = useCallback(() => setConfirmingExit(false), []);
  const guided = guideStore.useStore();
  const idle = useIdle(DIM_AFTER);

  const { step, running, timeUp } = session;
  const current = STEPS[step];
  const isLast = step === LAST_STEP;
  const morning = prayer.rhythm === "day";
  const question = prayer.stepQuestions[step];
  const commitmentHint = `Un compromiso breve para ${morning ? "hoy" : "mañana"}`;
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
    <main className="safe-x safe-top safe-bottom fixed inset-0 flex animate-appear flex-col">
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
              className={`h-0.5 w-6 rounded-full transition-colors duration-1000 ${index <= step ? "bg-accent" : "bg-line"}`}
            />
          ))}
        </div>
        <AppearanceButton className="-mr-3" />
      </header>

      <div key={current.id} className="-mx-2 min-h-0 flex-1 animate-appear overflow-y-auto px-2">
        <div className="mx-auto flex min-h-full w-full max-w-md flex-col items-center justify-center gap-8 py-6 text-center">
          <div aria-live="polite">
            <h1 className="text-[2.5rem] leading-tight font-light tracking-tight">
              {current.name}
            </h1>
            {guided && (
              <p className="mt-2 mb-5 text-[1.0625rem] text-balance text-accent">
                {current.plain}: {current.short.toLowerCase()}
              </p>
            )}
            <p className="reading mt-2 text-xl text-balance">{question}</p>
            {prayer.passage && (
              <p className="mt-4 text-[1.0625rem] text-muted wrap-anywhere">{prayer.passage}</p>
            )}
            {current.id === "meditatio" && prayer.question && (
              <p className="reading mt-4 text-[1.0625rem] text-balance text-muted wrap-anywhere">
                {prayer.question}
              </p>
            )}
          </div>

          {isLast && (
            <textarea
              value={commitment}
              rows={2}
              maxLength={160}
              enterKeyHint="done"
              aria-label={commitmentHint}
              placeholder={commitmentHint}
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
        <p className="reading pb-5 text-muted">
          La sesión se cerrará sin guardarse en el cuaderno.
        </p>
        <Button onClick={closeConfirm}>Seguir orando</Button>
        <Button variant="quiet" onClick={onExit}>
          Salir
        </Button>
      </Sheet>
    </main>
  );
}
