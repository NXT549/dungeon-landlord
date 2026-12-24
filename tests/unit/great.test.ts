/** The great works: three goes, a great deal of stone, and nothing to show for it until the last. */
import { describe, expect, it } from 'vitest';
import { BUILDINGS, CHARTERS, GOALS, GREAT, type BuildingId, type GoodId } from '../../src/data';
import {
  allowed, canImprove, canPetition, entries, fits, goals, greatWork, greatWorks, isGreat, jobOf, met, plus, priceToBuild, priceToImprove, raise, refresh, seats, spentOn, stageOf, step, times, upkeepOf,
  type Sim,
} from '../../src/sim';
import { built, game, ok, why } from './helpers';

/** A borough with the money and the stores for it. */
function borough(): Sim {
  const sim = game();
  sim.s.rank = 3;
  sim.s.coin = 9000;
  built(sim, 'storehouse');
  built(sim, 'storehouse');
  for (const g of Object.keys(sim.s.stock) as GoodId[]) sim.s.stock[g] = sim.plan.room;
  sim.s.nextCaller = sim.s.nextOffer = 1e6;
  return sim;
}
const spot = (sim: Sim, what: BuildingId): number => sim.s.land.findIndex((_, at) => fits(sim, what, at).ok);

describe.each(GREAT)('the %s', (what) => {
  const { stages = [], effects = [] } = BUILDINGS[what];

  it('goes up in three goes, and each has its own price', () => {
    const sim = borough();
    const { marks, goods } = priceToBuild(sim, what);
    ok(sim, { t: 'place', what, at: spot(sim, what) });
    expect(sim.s.coin).toBe(9000 - marks);
    for (const [g, n] of entries(goods)) expect(sim.s.stock[g]).toBe(sim.plan.room - n);
    const work = greatWork(sim)!;
    let spent = marks;
    expect(stages).toHaveLength(2);
    for (const [i, stage] of stages.entries()) {
      sim.s.settlers.forEach((p) => (p.job = null));
      while (work.todo > 0) step(sim);
      expect(work.level).toBe(i + 1);
      expect(stageOf(work)).toBe(stage);
      expect(isGreat(sim)).toBe(false);
      expect(priceToImprove(sim, work)).toEqual({ marks: stage.marks, goods: stage.goods });
      expect(jobOf(work)).toBe(stage.crew);
      sim.s.coin = 9000;
      for (const [g, n] of entries(stage.goods)) sim.s.stock[g] = n;
      ok(sim, { t: 'improve', id: work.id });
      expect(sim.s.coin).toBe(9000 - stage.marks);
      spent += stage.marks;
    }
    while (work.todo > 0) step(sim);
    expect(work.level).toBe(3);
    expect(stageOf(work)).toBeUndefined();
    expect(isGreat(sim)).toBe(true);
    expect(spentOn(work)).toBe(spent);
    expect(why(canImprove(sim, work))).toMatch(/any better than this/);
  });

  it('does nothing, and costs nothing to keep, until it’s finished', () => {
    const sim = borough();
    const work = raise(sim, what, spot(sim, what), 0);
    for (const level of [0, 1, 2]) {
      work.level = level;
      refresh(sim);
      expect(upkeepOf(sim, work)).toBe(0);
      for (const e of effects) expect(e.mul === undefined ? plus(sim, e.stat) : times(sim, e.stat), `${e.stat}, ${level} up`).toBe(e.mul === undefined ? 0 : 1);
    }
    work.level = 3;
    refresh(sim);
    expect(upkeepOf(sim, work)).toBe(BUILDINGS[what].upkeep);
    for (const e of effects) expect(e.mul === undefined ? plus(sim, e.stat) : times(sim, e.stat)).toBe(e.mul ?? e.add);
  });

  it('can be paid for out of stores that a borough can build, and says so if they’re too small', () => {
    const most = Math.max(...[BUILDINGS[what], ...stages].flatMap((x) => entries(x.goods).map(([, n]) => n)));
    expect(most).toBeLessThanOrEqual(2 * BUILDINGS.storehouse.store!);
    const sim = game();
    sim.s.rank = 3;
    sim.s.coin = 9000;
    built(sim, 'cottage');
    const work = raise(sim, what, spot(sim, what), 0);
    for (const g of Object.keys(sim.s.stock) as GoodId[]) sim.s.stock[g] = sim.plan.room;
    const said = why(canImprove(sim, work));
    if (entries(stages[0]!.goods).some(([, n]) => n > sim.plan.room)) expect(said).toMatch(/your stores only hold 100 of anything. You’ll want another storehouse/);
    else expect(said).toBe('');
  });
});

