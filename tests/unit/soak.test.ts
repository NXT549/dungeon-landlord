/** Whole games, start to finish, with every number checked every day. */
import { describe, expect, it } from 'vitest';
import { B, GOOD_IDS, SEASONS } from '../../src/data';
import { HEADING_IDS, create, priceOf, seasonNo, step, usualPrice, type Sim } from '../../src/sim';
import { play } from '../../tools/sim/bot';
import { broken, game, ok } from './helpers';

const YEAR = B.DAYS * 4;

interface Run {
  sim: Sim;
  /** Mean firewood and grain prices in a market you don't touch, by season. */
  prices: { firewood: number[]; grain: number[] };
  /** The lowest and highest home price of each good, against the usual one. */
  span: Record<string, [number, number]>;
  events: Set<string>;
  won: string | null;
}

/** Runs a game for so many years, checking it every single day. */
function run(sim: Sim, years: number, daily?: (sim: Sim) => void): Run {
  const prices = { firewood: [0, 0, 0, 0], grain: [0, 0, 0, 0] };
  const span: Run['span'] = Object.fromEntries(GOOD_IDS.map((g) => [g, [Infinity, 0]]));
  const events = new Set<string>();
  let won: string | null = null;
  let coin = sim.s.coin;
  let written = 0;
  const book = (): number => HEADING_IDS.reduce((n, h) => n + (sim.s.ledger.today[h] ?? 0), 0);
  for (let day = 0; day < years * YEAR && !sim.s.over; day++) {
    for (let h = 0; h < B.HOURS && !sim.s.over; h++) {
      const before = sim.s.ledger.today;
      step(sim);
      // The page has turned: what was written on the last one has to match what happened to the money.
      if (sim.s.ledger.today !== before) {
        const page = HEADING_IDS.reduce((n, k) => n + (before[k] ?? 0), 0);
        if (Math.abs(sim.s.coin - coin - (page - written) - book()) > 1e-6) throw new Error(`Day ${day}: the books are out by ${sim.s.coin - coin - page}`);
        coin = sim.s.coin;
        written = book();
      }
    }
    const fault = broken(sim);
    if (fault) throw new Error(`Day ${day}: ${fault}`);
    for (const e of sim.out) {
      events.add(e.t === 'event' ? e.id : e.t);
      if (e.t === 'won') won ??= e.how;
    }
    sim.out.length = 0;
    const season = seasonNo(sim.s.tick) % 4;
    for (const g of ['firewood', 'grain'] as const) prices[g][season]! += priceOf(sim, 'wether', g) / usualPrice('wether', g) / (years * B.DAYS);
    for (const g of GOOD_IDS) {
      const p = priceOf(sim, 'home', g) / usualPrice('home', g);
      span[g] = [Math.min(span[g]![0], p), Math.max(span[g]![1], p)];
    }
    daily?.(sim);
  }
  return { sim, prices, span, events, won };
}

/** Left alone, but with money in the bank and an order in for food and fuel, a colony should tick over for ever. */
function endowed(seed: number): Sim {
  const sim = game(seed);
  sim.s.coin = 25_000;
  for (const good of ['bread', 'fish', 'firewood'] as const) ok(sim, { t: 'order', good, order: { keep: 60, sell: false, buy: true } });
  return sim;
}

describe('five years of doing nothing', () => {
  it('stays sane on an allowance, while the seasons and the markets move round it', () => {
    const { sim, prices, span, events } = run(endowed(1), 5);
    expect(sim.s.over).toBeNull();
    expect(sim.s.tick).toBe(B.DAWN[0] - 1 + 5 * YEAR * B.HOURS);
    expect(sim.s.settlers.length).toBeGreaterThan(0);
    expect(sim.s.ledger.past).toHaveLength(20);
    // Firewood is dearest in winter and cheapest in summer. Grain is cheapest at the harvest.
    const [spring, summer, autumn, winter] = prices.firewood;
    expect(winter! / summer!).toBeGreaterThan(1.4);
    expect(Math.max(spring!, summer!, autumn!, winter!)).toBe(winter);
    expect(Math.min(...prices.grain)).toBe(prices.grain[SEASONS.indexOf('Autumn')]);
    for (const g of GOOD_IDS) {
      expect(span[g]![0]).toBeGreaterThanOrEqual(B.PRICE_MIN - 1e-9);
      expect(span[g]![1]).toBeLessThanOrEqual(B.PRICE_MAX + 1e-9);
      expect(span[g]![1] / span[g]![0], g).toBeGreaterThan(1.3);
    }
    expect(events.size).toBeGreaterThan(5);
  });

  it('ends in ruin without one', () => {
    for (const seed of [1, 2, 3]) {
      const { sim } = run(game(seed), 5);
      expect(sim.s.over).not.toBeNull();
      // Not at once, though: anybody can look away for a week.
      expect(sim.s.tick).toBeGreaterThan(20 * B.HOURS);
      expect(sim.s.tick).toBeLessThan(3 * YEAR * B.HOURS);
    }
  });
});

describe('somebody who knows what they’re doing', () => {
  // Ten years each. The bot is an ordinary player: see tools/sim/bot.ts.
  it.each([[1, 'fair'], [2, 'peppercorn'], [3, 'hard']] as const)('makes a town of seed %i on the %s lease', (seed, lease) => {
    const { sim, span, events, won } = run(create({ seed, lease, name: 'Bot' }), 10, (s) => play(s));
    expect(won).toBe('charter');
    expect(sim.s.over).toBeNull();
    expect(sim.s.rank).toBe(4);
    expect(sim.s.settlers.length).toBeGreaterThan(50);
    expect(sim.s.count.kept).toBeGreaterThan(5);
    expect(sim.s.count['made.bread']).toBeGreaterThan(1000);
    for (const e of ['built', 'joined', 'sold', 'visitor', 'back', 'kept', 'season', 'charter', 'goal']) expect(events.has(e), e).toBe(true);
    // Its own trade moves its own market.
    expect(Math.min(...GOOD_IDS.map((g) => span[g]![0]))).toBeLessThan(0.8);
  });

  it('gets the same game from the same seed, to the last decimal', () => {
    const [a, b] = [game(7), game(7)];
    for (const sim of [a, b]) run(sim, 2, (s) => play(s));
    expect(JSON.stringify(a.s)).toBe(JSON.stringify(b.s));
    const c = game(8);
    run(c, 2, (s) => play(s));
    expect(JSON.stringify(c.s)).not.toBe(JSON.stringify(a.s));
  });

  it('gets the same game however the hours are dealt out', () => {
    const [a, b] = [game(11), game(11)];
    step(a, 700);
    for (let i = 0; i < 100; i++) step(b, 7);
    expect(JSON.stringify(a.s)).toBe(JSON.stringify(b.s));
  });
});
