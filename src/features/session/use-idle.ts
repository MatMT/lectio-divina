import { useEffect, useState } from "react";

/** True tras un rato sin tocar la pantalla. */
export function useIdle(delay: number): boolean {
  const [idle, setIdle] = useState(false);

  useEffect(() => {
    let timer = setTimeout(() => setIdle(true), delay);
    const wake = () => {
      clearTimeout(timer);
      setIdle(false);
      timer = setTimeout(() => setIdle(true), delay);
    };
    const events = ["pointerdown", "pointermove", "keydown", "focusin"] as const;
    events.forEach((name) => document.addEventListener(name, wake));
    return () => {
      clearTimeout(timer);
      events.forEach((name) => document.removeEventListener(name, wake));
    };
  }, [delay]);

  return idle;
}
