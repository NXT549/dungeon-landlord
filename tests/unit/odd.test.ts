/** Every number anybody can send with an action, replaced by one that nobody should. */
import { describe, expect, it } from 'vitest';
import { B } from '../../src/data';
import { dispatch, wake, write, type Action, type GameState, type TripPlan } from '../../src/sim';
import { pack, unpack } from '../../src/sim/save';
import { broken, built, days, game, ok, stock } from './helpers';

/** An office with something to get wrong in every tray. */
const sim = game();
const [, yard, , cutter] = (['market', 'yard', 'counting', 'woodcutter', 'farm'] as const).map((what) => built(sim, what));
sim.s.rank = 2;
stock(sim, { bread: 60, timber: 60, ale: 20 });
sim.s.coin = 2000;
sim.s.contracts = [{ ...write(sim, true), good: 'timber', qty: 40 }];
const [letter] = sim.s.contracts;
ok(sim, { t: 'sign', id: letter!.id });
ok(sim, { t: 'borrow', lender: 'abbey', amount: 200 });
sim.s.visit = { town: 'ashby', until: sim.s.tick + 3 * B.HOURS, wares: { ale: 20, bread: 20 }, room: 50 };
const office = JSON.stringify(sim.s);
const [loan] = sim.s.loans;

const trip = (more: Partial<TripPlan>): Action => ({ t: 'send', yard: yard!.id, plan: { town: 'cragfast', load: { bread: 10 }, buy: {}, purse: 0, guards: false, repeat: true, ...more } });
const asks: Record<string, (n: number) => Action> = {
  'a hex to build on': (at) => ({ t: 'place', what: 'cottage', at }),
  'a deed': (at) => ({ t: 'deed', at }),
  'a wood to clear': (at) => ({ t: 'clear', at }),
  'something to improve': (id) => ({ t: 'improve', id }),
  'something to pull down': (id) => ({ t: 'demolish', id }),
  hands: (want) => ({ t: 'hands', id: cutter!.id, want }),
  'a recipe': (recipe) => ({ t: 'recipe', id: cutter!.id, recipe }),
  'a job for somebody': (job) => ({ t: 'assign', who: sim.s.settlers[0]!.id, job }),
  'goods to sell': (qty) => ({ t: 'sell', good: 'bread', qty }),
  'goods to buy': (qty) => ({ t: 'buy', good: 'grain', qty }),
  'goods to keep': (keep) => ({ t: 'order', good: 'bread', order: { keep, sell: true, buy: true } }),
  'a wage': (wage) => ({ t: 'policy', set: { wage } }),
  'a rent': (rent) => ({ t: 'policy', set: { rent } }),
  'a toll': (toll) => ({ t: 'policy', set: { toll } }),
  'a tariff': (tariff) => ({ t: 'policy', set: { tariff } }),
  'a stall': (n) => ({ t: 'stall', n, guild: 'smiths' }),
  'a load': (bread) => trip({ load: { bread } }),
  'a shopping list': (ale) => trip({ buy: { ale } }),
  'a purse': (purse) => trip({ purse }),
  'goods for visitors': (qty) => ({ t: 'sellVisit', good: 'bread', qty }),
  'goods from visitors': (qty) => ({ t: 'buyVisit', good: 'ale', qty }),
  'goods for a contract': (qty) => ({ t: 'deliver', id: letter!.id, qty }),
  'a loan': (amount) => ({ t: 'borrow', lender: 'bardolf', amount }),
  'a repayment': (amount) => ({ t: 'repay', id: loan!.id, amount }),
};

describe('an odd number', () => {
  it.each(Object.keys(asks))('of %s is turned down, or made sense of', (name) => {
    for (const n of [NaN, Infinity, -Infinity, -5, 0, 0.3, 7.5, 1e9]) {
      const at = wake(JSON.parse(office) as GameState);
      const r = dispatch(at, asks[name]!(n));
      const what = `${name}: ${n}`;
      if (!r.ok) expect(JSON.stringify(at.s), what).toBe(office);
      expect(broken(at), what).toBeNull();
      expect(unpack(pack(at.s, 0)).state, what).toEqual(at.s);
      days(at, 2);
      expect(broken(at), what).toBeNull();
    }
  });
});
