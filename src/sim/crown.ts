/** The Crown: contracts, dues, charters and favour. */
import { B, BUILDINGS, CHARTERS, FIRST_ASKED, GOODS, GREAT, LEASES, LIBERTIES, LIBERTY_LIST, PATRON_LIST, PATRONS, type LibertyId, type PatronId } from '../data';
import { greatWork, stageOf } from './build';
import { OK, afford, at, clamp, dayOf, hours, no, pay, refresh, take, tally } from './core';
import { times } from './force';
import { lower, num, percent, plural } from './format';
import { advertise } from './household';
import { netWorth } from './ledger';
import { between, pick, rnd } from './rng';
import type { Contract, Line, Result, Sim } from './types';

export function standing(sim: Sim, by: number): void {
  sim.s.standing = clamp(sim.s.standing + by, 0, 100);
}

export const friendly = (sim: Sim, id: PatronId): boolean => sim.s.favour[id] >= B.FAVOUR.friend;

/** Changes what a patron thinks of you, and says so if they've made up their mind about it. */
export function court(sim: Sim, id: PatronId, by: number): void {
  const was = friendly(sim, id);
  sim.s.favour[id] = clamp(sim.s.favour[id] + by, 0, B.FAVOUR.most);
  if (friendly(sim, id) !== was) sim.out.push({ t: 'friend', patron: id, on: !was });
}

/** The end of a season: they've other people to think about, and the last thing you sent them has been put in a cupboard. */
export function forget(sim: Sim): void {
  for (const { id } of PATRON_LIST) court(sim, id, -B.FAVOUR.fade);
  standing(sim, -sim.s.standing * B.FADE);
  sim.s.gifts = Math.max(0, sim.s.gifts - 1);
}

// ---------------------------------------------------------------------------------------------
// Contracts
// ---------------------------------------------------------------------------------------------

export const offers = (sim: Sim): Contract[] => sim.s.contracts.filter((c) => !c.signed);
export const signed = (sim: Sim): Contract[] => sim.s.contracts.filter((c) => c.signed);

/** Draws up an offer: something worth having, to somebody who can't be bothered to shop around. */
export function write(sim: Sim, first = false): Contract {
  const { s } = sim;
  const { OFFER, REWARD, DEADLINE, KEPT } = B;
  const asks = PATRON_LIST.map((p) => ({ p, goods: p.wants.filter((g) => (GOODS[g].asked ?? 0) <= s.rank) })).filter((x) => x.goods.length);
  // They write to people they like.
  const odds = asks.map((x) => 1 + s.favour[x.p.id] * B.FAVOUR.letters);
  let roll = rnd(s, 'offers') * odds.reduce((a, b) => a + b, 0);
  const { p, goods } = asks[odds.findIndex((w) => (roll -= w) < 0)] ?? asks[0]!;
  const easy = goods.filter((g) => FIRST_ASKED.includes(g));
  const good = pick(s, 'offers', first && easy.length ? easy : goods);
  const size = (OFFER.base + OFFER.each * s.settlers.length) * (s.rank >= 3 ? OFFER.borough : 1);
  const value = size * (first ? OFFER.low : OFFER.low + rnd(s, 'offers') * (OFFER.high - OFFER.low));
  const qty = Math.max(5, Math.round(value / GOODS[good].price / 5) * 5);
  const reward = Math.round((qty * GOODS[good].price * (REWARD.low + rnd(s, 'offers') * (REWARD.high - REWARD.low)) * p.pays * times(sim, 'rewards')) / 5) * 5;
  const kept = clamp(KEPT.min + reward / REWARD.standing, KEPT.min, KEPT.max) * p.counts * times(sim, 'standing');
  return {
    id: s.next++, patron: p.id, letter: between(s, 'offers', 0, p.letters.length - 1), good, qty, done: 0, reward,
    penalty: Math.round(reward * B.PENALTY), standing: Math.round(kept),
    days: between(s, 'offers', DEADLINE.min, DEADLINE.max), until: s.tick + hours(OFFER.open), signed: false,
  };
}

/** What the letter says. */
export const letter = (c: Contract): string =>
  (PATRONS[c.patron].letters[c.letter] ?? PATRONS[c.patron].letters[0]!).replace('{goods}', `${num(c.qty)} ${lower(GOODS[c.good].name)}`);

