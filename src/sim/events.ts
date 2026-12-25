/** What the world does to you, and when. */
import { B, BUILDINGS, EVENTS, EVENT_LIST, LEASES, TOWN_IDS, type Bundle, type EventId, type TownId } from '../data';
import { call } from './callers';
import { at, going, hours, now, refresh, seasonNo, spill, yearOf } from './core';
import { plus } from './force';
import { house, served } from './homes';
import { between, chance, pick, rnd } from './rng';
import type { Sim } from './types';
import { shareOut } from './work';

/** The first night of a season: whether anything happens in it, what, and which day. */
export function draw(sim: Sim): void {
  const { s } = sim;
  s.coming = null;
  if (seasonNo(s.tick) < B.QUIET || !chance(s, 'events', LEASES[s.lease].trouble)) return;
  const fits = EVENT_LIST.filter((e) => e.weight > 0 && e.year <= yearOf(s.tick) && e.seasons.includes(now(sim)) && !going(sim, e.id));
  let roll = rnd(s, 'events') * fits.reduce((n, e) => n + e.weight, 0);
  const got = fits.find((e) => (roll -= e.weight) < 0) ?? fits[0];
  if (got) s.coming = { id: got.id, at: at(s.tick, between(s, 'events', B.COMES.first, B.COMES.last), B.COMES.hour), told: false };
}

/** Days before something happens that you hear about it. It takes somebody who listens. */
export const notice = (sim: Sim): number => B.NOTICE + plus(sim, 'omens');

/** Something goes on until then. If it's going on already, it goes on longer. */
export function begin(sim: Sim, id: EventId, until: number, town?: TownId): void {
  const already = sim.s.events.find((h) => h.id === id);
  if (already) already.until = Math.max(already.until, until);
  else sim.s.events.push({ id, until, ...(town ? { town } : {}) });
}

/** Every hour: whether today's the day, whether anybody has heard, and whether anything has run its course. */
export function news(sim: Sim): void {
  const { s } = sim;
  if (s.coming && !s.coming.told && s.tick >= s.coming.at - hours(notice(sim))) {
    s.coming.told = true;
    sim.out.push({ t: 'omen', id: s.coming.id });
  }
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
  if (def.days > 0) begin(sim, id, s.tick + hours(def.days), town);
  sim.out.push({ t: 'event', id, ...(town ? { town } : {}) });
  if (def.brings) call(sim, def.brings);
}

/** Anything with timber in it. A well near enough puts it out. Failing that it's shut, and a store loses whatever there's no longer room for. */
function burn(sim: Sim): void {
  const { s } = sim;
  const could = s.buildings.filter((b) => b.level > 0 && !b.hurt && b.todo === 0 && (BUILDINGS[b.what].goods.timber ?? 0) > 0);
  if (could.length === 0) return;
  const b = pick(s, 'events', could);
  const saved = served(sim, b.at, 'well');
  let lost: Bundle = {};
  if (!saved) {
    b.hurt = true;
    b.batch = null;
    refresh(sim);
    lost = spill(sim);
    house(sim);
    shareOut(sim);
  }
  sim.out.push({ t: 'event', id: 'fire', what: b.what, saved, lost });
}
