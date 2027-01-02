/**
 * Synthesised page-turn sound. Filtered noise shaped like paper sliding,
 * so the app needs no audio file. The AudioContext is created on the first
 * user gesture (browsers block audio before that).
 */
let ctx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AudioCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/**
 * Page-turn sound, built from layers that match real paper:
 * 1. the slide: smoothed noise through a band that sits where paper rustles,
 *    with a slow flutter so it doesn't sound like static;
 * 2. the crinkle: a few very short, quiet clicks as the sheet bends;
 * 3. the landing: a soft low thud as the page settles on the pile.
 * Each layer is short and quiet so the result reads as paper, not a hiss.
 */
function noise(audio: AudioContext, seconds: number, shape: (t: number, i: number, sample: number) => number) {
  const length = Math.max(1, Math.floor(audio.sampleRate * seconds));
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  let smooth = 0;
  for (let i = 0; i < length; i++) {
    const t = i / length;
    smooth = smooth * 0.82 + (Math.random() * 2 - 1) * 0.18;
    data[i] = shape(t, i, smooth);
  }
  return buffer;
}

function play(audio: AudioContext, buffer: AudioBuffer, start: number, gain: number, filters: BiquadFilterNode[]) {
  const source = audio.createBufferSource();
  source.buffer = buffer;
  const volume = audio.createGain();
  volume.gain.value = gain;
  let node: AudioNode = source;
  for (const f of filters) {
    node.connect(f);
    node = f;
  }
  node.connect(volume).connect(audio.destination);
  source.start(audio.currentTime + start);
}

function filter(audio: AudioContext, type: BiquadFilterType, frequency: number, q = 0.7) {
  const f = audio.createBiquadFilter();
  f.type = type;
  f.frequency.value = frequency;
  f.Q.value = q;
  return f;
}

/** Plays the sound of one page turning. `direction` only shifts the slide slightly. */
export function playPageTurn(direction: "next" | "prev") {
  const audio = getContext();
  if (!audio) return;
  const slide = direction === "next" ? 1.0 : 0.85;

  // 1. The slide: fast lift, long soft fall, gentle flutter while the sheet moves.
  const slideBuffer = noise(audio, 0.5, (t, i, sample) => {
    const attack = Math.min(1, t / 0.08);
    const fall = Math.pow(1 - t, 2.1);
    const flutter = 0.72 + 0.28 * Math.sin(2 * Math.PI * (9 + 14 * t) * (i / audio.sampleRate));
    return sample * attack * fall * flutter * 3.2;
  });
  play(audio, slideBuffer, 0, 0.42 * slide, [filter(audio, "highpass", 420), filter(audio, "lowpass", 3400, 0.5)]);

  // 2. Crinkle: three tiny clicks as the paper bends, at uneven moments.
  for (const at of [0.06, 0.15, 0.24]) {
    const clickBuffer = noise(audio, 0.012, (t) => (Math.random() * 2 - 1) * Math.pow(1 - t, 3));
    play(audio, clickBuffer, at + Math.random() * 0.02, 0.16, [filter(audio, "bandpass", 4200, 1.2)]);
  }

  // 3. Landing: a soft, low thud when the page settles onto the pile.
  const thudBuffer = noise(audio, 0.09, (t, i) => {
    const env = Math.min(1, t / 0.05) * Math.pow(1 - t, 3);
    return Math.sin((2 * Math.PI * 140 * i) / audio.sampleRate) * env * 0.9;
  });
  play(audio, thudBuffer, 0.34, 0.2, [filter(audio, "lowpass", 600)]);
}

/** Soft tick for button presses and word lookups. */
export function playTick() {
  const audio = getContext();
  if (!audio) return;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.frequency.value = 1320;
  gain.gain.setValueAtTime(0.08, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.08);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + 0.09);
}

/** Picks an English voice, preferring the user's saved choice. */
export function pickVoice(voices: SpeechSynthesisVoice[], preferredName?: string) {
  if (preferredName) {
    const saved = voices.find((v) => v.name === preferredName);
    if (saved) return saved;
  }
  return voices.find((v) => v.lang.startsWith("en") && v.localService) ?? voices.find((v) => v.lang.startsWith("en")) ?? voices[0];
}
