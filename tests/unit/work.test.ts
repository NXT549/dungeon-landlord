import { describe, expect, it } from 'vitest';
import { B, BUILDINGS, GOODS, type BuildingId } from '../../src/data';
import {
  NEXT, atWork, buildHour, canBuyDeed, canImprove, count, dispatch, fits, forecast, haul, idle, output, paceOf, places, rate, raise, refresh, shareOut, siting, snag,
  toward, vacancies, wearOut, workHour, type Building, type Sim,
} from '../../src/sim';
import { built, days, game, ok, stock, why } from './helpers';

/** A game with one workplace of a kind, fully staffed, and nobody working anywhere else. */
function bench(what: BuildingId, hands: number = BUILDINGS[what].hands): { sim: Sim; b: Building } {
  const sim = game();
  const b = built(sim, what);
  for (const other of sim.s.buildings) other.want = 0;
  b.want = hands;
  shareOut(sim);
  expect(atWork(sim, b.id)).toHaveLength(hands);
  return { sim, b };
}
/** Runs the bench by itself until it has done so many worker-hours, a tenth of a batch at a time. */
function grind(sim: Sim, b: Building, hours: number): number {
  let ran = 0;
  while (ran < hours) {
    ran += rate(sim, b);
    workHour(sim, b);
  }
  return ran;
}

describe('a batch', () => {
  it('takes what it needs when it starts and gives what it makes when it’s done', () => {
    const { sim, b } = bench('mill');
    stock(sim, { grain: 10, flour: 0 });
    workHour(sim, b);
    expect(sim.s.stock.grain).toBe(0);
    expect(sim.s.stock.flour).toBe(0);
    expect(b.batch).toBeCloseTo(rate(sim, b));
    grind(sim, b, 7);
    expect(sim.s.stock.flour).toBe(10);
    expect(b.batch).toBeNull();
    expect(snag(sim, b)).toEqual({ k: 'without', good: 'grain' });
  });

  it.each([
    ['mill', { grain: 100 }, 'flour'],
    ['bakery', { flour: 60, firewood: 10 }, 'bread'],
    ['brewhouse', { grain: 60, firewood: 10 }, 'ale'],
    ['weaver', { wool: 30 }, 'cloth'],
    ['smithy', { ore: 30, firewood: 20 }, 'tools'],
  ] as const)('of the %s uses exactly ten batches of goods to make ten batches', (what, uses, makes) => {
    const { sim, b } = bench(what);
    stock(sim, { ...uses, [makes]: 0 });
    const r = BUILDINGS[what].recipes![0]!;
    grind(sim, b, r.hours * 11);
    expect(sim.s.stock[makes]).toBe(r.makes[makes]! * 10);
    for (const g of Object.keys(uses) as (keyof typeof uses)[]) expect(sim.s.stock[g]).toBe(0);
    expect(count(sim, `made.${makes}`)).toBe(r.makes[makes]! * 10);
  });

  it('is worth more than what went into it, at the usual prices', () => {
    for (const def of Object.values(BUILDINGS)) {
      for (const r of def.recipes ?? []) {
        const value = (b: object = {}): number => Object.entries(b).reduce((n, [g, q]) => n + GOODS[g as 'ale'].price * (q as number), 0);
        // And enough more to pay whoever made it.
        expect(((value(r.makes) - value(r.uses)) / r.hours) * 11).toBeGreaterThan(B.WAGE.start * 0.9);
      }
    }
  });

  it('waits on the bench when there’s no room for it', () => {
    const { sim, b } = bench('mill');
    stock(sim, { grain: 50, flour: 0 });
    workHour(sim, b);
    // Somebody fills the store while they're busy.
    stock(sim, { flour: sim.plan.room - 5 });
    grind(sim, b, 30);
    expect(sim.s.stock.flour).toBe(sim.plan.room - 5);
    expect(snag(sim, b)).toEqual({ k: 'full', good: 'flour' });
    // It's finished, so it comes as soon as there's somewhere to put it. Nothing else has been started.
    stock(sim, { flour: 0 });
    b.want = 1;
    shareOut(sim);
    workHour(sim, b);
    expect(sim.s.stock.flour).toBe(10);
    expect(sim.s.stock.grain).toBe(30);
  });
});

