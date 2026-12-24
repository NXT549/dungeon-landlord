/**
 * A player who reads the tooltips. It feeds people, lays in firewood, builds whatever pays best on the ground it has,
 * and sells what's left over. It isn't clever, so a person should do at least as well: that's what makes it useful for
 * judging the balance. The soak tests play with it too.
 */
import {
  B, BUILDABLE, BUILDINGS, CHARTERS, EVENTS, GOODS, GOOD_LIST, GREAT, LENDER_LIST, LIBERTY_LIST, TOWN_LIST,
  type BuildingId, type Bundle, type GoodId, type LenderId, type LibertyId, type OfficerId, type Outcome, type Price,
} from '../../src/data';
import {
  afford, allowed, answers, atWork, beds, canBorrow, canBuyDeed, canHire, canImprove, canPetition, canPlace, canSend, charterFee, clamp, daysLeft, deedPrice, dispatch, entries,
  fits, foodDays, freeBeds, freeSeats, giftPrice, going, goingWage, greatWorks, hasSquare, haul, homeSize, idle, isGreat, levy, NEXT, now, offer, offers, open, outFrom, owed, places, priceOf,
  priceToBuild,
  priceToImprove, quote, recipeOf, scale, signed, siting, stageOf, steps, suggest, usualPrice, vacancies, visitPays, within,
} from '../../src/sim';
import type { Answer, Building, Policy, Sim, TripPlan } from '../../src/sim';

const average = (n: readonly number[]): number => n.reduce((a, b) => a + b, 0) / n.length;
const HEXES = B.COLS * B.ROWS;

/** What a workplace makes and uses on an ordinary day, taking one season with another. */
function yearly(sim: Sim, what: BuildingId, at: number, recipe: number, hands: number, boost = 1): { makes: Bundle; uses: Bundle } {
  const r = BUILDINGS[what].recipes![recipe]!;
  const hours = average(B.DAYLIGHT.map((h, s) => h * (r.season?.[s] ?? 1)));
  const batches = (hands * 0.93 * siting(sim, what, at) * haul(sim, at) * boost * hours) / r.hours;
  const by = (b: Bundle = {}): Bundle => Object.fromEntries(entries(b).map(([g, n]) => [g, n * batches]));
  return { makes: by(r.makes), uses: by(r.uses) };
}

type Budget = Record<GoodId, { made: number; used: number }>;

/** Each good after whatever it's made from. */
const TIERS: BuildingId[] = ['woodcutter', 'fishery', 'farm', 'sheepfold', 'quarry', 'mine', 'mill', 'brewhouse', 'weaver', 'smithy', 'bakery'];

/** What's made and used in a day by the colony at full stretch, sites included, taking the chains from the bottom up. */
function budget(sim: Sim): Budget {
  const sum = Object.fromEntries(GOOD_LIST.map((g) => [g.id, { made: 0, used: 0 }])) as Budget;
  for (const what of TIERS) {
    for (const b of sim.s.buildings) {
      if (b.what !== what) continue;
      const { makes, uses } = yearly(sim, what, b.at, b.recipe, Math.max(places(b), BUILDINGS[what].hands), 1 + B.IMPROVE * Math.max(0, b.level - 1));
      // It can't work faster than its supplies come in, from here or from the market.
      const fed = Math.min(1, ...entries(uses).map(([g, n]) => Math.max(0, sum[g].made + appetite(sim, g) - sum[g].used) / n));
      for (const [g, n] of entries(makes)) sum[g].made += n * fed;
      for (const [g, n] of entries(uses)) sum[g].used += n * fed;
    }
  }
  const n = sim.s.settlers.length;
  sum.bread.used += n * 0.6;
  sum.fish.used += n * 0.4;
  sum.firewood.used += n * average(B.FUEL);
  sum.cloth.used += n / 36;
  sum.tools.used += n / 32;
  if (sim.s.buildings.some((b) => b.what === 'tavern')) sum.ale.used += n * B.ALE;
  return sum;
}

