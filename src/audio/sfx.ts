/**
 * Procedural sound effects with Web Audio: no files. The context is only created after the player's
 * first tap or key press, as browsers require.
 */
export type Sound =
  | 'coin'
  | 'hit'
  | 'die'
  | 'trap'
  | 'build'
  | 'unlock'
  | 'goal'
  | 'error'
  | 'click'
  | 'kevin'
  | 'level'
  | 'fame'
  | 'letter'
  | 'door';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let enabled = true;
let volume = 0.6;
const lastPlayed = new Map<Sound, number>();

const GAP: Partial<Record<Sound, number>> = { coin: 70, hit: 55, trap: 90, die: 120, click: 30, build: 80, fame: 120 };

export function configureSound(on: boolean, vol: number): void {
  enabled = on;
  volume = vol;
  if (master) master.gain.value = on ? vol * 0.5 : 0;
}

/** Call from a user gesture. Safe to call often. */
export function unlockAudio(): void {
  if (!enabled) return;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = volume * 0.5;
      master.connect(ctx.destination);
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    ctx = null;
  }
}

function tone(freq: number, dur: number, type: OscillatorType, vol: number, at = 0, slide?: number): void {
  if (!ctx || !master) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur: number, vol: number, filter: BiquadFilterType, freq: number, at = 0): void {
  if (!ctx || !master || !noiseBuffer) return;
  const t = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(gain).connect(master);
  src.start(t);
  src.stop(t + dur + 0.02);
}

export function play(sound: Sound): void {
  if (!enabled || !ctx || ctx.state !== 'running') return;
  const now = performance.now();
  const gap = GAP[sound] ?? 0;
  if (now - (lastPlayed.get(sound) ?? -1e9) < gap) return;
  lastPlayed.set(sound, now);
  switch (sound) {
    case 'coin':
      tone(988, 0.07, 'square', 0.05);
      tone(1319, 0.14, 'square', 0.05, 0.06);
      break;
    case 'hit':
      noise(0.07, 0.25, 'lowpass', 900 + Math.random() * 400);
      tone(140 + Math.random() * 40, 0.06, 'triangle', 0.08);
      break;
    case 'die':
      tone(420, 0.35, 'sawtooth', 0.06, 0, 70);
      noise(0.2, 0.15, 'lowpass', 500, 0.05);
      break;
    case 'trap':
      noise(0.12, 0.22, 'bandpass', 3200);
      tone(1650, 0.12, 'triangle', 0.05);
      break;
    case 'build':
      tone(130, 0.16, 'sine', 0.18, 0, 60);
      noise(0.12, 0.12, 'lowpass', 600);
      break;
    case 'unlock':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.09, i * 0.07));
      break;
    case 'goal':
      tone(880, 0.18, 'sine', 0.08);
      tone(1320, 0.25, 'sine', 0.07, 0.08);
      break;
    case 'error':
      tone(150, 0.13, 'square', 0.05);
      break;
    case 'click':
      tone(1200, 0.025, 'triangle', 0.05);
      break;
    case 'kevin':
      [392, 523, 659, 784].forEach((f, i) => tone(f, i === 3 ? 0.4 : 0.14, 'square', 0.05, i * 0.12));
      break;
    case 'level':
      tone(440, 0.25, 'triangle', 0.08, 0, 880);
      break;
    case 'fame':
      tone(1046, 0.2, 'sine', 0.05);
      break;
    case 'letter':
      tone(660, 0.08, 'triangle', 0.07);
      tone(990, 0.12, 'triangle', 0.07, 0.09);
      break;
    case 'door':
      tone(220, 0.12, 'triangle', 0.08);
      tone(330, 0.12, 'triangle', 0.06, 0.1);
      break;
  }
}
