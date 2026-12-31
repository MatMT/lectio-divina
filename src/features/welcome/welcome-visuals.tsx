"use client";

import {
  BookOpen,
  Flame,
  Footprints,
  HeartHandshake,
  LifeBuoy,
  Lock,
  MessageCircle,
  Minus,
  Moon,
  Mountain,
  Plus,
  Quote,
  Signpost,
  Sun,
  UserRound,
  Wind,
  X,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { THEME_LABELS, THEMES, type Theme } from "@/features/appearance/appearance-model";
import { appearanceStore } from "@/features/appearance/appearance-store";
import { MAX_NAME } from "@/features/profile/profile-store";
import { STEPS } from "@/features/session/steps";
import { EXPERIENCES, GOALS, type Experience, type Goal } from "./welcome-model";

export const GOAL_ICONS: Record<Goal, LucideIcon> = {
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

/** Los elementos entran uno tras otro. */
export const delay = (order: number): CSSProperties => ({ animationDelay: `${order * 70}ms` });

export function Glow({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`absolute animate-breathe rounded-full bg-radial from-accent/40 to-transparent to-70% ${className}`}
    />
  );
}

const AGES = { min: 5, max: 100, start: 30 };

type ProfilePortraitProps = {
  name: string;
  age: string;
  onName: (value: string) => void;
  onAge: (value: string) => void;
};

/** El retrato toma la inicial mientras se escribe el nombre. */
export function ProfilePortrait({ name, age, onName, onAge }: ProfilePortraitProps) {
  const initial = [...name.trim()][0]?.toLocaleUpperCase("es") ?? "";
  const known = age !== "";
  const value = Math.min(AGES.max, Math.max(AGES.min, Number(age) || AGES.start));
  const fill = known ? ((value - AGES.min) / (AGES.max - AGES.min)) * 100 : 0;
  const step = (change: number) =>
    onAge(String(known ? Math.min(AGES.max, Math.max(AGES.min, value + change)) : value));

  return (
    <div className="text-center">
      <div className="relative mx-auto grid size-32 animate-rise place-items-center" aria-hidden>
        <Glow className="-inset-8" />
        <span className="relative grid size-full place-items-center rounded-full border-2 border-accent bg-surface text-accent">
          <span key={initial} className="animate-pop text-[60px] leading-none font-light">
            {initial || <UserRound size="56px" strokeWidth={1.25} />}
          </span>
        </span>
      </div>
      <input
        value={name}
        maxLength={MAX_NAME}
        autoComplete="given-name"
        autoCapitalize="words"
        enterKeyHint="done"
        aria-label="Tu nombre"
        placeholder="Tu nombre"
        onChange={(event) => onName(event.target.value)}
        className="mt-6 w-full animate-rise rounded-none border-b-2 border-line bg-transparent pb-2 text-center text-[1.75rem] font-medium outline-none focus:border-accent"
        style={delay(1)}
      />
      <div className="mt-9 animate-rise" style={delay(2)}>
        <p className="relative flex min-h-12 items-center justify-center" aria-hidden={!known}>
          {known ? (
            <>
              <span className="text-[1.75rem] font-medium tabular-nums">{age}</span>
              <span className="ml-2 text-muted">años</span>
              <IconButton
                icon={X}
                label="Quitar la edad"
                onClick={() => onAge("")}
                className="absolute right-0 text-muted!"
              />
            </>
          ) : (
            <span className="text-[1.75rem] font-medium text-muted">Tu edad</span>
          )}
        </p>
        <div className="flex items-center gap-1">
          <IconButton icon={Minus} label="Un año menos" onClick={() => step(-1)} />
          <input
            type="range"
            min={AGES.min}
            max={AGES.max}
            value={value}
            aria-label="Tu edad"
            aria-valuetext={known ? `${age} años` : "Sin indicar"}
            onChange={(event) => onAge(event.target.value)}
            className="slider"
            style={{ "--fill": `${fill}%` } as CSSProperties}
          />
          <IconButton icon={Plus} label="Un año más" onClick={() => step(1)} />
        </div>
      </div>
      <p className="mt-6 flex items-center justify-center gap-2 text-[0.9375rem] text-muted">
        <Lock size="1rem" strokeWidth={1.75} aria-hidden />
        Solo en este dispositivo
      </p>
    </div>
  );
}

/** Cada tema se muestra con sus propios colores. */
export function ThemeCards({ theme }: { theme: Theme }) {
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

/** La llama crece con la experiencia. */
const FLAMES: Record<Experience, { size: number; glow: string }> = {
  first: { size: 32, glow: "opacity-30" },
  some: { size: 56, glow: "opacity-60" },
  regular: { size: 84, glow: "" },
};

type ExperienceFlamesProps = { value: Experience | null; onChoose: (id: Experience) => void };

export function ExperienceFlames({ value, onChoose }: ExperienceFlamesProps) {
  return (
    <ul className="grid grid-cols-3 gap-3">
      {EXPERIENCES.map(({ id, label }, position) => (
        <li key={id} className="animate-rise" style={delay(position * 2 + 1)}>
          <button
            type="button"
            aria-pressed={value === id}
            onClick={() => onChoose(id)}
            className="flex h-full w-full flex-col items-center rounded-3xl border-2 border-line bg-surface px-1 pt-6 pb-5 transition active:scale-97 active:border-accent aria-pressed:border-accent"
          >
            <span className="relative flex h-28 w-full items-end justify-center overflow-hidden pb-2">
              <span className={`absolute inset-0 ${FLAMES[id].glow}`}>
                <Glow className="inset-0" />
              </span>
              <Flame
                size={FLAMES[id].size}
                absoluteStrokeWidth
                strokeWidth={2.25}
                className="relative text-accent"
                aria-hidden
              />
            </span>
            <span className="mt-3 text-[min(1.0625rem,4.6vw)] leading-tight font-medium">{label}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

const STEP_TIME = 2_000;
/** Cada arco ocupa casi un quinto del anillo; el resto es separación. */
const ARC = 17;

/** Los cinco pasos en un anillo como el del temporizador. Se recorre solo una vez. */
export function StepsRing() {
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);
  const { id, invite } = STEPS[step];
  const Icon = STEP_ICONS[id];
  const last = step === STEPS.length - 1;

  useEffect(() => {
    // Con «reducir movimiento», solo avanza al tocar.
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setAuto(true), 500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!auto || last) return;
    const timer = setTimeout(() => setStep(step + 1), STEP_TIME);
    return () => clearTimeout(timer);
  }, [auto, step, last]);

  return (
    <div className="text-center">
      <div className="relative mx-auto grid size-60 max-w-full animate-rise place-items-center">
        <Glow className="inset-2" />
        <svg viewBox="0 0 200 200" className="absolute inset-0 -rotate-90" fill="none" aria-hidden>
          {STEPS.map((item, position) => (
            <g key={item.id} transform={`rotate(${position * 72 + 5} 100 100)`} strokeWidth="6">
              <Arc className="stroke-line" />
              {position <= step && (
                <Arc className={`stroke-accent ${position === step ? "animate-arc" : ""}`} />
              )}
            </g>
          ))}
        </svg>
        <span key={id} className="relative animate-pop text-accent">
          <Icon size="88px" strokeWidth={1.25} aria-hidden />
        </span>
      </div>
      <p
        key={invite}
        className="mt-7 min-h-[1.25em] animate-rise text-[1.75rem] leading-tight font-semibold text-balance"
      >
        {invite}
      </p>
      <ol className="mt-6 flex justify-center gap-2">
        {STEPS.map((item, position) => {
          const Small = STEP_ICONS[item.id];
          return (
            <li key={item.id}>
              <button
                type="button"
                aria-label={`Paso ${position + 1}: ${item.invite}`}
                aria-pressed={position === step}
                onClick={() => {
                  setAuto(false);
                  setStep(position);
                }}
                className="grid size-12 place-items-center rounded-full bg-surface text-muted transition aria-pressed:bg-accent aria-pressed:text-on-accent"
              >
                <Small size="22px" strokeWidth={1.75} aria-hidden />
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Arc({ className }: { className: string }) {
  return (
    <circle
      cx="100"
      cy="100"
      r="96"
      pathLength={100}
      strokeDasharray={`${ARC} 200`}
      strokeLinecap="round"
      className={className}
    />
  );
}

type GoalBubblesProps = { value: Goal | null; onChoose: (id: Goal) => void };

export function GoalBubbles({ value, onChoose }: GoalBubblesProps) {
  return (
    <ul className="flex flex-wrap justify-center gap-x-2 gap-y-6">
      {GOALS.map(({ id, label }, position) => {
        const Icon = GOAL_ICONS[id];
        return (
          <li key={id} className="w-26 animate-rise" style={delay(position + 1)}>
            <button
              type="button"
              aria-pressed={value === id}
              onClick={() => onChoose(id)}
              className="group flex w-full flex-col items-center gap-2 font-medium"
            >
              <span className="grid size-20 place-items-center rounded-full border-2 border-line bg-surface text-accent transition group-active:scale-95 group-active:bg-accent group-active:text-on-accent group-aria-pressed:bg-accent group-aria-pressed:text-on-accent">
                <Icon size="34px" strokeWidth={1.5} aria-hidden />
              </span>
              {label}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
