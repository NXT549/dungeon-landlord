/** Plays a whole game and checks every number in it, every day (tools/sim/watch.ts), and makes a note of the markets on the way. */
import { B, GOOD_IDS } from '../../src/data';
import { priceOf, seasonNo, usualPrice, type Sim } from '../../src/sim';
import { watch } from '../../tools/sim/watch';

export const YEAR = B.DAYS * 4;

export interface Run {
  sim: Sim;
  /** Mean firewood and grain prices in a market you don't touch, by season. */
  prices: { firewood: number[]; grain: number[] };
  /** The lowest and highest home price of each good, against the usual one. */
  span: Record<string, [number, number]>;
  events: Set<string>;
  won: string | null;
}

/** Runs a game for so many years, checking it every single day. */
export function run(sim: Sim, years: number, daily?: (sim: Sim) => void): Run {
  const prices = { firewood: [0, 0, 0, 0], grain: [0, 0, 0, 0] };
  const span: Run['span'] = Object.fromEntries(GOOD_IDS.map((g) => [g, [Infinity, 0]]));
  const events = new Set<string>();
  let won: string | null = null;
  watch(sim, years * YEAR, () => {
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
  });
  return { sim, prices, span, events, won };
}
