type ApplePlayerProps = { url: string; height: number; muted: boolean; ended: boolean };

/**
 * Apple no ofrece una forma de pausar su reproductor desde fuera, así que
 * silenciar lo descarga; al reactivar hay que volver a tocar reproducir.
 */
export function ApplePlayer({ url, height, muted, ended }: ApplePlayerProps) {
  if (muted || ended) {
    return (
      <p className="py-6 text-center text-muted">
        Silenciado. Al activar el sonido, toca reproducir.
      </p>
    );
  }
  return (
    <iframe
      title="Reproductor de Apple Music"
      src={url}
      height={height}
      allow="autoplay *; encrypted-media *"
      sandbox="allow-forms allow-popups allow-same-origin allow-scripts allow-storage-access-by-user-activation"
      className="w-full rounded-xl"
    />
  );
}
