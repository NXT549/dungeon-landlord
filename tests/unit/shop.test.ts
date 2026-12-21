import { describe, expect, it } from 'vitest';
import { dispatch } from '../../src/sim/actions';
import { hurtHero } from '../../src/sim/combat';
import { stat } from '../../src/sim/core';
import { collect } from '../../src/sim/rooms';
import { visitShop } from '../../src/sim/shop';
import type { Sim } from '../../src/sim/types';
import { hero, partyAt, quietGame } from './helpers';

/** Sends heroes to the counter one at a time until somebody buys. */
function sellOne(sim: Sim, cls = 'barbarian'): ReturnType<typeof hero> {
  for (let i = 0; i < 60; i++) {
    const h = hero(sim, cls, 4);
    h.purse = 1000;
    const p = partyAt(sim, [h]);
    visitShop(sim, p, 3);
    sim.s.run.parties = [];
    if (h.weapon) return h;
  }
  throw new Error('nobody bought anything');
}

describe('the shop, and the house always winning', () => {
  it('sells stock, then sells it again after its owner dies', () => {
    const sim = quietGame();
    const run = sim.s.run;
    dispatch(sim, { do: 'markup', kind: 'weapon', value: 0.6 });
    dispatch(sim, { do: 'markup', kind: 'used', value: 0.6 });
    dispatch(sim, { do: 'restock', item: 'sword', n: 1 });
    expect(run.shop.stock.sword).toBe(1);

    const buyer = sellOne(sim);
    expect(buyer.weapon?.item).toBe('sword');
    expect(run.shop.stock.sword).toBe(0);
    expect(stat(sim.s, 'sold')).toBeGreaterThanOrEqual(1);
    const sword = buyer.weapon!;

    // The buyer meets a trap.
    const p = partyAt(sim, [buyer], 0, 1);
    hurtHero(sim, p, buyer, buyer.hp + 1, { by: 'trap', fix: 'spikes' }, 'hit');
    run.parties = [];
    expect(run.floors[0]!.rooms[1]!.drops.map((g) => g.id)).toContain(sword.id);

    collect(sim, 0, 1);
    expect(run.shop.rack.map((g) => g.id)).toContain(sword.id);
    expect(sword.owners).toBe(1);
    expect(sword.tales.length).toBe(1);

    const before = run.ledger.inn['Second-hand'] ?? 0;
    const second = sellOne(sim);
    expect(second.weapon?.id).toBe(sword.id);
    expect(stat(sim.s, 'resold')).toBe(1);
    expect(run.ledger.inn['Second-hand'] ?? 0).toBeGreaterThan(before);
  });

  it('gear with three dead owners earns a nickname and a higher price', () => {
    const sim = quietGame();
    const run = sim.s.run;
    dispatch(sim, { do: 'restock', item: 'sword', n: 1 });
    dispatch(sim, { do: 'markup', kind: 'weapon', value: 0.6 });
    dispatch(sim, { do: 'markup', kind: 'used', value: 0.6 });
    const first = sellOne(sim);
    const sword = first.weapon!;
    let owner = first;
    for (let i = 0; i < 3; i++) {
      const p = partyAt(sim, [owner], 0, 1);
      hurtHero(sim, p, owner, owner.hp + 1, { by: 'trap', fix: 'spikes' }, 'hit');
      run.parties = [];
      collect(sim, 0, 1);
      if (i < 2) owner = sellOne(sim);
    }
    expect(sword.owners).toBe(3);
    expect(sword.nick).not.toBe('');
    expect(stat(sim.s, 'infamous')).toBe(1);
  });

  it('restocking costs the wholesale price', () => {
    const sim = quietGame(1, 1000);
    const gold = sim.s.run.gold;
    dispatch(sim, { do: 'restock', item: 'potion', n: 2 });
    expect(sim.s.run.gold).toBeLessThan(gold);
    expect(sim.s.run.ledger.out.Stock).toBeCloseTo(gold - sim.s.run.gold, 5);
  });
});