/** What the merchants and the road will take in a day without the price falling through the floor. */
function appetite(sim: Sim, g: GoodId): number {
  const home = GOODS[g].flow * homeSize(sim) * 0.6;
  const yards = sim.s.buildings.filter((b) => b.what === 'yard' && open(b)).length;
  const abroad = GOODS[g].price / GOODS[g].loads >= 2.5 ? (yards * 60) / 9 / 3 / GOODS[g].loads : 0;
  return home + abroad;
}

interface Site {
  what: BuildingId;
  at: number;
  /** Marks a day, less a fortieth of what it costs, for each hand. */
  gain: number;
  /** What the deed would cost, if it isn't in the lease yet. */
  deed: number;
}

const HEX_LIST = Array.from({ length: HEXES }, (_, at) => at);
const free = (sim: Sim, what: BuildingId): number[] => HEX_LIST.filter((at) => fits(sim, what, at).ok);
/** Hexes for sale that it would stand on, too. */
const buyable = (sim: Sim, what: BuildingId): number[] => {
  const { land } = sim.s;
  return HEX_LIST.filter((at) => {
    if (land[at]!.own || !BUILDINGS[what].terrain.includes(land[at]!.t) || !NEXT[at]!.some((n) => land[n]!.own)) return false;
    return !BUILDINGS[what].beside || NEXT[at]!.some((n) => land[n]!.t === BUILDINGS[what].beside);
  });
};
const priced = ({ marks, goods }: Price): number => marks + entries(goods).reduce((n, [g, q]) => n + q * GOODS[g].price, 0);
const cost = (sim: Sim, what: BuildingId): number => priced(priceToBuild(sim, what));

/** The best workplace to put up next, on ground that's held or could be bought. */
function nextWork(sim: Sim, trades: readonly BuildingId[]): Site | null {
  const now = budget(sim);
  let best: Site | null = null;
  const feed = now.bread.made + now.fish.made - (now.bread.used + now.fish.used);
  for (const def of BUILDABLE) {
    if (!def.recipes || !trades.includes(def.id) || !allowed(sim, def.id).ok) continue;
    for (const at of [...free(sim, def.id), ...buyable(sim, def.id)]) {
      const deed = sim.s.land[at]!.own ? 0 : deedPrice(sim, at);
      for (const recipe of def.pick ? def.recipes.keys() : [0]) {
        const { makes, uses } = yearly(sim, def.id, at, recipe, def.hands);
        let gain = -def.upkeep - (cost(sim, def.id) + deed) / 40;
        for (const [g, n] of entries(makes)) {
          const spare = now[g].made - now[g].used;
          // What the colony is short of is worth more than a price: it's the difference between having it and not.
          const own = Math.min(n, Math.max(0, -spare));
          const sold = Math.min(n - own, Math.max(0, appetite(sim, g) - Math.max(0, spare)));
          const urgent = (g === 'bread' || g === 'fish') && feed < 1 ? 1.8 : 1.15;
          gain += usualPrice('home', g) * (own * urgent + sold * 0.8 + (n - own - sold) * 0.25);
        }
        // Bought in, its supplies come out of the same small market it would sell to.
        for (const [g, n] of entries(uses)) {
          const own = Math.min(n, Math.max(0, now[g].made - now[g].used));
          const bought = Math.min(n - own, Math.max(0, appetite(sim, g) - Math.max(0, now[g].used - now[g].made)));
          gain -= usualPrice('home', g) * (own * 0.6 + bought * 1.25 + (n - own - bought) * 2);
        }
        gain /= def.hands;
        if (!best || gain > best.gain) best = { what: def.id, at, gain, deed };
      }
    }
  }
  return best;
}

