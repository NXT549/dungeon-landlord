/** The Hall: who has a seat at it, and what everybody said they'd do by next New Year. */
import { describe, expect, it } from 'vitest';
import { B, CHARTERS, OFFICERS, OFFICER_LIST, RESOLVES, RESOLVE_LIST, type OfficerId } from '../../src/data';
import {
  advertise, answers, call, callerAt, canHire, dispatch, drafts, feeOf, freeSeats, hire, hours, judge, payHall, petition, seat, seated, seats, step, strides, tally, times, titleOf,
  type Resolve, type Sim,
} from '../../src/sim';
import { built, days, game, ok, stock, why } from './helpers';

/** Somewhere with a charter, and somebody waiting outside. */
function hall(rank = 1, ...waiting: OfficerId[]): Sim {
  const sim = game();
  sim.s.rank = rank;
  sim.s.coin = 3000;
  sim.s.candidates = waiting;
  return sim;
}

describe('a seat at the Hall', () => {
  it('comes with each charter, and not before', () => {
    const sim = hall(0, 'cook');
    expect(CHARTERS.map((_, rank) => seats({ ...sim, s: { ...sim.s, rank } }))).toEqual([0, 1, 2, 3, 4]);
    expect(why(canHire(sim, 'cook'))).toMatch(/That takes a village charter/);
    sim.s.clauses = ['silence'];
    sim.s.rank = 4;
    expect(seats(sim)).toBe(0);
    expect(why(canHire(sim, 'cook'))).toMatch(/lease doesn’t allow it/);
    // The good chair, on the first morning.
    sim.s.clauses = [];
    sim.s.rank = 0;
    sim.s.heirloom = 'chair';
    expect(seats(sim)).toBe(1);
    ok(sim, { t: 'hire', who: 'cook' });
  });

  it('has three people after it each season, none of whom have one', () => {
    const sim = hall(2);
    seat(sim, 'cook');
    const seen = new Set<string>();
    for (let i = 0; i < 60; i++) {
      advertise(sim);
      expect(new Set(sim.s.candidates).size).toBe(B.SEATS.choice);
      expect(sim.s.candidates).not.toContain('cook');
      sim.s.candidates.forEach((id) => seen.add(id));
    }
    expect(seen.size).toBe(OFFICER_LIST.length - 1);
    // The first three turn up with the charter, not at the end of the season.
    const village = hall(0);
    for (let i = 0; i < 20; i++) village.s.settlers.push({ ...village.s.settlers[0]!, id: village.s.next++ });
    expect(petition(village).ok).toBe(true);
    expect(village.s.candidates).toHaveLength(3);
  });

  it('goes to one person at a time, and there’s a fair number of them', () => {
    const sim = hall(1, 'cook', 'reeve', 'clerk');
    expect(why(dispatch(sim, { t: 'hire', who: 'herald' }))).toMatch(/not looking for a place/);
    ok(sim, { t: 'hire', who: 'reeve' });
    expect(seated(sim, 'reeve')).toBe(true);
    expect(sim.s.candidates).toEqual(['cook', 'clerk']);
    expect(times(sim, 'work.farm')).toBe(1.18);
    expect(why(hire(sim, 'reeve'))).toMatch(/already got a seat/);
    expect(freeSeats(sim)).toBe(0);
    expect(why(hire(sim, 'cook'))).toMatch(/Every seat is taken. Your charter runs to 1 seat/);
    ok(sim, { t: 'dismiss', who: 'reeve' });
    expect(times(sim, 'work.farm')).toBe(1);
    expect(why(dispatch(sim, { t: 'dismiss', who: 'reeve' }))).toMatch(/already gone/);
    sim.s.coin = 5;
    expect(why(hire(sim, 'cook'))).toMatch(/few days’ wages/);
  });

  it('costs a wage every evening, which goes up with the charter and in the books', () => {
    const sim = hall(1, 'cook');
    ok(sim, { t: 'hire', who: 'cook' });
    const { wage } = OFFICERS.cook;
    expect(feeOf(sim, 'cook')).toBe(wage);
    const { coin } = sim.s;
    payHall(sim);
    expect(sim.s.coin).toBe(coin - wage);
    expect(sim.s.ledger.today.hall).toBe(-wage);
    sim.s.rank = 3;
    expect(feeOf(sim, 'cook')).toBe(wage * 2);
  });

  it('is empty again after three evenings without pay, and takes what it brought with it', () => {
    const sim = hall(1, 'ratcatcher');
    const { room } = sim.plan;
    ok(sim, { t: 'hire', who: 'ratcatcher' });
    expect(sim.plan.room).toBe(Math.round(room * 1.3));
    stock(sim, { wool: sim.plan.room });
    sim.s.coin = -1;
    payHall(sim);
    payHall(sim);
    // One good evening is as good as an apology.
    sim.s.coin = 100;
    payHall(sim);
    sim.s.coin = -1;
    for (let i = 0; i < B.SEATS.patience - 1; i++) payHall(sim);
    expect(seated(sim, 'ratcatcher')).toBe(true);
    payHall(sim);
    expect(seated(sim, 'ratcatcher')).toBe(false);
    expect(sim.out).toContainEqual({ t: 'unseated', id: 'ratcatcher', unpaid: true });
    // Nobody works for nothing, and nobody owes them anything.
    expect(sim.s.coin).toBe(-1);
    expect(sim.plan.room).toBe(room);
    expect(sim.s.stock.wool).toBe(room);
  });

  it('can go to somebody who wasn’t looking for one', () => {
    const sim = hall(1);
    call(sim, 'monk');
    const seat = answers(sim, callerAt(sim, 'monk')!).find((a) => a.def.then.hires)!;
    ok(sim, { t: 'answer', who: 'monk', choice: seat.n });
    expect(seated(sim, 'clerk')).toBe(true);
    // Not if there isn't one.
    const full = hall(1, 'cook');
    ok(full, { t: 'hire', who: 'cook' });
    call(full, 'monk');
    expect(answers(full, callerAt(full, 'monk')!).some((a) => a.def.then.hires)).toBe(false);
  });

  it('can’t be had by two of the same person', () => {
    const sim = hall(4);
    seat(sim, 'clerk');
    seat(sim, 'clerk');
    expect(sim.s.household).toHaveLength(1);
  });
});

