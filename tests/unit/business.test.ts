import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, B, REGIONS } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { affordable, costOf, cycleTicks, layerMarks, milestoneAt, milestonesPassed, nextMilestone, payout } from '../../src/sim/business';
import { SAVE_VERSION, newGame } from '../../src/sim/create';
import { bizDef } from '../../src/data';
import { refreshMods } from '../../src/sim/mods';
import { catchUp, offlineCap } from '../../src/sim/offline';
import { CODE_PREFIX, GAME_ID, exportCode, importCode, migrate, pack, unpack } from '../../src/sim/save';
import { step } from '../../src/sim/step';
import { thrifty } from '../../src/sim/steward';
import { play } from '../../tools/sim/bot';

const rich = () => {
  const sim = newGame(1);
  sim.s.run.gold = 1e9;
  sim.s.run.earned = 1e9;
  step(sim, B.TPS);
  return sim;
};

describe('buying', () => {
  it('prices a bulk buy as the sum of buying one at a time', () => {
    const sim = newGame(1);
    const bulk = costOf(sim, 'ale', 5);
    let total = 0;
    for (let i = 0; i < 5; i++) {
      total += costOf(sim, 'ale', 1);
      sim.s.run.owned.ale!++;
    }
    expect(bulk).toBeCloseTo(total, 6);
  });

  it('buys exactly as many as can be paid for with Max', () => {
    const sim = newGame(1);
    sim.s.run.gold = 1000;
    const n = affordable(sim, 'ale');
    expect(costOf(sim, 'ale', n)).toBeLessThanOrEqual(1000);
    expect(costOf(sim, 'ale', n + 1)).toBeGreaterThan(1000);
    expect(dispatch(sim, { do: 'buy', biz: 'ale', mode: 'max' }).ok).toBe(true);
    expect(sim.s.run.owned.ale).toBe(1 + n);
    expect(sim.s.run.gold).toBeGreaterThanOrEqual(0);
  });

  it('refuses politely without the money, and before the business opens', () => {
    const sim = newGame(1);
    expect(dispatch(sim, { do: 'buy', biz: 'ale', mode: 1 }).ok).toBe(false);
    expect(dispatch(sim, { do: 'buy', biz: 'stew', mode: 1 }).ok).toBe(false);
    expect(dispatch(sim, { do: 'hire', biz: 'ale' }).ok).toBe(false);
  });
});

describe('milestones', () => {
  it('come at 10, 25, 50, 100 and every 50 after', () => {
    expect([0, 1, 2, 3, 4, 5].map(milestoneAt)).toEqual([10, 25, 50, 100, 150, 200]);
    expect([9, 10, 24, 25, 100, 149, 150].map(milestonesPassed)).toEqual([0, 1, 1, 2, 4, 4, 5]);
    expect(nextMilestone(100)).toBe(150);
  });

  it('take turns doubling speed and pay', () => {
    const sim = newGame(1);
    const ale = bizDef('ale');
    sim.s.run.owned.ale = 10;
    expect(cycleTicks(sim, ale)).toBe((ale.seconds * B.TPS) / 2);
    expect(payout(sim, ale)).toBe(10);
    sim.s.run.owned.ale = 25;
    expect(payout(sim, ale)).toBe(50);
  });

  it('pay the whole inn when every business reaches one', () => {
    const sim = newGame(1);
    const ale = bizDef('ale');
    for (const id of ['stew', 'rooms', 'stage']) sim.s.run.owned[id] = 10;
    sim.s.run.owned.ale = 9;
    const before = payout(sim, ale);
    sim.s.run.owned.ale = 10;
    expect(payout(sim, ale)).toBeCloseTo((before / 9) * 10 * B.layerProfit);
  });
});

