import { createAmbient, type AmbientGraph } from "./ambient-sounds";
import type { Ambient } from "./audio-settings";

type Desired = {
  /** Ambiente que debe sonar; null para ninguno. */
  ambient: Ambient | null;
  volume: number;
  muted: boolean;
  /** False cuando no hace falta audio: se suspende para ahorrar batería. */
  awake: boolean;
  /** True si suena música de otra app con la que hay que convivir. */
  mixWithOthers: boolean;
};

type Playing = { id: Ambient; graph: AmbientGraph; fader: GainNode };

const FADE = 0.7; // constante de tiempo, en segundos
const SUSPEND_AFTER = 6_000;

class AudioEngine {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private volume: GainNode | null = null;
  private playing: Playing | null = null;
  private suspendTimer: ReturnType<typeof setTimeout> | undefined;
  private desired: Desired = {
    ambient: null,
    volume: 0.5,
    muted: false,
    awake: false,
    mixWithOthers: false,
  };

  /** iOS solo permite iniciar audio desde un toque: llamar en el manejador del clic. */
  unlock = (): Promise<void> => {
    // Los navegadores de reloj pueden no tener audio web.
    if (typeof AudioContext === "undefined") return Promise.resolve();
    if (!this.context) {
      const context = new AudioContext();
      this.context = context;
      this.master = context.createGain();
      this.volume = context.createGain();
      this.master.gain.value = this.desired.muted ? 0 : 1;
      this.volume.gain.value = this.level();
      this.volume.connect(this.master).connect(context.destination);
      document.addEventListener("visibilitychange", this.recover);
      document.addEventListener("click", this.recover);
    }
    clearTimeout(this.suspendTimer);
    this.suspendTimer = undefined;
    const resumed = this.context.resume().catch(() => {});
    this.sync();
    return resumed;
  };

  /** False si el navegador no tiene audio web o no lo dejó empezar. */
  get running(): boolean {
    return this.context?.state === "running";
  }

  update(next: Desired) {
    const wasAwake = this.desired.awake;
    this.desired = next;
    if (!this.context) return;
    if (next.awake) {
      clearTimeout(this.suspendTimer);
      this.suspendTimer = undefined;
      this.recover();
    } else if (wasAwake || this.suspendTimer === undefined) {
      clearTimeout(this.suspendTimer);
      this.suspendTimer = setTimeout(() => {
        if (!this.desired.awake) void this.context?.suspend();
      }, SUSPEND_AFTER);
    }
    this.sync();
  }

  /** Campana tipo cuenco: ataque suave y caída larga. */
  bell() {
    const { context, master } = this;
    if (!context || !master || context.state !== "running") return;
    const start = context.currentTime + 0.05;
    const partials = [
      { ratio: 1, level: 0.12, decay: 5.5 },
      { ratio: 2.01, level: 0.045, decay: 3.4 },
      { ratio: 2.98, level: 0.02, decay: 2.1 },
      { ratio: 4.17, level: 0.008, decay: 1.2 },
    ];
    for (const { ratio, level, decay } of partials) {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.frequency.value = 294 * ratio;
      envelope.gain.setValueAtTime(0, start);
      envelope.gain.linearRampToValueAtTime(level, start + 0.06);
      envelope.gain.exponentialRampToValueAtTime(0.0001, start + decay);
      oscillator.connect(envelope).connect(master);
      oscillator.onended = () => envelope.disconnect();
      oscillator.start(start);
      oscillator.stop(start + decay + 0.05);
    }
  }

  /** Reanuda tras una llamada, un bloqueo de pantalla o un cambio de app. */
  private recover = () => {
    if (
      this.context &&
      this.desired.awake &&
      document.visibilityState === "visible" &&
      this.context.state !== "running"
    ) {
      void this.context.resume().catch(() => {});
    }
  };

  /** Curva cuadrática: el control se siente más parejo al oído. */
  private level() {
    return this.desired.volume ** 2 * 1.6;
  }

  private sync() {
    const { context, master, volume, desired } = this;
    if (!context || !master || !volume) return;

    // "playback" suena aunque el iPhone esté en modo silencio, pero detiene la
    // música de otras apps. Con "auto", la campana convive con la app de Spotify.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = desired.mixWithOthers ? "auto" : "playback";

    const now = context.currentTime;
    master.gain.setTargetAtTime(desired.muted ? 0 : 1, now, 0.08);
    volume.gain.setTargetAtTime(this.level(), now, 0.06);

    if (this.playing?.id === desired.ambient) return;
    if (this.playing) {
      const { fader, graph } = this.playing;
      fader.gain.cancelScheduledValues(now);
      fader.gain.setTargetAtTime(0, now, FADE);
      setTimeout(() => {
        graph.stop();
        fader.disconnect();
      }, FADE * 6_000);
      this.playing = null;
    }
    if (desired.ambient) {
      const graph = createAmbient(context, desired.ambient);
      const fader = context.createGain();
      fader.gain.setValueAtTime(0, now);
      fader.gain.setTargetAtTime(1, now, FADE);
      graph.output.connect(fader).connect(volume);
      this.playing = { id: desired.ambient, graph, fader };
    }
  }
}

export const audioEngine = new AudioEngine();
