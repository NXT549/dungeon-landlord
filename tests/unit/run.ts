/** Plays a whole game and checks every number in it, every day. */
import { B, GOOD_IDS } from '../../src/data';
import { HEADING_IDS, priceOf, seasonNo, step, usualPrice, type Sim } from '../../src/sim';
import { wrong } from '../../src/sim/save';
import { broken } from './helpers';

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
    // Every day of it has to be something the game would open again.
    const fault = broken(sim) ?? wrong(sim.s);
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
