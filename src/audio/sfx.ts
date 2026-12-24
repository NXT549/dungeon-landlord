/**
 * Procedural sound effects with Web Audio: no files. They share a context with the music: see context.ts.
 */
import { audio, hiss } from './context';

export type Sound =
  | 'click' // a page turned
  | 'coin' // money in
  | 'spend' // and out
  | 'place' // a site pegged out
  | 'built' // and finished
  | 'arrive' // somebody new at the gate
  | 'knock' // or at the door
  | 'caravan' // off down the road, or back up it
  | 'goal'
  | 'charter'
  | 'alarm' // bad news from outside
  | 'win'
  | 'lose'
  | 'error';

/** The shared context, once there is one and this has been set up in it. */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let enabled = true;
let volume = 0.6;
const lastPlayed = new Map<Sound, number>();

/** Quietest time between two of the same, in ms, so a burst of events is one noise. */
const GAP: Partial<Record<Sound, number>> = { click: 30, coin: 90, spend: 80, place: 60, built: 300, arrive: 500, knock: 900, caravan: 400, goal: 200, error: 150 };

export function configureSound(on: boolean, vol: number): void {
  enabled = on;
  volume = vol;
  if (master) master.gain.value = on ? vol * 0.5 : 0;
}

/** Sets the effects up the first time there's a context to play them in. */
function ready(): boolean {
  const c = audio();
  if (!c || c.state !== 'running') return false;
  if (ctx !== c) {
    ctx = c;
    master = c.createGain();
    master.gain.value = volume * 0.5;
    master.connect(c.destination);
    noiseBuffer = hiss(c);
  }
  return true;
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
  if (!enabled || !ready()) return;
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
    case 'spend':
      tone(1100, 0.06, 'square', 0.03);
      tone(740, 0.12, 'square', 0.03, 0.05);
      break;
    case 'place':
      tone(130, 0.16, 'sine', 0.18, 0, 60);
      noise(0.12, 0.12, 'lowpass', 600);
      break;
    case 'built':
      // Three taps of a mallet, and somebody pleased with themselves.
      [0, 0.11, 0.22].forEach((at) => noise(0.05, 0.16, 'bandpass', 1500, at));
      tone(660, 0.12, 'triangle', 0.07, 0.34);
      tone(880, 0.2, 'triangle', 0.07, 0.43);
      break;
    case 'arrive':
      tone(440, 0.1, 'triangle', 0.07);
      tone(587, 0.16, 'triangle', 0.07, 0.1);
      break;
    case 'knock':
      // Three on a thick door, and the last one harder.
      [0, 0.17, 0.36].forEach((at, i) => {
        tone(170, 0.09, 'sine', i === 2 ? 0.24 : 0.17, at, 85);
        noise(0.05, 0.1, 'lowpass', 900, at);
      });
      break;
    case 'caravan':
      // Hooves, over a bridge.
      [0, 0.12, 0.3, 0.42].forEach((at) => tone(240, 0.06, 'triangle', 0.1, at, 130));
      break;
    case 'goal':
      tone(880, 0.18, 'sine', 0.08);
      tone(1320, 0.25, 'sine', 0.07, 0.08);
      break;
    case 'charter':
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.09, i * 0.07));
      break;
    case 'alarm':
      // Two blasts on a horn.
      tone(196, 0.35, 'sawtooth', 0.06);
      tone(196, 0.6, 'sawtooth', 0.06, 0.42, 262);
      break;
    case 'win':
      [523, 523, 523].forEach((f, i) => tone(f, 0.11, 'square', 0.05, i * 0.13));
      tone(659, 0.25, 'square', 0.05, 0.4);
      tone(784, 0.25, 'square', 0.05, 0.66);
      [523, 659, 784, 1047].forEach((f) => tone(f, 1.2, 'triangle', 0.06, 0.94));
      break;
    case 'lose':
      [392, 330, 262].forEach((f, i) => tone(f, i === 2 ? 0.7 : 0.2, 'triangle', 0.09, i * 0.2));
      break;
    case 'error':
      tone(150, 0.13, 'square', 0.05);
      break;
  }
}
