import { useState } from "react";
import { DEFAULT_APPEARANCE } from "@/features/appearance/appearance-model";
import { appearanceStore } from "@/features/appearance/appearance-store";
import { LARGE_TEXT_AGE, parseAge, profileStore } from "./profile-store";

const LARGE_SIZE = 2;

/** Nombre y edad en edición. `save` devuelve false si algo no se pudo guardar. */
export function useProfileForm() {
  const [name, setName] = useState(() => profileStore.get().name);
  const [age, setAge] = useState(() => String(profileStore.get().age ?? ""));
  const [error, setError] = useState("");

  function save(): boolean {
    const parsed = parseAge(age);
    if (age.trim() && parsed === null) {
      setError("Escribe la edad en años, entre 1 y 120.");
      return false;
    }
    if (!profileStore.set({ name: name.trim(), age: parsed })) {
      setError("No se pudo guardar en este dispositivo.");
      return false;
    }
    // Solo si nadie ha ajustado la letra.
    if (
      parsed !== null &&
      parsed >= LARGE_TEXT_AGE &&
      appearanceStore.get() === DEFAULT_APPEARANCE
    ) {
      appearanceStore.set({ ...DEFAULT_APPEARANCE, size: LARGE_SIZE });
    }
    return true;
  }

  const fields = {
    name,
    age,
    onName: setName,
    onAge: (value: string) => {
      setAge(value);
      setError("");
    },
  };
  return { fields, error, save };
}
