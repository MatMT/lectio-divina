export type MusicLink = { service: "Spotify" | "Apple Music"; url: string };

const SPOTIFY_KINDS = "track|playlist|album|artist|episode|show";
const SPOTIFY_URI = new RegExp(`^spotify:(${SPOTIFY_KINDS}):([A-Za-z0-9]+)$`);
const SPOTIFY_PATH = new RegExp(
  `^/(?:intl-[a-z-]+/)?(?:embed/)?(${SPOTIFY_KINDS})/([A-Za-z0-9]+)/?$`,
  "i",
);
const APPLE_PATH = /^\/[a-z]{2}\/(album|playlist|song|station)\/[^\s]+$/i;
const SHORT_HOSTS = ["spotify.link", "spotify.app.link"];

const spotify = (path: string): MusicLink => ({
  service: "Spotify",
  url: `https://open.spotify.com/${path}`,
});

/** Limpia un enlace pegado. Solo acepta los dominios oficiales; lo demás devuelve null. */
export function parseMusicLink(input: string): MusicLink | null {
  const text = input.trim();
  const uri = SPOTIFY_URI.exec(text);
  if (uri) return spotify(`${uri[1]}/${uri[2]}`);

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }

  if (url.hostname === "open.spotify.com") {
    const match = SPOTIFY_PATH.exec(url.pathname);
    return match && spotify(`${match[1].toLowerCase()}/${match[2]}`);
  }
  if (SHORT_HOSTS.includes(url.hostname) && /^\/[A-Za-z0-9]+$/.test(url.pathname)) {
    return { service: "Spotify", url: `https://${url.hostname}${url.pathname}` };
  }
  if (["music.apple.com", "embed.music.apple.com"].includes(url.hostname)) {
    if (!APPLE_PATH.test(url.pathname)) return null;
    const song = url.searchParams.get("i");
    return {
      service: "Apple Music",
      url: `https://music.apple.com${url.pathname}${song ? `?i=${encodeURIComponent(song)}` : ""}`,
    };
  }
  return null;
}
