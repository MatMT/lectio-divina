import { useSyncExternalStore } from "react";
import { formatToday, greeting } from "./format";

const subscribe = (listener: () => void) => {
  document.addEventListener("visibilitychange", listener);
  return () => document.removeEventListener("visibilitychange", listener);
};
const empty = () => "";

/** Fecha y saludo de este momento; vacíos en el HTML estático, que se genera otro día. */
export function useToday() {
  return {
    date: useSyncExternalStore(subscribe, formatToday, empty),
    greeting: useSyncExternalStore(subscribe, greeting, empty),
  };
}