/** Somewhere for a building nobody works the land with: near the others, on ground that's good for nothing else. */
export function plot(sim: Sim, what: BuildingId): number | undefined {
  const { land, buildings } = sim.s;
  const homes = buildings.filter((b) => BUILDINGS[b.what].beds);
  const works = buildings.filter((b) => BUILDINGS[b.what].recipes);
  const near = (at: number, list: Building[]): number => average([...list.map((b) => steps(b.at, at)), 1]);
  const score = (at: number): number => {
    let n = land[at]!.t === 'meadow' ? 0 : land[at]!.t === 'soil' ? 3 : 2;
    n += within(at, 1).filter((x) => land[x]!.t === 'water').length * 0.5;
    if (what === 'storehouse') return n + near(at, works) * 1.5 - Math.min(3, sim.plan.walk[at]!) * 2;
    if (BUILDINGS[what].beds) n += within(at, 1).filter((x) => sim.plan.at[x] && BUILDINGS[sim.plan.at[x].what].nuisance).length * 2;
    const reach = BUILDINGS[what].reach;
    if (reach) return n - homes.filter((b) => steps(b.at, at) <= reach).length * 3;
    return n + near(at, homes);
  };
  return free(sim, what).sort((a, b) => score(a) - score(b))[0];
}

export const has = (sim: Sim, what: BuildingId): number => sim.s.buildings.filter((b) => b.what === what).length;

/** Buys in whatever something is short of, as long as it isn't silly money. Whether there's enough now. */
function gather(sim: Sim, { marks, goods }: Price, keep: number): boolean {
  if (sim.s.coin < marks + keep) return false;
  for (const [g, n] of entries(goods)) {
    const short = Math.ceil(n - sim.s.stock[g]);
    if (short > 0 && (priceOf(sim, 'home', g) > usualPrice('home', g) * 1.8 || !dispatch(sim, { t: 'buy', good: g, qty: short }).ok)) return false;
  }
  return afford(sim, marks, goods).ok;
}

/** Puts something up, and buys in what it takes. */
export function put(sim: Sim, what: BuildingId, at: number | undefined, keep: number): boolean {
  if (at === undefined || !allowed(sim, what).ok || !gather(sim, priceToBuild(sim, what), keep)) return false;
  return canPlace(sim, what, at).ok && dispatch(sim, { t: 'place', what, at }).ok;
}

/** The great work that isn't finished. Freeholders can have another when it is. */
const unfinished = (sim: Sim): Building | undefined => greatWorks(sim).find((b) => b.todo > 0 || b.hurt || stageOf(b));

/** What the great work wants next, or nothing if it's under way, finished, or not to be thought of yet. */
function wants(sim: Sim, choice: readonly BuildingId[]): Price | null {
  const work = unfinished(sim);
  if (work) return work.todo > 0 || work.hurt ? null : priceToImprove(sim, work);
  const what = choice.find((id) => allowed(sim, id).ok);
  return what ? priceToBuild(sim, what) : null;
}

/**
 * Gets on with the great work, a stage at a time. It's too much to buy in a day, so it's bought a little at a time until the
 * price gets silly, and put by. Somebody has to have somewhere to put it.
 */
export function monument(sim: Sim, choice: readonly BuildingId[], keep: number, silly = 1.5): boolean {
  const price = wants(sim, choice);
  if (!price || sim.s.coin < price.marks + keep) return false;
  if (entries(price.goods).some(([, n]) => n > sim.plan.room)) return put(sim, 'storehouse', plot(sim, 'storehouse'), keep);
  for (const [g, n] of entries(price.goods)) {
    while (sim.s.stock[g] < n && priceOf(sim, 'home', g) < usualPrice('home', g) * silly) {
      if (!dispatch(sim, { t: 'buy', good: g, qty: Math.min(5, Math.ceil(n - sim.s.stock[g])) }).ok) break;
    }
  }
  const work = unfinished(sim);
  if (work) return canImprove(sim, work).ok && dispatch(sim, { t: 'improve', id: work.id }).ok;
  if (choice.every((what) => plot(sim, what) === undefined)) {
    const what = choice.find((x) => buyable(sim, x).length > 0);
    if (what) expand(sim, keep, what);
    // Nowhere left at all, so something has to come down.
    else choice.some((x) => clear(sim, x));
  }
  return choice.some((what) => {
    const at = plot(sim, what);
    return at !== undefined && canPlace(sim, what, at).ok && dispatch(sim, { t: 'place', what, at }).ok;
  });
}

