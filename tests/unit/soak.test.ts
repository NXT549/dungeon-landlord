/** Whole games with nobody at the desk, and with a beginner. Every number is checked every day: see run.ts. */
import { describe, expect, it } from 'vitest';
import { B, GOOD_IDS, SEASONS } from '../../src/data';
import { create, type Sim } from '../../src/sim';
import { follow } from '../../tools/sim/steward';
import { ok } from './helpers';
import { YEAR, run } from './run';

const game = (seed: number): Sim => create({ seed, lease: 'fair', name: 'Soak' });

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

describe('somebody who only does what the steward says', () => {
  // See tools/sim/steward.ts. This is a test of the list, and of the game being kind to people who follow it.
  it.each([[1, 'peppercorn'], [2, 'fair'], [3, 'fair'], [4, 'fair']] as const)('has a market town in four years, from seed %i on the %s lease', (seed, lease) => {
    let village = Infinity;
    const { sim } = run(create({ seed, lease, name: 'New' }), 4, (at) => {
      follow(at);
      if (at.s.rank >= 1) village = Math.min(village, at.s.tick / B.HOURS / YEAR);
    });
    expect(sim.s.over).toBeNull();
    // Within ten minutes, with hardly anybody lost on the way.
    expect(village).toBeLessThan(1.5);
    expect(sim.s.rank).toBeGreaterThanOrEqual(2);
    expect(sim.s.settlers.length).toBeGreaterThan(20);
    expect(sim.s.count.died ?? 0).toBeLessThan(6);
  });

  it('owns the place in eight, having kept to the list', () => {
    const { sim, won } = run(game(1), 8, follow);
    expect(won).toBe('charter');
    expect(sim.s.over).toBeNull();
    expect(sim.s.settlers.length).toBeGreaterThan(50);
  });
});
