/**
 * Every price in the game, at home and abroad.
 *
 * A market has some of each good in hand and a usual amount it likes to have. Short of that, the price climbs; long, it
 * falls, between a floor and a ceiling. Merchants bring more when it's dear and sell more when it's cheap, so left
 * alone it settles, and the season decides where.
 *
 * Buying and selling move the price as they go. What a trade costs is the area under the price from the stock before
 * to the stock after, so one big sale and fifty small ones come to the same.
 */
import { B, GOODS, GOOD_LIST, TOWNS, TOWN_IDS, type BuildingId, type GoodId, type GuildId, type MarketId, type Price } from '../data';
import { DUST, EMPTY, OK, clamp, entries, now, no, open, pay, put, space, take, tally } from './core';
import { times } from './force';
import { lower, num } from './format';
import { rnd } from './rng';
import type { GameState, Line, Result, Sim, Trade } from './types';
import { staffed } from './work';

const { PRICE_MIN: MIN, PRICE_MAX: MAX } = B;
export const MARKETS: readonly MarketId[] = ['home', ...TOWN_IDS];
const cents = (n: number): number => Math.round(n * 100) / 100;

/** What a market likes to have in hand. */
export const usualStock = (t: Trade): number => t.f * B.COVER;

/** The price against the usual one, with `s` in hand where `n` is usual. */
export const dearness = (s: number, n: number, e: number): number => (s <= 0 ? MAX : clamp((n / s) ** e, MIN, MAX));

/** The area under `dearness` from a stock of `a` to one of `b`. */
export function area(a: number, b: number, n: number, e: number): number {
  // Below `lo` the price is at its ceiling, and above `hi` at its floor.
  const lo = n * MAX ** (-1 / e);
  const hi = n * MIN ** (-1 / e);
  let sum = 0;
  if (a < lo) sum += MAX * (Math.min(b, lo) - a);
  if (b > hi) sum += MIN * (b - Math.max(a, hi));
  const from = Math.max(a, lo);
  const to = Math.min(b, hi);
  if (to > from) sum += (n ** e * (to ** (1 - e) - from ** (1 - e))) / (1 - e);
  return sum;
}

const trade = (sim: Sim, m: MarketId, g: GoodId): Trade => sim.s.markets[m][g];
/** What a good costs there when the market is neither short nor full. */
export const usualPrice = (m: MarketId, g: GoodId): number => GOODS[g].price * (m === 'home' ? 1 : (TOWNS[m].bias[g] ?? 1));

/** The going rate, between what merchants pay and what they ask, or what it would be with `more` in hand. */
export function priceOf(sim: Sim, m: MarketId, g: GoodId, more = 0): number {
  const t = trade(sim, m, g);
  return usualPrice(m, g) * dearness(t.s + more, usualStock(t), GOODS[g].elasticity);
}

/** The most they'll take, and the most they'll part with. */
export const canTake = (sim: Sim, m: MarketId, g: GoodId): number => Math.max(0, usualStock(trade(sim, m, g)) * B.GLUT - trade(sim, m, g).s);
export const canGive = (sim: Sim, m: MarketId, g: GoodId): number => Math.max(0, trade(sim, m, g).s * B.GIVES);

/** What the merchants keep, each way. Your own can be talked down. */
export const spread = (sim: Sim, m: MarketId, lines?: Line[]): number => B.SPREAD * (m === 'home' ? times(sim, 'cut', lines) : 1);

/** What they'd pay for `n`, all told. */
export function saleValue(sim: Sim, m: MarketId, g: GoodId, n: number): number {
  const t = trade(sim, m, g);
  return usualPrice(m, g) * area(t.s, t.s + n, usualStock(t), GOODS[g].elasticity) * (1 - spread(sim, m));
}

/** What they'd ask for `n`, all told. */
export function buyCost(sim: Sim, m: MarketId, g: GoodId, n: number): number {
  const t = trade(sim, m, g);
  return usualPrice(m, g) * area(Math.max(0, t.s - n), t.s, usualStock(t), GOODS[g].elasticity) * (1 + spread(sim, m));
}

/** How many `marks` would buy. Closes in on it, because the price moves. */
export function buyable(sim: Sim, m: MarketId, g: GoodId, marks: number): number {
  let lo = 0;
  let hi = canGive(sim, m, g);
  if (buyCost(sim, m, g, hi) <= marks) return hi;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (buyCost(sim, m, g, mid) <= marks) lo = mid;
    else hi = mid;
  }
  return lo;
}

export interface Shortfall {
  goods: [GoodId, number][];
  /** What your merchants want for the lot. */
  marks: number;
}