/** Midnight: offers lapse, deadlines pass, and somebody else thinks of something they need. */
export function post(sim: Sim): void {
  const { s } = sim;
  for (const c of [...s.contracts]) {
    if (s.tick < c.until) continue;
    s.contracts = s.contracts.filter((x) => x !== c);
    if (!c.signed) continue;
    pay(sim, 'losses', -c.penalty);
    standing(sim, -B.BROKEN);
    court(sim, c.patron, -B.FAVOUR.broken);
    tally(sim, 'broken');
    sim.out.push({ t: 'broken', patron: c.patron, penalty: c.penalty });
  }
  if (s.tick < s.nextOffer) return;
  if (offers(sim).length < B.OFFER.most) {
    const c = write(sim, (s.count.offers ?? 0) === 0);
    s.contracts.push(c);
    tally(sim, 'offers');
    sim.out.push({ t: 'offer', patron: c.patron });
  }
  s.nextOffer = at(s.tick, between(s, 'offers', B.OFFER.min, B.OFFER.max), 0);
}

export function sign(sim: Sim, id: number): Result {
  const c = sim.s.contracts.find((x) => x.id === id);
  if (!c || c.signed) return no('That offer has gone.');
  if (signed(sim).length >= B.OFFER.most) return no('Three at a time is as many as anyone can promise.');
  c.signed = true;
  c.until = at(sim.s.tick, c.days + 1, 0);
  tally(sim, 'signed');
  return OK;
}

export function decline(sim: Sim, id: number): Result {
  const c = sim.s.contracts.find((x) => x.id === id);
  if (!c || c.signed) return no('That offer has gone.');
  sim.s.contracts = sim.s.contracts.filter((x) => x !== c);
  return OK;
}

export function deliver(sim: Sim, id: number, n: number): Result {
  const c = sim.s.contracts.find((x) => x.id === id);
  if (!c?.signed) return no('You haven’t signed that.');
  if (!(n > 0)) return no('That isn’t an amount.');
  const qty = Math.min(Math.floor(n), c.qty - c.done, Math.floor(sim.s.stock[c.good]));
  if (qty < 1) return no(`There’s no ${lower(GOODS[c.good].name)} to send.`);
  take(sim, c.good, qty, 'sold');
  c.done += qty;
  if (c.done < c.qty) return OK;
  sim.s.contracts = sim.s.contracts.filter((x) => x !== c);
  pay(sim, 'contracts', c.reward);
  standing(sim, c.standing);
  court(sim, c.patron, B.FAVOUR.kept);
  const { rival } = PATRONS[c.patron];
  if (rival) court(sim, rival, -B.FAVOUR.rival);
  tally(sim, 'kept');
  sim.out.push({ t: 'kept', patron: c.patron, reward: c.reward, standing: c.standing });
  return OK;
}

// ---------------------------------------------------------------------------------------------
// Dues and favour
// ---------------------------------------------------------------------------------------------

/** What the Crown wants at the end of the season. */
export function dues(sim: Sim, lines?: Line[]): number {
  const { rank, lease } = sim.s;
  const ground = B.DUES * sim.plan.parcels;
  const share = B.DUES_WORTH * Math.max(0, netWorth(sim));
  lines?.push({ text: `${sim.plan.parcels} hexes at ${B.DUES}`, base: ground }, { text: `${percent(B.DUES_WORTH)} of what the place is worth`, add: share });
  const base = ground + share;
  const more = 1 + B.DUES_RANK * rank;
  if (rank > 0) lines?.push({ text: CHARTERS[rank]!.name, mul: more });
  if (LEASES[lease].dues !== 1) lines?.push({ text: LEASES[lease].name, mul: LEASES[lease].dues });
  return Math.round(base * more * LEASES[lease].dues * times(sim, 'dues', lines));
}

export function payDues(sim: Sim): void {
  // The freeholder owes nobody anything.
  if (sim.s.rank >= CHARTERS.length - 1) return;
  const n = dues(sim);
  if (sim.s.coin >= n) standing(sim, B.DUES_STANDING);
  pay(sim, 'dues', -n);
}

export const giftPrice = (sim: Sim): number => Math.round((B.GIFT * B.GIFT_GROWTH ** sim.s.gifts) / 5) * 5;

export function gift(sim: Sim): Result {
  if (sim.s.standing >= 100) return no('They couldn’t think more of you if they tried.');
  const can = afford(sim, giftPrice(sim));
  if (!can.ok) return can;
  pay(sim, 'charters', -giftPrice(sim));
  sim.s.gifts++;
  standing(sim, B.GIFT_STANDING);
  sim.out.push({ t: 'spent', on: 'charters' });
  return OK;
}

