/** Your steward's list: one thing at a time, and a small payment for each. */
import { B, CHARTERS, CLAUSES, GOALS, type Condition, type GoalDef } from '../data';
import { greatWork } from './build';
import { count, dayOf, open, pay, seasonNo } from './core';
import { charterFee } from './crown';
import { plus } from './force';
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
  if ('shown' in c) return [s.shown.length, c.shown];
  if ('given' in c) return [Number(s.over === 'given'), 1];
  return [Number(!met(sim, c.not)), 1];
}

export const met = (sim: Sim, c: Condition): boolean => {
  const [has, needs] = progress(sim, c);
  return has >= needs;
};

/** The steward's advice: what the charter costs on this lease, and anything you've told the storekeeper that would get in the way. */
export function hint(sim: Sim, { hint: text, done }: GoalDef): string {
  if ('rank' in done) return text.replace('{fee}', num(charterFee(sim, done.rank)));
  const order = 'stock' in done ? sim.s.orders[done.stock] : undefined;
  if (!order?.sell || !('stock' in done) || order.keep >= done.n) return text;
  return `${text} The storekeeper has orders to sell anything over ${num(order.keep)}, though, so change that first.`;
}

/** Whether the small print leaves no way of doing it. */
function barred(sim: Sim, c: Condition): boolean {
  if ('built' in c) return sim.s.clauses.some((id) => CLAUSES[id].bans?.includes(c.built));
  return 'household' in c && CHARTERS.at(-1)!.seats + plus(sim, 'seats') < c.household;
}

/** Whether you've been told often enough. Nobody lets you forget a charter, though. */
const dropped = (sim: Sim, c: Condition): boolean => !('rank' in c || 'great' in c || 'given' in c) && dayOf(sim.s.tick) - sim.s.goalSince >= B.NAG;

/** Every hour: moves on down the list, past whatever's done, can't be, or plainly isn't going to be. */
export function goals(sim: Sim): void {
  const { s } = sim;
  for (let g = GOALS[s.goal]; g; g = GOALS[s.goal]) {
    const done = !barred(sim, g.done) && met(sim, g.done);
    if (!done && !barred(sim, g.done) && !dropped(sim, g.done)) return;
    s.goal++;
    s.goalSince = dayOf(s.tick);
    if (!done) continue;
    pay(sim, 'rewards', g.reward);
    sim.out.push({ t: 'goal', title: g.title, reward: g.reward });
  }
}
