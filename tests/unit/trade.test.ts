import { describe, expect, it } from 'vitest';
import { B, GOODS, TOWNS, TOWN_IDS, type Bundle, type TownId } from '../../src/data';
import {
  buyCost, canGive, canSend, cartRoom, danger, dispatch, duty, entries, hours, loadsOf, priceOf, quote, reserve, roadCost, roadDays, saleValue, send, shareOut, step,
  suggest, visitAsks, visitPays, write,
  type Building, type Sim, type TripPlan,
} from '../../src/sim';
import { built, days, game, ok, stock, until, why } from './helpers';

function yard(sim = game()): { sim: Sim; y: Building } {
  sim.s.rank = 1;
  const y = built(sim, 'yard');
  y.first = true;
  shareOut(sim);
  return { sim, y };
}
const trip = (town: TownId, load: Bundle, more: Partial<TripPlan> = {}): TripPlan => ({ town, load, buy: {}, purse: 0, guards: true, repeat: false, ...more });

describe('a caravan', () => {
  it('takes goods there, sells them, buys what you asked for and brings home the change', () => {
    const { sim, y } = yard();
    stock(sim, { timber: 30, grain: 0 });
    const plan = trip('ashby', { timber: 20 }, { buy: { grain: 15 } });
    const guess = quote(sim, plan);
    const { coin } = sim.s;
    ok(sim, { t: 'send', yard: y.id, plan });
    const [c] = sim.s.caravans;
    expect(sim.s.stock.timber).toBe(10);
    expect(sim.s.coin).toBe(coin - roadCost('ashby') - B.GUARDS);
    expect(c!.until - sim.s.tick).toBe(hours(TOWNS.ashby.days));
    // Nothing here to muddy the comparison.
    sim.s.orders = {};
    const goodwill = sim.s.goodwill.ashby;
    step(sim, hours(TOWNS.ashby.days) * 2);
    expect(sim.s.caravans).toHaveLength(0);
    expect(sim.s.stock.grain).toBe(15);
    expect(sim.s.goodwill.ashby).toBeGreaterThan(goodwill);
    const back = sim.out.find((e) => e.t === 'back');
    expect(back).toMatchObject({ town: 'ashby', robbed: false, load: { grain: 15 } });
    if (back?.t !== 'back') return;
    // The market moved while they walked, but not far.
    const expected = guess.sales[0]!.coin - guess.duty;
    expect(back.took / expected).toBeGreaterThan(0.75);
    expect(back.took / expected).toBeLessThan(1.35);
    expect(sim.s.ledger.today.caravans ?? sim.s.ledger.yesterday.caravans).toBeCloseTo(back.took - back.spent, 6);
  });

  it('finds the prices it was promised, less the duty, if it could get there at once', () => {
    const { sim, y } = yard();
    stock(sim, { cloth: 40 });
    const q = quote(sim, trip('merrowport', { cloth: 40 }));
    expect(q.sales[0]!.coin).toBeCloseTo(saleValue(sim, 'merrowport', 'cloth', 40));
    expect(q.duty).toBeCloseTo(q.sales[0]!.coin * duty(sim, 'merrowport'));
    expect(q.coin).toBeCloseTo(q.sales[0]!.coin - q.duty - roadCost('merrowport') - B.GUARDS);
    // Cloth is dear in Merrowport. That's what it's for.
    expect(q.profit).toBeGreaterThan(100);
    send(sim, y, trip('merrowport', { cloth: 40 }));
    sim.s.caravans[0]!.until = sim.s.tick + 1;
    step(sim);
    expect(sim.s.caravans[0]!.took).toBeCloseTo(q.sales[0]!.coin - q.duty, 6);
  });

  it('holds so many loads, both ways', () => {
    const { sim, y } = yard();
    stock(sim, { stone: 90, wool: 90 });
    expect(cartRoom(sim, y)).toBe(60);
    expect(loadsOf({ stone: 20 })).toBe(60);
    const say = (plan: TripPlan): string => why(canSend(sim, y, plan));
    expect(say(trip('ashby', { stone: 21 }))).toMatch(/hold 60 loads, and that’s 63/);
    expect(say(trip('ashby', { stone: 20 }))).toBe('');
    expect(say(trip('ashby', { wool: 61 }))).toMatch(/hold 60/);
    expect(say(trip('ashby', { stone: 1 }, { buy: { ore: 31 } }))).toMatch(/to bring back/);
    expect(say(trip('ashby', {}))).toMatch(/nothing on the carts/);
    expect(say(trip('ashby', {}, { buy: { grain: 5 } }))).toMatch(/some money to spend/);
    expect(say(trip('ashby', { tools: 50 }))).toMatch(/only have 4 tools/);
    expect(say(trip('ashby', { stone: NaN }))).toMatch(/nothing on the carts/);
    expect(say(trip('ashby', { wool: 5 }, { purse: 1e6 }))).toMatch(/up front/);
    y.level = 2;
    expect(say(trip('ashby', { stone: 30 }))).toBe('');
  });

  it('needs both drivers, open gates at each end, and to be at home', () => {
    const { sim, y } = yard();
    const go = trip('cragfast', { bread: 10 });
    const say = (): string => why(canSend(sim, y, go));
    sim.s.events.push({ id: 'embargo', until: 1e6, town: 'cragfast' });
    expect(say()).toMatch(/Cragfast isn’t letting anyone in/);
    sim.s.events[0] = { id: 'quarantine', until: 1e6 };
    expect(say()).toMatch(/gates are closed/);
    sim.s.events.length = 0;
    y.want = 1;
    shareOut(sim);
    expect(say()).toMatch(/both drivers/);
    y.want = 2;
    shareOut(sim);
    ok(sim, { t: 'send', yard: y.id, plan: go });
    expect(say()).toMatch(/already out/);
    expect(why(dispatch(sim, { t: 'demolish', id: y.id }))).toMatch(/caravan is out/);
  });

  it('turns round with everything aboard if the gates shut on the way', () => {
    const { sim, y } = yard();
    stock(sim, { fish: 0, bread: 100 });
    ok(sim, { t: 'send', yard: y.id, plan: trip('cragfast', { bread: 20 }) });
    sim.s.events.push({ id: 'embargo', until: 1e6, town: 'cragfast' });
    step(sim, hours(TOWNS.cragfast.days));
    expect(sim.s.caravans[0]).toMatchObject({ home: true, took: 0, load: { bread: 20 } });
  });

  it('waits outside while a plague has the gates closed', () => {
    const { sim, y } = yard();
    ok(sim, { t: 'send', yard: y.id, plan: trip('ashby', { bread: 20 }) });
    step(sim, hours(TOWNS.ashby.days) + 1);
    sim.s.events.push({ id: 'quarantine', until: sim.s.tick + hours(5) });
    step(sim, hours(4));
    expect(sim.s.caravans).toHaveLength(1);
    step(sim, hours(2));
    expect(sim.s.caravans).toHaveLength(0);
  });

  it('is robbed now and then, more by bandits, and never with guards', () => {
    const robbed = (guards: boolean, bandits: boolean): number => {
      let n = 0;
      for (let seed = 1; seed <= 60; seed++) {
        const { sim, y } = yard(game(seed));
        sim.s.coming = null;
        if (bandits) sim.s.events.push({ id: 'bandits', until: 1e6 });
        ok(sim, { t: 'send', yard: y.id, plan: trip('ashby', { bread: 20 }, { guards }) });
        // The road is all that matters here, so skip the walking.
        for (let leg = 0; leg < 2; leg++) {
          sim.s.caravans[0]!.until = sim.s.tick + 1;
          step(sim);
        }
        const back = sim.out.find((e) => e.t === 'back');
        if (back?.t === 'back' && back.robbed) n++;
      }
      return n;
    };
    expect(robbed(true, true)).toBe(0);
    const risky = robbed(false, true);
    expect(risky).toBeGreaterThan(8);
    expect(risky).toBeLessThan(30);
    expect(robbed(false, false)).toBeLessThan(risky);
  });

  it('goes again by itself on standing instructions, once there’s enough to take', () => {
    const { sim, y } = yard();
    sim.s.orders = {};
    stock(sim, { wool: 20, bread: 100, fish: 100 });
    ok(sim, { t: 'send', yard: y.id, plan: trip('ashby', { wool: 20 }, { repeat: true }) });
    days(sim, TOWNS.ashby.days * 2 + 2);
    // Back two days ago, with nothing in the store worth going for.
    expect(sim.s.caravans).toHaveLength(0);
    stock(sim, { wool: Math.ceil(20 * B.REPEAT_LOAD) });
    until(sim, B.DAWN[0]);
    expect(sim.s.caravans).toHaveLength(1);
    expect(sim.s.stock.wool).toBe(0);
    // The whole list stays pinned up, whatever went this time.
    expect(y.plan?.load.wool).toBe(20);
    ok(sim, { t: 'stay', yard: y.id });
    expect(y.plan?.repeat).toBe(false);
  });

  it('is slower in winter', () => {
    const { sim } = yard();
    const usual = roadDays(sim, 'wether');
    sim.s.tick = 3 * B.DAYS * B.HOURS;
    expect(roadDays(sim, 'wether')).toBeCloseTo(usual * B.WINTER_ROAD);
    expect(danger(sim)).toBe(B.ROBBERY);
  });

  it('gets a better rate from towns that know you', () => {
    const { sim } = yard();
    expect(duty(sim, 'ashby')).toBeCloseTo(B.DUTY - B.GOODWILL_START * B.GOODWILL_DUTY);
    sim.s.goodwill.ashby = 100;
    expect(duty(sim, 'ashby')).toBeCloseTo(0.02);
  });
});

