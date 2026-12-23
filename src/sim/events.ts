/** What the world does to you, and when. */
import { B, EVENTS, EVENT_LIST, LEASES, TOWN_IDS, type EventId, type TownId } from '../data';
import { OK, at, dayOf, going, hours, no, now, pay, seasonNo, yearOf } from './core';
import { standing } from './crown';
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
  if (id === 'fire') {
    const could = s.buildings.filter((b) => b.level > 0 && !b.hurt && b.todo === 0 && b.what !== 'hall' && b.want > 0);
    if (could.length === 0) return;
    const b = pick(s, 'events', could);
    b.hurt = true;
    b.batch = null;
    shareOut(sim);
    sim.out.push({ t: 'event', id, what: b.what });
    return;
  }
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

/** What the King thinks you can spare. */
export const warTax = (sim: Sim): number => Math.max(0, Math.round((netWorth(sim) * B.WAR_TAX) / 5) * 5);

export function answer(sim: Sim, choice: 0 | 1): Result {
  const { s } = sim;
  if (!s.question) return no('Nobody’s waiting for an answer.');
  const { id } = s.question;
  s.question = null;
  if (id === 'tax') {
    if (choice === 0) pay(sim, 'dues', -warTax(sim));
    else standing(sim, -B.WAR_TAX_STANDING);
  } else if (id === 'plague' && choice === 0) {
    // For as long as the plague lasts, however long the decision took.
    const plague = s.events.find((h) => h.id === 'plague');
    if (plague) s.events.push({ id: 'quarantine', until: plague.until });
  } else if (id === 'refugees') {
    if (choice === 0) {
      join(sim, B.REFUGEES, dayOf(s.tick));
      standing(sim, B.REFUGEES_STANDING);
    } else for (const p of s.settlers) p.mood = Math.max(0, p.mood - B.REFUGEES_MOOD);
  }
  return OK;
}
