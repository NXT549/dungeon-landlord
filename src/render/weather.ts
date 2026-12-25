/**
 * What it's doing outside. It's only for looking at: nothing in the rules asks, nothing's saved, and any day on any island always
 * has the same weather, so that nobody has to remember it.
 */
import { dayOf, going, now, type Sim } from '../sim';
import { noise } from './art/strokes';

export type Sky = 'clear' | 'cloud' | 'rain' | 'snow' | 'blizzard' | 'leaves' | 'blossom';

/** It makes its mind up this often, in days. */
const SPELL = 2;

/** What each season goes in for, and how much of it there is. The rest is cloud. */
const USUAL: readonly (readonly [Sky, number][])[] = [
  [['rain', 0.28], ['blossom', 0.3], ['clear', 0.17]],
  [['rain', 0.1], ['clear', 0.4]],
  [['rain', 0.26], ['leaves', 0.36], ['clear', 0.12]],
  [['snow', 0.48], ['clear', 0.12]],
];

export function skyOn(seed: number, day: number, season: number): Sky {
  let roll = noise(seed * 13 + Math.floor(day / SPELL) * 7919 + 5)();
  for (const [sky, share] of USUAL[season]!) if ((roll -= share) < 0) return sky;
  return 'cloud';
}

export function skyOf(sim: Sim): Sky {
  if (going(sim, 'frost')) return 'blizzard';
  if (going(sim, 'drought')) return 'clear';
  return skyOn(sim.s.seed, dayOf(sim.s.tick), now(sim));
}

/** What anybody would say about it, if you stood next to them for long enough. */
export const SKIES: Record<Sky, string> = {
  clear: 'There isn’t a cloud in the sky, and there’s nothing in that.',
  cloud: 'There are clouds, minding their own business.',
  rain: 'It’s raining, which makes no difference to anything but the washing.',
  snow: 'It’s snowing. The roads cost the same.',
  blizzard: 'It’s snowing sideways.',
  leaves: 'The leaves are coming down. Nobody’s been asked to pick them up.',
  blossom: 'There’s blossom in everything, including the ale.',
};
