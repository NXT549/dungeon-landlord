import { describe, expect, it } from 'vitest';
import { B, BUILDINGS, GOODS, GOOD_LIST, ON_SHOW, TRADES, type BuildingId } from '../../src/data';
import {
  NEXT, atHome, atWork, bentOf, buildHour, canBuyDeed, canImprove, changePlaces, count, dispatch, fits, forecast, haul, idle, learns, mastered, nextHand, nextToImprove, output, paceOf, places, plus, rate, raise, refresh, remains,
  shareOut, shifts, siting, snag, strength, toward, vacancies, wanted, wearOut, workHour, type Building, type Settler, type Sim,
} from '../../src/sim';
import { play } from '../../tools/sim/bot';
import { built, days, game, ok, stock, why } from './helpers';
import { run } from './run';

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

describe('the hands at each workplace', () => {
  it('are the same whether you ask for one or all of them at once', () => {
    const sim = game(4);
    let working = 0;
    run(sim, 1, () => {
      play(sim);
      const all = shifts(sim);
      for (const b of sim.s.buildings) {
        const crew = atWork(sim, b.id);
        working += crew.length;
        expect(all.get(b.id) ?? []).toEqual(crew);
      }
    });
    expect(working).toBeGreaterThan(500);
  });
});

/** A look that somebody born to a trade might have, and one that nobody in it would. */
const looks = (what: BuildingId): number => TRADES.indexOf(what) * 48;
const born = (what: BuildingId, ...to: Settler[]): void => to.forEach((p) => (p.look = looks(what)));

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
    grind(sim, b, 10);
    expect(sim.s.stock.flour).toBe(10);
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

