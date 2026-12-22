import { describe, expect, it } from 'vitest';
import { B, CLERK, bizDef } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { freeMight, might, payout } from '../../src/sim/business';
import { newGame } from '../../src/sim/create';
import { catchUp } from '../../src/sim/offline';
import { questSlots } from '../../src/sim/quests';
import { GAME_ID, migrate } from '../../src/sim/save';
import { step } from '../../src/sim/step';
import { play } from '../../tools/sim/bot';

/** A game far enough along to have a few floors, a little Might and the money to open them. */
const delver = () => {
  const sim = newGame(1);
  Object.assign(sim.s.run, { gold: 1e14, earned: 1e14 });
  sim.s.run.owned = { ale: 1, smithy: 1, knight: 25, cellar: 1, flats: 1 };
  step(sim, B.TPS);
  return sim;
};
const seconds = (id: string): number => bizDef(id).seconds * B.TPS;

describe('quests', () => {
  it('are the only way a floor earns', () => {
    const sim = delver();
    sim.s.run.owned = { cellar: 1 };
    const before = sim.s.run.earned;
    step(sim, 1000);
    expect(sim.s.run.earned).toBe(before);
    expect(dispatch(sim, { do: 'tap', biz: 'cellar' }).ok).toBe(false);
    expect(dispatch(sim, { do: 'quest', floor: 'cellar', kind: 'public', bounty: 'stingy' }).ok).toBe(true);
    step(sim, seconds('cellar'));
    expect(sim.s.run.earned - before).toBeCloseTo(bizDef('cellar').revenue);
    // Nobody reposted it.
    expect(sim.s.run.quests).toEqual({});
  });

  it('are limited by the noticeboard, which grows with Renown', () => {
    const sim = delver();
    expect(questSlots(sim)).toBe(1);
    expect(dispatch(sim, { do: 'quest', floor: 'cellar', kind: 'public', bounty: 'fair' }).ok).toBe(true);
    expect(dispatch(sim, { do: 'quest', floor: 'flats', kind: 'public', bounty: 'fair' }).ok).toBe(false);
    sim.s.run.renown = B.questSlots[0]!;
    expect(dispatch(sim, { do: 'quest', floor: 'flats', kind: 'public', bounty: 'fair' }).ok).toBe(true);
  });

  it('send Might away on contracts until they’re called back or finished', () => {
    const sim = delver();
    sim.s.run.renown = 100;
    const all = might(sim);
    expect(dispatch(sim, { do: 'quest', floor: 'cellar', kind: 'contract', bounty: 'fair' }).ok).toBe(true);
    expect(freeMight(sim)).toBe(all - bizDef('cellar').floor!.might);
    expect(dispatch(sim, { do: 'quest', floor: 'flats', kind: 'contract', bounty: 'fair' }).ok).toBe(false);
    dispatch(sim, { do: 'recall', floor: 'cellar' });
    expect(freeMight(sim)).toBe(all);
  });

  it('pay more on contract than in public', () => {
    const sim = delver();
    const cellar = bizDef('cellar');
    dispatch(sim, { do: 'quest', floor: 'cellar', kind: 'public', bounty: 'stingy' });
    const open = payout(sim, cellar);
    dispatch(sim, { do: 'recall', floor: 'cellar' });
    dispatch(sim, { do: 'quest', floor: 'cellar', kind: 'contract', bounty: 'stingy' });
    expect(payout(sim, cellar)).toBeCloseTo(open * B.contractPay);
  });

  it('bring Renown, gear and custom when public', () => {
    const sim = delver();
    const ale = payout(sim, bizDef('ale'));
    const smithy = payout(sim, bizDef('smithy'));
    dispatch(sim, { do: 'quest', floor: 'cellar', kind: 'public', bounty: 'lavish' });
    expect(payout(sim, bizDef('ale'))).toBeCloseTo(ale * (1 + B.publicDraw * 2));
    step(sim, seconds('cellar'));
    expect(sim.s.run.renown).toBe(3);
    expect(sim.s.run.gear).toBe(1);
    expect(payout(sim, bizDef('smithy'))).toBeCloseTo(smithy * (1 + B.gearPay));
  });

  it('repeat by themselves once the clerk is hired, away or not', () => {
    const sim = delver();
    dispatch(sim, { do: 'quest', floor: 'cellar', kind: 'public', bounty: 'fair' });
    const without = sim.s.run.renown;
    catchUp(sim, 3600);
    expect(sim.s.run.renown - without).toBe(1);
    sim.s.run.gold = CLERK.cost;
    expect(dispatch(sim, { do: 'clerk' }).ok).toBe(true);
    dispatch(sim, { do: 'quest', floor: 'cellar', kind: 'public', bounty: 'fair' });
    const with_ = sim.s.run.renown;
    catchUp(sim, 3600);
    expect(sim.s.run.renown - with_).toBe(3600 / bizDef('cellar').seconds);
    expect(sim.s.run.quests.cellar).toBeDefined();
  });
});

describe('saves', () => {
  it('bring a Town-era save up to date', () => {
    const sim = newGame(1);
    const old = JSON.parse(JSON.stringify(sim.s)) as { run: Record<string, unknown> };
    for (const key of ['renown', 'gear', 'quests', 'traps', 'clerk']) delete old.run[key];
    const { state } = migrate({ game: GAME_ID, v: 2, savedAt: 5, state: old });
    expect(state.run).toMatchObject({ renown: 0, gear: 0, quests: {}, traps: {}, clerk: false });
  });
});

describe('pacing', () => {
  it('opens the guild and then the dungeon, without long waits', () => {
    const report = play(1, 60, 3600);
    const at = (what: string): number => report.events.find((e) => e.what === what)!.at / 60;
    expect(at('First Knights')).toBeGreaterThan(20);
    expect(at('First Knights')).toBeLessThan(32);
    expect(at('First The Cellar')).toBeGreaterThan(30);
    expect(at('First The Cellar')).toBeLessThan(48);
    expect(report.longestGap).toBeLessThan(100);
  });
});
