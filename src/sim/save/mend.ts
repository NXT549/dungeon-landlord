/**
 * Puts right whatever a save has got wrong between one part of it and another: somebody with a job at a building that isn't
 * there, say. Each field has already passed its own check, so this is about whether they agree. Anything that can be put right
 * without guessing is. Two things with the same number can't be, and are left for `clash` to find.
 */
import { B, BUILDINGS, GOALS, LIBERTIES } from '../../data';
import { DUST, clamp } from '../core';
import type { GameState } from '../types';

const numbered = (s: GameState): { id: number }[] => [...s.buildings, ...s.settlers, ...s.caravans, ...s.contracts, ...s.loans];

/** Whether two things in it have the same number, so that nobody could say which of them is meant. */
export function clash(s: GameState): boolean {
  const all = numbered(s);
  return new Set(all.map((x) => x.id)).size !== all.length;
}

const within = (n: number, { min, max }: { min: number; max: number }): number => clamp(n, min, max);

export function mend(s: GameState): void {
  s.next = Math.max(s.next, 1 + numbered(s).reduce((n, x) => Math.max(n, x.id), 0));
  const byId = new Map(s.buildings.map((b) => [b.id, b]));

  for (const b of s.buildings) {
    const def = BUILDINGS[b.what];
    const recipes = def.recipes?.length ?? 0;
    if (b.recipe >= recipes) b.recipe = 0;
    if (b.using >= recipes) {
      b.using = 0;
      b.batch = null;
    }
    b.want = Math.min(b.want, def.hands + B.LEVELS - 1);
    // A site with no work left on it would stand there for ever. This finishes it in the first hour of daylight.
    if (b.level === 0 && b.todo <= 0) b.todo = DUST;
    if (b.what !== 'yard') delete b.plan;
  }

  for (const p of s.settlers) {
    const [job, home] = [byId.get(p.job ?? -1), byId.get(p.home ?? -1)];
    if (!job || BUILDINGS[job.what].hands === 0) p.job = null;
    if (!home || !BUILDINGS[home.what].beds) p.home = null;
    if (!byId.has(p.site ?? -1)) p.site = null;
    if (p.job === null) p.told = false;
  }

  s.policy.wage = within(s.policy.wage, B.WAGE);
  s.policy.rent = within(s.policy.rent, B.RENT);
  s.policy.toll = within(s.policy.toll, B.TOLL);
  s.policy.tariff = within(s.policy.tariff, B.TARIFF);
  for (const o of Object.values(s.orders)) o.keep = Math.min(Math.floor(o.keep), B.KEEP_MOST);

  s.goal = Math.min(s.goal, GOALS.length);

  // One of each, and only one liberty to a charter. The first is kept.
  const once = <T>(list: T[], key: (x: T) => unknown): T[] => list.filter((x, i) => list.findIndex((y) => key(y) === key(x)) === i);
  s.liberties = once(s.liberties, (id) => LIBERTIES[id].rank);
  s.household = once(s.household, (o) => o.id);
  s.candidates = once(s.candidates, (id) => id).filter((id) => !s.household.some((o) => o.id === id));
  s.callers = once(s.callers, (c) => c.id);
  s.clauses = once(s.clauses, (id) => id);
  s.events = once(s.events, (h) => h.id);
  s.shown = once(s.shown, (m) => m.of).filter((m) => BUILDINGS[m.of].masterpiece);
}
