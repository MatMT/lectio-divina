"use client";

import { useEffect, useRef, useState } from "react";
import { loadSpotifyApi, type SpotifyController } from "./spotify-api";

type SpotifyPlayerProps = { uri: string; muted: boolean; ended: boolean };

export function SpotifyPlayer({ uri, muted, ended }: SpotifyPlayerProps) {
  const host = useRef<HTMLDivElement>(null);
  const controller = useRef<SpotifyController | null>(null);
  const playing = useRef(false);
  const resumeOnUnmute = useRef(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let disposed = false;
    // Spotify reemplaza este nodo por su iframe; por eso no lo crea React.
    const slot = document.createElement("div");
    container.append(slot);

    loadSpotifyApi()
      .then((api) => {
        if (disposed) return;
        api.createController(slot, { uri, width: "100%", height: 152 }, (created) => {
          if (disposed) {
            created.destroy();
            return;
          }
          controller.current = created;
          created.addListener("playback_update", ({ data }) => {
            playing.current = !data.isPaused;
          });
        });
      })
      .catch(() => {
        if (!disposed) setFailed(true);
      });

    return () => {
      disposed = true;
      controller.current?.destroy();
      controller.current = null;
      container.replaceChildren();
    };
  }, [uri]);

  useEffect(() => {
    if (ended) {
      resumeOnUnmute.current = false;
      controller.current?.pause();
    } else if (muted) {
      resumeOnUnmute.current = playing.current;
      controller.current?.pause();
    } else if (resumeOnUnmute.current) {
      resumeOnUnmute.current = false;
      controller.current?.resume();
    }
  }, [muted, ended]);

  return (
    <>
      <div ref={host} className={failed ? "hidden" : "min-h-38 overflow-hidden rounded-xl"} />
      {failed && (
        <p role="alert" className="py-4 text-muted">
          No se pudo cargar Spotify. Revisa la conexión o elige un sonido de ambiente.
        </p>
      )}
    </>
  );
}
