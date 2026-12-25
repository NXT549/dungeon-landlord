/** Caravans: yours going out, and other people's coming in. */
import { B, BUILDINGS, GOODS, GOOD_LIST, TOWNS, TOWN_IDS, type Bundle, type GoodId, type TownId } from '../data';
import { EMPTY, OK, clamp, entries, going, hours, no, now, open, pay, put, space, take, tally } from './core';
import { signed } from './crown';
import { plus, times } from './force';
import { lower, num } from './format';
import { bring, buyCost, buyable, canGive, canTake, carry, hasSquare, priceOf, saleValue } from './market';
import { between, chance, pick } from './rng';
import type { Building, Caravan, Line, Result, Sim, TripPlan, Visit } from './types';
import { atWork } from './work';

// ---------------------------------------------------------------------------------------------
// Yours
// ---------------------------------------------------------------------------------------------

export const loadsOf = (b: Bundle): number => entries(b).reduce((n, [g, qty]) => n + qty * GOODS[g].loads, 0);
/** What a yard's carts will carry. */
export function cartRoom(sim: Sim, yard: Building | undefined, lines?: Line[]): number {
  const base = B.CARAVAN_LOADS + B.CARAVAN_IMPROVE * Math.max(0, (yard?.level ?? 1) - 1);
  lines?.push({ text: 'The carts', base });
  return Math.round(base * times(sim, 'loads', lines));
}
/** Days there, at today's rate of going. */
export function roadDays(sim: Sim, town: TownId, lines?: Line[]): number {
  const winter = now(sim) === 3 ? B.WINTER_ROAD : 1;
  lines?.push({ text: 'On a good road', base: TOWNS[town].days });
  if (winter !== 1) lines?.push({ text: 'Winter', mul: winter });
  return TOWNS[town].days * winter * times(sim, 'road', lines);
}
/** Feeding the drivers and the mule, there and back. */
export const roadCost = (town: TownId): number => TOWNS[town].days * 2 * B.CARAVAN_DAY;
/** The town's share of whatever you sell there. It goes easier on people it knows. */
export function duty(sim: Sim, town: TownId, lines?: Line[]): number {
  const known = Math.min(B.DUTY, B.GOODWILL_DUTY * sim.s.goodwill[town]);
  lines?.push({ text: 'For strangers', base: B.DUTY });
  if (known > 0) lines?.push({ text: 'They know you', add: -known });
  return (B.DUTY - known) * times(sim, 'duty', lines);
}
/** The chance of being robbed on a round trip with nobody guarding it. */
export function danger(sim: Sim, lines?: Line[]): number {
  lines?.push({ text: 'Any road', base: B.ROBBERY });
  return clamp((B.ROBBERY + plus(sim, 'robbery', lines)) * times(sim, 'robbery', lines), 0, 1);
}
export const shut = (sim: Sim, town: TownId): boolean => sim.s.events.some((h) => h.id === 'embargo' && h.town === town);
export const outFrom = (sim: Sim, yard: number): Caravan | undefined => sim.s.caravans.find((c) => c.yard === yard);

export interface Quote {
  sales: { good: GoodId; qty: number; coin: number }[];
  duty: number;
  purchases: { good: GoodId; qty: number; coin: number }[];
  road: number;
  guards: number;
  /** What the treasury should be up by when it's home, before counting what's on the carts. */
  coin: number;
  /** The same, with what it brings back at today's prices here, and what it took at the price you'd have got here. */
  profit: number;
  days: number;
}

/** How a trip would go at today's prices. The road takes days, so this is a guess. */
export function quote(sim: Sim, plan: Pick<TripPlan, 'town' | 'load' | 'buy' | 'purse' | 'guards'>): Quote {
  const { town } = plan;
  const sales = entries(plan.load).map(([good, n]) => {
    const qty = Math.min(n, canTake(sim, town, good));
    return { good, qty, coin: saleValue(sim, town, good, qty) };
  });
  const gross = sales.reduce((n, x) => n + x.coin, 0);
  const owed = gross * duty(sim, town);
  let left = plan.purse + gross - owed;
  const purchases = entries(plan.buy).map(([good, n]) => {
    const qty = Math.floor(Math.min(n, buyable(sim, town, good, left)));
    const coin = buyCost(sim, town, good, qty);
    left -= coin;
    return { good, qty, coin };
  });
  const [road, guards] = [roadCost(town), plan.guards ? B.GUARDS : 0];
  const spent = purchases.reduce((n, x) => n + x.coin, 0);
  const coin = gross - owed - spent - road - guards;
  const here = purchases.reduce((n, x) => n + saleValue(sim, 'home', x.good, x.qty), 0);
  const forgone = sales.reduce((n, x) => n + saleValue(sim, 'home', x.good, x.qty), 0);
  return { sales, duty: owed, purchases, road, guards, coin, profit: coin + here - forgone, days: roadDays(sim, town) * 2 };
}

