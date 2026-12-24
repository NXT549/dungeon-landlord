/** The Hall: who has a seat at it, who'd like one, and what they're paid. */
import { B, CHARTERS, OFFICER_LIST, OFFICERS, type OfficerId } from '../data';
import { OK, dayOf, no, pay, refresh, spill } from './core';
import { plus } from './force';
import { plural } from './format';
import { rnd } from './rng';
import type { Result, Sim } from './types';

/** How many your charter runs to. */
export const seats = (sim: Sim): number => Math.max(0, CHARTERS[sim.s.rank]!.seats + plus(sim, 'seats'));
export const freeSeats = (sim: Sim): number => Math.max(0, seats(sim) - sim.s.household.length);
export const seated = (sim: Sim, id: OfficerId): boolean => sim.s.household.some((o) => o.id === id);
/** What somebody costs a day. They've heard about the charter. */
export const feeOf = (sim: Sim, id: OfficerId): number => Math.round(OFFICERS[id].wage * (1 + B.SEATS.rise * Math.max(0, sim.s.rank - 1)) * 2) / 2;

/** The start of a season: whoever would come this time. */
export function advertise(sim: Sim): void {
  const { s } = sim;
  const list = OFFICER_LIST.map((o) => o.id).filter((id) => !seated(sim, id));
  s.candidates = [];
  while (s.candidates.length < B.SEATS.choice && list.length) s.candidates.push(list.splice(Math.floor(rnd(s, 'hall') * list.length), 1)[0]!);
}

export function canHire(sim: Sim, id: OfficerId): Result {
  if (seated(sim, id)) return no('They’ve already got a seat.');
  if (!sim.s.candidates.includes(id)) return no('They’re not looking for a place this season.');
  if (seats(sim) === 0) return no(sim.s.rank === 0 ? `That takes a ${CHARTERS[1]!.name.toLowerCase()}.` : 'The lease doesn’t allow it.');
  if (freeSeats(sim) === 0) return no(`Every seat is taken. Your charter runs to ${plural(seats(sim), 'seat')}.`);
  if (sim.s.coin < feeOf(sim, id) * B.SEATS.patience) return no('They’d like to see a few days’ wages first.');
  return OK;
}

export function hire(sim: Sim, id: OfficerId): Result {
  const can = canHire(sim, id);
  if (can.ok) seat(sim, id);
  return can;
}

/** Shows them to their chair. */
export function seat(sim: Sim, id: OfficerId): void {
  const { s } = sim;
  if (seated(sim, id)) return;
  s.household.push({ id, since: dayOf(s.tick), unpaid: 0 });
  s.candidates = s.candidates.filter((x) => x !== id);
  refresh(sim);
  sim.out.push({ t: 'seated', id });
}

function leave(sim: Sim, id: OfficerId, unpaid: boolean): void {
  sim.s.household = sim.s.household.filter((o) => o.id !== id);
  refresh(sim);
  spill(sim);
  sim.out.push({ t: 'unseated', id, unpaid });
}

export function dismiss(sim: Sim, id: OfficerId): Result {
  if (!seated(sim, id)) return no('They’ve already gone.');
  leave(sim, id, false);
  return OK;
}

/** Evening: everybody at the table is paid, or remembers that they weren't. */
export function payHall(sim: Sim): void {
  const { s } = sim;
  const solvent = s.coin >= 0;
  for (const o of [...s.household]) {
    if (solvent) pay(sim, 'hall', -feeOf(sim, o.id));
    o.unpaid = solvent ? 0 : o.unpaid + 1;
    if (o.unpaid >= B.SEATS.patience) leave(sim, o.id, true);
  }
}