describe('the town', () => {
  it('helps the inn, one business at a time and all together', () => {
    const sim = newGame(1);
    sim.s.run.owned = { ale: 1, stew: 1 };
    const stew = bizDef('stew');
    const before = payout(sim, stew);
    sim.s.run.owned.market = 5;
    expect(payout(sim, stew)).toBeCloseTo(before * (1 + bizDef('market').boost!.per * 5));
    const boosted = payout(sim, stew);
    sim.s.run.owned.bank = 3;
    expect(payout(sim, stew)).toBeCloseTo(boosted * (1 + bizDef('bank').boost!.per * 3));
    expect(payout(sim, bizDef('market'))).toBe(5 * bizDef('market').revenue);
  });

  it('counts its milestones apart from the inn', () => {
    const sim = newGame(1);
    sim.s.run.owned = { market: 10, smithy: 10, apothecary: 10, bank: 10 };
    expect(layerMarks(sim, 'town')).toBe(1);
    expect(layerMarks(sim, 'inn')).toBe(0);
  });
});

describe('stewards', () => {
  const staffed = () => {
    const sim = rich();
    sim.s.run.owned = { ale: 1, stew: 1, rooms: 1, stage: 1 };
    sim.s.run.managers = ['ale', 'stew', 'rooms', 'stage'];
    return sim;
  };

  it('wait for every manager', () => {
    const sim = rich();
    expect(dispatch(sim, { do: 'steward', layer: 'inn' }).ok).toBe(false);
  });

  it('buy levels, but only cheap ones, and stop when told', () => {
    const sim = staffed();
    expect(dispatch(sim, { do: 'steward', layer: 'inn' }).ok).toBe(true);
    sim.s.run.gold = 10_000;
    step(sim, B.TPS);
    expect(sim.s.run.owned.ale!).toBeGreaterThan(1);
    // The stage costs far more than a steward's share of that.
    expect(sim.s.run.owned.stage).toBe(1);
    dispatch(sim, { do: 'steward', layer: 'inn' });
    const ale = sim.s.run.owned.ale!;
    sim.s.run.gold = 1e9;
    step(sim, B.TPS);
    expect(sim.s.run.owned.ale).toBe(ale);
  });

  /** Holding enough regions that the stewards turn thrifty. */
  const lord = () => {
    const sim = staffed();
    sim.s.run.regions = REGIONS.filter((r) => r.owner !== 'you').slice(0, B.stewardThriftAfter).map((r) => r.id);
    refreshMods(sim);
    return sim;
  };

  it('leave you most of what comes in once you hold a dozen regions, so savings grow', () => {
    const sim = lord();
    expect(thrifty(sim)).toBe(true);
    expect(thrifty(staffed())).toBe(false);
    sim.s.run.owned = { ale: 60, stew: 60, rooms: 60, stage: 60 };
    dispatch(sim, { do: 'steward', layer: 'inn' });
    step(sim, B.TPS);
    // Plenty saved, so everything counts as cheap: only the purse holds them back.
    sim.s.run.gold = 1e12;
    sim.s.run.purse = 0;
    const { earned, owned } = sim.s.run;
    const levels = (o: Record<string, number>): number => Object.values(o).reduce((a, b) => a + b, 0);
    const before = levels(owned);
    for (let i = 0; i < 600; i++) step(sim, B.TPS);
    const income = sim.s.run.earned - earned;
    const saved = sim.s.run.gold - 1e12;
    expect(levels(sim.s.run.owned)).toBeGreaterThan(before);
    expect(saved).toBeLessThan(income);
    expect(saved).toBeGreaterThanOrEqual(income * (1 - B.stewardThrift) * 0.999);
  });

  it('do not blow a night’s takings, or what built up while paused', () => {
    const sim = lord();
    sim.s.run.owned = { ale: 60, stew: 60, rooms: 60, stage: 60 };
    dispatch(sim, { do: 'steward', layer: 'inn' });
    catchUp(sim, 8 * 3600);
    const { gold } = sim.s.run;
    step(sim, B.TPS);
    expect(sim.s.run.gold).toBeGreaterThan(gold * (1 - B.stewardShare) * 0.999);
  });

  it('do not shop while you are away, or open anything new', () => {
    const sim = staffed();
    dispatch(sim, { do: 'steward', layer: 'inn' });
    sim.s.run.owned.stage = 0;
    sim.s.run.gold = 1e9;
    const ale = sim.s.run.owned.ale!;
    catchUp(sim, 3600);
    expect(sim.s.run.owned.ale).toBe(ale);
    step(sim, B.TPS);
    expect(sim.s.run.owned.stage).toBe(0);
  });
});