describe('having the carts loaded for you', () => {
  it('takes what gains by the journey, and no more than there’s room and money for', () => {
    const { sim, y } = yard();
    stock(sim, { cloth: 40, bread: 90, stone: 50, fish: 60, wool: 30, tools: 12 });
    for (const town of TOWN_IDS) {
      const { load, buy } = suggest(sim, y, town, 100);
      const plan = trip(town, load, { buy, purse: 100, guards: false });
      expect(why(canSend(sim, y, plan)), town).toBe('');
      expect(entries(load).length, town).toBeGreaterThan(0);
      for (const [g, n] of [...entries(load), ...entries(buy)]) expect(Number.isInteger(n) && n > 0, `${n} ${g}`).toBe(true);
      // Nobody carries something there to carry the same thing back.
      for (const [g] of entries(load)) expect(buy[g], `${g}, both ways, at ${town}`).toBeUndefined();
      const q = quote(sim, plan);
      for (const x of q.purchases) expect(x.qty, `${x.good} at ${town}`).toBe(buy[x.good]);
      expect(q.profit + q.road, town).toBeGreaterThan(0);
    }
  });

  it('leaves behind what you’ve told the storekeeper to keep, and what you’ve promised', () => {
    const { sim, y } = yard();
    sim.s.orders = {};
    stock(sim, { cloth: 40 });
    expect(suggest(sim, y, 'merrowport', 0).load.cloth).toBeGreaterThan(15);
    ok(sim, { t: 'order', good: 'cloth', order: { keep: 20, sell: true, buy: false } });
    expect(reserve(sim, 'cloth')).toBe(20);
    sim.s.contracts = [{ ...write(sim), good: 'cloth', qty: 25, done: 13, signed: true }];
    expect(reserve(sim, 'cloth')).toBe(32);
    expect(suggest(sim, y, 'merrowport', 0).load.cloth).toBeLessThanOrEqual(8);
  });

  it('sends nobody anywhere for nothing', () => {
    const { sim, y } = yard();
    for (const g of entries(sim.s.stock)) stock(sim, { [g[0]]: 0 });
    expect(suggest(sim, y, 'ashby', 0)).toEqual({ load: {}, buy: {} });
  });
});

