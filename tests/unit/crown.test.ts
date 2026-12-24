import { describe, expect, it } from 'vitest';
import { B, CHARTERS, EVENTS, LEASES, PATRONS } from '../../src/data';
import {
  answer, charterFee, dispatch, dues, giftPrice, happen, hours, letter, offers, payDues, post, signed, step, levy, win, write, type Contract, type Sim,
} from '../../src/sim';
import { days, game, ok, stock, why } from './helpers';

function offered(sim: Sim, change: Partial<Contract> = {}): Contract {
  const c = { ...write(sim), ...change };
  sim.s.contracts.push(c);
  return c;
}

describe('a contract', () => {
  it('asks for something a colony this size could find, for more than it’s worth', () => {
    const sim = game();
    for (let i = 0; i < 300; i++) {
      sim.s.rank = i % 5;
      const c = write(sim);
      expect(PATRONS[c.patron].wants).toContain(c.good);
      expect(c.qty).toBeGreaterThanOrEqual(5);
      expect(c.reward).toBeGreaterThan(0);
      expect(c.penalty).toBe(Math.round(c.reward * B.PENALTY));
      expect(c.standing).toBeGreaterThanOrEqual(B.KEPT.min);
      expect(c.standing).toBeLessThanOrEqual(B.KEPT.max);
      if (sim.s.rank === 0) expect(['wool', 'cloth', 'ale', 'ore', 'tools']).not.toContain(c.good);
      expect(letter(c)).toMatch(new RegExp(`${c.qty}`.replace(/\B(?=(\d{3})+$)/, ',')));
      expect(letter(c)).not.toContain('{');
    }
  });

  it('pays the reward and standing once the last of it is delivered', () => {
    const sim = game();
    const c = offered(sim, { good: 'timber', qty: 60, reward: 300, standing: 5 });
    expect(why(dispatch(sim, { t: 'deliver', id: c.id, qty: 10 }))).toMatch(/haven’t signed/);
    ok(sim, { t: 'sign', id: c.id });
    const { coin } = sim.s;
    stock(sim, { timber: 45 });
    ok(sim, { t: 'deliver', id: c.id, qty: 1000 });
    expect(c.done).toBe(45);
    expect(sim.s.stock.timber).toBe(0);
    expect(sim.s.coin).toBe(coin);
    expect(why(dispatch(sim, { t: 'deliver', id: c.id, qty: 5 }))).toMatch(/no timber to send/);
    stock(sim, { timber: 20 });
    ok(sim, { t: 'deliver', id: c.id, qty: 1000 });
    expect(sim.s.stock.timber).toBe(5);
    expect(sim.s.coin).toBe(coin + 300);
    expect(sim.s.standing).toBe(B.STANDING + 5);
    expect(sim.s.contracts).toHaveLength(0);
    expect(sim.s.count.kept).toBe(1);
    expect(sim.s.ledger.today.contracts).toBe(300);
  });

  it('costs a penalty and standing if it’s late', () => {
    const sim = game();
    const c = offered(sim, { good: 'stone', qty: 60, reward: 300, penalty: 105, days: 12 });
    ok(sim, { t: 'sign', id: c.id });
    ok(sim, { t: 'deliver', id: c.id, qty: 10 });
    const { coin } = sim.s;
    sim.s.nextOffer = Infinity;
    sim.s.tick = c.until - 1;
    post(sim);
    expect(signed(sim)).toHaveLength(1);
    sim.s.tick = c.until;
    post(sim);
    expect(sim.s.contracts).toHaveLength(0);
    expect(sim.s.coin).toBe(coin - 105);
    expect(sim.s.standing).toBe(B.STANDING - B.BROKEN);
    expect(sim.out.at(-1)).toMatchObject({ t: 'broken', penalty: 105 });
  });

  it('gives at least the days it promises', () => {
    const sim = game();
    step(sim, 9);
    const c = offered(sim, { days: 12 });
    ok(sim, { t: 'sign', id: c.id });
    expect(c.until - sim.s.tick).toBeGreaterThanOrEqual(12 * B.HOURS);
    expect(c.until % B.HOURS).toBe(0);
  });

  it('lapses for nothing if nobody signs, and three is the limit', () => {
    const sim = game();
    const four = [1, 2, 3, 4].map(() => offered(sim));
    for (const c of four.slice(0, 3)) ok(sim, { t: 'sign', id: c.id });
    expect(why(dispatch(sim, { t: 'sign', id: four[3]!.id }))).toMatch(/Three at a time/);
    const { coin } = sim.s;
    sim.s.tick = four[3]!.until;
    for (const c of four.slice(0, 3)) c.until = Infinity;
    sim.s.nextOffer = Infinity;
    post(sim);
    expect(offers(sim)).toHaveLength(0);
    expect(sim.s.coin).toBe(coin);
    ok(sim, { t: 'decline', id: offered(sim).id });
    expect(offers(sim)).toHaveLength(0);
  });

  it('turns up by itself in the first week or so', () => {
    const sim = game();
    days(sim, 8);
    expect(offers(sim).length).toBeGreaterThan(0);
    expect(['timber', 'fish', 'firewood', 'grain', 'stone', 'bread', 'flour']).toContain(offers(sim)[0]!.good);
  });
});