describe('a great work', () => {
  it('is one to an island, whichever it is, for as long as it’s the King’s', () => {
    const sim = borough();
    ok(sim, { t: 'place', what: 'minster', at: spot(sim, 'minster') });
    for (const what of GREAT) expect(why(allowed(sim, what))).toMatch(/One great work is as many|already have a minster/);
    // Unless you think better of it.
    ok(sim, { t: 'demolish', id: greatWork(sim)!.id });
    expect(allowed(sim, 'lighthouse').ok).toBe(true);
    ok(sim, { t: 'place', what: 'lighthouse', at: spot(sim, 'lighthouse') });
    expect(allowed(sim, 'minster').ok).toBe(false);
    // A freeholder can have the set, though only one of each.
    sim.s.rank = 4;
    expect(GREAT.filter((what) => allowed(sim, what).ok)).toEqual(GREAT.filter((what) => what !== 'lighthouse'));
    ok(sim, { t: 'place', what: 'minster', at: spot(sim, 'minster') });
    expect(greatWorks(sim).map((b) => b.what)).toEqual(['lighthouse', 'minster']);
    ok(sim, { t: 'demolish', id: greatWork(sim)!.id });
    sim.s.rank = 2;
    expect(why(allowed(sim, 'lighthouse'))).toMatch(/takes a borough charter/);
  });

  it('is what the King wants to see before he signs', () => {
    const sim = borough();
    const last = CHARTERS.length - 1;
    while (sim.s.settlers.length < CHARTERS[last]!.settlers) sim.s.settlers.push({ ...sim.s.settlers[0]!, id: sim.s.next++ });
    sim.s.standing = 100;
    expect(CHARTERS.filter((c) => c.great)).toEqual([CHARTERS[last]]);
    expect(why(canPetition(sim))).toMatch(/Finish a great work/);
    const work = raise(sim, 'guildhall', spot(sim, 'guildhall'), 0);
    expect(canPetition(sim).ok).toBe(false);
    work.level = 3;
    refresh(sim);
    ok(sim, { t: 'charter' });
    expect(sim.s.won?.how).toBe('charter');
    expect(seats(sim)).toBe(4);
  });

  it('burns like anything else, is mended for less than it cost, and goes on from where it was', () => {
    const sim = borough();
    const work = raise(sim, 'lighthouse', spot(sim, 'lighthouse'), 0);
    work.level = 2;
    work.hurt = true;
    refresh(sim);
    expect(why(canImprove(sim, work))).toMatch(/Mend it first/);
    ok(sim, { t: 'mend', id: work.id });
    while (work.todo > 0) step(sim);
    expect(work).toMatchObject({ level: 2, hurt: false });
    expect(canImprove(sim, work).ok).toBe(true);
    expect(sim.out).toContainEqual({ t: 'mended', what: 'lighthouse' });
  });

  it('is on the steward’s list until it’s out of the ground', () => {
    const sim = borough();
    const i = GOALS.findIndex((g) => g.id === 'great');
    sim.s.goal = i;
    goals(sim);
    expect(sim.s.goal).toBe(i);
    const work = raise(sim, 'minster', spot(sim, 'minster'), 5);
    expect(met(sim, { great: 1 })).toBe(false);
    goals(sim);
    expect(sim.s.goal).toBe(i);
    while (work.todo > 0) step(sim);
    expect(sim.s.goal).toBe(i + 1);
    // The King's harder to please.
    expect(isGreat(sim)).toBe(false);
  });
});
