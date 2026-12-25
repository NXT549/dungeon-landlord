/** Other people's money. */
import { B, BUILDINGS, CHARTERS, GOOD_LIST, LENDERS, type LenderId } from '../data';
import { OK, file, hours, no, pay, take } from './core';
import { standing } from './crown';
import { times } from './force';
import { lower, num, the } from './format';
import { netWorth } from './ledger';
import { bring, canTake, manned, priceOf } from './market';
import type { Line, Loan, Result, Sim } from './types';

export const debt = (sim: Sim): number => sim.s.loans.reduce((n, l) => n + l.owed, 0);
/** The most anybody will let you owe, all told. */
export const creditLimit = (sim: Sim): number => Math.max(B.CREDIT_MIN, netWorth(sim) * B.CREDIT);
/** A season's interest from a lender. Somebody who can add gets you a better one. */
export function rateFrom(sim: Sim, id: LenderId, lines?: Line[]): number {
  lines?.push({ text: LENDERS[id].name, base: LENDERS[id].rate });
  return rateOn(sim, LENDERS[id].rate, lines);
}
const rateOn = (sim: Sim, rate: number, lines?: Line[]): number => rate * times(sim, 'interest', lines);
/** What a debt grows to in so many days if nobody touches it. It's added to every midnight, interest and all. */
export const grown = (sim: Sim, rate: number, owed: number, days: number): number => owed * (1 + rateOn(sim, rate)) ** (days / B.DAYS);

/** The most this lender would give you today. */
export function offer(sim: Sim, id: LenderId): number {
  const room = Math.min(LENDERS[id].upTo, creditLimit(sim) - debt(sim));
  return Math.max(0, Math.floor(room / B.LOAN) * B.LOAN);
}

export function canBorrow(sim: Sim, id: LenderId, amount: number): Result {
  const { s } = sim;
  const lender = LENDERS[id];
  if (s.tick < s.blacklist) return no('You’ve defaulted. Nobody will lend to you for a while.');
  if (lender.rank > s.rank) return no(`${lender.name} only lend to places with a ${lower(CHARTERS[lender.rank]!.name)}.`);
  if (lender.needs && !manned(sim, lender.needs)) return no(`${lender.name} want to see a ${lower(BUILDINGS[lender.needs].name)} with somebody in it.`);
  if (s.loans.some((l) => l.lender === id)) return no(`You still owe ${the(lender.name)} for the last one.`);
  if (!(amount >= B.LOAN)) return no('It isn’t worth the parchment.');
  if (amount > lender.upTo) return no(`${lender.name} go up to ${num(lender.upTo)} marks.`);
  if (debt(sim) + amount > creditLimit(sim)) return no('That’s more than half of what the colony is worth.');
  return OK;
}

export function borrow(sim: Sim, id: LenderId, amount: number): Result {
  const can = canBorrow(sim, id, amount);
  if (!can.ok) return can;
  const { s } = sim;
  const { rate, term } = LENDERS[id];
  s.loans.push({ id: s.next++, lender: id, borrowed: amount, owed: amount, rate, due: s.tick + hours(term * B.DAYS) });
  pay(sim, 'loans', amount);
  sim.out.push({ t: 'borrowed', lender: id, amount });
  return OK;
}

export function repay(sim: Sim, id: number, amount: number): Result {
  const { s } = sim;
  const l = s.loans.find((x) => x.id === id);
  if (!l) return no('You don’t owe them anything.');
  if (!(amount > 0)) return no('That isn’t an amount.');
  if (s.coin < 1) return no('There’s nothing to repay it with.');
  const n = Math.min(amount, l.owed, s.coin);
  pay(sim, 'loans', -n);
  l.owed -= n;
  if (l.owed < 0.005) settle(sim, l);
  return OK;
}

function settle(sim: Sim, l: Loan): void {
  sim.s.loans = sim.s.loans.filter((x) => x !== l);
  sim.out.push({ t: 'repaid', lender: l.lender });
}

/** Midnight: a day's interest on what you owe, and on being overdrawn. */
export function interest(sim: Sim): void {
  const { s } = sim;
  for (const l of s.loans) {
    const more = grown(sim, l.rate, l.owed, 1) - l.owed;
    l.owed += more;
    // You owe it, but you haven't paid it yet.
    file(sim, 'interest', -more);
    file(sim, 'accrued', more);
  }
  if (s.coin < 0) pay(sim, 'interest', s.coin * B.OVERDRAFT);
}

/** Midnight: anything due is taken, one way or another. */
export function collect(sim: Sim): void {
  const { s } = sim;
  for (const l of [...s.loans]) {
    if (s.tick < l.due) continue;
    if (s.coin >= l.owed) {
      pay(sim, 'loans', -l.owed);
      settle(sim, l);
      continue;
    }
    // The bailiffs: the treasury first, then the stores at a price that suits them, then your word.
    let short = l.owed;
    const cash = Math.max(0, s.coin);
    pay(sim, 'loans', -cash);
    short -= cash;
    for (const { id: g } of GOOD_LIST) {
      if (short <= 0) break;
      const each = priceOf(sim, 'home', g) * B.BAILIFF;
      const n = Math.min(s.stock[g], Math.ceil(short / each));
      take(sim, g, n, 'sold');
      bring(sim, 'home', g, Math.min(n, canTake(sim, 'home', g)));
      const worth = Math.min(short, n * each);
      // Filed both ways: goods sold, and the loan paid with them.
      pay(sim, 'market', worth);
      pay(sim, 'loans', -worth);
      short -= worth;
    }
    if (short > 0) pay(sim, 'loans', -short);
    s.loans = s.loans.filter((x) => x !== l);
    s.blacklist = s.tick + hours(B.BLACKLIST * B.DAYS);
    standing(sim, -B.DEFAULT_STANDING);
    sim.out.push({ t: 'defaulted', lender: l.lender, short });
  }
}