describe('the Crown', () => {
  it('charges by the hex, the charter and the lease', () => {
    const [fair, hard, soft] = [game(1), game(1, 'hard'), game(1, 'peppercorn')];
    expect(dues(fair)).toBe(B.LEASED * B.DUES);
    expect(dues(hard)).toBe(B.LEASED * B.DUES * LEASES.hard.dues);
    expect(dues(soft)).toBe(B.LEASED * B.DUES * LEASES.peppercorn.dues);
    fair.s.rank = 2;
    expect(dues(fair)).toBe(B.LEASED * B.DUES * (1 + 2 * B.DUES_RANK));
    payDues(fair);
    expect(fair.s.standing).toBe(B.STANDING + 1);
    fair.s.coin = 0;
    payDues(fair);
    expect(fair.s.coin).toBeLessThan(0);
    expect(fair.s.standing).toBe(B.STANDING + 1);
  });

  it('grants charters in order, to colonies that qualify', () => {
    const sim = game();
    const say = (): string => why(dispatch(sim, { t: 'charter' }));
    expect(say()).toMatch(/takes 14 settlers/);
    const fill = (n: number): void => {
      while (sim.s.settlers.length < n) sim.s.settlers.push({ ...sim.s.settlers[0]!, id: sim.s.next++, home: null, job: null });
    };
    fill(14);
    sim.s.coin = 100;
    expect(say()).toMatch(/costs 200 marks/);
    sim.s.coin = 20_000;
    expect(say()).toBe('');
    expect(sim.s.rank).toBe(1);
    expect(sim.s.coin).toBe(19_800);
    fill(26);
    expect(say()).toMatch(/takes 25 standing/);
    sim.s.standing = 100;
    expect(say()).toBe('');
    expect(sim.s.stalls).toHaveLength(CHARTERS[2]!.stalls);
    fill(60);
    expect(say()).toBe('');
    expect(sim.s.won).toBeNull();
    expect(say()).toBe('');
    expect(sim.s.won?.how).toBe('charter');
    expect(sim.out.at(-1)).toEqual({ t: 'won', how: 'charter' });
    expect(say()).toMatch(/nothing above a freeholder/);
    // The freeholder's own island: no more dues, and play goes on.
    const { coin } = sim.s;
    payDues(sim);
    expect(sim.s.coin).toBe(coin);
    expect(sim.s.over).toBeNull();
  });

  it('charges more for them on a harder lease', () => {
    expect(charterFee(game(1, 'peppercorn'), 4)).toBeLessThan(charterFee(game(), 4));
    expect(charterFee(game(1, 'hard'), 4)).toBeGreaterThan(charterFee(game(), 4));
    expect(charterFee(game(), 4)).toBe(CHARTERS[4]!.fee);
  });

  it('likes presents, and gets used to them', () => {
    const sim = game();
    const first = giftPrice(sim);
    ok(sim, { t: 'gift' });
    expect(sim.s.standing).toBe(B.STANDING + B.GIFT_STANDING);
    expect(giftPrice(sim)).toBeGreaterThan(first * 1.4);
  });

  it('calls anybody rich enough a Merchant Prince', () => {
    const sim = game();
    sim.s.coin = B.PRINCE;
    days(sim, 1);
    expect(sim.s.won?.how).toBe('prince');
    // Only the first win counts.
    win(sim, 'charter');
    expect(sim.s.won?.how).toBe('prince');
  });

  it('takes war tax, or takes offence', () => {
    const [pays, wont] = [game(), game()];
    for (const sim of [pays, wont]) happen(sim, 'tax');
    const [pay, refuse] = EVENTS.tax.choices!;
    const tax = levy(pays, pay.then!.levy!);
    expect(tax).toBeGreaterThan(0);
    expect(answer(pays, 0).ok).toBe(true);
    expect(pays.s.coin).toBe(600 - tax);
    ok(wont, { t: 'answer', choice: 1 });
    expect(wont.s.coin).toBe(600);
    expect(wont.s.standing).toBe(B.STANDING + refuse.then!.standing!);
    expect(why(answer(wont, 1))).toMatch(/Nobody’s waiting/);
  });

  it('only takes the answers it asked for', () => {
    const sim = game();
    happen(sim, 'tax');
    for (const choice of [-1, 2, 0.5, NaN]) expect(why(answer(sim, choice))).toMatch(/one of the answers/);
    expect(sim.s.question).not.toBeNull();
    expect(sim.s.coin).toBe(600);
  });

  it('takes silence for a yes', () => {
    const sim = game();
    sim.s.tick = hours(100);
    happen(sim, 'tax');
    const { until } = sim.s.question!;
    step(sim, until - sim.s.tick);
    expect(sim.s.question).toBeNull();
    expect(sim.s.ledger.today.dues ?? sim.s.ledger.yesterday.dues).toBeLessThan(0);
  });
});
