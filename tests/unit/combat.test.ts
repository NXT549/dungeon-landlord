import { describe, expect, it } from 'vitest';
import { B } from '../../src/data';
import { fightTick, hurtHero, startFight } from '../../src/sim/combat';
import { stat } from '../../src/sim/core';
import { makeGear } from '../../src/sim/gear';
import { step } from '../../src/sim/step';
import { hero, lodge, partyAt, quietGame } from './helpers';

describe('combat', () => {
  it('a hit that takes a hero below zero kills them, and the house keeps the purse and the gear', () => {
    const sim = quietGame();
    const h = hero(sim, 'wizard', 3);
    h.weapon = makeGear(sim, 'sword');
    const p = partyAt(sim, [h, hero(sim, 'knight', 3)]);
    const purse = h.purse;
    const room = sim.s.run.floors[0]!.rooms[p.cell]!;

    expect(hurtHero(sim, p, h, h.maxHp * 0.4, { by: 'trap', fix: 'spikes' }, 'hit')).toBe(false);
    expect(h.alive).toBe(true);
    expect(h.low).toBeCloseTo(0.6, 5);

    expect(hurtHero(sim, p, h, h.maxHp, { by: 'trap', fix: 'spikes' }, 'hit')).toBe(true);
    expect(h.alive).toBe(false);
    expect(p.lost).toBe(1);
    expect(room.pile).toBeCloseTo(purse, 5);
    expect(room.drops).toHaveLength(1);
    expect(room.drops[0]!.owners).toBe(1);
    expect(room.drops[0]!.cond).toBeLessThan(1);
    expect(stat(sim.s, 'kills')).toBe(1);
  });

  it('a fight always ends, with someone standing or running', () => {
    for (let seed = 1; seed <= 12; seed++) {
      const sim = quietGame(seed);
      const t = lodge(sim, 'goblin', 4);
      const p = partyAt(sim, [hero(sim, 'knight', 3), hero(sim, 'rogue', 3)], 0, t.cell);
      startFight(sim, p, t);
      let result = 'on';
      for (let i = 0; i < 10_000 && result === 'on'; i++) {
        sim.s.tick = Math.max(sim.s.tick + 1, p.wake);
        result = fightTick(sim, p);
      }
      expect(['won', 'dead', 'flee']).toContain(result);
      const someoneDown = t.ko > 0 || p.heroes.some((h) => !h.alive) || result === 'flee';
      expect(someoneDown).toBe(true);
    }
  });

  it('a tenant who is knocked out gets back up and heals', () => {
    const sim = quietGame();
    const t = lodge(sim, 'goblin', 2);
    t.hp = 0;
    t.ko = sim.s.tick + 5 * B.TPS;
    step(sim, 4 * B.TPS);
    expect(t.ko).toBeGreaterThan(0);
    step(sim, 2 * B.TPS);
    expect(t.ko).toBe(0);
    expect(t.hp).toBe(t.maxHp);
  });

  it('heroes and tenants grow stronger with level', () => {
    const sim = quietGame();
    const low = hero(sim, 'knight', 1);
    const high = hero(sim, 'knight', 10);
    expect(high.maxHp).toBeCloseTo(low.maxHp * B.powerGrowth ** 9, 5);
    expect(high.atk).toBeGreaterThan(low.atk);
    expect(high.purse).toBeGreaterThan(low.purse);
  });
});
