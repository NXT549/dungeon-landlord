/**
 * The sound of the place itself, under the music and the effects: the sea and the weather, which go on all the time, and birds, sheep and
 * hammers, which don't. hear.ts says what there is of each. It's all made from one stretch of hiss and a few oscillators.
 */
import { audible, audio } from './context';
import type { Air, Bed, Call } from './hear';

/** The loudest it gets. It's scenery. */
const LEVEL = 1;
/** How far ahead anything's arranged, and how often to look. */
const AHEAD_S = 1.2;
const CHECK_MS = 1000;
/** How long to leave the browser to itself between one part of making it and the next. */
const BREATH_MS = 50;
/** How long the weather takes to turn, in seconds. */
const TURN_S = 1.6;

interface Scenery {
  c: BaseAudioContext;
  out: GainNode;
  beds: Record<Bed, GainNode>;
  hiss: AudioBuffer;
}

/** Long enough that nobody notices it coming round again. The end is folded over the beginning, so there's no seam. */
function longHiss(c: BaseAudioContext, rand: () => number): AudioBuffer {
  const [n, fold] = [Math.floor(c.sampleRate * 5), Math.floor(c.sampleRate * 0.25)];
  const raw = new Float32Array(n + fold);
  for (let i = 0; i < raw.length; i++) raw[i] = rand() * 2 - 1;
  const buffer = c.createBuffer(1, n, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < n; i++) data[i] = i < fold ? raw[i]! * Math.sqrt(i / fold) + raw[n + i]! * Math.sqrt(1 - i / fold) : raw[i]!;
  return buffer;
}

/** Two crickets who don't agree, going round and round. */
function crickets(c: BaseAudioContext): AudioBuffer {
  const buffer = c.createBuffer(1, Math.floor(c.sampleRate * 2.9), c.sampleRate);
  const data = buffer.getChannelData(0);
  for (const [pitch, gap, loud] of [[4350, 0.725, 0.6], [4720, 0.58, 0.35]] as const) {
    for (let at = 0.02; at < 2.8; at += gap) {
      for (let pulse = 0; pulse < 3; pulse++) {
        const from = Math.floor((at + pulse * 0.034) * c.sampleRate);
        const long = Math.floor(0.02 * c.sampleRate);
        for (let i = 0; i < long; i++) data[from + i]! += Math.sin((i / c.sampleRate) * Math.PI * 2 * pitch) * Math.sin((i / long) * Math.PI) * loud;
      }
    }
  }
  return buffer;
}

/** What a fire says between mutters. */
function cracks(c: BaseAudioContext, rand: () => number): AudioBuffer {
  const n = Math.floor(c.sampleRate * 5);
  const buffer = c.createBuffer(1, n, c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let k = 0; k < 70; k++) {
    const from = Math.floor(rand() * (n - 1200));
    const [long, loud] = [120 + Math.floor(rand() * 700), 0.1 + rand() ** 4 * 0.8];
    for (let i = 0; i < long; i++) data[from + i]! += (rand() * 2 - 1) * loud * (1 - i / long) ** 3;
  }
  return buffer;
}