/** What you haven't got, out of what something takes. Null if you've got it all, or money alone won't put it right. */
export function shortfall(sim: Sim, price: Price): Shortfall | null {
  const { stock, coin } = sim.s;
  const goods = entries(price.goods)
    .map(([g, n]): [GoodId, number] => [g, n - Math.floor(stock[g] + DUST)])
    .filter(([, n]) => n > 0);
  if (goods.length === 0 || !goods.every(([g, n]) => n <= space(sim, g) && n <= canGive(sim, 'home', g))) return null;
  const marks = goods.reduce((sum, [g, n]) => sum + buyCost(sim, 'home', g, n), 0);
  return price.marks + marks <= coin ? { goods, marks } : null;
}

export const bring = (sim: Sim, m: MarketId, g: GoodId, n: number): void => void (trade(sim, m, g).s += n);
export const carry = (sim: Sim, m: MarketId, g: GoodId, n: number): void => void (trade(sim, m, g).s = Math.max(0, trade(sim, m, g).s - n));

// ---------------------------------------------------------------------------------------------
// Your own market
// ---------------------------------------------------------------------------------------------

export const hasSquare = (sim: Sim): boolean => sim.s.buildings.some((b) => b.what === 'market' && open(b));
/** Whether there's one with somebody in it. */
export const manned = (sim: Sim, what: BuildingId): boolean => sim.s.buildings.some((b) => b.what === what && staffed(sim, b));

/** How much your market gets through, against one of size 1. */
export function homeSize(sim: Sim, lines?: Line[]): number {
  const { settlers, policy } = sim.s;
  const people = B.HOME + settlers.length / B.HOME_PEOPLE;
  lines?.push({ text: `${settlers.length} settlers`, base: people });
  let size = people;
  if (!hasSquare(sim)) {
    size *= B.NO_SQUARE;
    lines?.push({ text: 'No market square', mul: B.NO_SQUARE });
  }
  const toll = 1 - B.TOLL.bite * policy.toll;
  size *= toll;
  if (policy.toll > 0) lines?.push({ text: `Toll of ${Math.round(policy.toll * 100)}%`, mul: toll });
  return size * times(sim, 'trade', lines);
}

export const stallsOf = (sim: Sim, guild: GuildId): number => (hasSquare(sim) ? sim.s.stalls.filter((g) => g === guild).length : 0);

/** What a stall pays a day. */
export function stallRent(sim: Sim, lines?: Line[]): number {
  lines?.push({ text: 'What the guilds agreed to', base: B.STALL_RENT });
  return B.STALL_RENT * times(sim, 'stalls', lines);
}

const homeFlow = (sim: Sim, g: GoodId): number => GOODS[g].flow * homeSize(sim) * (1 + B.STALL * stallsOf(sim, GOODS[g].guild));

/** Sells to the merchants. */
export function sell(sim: Sim, g: GoodId, n: number, auto = false): Result {
  const { stock } = sim.s;
  if (!(n > 0)) return no('That isn’t an amount.');
  if (stock[g] <= 0) return no(`There’s no ${lower(GOODS[g].name)} in the store.`);
  const qty = Math.min(n, stock[g], canTake(sim, 'home', g));
  if (qty <= 0) return no(`The merchants have all the ${lower(GOODS[g].name)} they can hold.`);
  const coin = saleValue(sim, 'home', g, qty);
  take(sim, g, qty, 'sold');
  bring(sim, 'home', g, qty);
  pay(sim, 'market', coin);
  tally(sim, `sold.${g}`, qty);
  tally(sim, 'sales');
  sim.out.push({ t: 'sold', good: g, qty, coin, auto });
  return OK;
}

/** Buys from them. */
export function buy(sim: Sim, g: GoodId, n: number, auto = false): Result {
  if (!(n > 0)) return no('That isn’t an amount.');
  if (sim.s.coin < 0) return no(EMPTY);
  if (space(sim, g) <= 0) return no('There’s no room for it in the stores.');
  const qty = Math.min(n, space(sim, g), canGive(sim, 'home', g));
  if (qty <= 0) return no(`The merchants have no ${lower(GOODS[g].name)} left.`);
  const coin = buyCost(sim, 'home', g, qty);
  if (coin > sim.s.coin) return no(`That costs ${num(Math.ceil(coin))} marks. You have ${num(Math.floor(sim.s.coin))}.`);
  put(sim, g, qty, 'bought');
  carry(sim, 'home', g, qty);
  pay(sim, 'goods', -coin);
  tally(sim, `bought.${g}`, qty);
  sim.out.push({ t: 'bought', good: g, qty, coin, auto });
  return OK;
}

