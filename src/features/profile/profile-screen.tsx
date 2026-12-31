"use client";

import { Compass, Download } from "lucide-react";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { RowButton } from "@/components/ui/row-button";
import { Screen } from "@/components/ui/screen";
import { SwitchRow } from "@/components/ui/switch-row";
import { useInstall } from "@/features/install/use-install";
import { SourcesLink } from "@/features/welcome/sources";
import { guideStore } from "@/features/welcome/welcome-store";
import { ProfileFields } from "./profile-fields";
import { useProfileForm } from "./use-profile-form";

type ProfileScreenProps = { onBack: () => void; onOpenWelcome: () => void };

export function ProfileScreen({ onBack, onOpenWelcome }: ProfileScreenProps) {
  const { fields, error, save } = useProfileForm();
  const guided = guideStore.useStore();
  const install = useInstall();

  function submit(event: FormEvent) {
    event.preventDefault();
    if (save()) onBack();
  }

  return (
    <Screen title="Tu perfil" onBack={onBack} backLabel="Volver al inicio">
      <p className="reading -mt-2 pb-7 text-muted">
        Ambos datos son opcionales y se quedan en este dispositivo.
      </p>
      <form onSubmit={submit} noValidate className="space-y-7">
        <ProfileFields {...fields} />
        <div>
          <p role="alert" className="reading pb-2 text-center">
            {error}
          </p>
          <Button type="submit">Guardar</Button>
        </div>
      </form>
      <div className="mt-8">
        <SwitchRow
          label="Guía en cada paso"
          hint="Una explicación breve durante la oración"
          checked={guided}
          onChange={guideStore.set}
        />
        <div className="border-t border-line">
          <RowButton icon={Compass} label="Ver la bienvenida" onClick={onOpenWelcome} />
        </div>
        {install.available && (
          <div className="border-t border-line">
            <RowButton
              icon={Download}
              label="Instalar en tu pantalla de inicio"
              onClick={install.start}
            />
          </div>
        )}
      </div>
      <SourcesLink className="mt-4 w-full" />
      {install.sheet}
    </Screen>
  );
}
