/**
 * Everybody the soak tests play as: people who do nothing, people who know what they're doing, people who think they've found a trick, and
 * people who press anything. Each is a function to call once a day, after dawn, and some of them do something every hour as well.
 */
import { B, BUILDINGS, GOALS, GOODS, GOOD_LIST, GREAT, LIBERTY_LIST, TOWN_LIST, type BuildingId, type GoodId, type TownId } from '../../src/data';
import {
  atWork, buyCost, canBuyDeed, canGive, canTake, cartRoom, deedPrice, dispatch, duty, hourOf, now, offer, open, outFrom, pay, priceOf, roadCost, roadDays, saleValue, space, usualPrice, vacancies,
  wake, type Action, type Building, type Sim,
} from '../../src/sim';
import { play, plot, put, type Habits } from './bot';
import { dice, idea } from './monkey';
import { follow } from './steward';

export type Kind = 'idle' | 'sensible' | 'greedy' | 'hostile';

export interface Player {
  kind: Kind;
  /** What they're up to, for the table. */
  text: string;
  /** Somebody new for each game, since some of them remember things. */
  sit: (seed: number) => { daily: (sim: Sim) => void; hourly?: (sim: Sim) => void };
}

const habit = (kind: Kind, text: string, habits: Habits): Player => ({ kind, text, sit: () => ({ daily: (sim) => play(sim, habits) }) });

// ---------------------------------------------------------------------------------------------
// Tricks
// ---------------------------------------------------------------------------------------------

/** Buys whatever's cheap here and dear there, carries it over, and does the same thing on the way back. */
function errands(sim: Sim): void {
  for (const yard of sim.s.buildings) {
    if (yard.what !== 'yard' || !open(yard) || outFrom(sim, yard.id) || atWork(sim, yard.id).length < BUILDINGS.yard.hands) continue;
    const purse = Math.floor(Math.max(0, sim.s.coin - 150) / 2);
    const trips = TOWN_LIST.map(({ id }) => trip(sim, yard, id, purse)).sort((a, b) => b.daily - a.daily);
    const best = trips[0]!;
    if (best.daily <= 0 || !best.out) continue;
    const { town, out, back } = best;
    const short = Math.ceil(out.n - sim.s.stock[out.g]);
    if (short > 0) dispatch(sim, { t: 'buy', good: out.g, qty: short });
    const buy = back ? { [back.g]: back.n } : {};
    dispatch(sim, { t: 'send', yard: yard.id, plan: { town, load: { [out.g]: out.n }, buy, purse: back ? purse : 0, guards: false, repeat: false } });
  }
}

interface Lot {
  g: GoodId;
  n: number;
  gain: number;
}

function trip(sim: Sim, yard: Building, town: TownId, purse: number): { town: TownId; out: Lot | null; back: Lot | null; daily: number } {
  const room = cartRoom(sim, yard);
  const best = (lots: Lot[]): Lot | null => lots.filter((l) => l.n >= 1 && l.gain > 0).sort((a, b) => b.gain - a.gain)[0] ?? null;
  const share = 1 - duty(sim, town);
  const out = best(GOOD_LIST.flatMap(({ id: g, loads }) => [0.25, 0.5, 1].map((part) => {
    const n = Math.floor(Math.min((room / loads) * part, canGive(sim, 'home', g) + sim.s.stock[g], canTake(sim, town, g)));
    return { g, n, gain: saleValue(sim, town, g, n) * share - buyCost(sim, 'home', g, n) };
  })));
  const back = best(GOOD_LIST.flatMap(({ id: g, loads }) => [0.25, 0.5, 1].map((part) => {
    const n = Math.floor(Math.min((room / loads) * part, space(sim, g), canGive(sim, town, g), purse / priceOf(sim, town, g) / 1.5));
    return { g, n, gain: saleValue(sim, 'home', g, n) - buyCost(sim, town, g, n) };
  })));
  return { town, out, back, daily: ((out?.gain ?? 0) + (back?.gain ?? 0) - roadCost(town)) / (2 * roadDays(sim, town)) };
}

/** Nothing but carts. */
const merchant: Player = {
  kind: 'greedy', text: 'Makes nothing but supper, and puts everything into carts',
  sit: () => ({
    daily: (sim) => {
      play(sim, { trades: ['fishery'] });
      if (sim.s.rank >= 1 && vacancies(sim) < 2) put(sim, 'yard', plot(sim, 'yard'), 60);
      errands(sim);
    },
  }),
};

