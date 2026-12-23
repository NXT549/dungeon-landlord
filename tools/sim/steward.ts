/**
 * A first-time player: does what the steward's list says next, keeps up what it has already taught, mends what breaks
 * and buys in what runs out. It never looks at a price or a policy, and it never plans. If its people starve beside a
 * full store, the list is giving bad advice, and the soak tests hold it to that.
 */
import { BUILDINGS, CHARTERS, GOALS, GOODS, GOOD_LIST, type BuildingId, type GoodId } from '../../src/data';
import {
  alerts, allowed, beds, canBuyDeed, canImprove, canPetition, dispatch, flood, freeBeds, hasSquare, offers, signed, vacancies, type Sim,
} from '../../src/sim';
import { bestFor, caravans, has, plot, put } from './bot';

/** What each good on the list takes, from the ground up. */
const CHAIN: Partial<Record<GoodId, readonly BuildingId[]>> = {
  bread: ['farm', 'mill', 'bakery'], cloth: ['sheepfold', 'weaver'], tools: ['mine', 'smithy'],
};
/** The list says to keep starting new trades, so whatever there's least of is next. */
const TRADES: readonly BuildingId[] = ['farm', 'woodcutter', 'fishery', 'mill', 'bakery', 'sheepfold', 'weaver', 'brewhouse', 'mine', 'smithy', 'quarry'];
const taught = (sim: Sim, goal: string): boolean => sim.s.goal >= GOALS.findIndex((g) => g.id === goal);

/** Buys towards the nearest ground that would take one. A mountain can be a deed or two away, as the list says. */
function toward(sim: Sim, what: BuildingId): void {
  const { land } = sim.s;
  const would = land.flatMap((tile, at) => (!tile.own && BUILDINGS[what].terrain.includes(tile.t) ? [at] : []));
  const far = flood(would, (at) => land[at]!.t !== 'water');
  const [at] = land.map((_, i) => i).filter((i) => canBuyDeed(sim, i).ok).sort((a, b) => far[a]! - far[b]!);
  if (at !== undefined) dispatch(sim, { t: 'deed', at });
}

function raise(sim: Sim, what: BuildingId): void {
  // One thing at a time.
  if (sim.s.buildings.some((b) => b.level === 0)) return;
  const at = BUILDINGS[what].recipes ? bestFor(sim, what) : plot(sim, what);
  if (at === undefined && taught(sim, 'land')) toward(sim, what);
  put(sim, what, at, 0);
}

/** Whatever's next on the list. */
function list(sim: Sim): void {
  const next = GOALS[sim.s.goal]?.done;
  if (!next) return;
  if ('built' in next) raise(sim, next.built === 'tavern' && has(sim, 'brewhouse') === 0 ? 'brewhouse' : next.built);
  else if ('made' in next) CHAIN[next.made]?.filter((what) => has(sim, what) === 0).slice(0, 1).forEach((what) => raise(sim, what));
  else if ('stock' in next) dispatch(sim, { t: 'buy', good: next.stock, qty: 10 });
  else if ('rank' in next) {
    if (canPetition(sim).ok) dispatch(sim, { t: 'charter' });
    // Nobody takes on more people when they've just been told they're losing money, or when there are enough already.
    else if (alerts(sim).some((a) => a.id === 'losing' || a.id === 'broke') || sim.s.settlers.length >= CHARTERS[next.rank]!.settlers) return;
    else if (beds(sim) < sim.s.settlers.length + 3) raise(sim, 'cottage');
    else if (vacancies(sim) === 0) raise(sim, TRADES.filter((what) => allowed(sim, what).ok).sort((a, b) => has(sim, a) - has(sim, b))[0]!);
  } else if ('count' in next && next.count === 'deeds') toward(sim, 'cottage');
  else if ('count' in next && next.count === 'improved') {
    const first = sim.s.buildings.find((b) => canImprove(sim, b).ok);
    if (first) dispatch(sim, { t: 'improve', id: first.id });
  } else if ('count' in next && next.count === 'stalls' && hasSquare(sim)) dispatch(sim, { t: 'stall', n: 0, guild: 'victuallers' });
  else if ('count' in next && next.count === 'caravans' && has(sim, 'yard') === 0) raise(sim, 'yard');
}

/** Only what's broken, or has run out. */
function remedies(sim: Sim): void {
  const { s } = sim;
  for (const b of s.buildings) if (b.hurt && b.todo === 0) dispatch(sim, { t: 'mend', id: b.id });
  for (const { id } of alerts(sim)) {
    if (id === 'food') dispatch(sim, { t: 'buy', good: 'bread', qty: 10 });
    if (id === 'fuel') dispatch(sim, { t: 'buy', good: 'firewood', qty: 10 });
  }
  const hut = s.buildings.find((b) => b.what === 'woodcutter');
  const recipe = s.stock.firewood < 20 ? 1 : s.stock.timber < 20 ? 0 : hut?.recipe;
  if (hut && recipe !== undefined && recipe !== hut.recipe) dispatch(sim, { t: 'recipe', id: hut.id, recipe });
}

/** A morning's decisions. Call it once a day, after dawn. */
export function follow(sim: Sim): void {
  const { s, plan } = sim;
  if (s.over) return;
  if (s.question) dispatch(sim, { t: 'answer', choice: 0 });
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
