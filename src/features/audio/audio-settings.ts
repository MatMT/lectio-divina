import { createPersistedStore } from "@/lib/persisted-store";

export const AMBIENTS = ["rain", "wind", "brown"] as const;
export type Ambient = (typeof AMBIENTS)[number];

export const AMBIENT_LABELS: Record<Ambient, string> = {
  rain: "Lluvia suave",
  wind: "Viento nocturno",
  brown: "Ruido marrón cálido",
};

export const AUDIO_MODES = ["ambient", "music", "silence"] as const;
export type AudioMode = (typeof AUDIO_MODES)[number];

export type AudioSettings = {
  mode: AudioMode;
  ambient: Ambient;
  /** De 0 a 1, el mismo para todos los sonidos de ambiente. */
  volume: number;
  link: string;
  bell: boolean;
};

const DEFAULTS: AudioSettings = {
  mode: "ambient",
  ambient: "rain",
  volume: 0.5,
  link: "",
  bell: true,
};

function parse(raw: unknown): AudioSettings {
  const data = (raw ?? {}) as Partial<AudioSettings>;
  const ambient = AMBIENTS.find((id) => id === data.ambient) ?? DEFAULTS.ambient;
  // Antes cada sonido tenía su volumen: se conserva el del elegido.
  const saved = data as { volumes?: Partial<Record<Ambient, unknown>> };
  const volume = data.volume ?? saved.volumes?.[ambient];
  // Así se llamaba el modo Música en la primera versión.
  const savedMode = (data.mode as string) === "embed" ? "music" : data.mode;
  return {
    mode: AUDIO_MODES.find((mode) => mode === savedMode) ?? DEFAULTS.mode,
    ambient,
    volume: typeof volume === "number" && volume >= 0 && volume <= 1 ? volume : DEFAULTS.volume,
    link: typeof data.link === "string" ? data.link : "",
    bell: typeof data.bell === "boolean" ? data.bell : true,
  };
}

export const audioSettings = createPersistedStore("lectio:audio", DEFAULTS, parse);
