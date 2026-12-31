"use client";

import { Download } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { RowButton } from "@/components/ui/row-button";
import { Screen } from "@/components/ui/screen";
import { DEFAULT_APPEARANCE } from "@/features/appearance/appearance-model";
import { appearanceStore } from "@/features/appearance/appearance-store";
import { useInstall } from "@/features/install/use-install";
import { MAX_NAME, parseAge, profileStore } from "./profile-store";

/** Desde esta edad la letra empieza en «Grande», si nadie la ha ajustado. */
const LARGE_TEXT_AGE = 60;
const LARGE_SIZE = 2;

export function ProfileScreen({ onBack }: { onBack: () => void }) {
  const [name, setName] = useState(() => profileStore.get().name);
  const [age, setAge] = useState(() => String(profileStore.get().age ?? ""));
  const [error, setError] = useState("");
  const install = useInstall();

  function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = parseAge(age);
    if (age.trim() && parsed === null) {
      setError("Escribe la edad en años, entre 1 y 120.");
      return;
    }
    if (!profileStore.set({ name: name.trim(), age: parsed })) {
      setError("No se pudo guardar en este dispositivo.");
      return;
    }
    if (
      parsed !== null &&
      parsed >= LARGE_TEXT_AGE &&
      appearanceStore.get() === DEFAULT_APPEARANCE
    ) {
      appearanceStore.set({ ...DEFAULT_APPEARANCE, size: LARGE_SIZE });
    }
    onBack();
  }

  return (
    <Screen title="Tu perfil" onBack={onBack} backLabel="Volver al inicio">
      <p className="reading -mt-2 pb-7 text-muted">
        Ambos datos son opcionales y se quedan en este dispositivo.
      </p>
      <form onSubmit={submit} noValidate className="space-y-7">
        <div>
          <label htmlFor="profile-name" className="mb-2 block text-[0.9375rem] text-muted">
            ¿Cómo te llamas?
          </label>
          <input
            id="profile-name"
            value={name}
            maxLength={MAX_NAME}
            autoComplete="given-name"
            autoCapitalize="words"
            onChange={(event) => setName(event.target.value)}
            className="field"
          />
        </div>
        <div>
          <label htmlFor="profile-age" className="mb-2 block text-[0.9375rem] text-muted">
            Edad
          </label>
          <input
            id="profile-age"
            value={age}
            inputMode="numeric"
            maxLength={3}
            autoComplete="off"
            aria-describedby="profile-age-hint"
            onChange={(event) => {
              setAge(event.target.value);
              setError("");
            }}
            className="field"
          />
          <p id="profile-age-hint" className="reading mt-2 text-[0.9375rem] text-muted">
            Desde los {LARGE_TEXT_AGE} años, la letra empieza más grande. Puedes cambiarla en Aa.
          </p>
        </div>
        <div>
          <p role="alert" className="reading pb-2 text-center">
            {error}
          </p>
          <Button type="submit">Guardar</Button>
        </div>
      </form>
      {install.available && (
        <div className="mt-8 border-t border-line">
          <RowButton
            icon={Download}
            label="Instalar en tu pantalla de inicio"
            onClick={install.start}
          />
        </div>
      )}
      {install.sheet}
    </Screen>
  );
}
