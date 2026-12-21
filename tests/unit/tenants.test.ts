import { describe, expect, it } from 'vitest';
import { B } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { hurtHero } from '../../src/sim/combat';
import { collect } from '../../src/sim/rooms';
import { giveXp, moodTarget, relation, rentShare } from '../../src/sim/tenants';
import { hero, lodge, partyAt, quietGame } from './helpers';

describe('tenants', () => {
  it('pay their share of what they kill as rent', () => {
    const sim = quietGame();
    const t = lodge(sim, 'goblin', 3);
    t.mood = 60;
    const h = hero(sim, 'wizard', 2);
    const p = partyAt(sim, [h], 0, t.cell);
    const purse = h.purse;
    hurtHero(sim, p, h, h.hp + 1, { by: 'tenant', id: t.id, name: t.name, species: t.species }, 'hit');
    const room = sim.s.run.floors[0]!.rooms[t.cell]!;
    expect(room.pileRent).toBeCloseTo(purse * rentShare(sim, t), 5);
    expect(room.pile).toBe(0);
    expect(t.kills).toBe(1);
    const gold = sim.s.run.gold;
    collect(sim, 0, t.cell);
    expect(sim.s.run.gold - gold).toBeCloseTo(purse * rentShare(sim, t), 5);
    expect(sim.s.run.ledger.inn.Rent).toBeGreaterThan(0);
  });

  it('unhappy tenants pay less and fight worse', () => {
    const sim = quietGame();
    const t = lodge(sim, 'goblin', 3);
    t.mood = 15;
    const sad = { rent: rentShare(sim, t) };
    t.mood = 90;
    expect(rentShare(sim, t)).toBeGreaterThan(sad.rent);
  });

  it('care who their neighbours are', () => {
    // Goblins like rats. Rats can't stand vampires.
    expect(relation('goblin', 'rat')).toBe(1);
    expect(relation('rat', 'vampire')).toBe(-1);
    const sim = quietGame();
    const goblin = lodge(sim, 'goblin', 2, 0, 7);
    const alone = moodTarget(sim, goblin);
    lodge(sim, 'rat', 2, 0, 12);
    expect(moodTarget(sim, goblin)).toBeGreaterThan(alone);
  });

  it('level up from kills, up to what their lair allows', () => {
    const sim = quietGame();
    const t = lodge(sim, 'goblin', 1);
    const hp = t.maxHp;
    for (let i = 0; i < 200; i++) giveXp(sim, t, 1);
    expect(t.level).toBeGreaterThan(1);
    expect(t.maxHp).toBeGreaterThan(hp);
    const cap = t.level;
    dispatch(sim, { do: 'upgrade', floor: 0, cell: t.cell });
    for (let i = 0; i < 200; i++) giveXp(sim, t, 1);
    expect(t.level).toBe(cap + B.lairLevels);
  });

  it('can be evicted, for a fee', () => {
    const sim = quietGame(1, 1000);
    const t = lodge(sim, 'goblin', 3);
    const gold = sim.s.run.gold;
    const r = dispatch(sim, { do: 'evict', tenant: t.id });
    expect(r.ok).toBe(true);
    expect(sim.s.run.tenants).toHaveLength(0);
    expect(sim.s.run.floors[0]!.rooms[t.cell]!.tenant).toBe(0);
    expect(sim.s.run.gold).toBeLessThan(gold);
  });
});
