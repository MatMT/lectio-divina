"use client";

import {
  BookOpen,
  ChevronLeft,
  Flame,
  Footprints,
  HeartHandshake,
  LifeBuoy,
  MessageCircle,
  Moon,
  Mountain,
  Quote,
  Signpost,
  Sprout,
  Sun,
  Wind,
  type LucideIcon,
} from "lucide-react";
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
import { THEME_LABELS, THEMES, type Theme } from "@/features/appearance/appearance-model";
import { appearanceStore } from "@/features/appearance/appearance-store";
import { ProfileFields } from "@/features/profile/profile-fields";
import { useProfileForm } from "@/features/profile/use-profile-form";
import {
  activeRoute,
  findRoute,
  followRoute,
  routesStore,
  updateProgress,
} from "@/features/routes/routes-store";
import { STEPS } from "@/features/session/steps";
import { distribute } from "@/features/setup/durations";
import { durationSettings } from "@/features/setup/session-settings";
import { SourcesLink } from "./sources";
import { EXPERIENCES, GOALS, recommend, type Experience, type Goal } from "./welcome-model";
import { guideStore, welcomeStore } from "./welcome-store";

const EXPERIENCE_ICONS: Record<Experience, LucideIcon> = {
  first: Sprout,
  some: BookOpen,
  regular: Flame,
};

const GOAL_ICONS: Record<Goal, LucideIcon> = {
  peace: Moon,
  jesus: BookOpen,
  decide: Signpost,
  strength: Mountain,
  forgive: HeartHandshake,
  heal: Sun,
  help: LifeBuoy,
};

const STEP_ICONS: Record<(typeof STEPS)[number]["id"], LucideIcon> = {
  lectio: BookOpen,
  meditatio: Quote,
  oratio: MessageCircle,
  contemplatio: Wind,
  actio: Footprints,
};

const CARD =
  "rounded-2xl border border-line bg-surface transition active:scale-98 aria-pressed:border-accent";

