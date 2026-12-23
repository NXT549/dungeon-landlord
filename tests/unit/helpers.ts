import { B, type BuildingId, type Bundle, type GoodId, type LeaseId } from '../../src/data';
import { HEXES, create, dispatch, entries, fits, raise, refresh, step, type Action, type Building, type Result, type Sim } from '../../src/sim';

export const game = (seed = 1, lease: LeaseId = 'fair'): Sim => create({ seed, lease, name: 'Test' });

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

/** Where the first number that isn't one is, however deep, or null. Every number in the state gets looked at. */
function bad(x: unknown): string | null {
  if (typeof x === 'number') return Number.isFinite(x) ? null : ` is ${x}`;
  if (typeof x !== 'object' || x === null) return null;
  for (const k in x) {
    const found = bad((x as Record<string, unknown>)[k]);
    if (found) return `.${k}${found}`;
  }
  return null;
}

/** What has to be true of any game, at any time. Returns the first thing that isn't. */
export function broken(sim: Sim): string | null {
  const { s } = sim;
  const lost = bad(s);
  if (lost) return lost;
  for (const [g, n] of Object.entries(s.stock)) if (n < 0 || n > sim.plan.room + 1e-6) return `${n} ${g} in stores that hold ${sim.plan.room}`;
  for (const [m, goods] of Object.entries(s.markets)) for (const [g, t] of Object.entries(goods)) if (t.s < 0 || t.f <= 0) return `${m} has ${t.s} ${g}`;
  for (const p of s.settlers) {
    if (p.coin < 0 || p.slate < 0) return `${p.name} has ${p.coin} marks and owes ${p.slate}`;
    for (const k of ['food', 'warmth', 'mood'] as const) if (p[k] < 0 || p[k] > 100) return `${p.name}'s ${k} is ${p[k]}`;
  }
  for (const v of s.visit ? Object.values(s.visit.wares) : []) if (v < 0) return `visitors have ${v} of something`;
  for (const c of s.caravans) if (c.coin < 0 || Object.values(c.load).some((n) => n < 0)) return 'a caravan is carrying less than nothing';
  return null;
}

export const GOODS_IN_ORDER: GoodId[] = ['timber', 'firewood', 'stone', 'grain', 'flour', 'bread', 'fish', 'ale', 'wool', 'cloth', 'ore', 'tools'];
