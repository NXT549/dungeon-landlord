import { describe, expect, it } from 'vitest';
import { B, BUILDINGS, CHARTERS, EVENTS, EVENT_LIST, GOALS, TOWN_IDS, type EventId } from '../../src/data';
import {
  alerts, atWork, canSend, dispatch, draw, foodDays, fuelDays, goals, happen, hint, hours, marketDay, met, news, priceOf, progress, rate, refresh, seasonNo, shareOut, step, times,
  within, workHour, type Sim,
} from '../../src/sim';
import { broken, built, days, game, ok, stock, why } from './helpers';

const said = (sim: Sim, id: string): string => alerts(sim).find((a) => a.id === id)?.text ?? '';

describe('what comes up', () => {
  it('leaves the first two seasons alone, then follows the lease', () => {
    const drawn = (lease: 'peppercorn' | 'hard'): number => {
      let n = 0;
      for (let seed = 0; seed < 150; seed++) {
        const sim = game(seed, lease);
        sim.s.tick = B.DAYS * B.HOURS;
        draw(sim);
        expect(sim.s.coming).toBeNull();
        sim.s.tick = 2 * B.DAYS * B.HOURS;
        draw(sim);
        if (sim.s.coming) n++;
      }
      return n / 150;
    };
    expect(drawn('peppercorn')).toBeGreaterThan(0.38);
    expect(drawn('peppercorn')).toBeLessThan(0.62);
    expect(drawn('hard')).toBeGreaterThan(0.8);
  });

  it('suits the season and the year', () => {
    const seen = new Set<EventId>();
    for (let seed = 0; seed < 400; seed++) {
      const sim = game(seed);
      sim.s.tick = (2 + (seed % 10)) * B.DAYS * B.HOURS;
      draw(sim);
      const { coming } = sim.s;
      if (!coming) continue;
      const def = EVENTS[coming.id];
      seen.add(coming.id);
      expect(def.seasons).toContain(seasonNo(sim.s.tick) % 4);
      expect(Math.floor(seasonNo(sim.s.tick) / 4) + 1).toBeGreaterThanOrEqual(def.year);
      // This season, not next.
      expect(seasonNo(coming.at)).toBe(seasonNo(sim.s.tick));
      expect(coming.at).toBeGreaterThan(sim.s.tick);
    }
    expect(seen.size).toBe(EVENT_LIST.filter((e) => e.weight > 0).length);
  });

  it('happens on the day, and stops when it says', () => {
    const sim = game();
    sim.s.coming = { id: 'wedding', at: sim.s.tick + 10, told: true };
    step(sim, 9);
    expect(sim.s.events).toHaveLength(0);
    step(sim);
    expect(sim.s.events.map((e) => e.id)).toEqual(['wedding']);
    expect(times(sim, 'demand.ale')).toBe(1.8);
    stock(sim, { bread: 100, fish: 100 });
    days(sim, EVENTS.wedding.days);
    expect(sim.s.events).toHaveLength(0);
    expect(times(sim, 'demand.ale')).toBe(1);
    expect(sim.out).toContainEqual({ t: 'eventOver', id: 'wedding', town: undefined });
  });
});

