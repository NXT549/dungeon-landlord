/** Every number anybody can send with an action, replaced by one that nobody should. */
import { describe, expect, it } from 'vitest';
import { B } from '../../src/data';
import { call, dispatch, shareOut, wake, write, type Action, type GameState, type TripPlan } from '../../src/sim';
import { pack, unpack } from '../../src/sim/save';
import { broken, built, days, game, ok, stock, why } from './helpers';

/** An office with something to get wrong in every tray. */
const sim = game();
const [, yard, , cutter] = (['market', 'yard', 'counting', 'woodcutter', 'farm'] as const).map((what) => built(sim, what));
sim.s.rank = 2;
stock(sim, { bread: 60, timber: 60, ale: 20 });
sim.s.coin = 2000;
// A caravan with nobody to drive it is refused before anybody looks at the figures.
yard!.first = true;
shareOut(sim);
sim.s.settlers[0]!.job = null;
sim.s.contracts = [{ ...write(sim, true), good: 'timber', qty: 40 }];
const [letter] = sim.s.contracts;
ok(sim, { t: 'sign', id: letter!.id });
ok(sim, { t: 'borrow', lender: 'abbey', amount: 200 });
call(sim, 'landlord');
sim.s.visit = { town: 'ashby', until: sim.s.tick + 3 * B.HOURS, wares: { ale: 20, bread: 20 }, room: 50 };
const office = JSON.stringify(sim.s);
const [loan] = sim.s.loans;

const trip = (more: Partial<TripPlan>): Action => ({ t: 'send', yard: yard!.id, plan: { town: 'cragfast', load: { bread: 10 }, buy: {}, purse: 0, guards: false, repeat: true, ...more } });
const bare = sim.s.land.findIndex((tile, at) => tile.own && tile.t === 'meadow' && !sim.plan.at[at]);
const wood = sim.s.land.findIndex((tile, at) => tile.own && tile.t === 'forest' && !sim.plan.at[at]);
/** What's asked, with a number that's perfectly all right. */
const asks: Record<string, [fine: number, ask: (n: number) => Action]> = {
  'a hex to build on': [bare, (at) => ({ t: 'place', what: 'cottage', at })],
  'a wood to clear': [wood, (at) => ({ t: 'clear', at })],
  'something to improve': [cutter!.id, (id) => ({ t: 'improve', id })],
  'something to pull down': [cutter!.id, (id) => ({ t: 'demolish', id })],
  hands: [1, (want) => ({ t: 'hands', id: cutter!.id, want })],
  'a recipe': [1, (recipe) => ({ t: 'recipe', id: cutter!.id, recipe })],
  'a job for somebody': [cutter!.id, (job) => ({ t: 'assign', who: sim.s.settlers[0]!.id, job })],
  'goods to sell': [5, (qty) => ({ t: 'sell', good: 'bread', qty })],
  'goods to buy': [5, (qty) => ({ t: 'buy', good: 'grain', qty })],
  'goods to keep': [5, (keep) => ({ t: 'order', good: 'bread', order: { keep, sell: true, buy: true } })],
  'a wage': [5, (wage) => ({ t: 'policy', set: { wage } })],
  'a rent': [1, (rent) => ({ t: 'policy', set: { rent } })],
  'a toll': [0.1, (toll) => ({ t: 'policy', set: { toll } })],
  'a tariff': [0.1, (tariff) => ({ t: 'policy', set: { tariff } })],
  'a stall': [1, (n) => ({ t: 'stall', n, guild: 'smiths' })],
  'a load': [10, (bread) => trip({ load: { bread } })],
  'a shopping list': [5, (ale) => trip({ buy: { ale } })],
  'a purse': [50, (purse) => trip({ purse })],
  'goods for visitors': [5, (qty) => ({ t: 'sellVisit', good: 'bread', qty })],
  'goods from visitors': [5, (qty) => ({ t: 'buyVisit', good: 'ale', qty })],
  'goods for a contract': [5, (qty) => ({ t: 'deliver', id: letter!.id, qty })],
  'a loan': [200, (amount) => ({ t: 'borrow', lender: 'bardolf', amount })],
  'a repayment': [20, (amount) => ({ t: 'repay', id: loan!.id, amount })],
  'an answer': [0, (choice) => ({ t: 'answer', who: 'landlord', choice })],
};

describe('an odd number', () => {
  it.each(Object.keys(asks))('isn’t refused for some other reason: %s', (name) => {
    const [fine, ask] = asks[name]!;
    expect(why(dispatch(wake(JSON.parse(office) as GameState), ask(fine)))).toBe('');
  });

  it('of a deed is turned down as well', () => {
    const at = wake(JSON.parse(office) as GameState);
    for (const n of [NaN, Infinity, -5, 0.3, 7.5, 1e9]) expect(why(dispatch(at, { t: 'deed', at: n }))).not.toBe('');
  });

  it.each(Object.keys(asks))('of %s is turned down, or made sense of', (name) => {
    for (const n of [NaN, Infinity, -Infinity, -5, 0, 0.3, 7.5, 1e9]) {
      const at = wake(JSON.parse(office) as GameState);
      const r = dispatch(at, asks[name]![1](n));
      const what = `${name}: ${n}`;
      if (!r.ok) expect(JSON.stringify(at.s), what).toBe(office);
      expect(broken(at), what).toBeNull();
      expect(unpack(pack(at.s, 0)).state, what).toEqual(at.s);
      days(at, 2);
      expect(broken(at), what).toBeNull();
    }
  });
});
