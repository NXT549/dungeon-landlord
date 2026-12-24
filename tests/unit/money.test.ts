import { describe, expect, it } from 'vitest';
import { B, BUILDINGS, GOOD_IDS, LENDERS, type BuildingId, type Stat } from '../../src/data';
import {
  HEADING_IDS, canBorrow, canTake, clears, closeDay, collect, creditLimit, debt, dispatch, grown, hours, interest, lately, netWorth, offer, output, pay, priceOf, saleValue,
  profit, shareOut, step, total, upkeepOf, type Book, type Line, type Sim,
} from '../../src/sim';
import { built, days, game, ok, stock, why } from './helpers';

/** The books say what the treasury says: every mark in or out has a heading. */
const sum = (book: Book): number => HEADING_IDS.reduce((n, h) => n + (book[h] ?? 0), 0);

/** What a building says it does to something. */
const effect = (what: BuildingId, stat: Stat): number => BUILDINGS[what].effects!.find((e) => e.stat === stat)!.mul!;

/** Holds a colony's trade still, so that only money moves. */
function quiet(): Sim {
  const sim = game();
  sim.s.settlers.length = 0;
  return sim;
}

describe('the books', () => {
  it('account for every mark, over a year of everything', () => {
    const sim = game(2);
    sim.s.rank = 1;
    built(sim, 'market');
    built(sim, 'farm');
    ok(sim, { t: 'borrow', lender: 'abbey', amount: 200 });
    let was = sim.s.coin;
    let owed = debt(sim);
    for (let d = 0; d < 48 && !sim.s.over; d++) {
      const before = sum(sim.s.ledger.today);
      days(sim, 1);
      // A day here runs from one morning to the next, so it's the end of one page and the start of another.
      const written = sum(sim.s.ledger.yesterday) - before + sum(sim.s.ledger.today);
      expect(sim.s.coin - was).toBeCloseTo(written, 6);
      was = sim.s.coin;
      if (sim.s.loans.length) expect(debt(sim)).toBeGreaterThan(owed);
      owed = debt(sim);
    }
    expect(sim.s.ledger.past.length).toBeGreaterThanOrEqual(3);
  });

  it('keep running the colony apart from building it', () => {
    const sim = quiet();
    pay(sim, 'market', 100);
    pay(sim, 'wages', -30);
    pay(sim, 'building', -500);
    pay(sim, 'loans', 400);
    const { today } = sim.s.ledger;
    expect(profit(today)).toBe(70);
    expect(total(today, ['invest'])).toBe(-100);
    closeDay(sim);
    expect(sim.s.ledger.yesterday).toBe(today);
    expect(sim.s.ledger.today).toEqual({});
  });

  it('count what everything would fetch as net worth', () => {
    const sim = quiet();
    const lines: Parameters<typeof netWorth>[1] = [];
    const n = netWorth(sim, lines);
    expect(lines.reduce((m, l) => m + (l.add ?? 0), 0)).toBeCloseTo(n);
    const was = sim.s.stock.cloth;
    stock(sim, { cloth: was + 10 });
    const fetches = (q: number): number => saleValue(sim, 'home', 'cloth', Math.min(q, canTake(sim, 'home', 'cloth')));
    expect(netWorth(sim) - n).toBeCloseTo(fetches(was + 10) - fetches(was));
    // A mountain of it is only worth what the merchants would give for a mountain.
    stock(sim, { cloth: 1e5 });
    expect(netWorth(sim) - n).toBeLessThan(1000 * priceOf(sim, 'home', 'cloth'));
    stock(sim, { cloth: was + 10 });
    const richer = netWorth(sim);
    // Borrowing doesn't make you rich.
    ok(sim, { t: 'borrow', lender: 'abbey', amount: 300 });
    expect(netWorth(sim)).toBeCloseTo(richer);
  });

  it('say how the colony has been doing lately, whatever’s been spent on building it', () => {
    const sim = quiet();
    sim.s.ledger.season = { wages: -60 };
    // Three days in is too soon to say anything.
    sim.s.tick = hours(3);
    expect(lately(sim)).toBe(0);
    sim.s.tick = hours(18);
    sim.s.ledger.past.push({ n: 0, book: { wages: -300, market: 60 }, coin: 100, worth: 100, people: 8 });
    sim.s.ledger.season = { wages: -120, building: -500 };
    expect(lately(sim)).toBeCloseTo(-360 / 18, 9);
  });

  it('say what a workplace clears, once everybody in it has been paid', () => {
    const sim = game();
    const bakery = built(sim, 'bakery');
    shareOut(sim);
    const lines: Line[] = [];
    const n = clears(sim, bakery, lines)!;
    expect(lines.reduce((sum, l) => sum + l.add!, 0)).toBeCloseTo(n, 9);
    const at = (g: 'bread' | 'flour' | 'firewood'): number => priceOf(sim, 'home', g);
    expect(n).toBeCloseTo(output(sim, bakery).bread! * (at('bread') - 0.6 * at('flour') - 0.1 * at('firewood')) - 2 * sim.s.policy.wage - upkeepOf(sim, bakery), 9);
    // Everybody else's bread counts against it, and so do better wages.
    sim.s.markets.home.bread.s *= 4;
    const glut = clears(sim, bakery)!;
    expect(glut).toBeLessThan(n);
    sim.s.policy.wage += 1;
    expect(clears(sim, bakery)).toBeCloseTo(glut - 2, 9);
    // It can be said of one that isn't there yet, and not of anything that doesn't make anything.
    expect(clears(sim, 'woodcutter')).toBeGreaterThan(-20);
    expect(clears(sim, 'cottage')).toBeNull();
  });

  it('charge upkeep, and more for better buildings', () => {
    const sim = quiet();
    const b = built(sim, 'mine');
    const was = upkeepOf(sim, b);
    b.level = 3;
    expect(upkeepOf(sim, b)).toBe(was * 2);
  });
});