/** What the stores shouldn't go below: what you've told the storekeeper, or a few days of whatever is being used, and what you've promised. */
export function reserve(sim: Sim, g: GoodId): number {
  const { orders, pace } = sim.s;
  const promised = signed(sim).reduce((n, c) => (c.good === g ? n + c.qty - c.done : n), 0);
  return Math.ceil((orders[g]?.keep ?? pace[g].used * B.RESERVE) + promised);
}

/**
 * What to put on the carts and what to come back with, a few loads at a time: whatever gains most by the journey over
 * the last lot, at prices that move as it goes, until nothing gains enough to be worth the lifting.
 */
export function suggest(sim: Sim, yard: Building, town: TownId, purse: number, keep = (g: GoodId): number => reserve(sim, g)): { load: Bundle; buy: Bundle } {
  const room = cartRoom(sim, yard);
  const share = 1 - duty(sim, town);
  const fill = (most: (g: GoodId) => number, worth: (g: GoodId, n: number) => number): Bundle => {
    const list: Bundle = {};
    for (let left = room; left >= 1; ) {
      let best: { g: GoodId; n: number; gain: number } | null = null;
      for (const { id: g, loads } of GOOD_LIST) {
        const has = list[g] ?? 0;
        const n = Math.floor(Math.min(Math.max(1, B.ARMFUL / loads), left / loads, most(g) - has));
        if (n < 1) continue;
        const gain = (worth(g, has + n) - worth(g, has)) / (n * loads);
        if (gain > B.WORTH_IT && (!best || gain > best.gain)) best = { g, n, gain };
      }
      if (!best) break;
      list[best.g] = (list[best.g] ?? 0) + best.n;
      left -= best.n * GOODS[best.g].loads;
    }
    return list;
  };
  const load = fill(
    (g) => Math.min(sim.s.stock[g] - keep(g), canTake(sim, town, g)),
    (g, n) => saleValue(sim, town, g, n) * share - saleValue(sim, 'home', g, n),
  );
  // They can only spend what they take, and it's as well to allow for a bad day.
  let money = (purse + entries(load).reduce((n, [g, qty]) => n + saleValue(sim, town, g, qty) * share, 0)) * B.CAREFUL;
  const buy = fill(
    (g) => (load[g] ? 0 : Math.min(space(sim, g), canGive(sim, town, g))),
    (g, n) => saleValue(sim, 'home', g, n) - buyCost(sim, town, g, n),
  );
  for (const [g, n] of entries(buy)) {
    const qty = Math.min(n, Math.floor(buyable(sim, town, g, money)));
    money -= buyCost(sim, town, g, qty);
    if (qty >= 1) buy[g] = qty;
    else delete buy[g];
  }
  return { load, buy };
}

/** Whole units, nothing silly, nothing that isn't a good. */
const tidy = (b: Bundle): Bundle =>
  Object.fromEntries(entries(b).filter(([g, n]) => g in GOODS && Number.isFinite(n) && n >= 1).map(([g, n]) => [g, Math.floor(n)]));

