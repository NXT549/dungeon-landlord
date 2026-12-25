import { describe, expect, it } from 'vitest';
import { B, GOODS, GOOD_LIST, TOWNS, TOWN_IDS } from '../../src/data';
import {
  MARKETS, afford, another, area, bring, buyCost, buyable, canGive, canTake, dearness, dispatch, homeSize, marketDay, priceOf, saleValue, shortfall, step, usualPrice, usualStock,
} from '../../src/sim';
import { built, days, game, ok, stock, why } from './helpers';

describe('a price', () => {
  it('is the usual one when a market has its usual stock', () => {
    for (const { elasticity } of GOOD_LIST) expect(dearness(50, 50, elasticity)).toBe(1);
  });

  it('rises as stock falls, and never leaves its bounds', () => {
    for (const { elasticity: e } of GOOD_LIST) {
      let last = Infinity;
      for (const s of [0, 0.001, 1, 10, 50, 100, 500, 1e6]) {
        const p = dearness(s, 50, e);
        expect(p).toBeLessThanOrEqual(last);
        expect(p).toBeGreaterThanOrEqual(B.PRICE_MIN);
        expect(p).toBeLessThanOrEqual(B.PRICE_MAX);
        last = p;
      }
      expect(dearness(0, 50, e)).toBe(B.PRICE_MAX);
      expect(dearness(1e6, 50, e)).toBe(B.PRICE_MIN);
    }
  });

  it('answers harder for goods people can’t put off buying', () => {
    // The same shortage: half the usual stock.
    expect(dearness(25, 50, GOODS.bread.elasticity)).toBeGreaterThan(dearness(25, 50, GOODS.cloth.elasticity));
  });

  it('leans the way each town does', () => {
    const { s } = game();
    for (const t of TOWN_IDS) for (const g of GOOD_LIST) expect(usualPrice(t, g.id)).toBeCloseTo(g.price * (TOWNS[t].bias[g.id] ?? 1));
    expect(s.prices.cragfast.ore[0]).toBeLessThan(s.prices.merrowport.ore[0]!);
  });
});

describe('a trade', () => {
  it('costs the area under the price, worked out exactly', () => {
    for (const { elasticity: e } of GOOD_LIST) {
      // Through the ceiling, the curve and the floor.
      for (const [a, b] of [[0, 5], [2, 60], [30, 400], [0, 2000], [700, 900]] as const) {
        const parts = 20_000;
        let sum = 0;
        for (let i = 0; i < parts; i++) sum += (dearness(a + ((i + 0.5) * (b - a)) / parts, 50, e) * (b - a)) / parts;
        expect(area(a, b, 50, e)).toBeCloseTo(sum, 1);
      }
    }
  });

  it('comes to the same in one go or in thirty', () => {
    const [one, many] = [game(), game()];
    ok(one, { t: 'sell', good: 'timber', qty: 30 });
    for (let i = 0; i < 30; i++) ok(many, { t: 'sell', good: 'timber', qty: 1 });
    expect(many.s.coin).toBeCloseTo(one.s.coin, 6);
    expect(many.s.markets.home.timber.s).toBeCloseTo(one.s.markets.home.timber.s, 6);
  });

  it('moves the price against whoever is trading', () => {
    const sim = game();
    stock(sim, { timber: 60 });
    const before = priceOf(sim, 'home', 'timber');
    ok(sim, { t: 'sell', good: 'timber', qty: 30 });
    const after = priceOf(sim, 'home', 'timber');
    expect(after).toBeLessThan(before);
    ok(sim, { t: 'buy', good: 'timber', qty: 30 });
    expect(priceOf(sim, 'home', 'timber')).toBeCloseTo(before, 6);
  });

  it('can say what the next one will fetch before the first is sold', () => {
    const sim = game();
    stock(sim, { timber: 60 });
    const [after, before] = [priceOf(sim, 'home', 'timber', 30), priceOf(sim, 'home', 'timber')];
    ok(sim, { t: 'sell', good: 'timber', qty: 30 });
    expect(priceOf(sim, 'home', 'timber')).toBeCloseTo(after, 9);
    expect(priceOf(sim, 'home', 'timber', -30)).toBeCloseTo(before, 9);
  });

  it('always loses money there and back again', () => {
    const sim = game();
    const coin = sim.s.coin;
    ok(sim, { t: 'buy', good: 'timber', qty: 5 });
    expect(sim.s.stock.timber).toBe(B.STOCK.timber + 5);
    ok(sim, { t: 'sell', good: 'timber', qty: 5 });
    expect(sim.s.coin).toBeLessThan(coin);
  });

  it('is refused in words when it can’t be done', () => {
    const sim = game();
    expect(why(dispatch(sim, { t: 'sell', good: 'wool', qty: 5 }))).toMatch(/no wool in the store/);
    expect(why(dispatch(sim, { t: 'sell', good: 'timber', qty: NaN }))).toMatch(/isn’t an amount/);
    expect(why(dispatch(sim, { t: 'sell', good: 'timber', qty: -5 }))).toMatch(/isn’t an amount/);
    sim.s.coin = 1;
    expect(why(dispatch(sim, { t: 'buy', good: 'tools', qty: 1 }))).toMatch(/You have 1/);
    sim.s.coin = -1;
    expect(why(dispatch(sim, { t: 'buy', good: 'tools', qty: 1 }))).toMatch(/treasury is empty/);
  });

  it('can’t empty a market or fill it for ever', () => {
    const sim = game();
    sim.s.coin = 1e6;
    ok(sim, { t: 'buy', good: 'bread', qty: 1e5 });
    expect(sim.s.markets.home.bread.s).toBeGreaterThan(0);
    expect(priceOf(sim, 'home', 'bread')).toBeLessThanOrEqual(GOODS.bread.price * B.PRICE_MAX);
    bring(sim, 'home', 'wool', canTake(sim, 'home', 'wool'));
    stock(sim, { wool: 5 });
    expect(why(dispatch(sim, { t: 'sell', good: 'wool', qty: 5 }))).toMatch(/all the wool they can hold/);
    expect(priceOf(sim, 'home', 'wool')).toBeCloseTo(GOODS.wool.price * B.PRICE_MIN);
  });

  it('knows how much a purse will buy', () => {
    const sim = game();
    const n = buyable(sim, 'ashby', 'grain', 40);
    expect(buyCost(sim, 'ashby', 'grain', n)).toBeCloseTo(40, 3);
    expect(buyable(sim, 'ashby', 'grain', 1e9)).toBe(canGive(sim, 'ashby', 'grain'));
  });
});