describe('the chain from field to loaf', () => {
  it('turns grain into flour into bread, and somebody eats it', () => {
    const sim = game();
    for (const what of ['farm', 'mill', 'bakery'] as const) built(sim, what);
    sim.s.settlers.length = 8;
    stock(sim, { bread: 0, fish: 0, grain: 0, flour: 0, firewood: 60 });
    shareOut(sim);
    days(sim, 10);
    for (const g of ['grain', 'flour', 'bread'] as const) expect(count(sim, `made.${g}`)).toBeGreaterThan(0);
    expect(sim.s.settlers.some((p) => p.supper === 'bread')).toBe(true);
    // Nothing comes from nowhere: 60 flour took 60 grain, and 100 bread took 60 flour.
    expect(count(sim, 'made.flour')).toBeLessThanOrEqual(count(sim, 'made.grain'));
    expect(count(sim, 'made.bread') * 0.6).toBeLessThanOrEqual(count(sim, 'made.flour'));
  });
});

describe('the pace of work', () => {
  it('depends on mood and practice', () => {
    const [p] = game().s.settlers;
    Object.assign(p!, { mood: 100, trade: 'mill', skill: 1 });
    expect(paceOf(p!, 'mill')).toBeCloseTo((B.PACE + B.PACE_MOOD) * (1 + B.SKILL));
    expect(paceOf(p!, 'farm')).toBeCloseTo(B.PACE + B.PACE_MOOD);
    p!.mood = 0;
    expect(paceOf(p!, 'farm')).toBeCloseTo(B.PACE);
  });

  it('is the product of the lines in its own tooltip', () => {
    for (const what of ['farm', 'fishery', 'woodcutter', 'smithy'] as const) {
      const { sim, b } = bench(what);
      sim.s.stock.tools = 0;
      const lines: Parameters<typeof rate>[2] = [];
      const n = rate(sim, b, lines);
      expect(lines.reduce((m, l) => (l.base ?? m) * (l.mul ?? 1), 0)).toBeCloseTo(n);
      expect(lines.some((l) => l.text.includes('No tools'))).toBe(true);
    }
  });

  it('follows the seasons, and farms lay hedges in winter', () => {
    const { sim, b } = bench('farm');
    const by = [0, 1, 2, 3].map((s) => {
      sim.s.tick = s * B.DAYS * B.HOURS + 10;
      return output(sim, b);
    });
    expect(by[2]!.grain).toBeGreaterThan(by[0]!.grain! * 2);
    expect(by[3]).not.toHaveProperty('grain');
    expect(by[3]!.firewood).toBeGreaterThan(0);
    // What was half grown when the frost came is ploughed in.
    b.batch = 5;
    b.using = 0;
    workHour(sim, b);
    expect(b.using).toBe(1);
  });

  it('is better on good ground, with the right neighbours', () => {
    const sim = game();
    const { land } = sim.s;
    const at = land.findIndex((t, i) => t.own && t.t === 'soil' && !sim.plan.at[i]);
    const soil = siting(sim, 'farm', at);
    land[at]!.t = 'meadow';
    expect(siting(sim, 'farm', at)).toBeCloseTo(soil * BUILDINGS.farm.poor!.mul);
    expect(siting(sim, 'mill', at)).toBe(1);
    raise(sim, 'farm', at + 1, 0);
    expect(siting(sim, 'mill', at)).toBeCloseTo(1.1);
    expect(Object.keys(forecast(sim, 'farm', at))).toEqual(['grain']);
  });

  it('suffers the further it is from a store', () => {
    const sim = game();
    const far = sim.plan.walk.map((d, at) => ({ d, at })).filter((x) => x.d !== Infinity).sort((a, b) => b.d - a.d)[0]!;
    expect(haul(sim, far.at)).toBeCloseTo(Math.max(B.HAUL_MIN, 1 - B.HAUL * (far.d - 1)));
    raise(sim, 'storehouse', far.at, 0);
    expect(haul(sim, far.at)).toBe(1);
    expect(sim.plan.room).toBe(200);
  });

  it('improves twice, with a charter', () => {
    const { sim, b } = bench('farm');
    sim.s.coin = 5000;
    stock(sim, { timber: 90 });
    const was = rate(sim, b);
    expect(why(canImprove(sim, b))).toMatch(/village charter/);
    sim.s.rank = 1;
    ok(sim, { t: 'improve', id: b.id });
    days(sim, 3);
    expect(b.level).toBe(2);
    expect(places(b)).toBe(BUILDINGS.farm.hands + 1);
    expect(atWork(sim, b.id)).toHaveLength(BUILDINGS.farm.hands + 1);
    expect(rate(sim, b)).toBeGreaterThan(was * 1.3);
    expect(why(canImprove(sim, b))).toMatch(/market charter/);
  });
});

