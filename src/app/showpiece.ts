/**
 * Islands to look at and not to play: what one could look like, for the lid of the box, with a town on it that nobody had to pay for;
 * and one that somebody has finished with, as they left it.
 */
import { BUILDINGS, GOOD_IDS, type BuildingId } from '../data';
import { comfort, create, fits, join, mapOf, raise, refresh, siting, steps, type Deed, type Sim } from '../sim';

const TOWN: BuildingId[] = [
  'market', 'fishery', 'farm', 'mill', 'chapel', 'quarry', 'mine', 'farm', 'bakery', 'well', 'tavern', 'townhouse', 'smithy', 'sheepfold', 'counting', 'cottage',
  'storehouse', 'weaver', 'cottage', 'yard', 'woodcutter', 'farm', 'townhouse', 'cottage', 'brewhouse', 'sheepfold', 'cottage', 'townhouse', 'fishery', 'cottage', 'woodcutter',
];
/** How far from the Hall it has got, and how many people it took. */
const REACH = 4;
const CROWD = 60;

export function showpiece(seed: number): Sim {
  const sim = create({ seed, lease: 'fair', name: '' });
  const { s } = sim;
  const hall = s.buildings.find((b) => b.what === 'hall')!.at;
  s.rank = 3;
  s.stalls = ['drapers', 'victuallers', null, null];
  s.land.forEach((tile, at) => (tile.own ||= tile.t !== 'water' && steps(at, hall) <= REACH));
  refresh(sim);
  TOWN.forEach((what, i) => {
    const worth = (at: number): number => (BUILDINGS[what].beds ? comfort(sim, what, at) / 100 : siting(sim, what, at)) - steps(at, hall) * 0.09;
    const best = s.land.flatMap((_, at) => (fits(sim, what, at).ok ? [{ at, n: worth(at) }] : [])).sort((a, b) => b.n - a.n || a.at - b.at)[0];
    if (!best) return;
    const b = raise(sim, what, best.at, 0);
    if (BUILDINGS[what].improves) b.level = 1 + (i % 3);
  });
  for (const g of GOOD_IDS) s.stock[g] = 60;
  // The middle of a summer morning.
  s.tick = 24 * 16 + 10;
  refresh(sim);
  join(sim, CROWD, 0);
  sim.out = [];
  return sim;
}

export function memento(d: Deed): Sim {
  const sim = create({ seed: d.seed, lease: d.lease, name: d.name });
  const { s } = sim;
  const map = mapOf(d);
  s.rank = d.rank;
  s.stalls = d.rank > 1 ? ['drapers', 'victuallers', null, null] : [null, null];
  s.land = map.map(({ t, own }) => ({ t, own }));
  s.settlers = [];
  s.buildings = [];
  map.forEach(({ on, grade }, at) => {
    if (on) raise(sim, on, at, 0).level = grade;
  });
  refresh(sim);
  return sim;
}