describe('what it does', () => {
  /** What a market price comes to after a week of it, against a week without. */
  const effect = (id: EventId, good: 'grain' | 'ale' | 'cloth' | 'wool' | 'firewood' | 'tools'): number => {
    const [with_, without] = [game(6), game(6)];
    with_.s.events.push({ id, until: 1e6 });
    for (let i = 0; i < 7; i++) {
      marketDay(with_);
      marketDay(without);
    }
    return priceOf(with_, 'wether', good) / priceOf(without, 'wether', good);
  };

  it('moves prices the way it says it does', () => {
    expect(effect('harvest', 'grain')).toBeLessThan(0.85);
    expect(effect('drought', 'grain')).toBeGreaterThan(1.15);
    expect(effect('frost', 'firewood')).toBeGreaterThan(1.2);
    expect(effect('wedding', 'cloth')).toBeGreaterThan(1.1);
    expect(effect('murrain', 'wool')).toBeGreaterThan(1.2);
    expect(effect('tax', 'tools')).toBeGreaterThan(1.1);
  });

  it('makes farms grow half as much again, or half as much', () => {
    const sim = game();
    const farm = built(sim, 'farm');
    shareOut(sim);
    const usual = rate(sim, farm);
    happen(sim, 'harvest');
    expect(rate(sim, farm)).toBeCloseTo(usual * 1.5);
    sim.s.events = [];
    happen(sim, 'drought');
    expect(rate(sim, farm)).toBeCloseTo(usual * 0.5);
  });

  it('makes a harsh winter eat into the woodpile', () => {
    const sim = game();
    sim.s.tick = 3 * B.DAYS * B.HOURS + 12;
    stock(sim, { firewood: 100 });
    const usual = fuelDays(sim);
    happen(sim, 'frost');
    expect(fuelDays(sim)).toBeLessThan(usual);
    expect(sim.s.events[0]!.until).toBe(sim.s.tick + hours(EVENTS.frost.days));
  });

  it('burns one building down, never the Hall', () => {
    const seen = new Set<string>();
    for (let seed = 1; seed < 60; seed++) {
      const sim = game(seed);
      built(sim, 'mill');
      built(sim, 'storehouse');
      happen(sim, 'fire');
      const burnt = sim.s.buildings.filter((b) => b.hurt);
      expect(burnt).toHaveLength(1);
      seen.add(burnt[0]!.what);
      expect(atWork(sim, burnt[0]!.id)).toHaveLength(0);
      expect(sim.out.at(-1)).toEqual({ t: 'event', id: 'fire', what: burnt[0]!.what, saved: false, lost: {} });
      expect(said(sim, `hurt${burnt[0]!.what}`)).toMatch(/shut until it’s mended/);
      expect(broken(sim)).toBeNull();
    }
    expect([...seen].sort()).toEqual(['cottage', 'mill', 'storehouse', 'woodcutter']);
  });

  /** One of these, and nothing else that would burn. */
  const only = (what: 'cottage' | 'storehouse'): Sim => {
    const sim = game();
    sim.s.buildings = sim.s.buildings.filter((b) => b.what === 'hall' || b.what === what);
    refresh(sim);
    if (what === 'storehouse') built(sim, what);
    shareOut(sim);
    return sim;
  };

  it('turns people out of a home, and takes what a store had no other room for', () => {
    const sim = only('cottage');
    const housed = sim.s.settlers.filter((p) => p.home !== null).length;
    happen(sim, 'fire');
    expect(sim.s.settlers.filter((p) => p.home !== null).length).toBe(housed - BUILDINGS.cottage.beds!);

    const store = only('storehouse');
    stock(store, { bread: 150, timber: 90 });
    happen(store, 'fire');
    expect(store.s.stock).toMatchObject({ bread: 100, timber: 90 });
    expect(store.out.at(-1)).toMatchObject({ what: 'storehouse', lost: { bread: 50 } });
  });

  it('is put out by a well, if there’s one near enough', () => {
    const sim = only('cottage');
    const home = sim.s.buildings.find((b) => b.what === 'cottage')!;
    const near = built(sim, 'well');
    near.at = within(home.at, 2).find((at) => at !== home.at && !sim.plan.at[at] && sim.s.land[at]!.t !== 'water')!;
    refresh(sim);
    happen(sim, 'fire');
    expect(home.hurt).toBe(false);
    expect(sim.out.at(-1)).toMatchObject({ id: 'fire', what: 'cottage', saved: true });
  });

  it('closes a town, and says which', () => {
    const sim = game();
    happen(sim, 'embargo');
    const [e] = sim.s.events;
    expect(TOWN_IDS).toContain(e!.town);
    const yard = built(sim, 'yard');
    yard.first = true;
    shareOut(sim);
    expect(why(canSend(sim, yard, { town: e!.town!, load: { timber: 5 }, buy: {}, purse: 0, guards: false, repeat: false }))).toMatch(/isn’t letting anyone in/);
  });
});

