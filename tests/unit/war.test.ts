import { describe, expect, it } from 'vitest';
import { B, GOALS, MARSHAL, TACTICS } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { freeMight, might } from '../../src/sim/business';
import { newGame } from '../../src/sim/create';
import { catchUp } from '../../src/sim/offline';
import { GAME_ID, migrate } from '../../src/sim/save';
import { step } from '../../src/sim/step';
import { battleSeconds, counterTo, edge, likelyStance, marchCost, odds, strengthOf } from '../../src/sim/war';
import { play } from '../../tools/sim/bot';

/** At war, rich, with a guild big enough to flatten anything next door. */
const warlord = (wizards = 200) => {
  const sim = newGame(1);
  Object.assign(sim.s.run, { gold: 1e30, earned: B.warOpens, goals: GOALS.map((g) => g.id) });
  sim.s.run.owned.wizard = wizards;
  step(sim, B.TPS);
  step(sim, B.TPS);
  return sim;
};
const march = (sim: ReturnType<typeof warlord>, region: string) =>
  dispatch(sim, { do: 'attack', region, might: freeMight(sim), tactic: counterTo(likelyStance(sim, region)) });
const finish = (sim: ReturnType<typeof warlord>) => step(sim, Math.ceil(battleSeconds(sim) * B.TPS) + B.TPS);

describe('tactics', () => {
  it('each beat exactly one other', () => {
    for (const a of TACTICS) {
      expect(edge(a.id, a.beats)).toBeGreaterThan(1);
      expect(edge(a.beats, a.id)).toBeLessThan(1);
      expect(edge(a.id, a.id)).toBe(1);
      expect(counterTo(a.beats)).toBe(a.id);
    }
  });

  it('make the odds better when they counter what the scouts saw', () => {
    const sim = warlord();
    const men = strengthOf(sim, 'pondside');
    const likely = likelyStance(sim, 'pondside');
    const good = odds(sim, 'pondside', men, counterTo(likely));
    const bad = odds(sim, 'pondside', men, TACTICS.find((t) => t.id === likely)!.beats);
    expect(good).toBeGreaterThan(0.6);
    expect(bad).toBeLessThan(0.4);
  });
});

describe('attacks', () => {
  it('tie up Might, cost supplies, and take the region when won', () => {
    const sim = warlord();
    const all = might(sim);
    const gold = 2 * marchCost(sim, 'pondside');
    sim.s.run.gold = gold;
    expect(march(sim, 'pondside').ok).toBe(true);
    expect(sim.s.run.gold).toBeCloseTo(gold / 2, -2);
    expect(freeMight(sim)).toBe(0);
    expect(march(sim, 'butterby').ok).toBe(false);
    finish(sim);
    expect(sim.s.run.war).toBeNull();
    // Overwhelming odds: this can't be lost.
    expect(sim.s.run.regions).toContain('pondside');
    expect(sim.s.run.notoriety).toBeGreaterThan(0.9);
    // A fifth came back hurt, and heal in time.
    expect(freeMight(sim)).toBeLessThan(all);
    step(sim, 200 * B.TPS);
    expect(sim.s.run.wounded).toBe(0);
  });

  it('can lose, and nothing changes hands', () => {
    const sim = warlord(1);
    sim.s.run.regions = ['pondside', 'butterby', 'henfield', 'saltlick', 'oddwick', 'tollbridge', 'ladleford', 'banner', 'frostgate', 'highkeep'];
    expect(march(sim, 'valour').ok).toBe(true);
    finish(sim);
    expect(sim.s.run.regions).not.toContain('valour');
    expect(sim.s.run.wounded).toBeGreaterThan(0);
  });

  it('reach rivals who won’t talk', () => {
    const sim = warlord();
    sim.s.run.regions = ['henfield'];
    expect(dispatch(sim, { do: 'pricewar', region: 'murmur' }).ok).toBe(false);
    expect(march(sim, 'murmur').ok).toBe(true);
  });
});

describe('raids', () => {
  const raided = () => {
    const sim = warlord();
    sim.s.run.regions = ['pondside'];
    Object.assign(sim.s.run, { notoriety: 3, raidIn: 1 });
    step(sim, 1);
    return sim;
  };

  it('give warning, and lose you nothing you can defend', () => {
    const sim = raided();
    expect(sim.s.run.raid).toMatchObject({ region: 'pondside', stance: null });
    expect(dispatch(sim, { do: 'defend', tactic: 'siege' }).ok).toBe(true);
    step(sim, B.raidWarning * B.TPS);
    expect(sim.s.run.raid).toBeNull();
    expect(sim.s.run.regions).toEqual(['pondside']);
  });

  it('take a region nobody is left to hold, never home', () => {
    const sim = raided();
    sim.s.run.owned.wizard = 0;
    step(sim, B.raidWarning * B.TPS);
    expect(sim.s.run.regions).toEqual([]);
    Object.assign(sim.s.run, { notoriety: 3, raidIn: 1 });
    step(sim, 1);
    expect(sim.s.run.raid).toBeNull();
  });

  it('never happen while you’re away', () => {
    const sim = raided();
    sim.s.run.owned.wizard = 0;
    catchUp(sim, 3600);
    expect(sim.s.run.raid).toBeNull();
    expect(sim.s.run.regions).toEqual(['pondside']);
  });

  it('are met by the marshal without being asked', () => {
    const sim = warlord();
    expect(dispatch(sim, { do: 'marshal' }).ok).toBe(true);
    expect(MARSHAL.cost).toBeGreaterThan(0);
    Object.assign(sim.s.run, { regions: ['pondside'], notoriety: 3, raidIn: 1 });
    step(sim, 1);
    expect(sim.s.run.raid!.stance).toBe(counterTo(likelyStance(sim, 'pondside')));
  });
});

describe('saves', () => {
  it('bring a version 4 game up to date', () => {
    const state = JSON.parse(JSON.stringify(newGame(1).s));
    for (const key of ['war', 'raid', 'raidIn', 'notoriety', 'wounded', 'marshal']) delete state.run[key];
    const loaded = migrate({ game: GAME_ID, v: 4, savedAt: 0, state });
    expect(loaded.state.run).toMatchObject({ war: null, raid: null, raidIn: 0, notoriety: 0, wounded: 0, marshal: false });
  });
});

describe('pacing', () => {
  it('brings war after about an hour and a half, and leaves the Union standing', () => {
    const report = play(1, 180);
    const war = report.events.find((e) => e.what === 'War opens')!;
    expect(war.at / 60).toBeGreaterThan(75);
    expect(war.at / 60).toBeLessThan(110);
    expect(report.sim.s.run.stats.victories ?? 0).toBeGreaterThanOrEqual(5);
    expect(report.sim.s.run.regions.length).toBeLessThan(23);
  }, 600000);
});