export function canSend(sim: Sim, yard: Building | undefined, plan: TripPlan): Result {
  if (yard?.what !== 'yard' || !open(yard)) return no('That takes a caravan yard.');
  if (outFrom(sim, yard.id)) return no('That caravan is already out.');
  if (atWork(sim, yard.id).length < BUILDINGS.yard.hands) return no('It needs both drivers.');
  if (going(sim, 'quarantine')) return no('The gates are closed until the plague has passed.');
  if (shut(sim, plan.town)) return no(`${TOWNS[plan.town].name} isn’t letting anyone in.`);
  const [load, buy] = [tidy(plan.load), tidy(plan.buy)];
  const room = cartRoom(sim, yard);
  if (loadsOf(load) > room) return no(`The carts hold ${room} loads, and that’s ${num(Math.ceil(loadsOf(load)))}.`);
  if (loadsOf(buy) > room) return no(`The carts hold ${room} loads, and that’s ${num(Math.ceil(loadsOf(buy)))} to bring back.`);
  if (loadsOf(load) === 0 && loadsOf(buy) === 0) return no('There’s nothing on the carts and nothing to fetch.');
  const purse = Math.floor(plan.purse);
  if (!Number.isFinite(purse) || purse < 0) return no('That isn’t an amount.');
  if (loadsOf(load) === 0 && purse < 1) return no('They’ll need something to sell or some money to spend.');
  for (const [g, n] of entries(load)) if (sim.s.stock[g] < n) return no(`You only have ${num(Math.floor(sim.s.stock[g]))} ${lower(GOODS[g].name)}.`);
  const cost = purse + roadCost(plan.town) + (plan.guards ? B.GUARDS : 0);
  if (sim.s.coin < 0) return no(EMPTY);
  if (cost > sim.s.coin) return no(`That takes ${num(Math.ceil(cost))} marks up front. You have ${num(Math.floor(sim.s.coin))}.`);
  return OK;
}

/** Loads the carts and sees them off. */
export function send(sim: Sim, yard: Building | undefined, plan: TripPlan): Result {
  const can = canSend(sim, yard, plan);
  if (!can.ok || !yard) return can;
  const { s } = sim;
  const [load, buy] = [tidy(plan.load), tidy(plan.buy)];
  const purse = Math.floor(plan.purse);
  for (const [g, n] of entries(load)) take(sim, g, n, 'sold');
  pay(sim, 'haulage', -roadCost(plan.town) - (plan.guards ? B.GUARDS : 0));
  pay(sim, 'caravans', -purse);
  yard.plan = { town: plan.town, load, buy, purse, guards: plan.guards, repeat: plan.repeat };
  s.caravans.push({
    id: s.next++, yard: yard.id, town: plan.town, load: { ...load }, buy, coin: purse, guards: plan.guards, home: false,
    from: s.tick, until: s.tick + hours(roadDays(sim, plan.town)), took: 0, spent: 0, robbed: false,
  });
  tally(sim, 'caravans');
  sim.out.push({ t: 'sent', town: plan.town });
  return OK;
}

/** Morning: any yard with standing instructions tries to follow them, once it has most of a load. */
export function resend(sim: Sim): void {
  for (const yard of sim.s.buildings) {
    if (yard.what !== 'yard' || !yard.plan?.repeat || outFrom(sim, yard.id)) continue;
    const { plan } = yard;
    const load = Object.fromEntries(entries(plan.load).map(([g, n]) => [g, Math.min(n, Math.floor(sim.s.stock[g]))]));
    if (loadsOf(load) < loadsOf(plan.load) * B.REPEAT_LOAD) continue;
    const trip = { ...plan, load };
    // The full list stays pinned up, whatever went this time.
    if (send(sim, yard, trip).ok) yard.plan = plan;
  }
}

/** Every hour, for whoever has got where they were going. */
export function onTheRoad(sim: Sim): void {
  for (const c of [...sim.s.caravans]) {
    if (sim.s.tick < c.until) continue;
    if (c.home) comeHome(sim, c);
    else trade(sim, c);
  }
}

/** Half the danger is on the way there and half on the way back. */
function risk(sim: Sim, c: Caravan): void {
  if (!chance(sim.s, 'road', danger(sim) / 2) || c.guards) return;
  c.robbed = true;
  c.coin -= Math.floor(c.coin * B.ROBBED);
  for (const [g, n] of entries(c.load)) c.load[g] = n - Math.ceil(n * B.ROBBED);
  tally(sim, 'robbed');
}

function warm(sim: Sim, town: TownId, marks: number): void {
  sim.s.goodwill[town] = clamp(sim.s.goodwill[town] + marks / B.GOODWILL_MARKS, 0, 100);
}

