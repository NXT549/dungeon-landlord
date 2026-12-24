/** Your steward's list: one thing at a time, and a small payment for each. */
import { GOALS, type Condition, type GoalDef } from '../data';
import { greatWork } from './build';
import { count, open, pay, seasonNo } from './core';
import { charterFee } from './crown';
import { num } from './format';
import { freeSeats, seated } from './household';
import type { Sim } from './types';

/** How far along something is: so many out of so many. */
export function progress(sim: Sim, c: Condition): [number, number] {
  const { s } = sim;
  if ('settlers' in c) return [s.settlers.length, c.settlers];
  if ('built' in c) return [s.buildings.filter((b) => b.what === c.built && open(b)).length, c.n ?? 1];
  if ('made' in c) return [count(sim, `made.${c.made}`), c.n];
  if ('stock' in c) return [s.stock[c.stock], c.n];
  if ('count' in c) return [count(sim, c.count), c.n];
  if ('rank' in c) return [s.rank, c.rank];
  if ('season' in c) return [seasonNo(s.tick), c.season];
  if ('liberties' in c) return [s.liberties.length, c.liberties];
  if ('household' in c) return [s.household.length, c.household];
  if ('officer' in c) return [Number(seated(sim, c.officer)), 1];
  if ('seat' in c) return [freeSeats(sim), 1];
  if ('great' in c) return [greatWork(sim)?.level ?? 0, c.great];
  return [Number(!met(sim, c.not)), 1];
}

export const met = (sim: Sim, c: Condition): boolean => {
  const [has, needs] = progress(sim, c);
  return has >= needs;
};

/** The steward's advice, with what the charter costs on this lease filled in. */
export const hint = (sim: Sim, g: GoalDef): string => ('rank' in g.done ? g.hint.replace('{fee}', num(charterFee(sim, g.done.rank))) : g.hint);

export function goals(sim: Sim): void {
  for (let g = GOALS[sim.s.goal]; g && met(sim, g.done); g = GOALS[sim.s.goal]) {
    sim.s.goal++;
    pay(sim, 'rewards', g.reward);
    sim.out.push({ t: 'goal', title: g.title, reward: g.reward });
  }
}
