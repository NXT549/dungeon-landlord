/**
 * What there is to hear, if you stood on the island and shut your eyes. It all comes from the state of the place: no sheep without a
 * sheepfold, and nobody hammering while the clock's stopped. place.ts makes the noises.
 */
import type { BuildingId } from '../data';
import { skyOf, type Sky } from '../render/weather';
import { going, now, open, snag, type Sim } from '../sim';

/** What goes on all the time, and how much of it there is, from 0 to 1. */
export type Bed = 'sea' | 'wind' | 'rain' | 'crickets' | 'hearth';
/** What's heard now and then. */
export type Call = 'song' | 'cuckoo' | 'gull' | 'owl' | 'sheep' | 'anvil' | 'mallet' | 'axe' | 'bell' | 'ghost';

export interface Air {
  bed: Record<Bed, number>;
  /** Times a minute. */
  often: Record<Call, number>;
}

const WIND: Record<Sky, number> = { clear: 0.15, blossom: 0.2, cloud: 0.35, leaves: 0.6, rain: 0.35, snow: 0.3, blizzard: 1 };
/** Birds in a minute, from spring to winter. */
const SONG = [15, 9, 4, 1];
/** What the weather leaves of them. */
const KEEN: Record<Sky, number> = { clear: 1, blossom: 1.3, cloud: 0.7, leaves: 0.7, rain: 0.15, snow: 0.4, blizzard: 0 };

/** Nobody's island in particular: the sea, and gulls. */
const OUT_THERE: Air = {
  bed: { sea: 0.7, wind: 0.2, rain: 0, crickets: 0, hearth: 0 },
  often: { song: 5, cuckoo: 0, gull: 4, owl: 0, sheep: 0, anvil: 0, mallet: 0, axe: 0, bell: 0, ghost: 0 },
};

export function hear(sim: Sim | null, moving: boolean): Air {
  if (!sim) return OUT_THERE;
  const { buildings, stock, settlers } = sim.s;
  const [season, sky] = [now(sim), skyOf(sim)];
  const many = (what: BuildingId): number => buildings.filter((b) => b.what === what && open(b)).length;
  const busy = (what: BuildingId): number => (moving ? buildings.filter((b) => b.what === what && open(b) && snag(sim, b) === null).length : 0);
  const sites = moving ? buildings.filter((b) => b.todo > 0).length : 0;
  const dry = going(sim, 'drought');
  return {
    bed: {
      sea: sky === 'blizzard' ? 1 : 0.55,
      wind: WIND[sky],
      rain: sky === 'rain' ? 1 : 0,
      crickets: season !== 1 || sky === 'rain' ? 0 : dry ? 1 : 0.5,
      // Not that you'd hear it from outside. It's to be encouraging.
      hearth: season === 3 && stock.firewood >= 1 && settlers.length > 0 ? 0.8 : 0,
    },
    often: {
      song: SONG[season]! * KEEN[sky] * (dry ? 0.3 : 1),
      cuckoo: season === 0 && KEEN[sky] >= 1 ? 0.8 : 0,
      gull: sky === 'blizzard' ? 0 : 1.2,
      owl: season >= 2 && sky !== 'blizzard' ? 0.6 : 0,
      sheep: 1.6 * Math.min(3, many('sheepfold')) * (going(sim, 'murrain') ? 0.3 : 1),
      anvil: 4 * Math.min(2, busy('smithy')),
      mallet: 5 * Math.min(2, sites),
      axe: 2.5 * Math.min(2, busy('woodcutter')),
      bell: many('chapel') + buildings.filter((b) => b.what === 'minster' && b.level === 3).length > 0 ? 0.6 : 0,
      ghost: going(sim, 'ghost') ? 1.5 : 0,
    },
  };
}
