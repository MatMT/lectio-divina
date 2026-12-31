"use client";

import { ExternalLink } from "lucide-react";
import { useState, type FormEvent } from "react";
import { parseMusicLink } from "./music-link";
import { PLAYLISTS } from "./playlists";

type MusicPanelProps = { link: string; onLinkChange: (link: string) => void };

/**
 * La música suena en la app de cada servicio, con la cuenta de la persona. Los
 * reproductores incrustados solo dan muestras en el teléfono.
 */
export function MusicPanel({ link, onLinkChange }: MusicPanelProps) {
  const [draft, setDraft] = useState(link);
  const [invalid, setInvalid] = useState(false);
  const own = parseMusicLink(link);

  function submit(event: FormEvent) {
    event.preventDefault();
    const next = draft.trim();
    if (next && !parseMusicLink(next)) {
      setInvalid(true);
      return;
    }
    setInvalid(false);
    onLinkChange(next);
  }

  return (
    <>
      <p className="reading pb-5 text-[0.9375rem] text-muted">
        Se abre en Spotify. Toca reproducir allí y vuelve a Lectio: la música seguirá sonando. Para
        pausarla, hazlo desde esa app.
      </p>

      {PLAYLISTS.map(({ title, items }) => (
        <section key={title} className="pb-6">
          <h3 className="text-[0.9375rem] text-muted">{title}</h3>
          <ul>
            {items.map(({ name, detail, path }) => (
              <li key={path}>
                <MusicRow name={name} detail={detail} url={`https://open.spotify.com/${path}`} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <form onSubmit={submit} noValidate>
        <h3 className="text-[0.9375rem] text-muted">Tu música</h3>
        {own && <MusicRow name="Mi enlace" detail={own.service} url={own.url} />}
        <div className="mt-3 flex gap-2">
          <input
            type="url"
            inputMode="url"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-label="Enlace de Spotify o Apple Music"
            placeholder="Enlace de Spotify o Apple Music"
            value={draft}
            aria-invalid={invalid}
            aria-describedby={invalid ? "music-error" : undefined}
            onChange={(event) => {
              setDraft(event.target.value);
              setInvalid(false);
            }}
            className="field min-w-0"
          />
          <button type="submit" className="min-h-13 shrink-0 px-2 text-accent active:opacity-70">
            {draft.trim() || !link ? "Guardar" : "Quitar"}
          </button>
        </div>
        {invalid && (
          <p id="music-error" role="alert" className="reading mt-2 text-[0.9375rem] text-muted">
            No reconozco ese enlace. Copia el de una playlist, un álbum o una canción desde
            «Compartir».
          </p>
        )}
      </form>
    </>
  );
}

function MusicRow({ name, detail, url }: { name: string; detail: string; url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-4 border-b border-line py-3.5 active:opacity-70"
    >
      <span className="min-w-0 flex-1">
        <span className="block">{name}</span>
        <span className="mt-0.5 block text-[0.9375rem] text-muted">{detail}</span>
      </span>
      <ExternalLink
        size="1.25rem"
        strokeWidth={1.75}
        className="shrink-0 text-accent"
        aria-hidden
      />
    </a>
  );
}