/** Pulls down whatever would be missed least, where one of these could go. */
function clear(sim: Sim, what: BuildingId): boolean {
  const { land, buildings } = sim.s;
  const { beside } = BUILDINGS[what];
  const could = buildings.filter((b) => ['cottage', 'well', 'storehouse', 'farm', 'sheepfold'].includes(b.what) && b.todo === 0
    && BUILDINGS[what].terrain.includes(land[b.at]!.t) && (!beside || NEXT[b.at]!.some((n) => land[n]!.t === beside)));
  const least = could.sort((a, b) => a.level - b.level || cost(sim, a.what) - cost(sim, b.what))[0];
  return !!least && dispatch(sim, { t: 'demolish', id: least.id }).ok;
}

/** Puts hands where they earn something: nobody works at a glut, or waits for a delivery that isn't coming. */
function staff(sim: Sim): void {
  const { s } = sim;
  for (const b of s.buildings) {
    const r = recipeOf(sim, b);
    const most = places(b);
    if (!r || most === 0) continue;
    const glut = entries(r.makes).every(([g]) => s.stock[g] > Math.max(24, keeps(sim, g) * 1.6) && priceOf(sim, 'home', g) < usualPrice('home', g) * 0.76);
    const inputs = entries(r.uses ?? {});
    // One pair of hands gets through this many batches a day; more than that and they're waiting about.
    const each = (B.DAYLIGHT[now(sim)] * 0.95) / r.hours;
    const feeds = inputs.length ? Math.min(...inputs.map(([g, n]) => (s.stock[g] / 6 + s.pace[g].made) / n)) : Infinity;
    const want = glut ? 0 : clamp(Math.ceil(feeds / each), 0, most);
    if (want !== b.want) dispatch(sim, { t: 'hands', id: b.id, want });
  }
}

/** How much of each good to hang on to. */
function keeps(sim: Sim, g: GoodId): number {
  const n = sim.s.settlers.length;
  const { room } = sim.plan;
  const season = now(sim);
  const uses = sim.s.buildings.reduce((sum, b) => sum + (b.level > 0 ? (recipeOf(sim, b)?.uses?.[g] ?? 0) : 0), 0);
  const promised = signed(sim).reduce((sum, c) => sum + (c.good === g ? c.qty - c.done : 0), 0);
  const base: Partial<Record<GoodId, number>> = {
    bread: n * 6, fish: n * 6, grain: 10, flour: 10, timber: 34, stone: 26, tools: 3 + n / 12, cloth: 2 + n / 20, ale: n * 1.5,
    // Enough to be through the winter by the time it starts.
    firewood: n * (season === 3 ? 6 : season === 2 ? 11 : season === 1 ? 7 : 3),
  };
  const great = sim.s.rank >= 3 ? (wants(sim, GREAT)?.goods[g] ?? 0) : 0;
  return Math.min(room, Math.max(great, Math.min(room * 0.9, Math.ceil((base[g] ?? 0) + uses * 4 + promised))));
}

function orders(sim: Sim): void {
  for (const { id: g } of GOOD_LIST) {
    const need = g === 'bread' || g === 'fish' ? foodDays(sim) < 5 : g === 'firewood' || g === 'tools' || g === 'cloth';
    dispatch(sim, { t: 'order', good: g, order: { keep: keeps(sim, g), sell: true, buy: need && sim.s.coin > 80 } });
  }
}

/** Runs one errand abroad with whatever is dearest there and spare here. */
export function caravans(sim: Sim): void {
  for (const yard of sim.s.buildings) {
    if (yard.what !== 'yard' || !open(yard) || outFrom(sim, yard.id) || atWork(sim, yard.id).length < BUILDINGS.yard.hands) continue;
    let best: { plan: TripPlan; profit: number } | null = null;
    const kept = Object.fromEntries(GOOD_LIST.map((g) => [g.id, keeps(sim, g.id) * 0.6]));
    for (const town of TOWN_LIST) {
      const { load, buy } = suggest(sim, yard, town.id, 0, (g) => kept[g]!);
      const plan: TripPlan = { town: town.id, load, buy, purse: 0, guards: going(sim, 'bandits'), repeat: false };
      if (!entries(load).length || !canSend(sim, yard, plan).ok) continue;
      const q = quote(sim, plan);
      const profit = q.profit / q.days;
      if (q.profit > 25 && (!best || profit > best.profit)) best = { plan, profit };
    }
    if (best) dispatch(sim, { t: 'send', yard: yard.id, plan: best.plan });
  }
}