describe('a loan', () => {
  it('compounds daily to exactly its rate a season', () => {
    const sim = quiet();
    ok(sim, { t: 'borrow', lender: 'abbey', amount: 400 });
    const coin = sim.s.coin;
    for (let d = 0; d < B.DAYS; d++) interest(sim);
    expect(debt(sim)).toBeCloseTo(400 * (1 + LENDERS.abbey.rate), 6);
    for (let d = 0; d < B.DAYS; d++) interest(sim);
    expect(debt(sim)).toBeCloseTo(400 * (1 + LENDERS.abbey.rate) ** 2, 6);
    // It's owed, not paid: the treasury hasn't moved, and the cost still shows as a cost.
    expect(sim.s.coin).toBe(coin);
    expect(sim.s.ledger.today.interest).toBeCloseTo(400 - debt(sim), 6);
    expect(profit(sim.s.ledger.today)).toBeCloseTo(400 - debt(sim), 6);
  });

  it('can be told what it will come to, and comes to it', () => {
    const sim = quiet();
    const { rate, term } = LENDERS.abbey;
    ok(sim, { t: 'borrow', lender: 'abbey', amount: 300 });
    const end = grown(sim, rate, 300, term * B.DAYS);
    expect(end).toBeCloseTo(300 * (1 + rate) ** term, 6);
    for (let d = 0; d < term * B.DAYS; d++) interest(sim);
    expect(debt(sim)).toBeCloseTo(end, 6);
  });

  it('is cheaper with clerks to argue about it', () => {
    const sim = game();
    ok(sim, { t: 'borrow', lender: 'abbey', amount: 300 });
    built(sim, 'counting');
    sim.s.buildings.at(-1)!.first = true;
    ok(sim, { t: 'hands', id: sim.s.buildings.at(-1)!.id, want: 1 });
    for (let d = 0; d < B.DAYS; d++) interest(sim);
    expect(debt(sim)).toBeCloseTo(300 * (1 + LENDERS.abbey.rate * effect('counting', 'interest')), 6);
  });

  it('is limited by what the colony is worth', () => {
    const sim = quiet();
    sim.s.rank = 1;
    const say = (amount: number, id: 'abbey' | 'bardolf' | 'goldsmiths' = 'abbey'): string => why(canBorrow(sim, id, amount));
    expect(say(5000)).toMatch(/go up to 400/);
    expect(say(100, 'goldsmiths')).toMatch(/only lend to places with a market charter/);
    expect(say(NaN)).toMatch(/parchment/);
    expect(say(-50)).toMatch(/parchment/);
    expect(creditLimit(sim)).toBeCloseTo(Math.max(B.CREDIT_MIN, netWorth(sim) / 2));
    ok(sim, { t: 'borrow', lender: 'abbey', amount: offer(sim, 'abbey') });
    expect(say(50)).toMatch(/still owe the Abbey/);
    expect(offer(sim, 'bardolf')).toBeLessThanOrEqual(creditLimit(sim) - debt(sim));
    expect(why(dispatch(sim, { t: 'borrow', lender: 'bardolf', amount: Math.ceil(creditLimit(sim) - debt(sim)) + 10 }))).toMatch(/more than half/);
  });

  it('can be paid back early, in parts', () => {
    const sim = quiet();
    ok(sim, { t: 'borrow', lender: 'abbey', amount: 200 });
    const [l] = sim.s.loans;
    ok(sim, { t: 'repay', id: l!.id, amount: 50 });
    expect(l!.owed).toBe(150);
    ok(sim, { t: 'repay', id: l!.id, amount: 1e9 });
    expect(sim.s.loans).toHaveLength(0);
    expect(sim.s.coin).toBe(600);
    expect(why(dispatch(sim, { t: 'repay', id: l!.id, amount: 5 }))).toMatch(/don’t owe/);
  });

  it('is simply collected when it’s due and the money’s there', () => {
    const sim = quiet();
    ok(sim, { t: 'borrow', lender: 'abbey', amount: 200 });
    sim.s.loans[0]!.owed = 230;
    sim.s.tick = sim.s.loans[0]!.due;
    collect(sim);
    expect(sim.s.coin).toBe(600 + 200 - 230);
    expect(sim.s.loans).toHaveLength(0);
    expect(sim.s.standing).toBe(B.STANDING);
  });

  it('sends the bailiffs when it isn’t', () => {
    const sim = quiet();
    ok(sim, { t: 'borrow', lender: 'abbey', amount: 200 });
    sim.s.loans[0]!.owed = 230;
    sim.s.coin = 30;
    for (const g of GOOD_IDS) sim.s.stock[g] = 0;
    stock(sim, { timber: 50 });
    const each = priceOf(sim, 'home', 'timber') * B.BAILIFF;
    sim.s.tick = sim.s.loans[0]!.due;
    collect(sim);
    expect(sim.s.stock.timber).toBe(0);
    // 30 in the treasury, 50 timber at bailiffs' prices, and the rest on the overdraft.
    expect(sim.s.coin).toBeCloseTo(-(200 - 50 * each), 6);
    expect(sim.s.loans).toHaveLength(0);
    expect(sim.s.standing).toBe(B.STANDING - B.DEFAULT_STANDING);
    expect(sim.out.at(-1)).toMatchObject({ t: 'defaulted', lender: 'abbey' });
    expect(why(canBorrow(sim, 'abbey', 50))).toMatch(/defaulted/);
    sim.s.tick = sim.s.blacklist;
    expect(canBorrow(sim, 'abbey', 50).ok).toBe(true);
  });
});