/** Buys low, sells high, and does nothing in between but build somewhere to keep it. */
const hoarder: Player = {
  kind: 'greedy', text: 'Buys everything when it’s cheap and sits on it until it isn’t',
  sit: () => ({
    daily: (sim) => {
      play(sim);
      const spare = sim.s.coin - sim.s.settlers.length * B.WAGE.start * 5 - 100;
      for (const { id: g } of GOOD_LIST) {
        const at = priceOf(sim, 'home', g) / usualPrice('home', g);
        const has = sim.s.orders[g]?.keep ?? 0;
        // Whatever's in the store stays there until somebody's desperate for it.
        dispatch(sim, { t: 'order', good: g, order: { keep: at > 1.25 ? has : Math.max(has, Math.floor(sim.plan.room * 0.9)), sell: true, buy: at < 0.75 && spare > 0 } });
      }
      const full = GOOD_LIST.filter(({ id: g }) => sim.s.stock[g] > sim.plan.room * 0.8).length;
      if (full > 1 && spare > 200) put(sim, 'storehouse', plot(sim, 'storehouse'), 200);
    },
  }),
};

/** Pays well when anybody's looking and badly when it's time to pay. */
const fiddler: Player = {
  kind: 'greedy', text: 'Changes every policy twice a day, to be generous when it’s free',
  sit: () => ({
    daily: (sim) => play(sim),
    hourly: (sim) => {
      const next = hourOf(sim.s.tick) + 1;
      // Before anybody sets out, before anybody's paid, and before anybody buys anything.
      if (next === B.DAWN[now(sim)]) dispatch(sim, { t: 'policy', set: { wage: B.WAGE.max, rent: B.RENT.min, provisions: 'free', toll: 0 } });
      if (next === B.EVENING) dispatch(sim, { t: 'policy', set: { wage: B.WAGE.start, rent: B.RENT.start, provisions: 'full', toll: B.TOLL.max } });
      if (next === B.EVENING + 2) dispatch(sim, { t: 'policy', set: { toll: B.TOLL.start } });
    },
  }),
};

/** Spends whatever there is on whatever's next to it. */
const surveyor: Player = {
  kind: 'greedy', text: 'Buys the island first and thinks about it afterwards',
  sit: () => ({
    daily: (sim) => {
      play(sim);
      const next = sim.s.land.findIndex((_, at) => canBuyDeed(sim, at).ok && deedPrice(sim, at) + 80 < sim.s.coin);
      if (next >= 0) dispatch(sim, { t: 'deed', at: next });
    },
  }),
};

// ---------------------------------------------------------------------------------------------
// Everybody
// ---------------------------------------------------------------------------------------------

/** What a single trade needs, from the ground up. Whoever's in it still has to eat, so everybody fishes. */
const ALONE: Record<string, readonly BuildingId[]> = {
  bread: ['farm', 'mill', 'bakery'], timber: ['woodcutter'], stone: ['quarry'], cloth: ['sheepfold', 'weaver'], ale: ['farm', 'brewhouse'], tools: ['mine', 'smithy', 'woodcutter'], fish: ['fishery'],
};

export const PLAYERS: Record<string, Player> = {
  nobody: { kind: 'idle', text: 'Isn’t there', sit: () => ({ daily: () => {} }) },
  allowance: {
    kind: 'idle', text: 'Isn’t there, but sends money and has left an order for food and firewood',
    sit: () => ({
      daily: (sim) => {
        if (sim.s.coin < 1000) pay(sim, 'market', 2000);
        if (!sim.s.orders.bread) for (const good of ['bread', 'fish', 'firewood'] as const) dispatch(sim, { t: 'order', good, order: { keep: 60, sell: false, buy: true } });
      },
    }),
  },
  steward: { kind: 'sensible', text: 'Does what the list says, and nothing else', sit: () => ({ daily: follow }) },
  // Everybody has their own idea of what to claim and what to leave behind.
  bot: {
    kind: 'sensible', text: 'Reads the tooltips',
    sit: (seed) => {
      const claims = LIBERTY_LIST.filter((l) => LIBERTY_LIST.filter((x) => x.rank === l.rank).indexOf(l) === seed % 3).map((l) => l.id);
      const raises = GREAT.map((_, i) => GREAT[(i + seed) % GREAT.length]!);
      return { daily: (sim) => play(sim, { claims, raises }) };
    },
  },

  miser: habit('greedy', 'The lowest wages and the highest rent and toll there are', { policy: { wage: B.WAGE.min, rent: B.RENT.max, toll: B.TOLL.max, provisions: 'full' } }),
  saint: habit('greedy', 'The highest wages, no rent and free suppers', { policy: { wage: B.WAGE.max, rent: 0, toll: 0, provisions: 'free' } }),
  borrower: habit('greedy', 'Borrows all there is, always, and pays none of it back', { repays: false }),
  courtier: habit('greedy', 'Signs everything, and buys in whatever it takes', { signs: true }),
  tenant: habit('greedy', 'Never asks for a charter, and saves up instead', { rises: false }),
  merchant,
  hoarder,
  fiddler,
  surveyor,
  ...Object.fromEntries(Object.entries(ALONE).map(([of, trades]) => [`only ${of}`, habit('greedy', `Only goes in for ${of}`, { trades: ['fishery', ...trades] })])),

  monkey: {
    kind: 'hostile', text: 'Presses anything, all day',
    sit: (seed) => {
      const rand = dice(seed);
      return { daily: () => {}, hourly: (sim) => void dispatch(sim, idea(sim, rand)) };
    },
  },
  vandal: {
    kind: 'hostile', text: 'The same, in the office of somebody who can play, with money always coming in',
    sit: (seed) => {
      const rand = dice(seed * 7919);
      return {
        daily: (sim) => {
          if (sim.s.coin < 100) pay(sim, 'market', 1500);
          play(sim);
        },
        hourly: (sim) => void dispatch(sim, idea(sim, rand)),
      };
    },
  },
};