function contracts(sim: Sim, everything: boolean): void {
  const per = budget(sim);
  for (const c of offers(sim)) {
    if (everything) {
      dispatch(sim, { t: 'sign', id: c.id });
      continue;
    }
    const spare = Math.max(0, per[c.good].made - per[c.good].used) * 0.8 * c.days + Math.max(0, sim.s.stock[c.good] - keeps(sim, c.good) * 0.4);
    // What can't be made can be bought, if the reward covers it at a poor price.
    const short = Math.max(0, c.qty - spare);
    const worth = c.reward - short * usualPrice('home', c.good) * 1.6;
    if (signed(sim).length < 3 && (short === 0 || (worth > c.reward * 0.25 && short < c.qty * 0.5))) dispatch(sim, { t: 'sign', id: c.id });
  }
  for (const c of signed(sim)) {
    const left = c.qty - c.done;
    if (sim.s.stock[c.good] >= left) dispatch(sim, { t: 'deliver', id: c.id, qty: left });
    else if ((everything || daysLeft(sim, c.until) <= 4) && sim.s.coin > 100) {
      dispatch(sim, { t: 'buy', good: c.good, qty: Math.ceil(Math.min(left - sim.s.stock[c.good], left / 3)) });
      dispatch(sim, { t: 'deliver', id: c.id, qty: left });
    }
  }
}

function visitors(sim: Sim): void {
  const v = sim.s.visit;
  if (!v) return;
  for (const { id: g } of GOOD_LIST) {
    const spare = Math.floor(sim.s.stock[g] - keeps(sim, g) * 0.7);
    if (spare >= 2 && visitPays(sim, v, g, spare) > usualPrice('home', g) * spare * 0.95) dispatch(sim, { t: 'sellVisit', good: g, qty: spare });
  }
}

function money(sim: Sim, borrows: boolean, repays: boolean): void {
  const { s } = sim;
  const wages = s.settlers.length * s.policy.wage;
  if (!repays) return LENDER_LIST.forEach(({ id }) => dispatch(sim, { t: 'borrow', lender: id, amount: offer(sim, id) }));
  for (const l of s.loans) if (s.coin > l.owed + wages * 6 || daysLeft(sim, l.due) < 10) dispatch(sim, { t: 'repay', id: l.id, amount: Math.max(0, Math.min(l.owed, s.coin - wages * 2)) });
  if (!borrows || s.coin > 250) return;
  for (const id of ['abbey', 'bardolf', 'goldsmiths'] as LenderId[]) {
    const amount = Math.min(offer(sim, id), id === 'abbey' ? 400 : 1000);
    if (amount >= 100 && canBorrow(sim, id, amount).ok) return void dispatch(sim, { t: 'borrow', lender: id, amount });
  }
}

export interface Habits {
  borrows?: boolean;
  /** Whether it ever gives any of it back. If not, it takes all it can get. */
  repays?: boolean;
  /** Policies to stick to, whatever happens. */
  policy?: Partial<Policy>;
  /** The only trades it goes in for. */
  trades?: readonly BuildingId[];
  /** Whether it signs whatever comes, and buys in what it takes. */
  signs?: boolean;
  /** Whether it asks for charters at all. */
  rises?: boolean;
  /** Who it would sooner have at the Hall, what it claims, and what it leaves behind, best first. */
  hires?: readonly OfficerId[];
  claims?: readonly LibertyId[];
  raises?: readonly BuildingId[];
}