describe('time', () => {
  it('stops an unstaffed bar after one cycle', () => {
    const sim = newGame(1);
    step(sim, 100);
    expect(sim.s.run.earned).toBe(0);
    dispatch(sim, { do: 'tap', biz: 'ale' });
    step(sim, 100);
    expect(sim.s.run.earned).toBe(1);
  });

  it('pays the same in one big step as in many small ones', () => {
    const a = rich();
    const b = rich();
    for (const sim of [a, b]) {
      sim.s.run.owned = { ale: 13, stew: 4, rooms: 2, stage: 1 };
      sim.s.run.managers = ['ale', 'stew', 'rooms', 'stage'];
      sim.s.run.earned = 0;
      sim.s.run.timers = {};
      // So none turns up partway and changes the pay.
      sim.s.meta.achievements = ACHIEVEMENTS.map((x) => x.id);
    }
    step(a, 36_000);
    for (let i = 0; i < 36_000; i++) step(b, 1);
    expect(a.s.run.earned).toBeCloseTo(b.s.run.earned, -1);
    expect(a.s.run.earned).toBeGreaterThan(0);
  });

  it('keeps staffed businesses earning while away, up to the cap', () => {
    const sim = rich();
    sim.s.run.managers = ['ale'];
    const report = catchUp(sim, 100 * 3600);
    expect(report.counted).toBe(offlineCap(sim));
    // One tap, one gold a second, at the offline rate.
    expect(report.gold).toBeCloseTo(report.counted * B.offlineRate, 0);
  });
});

describe('saves', () => {
  it('round-trips through storage and an export code', () => {
    const sim = rich();
    dispatch(sim, { do: 'buy', biz: 'ale', mode: 10 });
    dispatch(sim, { do: 'hire', biz: 'ale' });
    expect(unpack(pack(sim.s, 123)).state).toEqual(sim.s);
    const code = exportCode(sim.s, 123);
    expect(code.startsWith(CODE_PREFIX)).toBe(true);
    expect(importCode(code).state).toEqual(sim.s);
  });

  it('brings a save from before the Town up to date', () => {
    const sim = rich();
    const old = JSON.parse(JSON.stringify(sim.s)) as { v: number; run: Record<string, unknown> };
    old.v = 1;
    delete old.run.stewards;
    const loaded = migrate({ game: GAME_ID, v: 1, savedAt: 5, state: old });
    expect(loaded.from).toBe(1);
    expect(loaded.state.run.stewards).toEqual({});
    expect(loaded.state.run.owned).toEqual(sim.s.run.owned);
  });

  it('brings a save from before stewards had a purse up to date', () => {
    const old = JSON.parse(JSON.stringify(newGame(4).s));
    delete old.run.purse;
    old.run.stewards = { inn: true };
    const loaded = migrate({ game: GAME_ID, v: 6, savedAt: 0, state: old });
    expect(loaded.state.v).toBe(SAVE_VERSION);
    expect(loaded.state.run).toMatchObject({ purse: 0, stewards: { inn: true } });
  });

  it('turns away codes from the first game with a reason', () => {
    expect(() => importCode('DL1:abc')).toThrow(/first Dungeon Landlord/);
  });
});

describe('pacing', () => {
  it('starts slow, then picks up', () => {
    const report = play(1, 30);
    const at = (what: string): number => report.events.find((e) => e.what === what)!.at / 60;
    expect(at('Hired Brenda')).toBeGreaterThan(0.75);
    expect(at('Hired Brenda')).toBeLessThan(3);
    expect(at('Inn runs itself')).toBeGreaterThan(8);
    expect(at('Inn runs itself')).toBeLessThan(20);
    expect(at('Earned 1000000')).toBeGreaterThan(6);
    expect(at('First Market Stalls')).toBeGreaterThan(10);
    expect(at('First Market Stalls')).toBeLessThan(15);
    expect(at('First Bank')).toBeGreaterThan(20);
    expect(at('First Bank')).toBeLessThan(35);
    expect(report.longestGap).toBeLessThan(100);
  });
});