describe('what’s coming', () => {
  /** A game with this on its way in ten days, run until somebody has heard. */
  const heard = (id: EventId, change?: (sim: Sim) => void): number => {
    const sim = game();
    change?.(sim);
    const at = sim.s.tick + hours(10);
    sim.s.coming = { id, at, told: false };
    while (sim.s.coming && !sim.s.coming.told) {
      sim.s.tick++;
      news(sim);
    }
    expect(sim.out.filter((e) => e.t === 'omen')).toEqual([{ t: 'omen', id }]);
    return (at - sim.s.tick) / B.HOURS;
  };

  it('is heard of beforehand, and sooner by anybody who listens', () => {
    expect(heard('frost')).toBe(B.NOTICE);
    const tavern = (sim: Sim): void => {
      built(sim, 'tavern').first = true;
      shareOut(sim);
    };
    expect(heard('frost', tavern)).toBe(B.NOTICE + 3);
    expect(heard('frost', (sim) => void (sim.s.heirloom = 'lantern'))).toBe(B.NOTICE + 3);
  });

  it('is on the steward’s list, and says what it might be', () => {
    const sim = game();
    sim.s.coming = { id: 'bandits', at: sim.s.tick + hours(3), told: false };
    expect(said(sim, 'omen')).toBe('');
    news(sim);
    expect(said(sim, 'omen')).toContain('3 days');
    step(sim, hours(3));
    expect(said(sim, 'omen')).toBe('');
    expect(sim.s.events.map((e) => e.id)).toContain('bandits');
  });

  it('has something to say for itself before it comes, whatever it is', () => {
    for (const e of EVENT_LIST.filter((x) => x.weight > 0)) expect(e.omen, e.id).toMatch(/^[^{}]+[.?!”]$/);
  });
});

describe('the plague', () => {
  it('closes the gates for as long as it lasts, however late the answer', () => {
    const sim = game();
    happen(sim, 'plague');
    expect(sim.s.settlers.filter((p) => p.sick > 0)).toHaveLength(Math.ceil(8 * B.PLAGUE.start));
    sim.s.tick += 30;
    ok(sim, { t: 'answer', who: 'plague', choice: 0 });
    const [plague, gates] = sim.s.events;
    expect(gates).toEqual({ id: 'quarantine', until: plague!.until });
    built(sim, 'cottage');
    days(sim, 5);
    expect(sim.s.settlers.length).toBeLessThanOrEqual(8);
    sim.s.tick = plague!.until;
    news(sim);
    expect(sim.s.events.some((e) => e.id === 'quarantine')).toBe(false);
  });
});

