import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, B, BUSINESSES, GOALS, PERKS, REGIONS, bizDef } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { layerMarks, payout } from '../../src/sim/business';
import { newGame } from '../../src/sim/create';
import { catchUp } from '../../src/sim/offline';
import { canAbdicate, crownsFor, earnedToAbdicate, unspent } from '../../src/sim/prestige';
import { priceOf, taken } from '../../src/sim/rivals';
import { GAME_ID, exportCode, importCode, migrate, pack, unpack } from '../../src/sim/save';
import { step } from '../../src/sim/step';
import { play } from '../../tools/sim/bot';

/** A reign worth giving up. */
const old = () => {
  const sim = newGame(1);
  Object.assign(sim.s.run, { gold: 1e30, earned: earnedToAbdicate() * 1.01, goals: GOALS.map((g) => g.id) });
  step(sim, B.TPS);
  return sim;
};

describe('abdication', () => {
  it('waits until there are enough Crowns in it', () => {
    const sim = newGame(1);
    expect(canAbdicate(sim)).toBe(false);
    expect(dispatch(sim, { do: 'abdicate' }).ok).toBe(false);
    expect(crownsFor(earnedToAbdicate() * 1.01)).toBeGreaterThanOrEqual(B.crownsToAbdicate);
  });

  it('starts again, keeping the Crowns and what they add', () => {
    const sim = old();
    sim.s.run.owned = { ale: 50, smithy: 10 };
    sim.s.run.regions = ['pondside'];
    const gain = crownsFor(sim.s.run.earned);
    expect(dispatch(sim, { do: 'abdicate' }).ok).toBe(true);
    expect(sim.s.run).toMatchObject({ n: 2, gold: expect.any(Number), owned: { ale: 1 }, regions: [] });
    expect(sim.s.run.earned).toBeLessThan(1000);
    expect(sim.s.meta.crowns).toBe(gain);
    expect(sim.s.meta.reigns).toHaveLength(1);
    const ale = bizDef('ale');
    const bonus = (1 + B.crownProfit * gain) * (1 + B.achievementProfit * sim.s.meta.achievements.length);
    expect(payout(sim, ale)).toBeCloseTo(ale.revenue * bonus);
  });

  it('sells perks that last, without lowering the bonus', () => {
    const sim = old();
    dispatch(sim, { do: 'abdicate' });
    sim.s.meta.crowns = 500;
    const before = sim.s.meta.crowns;
    expect(dispatch(sim, { do: 'perk', id: 'townstaff' }).ok).toBe(false);
    expect(dispatch(sim, { do: 'perk', id: 'innstaff' }).ok).toBe(true);
    expect(sim.s.run.managers).toContain('stage');
    expect(dispatch(sim, { do: 'perk', id: 'innstaff' }).ok).toBe(false);
    expect(dispatch(sim, { do: 'perk', id: 'purse' }).ok).toBe(true);
    expect(sim.s.meta.crowns).toBe(before);
    expect(unspent(sim)).toBe(before - 15);
    sim.s.run.earned = earnedToAbdicate() * 1.01;
    dispatch(sim, { do: 'abdicate' });
    expect(sim.s.run.managers).toEqual(expect.arrayContaining(['ale', 'stew', 'rooms', 'stage']));
    expect(sim.s.run.gold).toBeGreaterThanOrEqual(1000000);
  });

  it('gives a foothold that doesn’t raise the next price', () => {
    const sim = newGame(1);
    const price = priceOf(sim, 'saltlick');
    sim.s.meta.crowns = 100;
    expect(dispatch(sim, { do: 'perk', id: 'foothold' }).ok).toBe(true);
    expect(sim.s.run.regions).toEqual(['pondside', 'butterby']);
    expect(taken(sim)).toBe(0);
    expect(priceOf(sim, 'saltlick')).toBeCloseTo(price);
  });

  it('brings new classes, which don’t hold the guild back until they’re yours', () => {
    const sim = newGame(1);
    Object.assign(sim.s.run, { earned: 1e18, owned: { knight: 10, rogue: 10, cleric: 10, wizard: 10 } });
    step(sim, B.TPS);
    expect(layerMarks(sim, 'guild')).toBe(1);
    expect(sim.s.run.unlocked['biz.paladin']).toBeUndefined();
    sim.s.meta.crowns = 100;
    dispatch(sim, { do: 'perk', id: 'paladins' });
    expect(sim.s.run.unlocked['biz.paladin']).not.toBeUndefined();
    expect(layerMarks(sim, 'guild')).toBe(0);
  });

  it('has perks that only need perks which exist', () => {
    for (const p of PERKS) if (p.needs) expect(PERKS.map((x) => x.id)).toContain(p.needs);
    for (const b of BUSINESSES) if (b.perk) expect(PERKS.map((x) => x.id)).toContain(b.perk);
  });
});