/** Noon: whatever you've told the storekeeper to do without asking. */
export function standingOrders(sim: Sim): void {
  for (const { id: g, elasticity: e } of GOOD_LIST) {
    const o = sim.s.orders[g];
    if (!o) continue;
    const t = trade(sim, 'home', g);
    const n = usualStock(t);
    if (o.sell && sim.s.stock[g] >= o.keep + 1) {
      // Stop when the next one would fetch less than it should.
      const qty = Math.floor(Math.min(sim.s.stock[g] - o.keep, n * B.ORDER_SELL ** (-1 / e) - t.s));
      if (qty >= 1) sell(sim, g, qty, true);
    } else if (o.buy && sim.s.coin > 0 && sim.s.stock[g] <= o.keep - 1) {
      const qty = Math.floor(Math.min(o.keep - sim.s.stock[g], t.s - n * B.ORDER_BUY ** (-1 / e), buyable(sim, 'home', g, sim.s.coin)));
      if (qty >= 1) buy(sim, g, qty, true);
    }
  }
}

// ---------------------------------------------------------------------------------------------
// The merchants
// ---------------------------------------------------------------------------------------------

/** Goods that are scarcer everywhere because the town that makes them has shut its gates. */
function shutOut(sim: Sim, m: MarketId, g: GoodId): number {
  const shut = sim.s.events.find((h) => h.id === 'embargo')?.town;
  return shut && shut !== m && (TOWNS[shut].bias[g] ?? 1) < B.SHUT_OUT.cheap ? B.SHUT_OUT.comes : 1;
}

/** Midnight, in every market: goods arrive, goods are sold, and tomorrow's price is whatever is left. */
export function marketDay(sim: Sim): void {
  const { s } = sim;
  const season = now(sim);
  let turnover = 0;
  for (const m of MARKETS) {
    for (const def of GOOD_LIST) {
      const g = def.id;
      const t = trade(sim, m, g);
      // A market that's growing brings its stock with it, so growing doesn't move the price.
      const goal = m === 'home' ? homeFlow(sim, g) : def.flow * TOWNS[m].size;
      const f = t.f + (goal - t.f) * B.SETTLE;
      t.s *= f / t.f;
      t.f = f;
      t.d = t.d * B.DRIFT_KEEP + (rnd(s, 'market') * 2 - 1) * B.DRIFT * B.JUMPY[season];
      const n = usualStock(t);
      const r = dearness(t.s, n, def.elasticity);
      const into = f * def.supply[season] * times(sim, `supply.${g}`) * shutOut(sim, m, g) * r ** B.ANSWER * (1 - t.d);
      const wanted = f * def.demand[season] * times(sim, `demand.${g}`) * r ** -B.ANSWER * (1 + t.d);
      const out = Math.min(wanted, (t.s + into) * B.DRAIN);
      t.s = clamp(t.s + into - out, n * B.LEFT, n * B.GLUT);
      const price = priceOf(sim, m, g);
      if (m === 'home') turnover += out * price;
      const past = s.prices[m][g];
      past.push(cents(price));
      if (past.length > B.HISTORY) past.shift();
    }
  }
  pay(sim, 'toll', turnover * s.policy.toll);
  if (hasSquare(sim)) pay(sim, 'stalls', stallRent(sim) * s.stalls.filter(Boolean).length);
}

/** Opening stocks: what each market would settle at in spring, give or take. */
export function openMarkets(s: GameState): void {
  s.markets = Object.fromEntries(
    MARKETS.map((m) => [
      m,
      Object.fromEntries(
        GOOD_LIST.map((g) => {
          const size = m === 'home' ? (B.HOME + s.settlers.length / B.HOME_PEOPLE) * B.NO_SQUARE * (1 - B.TOLL.bite * s.policy.toll) : TOWNS[m].size;
          const f = g.flow * size;
          const settled = (g.demand[0] / g.supply[0]) ** (1 / (2 * B.ANSWER));
          const stock = f * B.COVER * settled ** (-1 / g.elasticity) * (B.OPENING.least + rnd(s, 'market') * B.OPENING.luck);
          return [g.id, { s: stock, f, d: 0 }];
        }),
      ),
    ]),
  ) as GameState['markets'];
  s.prices = Object.fromEntries(
    MARKETS.map((m) => [
      m,
      Object.fromEntries(
        GOOD_LIST.map(({ id: g, elasticity }) => {
          const t = s.markets[m][g];
          return [g, [cents(usualPrice(m, g) * dearness(t.s, usualStock(t), elasticity))]];
        }),
      ),
    ]),
  ) as unknown as GameState['prices'];
}

