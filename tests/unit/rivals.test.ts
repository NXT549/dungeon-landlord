import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, B, GOALS, REGIONS, bizDef } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { payout } from '../../src/sim/business';
import { newGame } from '../../src/sim/create';
import { refreshMods } from '../../src/sim/mods';
import { catchUp } from '../../src/sim/offline';
import { feeOf, priceOf, regionsOf } from '../../src/sim/rivals';
import { GAME_ID, migrate } from '../../src/sim/save';
import { step } from '../../src/sim/step';
import { play } from '../../tools/sim/bot';

/** Rich enough for the rivals to have noticed. */
const tycoon = () => {
  const sim = newGame(1);
  // Every goal already met, so no rewards turn up in the middle of a sum.
  Object.assign(sim.s.run, { gold: 1e30, earned: B.rivalsOpen, goals: GOALS.map((g) => g.id) });
  step(sim, B.TPS);
  // And every achievement, so none turns up in the middle of a sum either.
  sim.s.meta.achievements = ACHIEVEMENTS.map((a) => a.id);
  refreshMods(sim);
  return sim;
};

describe('the map', () => {
  it('has borders that work both ways', () => {
    for (const r of REGIONS) for (const n of r.next) expect(REGIONS.find((x) => x.id === n)!.next, `${r.id} and ${n}`).toContain(r.id);
  });

  it('can all be reached from home', () => {
    const seen = new Set(['home']);
    for (let grew = true; grew; ) {
      grew = false;
      for (const r of REGIONS) if (!seen.has(r.id) && r.next.some((n) => seen.has(n))) grew = !!seen.add(r.id);
    }
    expect(seen.size).toBe(REGIONS.length);
  });
});

describe('buyouts', () => {
  it('wait until you’re worth noticing', () => {
    const sim = newGame(1);
    sim.s.run.gold = 1e30;
    expect(dispatch(sim, { do: 'buyout', region: 'pondside' }).ok).toBe(false);
  });

  it('only take regions on your border', () => {
    const sim = tycoon();
    expect(dispatch(sim, { do: 'buyout', region: 'gloomwood' }).ok).toBe(false);
    expect(dispatch(sim, { do: 'buyout', region: 'pondside' }).ok).toBe(true);
    expect(sim.s.run.regions).toEqual(['pondside']);
    expect(dispatch(sim, { do: 'buyout', region: 'pondside' }).ok).toBe(false);
  });

  it('raise what you earn, and the next price', () => {
    const sim = tycoon();
    const ale = bizDef('ale');
    const pay = payout(sim, ale);
    const price = priceOf(sim, 'butterby');
    dispatch(sim, { do: 'buyout', region: 'butterby' });
    // Butterby is farmland: everything earns more, and the inn double on top.
    expect(payout(sim, ale)).toBeCloseTo(pay * B.regionProfit * 2);
    expect(priceOf(sim, 'pondside')).toBeCloseTo(price * B.buyoutGrowth);
  });

  it('need a price war won first, with the stubborn ones', () => {
    const sim = tycoon();
    expect(dispatch(sim, { do: 'buyout', region: 'oddwick' }).ok).toBe(false);
    // Twice the fee in the purse, so the sum isn't lost in a huge number's rounding.
    const fee = feeOf(sim, 'oddwick');
    sim.s.run.gold = fee * 2;
    expect(dispatch(sim, { do: 'pricewar', region: 'oddwick' }).ok).toBe(true);
    expect(sim.s.run.gold).toBeCloseTo(fee, -2);
    sim.s.run.gold = 1e30;
    expect(dispatch(sim, { do: 'pricewar', region: 'tollbridge' }).ok).toBe(false);
    expect(dispatch(sim, { do: 'buyout', region: 'oddwick' }).ok).toBe(false);
    catchUp(sim, 45);
    expect(sim.s.run.priceWar).toBeNull();
    expect(dispatch(sim, { do: 'buyout', region: 'oddwick' }).ok).toBe(true);
    expect(sim.s.run.willing).toEqual([]);
  });

  it('are refused until some rivals are impressed', () => {
    const sim = tycoon();
    sim.s.run.regions = ['henfield'];
    expect(dispatch(sim, { do: 'pricewar', region: 'murmur' }).ok).toBe(false);
    sim.s.run.renown = 250;
    expect(dispatch(sim, { do: 'pricewar', region: 'murmur' }).ok).toBe(true);
  });

  it('pay a bonus for taking everything a rival has', () => {
    const sim = tycoon();
    const goose = regionsOf('goose').map((r) => r.id);
    for (const id of goose.slice(0, -1)) expect(dispatch(sim, { do: 'buyout', region: id }).ok, id).toBe(true);
    expect((sim.mods.src.profit ?? []).map((l) => l.label)).not.toContain('Gilded Goose Company is yours');
    dispatch(sim, { do: 'buyout', region: goose.at(-1)! });
    expect((sim.mods.src.profit ?? []).map((l) => l.label)).toContain('Gilded Goose Company is yours');
  });
});

describe('saves', () => {
  it('bring a version 3 game up to date', () => {
    const state = JSON.parse(JSON.stringify(newGame(1).s));
    for (const key of ['regions', 'willing', 'priceWar']) delete state.run[key];
    const loaded = migrate({ game: GAME_ID, v: 3, savedAt: 0, state });
    expect(loaded.state.run).toMatchObject({ regions: [], willing: [], priceWar: null });
  });
});

describe('pacing', () => {
  it('opens buyouts about an hour in and leaves plenty for later', () => {
    const report = play(1, 150);
    const first = report.events.find((e) => e.what.startsWith('Bought '))!;
    expect(first.at / 60).toBeGreaterThan(50);
    expect(first.at / 60).toBeLessThan(75);
    const held = report.sim.s.run.regions.length;
    expect(held).toBeGreaterThanOrEqual(10);
    expect(held).toBeLessThan(23);
  }, 600000);
});
