import { createPersistedStore } from "@/lib/persisted-store";
import {
  APPEARANCE_KEY,
  DEFAULT_APPEARANCE,
  SIZES,
  THEMES,
  type Appearance,
} from "./appearance-model";

export const appearanceStore = createPersistedStore<Appearance>(
  APPEARANCE_KEY,
  DEFAULT_APPEARANCE,
  (raw) => {
    const data = (raw ?? {}) as Partial<Appearance>;
    return {
      theme: THEMES.find((theme) => theme === data.theme) ?? DEFAULT_APPEARANCE.theme,
      size: SIZES[data.size ?? -1] ? (data.size as number) : DEFAULT_APPEARANCE.size,
      wide: data.wide === true,
    };
  },
);
