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
  volumes: Record<Ambient, number>;
  link: string;
  bell: boolean;
};

const DEFAULTS: AudioSettings = {
  mode: "ambient",
  ambient: "rain",
  volumes: { rain: 0.5, wind: 0.5, brown: 0.5 },
  link: "",
  bell: true,
};

function parse(raw: unknown): AudioSettings {
  const data = (raw ?? {}) as Partial<AudioSettings>;
  const volume = (key: Ambient) => {
    const value = data.volumes?.[key];
    return typeof value === "number" && value >= 0 && value <= 1 ? value : DEFAULTS.volumes[key];
  };
  // Así se llamaba el modo Música en la primera versión.
  const savedMode = (data.mode as string) === "embed" ? "music" : data.mode;
  return {
    mode: AUDIO_MODES.find((mode) => mode === savedMode) ?? DEFAULTS.mode,
    ambient: AMBIENTS.find((id) => id === data.ambient) ?? DEFAULTS.ambient,
    volumes: { rain: volume("rain"), wind: volume("wind"), brown: volume("brown") },
    link: typeof data.link === "string" ? data.link : "",
    bell: typeof data.bell === "boolean" ? data.bell : true,
  };
}

export const audioSettings = createPersistedStore("lectio:audio", DEFAULTS, parse);
