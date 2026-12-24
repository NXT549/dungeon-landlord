/**
 * Everything a player can do. The interface sends one of these and gets back either "done" or a reason why not, in
 * words it can show as they are. Nothing else changes a game from outside.
 */
import {
  B, BUILDINGS, CALLERS, GOODS, GUILDS, LENDERS, LIBERTIES, OFFICERS, TOWNS,
  type BuildingId, type CallerId, type GoodId, type GuildId, type LenderId, type LibertyId, type OfficerId,
} from '../data';
import { buyDeed, clear, demolish, improve, mend, place } from './build';
import { answer } from './callers';
import { OK, clamp, no, tally, watched } from './core';
import { claim, decline, deliver, gift, petition, sign } from './crown';
import { goals } from './goals';
import { dismiss, hire } from './household';
import { borrow, repay } from './loans';
import { buy, hasSquare, sell } from './market';
import { retire } from './record';
import { buyFromVisit, sellToVisit, send } from './trade';
import type { Building, Order, Policy, Result, Sim, TripPlan } from './types';
import { byClaim, crewOf, places, shareOut } from './work';

export type Action =
  | { t: 'place'; what: BuildingId; at: number }
  | { t: 'improve'; id: number }
  | { t: 'mend'; id: number }
  | { t: 'demolish'; id: number }
  | { t: 'deed'; at: number }
  | { t: 'clear'; at: number }
  | { t: 'hands'; id: number; want: number }
  | { t: 'first'; id: number; on: boolean }
  | { t: 'recipe'; id: number; recipe: number }
  | { t: 'assign'; who: number; job: number | null }
  | { t: 'sell'; good: GoodId; qty: number }
  | { t: 'buy'; good: GoodId; qty: number }
  | { t: 'order'; good: GoodId; order: Order | null }
  | { t: 'policy'; set: Partial<Policy> }
  | { t: 'stall'; n: number; guild: GuildId | null }
  | { t: 'send'; yard: number; plan: TripPlan }
  | { t: 'stay'; yard: number }
  | { t: 'sellVisit'; good: GoodId; qty: number }
  | { t: 'buyVisit'; good: GoodId; qty: number }
  | { t: 'sign'; id: number }
  | { t: 'decline'; id: number }
  | { t: 'deliver'; id: number; qty: number }
  | { t: 'charter' }
  | { t: 'gift' }
  | { t: 'borrow'; lender: LenderId; amount: number }
  | { t: 'repay'; id: number; amount: number }
  | { t: 'answer'; who: CallerId; choice: number }
  | { t: 'liberty'; id: LibertyId }
  | { t: 'hire'; who: OfficerId }
  | { t: 'dismiss'; who: OfficerId }
  | { t: 'retire' }
  | { t: 'rename'; name: string };

export function dispatch(sim: Sim, a: Action): Result {
  if (sim.s.over) return no('It’s over. The furniture has been itemised.');
  const result = watched(sim, () => act(sim, a));
  if (result.ok) goals(sim);
  return result;
}

const GONE = 'That isn’t there any more.';

function act(sim: Sim, a: Action): Result {
  const on = (id: number, then: (b: Building) => Result): Result => {
    const b = sim.plan.byId.get(id);
    return b ? then(b) : no(GONE);
  };
  switch (a.t) {
    case 'place': return a.what in BUILDINGS ? place(sim, a.what, a.at) : no(GONE);
    case 'improve': return on(a.id, (b) => improve(sim, b));
    case 'mend': return on(a.id, (b) => mend(sim, b));
    case 'demolish': return on(a.id, (b) => demolish(sim, b));
    case 'deed': return buyDeed(sim, a.at);
    case 'clear': return clear(sim, a.at);
    case 'hands': return on(a.id, (b) => hands(sim, b, a.want));
    case 'first': return on(a.id, (b) => {
      b.first = a.on;
      shareOut(sim);
      return OK;
    });
    case 'recipe': return on(a.id, (b) => {
      if (!BUILDINGS[b.what].pick || !BUILDINGS[b.what].recipes?.[a.recipe]) return no('They don’t know how to make that.');
      b.recipe = a.recipe;
      return OK;
    });
    case 'assign': return assign(sim, a.who, a.job);
    case 'sell': return a.good in GOODS ? sell(sim, a.good, a.qty) : no(GONE);
    case 'buy': return a.good in GOODS ? buy(sim, a.good, a.qty) : no(GONE);
    case 'order': return order(sim, a.good, a.order);
    case 'policy': return policy(sim, a.set);
    case 'stall': return stall(sim, a.n, a.guild);
    case 'send': return a.plan.town in TOWNS ? send(sim, sim.plan.byId.get(a.yard), a.plan) : no(GONE);
    case 'stay': return on(a.yard, (b) => {
      if (b.plan) b.plan = { ...b.plan, repeat: false };
      return OK;
    });
    case 'sellVisit': return a.good in GOODS ? sellToVisit(sim, a.good, a.qty) : no(GONE);
    case 'buyVisit': return a.good in GOODS ? buyFromVisit(sim, a.good, a.qty) : no(GONE);
    case 'sign': return sign(sim, a.id);
    case 'decline': return decline(sim, a.id);
    case 'deliver': return deliver(sim, a.id, a.qty);
    case 'charter': return petition(sim);
    case 'gift': return gift(sim);
    case 'borrow': return a.lender in LENDERS ? borrow(sim, a.lender, Math.floor(a.amount)) : no(GONE);
    case 'repay': return repay(sim, a.id, a.amount);
    case 'answer': return a.who in CALLERS ? answer(sim, a.who, a.choice) : no(GONE);
    case 'liberty': return a.id in LIBERTIES ? claim(sim, a.id) : no(GONE);
    case 'hire': return a.who in OFFICERS ? hire(sim, a.who) : no(GONE);
    case 'dismiss': return a.who in OFFICERS ? dismiss(sim, a.who) : no(GONE);
    case 'retire': return retire(sim);
    case 'rename': {
      const name = a.name.trim().slice(0, 24);
      if (!name) return no('It has to be called something.');
      sim.s.name = name;
      return OK;
    }
  }
}

