"use client";

import { ArrowDown, ArrowUp, Check, GripVertical } from "lucide-react";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import type { RouteDay } from "./route-model";

type SortableDaysProps = {
  days: RouteDay[];
  /** Las primeras `locked` ya se rezaron y no se mueven. */
  locked: number;
  onMove: (from: number, to: number) => void;
};

type Drag = { from: number; to: number; offset: number; height: number };

/** Cerca de los bordes de la pantalla, la lista se desplaza sola. */
const EDGE = 110;
const MAX_SPEED = 14;

/** Lista para reordenar: se arrastra con el dedo, o con flechas y lector de pantalla. */
export function SortableDays({ days, locked, onMove }: SortableDaysProps) {
  const list = useRef<HTMLOListElement>(null);
  const stop = useRef<(() => void) | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => () => stop.current?.(), []);

  function move(from: number, to: number) {
    if (from === to || to < locked || to >= days.length) return;
    setMessage(`${days[from].passage || "Lectura libre"}, ahora en el lugar ${to + 1}`);
    onMove(from, to);
  }

  function start(event: ReactPointerEvent<HTMLButtonElement>, from: number) {
    if (event.button !== 0 || stop.current || !list.current) return;
    const { pointerId, currentTarget: handle } = event;
    handle.setPointerCapture(pointerId);

    // Las filas no cambian de sitio en el DOM hasta soltar: basta medirlas una vez.
    const rows = Array.from(list.current.children, (row) => {
      const { top, height } = row.getBoundingClientRect();
      return { height, center: top + window.scrollY + height / 2 };
    });
    const { height, center } = rows[from];
    const origin = event.clientY + window.scrollY;
    let pointer = event.clientY;
    let to = from;

    function update() {
      const offset = pointer + window.scrollY - origin;
      const position = center + offset;
      to = from;
      while (to < rows.length - 1 && position > rows[to + 1].center - height / 2) to++;
      while (to > locked && position < rows[to - 1].center + height / 2) to--;
      setDrag({ from, to, offset, height });
    }

    let frame = requestAnimationFrame(function scroll() {
      const above = EDGE - pointer;
      const below = pointer - (window.innerHeight - EDGE);
      const depth = above > 0 ? -above : Math.max(0, below);
      if (depth !== 0) {
        const before = window.scrollY;
        window.scrollBy(0, Math.max(-1, Math.min(1, depth / EDGE)) * MAX_SPEED);
        if (window.scrollY !== before) update();
      }
      frame = requestAnimationFrame(scroll);
    });

    const controller = new AbortController();
    const { signal } = controller;
    stop.current = () => {
      cancelAnimationFrame(frame);
      controller.abort();
      stop.current = null;
    };
    const finish = (commit: boolean) => {
      stop.current?.();
      setDrag(null);
      if (commit) move(from, to);
    };
    handle.addEventListener(
      "pointermove",
      (moved: PointerEvent) => {
        if (moved.pointerId !== pointerId) return;
        pointer = moved.clientY;
        update();
      },
      { signal },
    );
    handle.addEventListener(
      "pointerup",
      (e: PointerEvent) => e.pointerId === pointerId && finish(true),
      {
        signal,
      },
    );
    handle.addEventListener(
      "pointercancel",
      (e: PointerEvent) => e.pointerId === pointerId && finish(false),
      {
        signal,
      },
    );
    update();
  }

  function shift(index: number): number {
    if (!drag) return 0;
    if (index === drag.from) return drag.offset;
    if (index > drag.from && index <= drag.to) return -drag.height;
    if (index < drag.from && index >= drag.to) return drag.height;
    return 0;
  }

  return (
    <>
      <p role="status" className="sr-only">
        {message}
      </p>
      <ol ref={list}>
        {days.map((day, index) => {
          const name = day.passage || "Lectura libre";
          const fixed = index < locked;
          const held = drag?.from === index;
          return (
            <li
              key={index}
              style={{ transform: drag ? `translateY(${shift(index)}px)` : undefined }}
              className={`relative flex min-h-16 items-center gap-4 border-b border-line ${
                held
                  ? "z-10 rounded-xl bg-surface shadow-lg"
                  : drag
                    ? "transition-transform duration-200"
                    : ""
              }`}
            >
              <span className="w-[1.75em] shrink-0 text-right text-muted tabular-nums">
                {index + 1}
              </span>
              <span className="min-w-0 flex-1 py-3 wrap-anywhere">
                <span className={`block ${fixed ? "text-muted" : ""}`}>{name}</span>
                {day.title && (
                  <span className="block text-[0.9375rem] text-muted">{day.title}</span>
                )}
              </span>
              {fixed ? (
                <Check
                  size="1.25rem"
                  strokeWidth={1.75}
                  className="mr-3.5 shrink-0 text-muted"
                  aria-label="Rezada"
                />
              ) : (
                <>
                  <MoveButton
                    icon={ArrowUp}
                    label={`Subir ${name}`}
                    disabled={index === locked}
                    onClick={() => move(index, index - 1)}
                  />
                  <MoveButton
                    icon={ArrowDown}
                    label={`Bajar ${name}`}
                    disabled={index === days.length - 1}
                    onClick={() => move(index, index + 1)}
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-hidden
                    data-handle={index}
                    onPointerDown={(event) => start(event, index)}
                    onContextMenu={(event) => event.preventDefault()}
                    className="grid size-12 shrink-0 cursor-grab touch-none place-items-center text-accent select-none [-webkit-touch-callout:none] active:cursor-grabbing"
                  >
                    <GripVertical size="1.5rem" strokeWidth={1.75} aria-hidden />
                  </button>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </>
  );
}

type MoveButtonProps = {
  icon: typeof ArrowUp;
  label: string;
  disabled: boolean;
  onClick: () => void;
};

/** Solo aparece con el teclado; los lectores de pantalla siempre lo encuentran. */
function MoveButton({ icon: Icon, label, disabled, onClick }: MoveButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="sr-only text-accent focus-visible:not-sr-only focus-visible:p-2!"
    >
      <Icon size="1.5rem" strokeWidth={1.75} aria-hidden />
    </button>
  );
}