describe('a New Year resolution', () => {
  /** The first night of the second year. */
  function newYear(): Sim {
    const sim = game();
    stock(sim, { bread: 90, fish: 90, firewood: 90 });
    sim.s.nextCaller = 1e6;
    sim.s.later = [];
    sim.s.nextOffer = 1e6;
    sim.s.tick = hours(48) - 1;
    built(sim, 'cottage');
    step(sim);
    return sim;
  }

  it('is asked for on the first night of spring, three ways', () => {
    const sim = newYear();
    const c = callerAt(sim, 'newyear')!;
    expect(c.drafts).toHaveLength(3);
    expect(new Set(c.drafts!.map((r) => r.id)).size).toBe(3);
    const list = answers(sim, c);
    expect(list).toHaveLength(4);
    list.slice(0, 3).forEach((a, i) => {
      const r = c.drafts![i]!;
      expect(a.def.label).toBe(titleOf(r));
      expect(a.then.at(-1)!.text).toBe(`+${r.marks} marks and +${r.standing} standing, if it’s done in time`);
    });
    // Not wanting one is an answer too.
    ok(sim, { t: 'answer', who: 'newyear', choice: 3 });
    expect(sim.s.resolve).toBeNull();
  });

  it('counts from when it’s made, and pays when it’s kept', () => {
    const sim = newYear();
    tally(sim, 'kept', 7);
    const r: Resolve = { id: 'kept', n: 3, from: 0, marks: 80, standing: 5, until: sim.s.tick + hours(48) };
    callerAt(sim, 'newyear')!.drafts = [r];
    ok(sim, { t: 'answer', who: 'newyear', choice: 0 });
    expect(strides(sim, sim.s.resolve!)).toEqual([0, 3]);
    tally(sim, 'kept', 2);
    judge(sim);
    expect(sim.s.resolve).not.toBeNull();
    const { coin, standing } = sim.s;
    tally(sim, 'kept');
    judge(sim);
    expect(sim.s.resolve).toBeNull();
    expect([sim.s.coin - coin, sim.s.standing - standing]).toEqual([80, 5]);
    expect(sim.out).toContainEqual({ t: 'resolved', id: 'kept', n: 3, kept: true, marks: 80, standing: 5 });
  });

  it('costs nothing to break, and is over in a year', () => {
    const sim = newYear();
    sim.s.resolve = { id: 'stone', n: 500, from: 0, marks: 80, standing: 5, until: sim.s.tick + 20 };
    const { coin } = sim.s;
    sim.s.tick += 19;
    judge(sim);
    expect(sim.s.resolve).not.toBeNull();
    sim.s.tick++;
    judge(sim);
    expect(sim.s.resolve).toBeNull();
    expect(sim.s.coin).toBe(coin);
    expect(sim.out).toContainEqual({ t: 'resolved', id: 'stone', n: 500, kept: false, marks: 0, standing: 0 });
  });

  it('not to bury anybody takes the whole year, and is over the moment you do', () => {
    const [kept, broke] = [newYear(), newYear()];
    for (const sim of [kept, broke]) {
      tally(sim, 'died', 2);
      sim.s.resolve = { id: 'alive', n: 1, from: 2, marks: 80, standing: 5, until: sim.s.tick + 50 };
      judge(sim);
      expect(sim.s.resolve).not.toBeNull();
    }
    kept.s.tick += 50;
    judge(kept);
    expect(kept.out).toContainEqual(expect.objectContaining({ t: 'resolved', kept: true }));
    tally(broke, 'died');
    judge(broke);
    expect(broke.out).toContainEqual(expect.objectContaining({ t: 'resolved', kept: false }));
  });

  it('is never one you’ve kept already, and always says how far along it is', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed < 60; seed++) {
      const sim = game(seed);
      for (const what of ['bakery', 'brewhouse', 'weaver', 'smithy', 'quarry', 'yard'] as const) built(sim, what);
      sim.s.rank = 1;
      sim.s.coin = 100;
      tally(sim, 'offers', 3);
      for (const r of drafts(sim)) {
        seen.add(r.id);
        expect(titleOf(r)).not.toMatch(/[{}]/);
        expect(r.n % RESOLVES[r.id].step, r.id).toBe(0);
        const [has, needs] = strides(sim, r);
        // One that starts off done would pay for itself.
        if (r.id !== 'alive') expect(has, `${titleOf(r)} on island ${seed}`).toBeLessThan(needs);
      }
    }
    expect([...seen].sort()).toEqual(RESOLVE_LIST.map((r) => r.id).sort());
  });

  it('can be to have some money, and the money has to be there', () => {
    const sim = newYear();
    sim.s.resolve = { id: 'thrift', n: 1000, from: 0, marks: 60, standing: 4, until: sim.s.tick + hours(48) };
    sim.s.coin = 990;
    judge(sim);
    expect(sim.s.resolve).not.toBeNull();
    sim.s.coin = 1000;
    days(sim, 1);
    expect(sim.s.resolve).toBeNull();
  });
});