function trade(sim: Sim, c: Caravan): void {
  const { town } = c;
  risk(sim, c);
  // If the gates shut while they were on the road, they turn round with everything still aboard.
  if (!shut(sim, town)) {
    for (const [g, n] of entries(c.load)) {
      const qty = Math.min(n, canTake(sim, town, g));
      const gross = saleValue(sim, town, g, qty);
      bring(sim, town, g, qty);
      c.load[g] = n - qty;
      c.took += gross * (1 - duty(sim, town));
      c.coin += gross * (1 - duty(sim, town));
    }
    let room = cartRoom(sim, sim.plan.byId.get(c.yard)) - loadsOf(c.load);
    for (const [g, n] of entries(c.buy)) {
      const qty = Math.floor(Math.min(n, room / GOODS[g].loads, canGive(sim, town, g), buyable(sim, town, g, c.coin)));
      if (qty <= 0) continue;
      const bill = buyCost(sim, town, g, qty);
      carry(sim, town, g, qty);
      c.load[g] = (c.load[g] ?? 0) + qty;
      c.coin -= bill;
      c.spent += bill;
      room -= qty * GOODS[g].loads;
    }
    warm(sim, town, c.took + c.spent);
  }
  c.load = Object.fromEntries(entries(c.load).filter(([, n]) => n > 0));
  c.home = true;
  c.from = sim.s.tick;
  c.until = sim.s.tick + hours(roadDays(sim, town));
}

function comeHome(sim: Sim, c: Caravan): void {
  // Nobody comes in while the gates are closed. They wait outside and complain.
  if (going(sim, 'quarantine')) return;
  risk(sim, c);
  for (const [g, n] of entries(c.load)) {
    const over = n - put(sim, g, n, 'bought');
    if (over <= 0) continue;
    // No room for it, so it goes straight to the merchants.
    const qty = Math.min(over, canTake(sim, 'home', g));
    pay(sim, 'market', saleValue(sim, 'home', g, qty));
    bring(sim, 'home', g, qty);
  }
  pay(sim, 'caravans', c.coin);
  sim.s.caravans = sim.s.caravans.filter((x) => x !== c);
  sim.out.push({ t: 'back', town: c.town, took: c.took, spent: c.spent, robbed: c.robbed, load: c.load });
}

// ---------------------------------------------------------------------------------------------
// Theirs
// ---------------------------------------------------------------------------------------------

/** Days until the next one, give or take. Tolls put people off. */
function nextIn(sim: Sim): number {
  const { VISIT, TOLL } = B;
  const wait = between(sim.s, 'road', VISIT.min, VISIT.max) * (1 + TOLL.bite * sim.s.policy.toll);
  return hours((wait * (now(sim) === 3 ? VISIT.winter : 1)) / times(sim, 'visits'));
}

/** Morning: a caravan comes, trades or goes. */
export function visitors(sim: Sim): void {
  const { s } = sim;
  if (s.visit && s.tick >= s.visit.until) {
    sim.out.push({ t: 'visitorLeft', town: s.visit.town });
    s.visit = null;
    s.nextVisit = s.tick + nextIn(sim);
  }
  if (!s.visit && s.tick >= s.nextVisit) {
    const towns = TOWN_IDS.filter((t) => !shut(sim, t));
    if (hasSquare(sim) && !going(sim, 'quarantine') && towns.length) call(sim, pick(s, 'road', towns));
    else s.nextVisit = s.tick + hours(B.VISIT.again);
  }
  if (s.visit) barter(sim, s.visit);
}

function call(sim: Sim, town: TownId): void {
  const { s } = sim;
  const { loads, sorts, cheap, brings } = B.VISIT;
  const carts = loads + s.settlers.length;
  // What's cheapest at home is what they bring, and each sort has its own carts.
  const wares = Object.fromEntries(
    GOOD_LIST.map((g) => ({ g, bias: TOWNS[town].bias[g.id] ?? 1 }))
      .filter((x) => x.bias < cheap)
      .sort((a, b) => a.bias - b.bias)
      .slice(0, sorts)
      .map(({ g }) => [g.id, Math.floor(Math.min(carts / sorts / g.loads, canGive(sim, town, g.id) * brings))]),
  );
  s.visit = { town, until: s.tick + hours(B.VISIT.days), wares: tidy(wares), room: carts };
  tally(sim, 'visits');
  sim.out.push({ t: 'visitor', town });
}