describe('an empty treasury', () => {
  /** Nobody working, everything given away, nothing coming in. */
  const skint = (): Sim => {
    const sim = game();
    for (const b of sim.s.buildings) b.want = 0;
    sim.s.orders = {};
    sim.s.coin = -50;
    sim.s.nextOffer = Infinity;
    stock(sim, { bread: 100, fish: 50, firewood: 100 });
    ok(sim, { t: 'policy', set: { toll: 0, rent: 0, provisions: 'free' } });
    return sim;
  };

  it('buys nothing, builds nothing and pays nobody', () => {
    const sim = game();
    sim.s.coin = -50;
    const at = sim.s.land.findIndex((t, i) => t.own && t.t === 'meadow' && !sim.plan.at[i]);
    expect(why(dispatch(sim, { t: 'place', what: 'cottage', at }))).toMatch(/treasury is empty/);
    expect(why(dispatch(sim, { t: 'deed', at: 0 }))).not.toBe('');
    days(sim, 1);
    expect(sim.s.settlers.filter((p) => p.job !== null).every((p) => !p.paid)).toBe(true);
    expect(sim.s.ledger.yesterday.wages).toBeUndefined();
  });

  it('costs interest', () => {
    const sim = skint();
    interest(sim);
    expect(sim.s.coin).toBeCloseTo(-50 * (1 + B.OVERDRAFT));
  });

  it('ends the game after twelve midnights in a row, and not before', () => {
    const sim = skint();
    days(sim, B.GRACE - 1);
    expect(sim.s.over).toBeNull();
    expect(sim.s.broke).toBe(B.GRACE - 1);
    days(sim, 1);
    expect(sim.s.over).toBe('broke');
    expect(sim.out.at(-1)).toEqual({ t: 'over', how: 'broke' });
    // Nothing moves after that, and nothing can be done about it.
    const { tick } = sim.s;
    step(sim, 100);
    expect(sim.s.tick).toBe(tick);
    expect(why(dispatch(sim, { t: 'sell', good: 'timber', qty: 1 }))).toMatch(/It’s over/);
  });

  it('is forgiven the day it’s filled', () => {
    const sim = skint();
    days(sim, B.GRACE - 1);
    sim.s.coin = 100;
    days(sim, 1);
    expect(sim.s.broke).toBe(0);
    expect(sim.s.over).toBeNull();
  });

  it('is mentioned once each way, however many payments it took', () => {
    const sim = game();
    sim.s.coin = 10;
    days(sim, 1);
    expect(sim.out.filter((e) => e.t === 'overdrawn').length).toBeLessThanOrEqual(1);
    const said = sim.out.filter((e) => e.t === 'overdrawn' || e.t === 'solvent').map((e) => e.t);
    said.forEach((t, i) => expect(t).toBe(i % 2 ? 'solvent' : 'overdrawn'));
  });
});