/** Puts it all together, with everything turned down. It's a lot of sums, so it stops for breath between them. */
export function* scenery(c: BaseAudioContext, rand: () => number): Generator<void, Scenery> {
  const long = longHiss(c, rand);
  yield;
  const chirps = crickets(c);
  yield;
  const fire = cracks(c, rand);
  yield;
  const out = c.createGain();
  out.connect(c.destination);
  const gain = (to: AudioNode, value = 0): GainNode => {
    const g = c.createGain();
    g.gain.value = value;
    g.connect(to);
    return g;
  };
  const filter = (to: AudioNode, type: BiquadFilterType, freq: number, q = 0.7): BiquadFilterNode => {
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.value = freq;
    f.Q.value = q;
    f.connect(to);
    return f;
  };
  const round = (buffer: AudioBuffer, to: AudioNode, rate = 1): void => {
    const src = c.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    src.playbackRate.value = rate;
    src.connect(to);
    src.start(0, rand() * buffer.duration);
  };
  /** Comes and goes, once every so many seconds. */
  const sway = (what: AudioParam, seconds: number, by: number): void => {
    const osc = c.createOscillator();
    osc.frequency.value = 1 / seconds;
    osc.connect(gain(what as unknown as AudioNode, by));
    osc.start();
  };
  const beds: Record<Bed, GainNode> = { sea: gain(out), wind: gain(out), rain: gain(out), crickets: gain(out), hearth: gain(out) };
  // Waves: a rumble that swells, and a bit of a rush at the top of each one.
  const swell = gain(beds.sea, 0.2);
  sway(swell.gain, 9, 0.09);
  sway(swell.gain, 14.3, 0.05);
  round(long, filter(swell, 'lowpass', 380));
  const rush = gain(beds.sea, 0.012);
  sway(rush.gain, 9, 0.011);
  round(long, filter(rush, 'bandpass', 1500, 0.5), 0.83);
  // Wind is the same thing with its mind on something else.
  const gust = gain(beds.wind, 0.16);
  sway(gust.gain, 7.1, 0.07);
  const howl = filter(gust, 'bandpass', 420, 2.2);
  sway(howl.frequency, 11.7, 150);
  round(long, howl, 0.71);
  round(long, filter(gain(beds.rain, 0.024), 'highpass', 3200), 1.13);
  round(long, filter(gain(beds.rain, 0.04), 'bandpass', 900, 0.4), 0.92);
  round(chirps, gain(beds.crickets, 0.04));
  round(fire, gain(beds.hearth, 0.16));
  round(long, filter(gain(beds.hearth, 0.12), 'lowpass', 160), 0.77);
  return { c, out, beds, hiss: long };
}

/** Turns the weather to whatever it is now. */
export function settle(s: Scenery, air: Air, t: number, seconds = TURN_S): void {
  for (const id of Object.keys(s.beds) as Bed[]) s.beds[id].gain.setTargetAtTime(air.bed[id], t, seconds);
}

