/** Beds, and what it's like to live round here. */
import { B, BUILDINGS, type BuildingId } from '../data';
import { clamp, open } from './core';
import { NEXT, steps } from './hex';
import type { Building, Line, Settler, Sim } from './types';
import { staffed } from './work';

export const bedsIn = (b: Building): number => (open(b) ? (BUILDINGS[b.what].beds ?? 0) : 0);
export const beds = (sim: Sim): number => sim.s.buildings.reduce((n, b) => n + bedsIn(b), 0);
export const living = (sim: Sim, id: number): Settler[] => sim.s.settlers.filter((p) => p.home === id);
export const homeless = (sim: Sim): Settler[] => sim.s.settlers.filter((p) => p.home === null);
export const freeBeds = (sim: Sim): number => Math.max(0, beds(sim) - (sim.s.settlers.length - homeless(sim).length));

/** Whether a well, tavern or chapel is open and near enough to be any use here. */
export const served = (sim: Sim, at: number, what: BuildingId): boolean =>
  sim.s.buildings.some((b) => b.what === what && steps(b.at, at) <= (BUILDINGS[what].reach ?? 0) && staffed(sim, b));

/** How well people live in a home, out of 100. */
export function comfort(sim: Sim, what: BuildingId, at: number, lines?: Line[]): number {
  let sum = BUILDINGS[what].comfort ?? 0;
  lines?.push({ text: BUILDINGS[what].name, base: sum });
  if (served(sim, at, 'well')) {
    sum += B.WELL;
    lines?.push({ text: 'A well nearby', add: B.WELL });
  }
  for (const hex of NEXT[at]!) {
    const b = sim.plan.at[hex];
    const bother = b && open(b) ? (BUILDINGS[b.what].nuisance ?? 0) : 0;
    if (!b || bother === 0) continue;
    sum -= bother;
    lines?.push({ text: `${BUILDINGS[b.what].name} next door`, add: -bother });
  }
  return clamp(sum, 0, 100);
}

/** Puts a roof over whoever hasn't got one, and lets a few people a day move somewhere nicer. */
export function house(sim: Sim, moves = 0): void {
  const { s, plan } = sim;
  const free = new Map<Building, number>();
  const nice = new Map<number, number>();
  for (const b of s.buildings) {
    if (bedsIn(b) === 0) continue;
    free.set(b, bedsIn(b));
    nice.set(b.id, comfort(sim, b.what, b.at));
  }
  for (const p of s.settlers) {
    const b = p.home === null ? undefined : plan.byId.get(p.home);
    const n = b && free.get(b);
    // A home that has burnt or been pulled down is no home.
    if (b && n) free.set(b, n - 1);
    else p.home = null;
  }
  const best = (): Building | undefined =>
    [...free].filter(([, n]) => n > 0).sort(([a], [b]) => nice.get(b.id)! - nice.get(a.id)! || a.id - b.id)[0]?.[0];
  const move = (p: Settler, to: Building): void => {
    const from = p.home === null ? undefined : plan.byId.get(p.home);
    if (from) free.set(from, free.get(from)! + 1);
    free.set(to, free.get(to)! - 1);
    p.home = to.id;
  };
  for (const p of homeless(sim)) {
    const to = best();
    if (!to) break;
    move(p, to);
  }
  for (let i = 0; i < moves; i++) {
    const to = best();
    const worst = s.settlers.filter((p) => p.home !== null).sort((a, b) => nice.get(a.home!)! - nice.get(b.home!)! || a.since - b.since || a.id - b.id)[0];
    if (!to || !worst || nice.get(to.id)! < nice.get(worst.home!)! + 8) break;
    move(worst, to);
  }
}
