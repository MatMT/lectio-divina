import { Sheet } from "@/components/ui/sheet";
import { LeadingPicker, SizeSlider, ThemePicker } from "./appearance-controls";
import type { Appearance } from "./appearance-model";

type AppearanceSheetProps = { open: boolean; onClose: () => void; appearance: Appearance };

export function AppearanceSheet({ open, onClose, appearance }: AppearanceSheetProps) {
  return (
    <Sheet open={open} onClose={onClose} title="Ajustes de lectura">
      <SizeSlider size={appearance.size} />
      <p className="reading min-h-24 py-4 text-center text-[1.0625rem]">
        Lee despacio y deja que una palabra se quede contigo.
      </p>
      <div className="space-y-4 pb-2">
        <LeadingPicker wide={appearance.wide} />
        <ThemePicker theme={appearance.theme} />
      </div>
    </Sheet>
  );
}
