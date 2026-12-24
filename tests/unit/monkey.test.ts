/** Somebody who presses anything, sensible or not, in the office of somebody who knows what they're doing. */
import { expect, it } from 'vitest';
import { BUILDINGS, GOOD_IDS, GUILDS, LENDERS, LIBERTIES, TOWNS, type Bundle } from '../../src/data';
import { HEXES, alerts, dispatch, pay, type Action, type Sim, type TripPlan } from '../../src/sim';
import { pack, unpack } from '../../src/sim/save';
import { play } from '../../tools/sim/bot';
import { broken, game, why } from './helpers';
import { run } from './run';

type Rand = () => number;

/** mulberry32 again, but not the game's: a monkey that used its dice would change the weather. */
function dice(seed: number): Rand {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const one = <T>(rand: Rand, list: readonly T[]): T => list[Math.floor(rand() * list.length)]!;
const keys = <T extends object>(o: T): (keyof T)[] => Object.keys(o) as (keyof T)[];
/** Mostly what somebody might type, and now and then what nobody would. */
const amount = (rand: Rand): number => (rand() < 0.9 ? one(rand, [1, 2, 5, 10, 20, 50]) : one(rand, [0, -5, 0.3, 7.5, 1e9, NaN, Infinity, -Infinity]));
const some = (rand: Rand): Bundle => Object.fromEntries(Array.from({ length: Math.floor(rand() * 4) }, () => [one(rand, GOOD_IDS), amount(rand)]));

/** One idea, out of everything there is to press. */
function idea(sim: Sim, rand: Rand): Action {
  const { s } = sim;
  const good = one(rand, GOOD_IDS);
  const qty = amount(rand);
  const at = rand() < 0.98 ? Math.floor(rand() * HEXES) : one(rand, [-1, HEXES, 3.5, NaN]);
  const building = one(rand, s.buildings);
  const id = rand() < 0.98 && building ? building.id : 99_999;
  const letter = one(rand, s.contracts)?.id ?? 7;
  const loan = one(rand, s.loans)?.id ?? 7;
  const on = rand() < 0.5;
  const plan = (): TripPlan => ({ town: one(rand, keys(TOWNS)), load: some(rand), buy: some(rand), purse: amount(rand), guards: on, repeat: rand() < 0.3 });
  const ideas: (() => Action)[] = [
    ...Array.from({ length: 6 }, () => (): Action => ({ t: 'place', what: one(rand, keys(BUILDINGS)), at })),
    () => ({ t: 'improve', id }),
    () => ({ t: 'mend', id }),
    () => (rand() < 0.1 ? { t: 'demolish', id } : { t: 'first', id, on }),
    () => ({ t: 'deed', at }),
    () => ({ t: 'clear', at }),
    () => ({ t: 'hands', id, want: amount(rand) }),
    () => ({ t: 'recipe', id, recipe: Math.floor(rand() * 4) - 1 }),
    () => ({ t: 'assign', who: one(rand, s.settlers)?.id ?? 7, job: on ? id : null }),
    () => ({ t: 'sell', good, qty }),
    () => ({ t: 'buy', good, qty }),
    () => ({ t: 'order', good, order: rand() < 0.3 ? null : { keep: qty, sell: on, buy: rand() < 0.5 } }),
    () => ({ t: 'policy', set: { [one(rand, ['wage', 'rent', 'toll', 'tariff'] as const)]: one(rand, [0, 0.1, 0.3, 1, 4, 5, 6, 40, -3, NaN]) } }),
    () => ({ t: 'policy', set: { provisions: one(rand, ['full', 'half', 'free'] as const) } }),
    () => ({ t: 'stall', n: Math.floor(rand() * 5) - 1, guild: rand() < 0.2 ? null : one(rand, keys(GUILDS)) }),
    () => ({ t: 'send', yard: s.buildings.find((b) => b.what === 'yard')?.id ?? id, plan: plan() }),
    () => ({ t: 'stay', yard: id }),
    () => ({ t: 'sellVisit', good, qty }),
    () => ({ t: 'buyVisit', good, qty }),
    () => ({ t: 'sign', id: letter }),
    () => ({ t: 'decline', id: letter }),
    () => ({ t: 'deliver', id: letter, qty }),
    () => ({ t: 'charter' }),
    () => ({ t: 'gift' }),
    () => ({ t: 'borrow', lender: one(rand, keys(LENDERS)), amount: qty * 20 }),
    () => ({ t: 'repay', id: loan, amount: qty * 10 }),
    () => ({ t: 'answer', who: one(rand, s.callers)?.id ?? 'bear', choice: Math.floor(rand() * 5) - 1 }),
    () => ({ t: 'answer', who: one(rand, s.callers)?.id ?? 'bear', choice: on ? 0 : 1 }),
    () => ({ t: 'liberty', id: one(rand, keys(LIBERTIES)) }),
    () => ({ t: 'hire', who: one(rand, s.candidates) ?? 'cook' }),
    () => ({ t: 'dismiss', who: one(rand, s.household)?.id ?? 'cook' }),
    () => ({ t: 'retire' }),
    () => ({ t: 'rename', name: one(rand, ['', '   ', 'Mould', 'x'.repeat(200), '<b>&"']) }),
  ];
  return one(rand, ideas)();
}

it.each([4, 9])('nothing anybody can press breaks the colony, its books or its save (island %i)', (seed) => {
  const rand = dice(seed);
  const done = new Set<string>();
  let day = 0;
  const { sim } = run(game(seed), 2, (at) => {
    if (at.s.coin < 100) pay(at, 'market', 1500);
    play(at);
    // Comparing the whole state every time is slow, so it's done every third day.
    const close = day++ % 3 === 0;
    for (let i = 0; i < 6; i++) {
      const was = close ? JSON.stringify(at.s) : '';
      const a = idea(at, rand);
      const r = dispatch(at, a);
      if (r.ok) done.add(a.t);
      // Being told no costs nothing, and comes with a reason.
      else {
        expect(r.why, a.t).toMatch(/[.?!]$/);
        if (close) expect(JSON.stringify(at.s), `${JSON.stringify(a)}: ${why(r)}`).toBe(was);
      }
      expect(broken(at), JSON.stringify(a)).toBeNull();
    }
    alerts(at);
    if (close) expect(unpack(pack(at.s, 0)).state).toEqual(at.s);
  });
  expect(sim.s.over).toBeNull();
  expect(done.size).toBeGreaterThan(15);
});