// ---------------------------------------------------------------------------------------------
// Charters
// ---------------------------------------------------------------------------------------------

/** What a charter costs on your lease. */
export const charterFee = (sim: Sim, rank: number): number => Math.round((CHARTERS[rank]!.fee * LEASES[sim.s.lease].fees) / 5) * 5;

/** Whether there's a great work here with nothing left to do to it. */
export function isGreat(sim: Sim): boolean {
  const work = greatWork(sim);
  return work !== undefined && work.level > 0 && !stageOf(work);
}

/** Something a charter takes, and how much of it there is. A great work goes by stages. */
export interface Need {
  id: 'settlers' | 'standing' | 'great' | 'marks';
  has: number;
  needs: number;
}

export function needsOf(sim: Sim, rank: number): Need[] {
  const { settlers, standing, great } = CHARTERS[rank]!;
  const work = greatWork(sim);
  const list: Need[] = [
    { id: 'settlers', has: sim.s.settlers.length, needs: settlers },
    { id: 'standing', has: sim.s.standing, needs: standing },
    { id: 'great', has: work?.level ?? 0, needs: great ? BUILDINGS[work?.what ?? GREAT[0]!].stages!.length + 1 : 0 },
    { id: 'marks', has: sim.s.coin, needs: charterFee(sim, rank) },
  ];
  return list.filter((n) => n.needs > 0);
}

/** Whichever of them is furthest behind, or nothing if the Crown would say yes. */
export const wanting = (sim: Sim, rank: number): Need | undefined =>
  needsOf(sim, rank).filter((n) => n.has < n.needs).sort((a, b) => a.has / a.needs - b.has / b.needs)[0];

export function canPetition(sim: Sim): Result {
  const rank = sim.s.rank + 1;
  if (!CHARTERS[rank]) return no('There’s nothing above a freeholder. You could try being King, but it’s mostly meetings.');
  const short = needsOf(sim, rank).find((n) => n.has < n.needs);
  if (!short) return OK;
  if (short.id === 'marks') return afford(sim, short.needs);
  if (short.id === 'great') return no('The King would like to see something first. Finish a great work.');
  return no(`That takes ${short.needs} ${short.id}. You have ${Math.floor(short.has)}.`);
}

export function petition(sim: Sim): Result {
  const can = canPetition(sim);
  if (!can.ok) return can;
  const { s } = sim;
  s.rank++;
  pay(sim, 'charters', -charterFee(sim, s.rank));
  while (s.stalls.length < CHARTERS[s.rank]!.stalls) s.stalls.push(null);
  if (s.candidates.length === 0) advertise(sim);
  sim.out.push({ t: 'charter', rank: s.rank });
  if (s.rank === CHARTERS.length - 1) win(sim, 'charter');
  return OK;
}

/** The charter you haven't claimed a liberty for yet, if there is one. The oldest comes first. */
export function owed(sim: Sim): number | null {
  const { rank, liberties } = sim.s;
  const due = [...new Set(LIBERTY_LIST.map((l) => l.rank))].sort((a, b) => a - b);
  return due.find((r) => r <= rank && !liberties.some((id) => LIBERTIES[id].rank === r)) ?? null;
}

/** Claims one of the three that came with a charter. The others go to somebody else. */
export function claim(sim: Sim, id: LibertyId): Result {
  const { rank } = LIBERTIES[id];
  if (rank > sim.s.rank) return no(`That comes with a ${lower(CHARTERS[rank]!.name)}.`);
  if (sim.s.liberties.some((x) => LIBERTIES[x].rank === rank)) return no('You’ve had yours. It was one of three.');
  sim.s.liberties.push(id);
  refresh(sim);
  sim.out.push({ t: 'liberty', id });
  return OK;
}

export function win(sim: Sim, how: 'charter' | 'prince'): void {
  if (sim.s.won) return;
  sim.s.won = { day: dayOf(sim.s.tick), how };
  sim.out.push({ t: 'won', how });
}

export const daysLeft = (sim: Sim, until: number): number => Math.max(0, Math.ceil((until - sim.s.tick) / B.HOURS));
export const inDays = (sim: Sim, until: number): string => plural(daysLeft(sim, until), 'day');
