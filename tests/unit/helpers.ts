import { B, type BuildingId, type Bundle, type LeaseId } from '../../src/data';
import { HEXES, create, dispatch, entries, fits, raise, refresh, step, type Action, type Building, type Result, type Sim } from '../../src/sim';

export { broken } from '../../tools/sim/watch';

/** An island that isn't known for anything, so that sums come out the same on all of them. */
export function game(seed = 1, lease: LeaseId = 'fair'): Sim {
  const sim = create({ seed, lease, name: 'Test' });
  sim.s.trait = null;
  return sim;
}

/** Runs whole days. */
export const days = (sim: Sim, n: number): void => step(sim, n * B.HOURS);
/** Runs until the clock next says this hour. */
export function until(sim: Sim, hour: number): void {
  do step(sim);
  while (sim.s.tick % B.HOURS !== hour && !sim.s.over);
}

export function stock(sim: Sim, goods: Bundle): void {
  for (const [g, n] of entries(goods)) sim.s.stock[g] = n;
}

/** Puts one up, finished, on the first hex that will have it. */
export function built(sim: Sim, what: BuildingId): Building {
  for (const tile of sim.s.land) if (tile.t !== 'water') tile.own = true;
  refresh(sim);
  const at = Array.from({ length: HEXES }, (_, i) => i).find((i) => fits(sim, what, i).ok);
  if (at === undefined) throw new Error(`Nowhere to put a ${what}.`);
  return raise(sim, what, at, 0);
}

export function ok(sim: Sim, a: Action): void {
  const r = dispatch(sim, a);
  if (!r.ok) throw new Error(`${a.t}: ${r.why}`);
}
export const why = (r: Result): string => (r.ok ? '' : r.why);
