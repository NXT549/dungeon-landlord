/** The clock, the board, the treasury and the stores. */
import { B, BUILDINGS, GOODS, type Bundle, type EventId, type GoodId, type Season, season } from '../data';
import { lower, num } from './format';
import { HEXES, flood } from './hex';
import { times } from './force';
import type { Building, Flow, GameState, Heading, Plan, Result, Sim } from './types';

export const OK: Result = { ok: true };
export const no = (why: string): Result => ({ ok: false, why });

export const EMPTY = 'The treasury is empty. Nothing can be bought until it isn’t.';

export const clamp = (n: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, n));
/** Dust left over from sums isn't goods. */
export const DUST = 1e-6;

// ---------------------------------------------------------------------------------------------
// The clock
// ---------------------------------------------------------------------------------------------

/** In days. */
export const YEAR = B.DAYS * 4;
export const hours = (days: number): number => Math.round(days * B.HOURS);
export const dayOf = (tick: number): number => Math.floor(tick / B.HOURS);
export const hourOf = (tick: number): number => tick % B.HOURS;
/** Seasons since the start. */
export const seasonNo = (tick: number): number => Math.floor(dayOf(tick) / B.DAYS);
export const seasonOf = (tick: number): Season => season(seasonNo(tick));
/** Years are counted from 1, like birthdays aren't. */
export const yearOf = (tick: number): number => Math.floor(dayOf(tick) / YEAR) + 1;
/** The day of the season, from 1. */
export const dateOf = (tick: number): number => (dayOf(tick) % B.DAYS) + 1;
export const now = (sim: Sim): Season => seasonOf(sim.s.tick);

export function daylight(tick: number): boolean {
  const s = seasonOf(tick);
  const h = hourOf(tick);
  return h >= B.DAWN[s] && h < B.DAWN[s] + B.DAYLIGHT[s];
}

/** The next time the clock says `hour`, at least `days` whole days on. */
export const at = (tick: number, days: number, hour: number): number => (dayOf(tick) + days) * B.HOURS + hour;

// ---------------------------------------------------------------------------------------------
// The board
// ---------------------------------------------------------------------------------------------

/** Works out again everything that hangs on what stands where. Call it after changing a building, a border or the household. */
export function refresh(sim: Sim): void {
  sim.plan = survey(sim.s);
  sim.plan.room = Math.round(sim.plan.room * times(sim, 'room'));
}

/** Wraps a state in what the rules need to run it. */
export function wake(s: GameState): Sim {
  const sim: Sim = { s, out: [], plan: survey(s) };
  refresh(sim);
  return sim;
}

function survey(s: GameState): Plan {
  const on: (Building | undefined)[] = Array<Building | undefined>(HEXES).fill(undefined);
  const byId = new Map<number, Building>();
  let room = 0;
  const stores: number[] = [];
  const grants: Building[] = [];
  for (const b of s.buildings) {
    on[b.at] = b;
    byId.set(b.id, b);
    if (BUILDINGS[b.what].effects && whole(b)) grants.push(b);
    const holds = BUILDINGS[b.what].store;
    if (holds === undefined || b.level === 0 || b.hurt) continue;
    room += holds + (b.level - 1) * B.IMPROVE_STORE;
    stores.push(b.at);
  }
  return {
    at: on,
    byId,
    room,
    walk: flood(stores, (hex) => s.land[hex]!.t !== 'water'),
    parcels: s.land.filter((tile) => tile.own).length,
    // By letter, and not by what comes after what in whoever's language it is: every island goes the same way everywhere.
    grants: grants.sort((a, b) => (a.what < b.what ? -1 : a.what > b.what ? 1 : 0)),
  };
}

/** Finished and open for business. */
export const open = (b: Building): boolean => b.level > 0 && !b.hurt;
/** The same, and with nothing left to add: a great work is no use to anybody until the last stage is done. */
const whole = (b: Building): boolean => open(b) && b.level > (BUILDINGS[b.what].stages?.length ?? 0);
export const count = (sim: Sim, key: string): number => sim.s.count[key] ?? 0;
export const tally = (sim: Sim, key: string, n = 1): void => void (sim.s.count[key] = count(sim, key) + n);

// ---------------------------------------------------------------------------------------------
// The treasury
// ---------------------------------------------------------------------------------------------

/** Writes a line in the books without touching the money. */
export function file(sim: Sim, on: Heading, amount: number): void {
  const { today, season: book } = sim.s.ledger;
  today[on] = (today[on] ?? 0) + amount;
  book[on] = (book[on] ?? 0) + amount;
}

/** The only way money comes in (positive) or goes out (negative), so the books always balance. */
export function pay(sim: Sim, on: Heading, amount: number): void {
  if (amount === 0) return;
  sim.s.coin += amount;
  file(sim, on, amount);
}

/** Runs something, and says so if the treasury went under or came up for air while it did. */
export function watched<T>(sim: Sim, run: () => T): T {
  const under = sim.s.coin < 0;
  const result = run();
  if (under !== sim.s.coin < 0) sim.out.push({ t: under ? 'solvent' : 'overdrawn' });
  return result;
}

/** Whether something can be bought. Nobody extends credit to an empty treasury. */
export function afford(sim: Sim, marks: number, goods: Bundle = {}): Result {
  const { coin, stock } = sim.s;
  if (coin < 0) return no(EMPTY);
  if (coin < marks) return no(`That costs ${num(Math.ceil(marks))} marks. You have ${num(Math.floor(coin))}.`);
  for (const [g, n] of entries(goods)) {
    if (stock[g] + DUST >= n) continue;
    const takes = `That takes ${num(n)} ${lower(GOODS[g].name)}`;
    // However long you waited.
    if (n > sim.plan.room) return no(`${takes}, and your stores only hold ${num(sim.plan.room)} of anything. You’ll want another storehouse.`);
    return no(`${takes}. You have ${num(Math.floor(stock[g]))}.`);
  }
  return OK;
}

// ---------------------------------------------------------------------------------------------
// The stores
// ---------------------------------------------------------------------------------------------

export const entries = (b: Bundle): [GoodId, number][] => Object.entries(b) as [GoodId, number][];
export const space = (sim: Sim, g: GoodId): number => Math.max(0, sim.plan.room - sim.s.stock[g]);

/** Puts goods in the stores, up to what they hold. Returns how many went in. */
export function put(sim: Sim, g: GoodId, n: number, as: keyof Flow | null = null): number {
  const fits = Math.min(n, space(sim, g));
  sim.s.stock[g] += fits;
  if (as) sim.s.flows[g][as] += fits;
  return fits;
}

/** Whatever there's no longer room for is gone. Returns what it was. */
export function spill(sim: Sim): Bundle {
  const lost: Bundle = {};
  for (const [g, n] of entries(sim.s.stock)) if (n > sim.plan.room) lost[g] = take(sim, g, n - sim.plan.room);
  return lost;
}

/** Takes goods out, and never more than there are. Returns how many came. */
export function take(sim: Sim, g: GoodId, n: number, as: keyof Flow | null = null): number {
  const has = sim.s.stock[g];
  const got = n >= has - DUST ? Math.min(n, has) : n;
  sim.s.stock[g] = has - got < DUST ? 0 : has - got;
  if (as) sim.s.flows[g][as] += got;
  return got;
}

// ---------------------------------------------------------------------------------------------
// The news
// ---------------------------------------------------------------------------------------------

export const going = (sim: Sim, id: EventId): boolean => sim.s.events.some((h) => h.id === id);
