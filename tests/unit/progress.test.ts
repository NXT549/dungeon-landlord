import { describe, expect, it } from 'vitest';
import { B, PERKS } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { newGame } from '../../src/sim/create';
import { catchUp, offlineCap } from '../../src/sim/offline';
import { perkCost } from '../../src/sim/prestige';
import { checkProgress } from '../../src/sim/progress';
import { step } from '../../src/sim/step';
import { play, quietGame } from './helpers';

describe('unlocks and goals', () => {
  it('opens tabs as the business grows', () => {
    const sim = newGame(3);
    const has = (key: string): boolean => sim.s.run.unlocked[key] !== undefined;
    expect(has('tab.build')).toBe(true);
    expect(has('tab.tenants')).toBe(false);
    sim.s.run.stats.raids = 3;
    checkProgress(sim);
    expect(has('tab.tenants')).toBe(true);
    expect(has('fixture.lair')).toBe(true);
  });

  it('pays for finished goals', () => {
    const sim = newGame(3);
    const gold = sim.s.run.gold;
    expect(dispatch(sim, { do: 'build', floor: 0, cell: 1, fix: 'spikes' }).ok).toBe(true);
    step(sim, B.TPS);
    expect(sim.s.run.goals).toContain('trap');
    expect(sim.s.run.gold).toBeGreaterThan(gold - 25);
  });
});

describe('prestige', () => {
  it('eviction pays Deeds, which buy perks that carry into the next run', () => {
    const sim = quietGame(5, 5e5);
    sim.s.run.stats.goldEarned = 5e5;
    sim.s.run.peakFame = 600;
    dispatch(sim, { do: 'cheat', what: 'evict' });
    const r = dispatch(sim, { do: 'evicted' });
    expect(r.ok).toBe(true);
    const meta = sim.s.meta;
    expect(meta.between).toBe(true);
    expect(meta.deeds).toBeGreaterThan(0);
    expect(meta.runs).toHaveLength(1);

    meta.deeds += 50;
    const cost = perkCost(sim, 'timeshare');
    const deeds = meta.deeds;
    expect(dispatch(sim, { do: 'perk', id: 'timeshare' }).ok).toBe(true);
    expect(meta.deeds).toBeCloseTo(deeds - cost, 5);
    expect(dispatch(sim, { do: 'charter', id: 'standard', name: 'Test Towers' }).ok).toBe(true);

    expect(meta.between).toBe(false);
    expect(sim.s.run.n).toBe(2);
    expect(sim.s.run.name).toBe('Test Towers');
    expect(sim.s.run.floors).toHaveLength(1);
    expect(meta.perks.timeshare).toBe(1);
    checkProgress(sim);
    expect(sim.s.run.unlocked['speed.4']).toBeDefined();
  });

  it('selling up needs a few floors first', () => {
    const sim = quietGame();
    expect(dispatch(sim, { do: 'sellUp' }).ok).toBe(false);
  });

  it('has at least 12 perks, each with a price', () => {
    expect(PERKS.length).toBeGreaterThanOrEqual(12);
    const sim = quietGame();
    for (const p of PERKS) expect(perkCost(sim, p.id)).toBeGreaterThan(0);
  });
});

describe('offline progress', () => {
  it('works out twelve hours away in a couple of seconds, at the offline rate, up to the cap', () => {
    const sim = newGame(11);
    play(sim, 20);
    const gold = sim.s.run.gold;
    const t0 = performance.now();
    const report = catchUp(sim, 12 * 3600);
    const took = performance.now() - t0;
    expect(report.counted).toBe(Math.min(12 * 3600, offlineCap(sim)));
    expect(report.raids).toBeGreaterThan(0);
    expect(report.gold).toBeGreaterThan(0);
    expect(sim.s.run.gold).toBeGreaterThan(gold);
    expect(report.rate).toBeLessThanOrEqual(1);
    // The target is two seconds on a quiet machine; tests run side by side, so allow slack.
    expect(took).toBeLessThan(8000);
  });

  it('never evicts you in your sleep', () => {
    const sim = newGame(11);
    play(sim, 5);
    sim.s.run.legend.level = 200;
    catchUp(sim, 4 * 3600);
    expect(sim.s.run.legend.atDoor).toBe(false);
    expect(sim.s.meta.between).toBe(false);
  });
});
