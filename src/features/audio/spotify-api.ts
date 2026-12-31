/** Carga única de la API oficial de incrustados de Spotify. */

export type SpotifyController = {
  pause: () => void;
  resume: () => void;
  destroy: () => void;
  addListener: (
    event: "playback_update",
    listener: (event: { data: { isPaused: boolean } }) => void,
  ) => void;
};

type SpotifyIframeApi = {
  createController: (
    element: HTMLElement,
    options: { uri: string; width: string; height: number },
    callback: (controller: SpotifyController) => void,
  ) => void;
};

declare global {
  interface Window {
    onSpotifyIframeApiReady?: (api: SpotifyIframeApi) => void;
  }
}

let request: Promise<SpotifyIframeApi> | null = null;

export function loadSpotifyApi(): Promise<SpotifyIframeApi> {
  request ??= new Promise<SpotifyIframeApi>((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const script = document.createElement("script");
    script.src = "https://open.spotify.com/embed/iframe-api/v1";
    script.async = true;
    script.onerror = () => {
      request = null; // permite reintentar cuando vuelva la conexión
      script.remove();
      reject(new Error("No se pudo cargar Spotify"));
    };
    document.head.append(script);
  });
  return request;
}