describe('hands', () => {
  it('fill every workplace a little before any of them completely', () => {
    const sim = game();
    for (const what of ['farm', 'quarry', 'mill', 'bakery'] as const) built(sim, what);
    shareOut(sim);
    const crews = sim.s.buildings.filter((b) => places(b) > 0).map((b) => atWork(sim, b.id).length);
    expect(Math.min(...crews)).toBeGreaterThan(0);
    expect(crews.reduce((a, b) => a + b)).toBe(8);
    expect(vacancies(sim)).toBe(2 + 3 + 3 + 2 + 2 - 8);
  });

  it('go to a first pick first, and to whoever they know best', () => {
    const sim = game();
    const mill = built(sim, 'mill');
    const farm = built(sim, 'farm');
    const [a] = idle(sim);
    Object.assign(a!, { trade: 'mill', skill: 0.8 });
    farm.first = true;
    mill.want = 1;
    shareOut(sim);
    expect(atWork(sim, farm.id)).toHaveLength(3);
    expect(a!.job).toBe(farm.id === a!.job ? farm.id : mill.id);
    farm.first = false;
    for (const p of sim.s.settlers) p.job = null;
    shareOut(sim);
    expect(a!.job).toBe(mill.id);
  });

  it('can be moved by name, and stay moved', () => {
    const sim = game();
    const mill = built(sim, 'mill');
    const farm = built(sim, 'farm');
    shareOut(sim);
    const p = atWork(sim, mill.id)[0]!;
    ok(sim, { t: 'assign', who: p.id, job: null });
    expect(p.job).toBeNull();
    expect(mill.want).toBe(1);
    expect(why(dispatch(sim, { t: 'assign', who: p.id, job: farm.id }))).toMatch(/Every place at the farm is taken/);
    ok(sim, { t: 'hands', id: farm.id, want: 2 });
    ok(sim, { t: 'assign', who: p.id, job: farm.id });
    expect(p.job).toBe(farm.id);
    expect(farm.want).toBe(3);
  });

  it('get better with practice and wear out the tools', () => {
    const { sim, b } = bench('quarry');
    stock(sim, { tools: 2 });
    const [p] = atWork(sim, b.id);
    for (let i = 0; i < B.SKILL_DAYS; i++) wearOut(sim);
    expect(p!.trade).toBe('quarry');
    expect(p!.skill).toBeCloseTo(1);
    // Three hands for 48 days, one tool for every 30 worker-days, and there were only two.
    expect(sim.s.stock.tools).toBe(0);
    expect(sim.s.wear).toBe(1);
  });
});