const HIRES: readonly OfficerId[] = ['overseer', 'reeve', 'cook', 'mason', 'chapman', 'clerk', 'marshal', 'almoner', 'herald', 'teacher', 'ratcatcher', 'herbalist'];

/** Roughly what an outcome is worth in marks, to somebody in a hurry. */
function value(sim: Sim, o: Outcome): number {
  const big = scale(sim);
  let n = (o.marks ?? 0) * big + (o.standing ?? 0) * 9 + (o.mood ?? 0) * 3 * big + (o.land ?? 0) * 60 - (o.ill ?? 0) * 14 * big;
  for (const [g, qty] of entries(o.goods ?? {})) n += qty * big * GOODS[g].price;
  for (const by of Object.values(o.favour ?? {})) n += by * 12;
  if (o.levy) n -= sim.s.coin < levy(sim, o.levy) + 100 ? 1e6 : levy(sim, o.levy);
  if (o.settlers) n += foodDays(sim) < 6 ? -200 : o.settlers * 25;
  if (o.starts) n += { good: 60, bad: -60, mixed: 0 }[EVENTS[o.starts].tone] * big;
  if (o.hires) n += 120;
  if (o.later) n += 60;
  return n;
}
const expected = (sim: Sim, a: Answer): number => {
  const { then, risk } = a.def;
  return (risk ? risk.odds * value(sim, then) + (1 - risk.odds) * value(sim, risk.or) : value(sim, then)) - priced(a.price);
};

/** Sees whoever is at the door, and tells them whatever comes out best on average. */
function door(sim: Sim): void {
  for (const c of [...sim.s.callers]) {
    const could = answers(sim, c).filter((a) => a.can.ok && (a.price.marks === 0 || sim.s.coin > a.price.marks * 3 + 60));
    // A resolution costs nothing to make.
    const best = c.drafts?.length ? could[0] : could.sort((a, b) => expected(sim, b) - expected(sim, a))[0];
    if (best) dispatch(sim, { t: 'answer', who: c.id, choice: best.n });
  }
}

/** Claims what it's owed, and fills the chairs. */
function hall(sim: Sim, hires: readonly OfficerId[], claims: readonly LibertyId[]): void {
  const due = owed(sim);
  if (due !== null) {
    const three = LIBERTY_LIST.filter((l) => l.rank === due);
    dispatch(sim, { t: 'liberty', id: (three.find((l) => claims.includes(l.id)) ?? three[0]!).id });
  }
  if (freeSeats(sim) === 0 || sim.s.coin < 200) return;
  const next = hires.find((id) => canHire(sim, id).ok);
  if (next) dispatch(sim, { t: 'hire', who: next });
}

/** A morning's decisions. Call it once a day, after dawn. */
export function play(sim: Sim, habits: Habits = {}): void {
  const { borrows = true, repays = true, policy, trades = TIERS, signs = false, rises = true, hires = HIRES, claims = [], raises = GREAT } = habits;
  const { s } = sim;
  if (s.over) return;
  door(sim);
  hall(sim, hires, claims);
  if (rises) flatter(sim);
  if (rises && canPetition(sim).ok && (s.coin > charterFee(sim, s.rank + 1) + s.settlers.length * 25 || s.rank === 3)) dispatch(sim, { t: 'charter' });

  for (const b of s.buildings) {
    if (b.hurt && b.todo === 0) dispatch(sim, { t: 'mend', id: b.id });
    // Firewood when it's wanted, timber the rest of the time, and one hut always on each once there are two.
    if (b.what === 'woodcutter') {
      const cutters = s.buildings.filter((x) => x.what === 'woodcutter');
      const cold = s.stock.firewood < keeps(sim, 'firewood');
      const recipe = cutters.length > 1 ? cutters.indexOf(b) % 2 : cold && s.stock.timber > 16 ? 1 : 0;
      if (b.recipe !== recipe) dispatch(sim, { t: 'recipe', id: b.id, recipe });
    }
  }
  if (hasSquare(sim)) {
    const guilds = ['victuallers', 'drapers', 'smiths', 'builders'] as const;
    s.stalls.forEach((g, n) => g ?? dispatch(sim, { t: 'stall', n, guild: guilds[n % 4]! }));
  }
  // Generous with whatever isn't being saved for something.
  const rich = s.coin > 600 + s.settlers.length * 30 + (rises ? saving(sim, raises) : 0);
  dispatch(sim, { t: 'policy', set: policy ?? { wage: goingWage(sim) + (rich ? 1 : 0) } });

  staff(sim);
  orders(sim);
  contracts(sim, signs);
  visitors(sim);
  caravans(sim);
  money(sim, borrows, repays);
  build(sim, raises, trades, rises);
}

