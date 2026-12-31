/**
 * Lógica pura del temporizador. Se calcula con la hora real y no contando
 * intervalos: si iOS congela la página, al volver el tiempo sigue siendo exacto.
 */
export type SessionState = {
  /** Minutos de cada paso. */
  durations: readonly number[];
  step: number;
  /** Momento desde el que corre el reloj; null si está en pausa. */
  anchor: number | null;
  /** Milisegundos que quedaban en `anchor`. */
  left: number;
  now: number;
};

export type SessionAction =
  | { type: "tick"; now: number }
  | { type: "toggle"; now: number }
  | { type: "go"; step: number; now: number };

const toMs = (minutes: number) => minutes * 60_000;

export function startSession(durations: readonly number[], now: number): SessionState {
  return { durations, step: 0, anchor: now, left: toMs(durations[0]), now };
}

export function remainingMs(state: SessionState): number {
  if (state.anchor === null) return state.left;
  return Math.max(0, state.left - (state.now - state.anchor));
}

/** True cuando el último paso agotó su tiempo. */
export function isTimeUp(state: SessionState): boolean {
  return state.step === state.durations.length - 1 && state.left === 0;
}

function tick(state: SessionState, now: number): SessionState {
  if (state.anchor === null) return state;
  const last = state.durations.length - 1;
  let { step, anchor, left } = state;
  while (now - anchor >= left) {
    if (step === last) return { ...state, step, anchor: null, left: 0, now };
    anchor += left;
    step += 1;
    left = toMs(state.durations[step]);
  }
  return { ...state, step, anchor, left, now };
}

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  const { now } = action;
  switch (action.type) {
    case "tick":
      return tick(state, now);
    case "toggle": {
      if (isTimeUp(state)) return state;
      if (state.anchor === null) return { ...state, anchor: now, now };
      const current = tick(state, now);
      return { ...current, left: remainingMs(current), anchor: null };
    }
    case "go": {
      const step = action.step;
      if (step < 0 || step >= state.durations.length) return state;
      // Si estaba en pausa se mantiene en pausa, salvo que el tiempo ya terminara.
      const paused = state.anchor === null && !isTimeUp(state);
      return {
        ...state,
        step,
        left: toMs(state.durations[step]),
        anchor: paused ? null : now,
        now,
      };
    }
  }
}
