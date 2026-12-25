/** People at the door: that they come, that what's on the button is what happens, and that they go away again. */
import { describe, expect, it } from 'vitest';
import { B, CALLERS, CALLER_LIST, EVENTS, type CallerId, type ChoiceDef, type Outcome } from '../../src/data';
import {
  answer, answers, befall, call, callerAt, comes, count, dispatch, foremost, giveUp, hours, join, knock, marksFor, now, priceFor, refresh, scale, silent, spoken, step, wake, waiting,
  type GameState, type Sim,
} from '../../src/sim';
import { CALLER_ART } from '../../src/render/art/cast';
import { broken, built, days, game, ok, stock, why } from './helpers';

const copy = (sim: Sim): Sim => wake(JSON.parse(JSON.stringify(sim.s)) as GameState);
const outcomes = (c: ChoiceDef): Outcome[] => (c.risk ? [c.then, c.risk.or] : [c.then]);

/** A place with a bit of everything, so that nobody has a reason to stay away and every answer can be paid for. */
function town(): Sim {
  const sim = game(5);
  const { s } = sim;
  for (const what of ['farm', 'mill', 'bakery', 'market', 'sheepfold', 'well', 'yard', 'tavern', 'storehouse', 'storehouse'] as const) built(sim, what);
  s.rank = 2;
  s.coin = 4000;
  s.tick = hours(49) + 9;
  s.goalSince = 49;
  s.nextOffer = 1e6;
  join(sim, 12, 40);
  stock(sim, { timber: 90, stone: 90, grain: 90, flour: 90, bread: 90, fish: 90, wool: 90, cloth: 90, ale: 90, firewood: 90, tools: 40 });
  s.later = [];
  s.nextCaller = 1e6;
  sim.out.length = 0;
  return sim;
}

describe('everybody who might call', () => {
  it('has a face, unless it’s one of yours', () => {
    for (const c of CALLER_LIST) expect(c.name.includes('{who}') || CALLER_ART[c.id], c.id).toBeTruthy();
  });

  it('has something to say, and something to say back, whatever they’re told', () => {
    for (const c of CALLER_LIST) {
      expect(c.text, c.id).toMatch(/[.?!”]$/);
      for (const choice of c.choices) {
        expect(choice.label, c.id).not.toMatch(/[.?!]$/);
        for (const text of [choice.text, ...outcomes(choice).map((o) => o.says)]) {
          expect(text, c.id).toMatch(/[.?!”]$/);
          expect(spoken(text, { who: 'Ada' }), c.id).not.toMatch(/[{}]/);
        }
        if (choice.risk) expect(choice.risk.odds > 0 && choice.risk.odds < 1, c.id).toBe(true);
      }
    }
  });

  it('never has more than four answers, and one of them is always to be had for nothing', () => {
    const [rich, poor] = [town(), game(5)];
    poor.s.coin = 0;
    for (const g of Object.keys(poor.s.stock) as (keyof GameState['stock'])[]) poor.s.stock[g] = 0;
    for (const sim of [rich, poor]) {
      for (const { id } of CALLER_LIST) {
        sim.s.callers = [];
        call(sim, id);
        const c = callerAt(sim, id)!;
        const list = answers(sim, c);
        expect(list.length, id).toBeGreaterThan(id === 'landlord' ? 0 : 1);
        expect(list.length, id).toBeLessThanOrEqual(4);
        // What they go away with if nobody says anything can't cost anything, or need anybody.
        const quiet = list.find((a) => a.n === silent(c));
        expect(quiet?.can.ok, `${id}, met with silence`).toBe(true);
        expect(quiet?.def.needs, id).toBeUndefined();
        expect(quiet?.def.pays, id).toBeUndefined();
      }
    }
  });

  it('comes back, if anybody says they will', () => {
    for (const c of CALLER_LIST) for (const o of c.choices.flatMap(outcomes)) if (o.later) expect(CALLERS[o.later.who].weight, `${c.id} sends the ${o.later.who}`).toBe(0);
    // And everybody who only comes when they're sent for is sent for.
    const sent = new Set<string>(['landlord', 'newyear']);
    for (const o of CALLER_LIST.flatMap((c) => c.choices.flatMap(outcomes))) if (o.later) sent.add(o.later.who);
    for (const e of Object.values(EVENTS)) if (e.brings) sent.add(e.brings);
    for (const c of CALLER_LIST.filter((x) => x.weight === 0)) expect(sent, c.id).toContain(c.id);
  });
});