describe('achievements', () => {
  it('are kept across reigns, each adding a little', () => {
    const sim = old();
    sim.s.run.managers = ['ale'];
    step(sim, B.TPS);
    expect(sim.s.meta.achievements).toContain('firststaff');
    dispatch(sim, { do: 'abdicate' });
    expect(sim.s.meta.achievements).toEqual(expect.arrayContaining(['firststaff', 'reign1']));
    expect(new Set(ACHIEVEMENTS.map((a) => a.id)).size).toBe(ACHIEVEMENTS.length);
  });

  it('include holding the whole map', () => {
    const sim = old();
    sim.s.run.regions = REGIONS.filter((r) => r.owner !== 'you').map((r) => r.id);
    step(sim, B.TPS);
    expect(sim.s.meta.crowned).not.toBeNull();
    expect(sim.s.meta.achievements).toContain('map');
  });
});

describe('time away', () => {
  it('is reported: gold, Renown and regions', () => {
    const sim = newGame(1);
    Object.assign(sim.s.run, { gold: 1e30, earned: B.warOpens, managers: ['ale'] });
    sim.s.run.owned = { ale: 10, wizard: 200 };
    step(sim, B.TPS);
    step(sim, B.TPS);
    dispatch(sim, { do: 'attack', region: 'pondside', might: 20000, tactic: 'charge' });
    const report = catchUp(sim, 600);
    expect(report.gold).toBeGreaterThan(0);
    expect(report.taken).toEqual(sim.s.run.regions);
    expect(report.renown).toBe(0);
  });
});

describe('saves', () => {
  it('go out and come back whole', () => {
    const sim = old();
    dispatch(sim, { do: 'abdicate' });
    expect(importCode(exportCode(sim.s, 1)).state).toEqual(sim.s);
    expect(unpack(pack(sim.s, 1)).state).toEqual(sim.s);
  });

  it('bring a version 5 game up to date', () => {
    const state = JSON.parse(JSON.stringify(newGame(1).s));
    state.meta = { stats: { taps: 5 } };
    const loaded = migrate({ game: GAME_ID, v: 5, savedAt: 0, state });
    expect(loaded.state.meta).toMatchObject({ stats: { taps: 5 }, crowns: 0, spent: 0, perks: [], achievements: [], reigns: [], crowned: null });
  });
});

describe('saves from before Crowns were revalued', () => {
  it('are paid the difference for past reigns, and keep their perks', () => {
    const state = JSON.parse(JSON.stringify(newGame(1).s));
    state.meta = {
      ...state.meta,
      crowns: 230,
      spent: 120,
      perks: ['fortune'],
      reigns: [
        { n: 1, ticks: 1, earned: 1e26, regions: 16, crowns: 88 },
        { n: 2, ticks: 1, earned: 1e27, regions: 17, crowns: 139 },
      ],
    };
    const { meta } = migrate({ game: GAME_ID, v: 7, savedAt: 0, state }).state;
    expect(meta.reigns.map((r) => r.crowns)).toEqual([140, 248]);
    // The 3 that no reign on record accounts for are kept too.
    expect(meta.crowns).toBe(140 + 248 + 3);
    expect(meta).toMatchObject({ spent: 120, perks: ['fortune'] });
  });
});

describe('pacing', () => {
  it('makes a first reign worth giving up at around two hours', () => {
    const report = play(1, 200);
    const at = report.samples.find((s) => crownsFor(s.earned) >= B.crownsToAbdicate)!.at / 60;
    expect(at).toBeGreaterThan(90);
    expect(at).toBeLessThan(150);
    // Nobody takes the whole map first time round.
    expect(report.sim.s.run.regions.length).toBeLessThan(20);
  }, 600000);
});