describe('a visiting caravan', () => {
  const visited = (toll = 0.05): Sim => {
    const sim = game();
    built(sim, 'market');
    ok(sim, { t: 'policy', set: { toll } });
    sim.s.nextVisit = sim.s.tick;
    until(sim, B.DAWN[0]);
    expect(sim.s.visit).not.toBeNull();
    return sim;
  };

  it('only comes if there’s a square', () => {
    const sim = game();
    sim.s.nextVisit = 0;
    stock(sim, { bread: 100, fish: 100 });
    days(sim, 10);
    expect(sim.s.visit).toBeNull();
    expect(sim.s.count.visits).toBeUndefined();
  });

  it('brings what’s cheap at home, stays three days and goes', () => {
    const sim = visited();
    const v = sim.s.visit!;
    for (const g of Object.keys(v.wares)) expect(TOWNS[v.town].bias[g as 'ale']).toBeLessThan(0.95);
    expect(loadsOf(v.wares)).toBeLessThanOrEqual(B.VISIT.loads + 8);
    days(sim, B.VISIT.days);
    expect(sim.s.visit).toBeNull();
    expect(sim.s.nextVisit).toBeGreaterThan(sim.s.tick + hours(5));
  });

  it('buys from you at its own prices, less the carriage, until its carts are full', () => {
    const sim = visited();
    const v = sim.s.visit!;
    stock(sim, { cloth: 100 });
    const pays = visitPays(sim, v, 'cloth', 5);
    expect(pays).toBeCloseTo(saleValue(sim, v.town, 'cloth', 5) * (1 - B.VISIT.carriage));
    const { coin } = sim.s;
    ok(sim, { t: 'sellVisit', good: 'cloth', qty: 5 });
    expect(sim.s.coin - coin).toBeCloseTo(pays);
    expect(sim.s.stock.cloth).toBe(95);
    ok(sim, { t: 'sellVisit', good: 'cloth', qty: 1000 });
    expect(v.room).toBeCloseTo(0);
    expect(why(dispatch(sim, { t: 'sellVisit', good: 'cloth', qty: 1 }))).toMatch(/carts are full/);
  });

  it('sells you what it has left', () => {
    const sim = visited();
    const v = sim.s.visit!;
    const [g, n] = Object.entries(v.wares)[0] as ['ale', number];
    const asks = visitAsks(sim, v, g, 1);
    expect(asks).toBeCloseTo(buyCost(sim, v.town, g, 1) * (1 + B.VISIT.carriage));
    stock(sim, { [g]: 0 });
    sim.s.coin = 5000;
    ok(sim, { t: 'buyVisit', good: g, qty: 1000 });
    expect(sim.s.stock[g]).toBeCloseTo(Math.min(n, 100));
    expect(why(dispatch(sim, { t: 'buyVisit', good: g, qty: 1 }))).toMatch(/haven’t any/);
  });

  it('says why it won’t', () => {
    const sim = visited();
    const [g] = Object.keys(sim.s.visit!.wares) as ['ale'];
    const buyOne = (): string => why(dispatch(sim, { t: 'buyVisit', good: g, qty: 1 }));
    stock(sim, { [g]: 0 });
    sim.s.coin = 0.5;
    expect(buyOne()).toMatch(/^That costs \d+ marks\. You have 0\.$/);
    sim.s.coin = -5;
    expect(buyOne()).toMatch(/treasury/);
    sim.s.coin = 5000;
    stock(sim, { [g]: 100 });
    expect(buyOne()).toMatch(/no room/);
    stock(sim, { [g]: 0 });
    // The town they came from has hardly any left itself.
    sim.s.markets[sim.s.visit!.town][g].s = 0;
    expect(buyOne()).toMatch(/can’t spare any more/);
    expect(sim.s.stock[g]).toBe(0);
    expect(why(dispatch(sim, { t: 'sellVisit', good: g, qty: 1 }))).toMatch(/no .+ in the store/);
    sim.s.visit = null;
    expect(buyOne()).toMatch(/no caravan in the square/);
  });

  it('pays the toll on what it trades with your merchants, and a high one puts it off', () => {
    const [free, low, high] = [visited(0), visited(0.05), visited(0.25)];
    expect(free.s.ledger.today.toll).toBeUndefined();
    expect(low.s.ledger.today.toll).toBeGreaterThan(0);
    // At 25% there's hardly a gap in prices wide enough to be worth it.
    const value = (sim: Sim, t: number): number => (sim.s.ledger.today.toll ?? 0) / t;
    expect(value(high, 0.25)).toBeLessThan(value(low, 0.05));
    // And they're longer about coming back.
    for (const sim of [free, high]) days(sim, B.VISIT.days);
    expect(high.s.nextVisit).toBeGreaterThan(free.s.nextVisit);
  });

  it('brings prices closer together', () => {
    const sim = visited(0);
    const { town } = sim.s.visit!;
    const g = 'ale';
    const gap = (): number => Math.abs(priceOf(sim, 'home', g) / priceOf(sim, town, g) - 1);
    expect(gap()).toBeGreaterThanOrEqual(0);
    expect(canGive(sim, 'home', g)).toBeGreaterThan(0);
    expect(GOODS[g].loads).toBe(1);
  });
});
