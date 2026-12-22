/**
 * Procedural sound effects with Web Audio: no files. The context is only created after the player's
 * first tap or key press, as browsers require.
 */
export type Sound =
  | 'click' // pouring one yourself
  | 'coin' // and being paid for it
  | 'buy'
  | 'hire'
  | 'quest'
  | 'milestone'
  | 'unlock'
  | 'goal'
  | 'march'
  | 'raid'
  | 'win'
  | 'lose'
  | 'abdicate'
  | 'crowned'
  | 'error';

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let enabled = true;
let volume = 0.6;
const lastPlayed = new Map<Sound, number>();

/** Quietest time between two of the same, in ms, so a burst of events is one noise. */
const GAP: Partial<Record<Sound, number>> = { click: 30, coin: 70, buy: 80, quest: 400, milestone: 250, goal: 200, unlock: 300, error: 150 };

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
    case 'click':
      tone(1200, 0.025, 'triangle', 0.05);
      break;
    case 'coin': {
      // Never quite the same coin twice.
      const tune = 0.97 + Math.random() * 0.06;
      tone(988 * tune, 0.07, 'square', 0.04);
      tone(1319 * tune, 0.14, 'square', 0.04, 0.06);
      break;
    }
    case 'buy':
      tone(130, 0.16, 'sine', 0.18, 0, 60);
      noise(0.12, 0.12, 'lowpass', 600);
      break;
    case 'hire':
      tone(220, 0.12, 'triangle', 0.08);
      tone(330, 0.12, 'triangle', 0.06, 0.1);
      tone(440, 0.18, 'triangle', 0.06, 0.2);
      break;
    case 'quest':
      tone(660, 0.08, 'triangle', 0.07);
      tone(990, 0.12, 'triangle', 0.07, 0.09);
      break;
    case 'milestone':
      [784, 988, 1175].forEach((f, i) => tone(f, 0.12, 'triangle', 0.09, i * 0.05));
      tone(2350, 0.3, 'sine', 0.03, 0.15);
      break;
    case 'unlock':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.09, i * 0.07));
      break;
    case 'goal':
      tone(880, 0.18, 'sine', 0.08);
      tone(1320, 0.25, 'sine', 0.07, 0.08);
      break;
    case 'march':
      // Three drum beats.
      [0, 0.16, 0.32].forEach((at) => {
        tone(95, 0.14, 'sine', 0.22, at, 55);
        noise(0.08, 0.14, 'lowpass', 300, at);
      });
      break;
    case 'raid':
      // Two blasts on a horn.
      tone(196, 0.35, 'sawtooth', 0.07);
      tone(196, 0.6, 'sawtooth', 0.07, 0.42, 262);
      break;
    case 'win':
      [523, 659, 784].forEach((f, i) => tone(f, 0.12, 'square', 0.05, i * 0.1));
      tone(1047, 0.45, 'square', 0.05, 0.3);
      break;
    case 'lose':
      [392, 330, 262].forEach((f, i) => tone(f, i === 2 ? 0.5 : 0.18, 'triangle', 0.09, i * 0.18));
      break;
    case 'abdicate':
      // A held chord, then the next heir.
      [262, 330, 392].forEach((f) => tone(f, 1.1, 'sine', 0.06));
      tone(523, 0.8, 'sine', 0.07, 0.55);
      break;
    case 'crowned':
      [523, 523, 523].forEach((f, i) => tone(f, 0.11, 'square', 0.05, i * 0.13));
      tone(659, 0.25, 'square', 0.05, 0.4);
      tone(784, 0.25, 'square', 0.05, 0.66);
      [523, 659, 784, 1047].forEach((f) => tone(f, 1.2, 'triangle', 0.06, 0.94));
      break;
    case 'error':
      tone(150, 0.13, 'square', 0.05);
      break;
  }
}
