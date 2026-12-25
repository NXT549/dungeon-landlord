import { describe, expect, it } from 'vitest';
import { B, BUILDINGS, CALLERS, CHARTERS, GOODS, LEASES, LIBERTIES, LIBERTY_LIST, PATRONS, PATRON_LIST } from '../../src/data';
import {
  callerAt, canPetition, charterFee, court, dispatch, dues, forget, friendly, giftPrice, happen, hours, join, letter, levy, needsOf, netWorth, offers, owed, payDues, post, signed, step, times, wanting, win, write,
  type Contract, type Line, type Sim,
} from '../../src/sim';
import { built, days, game, ok, stock, why } from './helpers';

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
      const { counts } = PATRONS[c.patron];
      expect(c.standing).toBeGreaterThanOrEqual(Math.floor(B.KEPT.min * counts));
      expect(c.standing).toBeLessThanOrEqual(Math.ceil(B.KEPT.max * counts));
      if (sim.s.rank === 0) expect(['wool', 'cloth', 'ale', 'ore', 'tools']).not.toContain(c.good);
      expect(letter(c)).toMatch(new RegExp(`${c.qty}`.replace(/\B(?=(\d{3})+$)/, ',')));
      expect(letter(c)).not.toContain('{');
    }
  });

  it('pays better from some people, and counts for more from others', () => {
    const sim = game();
    sim.s.rank = 3;
    const got = Object.fromEntries(PATRON_LIST.map((p) => [p.id, { over: [] as number[], standing: [] as number[] }]));
    for (let i = 0; i < 2000; i++) {
      const c = write(sim);
      got[c.patron]!.over.push(c.reward / (c.qty * GOODS[c.good].price));
      got[c.patron]!.standing.push(c.standing);
    }
    const mean = (list: number[]): number => list.reduce((a, b) => a + b, 0) / list.length;
    const usual = (B.REWARD.low + B.REWARD.high) / 2;
    for (const { id, pays } of PATRON_LIST) expect(mean(got[id]!.over) / usual, id).toBeCloseTo(pays, 1);
    // Nobody's best at both, or there'd be nothing to think about.
    const by = (what: 'pays' | 'counts'): string[] => [...PATRON_LIST].sort((a, b) => b[what] - a[what]).map((p) => p.id);
    expect(by('pays').slice(0, 2)).not.toContain(by('counts')[0]);
    expect(by('counts').slice(0, 2)).not.toContain(by('pays')[0]);
    expect(mean(got.exchequer!.standing)).toBeGreaterThan(mean(got.baron!.standing) * 1.6);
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
  it('charges by the hex, by what it’s worth, the charter and the lease', () => {
    const [fair, hard, soft] = [game(1), game(1, 'hard'), game(1, 'peppercorn')];
    const base = (sim: Sim): number => B.LEASED * B.DUES + netWorth(sim) * B.DUES_WORTH;
    expect(dues(fair)).toBe(Math.round(base(fair)));
    expect(dues(hard)).toBe(Math.round(base(hard) * LEASES.hard.dues));
    expect(dues(soft)).toBe(Math.round(base(soft) * LEASES.peppercorn.dues));
    fair.s.rank = 2;
    const lines: Line[] = [];
    const bill = dues(fair, lines);
    expect(bill).toBe(Math.round(base(fair) * (1 + 2 * B.DUES_RANK)));
    expect(lines.reduce((n, l) => (n + (l.base ?? 0) + (l.add ?? 0)) * (l.mul ?? 1), 0)).toBeCloseTo(bill, -0.5);
    // Somebody who sits on their money pays for the pleasure.
    fair.s.coin += 10_000;
    expect(dues(fair) - bill).toBeCloseTo(10_000 * B.DUES_WORTH * (1 + 2 * B.DUES_RANK), -0.5);
    fair.s.coin -= 10_000;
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
    expect(say()).toMatch(/Finish a great work/);
    built(sim, 'minster').level = 3;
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

  it('says which of the things a charter takes is furthest behind, until there’s nothing left to say', () => {
    const sim = game();
    expect(needsOf(sim, 1).map((n) => n.id)).toEqual(['settlers', 'marks']);
    sim.s.coin = 0;
    expect(wanting(sim, 1)).toEqual({ id: 'marks', has: 0, needs: charterFee(sim, 1) });
    sim.s.coin = 1e6;
    expect(wanting(sim, 1)).toEqual({ id: 'settlers', has: 8, needs: CHARTERS[1]!.settlers });
    for (let i = 0; i < 20; i++) built(sim, 'cottage');
    join(sim, 70 - sim.s.settlers.length, 0);
    expect(wanting(sim, 1)).toBeUndefined();
    expect(canPetition(sim).ok).toBe(true);
    // A great work goes by stages, and nothing counts until there's one.
    sim.s.rank = 3;
    sim.s.standing = 100;
    const [great] = needsOf(sim, 4).filter((n) => n.id === 'great');
    expect(great).toEqual({ id: 'great', has: 0, needs: BUILDINGS.minster.stages!.length + 1 });
    const minster = built(sim, 'minster');
    minster.level = 1;
    expect(wanting(sim, 4)).toEqual({ ...great, has: 1 });
    expect(why(canPetition(sim))).toBe('The King would like to see something first. Finish a great work.');
    minster.level = great!.needs;
    expect(wanting(sim, 4)).toBeUndefined();
    expect(canPetition(sim).ok).toBe(true);
  });

  it('charges more for them on a harder lease', () => {
    expect(charterFee(game(1, 'peppercorn'), 4)).toBeLessThan(charterFee(game(), 4));
    expect(charterFee(game(1, 'hard'), 4)).toBeGreaterThan(charterFee(game(), 4));
    expect(charterFee(game(), 4)).toBe(CHARTERS[4]!.fee);
  });

  it('likes presents, gets used to them, and forgets', () => {
    const sim = game();
    const first = giftPrice(sim);
    ok(sim, { t: 'gift' });
    expect(sim.s.standing).toBe(B.STANDING + B.GIFT_STANDING);
    const second = giftPrice(sim);
    expect(second).toBeGreaterThan(first * 1.4);
    ok(sim, { t: 'gift' });
    forget(sim);
    expect(giftPrice(sim)).toBe(second);
    for (let i = 0; i < 5; i++) forget(sim);
    expect(giftPrice(sim)).toBe(first);
  });

  it('has a short memory for anybody who stops writing', () => {
    const sim = game();
    sim.s.standing = 80;
    sim.s.nextOffer = 1e6;
    sim.s.nextCaller = 1e6;
    // Dues paid in full only slow it down.
    days(sim, 4 * B.DAYS);
    expect(sim.s.standing).toBeGreaterThan(80 * (1 - B.FADE) ** 4);
    expect(sim.s.standing).toBeLessThan(60);
    // Breaking a contract with nothing left to lose loses nothing.
    court(sim, 'baron', 0);
    sim.s.standing = 0;
    forget(sim);
    expect(sim.s.standing).toBe(0);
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

  it('gives one liberty with each of three charters, and no second helpings', () => {
    const sim = game();
    expect(owed(sim)).toBeNull();
    expect(why(dispatch(sim, { t: 'liberty', id: 'estovers' }))).toMatch(/comes with a village charter/);
    sim.s.rank = 1;
    expect(owed(sim)).toBe(1);
    ok(sim, { t: 'liberty', id: 'estovers' });
    expect(owed(sim)).toBeNull();
    expect(times(sim, 'work.woodcutter')).toBe(1.25);
    for (const id of ['pasture', 'estovers'] as const) expect(why(dispatch(sim, { t: 'liberty', id }))).toMatch(/You’ve had yours/);
    // Two charters at once are two liberties, the older first.
    sim.s.rank = 3;
    expect(owed(sim)).toBe(2);
    ok(sim, { t: 'liberty', id: 'burgage' });
    expect(owed(sim)).toBe(2);
    ok(sim, { t: 'liberty', id: 'murage' });
    expect(owed(sim)).toBeNull();
    sim.s.rank = 4;
    expect(owed(sim)).toBeNull();
    for (const r of [1, 2, 3]) expect(LIBERTY_LIST.filter((l) => l.rank === r)).toHaveLength(3);
    expect(sim.s.liberties.map((id) => LIBERTIES[id].rank).sort()).toEqual([1, 2, 3]);
  });

  it('takes war tax, or takes offence', () => {
    const [pays, wont] = [game(), game()];
    for (const sim of [pays, wont]) happen(sim, 'tax');
    const [pay, refuse] = CALLERS.tax.choices;
    const tax = levy(pays, pay!.then.levy!);
    expect(tax).toBeGreaterThan(0);
    ok(pays, { t: 'answer', who: 'tax', choice: 0 });
    expect(pays.s.coin).toBe(600 - tax);
    ok(wont, { t: 'answer', who: 'tax', choice: 1 });
    expect(wont.s.coin).toBe(600);
    expect(wont.s.standing).toBe(B.STANDING + refuse!.then.standing!);
    expect(why(dispatch(wont, { t: 'answer', who: 'tax', choice: 1 }))).toMatch(/They’ve gone/);
  });

  it('takes silence for a yes', () => {
    const sim = game();
    sim.s.tick = hours(100);
    happen(sim, 'tax');
    const { until } = callerAt(sim, 'tax')!;
    step(sim, until - sim.s.tick);
    expect(callerAt(sim, 'tax')).toBeUndefined();
    expect(sim.s.ledger.today.dues ?? sim.s.ledger.yesterday.dues).toBeLessThan(0);
  });
});

describe('a patron', () => {
  /** Signs something for them and sees it through, or doesn't. */
  function promise(sim: Sim, patron: Contract['patron'], keeps: boolean): void {
    const c = offered(sim, { patron, good: 'timber', qty: 5, days: 2 });
    ok(sim, { t: 'sign', id: c.id });
    if (keeps) {
      sim.s.stock.timber = 5;
      ok(sim, { t: 'deliver', id: c.id, qty: 5 });
    } else {
      sim.s.tick = c.until;
      sim.s.nextOffer = Infinity;
      post(sim);
    }
  }

  it('remembers a contract kept, and so does whoever they aren’t speaking to', () => {
    const { start, kept, rival } = B.FAVOUR;
    for (const p of PATRON_LIST) {
      const sim = game();
      promise(sim, p.id, true);
      for (const { id } of PATRON_LIST) expect(sim.s.favour[id], `${id}, after ${p.id}`).toBe(start + (id === p.id ? kept : id === p.rival ? -rival : 0));
      // It cuts both ways.
      if (p.rival) expect(PATRONS[p.rival].rival).toBe(p.id);
    }
  });

  it('remembers one broken for longer', () => {
    const sim = game();
    court(sim, 'castellan', 4);
    promise(sim, 'castellan', false);
    expect(sim.s.favour.castellan).toBe(B.FAVOUR.start + 4 - B.FAVOUR.broken);
    promise(sim, 'castellan', false);
    promise(sim, 'castellan', false);
    expect(sim.s.favour.castellan).toBe(0);
  });

  it('does something for a friend, says so, and stops when they aren’t one', () => {
    const sim = game();
    const was = dues(sim);
    court(sim, 'exchequer', B.FAVOUR.friend - B.FAVOUR.start - 0.5);
    expect(friendly(sim, 'exchequer')).toBe(false);
    expect(dues(sim)).toBe(was);
    court(sim, 'exchequer', 0.5);
    expect(friendly(sim, 'exchequer')).toBe(true);
    expect(dues(sim)).toBe(Math.round(was * 0.75));
    // They've other people to think about, and it doesn't take them long.
    forget(sim);
    expect(friendly(sim, 'exchequer')).toBe(false);
    expect(dues(sim)).toBe(was);
    expect(sim.out.filter((e) => e.t === 'friend')).toEqual([{ t: 'friend', patron: 'exchequer', on: true }, { t: 'friend', patron: 'exchequer', on: false }]);
  });

  it('writes more often to somebody they like', () => {
    const share = (favour: number): number => {
      const sim = game();
      sim.s.favour.castellan = favour;
      let n = 0;
      for (let i = 0; i < 1500; i++) if (write(sim).patron === 'castellan') n++;
      return n / 1500;
    };
    expect(share(B.FAVOUR.most)).toBeGreaterThan(share(0) * 1.8);
    expect(share(0)).toBeGreaterThan(0.05);
  });

  it('can only like you so much, or so little', () => {
    const sim = game();
    court(sim, 'baron', 99);
    expect(sim.s.favour.baron).toBe(B.FAVOUR.most);
    court(sim, 'baron', -99);
    expect(sim.s.favour.baron).toBe(0);
  });
});