describe('an answer', () => {
  const EVERY = CALLER_LIST.flatMap((c) => c.choices.flatMap((choice) => outcomes(choice).map((o, i): [string, CallerId, Outcome] => [`${c.id}: ${choice.label}${i ? ', if it goes wrong' : ''}`, c.id, o])));

  it.each(EVERY)('does what’s written on it: %s', (_, id, o) => {
    const sim = town();
    call(sim, id);
    const was = JSON.stringify(sim.s);
    const written = befall(sim, o, id, false);
    expect(JSON.stringify(sim.s)).toBe(was);
    const { s } = sim;
    const [coin, standing, people, land, begun] = [s.coin, s.standing, s.settlers.length, s.land.filter((t) => t.own).length, s.events.length];
    const [goods, favour] = [{ ...s.stock }, { ...s.favour }];
    const done = befall(sim, o, id, true);
    expect(done).toEqual(written);
    // Every change there was is on the button, and nothing else is.
    const said = written.map((u) => u.text).join('; ').replaceAll('−', '-').replaceAll(',', '');
    const change = (n: number): string => `${n > 0 ? '+' : ''}${n}`;
    if (s.coin !== coin) expect(said).toContain(`${change(s.coin - coin)} marks`);
    else expect(said).not.toMatch(/ marks/);
    if (s.standing !== standing) expect(said).toContain(`${change(s.standing - standing)} standing`);
    for (const [g, n] of Object.entries(goods)) if (s.stock[g as keyof typeof s.stock] !== n) expect(said, g).toContain(`${Math.abs(s.stock[g as keyof typeof s.stock] - n)} ${g === 'ore' ? 'iron ore' : g}`);
    for (const [p, n] of Object.entries(favour)) if (s.favour[p as keyof typeof s.favour] !== n) expect(said, p).toMatch(/favour with/);
    if (s.settlers.length !== people) expect(said).toContain(`+${s.settlers.length - people} settler`);
    if (s.land.filter((t) => t.own).length !== land) expect(said).toContain(`+${s.land.filter((t) => t.own).length - land} hex`);
    if (s.events.length === begun && !o.mood) expect(o.starts).toBeUndefined();
    expect(said).not.toMatch(/undefined|NaN|\b0 /);
    expect(broken(sim)).toBeNull();
    // The colony gets over it.
    days(sim, 3);
    expect(broken(sim)).toBeNull();
  });

  it('is paid for first, and can’t be given twice', () => {
    const sim = town();
    call(sim, 'pardoner');
    const [first] = answers(sim, callerAt(sim, 'pardoner')!).filter((a) => a.price.marks > 0);
    const was = sim.s.coin;
    ok(sim, { t: 'answer', who: 'pardoner', choice: first!.n });
    const got = sim.out.find((e) => e.t === 'answered')!;
    expect(got).toMatchObject({ id: 'pardoner', late: false });
    expect(sim.s.ledger.today.callers).toBeCloseTo(sim.s.coin - was, 6);
    expect(sim.s.coin).toBeLessThanOrEqual(was - first!.price.marks + Math.max(0, marksFor(sim, first!.def.then.marks ?? 0)));
    expect(why(answer(sim, 'pardoner', first!.n))).toMatch(/They’ve gone/);
  });

  it('that you can’t afford is turned down, and says why', () => {
    const sim = town();
    call(sim, 'knight');
    sim.s.coin = 3;
    expect(why(answer(sim, 'knight', 0))).toMatch(/You have 3 marks/);
    sim.s.coin = -5;
    expect(why(answer(sim, 'knight', 0))).toMatch(/treasury is empty/);
    expect(callerAt(sim, 'knight')).toBeDefined();
    call(sim, 'birthday');
    sim.s.coin = 100;
    sim.s.stock.cloth = 0;
    expect(why(answer(sim, 'birthday', 0))).toMatch(/You have 0 cloth/);
  });

  it('that takes somebody you haven’t got isn’t mentioned, or taken', () => {
    const sim = town();
    call(sim, 'bear');
    const n = CALLERS.bear.choices.findIndex((c) => JSON.stringify(c.needs) === '{"officer":"marshal"}');
    const c = callerAt(sim, 'bear')!;
    expect(answers(sim, c).map((a) => a.n)).not.toContain(n);
    for (const choice of [n, -1, 7, 0.5, NaN]) expect(why(answer(sim, 'bear', choice))).toMatch(/wasn’t one of the answers/);
    sim.s.household.push({ id: 'marshal', since: 0, unpaid: 0 });
    expect(answers(sim, c).map((a) => a.n)).toContain(n);
    expect(answer(sim, 'bear', n).ok).toBe(true);
  });

  it('costs and brings more in a bigger place, and the odds are what they say', () => {
    const [small, big] = [game(), town()];
    while (big.s.settlers.length < 50) big.s.settlers.push({ ...big.s.settlers[0]!, id: big.s.next++ });
    expect(scale(big)).toBeGreaterThan(scale(small) * 2);
    expect(priceFor(big, { marks: 40 }).marks).toBeGreaterThan(priceFor(small, { marks: 40 }).marks * 2);
    expect(marksFor(small, -40)).toBe(-marksFor(small, 40));
    let good = 0;
    for (let i = 0; i < 1000; i++) {
      big.s.callers = [];
      big.s.stock.timber = 90;
      big.out.length = 0;
      call(big, 'shipwright');
      ok(big, { t: 'answer', who: 'shipwright', choice: 1 });
      if (big.out.some((e) => e.t === 'answered' && e.says === CALLERS.shipwright.choices[1]!.then.says)) good++;
    }
    expect(good / 1000).toBeCloseTo(CALLERS.shipwright.choices[1]!.risk!.odds, 1);
  });

  it('that brings somebody back brings them back', () => {
    const sim = town();
    call(sim, 'pepper');
    ok(sim, { t: 'answer', who: 'pepper', choice: 0 });
    expect(sim.s.later).toEqual([{ who: 'spice', at: sim.s.tick + hours(16) }]);
    days(sim, 17);
    expect(callerAt(sim, 'spice')).toBeDefined();
    expect(sim.s.later).toEqual([]);
  });
});