describe('a building site', () => {
  it('takes one crew-day a day, and one more for each idle hand', () => {
    const sim = game();
    const at = sim.s.land.findIndex((t, i) => t.own && t.t === 'meadow' && !sim.plan.at[i]);
    ok(sim, { t: 'place', what: 'cottage', at });
    const b = sim.plan.at[at]!;
    expect(sim.s.settlers.filter((p) => p.site === b.id)).toHaveLength(B.HELPERS);
    for (let h = 0; h < 6; h++) buildHour(sim, 12);
    expect(b.level).toBe(1);
    expect(b.todo).toBe(0);
    expect(sim.out.some((e) => e.t === 'built')).toBe(true);
  });

  it('costs marks and goods, and gives them all back if it never opens', () => {
    const sim = game();
    const { coin } = sim.s;
    const at = sim.s.land.findIndex((t, i) => t.own && t.t === 'meadow' && !sim.plan.at[i]);
    ok(sim, { t: 'place', what: 'market', at });
    expect(sim.s.coin).toBe(coin - BUILDINGS.market.marks);
    expect(sim.s.stock.timber).toBe(B.STOCK.timber - 12);
    ok(sim, { t: 'demolish', id: sim.plan.at[at]!.id });
    expect(sim.s.coin).toBe(coin);
    expect(sim.s.stock.timber).toBe(B.STOCK.timber);
    expect(sim.plan.at[at]).toBeUndefined();
  });

  it('has to be somewhere sensible', () => {
    const sim = game();
    sim.s.coin = 1e5;
    stock(sim, { timber: 100, stone: 100, tools: 50 });
    const find = (t: string, own = true): number => sim.s.land.findIndex((x, i) => x.t === t && x.own === own && !sim.plan.at[i]);
    const say = (what: BuildingId, at: number): string => why(dispatch(sim, { t: 'place', what, at }));
    expect(say('cottage', find('water', false))).toMatch(/water/);
    expect(say('cottage', find('meadow', false))).toMatch(/isn’t in your lease/);
    expect(say('quarry', find('meadow', false))).toMatch(/goes on hills/);
    expect(say('cottage', find('forest'))).toMatch(/clear it/);
    expect(say('quarry', find('meadow'))).toMatch(/goes on hills/);
    expect(say('cottage', sim.s.buildings[0]!.at)).toMatch(/already there/);
    expect(say('smithy', find('meadow'))).toMatch(/market charter/);
    expect(say('cottage', 999)).not.toBe('');
    expect(say('cottage', -1)).not.toBe('');
    const inland = sim.s.land.findIndex((x, i) => x.own && x.t === 'meadow' && !sim.plan.at[i] && !NEXT[i]!.some((n) => sim.s.land[n]!.t === 'water'));
    if (inland >= 0) expect(say('fishery', inland)).toMatch(/beside water/);
  });

  it('can burn, and be mended', () => {
    const { sim, b } = bench('mill');
    b.hurt = true;
    refresh(sim);
    shareOut(sim);
    expect(atWork(sim, b.id)).toHaveLength(0);
    expect(snag(sim, b)).toEqual({ k: 'hurt' });
    ok(sim, { t: 'mend', id: b.id });
    days(sim, 2);
    expect(b.hurt).toBe(false);
    expect(atWork(sim, b.id)).toHaveLength(2);
  });
});

describe('land', () => {
  it('costs more the more you hold', () => {
    const sim = game();
    const buy = (): number => {
      const { coin } = sim.s;
      const at = sim.s.land.findIndex((t, i) => canBuyDeed(sim, i).ok && t.t === 'meadow');
      ok(sim, { t: 'deed', at });
      return coin - sim.s.coin;
    };
    const first = buy();
    expect(first).toBe(B.DEED);
    expect(buy()).toBeGreaterThan(first);
    expect(sim.plan.parcels).toBe(B.LEASED + 2);
  });

  it('that would do can be a deed or two away, and the way there is the shortest', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const sim = game(seed);
      sim.s.coin = 1e6;
      const room = (): boolean => sim.s.land.some((_, at) => fits(sim, 'mine', at).ok);
      for (let left = toward(sim, 'mine')!.deeds; left > 0; left--) {
        const next = toward(sim, 'mine')!;
        expect(next.deeds).toBe(left);
        expect(room()).toBe(false);
        ok(sim, { t: 'deed', at: next.at });
      }
      expect(room()).toBe(true);
    }
    const flat = game();
    for (const tile of flat.s.land) if (tile.t === 'mountain') tile.t = 'hills';
    expect(toward(flat, 'mine')).toBeNull();
  });

  it('can be cleared, once', () => {
    const sim = game();
    const at = sim.s.land.findIndex((t, i) => t.own && t.t === 'forest' && !sim.plan.at[i]);
    ok(sim, { t: 'clear', at });
    expect(sim.s.land[at]!.t).toBe('meadow');
    expect(sim.s.stock.timber).toBe(B.STOCK.timber + B.CLEAR_TIMBER);
    expect(why(dispatch(sim, { t: 'clear', at }))).toMatch(/nothing to clear/);
  });
});