/** They trade with your merchants wherever the gap in prices beats your toll and the carriage. */
function barter(sim: Sim, v: Visit): void {
  const { toll } = sim.s.policy;
  const { carriage, days, keen, takes } = B.VISIT;
  let value = 0;
  for (const [g, n] of entries(v.wares)) {
    const [here, there] = [priceOf(sim, 'home', g), priceOf(sim, v.town, g)];
    if (here * (1 - toll) <= there * (1 + carriage)) continue;
    const qty = Math.min(n, Math.ceil(n / days), canGive(sim, v.town, g));
    carry(sim, v.town, g, qty);
    bring(sim, 'home', g, qty);
    v.wares[g] = n - qty;
    value += qty * here;
  }
  const wanted = GOOD_LIST.filter((g) => priceOf(sim, v.town, g.id) * (1 - carriage) > priceOf(sim, 'home', g.id) * (1 + toll));
  const each = Math.min(v.room, (v.room / days) * keen) / Math.max(1, wanted.length);
  for (const g of wanted) {
    const qty = Math.min(each / g.loads, canGive(sim, 'home', g.id) * takes);
    value += qty * priceOf(sim, 'home', g.id);
    carry(sim, 'home', g.id, qty);
    bring(sim, v.town, g.id, qty);
    v.room -= qty * g.loads;
  }
  pay(sim, 'toll', value * toll);
}

/** What the visitors would pay you: their price at home, less the carriage. */
export const visitPays = (sim: Sim, v: Visit, g: GoodId, n: number): number => saleValue(sim, v.town, g, n) * (1 - B.VISIT.carriage);
export const visitAsks = (sim: Sim, v: Visit, g: GoodId, n: number): number => buyCost(sim, v.town, g, n) * (1 + B.VISIT.carriage);

/** Sells to the caravan in the square, with no merchant in between. */
export function sellToVisit(sim: Sim, g: GoodId, n: number): Result {
  const v = sim.s.visit;
  if (!v) return no('There’s no caravan in the square.');
  if (!(n > 0)) return no('That isn’t an amount.');
  if (sim.s.stock[g] <= 0) return no(`There’s no ${lower(GOODS[g].name)} in the store.`);
  const qty = Math.min(n, sim.s.stock[g], v.room / GOODS[g].loads, canTake(sim, v.town, g));
  if (qty < 0.01) return no('Their carts are full.');
  const coin = visitPays(sim, v, g, qty);
  take(sim, g, qty, 'sold');
  bring(sim, v.town, g, qty);
  v.room -= qty * GOODS[g].loads;
  pay(sim, 'caravans', coin);
  warm(sim, v.town, coin);
  tally(sim, `sold.${g}`, qty);
  tally(sim, 'sales');
  sim.out.push({ t: 'sold', good: g, qty, coin, auto: false });
  return OK;
}

export function buyFromVisit(sim: Sim, g: GoodId, n: number): Result {
  const v = sim.s.visit;
  if (!v) return no('There’s no caravan in the square.');
  if (!(n > 0)) return no('That isn’t an amount.');
  if (sim.s.coin < 0) return no(EMPTY);
  if (!((v.wares[g] ?? 0) > 0)) return no(`They haven’t any ${lower(GOODS[g].name)}.`);
  if (space(sim, g) <= 0) return no('There’s no room for it in the stores.');
  const qty = Math.min(n, v.wares[g]!, space(sim, g), canGive(sim, v.town, g));
  if (qty < 0.01) return no(`They can’t spare any more ${lower(GOODS[g].name)}.`);
  const coin = visitAsks(sim, v, g, qty);
  if (coin > sim.s.coin) return no(`That costs ${num(Math.ceil(coin))} marks. You have ${num(Math.floor(sim.s.coin))}.`);
  put(sim, g, qty, 'bought');
  carry(sim, v.town, g, qty);
  v.wares[g] = v.wares[g]! - qty;
  pay(sim, 'goods', -coin);
  warm(sim, v.town, coin);
  tally(sim, `bought.${g}`, qty);
  sim.out.push({ t: 'bought', good: g, qty, coin, auto: false });
  return OK;
}
