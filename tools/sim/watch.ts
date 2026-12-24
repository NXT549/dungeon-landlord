/**
 * Plays a game with somebody looking over its shoulder. Every hour the books have to balance, and every day every number has to be one,
 * nothing can be overdue, and the save has to be something the game would open again.
 */
import { B } from '../../src/data';
import { HEADING_IDS, crewPace, dayOf, going, idle, step, type Sim } from '../../src/sim';
import { wrong } from '../../src/sim/save';

/** Where the first number that isn't one is, however deep, or null. Every number in the state gets looked at. */
function bad(x: unknown): string | null {
  if (typeof x === 'number') return Number.isFinite(x) ? null : ` is ${x}`;
  if (typeof x !== 'object' || x === null) return null;
  for (const k in x) {
    const found = bad((x as Record<string, unknown>)[k]);
    if (found) return `.${k}${found}`;
  }
  return null;
}

/** What has to be true of any game, at any time. Returns the first thing that isn't. */
export function broken(sim: Sim): string | null {
  const { s } = sim;
  const lost = bad(s);
  if (lost) return lost;
  for (const [g, n] of Object.entries(s.stock)) if (n < 0 || n > sim.plan.room + 1e-6) return `${n} ${g} in stores that hold ${sim.plan.room}`;
  for (const [m, goods] of Object.entries(s.markets)) for (const [g, t] of Object.entries(goods)) if (t.s < 0 || t.f <= 0) return `${m} has ${t.s} ${g}`;
  for (const p of s.settlers) {
    if (p.coin < 0 || p.slate < 0) return `${p.name} has ${p.coin} marks and owes ${p.slate}`;
    for (const k of ['food', 'warmth', 'mood'] as const) if (p[k] < 0 || p[k] > 100) return `${p.name}'s ${k} is ${p[k]}`;
  }
  for (const v of s.visit ? Object.values(s.visit.wares) : []) if (v < 0) return `visitors have ${v} of something`;
  for (const c of s.caravans) if (c.coin < 0 || Object.values(c.load).some((n) => n < 0)) return 'a caravan is carrying less than nothing';
  return null;
}

/** Anything that should have happened by now and hasn't. Returns the first. */
export function stuck(sim: Sim): string | null {
  const { s } = sim;
  /** Some things are only looked at once a day, at midnight or at dawn, and dawn moves about. */
  const late = (what: string, by: number, days = 0): string | null =>
    s.tick > by + days * B.HOURS ? `${what} was due on day ${dayOf(by)}, and it’s day ${dayOf(s.tick)}` : null;
  const shut = going(sim, 'quarantine');
  return (
    s.caravans.map((c) => (c.home && shut ? null : late('a caravan', c.until))).find(Boolean) ??
    s.contracts.map((c) => late(`a contract with the ${c.patron}`, c.until, 1)).find(Boolean) ??
    s.loans.map((l) => late(`a loan from ${l.lender}`, l.due, 1)).find(Boolean) ??
    s.events.map((h) => late(`the end of the ${h.id}`, h.until)).find(Boolean) ??
    s.callers.map((c) => late(`an answer for the ${c.id}`, c.until)).find(Boolean) ??
    s.later.map((l) => late(`the ${l.who}, again,`, l.at, 2)).find(Boolean) ??
    s.buildings.map((b) => (b.todo > 0 && idle(sim).some((p) => p.site === null && p.sick === 0) && crewPace(sim, b) <= 0 ? `nobody’s building the ${b.what}` : null)).find(Boolean) ??
    (s.coming && late(`the ${s.coming.id}`, s.coming.at)) ??
    (s.resolve && late('a resolution', s.resolve.until)) ??
    (s.visit ? late('visitors leaving', s.visit.until, 2) : late('visitors', s.nextVisit, 2)) ??
    late('an offer', s.nextOffer, 1) ??
    late('a caller', s.nextCaller, 2)
  );
}

/** Everything that could be the matter with it. */
export const fault = (sim: Sim): string | null => broken(sim) ?? stuck(sim) ?? wrong(sim.s);

/** Runs a game for so many days, or until it's over. `hourly` can do as it likes between one hour and the next. */
export function watch(sim: Sim, days: number, daily?: (sim: Sim) => void, hourly?: (sim: Sim) => void): void {
  const today = (): number => HEADING_IDS.reduce((n, h) => n + (sim.s.ledger.today[h] ?? 0), 0);
  let [coin, written] = [sim.s.coin, today()];
  for (let day = 0; day < days && !sim.s.over; day++) {
    for (let h = 0; h < B.HOURS && !sim.s.over; h++) {
      const before = sim.s.ledger.today;
      step(sim);
      hourly?.(sim);
      if (sim.s.tick % B.HOURS !== 0) continue;
      // Midnight, and the page has turned: what was written on the last one has to match what happened to the money.
      const page = HEADING_IDS.reduce((n, k) => n + (before[k] ?? 0), 0);
      const out = sim.s.coin - coin - (page - written) - today();
      if (Math.abs(out) > 1e-6) throw new Error(`Day ${dayOf(sim.s.tick)}: the books are out by ${out}`);
      coin = sim.s.coin;
      written = today();
    }
    const found = fault(sim);
    if (found) throw new Error(`Day ${dayOf(sim.s.tick)}: ${found}`);
    daily?.(sim);
  }
}
