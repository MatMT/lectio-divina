export type EmbedLink =
  | { service: "spotify"; uri: string }
  | { service: "apple"; url: string; height: number };

const SPOTIFY_KINDS = "track|playlist|album|artist|episode|show";
const SPOTIFY_URI = new RegExp(`^spotify:(${SPOTIFY_KINDS}):([A-Za-z0-9]+)$`);
const SPOTIFY_PATH = new RegExp(
  `^/(?:intl-[a-z-]+/)?(?:embed/)?(${SPOTIFY_KINDS})/([A-Za-z0-9]+)/?$`,
  "i",
);
const APPLE_PATH = /^\/[a-z]{2}\/(album|playlist|song|station)\/[^\s]+$/i;

/**
 * Convierte un enlace pegado en algo que se puede incrustar.
 * Solo acepta los dominios oficiales; cualquier otra cosa devuelve null.
 */
export function parseEmbedLink(input: string): EmbedLink | null {
  const text = input.trim();
  const uri = SPOTIFY_URI.exec(text);
  if (uri) return { service: "spotify", uri: text };

  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }

  if (url.hostname === "open.spotify.com") {
    const match = SPOTIFY_PATH.exec(url.pathname);
    return match
      ? { service: "spotify", uri: `spotify:${match[1].toLowerCase()}:${match[2]}` }
      : null;
  }

  if (["music.apple.com", "embed.music.apple.com"].includes(url.hostname)) {
    const match = APPLE_PATH.exec(url.pathname);
    if (!match) return null;
    const song = url.searchParams.get("i");
    const single = song !== null || match[1].toLowerCase() === "song";
    const query = song ? `&i=${encodeURIComponent(song)}` : "";
    return {
      service: "apple",
      url: `https://embed.music.apple.com${url.pathname}?theme=dark${query}`,
      height: single ? 175 : 300,
    };
  }
  return null;
}