function hands(sim: Sim, b: Building, want: number): Result {
  if (places(b) === 0) return no('Nobody works there.');
  if (!Number.isFinite(want)) return no('That isn’t an amount.');
  b.want = clamp(Math.round(want), 0, places(b));
  shareOut(sim);
  return OK;
}

/**
 * One person, one job, by name, and they'll stay in it. Taking somebody off a job gives up the place as well, or the next idle hand
 * would have it. If there's no place where they're going, whoever's least use there goes the other way.
 */
function assign(sim: Sim, who: number, job: number | null): Result {
  const p = sim.s.settlers.find((x) => x.id === who);
  if (!p) return no('They’ve left.');
  if (p.job === job) {
    p.told = job !== null;
    return OK;
  }
  const from = p.job === null ? undefined : sim.plan.byId.get(p.job);
  if (job === null) {
    if (from) from.want = Math.max(0, crewOf(sim, from.id).length - 1);
    p.job = null;
  } else {
    const to = sim.plan.byId.get(job);
    if (!to || places(to) === 0) return no('There’s no work there.');
    const crew = crewOf(sim, job).length;
    if (crew < places(to)) {
      if (from) from.want = Math.max(0, crewOf(sim, from.id).length - 1);
      to.want = Math.max(to.want, crew + 1);
    } else {
      const other = byClaim(sim, to)[0]!;
      other.job = p.job;
      other.told = false;
    }
    p.job = job;
    p.told = true;
  }
  shareOut(sim);
  return OK;
}

function order(sim: Sim, g: GoodId, o: Order | null): Result {
  if (!(g in GOODS)) return no(GONE);
  if (!o || (!o.sell && !o.buy)) {
    delete sim.s.orders[g];
    return OK;
  }
  if (!(o.keep >= 0) || !Number.isFinite(o.keep)) return no('That isn’t an amount.');
  if (o.sell && !sim.s.orders[g]?.sell) tally(sim, 'orders');
  sim.s.orders[g] = { keep: Math.min(Math.floor(o.keep), B.KEEP_MOST), sell: o.sell, buy: o.buy };
  return OK;
}

/** Policies move in steps, so they read the same on the page as they do in the sums. */
function policy(sim: Sim, set: Partial<Policy>): Result {
  const p = sim.s.policy;
  const step = (n: number | undefined, was: number, { min, max, step: by }: { min: number; max: number; step: number }): number =>
    n === undefined || !Number.isFinite(n) ? was : Math.round(clamp(Math.round(n / by) * by, min, max) * 100) / 100;
  p.wage = step(set.wage, p.wage, B.WAGE);
  p.rent = step(set.rent, p.rent, B.RENT);
  p.toll = step(set.toll, p.toll, B.TOLL);
  p.tariff = step(set.tariff, p.tariff, B.TARIFF);
  if (set.provisions && set.provisions in B.PROVISIONS) p.provisions = set.provisions;
  return OK;
}

function stall(sim: Sim, n: number, guild: GuildId | null): Result {
  const { stalls } = sim.s;
  if (!hasSquare(sim)) return no('Stalls go in a market square. Build one first.');
  if (!(n in stalls)) return no('Your charter doesn’t stretch to another stall.');
  if (guild !== null && !(guild in GUILDS)) return no(GONE);
  if (guild !== null && stalls[n] === null) tally(sim, 'stalls');
  stalls[n] = guild;
  return OK;
}