describe('the door', () => {
  it('has one patient person at it at a time, and nobody who’d be wasting your time', () => {
    const sim = town();
    sim.s.nextCaller = 0;
    let came = 0;
    for (let d = 0; d < 400; d++) {
      const [before, was] = [sim.s.callers.length, copy(sim)];
      sim.s.tick += B.HOURS;
      sim.out.length = 0;
      knock(sim);
      const patient = sim.s.callers.filter((c) => !CALLERS[c.id].urgent);
      expect(patient.length).toBeLessThanOrEqual(1);
      for (const e of sim.out) {
        if (e.t !== 'caller') continue;
        came++;
        was.s.tick = sim.s.tick;
        expect(before).toBe(0);
        expect(comes(was, CALLERS[e.id]), e.id).toBe(true);
        expect(CALLERS[e.id].seasons ?? [now(sim)], e.id).toContain(now(sim));
      }
      giveUp(sim);
      sim.s.events = [];
    }
    // Every week or so.
    expect(400 / came).toBeGreaterThan(B.CALL.min);
    expect(400 / came).toBeLessThan(B.CALL.max + 4);
    // And nearly everybody has been. Some of them only come once, and none of those came twice.
    for (const c of CALLER_LIST.filter((x) => x.once)) expect(count(sim, `called.${c.id}`), c.id).toBeLessThanOrEqual(1);
    expect(CALLER_LIST.filter((c) => count(sim, `called.${c.id}`) > 0).length).toBeGreaterThan(20);
  });

  it('is shut while the gates are, except to somebody who said they’d be back', () => {
    const sim = town();
    sim.s.nextCaller = 0;
    sim.s.events.push({ id: 'quarantine', until: 1e6 });
    for (let d = 0; d < 20; d++) {
      sim.s.tick += B.HOURS;
      knock(sim);
    }
    expect(sim.s.callers).toEqual([]);
    sim.s.later.push({ who: 'mother', at: 0 });
    knock(sim);
    expect(sim.s.callers.map((c) => c.id)).toEqual(['mother']);
  });

  it('has the last landlord at it first of all, whichever island it is', () => {
    for (let seed = 1; seed < 6; seed++) {
      const sim = game(seed);
      while (sim.s.callers.length === 0) step(sim);
      expect(sim.s.callers[0]!.id).toBe('landlord');
      expect(sim.s.tick).toBeLessThan(hours(B.CALL.landlord + 1));
    }
  });

  it('loses its patience, and takes silence for an answer', () => {
    const sim = town();
    call(sim, 'refugees');
    const { until } = callerAt(sim, 'refugees')!;
    expect(waiting(sim, callerAt(sim, 'refugees')!)).toContain('3 days left');
    sim.s.tick = until - 1;
    giveUp(sim);
    expect(callerAt(sim, 'refugees')).toBeDefined();
    const mood = sim.s.settlers.map((p) => p.mood);
    sim.s.tick = until;
    giveUp(sim);
    expect(callerAt(sim, 'refugees')).toBeUndefined();
    const last = CALLERS.refugees.choices.at(-1)!;
    expect(sim.out).toContainEqual(expect.objectContaining({ t: 'answered', id: 'refugees', late: true, says: last.then.says }));
    expect(sim.s.settlers.map((p) => p.mood)).toEqual(mood.map((m) => m + last.then.mood!));
  });

  it('puts whoever won’t wait to be noticed at the front', () => {
    const sim = town();
    call(sim, 'ram');
    call(sim, 'tax');
    expect(foremost(sim)!.id).toBe('tax');
    ok(sim, { t: 'answer', who: 'tax', choice: 1 });
    expect(foremost(sim)!.id).toBe('ram');
  });

  it('says which of your people it is, and it’s somebody who lives here', () => {
    const sim = town();
    call(sim, 'miller');
    const c = callerAt(sim, 'miller')!;
    expect(sim.s.settlers.map((p) => p.name)).toContain(c.who);
    expect(waiting(sim, c)).toContain(c.who);
  });

  it('keeps people talking about it afterwards, and adds up what they’re saying', () => {
    const sim = town();
    const m = sim.s.settlers[0]!.mood;
    befall(sim, { mood: -9, says: '' }, 'refugees', true);
    befall(sim, { mood: 4, says: '' }, 'bear', true);
    expect(sim.s.settlers[0]!.mood).toBe(m - 5);
    expect(sim.s.events.filter((e) => e.id === 'talk')).toMatchObject([{ by: -5 }]);
    for (let i = 0; i < 9; i++) befall(sim, { mood: -9, says: '' }, 'refugees', true);
    expect(sim.s.events.find((e) => e.id === 'talk')!.by).toBe(-B.TALK);
  });
});

it('nobody takes more than there is, or leaves more than there’s room for', () => {
  const sim = game();
  sim.s.coin = 12.5;
  stock(sim, { bread: 3 });
  sim.s.stock.grain = sim.plan.room - 2;
  refresh(sim);
  const said = befall(sim, { marks: -400, goods: { bread: -50, grain: 60 }, says: '' }, 'bear', true).map((u) => u.text);
  expect(sim.s.coin).toBeCloseTo(0.5, 9);
  expect(sim.s.stock.bread).toBe(0);
  expect(sim.s.stock.grain).toBe(sim.plan.room);
  expect(said).toEqual(['−12 marks', '+2 grain', '−3 bread']);
  expect(dispatch(sim, { t: 'answer', who: 'bear', choice: 0 }).ok).toBe(false);
});