describe('a workplace that’s waiting', () => {
  const GRAIN = { k: 'without', good: 'grain' } as const;

  it('says so within a morning, if it never had anything to start on', () => {
    const { sim, b } = bench('mill');
    stock(sim, { grain: 0 });
    expect(snag(sim, b)).toBeNull();
    for (let h = 0; h < 4; h++) workHour(sim, b);
    expect(snag(sim, b)).toEqual(GRAIN);
    expect(b.use).toBeLessThan(B.USE.waiting);
  });

  it.each([
    ['one hour in five', 5, true],
    ['three hours in four', 4 / 3, false],
  ])('makes up its mind when it has work %s, and doesn’t change it by the hour', (_, every, waiting) => {
    const { sim, b } = bench('mill');
    const said: boolean[] = [];
    let due = 0;
    for (let h = 0; h < 120; h++) {
      // A batch's worth of an hour's work, as often as it says.
      stock(sim, { flour: 0, grain: 0 });
      if (h >= due) {
        due += every;
        b.batch = 0;
      } else b.batch = null;
      workHour(sim, b);
      said.push(snag(sim, b) !== null);
    }
    expect(said.at(-1)).toBe(waiting);
    expect(said.filter((x, i) => i > 0 && x !== said[i - 1]).length).toBeLessThanOrEqual(1);
    expect(b.use).toBeCloseTo(1 / every, 0.6);
    expect(b.waits).toEqual(GRAIN);
  });

  it('stops saying so the moment there’s plenty, clock or no clock', () => {
    const { sim, b } = bench('mill');
    stock(sim, { grain: 0, flour: 0 });
    grind(sim, b, 60);
    expect(snag(sim, b)).toEqual(GRAIN);
    const batch = BUILDINGS.mill.recipes![0]!.uses!.grain!;
    stock(sim, { grain: batch * B.USE.plenty - 1 });
    expect(snag(sim, b)).toEqual(GRAIN);
    stock(sim, { grain: batch * B.USE.plenty });
    expect(snag(sim, b)).toBeNull();
    // And it doesn't start again as soon as they've used some.
    workHour(sim, b);
    expect(b.idle).toBe(false);
    workHour(sim, b);
    expect(sim.s.stock.grain).toBeLessThan(batch * B.USE.plenty);
    expect(snag(sim, b)).toBeNull();
  });

  it('doesn’t go on about something it has stopped making', () => {
    const { sim, b } = bench('woodcutter');
    stock(sim, { timber: sim.plan.room });
    grind(sim, b, 80);
    expect(snag(sim, b)).toEqual({ k: 'full', good: 'timber' });
    stock(sim, { firewood: 0 });
    b.batch = null;
    ok(sim, { t: 'recipe', id: b.id, recipe: BUILDINGS.woodcutter.recipes!.findIndex((r) => r.makes.firewood) });
    expect(snag(sim, b)).toBeNull();
  });

  it('isn’t reckoned to have wasted a day when everybody was ill', () => {
    const { sim, b } = bench('mill');
    stock(sim, { grain: 100 });
    grind(sim, b, 100);
    const { use } = b;
    for (const p of atWork(sim, b.id)) p.sick = 3;
    workHour(sim, b);
    expect(b.use).toBe(use);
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
    born('quarry', p!);
    Object.assign(p!, { mood: 100, trade: 'mill', skill: 1 });
    expect(paceOf(p!, 'mill')).toBeCloseTo((B.PACE + B.PACE_MOOD) * (1 + B.SKILL));
    expect(paceOf(p!, 'farm')).toBeCloseTo(B.PACE + B.PACE_MOOD);
    expect(paceOf(p!, 'quarry')).toBeCloseTo((B.PACE + B.PACE_MOOD) * B.BENT.pace);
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
    expect(siting(sim, 'brewhouse', at)).toBeCloseTo(1.1);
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

  it('go where they’d do most good when you only say how many you want in the trade, and leave where they’d be missed least', () => {
    const sim = game();
    const farms = Array.from({ length: 3 }, () => built(sim, 'farm'));
    const byBest = [...farms].sort((a, b) => strength(sim, b) - strength(sim, a) || a.id - b.id);
    for (const b of farms) ok(sim, { t: 'hands', id: b.id, want: 0 });
    /** One more, or one fewer, the way the Jobs page does it. */
    const nudge = (more: boolean): void => {
      const b = nextHand(sim, farms, more)!;
      ok(sim, { t: 'hands', id: b.id, want: wanted(b) + (more ? 1 : -1) });
    };
    const room = farms.reduce((n, b) => n + places(b), 0);
    nudge(true);
    expect(wanted(byBest[0]!)).toBe(1);
    for (let i = 1; i < room; i++) nudge(true);
    expect(farms.map(wanted)).toEqual(farms.map(places));
    expect(nextHand(sim, farms, true)).toBeUndefined();
    nudge(false);
    expect(wanted(byBest[2]!)).toBe(places(byBest[2]!) - 1);
    for (let i = 1; i < room; i++) nudge(false);
    expect(nextHand(sim, farms, false)).toBeUndefined();
  });

  it('can be moved by name, and stay moved', () => {
    const sim = game();
    const mill = built(sim, 'mill');
    const farm = built(sim, 'farm');
    shareOut(sim);
    const p = atWork(sim, mill.id)[0]!;
    ok(sim, { t: 'assign', who: p.id, job: null });
    expect(p.job).toBeNull();
    expect(p.told).toBe(false);
    expect(mill.want).toBe(1);
    ok(sim, { t: 'hands', id: farm.id, want: 2 });
    ok(sim, { t: 'assign', who: p.id, job: farm.id });
    expect(p.job).toBe(farm.id);
    expect(p.told).toBe(true);
    expect(farm.want).toBe(3);
    // Fewer places, and it isn't them who goes.
    ok(sim, { t: 'hands', id: farm.id, want: 1 });
    expect(atWork(sim, farm.id)).toEqual([p]);
  });

  it('change places with whoever’s least use when there’s no room', () => {
    const { sim, b: farm } = bench('farm');
    const mill = built(sim, 'mill');
    mill.want = 2;
    shareOut(sim);
    const [known, new1, new2] = atWork(sim, farm.id) as [Settler, Settler, Settler];
    born('quarry', known, new1);
    born('farm', new2);
    Object.assign(known, { trade: 'farm', skill: 0.5 });
    const p = atWork(sim, mill.id)[0]!;
    ok(sim, { t: 'assign', who: p.id, job: farm.id });
    expect([p.job, new1.job]).toEqual([farm.id, mill.id]);
    expect([p.told, new1.told]).toEqual([true, false]);
    expect([farm.want, mill.want]).toEqual([3, 2]);
    // From nothing, and whoever goes has nothing, or whatever's going.
    const q = idle(sim)[0]!;
    ok(sim, { t: 'assign', who: q.id, job: mill.id });
    expect(q.job).toBe(mill.id);
    expect(atWork(sim, mill.id)).toHaveLength(2);
  });

  it('get better with practice and wear out the tools', () => {
    const { sim, b } = bench('quarry');
    stock(sim, { tools: 2 });
    const [p] = atWork(sim, b.id);
    born('farm', ...sim.s.settlers);
    for (let i = 0; i < B.SKILL_DAYS; i++) wearOut(sim);
    expect(p!.trade).toBe('quarry');
    expect(p!.skill).toBeCloseTo(1);
    // Three hands for 48 days, one tool for every 30 worker-days, and there were only two.
    expect(sim.s.stock.tools).toBe(0);
    expect(sim.s.wear).toBe(1);
  });
});

describe('a trade that somebody was born to', () => {
  it('is one of the ones that make something, and everybody has one', () => {
    const all = new Set(Array.from({ length: 1000 }, (_, look) => bentOf({ look })));
    expect([...all].sort()).toEqual([...TRADES].sort());
    expect(TRADES.every((t) => BUILDINGS[t].folk && BUILDINGS[t].masterpiece)).toBe(true);
  });

  it('is learnt twice as fast, and faster still beside a master', () => {
    const { sim, b } = bench('mill');
    const [p, q] = atWork(sim, b.id) as [Settler, Settler];
    born('farm', p, q);
    expect(learns(sim, p)).toBeCloseTo(1 / B.SKILL_DAYS);
    born('mill', p);
    expect(learns(sim, p)).toBeCloseTo(B.BENT.learns / B.SKILL_DAYS);
    Object.assign(q, { trade: 'mill', skill: 1 });
    const lines: NonNullable<Parameters<typeof learns>[2]> = [];
    expect(learns(sim, p, lines)).toBeCloseTo((B.BENT.learns * B.MASTER.teaches) / B.SKILL_DAYS);
    expect(lines.reduce((n, l) => n * l.mul!, 1 / B.SKILL_DAYS)).toBeCloseTo(learns(sim, p));
    // Not from their bed, and nobody teaches themselves.
    expect(learns(sim, q)).toBeCloseTo(1 / B.SKILL_DAYS);
    q.sick = 2;
    expect(learns(sim, p)).toBeCloseTo(B.BENT.learns / B.SKILL_DAYS);
  });

  it('is where they end up, one pair a morning, unless it would cost more than it’s worth', () => {
    const sim = game();
    const mill = built(sim, 'mill');
    const farm = built(sim, 'farm');
    for (const b of sim.s.buildings) b.want = 0;
    mill.want = 1;
    farm.want = 1;
    shareOut(sim);
    const [miller] = atWork(sim, mill.id) as [Settler];
    const [farmer] = atWork(sim, farm.id) as [Settler];
    born('farm', miller);
    born('quarry', farmer);
    // They've each learnt too much where they are.
    Object.assign(miller, { trade: 'mill', skill: 0.6 });
    Object.assign(farmer, { trade: 'farm', skill: 0.5 });
    changePlaces(sim);
    expect(atHome(sim, miller)).toBe(false);
    farmer.skill = 0.2;
    miller.told = true;
    changePlaces(sim);
    expect(atHome(sim, miller)).toBe(false);
    miller.told = false;
    changePlaces(sim);
    expect([miller.job, farmer.job]).toEqual([farm.id, mill.id]);
    // And that's that: nobody who's where they should be is ever moved for somebody else.
    changePlaces(sim);
    expect([miller.job, farmer.job]).toEqual([farm.id, mill.id]);
  });

  it('gets most people into it that can be, before long', () => {
    const sim = game();
    for (const what of ['farm', 'mill', 'bakery', 'quarry'] as const) built(sim, what);
    const [a, b, c, ...rest] = sim.s.settlers as [Settler, Settler, Settler, ...Settler[]];
    born('farm', ...rest);
    born('bakery', a);
    born('mill', b);
    born('quarry', c);
    stock(sim, { bread: 90, firewood: 90 });
    days(sim, 8);
    expect([a, b, c].filter((p) => atHome(sim, p)).length).toBe(3);
  });
});

describe('a master', () => {
  it('makes something to show for it, if they’re the first', () => {
    const { sim, b } = bench('mill');
    const [p, q] = atWork(sim, b.id) as [Settler, Settler];
    Object.assign(p, { trade: 'mill', skill: 0.999 });
    Object.assign(q, { trade: 'mill', skill: 0.5 });
    const { standing } = sim.s;
    sim.out.length = 0;
    wearOut(sim);
    expect(mastered(p)).toBe(true);
    expect(sim.s.shown).toEqual([{ of: 'mill', by: p.name, day: 0 }]);
    expect(sim.s.standing).toBe(standing + B.MASTER.standing);
    expect(sim.out).toContainEqual({ t: 'master', name: p.name, what: 'mill' });
    expect(plus(sim, 'mood')).toBe(ON_SHOW[0]!.add);
    // The second is only a very good miller.
    q.skill = 0.999;
    sim.out.length = 0;
    wearOut(sim);
    expect(count(sim, 'masters')).toBe(2);
    expect(sim.s.shown).toHaveLength(1);
    expect(sim.out).toHaveLength(0);
  });

  it('doesn’t have to share the evening with another', () => {
    const sim = game();
    const [a, b] = sim.s.settlers as [Settler, Settler];
    Object.assign(a, { trade: 'mill', skill: 1, job: null });
    Object.assign(b, { trade: 'farm', skill: 1, job: null });
    wearOut(sim);
    expect(sim.s.shown.map((m) => m.of)).toEqual(['mill']);
    wearOut(sim);
    wearOut(sim);
    expect(sim.s.shown.map((m) => m.of)).toEqual(['mill', 'farm']);
  });

  it('of something that makes nothing has nothing to show', () => {
    const { sim, b } = bench('tavern');
    Object.assign(atWork(sim, b.id)[0]!, { trade: 'tavern', skill: 1 });
    wearOut(sim);
    expect(sim.s.shown).toHaveLength(0);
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

  it('says what pulling something down would come to, full stores or empty, and that’s what it comes to', () => {
    for (const each of [0, 90, 1000]) {
      const sim = game();
      for (const what of ['mill', 'storehouse', 'weaver', 'cottage', 'tavern'] as const) built(sim, what);
      stock(sim, Object.fromEntries(GOOD_LIST.map((g) => [g.id, Math.min(each, sim.plan.room)])));
      for (const { id } of sim.s.buildings.filter((b) => b.what !== 'hall')) {
        const b = sim.plan.byId.get(id)!;
        const [said, { coin, stock: had }] = [remains(sim, b), structuredClone(sim.s)];
        ok(sim, { t: 'demolish', id });
        expect(sim.s.coin, b.what).toBeCloseTo(coin + said.marks, 9);
        for (const { id: g } of GOOD_LIST) expect(sim.s.stock[g] - had[g], `${g} from a ${b.what}, with ${each}`).toBeCloseTo((said.goods[g] ?? 0) - (said.lost[g] ?? 0), 9);
        if (each === 1000 && b.what === 'storehouse') expect(said.lost.stone).toBeGreaterThan(50);
      }
    }
  });

  it('starts with whichever of a trade has had least done to it, and is best placed', () => {
    const sim = game();
    const farms = Array.from({ length: 3 }, () => built(sim, 'farm'));
    expect(nextToImprove(sim, farms), 'before there’s a charter').toBeUndefined();
    sim.s.rank = 2;
    refresh(sim);
    // It doesn't wait for the money, so that somebody can be told what it would take.
    sim.s.coin = 0;
    const best = nextToImprove(sim, farms)!;
    expect(strength(sim, best)).toBe(Math.max(...farms.map((b) => strength(sim, b))));
    best.level = 2;
    refresh(sim);
    const next = nextToImprove(sim, farms)!;
    expect(next).not.toBe(best);
    next.todo = 1;
    expect(nextToImprove(sim, farms)!.level).toBe(1);
    expect(nextToImprove(sim, farms)).not.toBe(next);
    for (const b of farms) Object.assign(b, { level: B.LEVELS, todo: 0 });
    expect(nextToImprove(sim, farms)).toBeUndefined();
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
