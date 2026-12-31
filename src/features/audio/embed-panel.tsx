"use client";

import { useState, type FormEvent } from "react";
import { ApplePlayer } from "./apple-player";
import { parseEmbedLink } from "./embed-link";
import { SpotifyPlayer } from "./spotify-player";

type EmbedPanelProps = {
  link: string;
  onLinkChange: (link: string) => void;
  muted: boolean;
  ended: boolean;
};

export function EmbedPanel({ link, onLinkChange, muted, ended }: EmbedPanelProps) {
  const [draft, setDraft] = useState(link);
  const [invalid, setInvalid] = useState(false);
  const embed = parseEmbedLink(link);

  function submit(event: FormEvent) {
    event.preventDefault();
    const next = draft.trim();
    if (next && !parseEmbedLink(next)) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    onLinkChange(next);
  }

  return (
    <>
      <form onSubmit={submit} noValidate>
        <label htmlFor="embed-link" className="mb-2 block text-[0.9375rem] text-muted">
          Enlace de Spotify o Apple Music
        </label>
        <div className="flex gap-2">
          <input
            id="embed-link"
            type="url"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="Pega el enlace"
            value={draft}
            aria-invalid={invalid}
            aria-describedby={invalid ? "embed-error" : undefined}
            onChange={(event) => {
              setDraft(event.target.value);
              setInvalid(false);
            }}
            className="field min-w-0"
          />
          <button type="submit" className="min-h-13 shrink-0 px-2 text-accent active:opacity-70">
            {draft.trim() || !link ? "Cargar" : "Quitar"}
          </button>
        </div>
        {invalid && (
          <p id="embed-error" role="alert" className="mt-2 text-[0.9375rem] text-muted">
            No reconozco ese enlace. Copia el de una playlist, un álbum o una canción desde
            «Compartir». Los enlaces cortos (spotify.link) no funcionan.
          </p>
        )}
      </form>

      {embed && (
        <div className="mt-4">
          {embed.service === "spotify" ? (
            <SpotifyPlayer key={embed.uri} uri={embed.uri} muted={muted} ended={ended} />
          ) : (
            <ApplePlayer url={embed.url} height={embed.height} muted={muted} ended={ended} />
          )}
          <p className="mt-3 text-sm text-muted">
            Toca reproducir y cierra este panel: seguirá sonando. Sin sesión iniciada en el
            reproductor, solo se oyen fragmentos. El volumen se ajusta con los botones del equipo.
          </p>
        </div>
      )}
    </>
  );
}
