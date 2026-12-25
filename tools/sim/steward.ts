/**
 * A first-time player: does what the steward's list says next, keeps up what it has already taught, mends what breaks
 * and buys in what runs out. It never looks at a price or a policy, and it never plans. If its people starve beside a
 * full store, the list is giving bad advice, and the soak tests hold it to that.
 */
import { BUILDINGS, CHARTERS, GOALS, GOODS, GOOD_LIST, GREAT, LIBERTY_LIST, type BuildingId, type GoodId } from '../../src/data';
import {
  alerts, allowed, answers, beds, canHire, canImprove, canPetition, dispatch, freeBeds, goingWage, greatWork, hasSquare, isGreat, offers, owed, places, signed, toward, vacancies,
  wanted, type Fix, type Sim,
} from '../../src/sim';
import { bestFor, caravans, flatter, has, monument, plot, put } from './bot';

/** What each good on the list takes, from the ground up. */
const CHAIN: Partial<Record<GoodId, readonly BuildingId[]>> = {
  bread: ['farm', 'mill', 'bakery'], cloth: ['sheepfold', 'weaver'], tools: ['mine', 'smithy'],
};
/** The list says to keep starting new trades, so whatever there's least of is next. */
const TRADES: readonly BuildingId[] = ['farm', 'woodcutter', 'fishery', 'mill', 'bakery', 'sheepfold', 'weaver', 'brewhouse', 'mine', 'smithy', 'quarry'];
const taught = (sim: Sim, goal: string): boolean => sim.s.goal >= GOALS.findIndex((g) => g.id === goal);

/** Buys the hex with the star on it. A mountain can be a deed or two away, as the list says. */
function buyTowards(sim: Sim, what: BuildingId): void {
  const next = toward(sim, what);
  if (next) dispatch(sim, { t: 'deed', at: next.at });
}

/** Whether there's anywhere left for one, bought or not. An island has only so much shore. */
const possible = (sim: Sim, what: BuildingId): boolean => plot(sim, what) !== undefined || toward(sim, what) !== null;

function raise(sim: Sim, what: BuildingId): void {
  // One thing at a time.
  if (sim.s.buildings.some((b) => b.level === 0)) return;
  const at = BUILDINGS[what].recipes ? bestFor(sim, what) : plot(sim, what);
  if (at === undefined && taught(sim, 'land')) buyTowards(sim, what);
  put(sim, what, at, 0);
}

/** Whoever is standing nearest. */
function hireAny(sim: Sim): void {
  const who = sim.s.candidates.find((id) => canHire(sim, id).ok);
  if (who) dispatch(sim, { t: 'hire', who });
}

/** Whatever's next on the list. */
function list(sim: Sim): void {
  const next = GOALS[sim.s.goal]?.done;
  if (!next) return;
  if ('built' in next) raise(sim, next.built === 'tavern' && has(sim, 'brewhouse') === 0 ? 'brewhouse' : next.built);
  else if ('made' in next) CHAIN[next.made]?.filter((what) => has(sim, what) === 0).slice(0, 1).forEach((what) => raise(sim, what));
  else if ('stock' in next) {
    const order = sim.s.orders[next.stock];
    if (order && order.keep < next.n) dispatch(sim, { t: 'order', good: next.stock, order: { ...order, keep: next.n } });
    dispatch(sim, { t: 'buy', good: next.stock, qty: 10 });
  }
  else if ('rank' in next) {
    flatter(sim);
    if (canPetition(sim).ok) dispatch(sim, { t: 'charter' });
    // Once it's started, it's on the list until it's done.
    else if (greatWork(sim) && !isGreat(sim) && monument(sim, GREAT, 0, Infinity)) return;
    // Nobody takes on more people when they've just been told they're losing money, or when there are enough already.
    else if (alerts(sim).some((a) => a.id === 'losing' || a.id === 'broke') || sim.s.settlers.length >= CHARTERS[next.rank]!.settlers) return;
    else if (beds(sim) < sim.s.settlers.length + 3) raise(sim, 'cottage');
    else if (vacancies(sim) === 0) raise(sim, TRADES.filter((what) => allowed(sim, what).ok && possible(sim, what)).sort((a, b) => has(sim, a) - has(sim, b))[0]!);
  } else if ('great' in next) {
    // Every hex is spoken for by now, more often than not.
    if (!greatWork(sim) && GREAT.every((what) => plot(sim, what) === undefined)) buyTowards(sim, GREAT[0]!);
    monument(sim, GREAT, 0, Infinity);
  }
  else if ('household' in next) hireAny(sim);
  else if ('count' in next && next.count === 'deeds') buyTowards(sim, 'cottage');
  else if ('count' in next && next.count === 'improved') {
    const first = sim.s.buildings.find((b) => canImprove(sim, b).ok);
    if (first) dispatch(sim, { t: 'improve', id: first.id });
  } else if ('count' in next && next.count === 'stalls' && hasSquare(sim)) dispatch(sim, { t: 'stall', n: 0, guild: 'victuallers' });
  else if ('count' in next && next.count === 'caravans' && has(sim, 'yard') === 0) raise(sim, 'yard');
}