// ---------------------------------------------------------------------------------------------
// There and back
// ---------------------------------------------------------------------------------------------

/** Everything that can be done and undone at once. Returns the first that leaves anybody better off for it. */
export function roundTrip(sim: Sim): string | null {
  // Without the steward's list, which pays for things that are worth doing once.
  const text = JSON.stringify({ ...sim.s, goal: GOALS.length, resolve: null });
  const worth = (at: Sim): number => at.s.coin + GOOD_LIST.reduce((n, { id }) => n + at.s.stock[id] * GOODS[id].price, 0) - at.s.loans.reduce((n, l) => n + l.owed, 0);
  const was = worth(sim);
  const tries = (name: string, there: Action, back: (at: Sim) => Action | null, good?: GoodId): string | null => {
    const at = wake(JSON.parse(text) as Sim['s']);
    if (!dispatch(at, there).ok) return null;
    const undo = back(at);
    if (!undo || !dispatch(at, undo).ok) return null;
    // If it didn't all go back, that was trade, and what somebody made by it is their own affair.
    if (good && Math.abs(at.s.stock[good] - sim.s.stock[good]) > 1e-6) return null;
    return worth(at) > was + 1e-6 ? `${name} and back again made ${(worth(at) - was).toFixed(2)} marks` : null;
  };
  for (const { id: good } of GOOD_LIST) {
    // Sometimes there isn't as much as was asked for, so what goes back is whatever came.
    const moved = (at: Sim): number => Math.abs(at.s.stock[good] - sim.s.stock[good]);
    for (const qty of [1, 10]) {
      const found =
        tries(`Buying ${good}`, { t: 'buy', good, qty }, (at) => ({ t: 'sell', good, qty: moved(at) }), good) ??
        tries(`Selling ${good}`, { t: 'sell', good, qty }, (at) => ({ t: 'buy', good, qty: moved(at) }), good) ??
        tries(`Buying a visitor’s ${good}`, { t: 'buyVisit', good, qty }, (at) => ({ t: 'sellVisit', good, qty: moved(at) }), good) ??
        tries(`Selling a visitor ${good}`, { t: 'sellVisit', good, qty }, (at) => ({ t: 'buyVisit', good, qty: moved(at) }), good);
      if (found) return found;
    }
  }
  for (const what of Object.keys(BUILDINGS) as BuildingId[]) {
    const at = plot(sim, what);
    const found = at === undefined ? null : tries(`Putting up a ${what}`, { t: 'place', what, at }, (x) => ({ t: 'demolish', id: x.plan.at[at]!.id }));
    if (found) return found;
  }
  for (const lender of ['abbey', 'bardolf', 'goldsmiths'] as const) {
    const amount = offer(sim, lender);
    const found = tries(`Borrowing from ${lender}`, { t: 'borrow', lender, amount }, (x) => {
      const loan = x.s.loans.at(-1);
      return loan ? { t: 'repay', id: loan.id, amount: loan.owed } : null;
    });
    if (found) return found;
  }
  for (const who of sim.s.candidates) {
    const found = tries(`Hiring the ${who}`, { t: 'hire', who }, () => ({ t: 'dismiss', who }));
    if (found) return found;
  }
  return null;
}
