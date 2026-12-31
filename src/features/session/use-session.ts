import { useEffect, useReducer, useRef } from "react";
import { audioEngine } from "@/features/audio/audio-engine";
import { isTimeUp, remainingMs, sessionReducer, startSession } from "./session-machine";

export function useSession(durations: readonly number[], bell: boolean) {
  const [state, dispatch] = useReducer(sessionReducer, durations, (minutes) =>
    startSession(minutes, Date.now()),
  );
  const running = state.anchor !== null;
  const timeUp = isTimeUp(state);

  useEffect(() => {
    if (!running) return;
    const tick = () => dispatch({ type: "tick", now: Date.now() });
    const interval = setInterval(tick, 250);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [running]);

  // Campana y vibración (donde exista) al cambiar de paso y al agotarse el último.
  const moment = timeUp ? "end" : state.step;
  const previous = useRef(moment);
  useEffect(() => {
    if (previous.current === moment) return;
    previous.current = moment;
    if (!bell) return;
    audioEngine.bell();
    navigator.vibrate?.(40);
  }, [moment, bell]);

  return {
    step: state.step,
    running,
    timeUp,
    remaining: remainingMs(state),
    total: state.durations[state.step] * 60_000,
    toggle: () => dispatch({ type: "toggle", now: Date.now() }),
    goTo: (step: number) => dispatch({ type: "go", step, now: Date.now() }),
  };
}
