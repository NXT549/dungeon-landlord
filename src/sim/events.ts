/** What the world does to you, and when. */
import { B, BUILDINGS, EVENTS, EVENT_LIST, LEASES, TOWN_IDS, type Bundle, type EventId, type Outcome, type TownId } from '../data';
import { OK, at, clamp, dayOf, entries, going, hours, no, now, pay, refresh, seasonNo, take, yearOf } from './core';
import { standing } from './crown';
import { house, served } from './homes';
import { netWorth } from './ledger';
import { join } from './people';
import { between, chance, pick, rnd } from './rng';
import type { Result, Sim } from './types';
import { shareOut } from './work';

/** The first night of a season: whether anything happens in it, what, and which day. Drawn now, kept quiet. */
export function draw(sim: Sim): void {
  const { s } = sim;
  s.coming = null;
  if (seasonNo(s.tick) < B.QUIET || !chance(s, 'events', LEASES[s.lease].trouble)) return;
  const fits = EVENT_LIST.filter((e) => e.weight > 0 && e.year <= yearOf(s.tick) && e.seasons.includes(now(sim)) && !going(sim, e.id));
  let roll = rnd(s, 'events') * fits.reduce((n, e) => n + e.weight, 0);
  const got = fits.find((e) => (roll -= e.weight) < 0) ?? fits[0];
  if (got) s.coming = { id: got.id, at: at(s.tick, between(s, 'events', 0, B.DAYS - 5), 9) };
}

/** Every hour: whether today's the day, and whether anything has run its course. */
export function news(sim: Sim): void {
  const { s } = sim;
  if (s.coming && s.tick >= s.coming.at) {
    const { id } = s.coming;
    s.coming = null;
    happen(sim, id);
  }
  for (const h of [...s.events]) {
    if (s.tick < h.until) continue;
    s.events = s.events.filter((x) => x !== h);
    sim.out.push({ t: 'eventOver', id: h.id, town: h.town });
  }
  // Silence is taken for a yes.
  if (s.question && s.tick >= s.question.until) answer(sim, 0);
}

export function happen(sim: Sim, id: EventId): void {
  const { s } = sim;
  const def = EVENTS[id];
  let town: TownId | undefined;
  if (id === 'embargo') town = pick(s, 'events', TOWN_IDS);
  if (id === 'fire') return burn(sim);
  if (id === 'plague') {
    const well = s.settlers.filter((p) => p.sick === 0);
    for (let n = Math.ceil(s.settlers.length * B.PLAGUE.start); n > 0 && well.length; n--) {
      well.splice(Math.floor(rnd(s, 'events') * well.length), 1)[0]!.sick = B.SICK_DAYS;
    }
  }
  if (def.days > 0) s.events.push({ id, until: s.tick + hours(def.days), ...(town ? { town } : {}) });
  if (def.choices) s.question = { id, until: s.tick + hours(B.ANSWER_DAYS) };
  sim.out.push({ t: 'event', id, ...(town ? { town } : {}) });
}

/** Anything with timber in it. A well near enough puts it out. Failing that it's shut, and a store loses whatever there's no longer room for. */
function burn(sim: Sim): void {
  const { s } = sim;
  const could = s.buildings.filter((b) => b.level > 0 && !b.hurt && b.todo === 0 && (BUILDINGS[b.what].goods.timber ?? 0) > 0);
  if (could.length === 0) return;
  const b = pick(s, 'events', could);
  const saved = served(sim, b.at, 'well');
  const lost: Bundle = {};
  if (!saved) {
    b.hurt = true;
    b.batch = null;
    refresh(sim);
    for (const [g, n] of entries(s.stock)) if (n > sim.plan.room) lost[g] = take(sim, g, n - sim.plan.room);
    house(sim);
    shareOut(sim);
  }
  sim.out.push({ t: 'event', id: 'fire', what: b.what, saved, lost });
}

/** What a share of everything comes to. The King rounds it, to keep it simple. */
export const levy = (sim: Sim, share: number): number => Math.max(0, Math.round((netWorth(sim) * share) / 5) * 5);

export function answer(sim: Sim, choice: number): Result {
  const { question } = sim.s;
  if (!question) return no('Nobody’s waiting for an answer.');
  const chosen = EVENTS[question.id].choices?.[choice];
  if (!chosen) return no('That wasn’t one of the answers.');
  sim.s.question = null;
  if (chosen.then) befall(sim, chosen.then, question.id);
  return OK;
}

/** Everything in an outcome, at once. */
function befall(sim: Sim, o: Outcome, asked: EventId): void {
  const { s } = sim;
  if (o.levy) pay(sim, 'dues', -levy(sim, o.levy));
  if (o.standing) standing(sim, o.standing);
  if (o.mood) for (const p of s.settlers) p.mood = clamp(p.mood + o.mood, 0, 100);
  if (o.settlers) join(sim, o.settlers, dayOf(s.tick));
  if (o.starts) {
    const until = s.events.find((h) => h.id === asked)?.until ?? s.tick + hours(EVENTS[o.starts].days);
    s.events.push({ id: o.starts, until });
  }
}
