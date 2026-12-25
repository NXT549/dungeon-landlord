import { afterEach, expect, it, vi } from 'vitest';
import { hear, type Bed, type Call } from '../../src/audio/hear';
import { configurePlace, scenery, setAir, settle, utter } from '../../src/audio/place';
import { skyOf } from '../../src/render/weather';
import { now, refresh, snag, type Sim } from '../../src/sim';
import { play } from '../../tools/sim/bot';
import { built, game, stock } from './helpers';
import { run } from './run';

// What there is to hear, and whether the browser could play it.

it('hears nobody who isn’t there', () => {
  const sim = game();
  expect(hear(sim, true).often).toMatchObject({ sheep: 0, anvil: 0, bell: 0, mallet: 0, ghost: 0 });
  // The woodcutter's hut came with the lease.
  expect(hear(sim, true).often.axe).toBeGreaterThan(0);
  built(sim, 'sheepfold');
  built(sim, 'chapel');
  expect(hear(sim, true).often.sheep).toBeGreaterThan(0);
  expect(hear(sim, true).often.bell).toBeGreaterThan(0);
  // There's always the sea.
  expect(hear(null, true).bed.sea).toBeGreaterThan(0);
});

it('hears people working while the clock’s going, and not while it’s stopped', () => {
  const sim = game();
  const smithy = built(sim, 'smithy');
  stock(sim, { ore: 50, firewood: 50 });
  sim.s.settlers.slice(0, 2).forEach((p) => (p.job = smithy.id));
  refresh(sim);
  expect(snag(sim, smithy)).toBeNull();
  const site = built(sim, 'cottage');
  site.todo = 5;
  expect(hear(sim, true).often).toMatchObject({ anvil: 4, mallet: 5 });
  expect(hear(sim, false).often).toMatchObject({ anvil: 0, mallet: 0 });
});

it('goes by the season and the weather, all through a real game', () => {
  const seen = new Set<string>();
  const check = (sim: Sim): void => {
    const { bed, often } = hear(sim, true);
    const [season, sky] = [now(sim), skyOf(sim)];
    for (const [id, n] of Object.entries(bed)) {
      if (!(n >= 0 && n <= 1)) throw new Error(`${id}: ${n}`);
      if (n > 0) seen.add(id);
    }
    for (const [id, n] of Object.entries(often)) {
      if (!(n >= 0 && n <= 30)) throw new Error(`${id}: ${n}`);
      if (n > 0) seen.add(id);
    }
    if (bed.rain > 0 !== (sky === 'rain')) throw new Error('rain');
    if (bed.crickets > 0 && season !== 1) throw new Error('crickets');
    if (bed.hearth > 0 && season !== 3) throw new Error('hearth');
    if (often.cuckoo > 0 && season !== 0) throw new Error('cuckoo');
    if (often.song > 0 && sky === 'blizzard') throw new Error('birds in a blizzard');
  };
  const sim = game(3);
  run(sim, 4, () => {
    check(sim);
    play(sim);
  });
  for (const id of ['sea', 'wind', 'rain', 'crickets', 'hearth', 'song', 'cuckoo', 'gull', 'owl', 'sheep', 'mallet', 'axe', 'bell']) expect(seen, id).toContain(id);
});

/** A sound card that plays nothing, and objects to whatever a real one would. */
function card() {
  const [started, stopped, wrong]: [Set<object>, Set<object>, string[]] = [new Set(), new Set(), []];
  const fine = (n: number, what: string): void => void (Number.isFinite(n) || wrong.push(`${what}: ${n}`));
  const param = () => ({
    value: 0,
    setValueAtTime: (v: number, t: number) => (fine(v, 'value'), fine(t, 'time'), t < 0 && wrong.push('before the beginning')),
    linearRampToValueAtTime: (v: number, t: number) => (fine(v, 'value'), fine(t, 'time')),
    exponentialRampToValueAtTime: (v: number, t: number) => (fine(t, 'time'), !(v > 0) && wrong.push(`nothing dies away to ${v}`)),
    setTargetAtTime: (v: number, t: number, long: number) => (fine(v, 'value'), fine(t, 'time'), !(long > 0) && wrong.push('no time at all')),
    cancelScheduledValues: () => undefined,
  });
  const node = () => ({ gain: param(), frequency: param(), Q: param(), pan: param(), playbackRate: param(), connect: (to: unknown) => to, disconnect: () => undefined });
  const source = () => {
    const it: Record<string, unknown> = node();
    // Told how long to go on for, it stops by itself.
    it.start = (t = 0, _: unknown, long?: number) => (fine(t as number, 'start'), started.add(it), long === undefined || stopped.add(it));
    it.stop = (t: number) => (fine(t, 'stop'), stopped.add(it));
    return it;
  };
  const c = {
    sampleRate: 8000,
    currentTime: 0,
    destination: node(),
    createGain: () => node(),
    createBiquadFilter: () => node(),
    createStereoPanner: () => node(),
    createOscillator: source,
    createBufferSource: source,
    createBuffer: (_: number, length: number, rate: number) => {
      const data = new Float32Array(length);
      return { duration: length / rate, getChannelData: () => data };
    },
  };
  return { c: c as unknown as BaseAudioContext, started, stopped, wrong };
}

let plugged: BaseAudioContext | null = null;
vi.mock('../../src/audio/context', () => ({ audio: () => plugged, audible: () => plugged !== null }));
afterEach(() => vi.useRealTimers());

it('is made a piece at a time, so that the first thing anybody presses isn’t kept waiting for it', () => {
  vi.useFakeTimers();
  const { c, started, wrong } = card();
  setAir(hear(null, true));
  configurePlace(true, 0.5);
  // Nobody's pressed anything, so there's nothing to play it on.
  vi.advanceTimersByTime(5000);
  plugged = c;
  vi.advanceTimersByTime(1000);
  expect(started.size).toBe(0);
  vi.advanceTimersByTime(60);
  expect(started.size).toBe(0);
  vi.advanceTimersByTime(200);
  expect(started.size).toBeGreaterThan(5);
  // And only the once.
  const beds = [...started];
  vi.advanceTimersByTime(20_000);
  expect(beds.every((it) => started.has(it))).toBe(true);
  expect(wrong).toEqual([]);
  configurePlace(false, 0.5);
  const all = started.size;
  vi.advanceTimersByTime(60_000);
  expect(started.size).toBe(all);
});

it('asks nothing of a sound card that it can’t do, and stops whatever it starts', () => {
  const { c, started, stopped, wrong } = card();
  const parts = scenery(c, Math.random);
  let part = parts.next();
  while (!part.done) part = parts.next();
  const s = part.value;
  const [beds, air] = [started.size, hear(null, true)];
  settle(s, air, 0);
  expect(Object.keys(s.beds).sort()).toEqual(Object.keys(air.bed).sort() as Bed[]);
  for (const what of Object.keys(air.often) as Call[]) {
    const before = started.size;
    for (let i = 0; i < 40; i++) utter(s, what, i, Math.random);
    expect(started.size, what).toBeGreaterThan(before);
  }
  expect(wrong).toEqual([]);
  // The sea goes on for ever. Nobody else does.
  expect(started.size - stopped.size).toBe(beds);
});