describe('alerts', () => {
  it('are quiet when there’s nothing the matter', () => {
    const sim = game();
    built(sim, 'cottage');
    built(sim, 'farm');
    built(sim, 'fishery');
    shareOut(sim);
    stock(sim, { firewood: 100 });
    expect(alerts(sim).filter((a) => a.how > 1)).toEqual([]);
  });

  it('notice what’s short, what’s stuck and what’s due, worst first', () => {
    const sim = game();
    const mill = built(sim, 'mill');
    shareOut(sim);
    stock(sim, { bread: 0, fish: 4, grain: 0, firewood: 2, tools: 0 });
    for (let h = 0; h < 4; h++) workHour(sim, mill);
    sim.s.coin = -5;
    const list = alerts(sim);
    expect(list.map((a) => a.how)).toEqual([...list.map((a) => a.how)].sort((a, b) => b - a));
    expect(foodDays(sim)).toBe(0.5);
    expect(said(sim, 'food')).toMatch(/no supper/);
    expect(said(sim, 'broke')).toMatch(/in 12 days/);
    expect(said(sim, 'tools')).toMatch(/^No tools in the stores/);
    expect(list.find((a) => a.id === 'withoutmill')).toMatchObject({ text: 'The mill is short of grain. A farm would help.', page: 'build', building: mill.id });
    sim.s.loans.push({ id: 90, lender: 'abbey', borrowed: 300, owed: 330.2, rate: 0.05, due: sim.s.tick + hours(4) });
    expect(alerts(sim).find((a) => a.id === 'loan90')).toMatchObject({ how: 3, text: 'The Abbey want 331 marks back in 4 days.' });
  });

  it('say when people are going hungry beside a full store, and which way to put it right', () => {
    const sim = game();
    sim.s.policy.wage = B.WAGE.start - 0.5;
    expect(alerts(sim).find((a) => a.id === 'wages')).toMatchObject({ how: 1, page: 'people', text: 'You pay 4.5 a day, and people here expect 5. They’re getting better offers.' });
    sim.s.policy.wage = B.WAGE.min;
    expect(alerts(sim).find((a) => a.id === 'wages')).toMatchObject({ how: 1 });
    sim.s.policy.wage = B.WAGE.start;
    expect(said(sim, 'wages')).toBe('');
    expect(alerts(sim).find((a) => a.id === 'idle')).toMatchObject({ how: 1, page: 'build', text: expect.stringMatching(/^6 settlers have nothing to do\. (A|An|Another) [a-z ]+ would clear \d+ a day\.$/) });
    for (const p of sim.s.settlers) Object.assign(p, { coin: 0, slate: B.SLATE, supper: null, since: -1 });
    // Two of them have jobs, so it's the prices. The other six need work.
    expect(alerts(sim).find((a) => a.id === 'skint')).toMatchObject({ page: 'people', text: '2 settlers went to bed hungry. They can’t pay for supper at these prices.' });
    expect(alerts(sim).find((a) => a.id === 'idle')).toMatchObject({ how: 2, page: 'build', text: expect.stringMatching(/^6 settlers have no work and no supper, and will be leaving\. .* would clear/) });
  });

  it('only ask for beds when there’s work for whoever sleeps in them', () => {
    const sim = game();
    expect(said(sim, 'beds')).toBe('');
    built(sim, 'farm');
    built(sim, 'quarry');
    shareOut(sim);
    expect(said(sim, 'beds')).toMatch(/Every bed is taken/);
  });

  it('send you to the market for tonight’s supper and to the builders for next month’s', () => {
    const sim = game();
    stock(sim, { bread: 20, fish: 10 });
    expect(alerts(sim).find((a) => a.id === 'food')).toMatchObject({ how: 2, page: 'build', text: 'You make no suppers, and eat 8 a day. A fishery would help.' });
    stock(sim, { bread: 5, fish: 2 });
    expect(alerts(sim).find((a) => a.id === 'food')).toMatchObject({ how: 3, page: 'trade' });
    // Somewhere that eats what it makes needn't have a week of it in the stores.
    sim.s.pace.fish.made = 9;
    expect(said(sim, 'food')).toBe('');
  });
});

describe('the money', () => {
  it('is said to be running out while there’s still some of it', () => {
    const sim = game();
    sim.s.tick = hours(18);
    sim.s.ledger.past.push({ n: 0, book: { wages: -240 }, coin: 500, worth: 1000, people: 8 });
    sim.s.ledger.season = { wages: -120, building: -500 };
    sim.s.coin = 190;
    expect(alerts(sim).find((a) => a.id === 'losing')).toMatchObject({ how: 2, page: 'trade', text: expect.stringMatching(/^9 days of money left, at this rate\. The timber would fetch \d+\.$/) });
    // Without two days' worth of anything to sell, it's a matter for the books.
    stock(sim, { timber: 0, stone: 0, firewood: 0, ale: 0, cloth: 0, tools: 0 });
    expect(alerts(sim).find((a) => a.id === 'losing')).toMatchObject({ how: 2, page: 'accounts', text: '9 days of money left, and you’re losing 20 marks a day.' });
    sim.s.coin = 15;
    expect(said(sim, 'losing')).toMatch(/^No money for tomorrow/);
    // A season's worth is enough to be going on with, and an empty treasury has something worse to say.
    sim.s.coin = 240;
    expect(said(sim, 'losing')).toBe('');
    sim.s.coin = -1;
    expect(said(sim, 'losing')).toBe('');
    expect(said(sim, 'broke')).not.toBe('');
  });
});