/** One of whatever it is, starting at `t`, somewhere off to one side. */
export function utter(s: Scenery, what: Call, t: number, rand: () => number): void {
  const { c } = s;
  const far = c.createGain();
  far.gain.value = 0.35 + rand() * 0.65;
  // Older browsers haven't got one, and it's only for show.
  const pan = typeof c.createStereoPanner === 'function' ? c.createStereoPanner() : null;
  if (pan) {
    pan.pan.value = rand() * 1.4 - 0.7;
    far.connect(pan).connect(s.out);
  } else far.connect(s.out);

  /** A whistle: from one pitch to another, or through several, dying away at the end. */
  const note = (pitches: number[], at: number, long: number, loud: number, type: OscillatorType = 'sine', to: AudioNode = far): OscillatorNode => {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(pitches[0]!, t + at);
    pitches.slice(1).forEach((p, i) => osc.frequency.exponentialRampToValueAtTime(p, t + at + (long * (i + 1)) / (pitches.length - 1)));
    g.gain.setValueAtTime(0, t + at);
    g.gain.linearRampToValueAtTime(loud, t + at + Math.min(0.03, long * 0.2));
    g.gain.setValueAtTime(loud, t + at + long * 0.6);
    g.gain.linearRampToValueAtTime(0, t + at + long);
    osc.connect(g).connect(to);
    osc.start(t + at);
    osc.stop(t + at + long + 0.02);
    return osc;
  };
  /** Something struck: a pitch that rings, all the partials it has, and each dying in its own time. */
  const ring = (pitch: number, partials: readonly (readonly [times: number, loud: number])[], at: number, long: number, loud: number): void => {
    for (const [times, share] of partials) {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.frequency.value = pitch * times;
      g.gain.setValueAtTime(0, t + at);
      g.gain.linearRampToValueAtTime(loud * share, t + at + 0.004);
      g.gain.exponentialRampToValueAtTime(loud * share * 0.001, t + at + long / Math.sqrt(times));
      osc.connect(g).connect(far);
      osc.start(t + at);
      osc.stop(t + at + long / Math.sqrt(times) + 0.02);
    }
  };
  /** Something dull: wood on wood, or an edge going in. */
  const thud = (at: number, freq: number, long: number, loud: number): void => {
    const src = c.createBufferSource();
    src.buffer = s.hiss;
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    f.Q.value = 1.1;
    const g = c.createGain();
    g.gain.setValueAtTime(loud, t + at);
    g.gain.exponentialRampToValueAtTime(loud * 0.001, t + at + long);
    src.connect(f).connect(g).connect(far);
    src.start(t + at, rand() * 4, long + 0.02);
  };

  switch (what) {
    case 'song': {
      const [kind, tune] = [rand(), 0.88 + rand() * 0.24];
      if (kind < 0.4) {
        // Two notes, over and over, as if it were owed money.
        const n = 2 + Math.floor(rand() * 3);
        for (let i = 0; i < n; i++) {
          note([3900 * tune, 3700 * tune], i * 0.27, 0.1, 0.075);
          note([3050 * tune, 3000 * tune], i * 0.27 + 0.12, 0.11, 0.06);
        }
      } else if (kind < 0.7) {
        const n = 7 + Math.floor(rand() * 8);
        for (let i = 0; i < n; i++) note([4500 * tune - i * 45, 3600 * tune - i * 45], i * 0.052, 0.04, 0.048 + 0.022 * Math.sin((i / n) * Math.PI));
      } else {
        const n = 3 + Math.floor(rand() * 3);
        for (let i = 0, at = 0; i < n; i++) {
          const [low, long] = [(1900 + rand() * 900) * tune, 0.1 + rand() * 0.2];
          note([low, low * (1.1 + rand() * 0.25), low * (0.85 + rand() * 0.2)], at, long, 0.07);
          at += long + 0.04 + rand() * 0.09;
        }
      }
      break;
    }
    case 'cuckoo': {
      const n = 2 + Math.floor(rand() * 2);
      for (let i = 0; i < n; i++) {
        note([665, 655], i * 1.35, 0.17, 0.075);
        note([528, 520], i * 1.35 + 0.34, 0.27, 0.075);
      }
      break;
    }
    case 'gull': {
      const n = 2 + Math.floor(rand() * 3);
      const tune = 0.9 + rand() * 0.2;
      for (let i = 0; i < n; i++) note([1250 * tune, 1620 * tune, 1000 * tune], i * 0.34, 0.27, 0.042 * 0.86 ** i, 'triangle');
      break;
    }
    case 'owl':
      note([372, 384, 376], 0, 0.42, 0.08);
      note([372, 380], 1.15, 0.13, 0.05);
      note([372, 380], 1.38, 0.13, 0.06);
      note([376, 390, 370], 1.6, 0.6, 0.084);
      break;
    case 'sheep': {
      const lamb = rand() < 0.35;
      const [pitch, long] = [lamb ? 470 : 290 + rand() * 60, 0.55 + rand() * 0.4];
      const mouth = c.createBiquadFilter();
      mouth.type = 'bandpass';
      mouth.frequency.setValueAtTime(700, t);
      mouth.frequency.linearRampToValueAtTime(lamb ? 1500 : 1150, t + 0.12);
      mouth.Q.value = 1.6;
      // The wobble's the whole of it.
      const wobble = c.createGain();
      wobble.gain.value = 0.6;
      const by = c.createOscillator();
      const depth = c.createGain();
      by.frequency.value = lamb ? 11 : 8.5;
      depth.gain.value = 0.4;
      by.connect(depth).connect(wobble.gain);
      by.start(t);
      by.stop(t + long + 0.05);
      mouth.connect(wobble).connect(far);
      note([pitch * 0.96, pitch, pitch * 0.9], 0, long, 0.24, 'sawtooth', mouth);
      break;
    }
    case 'anvil': {
      const n = 2 + Math.floor(rand() * 3);
      for (let i = 0; i < n; i++) {
        ring(1180, [[1, 0.3], [2.32, 1], [3.86, 0.55], [5.4, 0.25]], i * 0.52, 0.5, 0.09);
        // It bounces.
        ring(1210, [[2.32, 0.4], [3.86, 0.2]], i * 0.52 + 0.17, 0.25, 0.055);
      }
      break;
    }
    case 'mallet': {
      const [n, wood] = [2 + Math.floor(rand() * 3), 800 + rand() * 500];
      for (let i = 0; i < n; i++) {
        thud(i * 0.31, wood, 0.07, 0.52);
        note([wood * 0.3, wood * 0.2], i * 0.31, 0.07, 0.17);
      }
      break;
    }
    case 'axe': {
      const n = 3 + Math.floor(rand() * 2);
      for (let i = 0; i < n; i++) {
        thud(i * 0.85, 520, 0.1, 0.62);
        note([170, 90], i * 0.85, 0.1, 0.26);
      }
      break;
    }
    case 'bell': {
      const n = 3 + Math.floor(rand() * 2);
      for (let i = 0; i < n; i++) ring(392, [[0.5, 0.5], [1, 1], [1.2, 0.6], [1.5, 0.3], [2, 0.55], [2.67, 0.2]], i * 1.75, 3.4, 0.07);
      break;
    }
    case 'ghost':
      note([520, 700, 610, 760, 430], 0, 2.6, 0.033);
      note([523, 703, 615, 764, 433], 0.02, 2.6, 0.024);
      break;
  }
}

