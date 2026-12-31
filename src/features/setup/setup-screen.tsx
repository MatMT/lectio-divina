"use client";

import { BookOpen, Music2, NotebookText, Undo2, UserRound } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { RowButton } from "@/components/ui/row-button";
import { AppearanceButton } from "@/features/appearance/appearance-provider";
import { useAudio } from "@/features/audio/audio-provider";
import { AMBIENT_LABELS } from "@/features/audio/audio-settings";
import { InstallBanner } from "@/features/install/install-banner";
import { useInstall } from "@/features/install/use-install";
import { profileStore } from "@/features/profile/profile-store";
import { updateProgress, type ActiveRoute } from "@/features/routes/routes-store";
import { useToday } from "@/lib/use-today";
import { DurationPicker } from "./duration-picker";
import type { PrayerDraft } from "./prayer";
import { durationSettings } from "./session-settings";
import { TodayCard } from "./today-card";

type SetupScreenProps = {
  draft: PrayerDraft;
  active: ActiveRoute | null;
  onChange: (draft: PrayerDraft) => void;
  onBegin: () => void;
  onOpenJournal: () => void;
  onOpenProfile: () => void;
  onOpenRoutes: () => void;
  onOpenRoute: (id: string) => void;
};

export function SetupScreen({
  draft,
  active,
  onChange,
  onBegin,
  onOpenJournal,
  onOpenProfile,
  onOpenRoutes,
  onOpenRoute,
}: SetupScreenProps) {
  const { settings, openSheet } = useAudio();
  const install = useInstall();
  const ownDurations = durationSettings.useStore();
  const { date, greeting } = useToday();
  const { name } = profileStore.useStore();
  const following = active && !draft.free ? active : null;
  const sound = {
    ambient: AMBIENT_LABELS[settings.ambient],
    music: "Música",
    silence: "Silencio",
  }[settings.mode];

  return (
    <main
      data-phone
      className="safe-x safe-top mx-auto flex min-h-dvh w-full max-w-md animate-appear flex-col md:justify-center lg:max-w-4xl"
    >
      <header className="pb-8">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-[0.9375rem] font-medium text-muted">Lectio Divina</h1>
          <div className="flex shrink-0 rounded-2xl border border-line/60 bg-surface px-1">
            <AppearanceButton />
            <IconButton icon={NotebookText} label="Cuaderno espiritual" onClick={onOpenJournal} />
            <IconButton icon={UserRound} label="Tu perfil" onClick={onOpenProfile} />
          </div>
        </div>
        <p className="mt-7 min-h-[1.5em] text-[0.9375rem] text-muted">{date}</p>
        <p className="mt-1 min-h-[1.25em] text-[1.75rem] leading-tight font-semibold tracking-tight text-balance wrap-anywhere">
          {greeting && name ? `${greeting}, ${name}` : greeting}
        </p>
      </header>

      <div className="grid flex-1 content-start gap-9 md:flex-none lg:grid-cols-2 lg:gap-16">
        <div className="space-y-9">
          {following ? (
            <TodayCard
              active={following}
              onOpenRoute={() => onOpenRoute(following.route.id)}
              onUseOther={() => onChange({ ...draft, free: true })}
            />
          ) : (
            <div>
              <label htmlFor="passage" className="mb-2 block text-[0.9375rem] text-muted">
                Cita bíblica (opcional)
              </label>
              <input
                id="passage"
                value={draft.passage}
                maxLength={80}
                autoComplete="off"
                enterKeyHint="done"
                placeholder="1 Reyes 19, 9-16"
                onChange={(event) => onChange({ ...draft, passage: event.target.value })}
                onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
                className="field"
              />
              {active && (
                <p className="reading mt-3 text-[0.9375rem] text-muted">
                  Solo para esta oración. Tu ruta te espera donde la dejaste.
                </p>
              )}
              <div className="mt-4 border-b border-line">
                {active ? (
                  <RowButton
                    icon={Undo2}
                    label="Volver a mi ruta"
                    value={active.route.name}
                    onClick={() => onChange({ ...draft, free: false })}
                  />
                ) : (
                  <RowButton
                    icon={BookOpen}
                    label="Rutas de lectura"
                    value="Elegir"
                    onClick={onOpenRoutes}
                  />
                )}
              </div>
            </div>
          )}
          <div>
            <label htmlFor="intention" className="mb-2 block text-[0.9375rem] text-muted">
              Intención o pregunta (opcional)
            </label>
            <textarea
              id="intention"
              value={draft.intention}
              rows={2}
              maxLength={240}
              placeholder="¿Qué traigo hoy a la oración?"
              onChange={(event) => onChange({ ...draft, intention: event.target.value })}
              className="field block resize-none"
            />
          </div>
        </div>

        <div>
          <DurationPicker
            durations={following ? following.progress.durations : ownDurations}
            onChange={(durations) =>
              following
                ? updateProgress(following.route, { durations })
                : durationSettings.set(durations)
            }
          />
          <div className="mt-3 border-t border-line">
            <RowButton icon={Music2} label="Sonido" value={sound} onClick={openSheet} />
          </div>
        </div>
      </div>

      <SiteFooter />

      <div className="safe-bottom pointer-events-none sticky bottom-0 bg-linear-to-t from-ground from-75% to-transparent pt-6 lg:mx-auto lg:w-full lg:max-w-md">
        {install.available && <InstallBanner onInstall={install.start} />}
        <Button onClick={onBegin} className="pointer-events-auto">
          Iniciar oración
        </Button>
      </div>
      {install.sheet}
    </main>
  );
}
