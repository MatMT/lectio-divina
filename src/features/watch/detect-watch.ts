/** Un reloj, aunque su navegador finja 320 px de ancho. Ningún teléfono es tan bajo. */
const SMALL = "(max-width: 260px), (max-width: 330px) and (max-height: 420px)";

/** Va en <head>: oculta el inicio del teléfono antes de pintar. «#reloj» fuerza esta versión. */
export const WATCH_SCRIPT = `try{if(location.hash==="#reloj"||/Watch/.test(navigator.userAgent)||matchMedia("${SMALL}").matches)document.documentElement.dataset.watch=""}catch(e){}`;

let watch: boolean | undefined;

/** Se decide una vez, para no cambiar de versión si se abre un teclado. */
export function isWatch(): boolean {
  watch ??= document.documentElement.dataset.watch !== undefined || matchMedia(SMALL).matches;
  return watch;
}