function build(sim: Sim, raises: readonly BuildingId[], trades: readonly BuildingId[], rises: boolean): void {
  const { s } = sim;
  const n = s.settlers.length;
  const wages = n * s.policy.wage;
  const float = Math.max(30, wages * (now(sim) === 2 ? 4 : 2.5));
  if (rises) remember(sim, float);
  // From here the great work is the point, and so is the money for the last charter once it's done.
  const last = rises && s.rank === 3 && n >= 50;
  if (last && monument(sim, raises, float, 2.2)) return;
  // And once it's theirs, whatever else would look well on it.
  if (s.rank === 4 && s.coin > float + 2000 && monument(sim, raises, float + 500)) return;
  const keep = float + (rises ? saving(sim, raises) : 0);
  const coming = s.buildings.reduce((m, b) => m + (b.level === 0 ? (BUILDINGS[b.what].beds ?? 0) : 0), 0);
  // Nobody comes without a bed to come to, so that's first whenever there's work for them, whatever else the money's for.
  const short = freeBeds(sim) + coming < 3 + n / 20 && foodDays(sim) > 3 && beds(sim) + coming < (last ? CHARTERS[4]!.settlers + 6 : 95);
  if (short && vacancies(sim) > 1 && house(sim, float * 0.6)) return;
  if (s.buildings.filter((b) => b.todo > 0).length >= 2 + Math.floor(n / 15)) return;

  if (trades.includes('fishery') && has(sim, 'fishery') === 0 && put(sim, 'fishery', bestFor(sim, 'fishery'), 0)) return;
  if (has(sim, 'market') === 0 && (has(sim, 'farm') > 0 || !trades.includes('farm')) && raise(sim, 'market', keep)) return;
  // Bread needs all three, so it's worth nothing until the last one opens.
  const chain = (['farm', 'mill', 'bakery'] as const).find((x) => trades.includes(x) && has(sim, x) === 0);
  if (chain && (chain === 'farm' || has(sim, 'market') > 0) && put(sim, chain, bestFor(sim, chain), keep * 0.5)) return;
  if (s.rank >= 1 && has(sim, 'yard') === 0 && n >= 14 && raise(sim, 'yard', keep)) return;
  if (has(sim, 'well') < n / 20 && n >= 10 && raise(sim, 'well', keep)) return;
  if (s.rank >= 1 && has(sim, 'tavern') < n / 45 && n >= 18 && raise(sim, 'tavern', keep)) return;
  if (s.rank >= 2 && has(sim, 'chapel') < n / 60 && raise(sim, 'chapel', keep)) return;
  if (s.rank >= 2 && has(sim, 'counting') === 0 && n >= 30 && raise(sim, 'counting', keep + 200)) return;
  if (s.rank >= 1 && has(sim, 'yard') < Math.floor(n / 22) && raise(sim, 'yard', keep)) return;
  const fullest = Math.max(...GOOD_LIST.map((g) => s.stock[g.id])) / sim.plan.room;
  if (fullest > 0.85 && has(sim, 'storehouse') < 1 + n / 14 && raise(sim, 'storehouse', keep)) return;

  const hands = idle(sim).length;
  const jobs = vacancies(sim) + s.buildings.reduce((m, b) => m + (b.level === 0 ? BUILDINGS[b.what].hands : 0), 0);
  if (jobs < Math.max(2, hands + 1)) {
    const site = nextWork(sim, trades);
    // Somebody with nothing to do still has to eat, so nearly anything is better than idling, even with a charter to save for.
    if (site && site.gain > (hands > 0 ? 1.5 : 4)) {
      const least = hands > 2 ? float : keep;
      if (site.deed > 0 && s.coin > site.deed + cost(sim, site.what) + least) dispatch(sim, { t: 'deed', at: site.at });
      if (put(sim, site.what, site.at, least)) return;
    }
  }
  if (short && house(sim, keep)) return;
  // Better what there is, when there's money about.
  if (s.coin > keep + 350) {
    const worst = s.buildings.filter((b) => BUILDINGS[b.what].recipes && canImprove(sim, b).ok).sort((a, b) => a.level - b.level || a.id - b.id)[0];
    if (worst && dispatch(sim, { t: 'improve', id: worst.id }).ok) return;
  }
}

