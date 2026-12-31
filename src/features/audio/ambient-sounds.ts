import type { Ambient } from "./audio-settings";

/** Sonidos ambientales sintetizados: no usan archivos ni conexión. */

const LOOP_SECONDS = 14;
const FADE_SECONDS = 1.5;

type Fill = (output: Float32Array, sampleRate: number) => void;

const brownNoise: Fill = (output) => {
  let last = 0;
  for (let i = 0; i < output.length; i++) {
    last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
    output[i] = last * 3.5;
  }
};

/** Ruido rosa (filtro de Paul Kellet). */
const pinkNoise: Fill = (output) => {
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < output.length; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    output[i] = (b0 + b1 + b2 + white * 0.1848) * 0.11;
  }
};

/** Gotas sueltas, cortas y tenues, sobre silencio. */
const droplets: Fill = (output, sampleRate) => {
  const count = Math.floor((output.length / sampleRate) * 22);
  for (let n = 0; n < count; n++) {
    const start = Math.floor(Math.random() * output.length);
    const frequency = 900 + Math.random() * 2200;
    const length = Math.floor(sampleRate * (0.012 + Math.random() * 0.03));
    const level = 0.03 + Math.random() ** 3 * 0.16;
    for (let i = 0; i < length && start + i < output.length; i++) {
      const t = i / length;
      const envelope = Math.min(1, t * 12) * (1 - t) ** 3;
      output[start + i] +=
        Math.sin((2 * Math.PI * frequency * i) / sampleRate) * envelope * level;
    }
  }
};

/** Genera un bucle estéreo cuyo final se funde con el inicio, sin chasquidos. */
function createLoop(context: BaseAudioContext, fill: Fill): AudioBuffer {
  const { sampleRate } = context;
  const length = Math.floor(LOOP_SECONDS * sampleRate);
  const fade = Math.floor(FADE_SECONDS * sampleRate);
  const buffer = context.createBuffer(2, length, sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const raw = new Float32Array(length + fade);
    fill(raw, sampleRate);
    const output = buffer.getChannelData(channel);
    output.set(raw.subarray(0, length));
    for (let i = 0; i < fade; i++) {
      const angle = (i / fade) * (Math.PI / 2);
      output[i] = raw[i] * Math.sin(angle) + raw[length + i] * Math.cos(angle);
    }
  }
  return buffer;
}

export type AmbientGraph = { output: AudioNode; stop: () => void };

export function createAmbient(context: BaseAudioContext, ambient: Ambient): AmbientGraph {
  const output = context.createGain();
  const sources: AudioScheduledSourceNode[] = [];

  function loop(fill: Fill): AudioNode {
    const source = context.createBufferSource();
    source.buffer = createLoop(context, fill);
    source.loop = true;
    source.start();
    sources.push(source);
    return source;
  }

  function filter(type: BiquadFilterType, frequency: number, q = 0.5): BiquadFilterNode {
    const node = context.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = q;
    return node;
  }

  function gain(value: number): GainNode {
    const node = context.createGain();
    node.gain.value = value;
    return node;
  }

  /** Oscilación muy lenta sobre un parámetro. */
  function sway(target: AudioParam, frequency: number, depth: number) {
    const oscillator = context.createOscillator();
    const amount = gain(depth);
    oscillator.frequency.value = frequency;
    oscillator.connect(amount).connect(target);
    oscillator.start();
    sources.push(oscillator);
  }

  if (ambient === "rain") {
    loop(pinkNoise)
      .connect(filter("highpass", 350))
      .connect(filter("lowpass", 5200))
      .connect(gain(0.75))
      .connect(output);
    loop(droplets).connect(filter("lowpass", 4200)).connect(gain(0.5)).connect(output);
    loop(brownNoise).connect(filter("lowpass", 220)).connect(gain(0.3)).connect(output);
  } else if (ambient === "wind") {
    const tone = filter("bandpass", 420, 0.9);
    const strength = gain(1.5);
    sway(tone.frequency, 0.047, 170);
    sway(tone.frequency, 0.113, 60);
    sway(strength.gain, 0.061, 0.55);
    sway(strength.gain, 0.137, 0.25);
    loop(pinkNoise).connect(tone).connect(strength).connect(output);
    loop(brownNoise).connect(filter("lowpass", 180)).connect(gain(0.35)).connect(output);
  } else {
    loop(brownNoise).connect(filter("lowpass", 480)).connect(gain(0.85)).connect(output);
  }

  return {
    output,
    stop() {
      sources.forEach((source) => source.stop());
      output.disconnect();
    },
  };
}