describe('something you’re short of', () => {
  it('comes to what the merchants want for it, and then you aren’t', () => {
    const sim = game();
    sim.s.coin = 500;
    stock(sim, { timber: 6.4, stone: 8, cloth: 9 });
    const price = { marks: 100, goods: { timber: 10, stone: 12, cloth: 2 } };
    const short = shortfall(sim, price)!;
    expect(short.goods).toEqual([['timber', 4], ['stone', 4]]);
    for (const [good, qty] of short.goods) ok(sim, { t: 'buy', good, qty });
    expect(sim.s.coin).toBeCloseTo(500 - short.marks, 9);
    expect(afford(sim, price.marks, price.goods).ok).toBe(true);
    expect(shortfall(sim, price)).toBeNull();
  });

  it('isn’t offered if you couldn’t pay for both, or there isn’t that much, or there’s nowhere to put it', () => {
    const sim = game();
    stock(sim, { timber: 0 });
    const price = { marks: 100, goods: { timber: 5 } };
    const both = 100 + buyCost(sim, 'home', 'timber', 5);
    sim.s.coin = both - 0.1;
    expect(shortfall(sim, price)).toBeNull();
    sim.s.coin = both + 0.1;
    expect(shortfall(sim, price)).not.toBeNull();
    sim.s.coin = 1e6;
    expect(shortfall(sim, { marks: 0, goods: { timber: Math.ceil(canGive(sim, 'home', 'timber')) + 1 } })).toBeNull();
    expect(shortfall(sim, { marks: 0, goods: { timber: sim.plan.room + 1 } })).toBeNull();
  });

  it('doesn’t stop you putting up another, unless one’s enough or there’s no paying for it', () => {
    const sim = game();
    sim.s.coin = 5000;
    stock(sim, { timber: 5 });
    expect(another(sim, 'cottage')).toBe(true);
    expect(another(sim, 'mine')).toBe(false);
    // The merchants don't carry enough for a whole one yet.
    stock(sim, { timber: 0 });
    expect(another(sim, 'cottage')).toBe(false);
    stock(sim, { timber: 100, stone: 100 });
    expect(another(sim, 'market')).toBe(true);
    built(sim, 'market');
    expect(another(sim, 'market')).toBe(false);
    sim.s.coin = 10;
    expect(another(sim, 'cottage')).toBe(false);
  });
});