// ---------------------------------------------------------------------------------------------
// Live
// ---------------------------------------------------------------------------------------------

let there: Scenery | null = null;
/** The same, while it's being made. The first thing anybody presses starts it, and they'd like to see what that does. */
let making: ReturnType<typeof scenery> | null = null;
let air: Air | null = null;
let on = false;
let volume = 0;
let timer: ReturnType<typeof setInterval> | undefined;

/** Unplugs it, once it's faded out, so that the sea isn't worked out for nobody. */
const unplug = (): void => {
  if (!on) there?.out.disconnect();
};

function fade(): void {
  if (!there) return;
  const { c, out } = there;
  if (on) out.connect(c.destination);
  else setTimeout(unplug, 500);
  out.gain.cancelScheduledValues(c.currentTime);
  // Squared, so the slider feels even along its length.
  out.gain.setTargetAtTime(on ? LEVEL * volume ** 2 : 0, c.currentTime, on ? 0.5 : 0.05);
}

function keepUp(): void {
  const c = audio();
  if (!c || !audible() || !air) return;
  if (!there) {
    const part = (making ??= scenery(c, Math.random)).next();
    if (!part.done) return void setTimeout(keepUp, BREATH_MS);
    there = part.value;
    making = null;
    there.out.gain.value = 0;
    settle(there, air, c.currentTime, 0.4);
    fade();
  }
  for (const what of Object.keys(air.often) as Call[]) {
    if (Math.random() < (air.often[what] * CHECK_MS) / 60_000) utter(there, what, c.currentTime + 0.05 + Math.random() * AHEAD_S, Math.random);
  }
}

/** Switches it on or off and sets how loud it is, 0 to 1. It starts once the browser allows sound. */
export function configurePlace(play: boolean, loud: number): void {
  if (play === on && loud === volume) return;
  [on, volume] = [play, loud];
  fade();
  if (play) timer ??= setInterval(keepUp, CHECK_MS);
  else {
    clearInterval(timer);
    timer = undefined;
  }
}

/** What there is to hear now. Whatever's changed comes and goes gently, and the rest is left alone. */
export function setAir(next: Air): void {
  const was = air;
  air = next;
  if (there && (Object.keys(next.bed) as Bed[]).some((id) => next.bed[id] !== was?.bed[id])) settle(there, next, there.c.currentTime);
}
