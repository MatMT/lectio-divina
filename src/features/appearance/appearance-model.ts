export const THEMES = ["night", "light", "sepia"] as const;
export type Theme = (typeof THEMES)[number];

export const THEME_LABELS: Record<Theme, string> = {
  night: "Oscuro",
  light: "Claro",
  sepia: "Sepia",
};

/** Fondo de cada tema; coincide con --color-ground en globals.css. */
export const THEME_GROUNDS: Record<Theme, string> = {
  night: "#12100e",
  light: "#f6f3ec",
  sepia: "#ecdfc6",
};

export const SIZES = [
  { label: "Pequeño", scale: 0.9 },
  { label: "Normal", scale: 1 },
  { label: "Grande", scale: 1.15 },
  { label: "Muy grande", scale: 1.3 },
  { label: "Máximo", scale: 1.5 },
] as const;

export type Appearance = { theme: Theme; size: number; wide: boolean };

export const APPEARANCE_KEY = "lectio:appearance";
export const DEFAULT_APPEARANCE: Appearance = { theme: "night", size: 1, wide: false };

export function applyAppearance({ theme, size, wide }: Appearance) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.leading = wide ? "wide" : "normal";
  root.style.fontSize = `${SIZES[size].scale * 100}%`;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute("content", THEME_GROUNDS[theme]));
}

/** Va en <head> y corre antes de pintar, para que la app no abra un instante en otro tema. */
export const APPEARANCE_SCRIPT = `try{var a=JSON.parse(localStorage.getItem("${APPEARANCE_KEY}"))||{},r=document.documentElement,s=${JSON.stringify(
  SIZES.map(({ scale }) => scale),
)}[a.size];if(${JSON.stringify(
  THEMES,
)}.includes(a.theme))r.dataset.theme=a.theme;if(a.wide===true)r.dataset.leading="wide";if(s)r.style.fontSize=s*100+"%"}catch(e){}`;
