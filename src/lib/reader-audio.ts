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

function paperBurst(audio: AudioContext, start: number, duration: number, gain: number, centre: number) {
  const length = Math.floor(audio.sampleRate * duration);
  const buffer = audio.createBuffer(1, length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    const t = i / length;
    const attack = Math.min(1, t / 0.12);
    const envelope = attack * Math.pow(1 - t, 2.4);
    data[i] = (Math.random() * 2 - 1) * envelope;
  }
  const source = audio.createBufferSource();
  source.buffer = buffer;

  const highpass = audio.createBiquadFilter();
  highpass.type = "highpass";
  highpass.frequency.value = 900;

  const bandpass = audio.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.value = centre;
  bandpass.Q.value = 0.8;

  const volume = audio.createGain();
  volume.gain.value = gain;

  source.connect(highpass).connect(bandpass).connect(volume).connect(audio.destination);
  source.start(audio.currentTime + start);
}

/** Plays the rustle of a page turning. Fast "lift" first, softer "settle" after. */
export function playPageTurn(direction: "next" | "prev") {
  const audio = getContext();
  if (!audio) return;
  const lift = direction === "next" ? 2900 : 2300;
  paperBurst(audio, 0, 0.32, 0.55, lift);
  paperBurst(audio, 0.26, 0.22, 0.22, 1800);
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