describe('the steward’s list', () => {
  it('goes one at a time and pays for each', () => {
    const sim = game();
    expect(GOALS[0]!.done).toEqual({ built: 'fishery' });
    built(sim, 'farm');
    goals(sim);
    expect(sim.s.goal).toBe(0);
    const { coin } = sim.s;
    built(sim, 'fishery');
    goals(sim);
    // The farm was up already, so both come off at once.
    expect(sim.s.goal).toBe(2);
    expect(sim.s.coin).toBe(coin + GOALS[0]!.reward + GOALS[1]!.reward);
    expect(progress(sim, GOALS[2]!.done)).toEqual([1, 2]);
    expect(met(sim, { settlers: 8 })).toBe(true);
    expect(met(sim, { season: 1 })).toBe(false);
  });

  it('finds work for everybody it tells you to house', () => {
    const before = GOALS.slice(0, GOALS.findIndex((g) => g.id === 'village'));
    const asked = before.flatMap((g) => ('built' in g.done ? [g.done.built] : 'made' in g.done ? (['mill', 'bakery'] as const) : []));
    const hands = ['woodcutter' as const, ...asked].reduce((n, what) => n + BUILDINGS[what].hands, 0);
    expect(hands).toBeGreaterThanOrEqual(CHARTERS[1]!.settlers);
  });

  it('notices an instruction and an improvement, once each', () => {
    const sim = game();
    ok(sim, { t: 'order', good: 'timber', order: { keep: 40, sell: true, buy: false } });
    ok(sim, { t: 'order', good: 'timber', order: { keep: 50, sell: true, buy: false } });
    ok(sim, { t: 'order', good: 'stone', order: { keep: 50, sell: false, buy: true } });
    expect(sim.s.count.orders).toBe(1);
    const farm = built(sim, 'farm');
    sim.s.rank = 1;
    ok(sim, { t: 'improve', id: farm.id });
    expect(sim.s.count.improved).toBeUndefined();
    days(sim, 4);
    expect(farm.level).toBe(2);
    expect(sim.s.count.improved).toBe(1);
  });

  it('quotes what a charter costs on this lease', () => {
    const village = GOALS.find((g) => g.id === 'village')!;
    expect(hint(game(1, 'fair'), village)).toContain('200 marks');
    expect(hint(game(1, 'hard'), village)).toContain('300 marks');
    for (const g of GOALS) expect(hint(game(), g)).not.toMatch(/[{}]/);
  });
});

it('nobody can order something that isn’t there', () => {
  const sim = game();
  const nonsense: Parameters<typeof dispatch>[1][] = [
    { t: 'improve', id: 999 }, { t: 'mend', id: 999 }, { t: 'demolish', id: 999 }, { t: 'hands', id: 999, want: 2 }, { t: 'first', id: 999, on: true },
    { t: 'recipe', id: 999, recipe: 1 }, { t: 'assign', who: 999, job: null }, { t: 'assign', who: sim.s.settlers[0]!.id, job: 999 }, { t: 'stay', yard: 999 },
    { t: 'sellVisit', good: 'ale', qty: 1 }, { t: 'buyVisit', good: 'ale', qty: 1 }, { t: 'sign', id: 999 }, { t: 'decline', id: 999 }, { t: 'deliver', id: 999, qty: 1 },
    { t: 'answer', who: 'bear', choice: 0 }, { t: 'liberty', id: 'pasture' }, { t: 'hire', who: 'cook' }, { t: 'dismiss', who: 'cook' }, { t: 'clear', at: 999 }, { t: 'deed', at: 999 }, { t: 'repay', id: 999, amount: 5 }, { t: 'stall', n: 99, guild: 'smiths' },
  ];
  const was = JSON.stringify(sim.s);
  for (const a of nonsense) expect(why(dispatch(sim, a)), a.t).not.toBe('');
  expect(JSON.stringify(sim.s)).toBe(was);
});
