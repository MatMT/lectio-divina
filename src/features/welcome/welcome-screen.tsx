"use client";

import { BookOpen, ChevronLeft, Flame } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { Button } from "@/components/ui/button";
import { SizeSlider } from "@/features/appearance/appearance-controls";
import { appearanceStore } from "@/features/appearance/appearance-store";
import { useProfileForm } from "@/features/profile/use-profile-form";
import {
  activeRoute,
  findRoute,
  followRoute,
  routesStore,
  updateProgress,
} from "@/features/routes/routes-store";
import { distribute } from "@/features/setup/durations";
import { durationSettings } from "@/features/setup/session-settings";
import { recommend, type Experience, type Goal } from "./welcome-model";
import { guideStore, welcomeStore } from "./welcome-store";
import {
  delay,
  ExperienceFlames,
  Glow,
  GOAL_ICONS,
  GoalBubbles,
  ProfilePortrait,
  StepsRing,
  ThemeCards,
} from "./welcome-visuals";

type Page = "hello" | "profile" | "theme" | "experience" | "method" | "goal" | "route";

type WelcomeScreenProps = { onDone: () => void; onOpenRoutes: () => void };

export function WelcomeScreen({ onDone, onOpenRoutes }: WelcomeScreenProps) {
  const [page, setPage] = useState<Page>("hello");
  const [back, setBack] = useState(false);
  const [experience, setExperience] = useState<Experience | null>(null);
  const [goal, setGoal] = useState<Goal | null>(null);
  const appearance = appearanceStore.useStore();
  const routes = routesStore.useStore();
  const profile = useProfileForm();
  const heading = useRef<HTMLHeadingElement>(null);

  // Quien ya la reza no necesita la explicación de los pasos.
  const pages: Page[] = [
    "hello",
    "profile",
    "theme",
    "experience",
    ...(experience === "regular" ? [] : (["method"] as const)),
    "goal",
    "route",
  ];
  const index = pages.indexOf(page);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (page !== "hello") heading.current?.focus({ preventScroll: true });
  }, [page]);

  function go(target: Page) {
    setBack(pages.indexOf(target) >= 0 && pages.indexOf(target) < index);
    setPage(target);
  }

  const next = () => go(pages[index + 1]);

  function finish(then: () => void) {
    if (experience) {
      guideStore.set(experience !== "regular");
    } else if (welcomeStore.get() === "pending") {
      // Omitió sin responder: mejor una guía de más, que se apaga en el perfil.
      guideStore.set(true);
    }
    welcomeStore.set("done");
    then();
  }

  function submitProfile(event: FormEvent) {
    event.preventDefault();
    if (profile.save()) next();
  }

  const title = (text: string) => (
    <h1
      ref={heading}
      tabIndex={-1}
      className="animate-slide text-center text-[2rem] leading-[1.15] font-semibold tracking-tight text-balance outline-none"
    >
      {text}
    </h1>
  );
  function content(): { body: ReactNode; actions?: ReactNode } {
    switch (page) {
      case "hello":
        return {
          body: (
            <div className="my-auto">
              <div className="relative mx-auto mb-10 grid size-36 animate-appear place-items-center">
                <Glow className="-inset-10" />
                <Flame
                  size="5.5rem"
                  strokeWidth={1.25}
                  className="relative text-accent"
                  aria-hidden
                />
              </div>
              {title("Ora con la Palabra, paso a paso")}
            </div>
          ),
          actions: <Button onClick={next}>Comenzar</Button>,
        };
      case "profile":
        return {
          body: (
            <form id="welcome-profile" onSubmit={submitProfile} noValidate className="my-auto">
              <h1 ref={heading} tabIndex={-1} className="sr-only">
                Sobre ti
              </h1>
              <ProfilePortrait {...profile.fields} />
              <p role="alert" className="reading pt-4 text-center">
                {profile.error}
              </p>
            </form>
          ),
          actions: (
            <Button type="submit" form="welcome-profile">
              Continuar
            </Button>
          ),
        };
      case "theme":
        return {
          body: (
            <div className="my-auto">
              {title("Elige tu ambiente")}
              <div className="mt-9 mb-8">
                <ThemeCards theme={appearance.theme} />
              </div>
              <SizeSlider size={appearance.size} />
            </div>
          ),
          actions: <Button onClick={next}>Continuar</Button>,
        };
      case "experience":
        return {
          body: (
            <div className="my-auto space-y-10">
              {title("¿Ya rezas la lectio divina?")}
              <ExperienceFlames
                value={experience}
                onChoose={(id) => {
                  setExperience(id);
                  go(id === "regular" ? "goal" : "method");
                }}
              />
            </div>
          ),
        };
      case "method":
        return {
          body: (
            <div className="my-auto">
              <h1 ref={heading} tabIndex={-1} className="sr-only">
                Los cinco pasos
              </h1>
              <StepsRing />
            </div>
          ),
          actions: <Button onClick={next}>Continuar</Button>,
        };
      case "goal":
        return {
          body: (
            <div className="my-auto space-y-10">
              {title("¿Qué buscas hoy?")}
              <GoalBubbles
                value={goal}
                onChoose={(id) => {
                  setGoal(id);
                  go("route");
                }}
              />
            </div>
          ),
        };
      case "route":
        return recommendation();
    }
  }

  function recommendation(): { body: ReactNode; actions?: ReactNode } {
    if (!experience || !goal) return { body: null };
    const { routeId, minutes } = recommend(experience, goal);
    const route = findRoute(routes, routeId);
    if (!route) return { body: null };
    const current = activeRoute(routes);
    const same = current?.route.id === route.id;
    const day = route.days[same ? current.progress.day : 0];
    const Icon = GOAL_ICONS[goal];
    return {
      body: (
        <div className="my-auto">
          {title("Tu ruta")}
          <section
            className="relative mt-6 animate-rise overflow-hidden rounded-3xl border-2 border-accent bg-surface px-5 py-6 text-center"
            style={delay(2)}
          >
            <Glow className="-top-20 left-1/2 -ml-36 size-72" />
            <div className="relative">
              <span className="mx-auto grid size-16 animate-pop place-items-center rounded-full bg-accent text-on-accent">
                <Icon size="32px" strokeWidth={1.5} aria-hidden />
              </span>
              <h2 className="mt-4 text-[1.625rem] leading-tight font-semibold text-balance">
                {route.name}
              </h2>
              <div className="mt-5 flex justify-center divide-x divide-line">
                <Figure value={route.days.length} unit="días" />
                <Figure value={minutes} unit="min" />
              </div>
              <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-ground px-4 py-2 font-medium">
                <BookOpen size="1.125rem" strokeWidth={1.75} className="text-accent" aria-hidden />
                {day.passage}
              </p>
            </div>
          </section>
          {current && !same && (
            <p className="reading mt-4 text-center text-[0.9375rem] text-muted">
              Ahora sigues «{current.route.name}». Su avance se guarda.
            </p>
          )}
        </div>
      ),
      actions: (
        <>
          <Button
            onClick={() => {
              const durations = distribute(minutes);
              durationSettings.set(durations);
              followRoute(route);
              updateProgress(route, { durations });
              finish(onDone);
            }}
          >
            Seguir esta ruta
          </Button>
          {current && !same ? (
            <Button variant="quiet" onClick={() => finish(onDone)}>
              Quedarme con mi ruta
            </Button>
          ) : (
            <Button variant="quiet" onClick={() => finish(onOpenRoutes)}>
              Ver todas las rutas
            </Button>
          )}
        </>
      ),
    };
  }

  const { body, actions } = content();

  return (
    <main className="safe-x safe-top mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <header className="flex min-h-12 items-center justify-between">
        <div className="flex-1">
          {index > 0 && (
            <button
              type="button"
              onClick={() => go(pages[index - 1])}
              className="-ml-2 flex min-h-12 items-center gap-1 pr-3 text-accent active:opacity-70"
            >
              <ChevronLeft size="1.5rem" strokeWidth={1.75} className="shrink-0" aria-hidden />
              Atrás
            </button>
          )}
        </div>
        <div
          role="img"
          aria-label={`Pantalla ${index + 1} de ${pages.length}`}
          className="h-1 w-24 overflow-hidden rounded-full bg-line"
        >
          <div
            className="h-full origin-left rounded-full bg-accent transition-transform duration-500 ease-out"
            style={{ transform: `scaleX(${(index + 1) / pages.length})` }}
          />
        </div>
        <div className="flex flex-1 justify-end">
          <button
            type="button"
            onClick={() => finish(onDone)}
            className="-mr-3 min-h-12 px-3 text-muted active:text-ink"
          >
            Omitir
          </button>
        </div>
      </header>
      <div
        key={page}
        className="flex flex-1 flex-col py-4"
        style={{ "--from": back ? -1 : 1 } as CSSProperties}
      >
        {body}
      </div>
      {actions && (
        // Con «key», el botón no pasa a ser el «Continuar» del formulario a mitad del toque.
        <div
          key={`${page}-actions`}
          className="safe-bottom sticky bottom-0 bg-linear-to-t from-ground from-85% to-transparent pt-6"
        >
          {actions}
        </div>
      )}
    </main>
  );
}

function Figure({ value, unit }: { value: number; unit: string }) {
  return (
    <p className="px-6 leading-none">
      <span className="block text-[2.25rem] font-light tabular-nums">{value}</span>
      <span className="mt-1.5 block text-[0.9375rem] text-muted">{unit}</span>
    </p>
  );
}
