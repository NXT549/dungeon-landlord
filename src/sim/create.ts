/** A new game: an island, a Hall, eight people and a lease. */
import { B, GOOD_IDS, LEASES, TOWN_IDS, type GoodId, type LeaseId } from '../data';
import { fits, raise } from './build';
import { refresh, survey } from './core';
import { NEXT } from './hex';
import { house } from './homes';
import { island } from './island';
import { netWorth } from './ledger';
import { openMarkets } from './market';
import { stranger } from './people';
import { between, seedStreams } from './rng';
import type { Flow, GameState, Sim } from './types';
import { shareOut, siting } from './work';

/** The version of GameState. Change its shape, and add a migration in save/. */
export const SAVE_VERSION = 1;

export interface NewGame {
  seed: number;
  lease: LeaseId;
  name: string;
}

export const noFlow = (): Flow => ({ made: 0, used: 0, bought: 0, sold: 0 });
export const perGood = <T>(of: (g: GoodId) => T): Record<GoodId, T> => Object.fromEntries(GOOD_IDS.map((g) => [g, of(g)])) as Record<GoodId, T>;

/** Wraps a state in what the rules need to run it. */
export const wake = (s: GameState): Sim => ({ s, out: [], plan: survey(s) });

export function create({ seed, lease, name }: NewGame): Sim {
  const rng = seedStreams(seed);
  const { land, hall } = island({ rng });
  const s: GameState = {
    v: SAVE_VERSION, seed, rng,
    // An hour before the first dawn.
    tick: B.DAWN[0] - 1,
    name, lease, land, buildings: [], settlers: [], next: 1, gate: 0,
    coin: LEASES[lease].marks,
    stock: perGood((g) => (B.STOCK as Partial<Record<GoodId, number>>)[g] ?? 0),
    wear: 0,
    orders: { tools: { keep: 2, sell: false, buy: true } },
    policy: { wage: B.WAGE.start, rent: B.RENT.start, toll: B.TOLL.start, tariff: B.TARIFF.start, provisions: 'full' },
    stalls: [null, null],
    markets: {} as GameState['markets'],
    prices: {} as GameState['prices'],
    goodwill: Object.fromEntries(TOWN_IDS.map((t) => [t, B.GOODWILL_START])) as GameState['goodwill'],
    visit: null,
    nextVisit: between({ rng }, 'road', B.VISIT.min, B.VISIT.max) * B.HOURS,
    caravans: [], contracts: [],
    nextOffer: B.OFFER.first * B.HOURS,
    loans: [], blacklist: 0, rank: 0, standing: B.STANDING, gifts: 0, events: [], coming: null, question: null,
    ledger: { today: {}, yesterday: {}, season: {}, past: [], coin: [LEASES[lease].marks], worth: [], people: [B.SETTLERS], mood: [60] },
    flows: perGood(noFlow),
    pace: perGood(noFlow),
    count: {}, goal: 0, broke: 0, over: null, won: null,
  };
  const sim = wake(s);
  raise(sim, 'hall', hall, 0);

  // The cottage goes beside the Hall, on ground nobody would farm, and off the water, where a fishery will want to be.
  const wet = (at: number): number => NEXT[at]!.filter((n) => land[n]!.t === 'water').length;
  const quays = land.map((_, at) => at).filter((at) => fits(sim, 'fishery', at).ok);
  const plots = NEXT[hall]!.filter((at) => fits(sim, 'cottage', at).ok && !(quays.length === 1 && at === quays[0]));
  plots.sort((a, b) => Number(land[a]!.t === 'soil') - Number(land[b]!.t === 'soil') || wet(a) - wet(b) || a - b);
  raise(sim, 'cottage', plots[0]!, 0);

  const woods = land.map((_, at) => at).filter((at) => land[at]!.own && land[at]!.t === 'forest');
  const good = (at: number): number => siting(sim, 'woodcutter', at) - sim.plan.walk[at]! * 0.05;
  raise(sim, 'woodcutter', woods.sort((a, b) => good(b) - good(a) || a - b)[0]!, 0);

  for (let i = 0; i < B.SETTLERS; i++) s.settlers.push({ ...stranger(s, 0), coin: B.SAVINGS });
  openMarkets(s);
  refresh(sim);
  house(sim);
  shareOut(sim);
  s.ledger.worth.push(netWorth(sim));
  return sim;
}