describe('a market left alone', () => {
  it('brings a shortage and a glut back to about the usual price', () => {
    const sim = game();
    const { ashby } = sim.s.markets;
    // Stone and ore have the same season all year in Ashby, give or take, so nothing else is pulling on them.
    ashby.stone.s = 1;
    ashby.wool.s = usualStock(ashby.wool) * 5;
    expect(priceOf(sim, 'ashby', 'stone') / usualPrice('ashby', 'stone')).toBe(B.PRICE_MAX);
    for (let i = 0; i < 40; i++) marketDay(sim);
    for (const g of ['stone', 'wool'] as const) {
      expect(priceOf(sim, 'ashby', g) / usualPrice('ashby', g)).toBeGreaterThan(0.6);
      expect(priceOf(sim, 'ashby', g) / usualPrice('ashby', g)).toBeLessThan(1.6);
    }
  });

  it('drifts, but never past its bounds, for ten years', () => {
    const sim = game(3);
    let moved = 0;
    for (let i = 0; i < 480; i++) {
      const was = priceOf(sim, 'home', 'tools');
      sim.s.tick += B.HOURS;
      marketDay(sim);
      if (priceOf(sim, 'home', 'tools') !== was) moved++;
      for (const m of MARKETS) {
        for (const g of GOOD_LIST) {
          const r = priceOf(sim, m, g.id) / usualPrice(m, g.id);
          expect(r >= B.PRICE_MIN - 1e-9 && r <= B.PRICE_MAX + 1e-9).toBe(true);
        }
      }
    }
    expect(moved).toBeGreaterThan(400);
    expect(sim.s.prices.home.tools).toHaveLength(B.HISTORY);
  });

  it('charges more for firewood in winter and for grain before the harvest', () => {
    const mean: Record<string, number[]> = { firewood: [0, 0, 0, 0], grain: [0, 0, 0, 0] };
    for (const seed of [1, 2, 3]) {
      const sim = game(seed);
      for (let day = 0; day < 144; day++) {
        sim.s.tick += B.HOURS;
        marketDay(sim);
        for (const g of ['firewood', 'grain'] as const) mean[g]![Math.floor(day / 12) % 4]! += priceOf(sim, 'wether', g) / 108;
      }
    }
    const [, summer, , winter] = mean.firewood!;
    expect(winter! / summer!).toBeGreaterThan(1.4);
    const [spring, , autumn] = mean.grain!;
    expect(spring! / autumn!).toBeGreaterThan(1.2);
  });

  it('shows a town that sells to it what an embargo costs', () => {
    const [shut, free] = [game(5), game(5)];
    shut.s.events.push({ id: 'embargo', until: 1e6, town: 'cragfast' });
    for (let i = 0; i < 12; i++) {
      marketDay(shut);
      marketDay(free);
    }
    // Cragfast is where the ore comes from. In Cragfast itself there's plenty.
    expect(priceOf(shut, 'home', 'ore')).toBeGreaterThan(priceOf(free, 'home', 'ore') * 1.1);
    expect(priceOf(shut, 'cragfast', 'ore')).toBeCloseTo(priceOf(free, 'cragfast', 'ore'));
  });
});

describe('your own market', () => {
  it('gets bigger with a square and settlers, and smaller with a toll, without the price jumping', () => {
    const sim = game();
    const small = homeSize(sim);
    built(sim, 'market');
    expect(homeSize(sim)).toBeCloseTo(small / B.NO_SQUARE);
    const was = GOOD_LIST.map((g) => priceOf(sim, 'home', g.id));
    marketDay(sim);
    GOOD_LIST.forEach((g, i) => expect(Math.abs(priceOf(sim, 'home', g.id) / was[i]! - 1)).toBeLessThan(0.2));
    ok(sim, { t: 'policy', set: { toll: 0.2 } });
    expect(homeSize(sim)).toBeLessThan(small / B.NO_SQUARE);
  });

  it('takes a toll on what merchants sell', () => {
    const sim = game();
    ok(sim, { t: 'policy', set: { toll: 0 } });
    marketDay(sim);
    expect(sim.s.ledger.today.toll).toBeUndefined();
    ok(sim, { t: 'policy', set: { toll: 0.1 } });
    marketDay(sim);
    expect(sim.s.ledger.today.toll).toBeGreaterThan(0);
  });

  it('turns over more of a guild’s goods when they have a stall', () => {
    const sim = game();
    built(sim, 'market');
    ok(sim, { t: 'stall', n: 0, guild: 'drapers' });
    for (let i = 0; i < 30; i++) marketDay(sim);
    const { cloth, timber } = sim.s.markets.home;
    expect(cloth.f / GOODS.cloth.flow / (timber.f / GOODS.timber.flow)).toBeCloseTo(1 + B.STALL, 2);
    expect(sim.s.ledger.today.stalls).toBeCloseTo(30 * B.STALL_RENT);
    expect(why(dispatch(sim, { t: 'stall', n: 3, guild: 'smiths' }))).toMatch(/doesn’t stretch/);
  });

  it('follows standing orders at noon', () => {
    const sim = game();
    stock(sim, { timber: 50, tools: 0 });
    ok(sim, { t: 'order', good: 'timber', order: { keep: 30, sell: true, buy: false } });
    ok(sim, { t: 'order', good: 'tools', order: { keep: 1, sell: false, buy: true } });
    step(sim, 12);
    expect(sim.s.count['sold.timber']).toBeGreaterThan(0);
    expect(sim.s.stock.timber).toBeGreaterThanOrEqual(30);
    // It stops selling before the price gets silly.
    expect(priceOf(sim, 'home', 'timber')).toBeGreaterThanOrEqual(GOODS.timber.price * B.ORDER_SELL - 0.01);
    ok(sim, { t: 'order', good: 'timber', order: null });
    expect(sim.s.orders.timber).toBeUndefined();
  });

  it('pays more for the first than for the last', () => {
    const sim = game();
    expect(saleValue(sim, 'home', 'stone', 1) * 20).toBeGreaterThan(saleValue(sim, 'home', 'stone', 20));
    days(sim, 1);
  });
});