/** Los elementos entran uno tras otro. */
const delay = (order: number): CSSProperties => ({ animationDelay: `${order * 70}ms` });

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
      className="animate-slide text-[2rem] leading-[1.15] font-semibold tracking-tight text-balance outline-none"
    >
      {text}
    </h1>
  );
  const lead = (text: string) => (
    <p className="reading mt-3 animate-slide text-[1.0625rem] text-ink/80" style={delay(1)}>
      {text}
    </p>
  );

  function content(): { body: ReactNode; actions?: ReactNode } {
    switch (page) {
      case "hello":
        return {
          body: (
            <div className="my-auto text-center">
              <div className="relative mx-auto mb-10 grid size-36 animate-appear place-items-center">
                <span
                  aria-hidden
                  className="absolute -inset-10 animate-breathe rounded-full bg-radial from-accent/40 to-transparent to-70%"
                />
                <Flame
                  size="5.5rem"
                  strokeWidth={1.25}
                  className="relative text-accent"
                  aria-hidden
                />
              </div>
              {title("Ora con la Palabra, paso a paso")}
              {lead("No necesitas experiencia.")}
              <SourcesLink className="mt-4" />
            </div>
          ),
          actions: <Button onClick={next}>Comenzar</Button>,
        };
      case "profile":
        return {
          body: (
            <form id="welcome-profile" onSubmit={submitProfile} noValidate>
              {title("¿Quién ora?")}
              {lead("Es opcional y se queda en tu dispositivo.")}
              <div className="mt-8 animate-slide space-y-7" style={delay(2)}>
                <ProfileFields {...profile.fields} />
              </div>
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
            <>
              {title("Elige tu ambiente")}
              <div className="mt-8">
                <ThemeCards theme={appearance.theme} />
              </div>
              <h2 className="mt-10 text-[1.0625rem] font-medium">Tamaño de letra</h2>
              <SizeSlider size={appearance.size} />
            </>
          ),
          actions: <Button onClick={next}>Continuar</Button>,
        };
      case "experience":
        return {
          body: (
            <>
              {title("¿Has orado así antes?")}
              <ul className="mt-8 space-y-3">
                {EXPERIENCES.map(({ id, label, hint }, position) => (
                  <li key={id} className="animate-rise" style={delay(position + 1)}>
                    <button
                      type="button"
                      aria-pressed={experience === id}
                      onClick={() => {
                        setExperience(id);
                        go(id === "regular" ? "goal" : "method");
                      }}
                      className={`flex min-h-22 w-full items-center gap-4 px-4 py-4 text-left ${CARD}`}
                    >
                      <IconChip icon={EXPERIENCE_ICONS[id]} />
                      <span className="flex-1">
                        <span className="block text-[1.125rem] font-medium">{label}</span>
                        <span className="mt-0.5 block text-[0.9375rem] text-muted">{hint}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ),
        };
      case "method":
        return {
          body: (
            <>
              {title("Cinco pasos, sin prisa")}
              {lead("Ten tu Biblia a mano.")}
              <ol className="mt-8">
                {STEPS.map(({ id, plain, short }, position) => (
                  <li
                    key={id}
                    className="relative flex animate-rise items-center gap-4 pb-6 last:pb-0"
                    style={delay(position * 2 + 1)}
                  >
                    {position < STEPS.length - 1 && (
                      <span
                        aria-hidden
                        className="absolute top-12 bottom-0 left-6 w-px bg-accent/40"
                      />
                    )}
                    <IconChip icon={STEP_ICONS[id]} />
                    <span>
                      <span className="block text-[1.1875rem] font-medium">{plain}</span>
                      <span className="block text-muted">{short}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <SourcesLink
                label="Origen del método y Biblias en línea"
                className="mt-4 text-left"
              />
            </>
          ),
          actions: <Button onClick={next}>Continuar</Button>,
        };
      case "goal":
        return {
          body: (
            <>
              {title("¿Qué buscas hoy?")}
              <ul className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))] gap-3">
                {GOALS.map(({ id, label }, position) => (
                  <li
                    key={id}
                    className="animate-rise last:col-span-full"
                    style={delay(position + 1)}
                  >
                    <button
                      type="button"
                      aria-pressed={goal === id}
                      onClick={() => {
                        setGoal(id);
                        go("route");
                      }}
                      className={`flex h-full w-full flex-col items-start gap-3 p-4 text-left text-[1.0625rem] leading-snug font-medium ${CARD}`}
                    >
                      <IconChip icon={GOAL_ICONS[id]} />
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </>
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
    const { reason } = GOALS.find(({ id }) => id === goal)!;
    return {
      body: (
        <>
          {title("Tu ruta para empezar")}
          {lead(`Porque ${reason}.`)}
          <section
            className="relative mt-8 animate-rise overflow-hidden rounded-3xl border border-accent/60 bg-surface p-6 text-center"
            style={delay(3)}
          >
            <span
              aria-hidden
              className="absolute -top-28 left-1/2 size-64 -translate-x-1/2 rounded-full bg-radial from-accent/30 to-transparent to-70%"
            />
            <div className="relative">
              <IconChip icon={GOAL_ICONS[goal]} className="mx-auto" />
              <h2 className="mt-4 text-[1.5rem] leading-tight font-semibold text-balance">
                {route.name}
              </h2>
              <p className="mt-2 font-medium text-accent">
                {route.days.length} días · {minutes} min
              </p>
              <p className="mt-6 border-t border-line pt-5 text-[0.9375rem] text-muted">
                {same && current.progress.day > 0 ? "Próxima lectura" : "Primera lectura"}
              </p>
              <p className="mt-1 text-[1.25rem] font-medium">{day.passage}</p>
            </div>
          </section>
          {current && !same && (
            <p className="reading mt-4 text-center text-[0.9375rem] text-muted">
              Ahora sigues «{current.route.name}». Su avance se guarda.
            </p>
          )}
          <SourcesLink label="¿De dónde salen las rutas?" className="mt-2" />
        </>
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
        className="flex flex-1 flex-col pt-7 pb-6"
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

type IconChipProps = { icon: LucideIcon; className?: string };

function IconChip({ icon: Icon, className = "" }: IconChipProps) {
  return (
    <span
      className={`grid size-12 shrink-0 place-items-center rounded-full bg-accent text-on-accent ${className}`}
    >
      <Icon size="24px" strokeWidth={1.75} aria-hidden />
    </span>
  );
}

/** Cada tema se muestra con sus propios colores. */
function ThemeCards({ theme }: { theme: Theme }) {
  return (
    <div role="group" aria-label="Tema" className="grid grid-cols-3 gap-3">
      {THEMES.map((id, position) => (
        <button
          key={id}
          type="button"
          aria-pressed={theme === id}
          onClick={() => appearanceStore.set({ ...appearanceStore.get(), theme: id })}
          className="group animate-rise text-center"
          style={delay(position + 1)}
        >
          <span
            data-theme={id}
            className="flex aspect-3/4 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-line bg-ground transition group-active:scale-97 group-aria-pressed:border-accent"
          >
            <span className="text-[34px] leading-none font-medium text-ink">Aa</span>
            <span className="h-1 w-10 rounded-full bg-muted" />
            <span className="h-3 w-12 rounded-full bg-accent" />
          </span>
          <span className="mt-2 block text-muted group-aria-pressed:font-medium group-aria-pressed:text-ink">
            {THEME_LABELS[id]}
          </span>
        </button>
      ))}
    </div>
  );
}
