/**
 * The band. It plays what score.ts writes, on instruments made from a few oscillators: a vibraphone, a lute,
 * a double bass, a brush and a drum. Each bar is handed to the browser's audio clock a little ahead of time,
 * so a busy page can't make it stumble, and nothing runs between bars.
 */
import { audible, audio, hiss } from './context';
import { composer, type Bar, type Mood, type Note } from './score';

/** How far ahead bars are written, and how often to see whether the next is due. */
const AHEAD_S = 2;
const CHECK_MS = 500;
/** The loudest the music gets. At the usual setting it sits a little under the effects. */
const LEVEL = 0.8;

interface Band {
  c: BaseAudioContext;
  /** Turned up and down by the settings. */
  out: GainNode;
  in: GainNode;
  brush: BiquadFilterNode;
  hiss: AudioBuffer;
  lute: PeriodicWave;
  bass: PeriodicWave;
}

/** Sets the instruments up in a context. Exported so the music can be recorded as well as played. */
export function assemble(c: BaseAudioContext): Band {
  const wave = (parts: number[]): PeriodicWave => c.createPeriodicWave(new Float32Array(parts.length + 1), new Float32Array([0, ...parts]));
  const out = c.createGain();
  // Everything goes through one soft filter, and a faint echo stands in for the room.
  const soft = c.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.value = 5200;
  const input = c.createGain();
  const echo = c.createDelay(0.5);
  echo.delayTime.value = 0.23;
  const wet = c.createGain();
  wet.gain.value = 0.2;
  input.connect(soft).connect(out).connect(c.destination);
  input.connect(echo).connect(wet).connect(soft);
  wet.connect(echo);
  const brush = c.createBiquadFilter();
  brush.type = 'bandpass';
  brush.frequency.value = 3800;
  brush.Q.value = 0.6;
  brush.connect(input);
  return { c, out, in: input, brush, hiss: hiss(c), lute: wave([1, 0.5, 0.32, 0.12, 0.09, 0.04]), bass: wave([1, 0.45, 0.12, 0.04]) };
}

const hertz = (pitch: number): number => 440 * 2 ** ((pitch - 69) / 12);

/** One note that is struck and dies away. */
function strike(band: Band, to: AudioNode, wave: PeriodicWave | null, freq: number, t: number, ring: number, loud: number, attack = 0.005): OscillatorNode {
  const { c } = band;
  const osc = c.createOscillator();
  // A plain sine unless told otherwise.
  if (wave) osc.setPeriodicWave(wave);
  osc.frequency.setValueAtTime(freq, t);
  const gain = c.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(loud, t + attack);
  gain.gain.exponentialRampToValueAtTime(loud * 0.001, t + ring);
  gain.gain.linearRampToValueAtTime(0, t + ring + 0.02);
  osc.connect(gain).connect(to);
  osc.start(t);
  osc.stop(t + ring + 0.03);
  return osc;
}

function sound(band: Band, n: Note, t: number, beat: number): void {
  const f = hertz(n.pitch);
  const held = n.long * beat;
  switch (n.voice) {
    case 'bell':
      strike(band, band.in, null, f, t, held + 1.1, n.loud * 0.3);
      // The bar's bright first instant, two octaves up.
      strike(band, band.in, null, f * 4, t, 0.22, n.loud * 0.05, 0.002);
      break;
    case 'pluck':
      strike(band, band.in, band.lute, f, t, held + 0.6, n.loud * 0.26, 0.004);
      break;
    case 'bass':
      strike(band, band.in, band.bass, f, t, held + 0.25, n.loud * 0.34, 0.012);
      break;
    case 'drum':
      strike(band, band.in, null, 92, t, 0.4, n.loud * 0.42, 0.004).frequency.exponentialRampToValueAtTime(52, t + 0.12);
      break;
    case 'brush': {
      const src = band.c.createBufferSource();
      src.buffer = band.hiss;
      const gain = band.c.createGain();
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(n.loud * 0.045, t + 0.025);
      gain.gain.linearRampToValueAtTime(0, t + 0.16);
      src.connect(gain).connect(band.brush);
      src.start(t, Math.random() * 0.8, 0.17);
      break;
    }
  }
}

/** Hands a whole bar to the audio clock, starting at `t`. */
export function perform(band: Band, bar: Bar, t: number): void {
  for (const n of bar.notes) sound(band, n, t + n.at * bar.beat, bar.beat);
}

// ---------------------------------------------------------------------------------------------
// Playing it live
// ---------------------------------------------------------------------------------------------

let band: Band | null = null;
let score = composer(Math.random);
let on = false;
let volume = 0;
let mood: Mood = 'home';
let timer: ReturnType<typeof setInterval> | undefined;
/** When the next bar starts, on the audio clock. */
let due = 0;

function keepUp(): void {
  const c = audio();
  if (!c || !audible()) return;
  if (!band) {
    band = assemble(c);
    band.out.gain.value = 0;
    due = 0;
    fade();
  }
  // Just started, or the page was held up for longer than was written ahead: carry on from here.
  if (due < c.currentTime) due = c.currentTime + 0.15;
  while (due < c.currentTime + AHEAD_S) {
    const bar = score.next(mood);
    perform(band, bar, due);
    due += bar.seconds;
  }
}

function fade(): void {
  if (!band) return;
  const now = band.c.currentTime;
  band.out.gain.cancelScheduledValues(now);
  // Squared, so the slider feels even along its length.
  band.out.gain.setTargetAtTime(on ? LEVEL * volume ** 2 : 0, now, on ? 0.15 : 0.05);
}

/** Switches the music on or off and sets how loud it is, 0 to 1. It starts once the browser allows sound. */
export function configureMusic(play: boolean, loud: number): void {
  if (play === on && loud === volume) return;
  const starting = play && !on;
  on = play;
  volume = loud;
  fade();
  if (starting) {
    // Coming back after a silence, it's nicer to hear something from the top.
    score = composer(Math.random);
    timer ??= setInterval(keepUp, CHECK_MS);
  } else if (!play) {
    clearInterval(timer);
    timer = undefined;
  }
}

/** The next phrase takes this up, so it can be called as often as you like. */
export function setMood(m: Mood): void {
  mood = m;
}