/** Whatever the message says would help, done as it says. */
function heed(sim: Sim, fix: Fix): void {
  if (fix.k === 'build') return raise(sim, fix.what);
  if (fix.k === 'buy') return void dispatch(sim, { t: 'buy', good: fix.good, qty: 10 });
  if (fix.k === 'sell') return void dispatch(sim, { t: 'order', good: fix.good, order: { keep: sim.plan.room * 0.4, sell: true, buy: false } });
  if (!('id' in fix)) return;
  const { id } = fix;
  if (fix.k === 'recipe') dispatch(sim, { t: 'recipe', id, recipe: fix.recipe });
  else if (fix.k === 'hands') dispatch(sim, { t: 'hands', id, want: places(sim.plan.byId.get(id)!) });
  else if (fix.k === 'short') dispatch(sim, { t: 'first', id, on: true });
  else if (fix.k === 'spare') dispatch(sim, { t: 'hands', id, want: wanted(sim.plan.byId.get(id)!) - 1 });
  else if (fix.k === 'mend' || fix.k === 'improve') dispatch(sim, { t: fix.k, id });
}

/** Only what's broken, or has run out, or somebody's said something about. */
function remedies(sim: Sim): void {
  const { s } = sim;
  for (const b of s.buildings) if (b.hurt && b.todo === 0) dispatch(sim, { t: 'mend', id: b.id });
  for (const { id, fix } of alerts(sim)) {
    if (id === 'food') dispatch(sim, { t: 'buy', good: 'bread', qty: 10 });
    if (id === 'fuel') dispatch(sim, { t: 'buy', good: 'firewood', qty: 10 });
    if (id === 'wages') dispatch(sim, { t: 'policy', set: { wage: goingWage(sim) } });
    if (fix) heed(sim, fix);
  }
  const hut = s.buildings.find((b) => b.what === 'woodcutter');
  const recipe = s.stock.firewood < 20 ? 1 : s.stock.timber < 20 ? 0 : hut?.recipe;
  if (hut && recipe !== undefined && recipe !== hut.recipe) dispatch(sim, { t: 'recipe', id: hut.id, recipe });
}

/** A morning's decisions. Call it once a day, after dawn. */
export function follow(sim: Sim): void {
  const { s, plan } = sim;
  if (s.over) return;
  // Whatever's on the first button, if there's the money for it.
  for (const c of [...s.callers]) {
    const first = answers(sim, c).find((a) => a.can.ok);
    if (first) dispatch(sim, { t: 'answer', who: c.id, choice: first.n });
  }
  const due = owed(sim);
  if (due !== null) dispatch(sim, { t: 'liberty', id: LIBERTY_LIST.find((l) => l.rank === due)!.id });
  if (taught(sim, 'seat') && s.coin > 300) hireAny(sim);
  list(sim);
  remedies(sim);

  if (taught(sim, 'sale') && vacancies(sim) > 0 && freeBeds(sim) === 0) raise(sim, 'cottage');
  const piles = GOOD_LIST.map((g) => g.id).filter((g) => s.stock[g] > plan.room * 0.7 && !s.orders[g]?.sell);
  const most = piles.sort((a, b) => s.stock[b] * GOODS[b].price - s.stock[a] * GOODS[a].price)[0];
  if (most && taught(sim, 'orders')) dispatch(sim, { t: 'order', good: most, order: { keep: plan.room * 0.4, sell: true, buy: false } });
  else if (most && taught(sim, 'sale')) dispatch(sim, { t: 'sell', good: most, qty: 10 });
  if (taught(sim, 'order')) {
    const letter = offers(sim).find((c) => s.stock[c.good] >= c.qty * 0.4);
    if (letter && signed(sim).length === 0) dispatch(sim, { t: 'sign', id: letter.id });
    for (const c of signed(sim)) dispatch(sim, { t: 'deliver', id: c.id, qty: c.qty });
  }
  if (taught(sim, 'caravan')) caravans(sim);
}
