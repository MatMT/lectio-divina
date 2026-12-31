import { EllipsisVertical, Share, Smartphone, SquarePlus, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";

type Step = { icon: LucideIcon; text: string; hint?: string };

const IOS_STEPS: Step[] = [
  {
    icon: Share,
    text: "Toca Compartir en la barra de Safari",
    hint: "Si no lo ves, toca antes los tres puntos.",
  },
  {
    icon: SquarePlus,
    text: "Elige «Agregar a pantalla de inicio»",
    hint: "Puede que tengas que bajar en la lista.",
  },
  { icon: Smartphone, text: "Toca Agregar y abre Lectio desde su ícono" },
];

const ANDROID_STEPS: Step[] = [
  { icon: EllipsisVertical, text: "Abre el menú del navegador" },
  {
    icon: SquarePlus,
    text: "Elige «Instalar app» o «Agregar a la pantalla principal»",
  },
  { icon: Smartphone, text: "Confirma y abre Lectio desde su ícono" },
];

type InstallSheetProps = { open: boolean; onClose: () => void; android: boolean };

export function InstallSheet({ open, onClose, android }: InstallSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title="Instalar Lectio">
      <ol className="py-1">
        {(android ? ANDROID_STEPS : IOS_STEPS).map(({ icon: Icon, text, hint }) => (
          <li key={text} className="flex items-center gap-4 border-b border-line py-4">
            <Icon size="1.5rem" strokeWidth={1.75} className="shrink-0 text-accent" aria-hidden />
            <span>
              <span className="block">{text}</span>
              {hint && <span className="mt-0.5 block text-[0.9375rem] text-muted">{hint}</span>}
            </span>
          </li>
        ))}
      </ol>
      <p className="reading py-4 text-[0.9375rem] text-muted">
        {android
          ? "Si no aparece esa opción, abre esta página en Chrome."
          : "Si no aparece esa opción, abre esta página en Safari. La app instalada empieza vacía: si ya guardaste algo aquí, exporta antes una copia desde el cuaderno."}
      </p>
      <Button onClick={onClose}>Entendido</Button>
    </Sheet>
  );
}