/** Puts up something nobody works the land with, or buys somewhere to put it. */
function raise(sim: Sim, what: BuildingId, keep: number): boolean {
  if (!allowed(sim, what).ok) return false;
  const at = plot(sim, what);
  if (at === undefined) expand(sim, keep + cost(sim, what), what);
  return put(sim, what, at, keep);
}

/** Somewhere for people to sleep. A cottage is better than nothing. */
const house = (sim: Sim, keep: number): boolean => (['townhouse', 'cottage'] as const).some((what) => raise(sim, what, keep));

/** The best hex in the lease for a workplace. */
export const bestFor = (sim: Sim, what: BuildingId): number | undefined =>
  free(sim, what).sort((a, b) => siting(sim, what, b) * haul(sim, b) - siting(sim, what, a) * haul(sim, a))[0];

/** Sends something to court when nothing else would do: everything's ready for the next charter except what they think of you. */
export function flatter(sim: Sim): void {
  const { s } = sim;
  const next = CHARTERS[s.rank + 1];
  if (!next || s.settlers.length < next.settlers || (next.great && !isGreat(sim))) return;
  while (s.standing < next.standing && s.coin > giftPrice(sim) + charterFee(sim, s.rank + 1) && dispatch(sim, { t: 'gift' }).ok);
}

/** One a season is cheap, because they've forgotten the last. */
function remember(sim: Sim, float: number): void {
  const { s } = sim;
  const next = CHARTERS[s.rank + 1];
  if (s.rank > 0 && next && s.standing < next.standing + 8 && giftPrice(sim) <= B.GIFT * B.GIFT_GROWTH && s.coin > giftPrice(sim) + float) dispatch(sim, { t: 'gift' });
}

/** What to put by for the next charter, or for whatever it's waiting on. */
function saving(sim: Sim, raises: readonly BuildingId[]): number {
  const { s } = sim;
  const next = CHARTERS[s.rank + 1];
  if (!next) return 0;
  if (next.great) return s.settlers.length < 50 ? 0 : isGreat(sim) ? charterFee(sim, s.rank + 1) : (wants(sim, raises)?.marks ?? 0);
  return s.settlers.length >= next.settlers && s.standing >= next.standing ? charterFee(sim, s.rank + 1) : 0;
}

/** Buys the neighbouring hex that would be the most use, out of those that would do. */
function expand(sim: Sim, keep: number, what: BuildingId): void {
  const { land } = sim.s;
  const want: Record<string, number> = { soil: 3, forest: 2, hills: has(sim, 'quarry') ? 1 : 4, mountain: sim.s.rank >= 2 && !has(sim, 'mine') ? 5 : 0.5, meadow: 2 };
  const score = (at: number): number => want[land[at]!.t]! + within(at, 1).filter((x) => land[x]!.t === 'water').length * 0.8 - Math.min(6, sim.plan.walk[at]!) * 0.5;
  const could = buyable(sim, what).filter((at) => canBuyDeed(sim, at).ok && deedPrice(sim, at) + keep < sim.s.coin);
  const best = could.sort((a, b) => score(b) - score(a))[0];
  if (best !== undefined) dispatch(sim, { t: 'deed', at: best });
}
