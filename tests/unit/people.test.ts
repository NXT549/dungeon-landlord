import { describe, expect, it } from 'vitest';
import { B, BUILDINGS, CHARTERS } from '../../src/data';
import {
  arrivals, beds, comfort, evening, feeling, freeBeds, goingWage, homeless, house, join, living, mood, pay, portion, priceOf, served, shareOut, shopPrice, step, type Line, type Settler, type Sim,
} from '../../src/sim';
import { built, days, game, ok, stock, until } from './helpers';

const WINTER = 3 * B.DAYS * B.HOURS;

/** One settler, with a job, a home and nobody else about. */
function alone(sim = game()): { sim: Sim; p: Settler } {
  sim.s.settlers.length = 1;
  const p = sim.s.settlers[0]!;
  shareOut(sim);
  expect(p.job).not.toBeNull();
  expect(p.home).not.toBeNull();
  return { sim, p };
}

describe('an evening', () => {
  it('pays a wage, takes the rent, and gets most of it back over the counter', () => {
    const { sim, p } = alone();
    stock(sim, { ale: 0 });
    p.coat = 30;
    const [coin, purse] = [sim.s.coin, p.coin];
    const food = shopPrice(sim, 'bread');
    const fuel = shopPrice(sim, 'firewood') * B.FUEL[0];
    evening(sim);
    expect(p.coin).toBeCloseTo(purse + B.WAGE.start - B.RENT.start - food - fuel, 6);
    // What they didn't spend is exactly what you're out.
    expect(sim.s.coin - coin).toBeCloseTo(purse - p.coin, 6);
    expect(sim.s.stock.bread).toBe(B.STOCK.bread - 1);
    expect(p.supper).toBe('bread');
    expect(p.paid).toBe(true);
  });

  it('goes further with a good cook, and costs them the same', () => {
    const plain = alone();
    const { sim, p } = alone();
    sim.s.household.push({ id: 'cook', since: 0, unpaid: 0 });
    for (const x of [plain, { sim, p }]) {
      stock(x.sim, { bread: 100, fish: 0, ale: 0, firewood: 0 });
      x.sim.s.markets.home.firewood.s = 0;
      x.p.coat = 30;
      evening(x.sim);
    }
    expect(portion(sim)).toBeLessThan(1);
    expect(sim.s.stock.bread).toBeCloseTo(100 - portion(sim), 9);
    expect(plain.sim.s.stock.bread).toBe(99);
    expect(p.coin).toBeCloseTo(plain.p.coin, 6);
    expect(p.supper).toBe('bread');
  });

  it('is on the house if you say so, and people like you for it', () => {
    const { sim, p } = alone();
    const full = feeling(sim, p);
    ok(sim, { t: 'policy', set: { provisions: 'free' } });
    expect(feeling(sim, p)).toBe(full + B.MOOD.provisions.free);
    const purse = p.coin;
    evening(sim);
    expect(p.coin).toBeCloseTo(purse + B.WAGE.start - B.RENT.start, 6);
    expect(sim.s.stock.bread).toBe(B.STOCK.bread - 1);
  });

  it('runs up a slate when a purse is empty, and wages pay it down', () => {
    const { sim, p } = alone();
    sim.s.policy.wage = 0;
    p.coin = 0;
    const price = shopPrice(sim, 'bread') + shopPrice(sim, 'firewood') * B.FUEL[0];
    const { coin } = sim.s;
    evening(sim);
    expect(p.slate).toBeCloseTo(price, 6);
    // Credit isn't income.
    expect(sim.s.coin).toBe(coin);
    sim.s.policy.wage = 5;
    evening(sim);
    expect(sim.s.ledger.today.shop).toBeGreaterThan(0);
    p.slate = B.SLATE;
    p.coin = 0;
    sim.s.policy.wage = 0;
    p.food = 50;
    evening(sim);
    // No more credit, no money, no supper.
    expect(p.supper).toBeNull();
    expect(p.food).toBe(50 - B.HUNGER);
    expect(p.slate).toBeLessThanOrEqual(B.SLATE);
  });

  it('means gruel when there’s only grain, and going to the merchants when there’s nothing', () => {
    const { sim, p } = alone();
    stock(sim, { bread: 0, fish: 0, grain: 10 });
    // With money, they'd rather have bread from the merchants than your grain.
    evening(sim);
    expect(p.supper).not.toBe('grain');
    p.coin = 0;
    sim.s.policy.wage = 0;
    evening(sim);
    expect(p.supper).toBe('grain');
    expect(sim.s.stock.grain).toBe(10 - B.GRUEL);
    const said: Line[] = [];
    feeling(sim, p, said);
    expect(said.some((l) => l.text.includes('Gruel'))).toBe(true);
  });

  it('is colder without firewood, and much colder in winter', () => {
    const chill = (at: number): number => {
      const { sim, p } = alone();
      sim.s.tick = at;
      stock(sim, { firewood: 0 });
      sim.s.markets.home.firewood.s = 0;
      p.warmth = 100;
      evening(sim);
      return p.warmth;
    };
    expect(chill(0)).toBe(100 - B.CHILL[0]);
    expect(chill(WINTER)).toBe(100 - B.CHILL[3]);
    const { sim, p } = alone();
    p.warmth = 50;
    evening(sim);
    expect(p.warmth).toBe(50 + B.WARMED);
  });

  it('wears out coats, and somebody buys a new one', () => {
    const { sim, p } = alone();
    p.coat = 0.5;
    p.coin = 40;
    evening(sim);
    expect(p.coat).toBe(B.COAT);
    expect(sim.s.stock.cloth).toBe(B.STOCK.cloth - 1);
  });

  it('includes a drink if there’s a tavern in reach with somebody behind the bar', () => {
    const sim = game();
    const { ale } = sim.s.stock;
    const home = sim.s.buildings.find((b) => b.what === 'cottage')!;
    const tavern = built(sim, 'tavern');
    expect(served(sim, home.at, 'tavern')).toBe(false);
    shareOut(sim);
    expect(served(sim, tavern.at, 'tavern')).toBe(true);
    evening(sim);
    const drinkers = sim.s.settlers.filter((p) => p.ale).length;
    expect(sim.s.stock.ale).toBeCloseTo(ale - drinkers * B.ALE);
  });
});

describe('mood', () => {
  it('is the sum of the lines in its own tooltip', () => {
    const sim = game(4);
    days(sim, 5);
    for (const p of sim.s.settlers) {
      const lines: Line[] = [];
      const n = feeling(sim, p, lines);
      expect(Math.max(0, Math.min(100, lines.reduce((m, l) => m + (l.add ?? 0), 0)))).toBeCloseTo(n);
    }
  });

  it('moves a quarter of the way each day', () => {
    const { sim, p } = alone();
    p.mood = 0;
    until(sim, B.EVENING);
    const goal = p.mood / B.MOOD_STEP;
    expect(goal).toBeGreaterThan(40);
    expect(goal).toBeLessThan(90);
  });

  it('answers to wages and rent', () => {
    const { sim, p } = alone();
    const at = (set: object): number => {
      ok(sim, { t: 'policy', set });
      return feeling(sim, p);
    };
    expect(at({ wage: 8 })).toBeGreaterThan(at({ wage: 5 }));
    expect(at({ wage: 2 })).toBeLessThan(at({ wage: 5 }));
    expect(at({ rent: 2 })).toBeLessThan(at({ rent: 0 }));
  });

  it('is about what you pay against what people expect, up to a point', () => {
    const { sim, p } = alone();
    const paid = (wage: number): number => {
      const lines: Line[] = [];
      sim.s.policy.wage = wage;
      feeling(sim, p, lines);
      return lines.find((l) => l.text.startsWith('Wages'))?.add ?? 0;
    };
    const usual = goingWage(sim);
    expect(paid(usual)).toBe(0);
    expect(paid(usual + 1)).toBe(B.MOOD.wage);
    expect(paid(usual - 1)).toBe(-B.MOOD.wage);
    expect([paid(B.WAGE.max), paid(B.WAGE.min)]).toEqual([B.MOOD.wageMax, -B.MOOD.wageMax]);
  });
});

describe('what people expect to be paid', () => {
  it('goes up with the charter, with what the place is worth, and with a hard lease', () => {
    const [sim, hard, soft] = [game(), game(1, 'hard'), game(1, 'peppercorn')];
    expect(goingWage(sim)).toBe(B.WAGE.start);
    expect([goingWage(hard), goingWage(soft)]).toEqual([B.WAGE.start + 0.5, B.WAGE.start - 0.5]);
    const byRank = CHARTERS.map((_, rank) => {
      sim.s.rank = rank;
      return goingWage(sim);
    });
    expect(byRank).toEqual(CHARTERS.map((c) => c.wage));
    expect([...byRank].sort((a, b) => a - b)).toEqual(byRank);
    // It's last season's figure they've heard about, so it doesn't change from one hour to the next.
    sim.s.coin = 1e5;
    expect(goingWage(sim)).toBe(byRank.at(-1));
    sim.s.ledger.past.push({ n: 0, book: {}, coin: 0, worth: 2.5 * B.WAGE_WORTH, people: 60 });
    const lines: Line[] = [];
    expect(goingWage(sim, lines)).toBe(byRank.at(-1)! + 1);
    expect(lines.reduce((n, l) => n + (l.base ?? 0) + (l.add ?? 0), 0)).toBe(goingWage(sim));
    sim.s.ledger.past.at(-1)!.worth = 1e6;
    expect(goingWage(sim)).toBe(B.WAGE.max);
    sim.s.ledger.past.at(-1)!.worth = -5000;
    expect(goingWage(sim)).toBe(byRank.at(-1));
  });

  it('is what somebody else will pay them, if you won’t', () => {
    // Two hundred people, half of them masters, all of them happy. How many go in ten evenings?
    const leavers = (under: number): { good: number; other: number } => {
      const sim = game(5);
      const p = sim.s.settlers.find((q) => q.job !== null)!;
      const trade = sim.plan.byId.get(p.job!)!.what;
      sim.s.settlers = Array.from({ length: 200 }, (_, i) => ({ ...p, id: 5000 + i, name: `N${i}`, trade, skill: i % 2, food: 100, warmth: 100, mood: 90, coin: 50 }));
      sim.s.coin = 1e6;
      sim.s.policy.wage = goingWage(sim) - under;
      const left = { good: 0, other: 0 };
      for (let i = 0; i < 10; i++) {
        stock(sim, { bread: 400, fish: 400, firewood: 400 });
        sim.out = [];
        evening(sim);
        for (const e of sim.out) if (e.t === 'left' && e.why === 'a better offer') left[Number(e.name.slice(1)) % 2 ? 'good' : 'other']++;
        for (const q of sim.s.settlers) Object.assign(q, { food: 100, warmth: 100, mood: 90, sick: 0, job: p.job, skill: Number(q.name.slice(1)) % 2 });
      }
      return left;
    };
    expect(leavers(0)).toEqual({ good: 0, other: 0 });
    expect(leavers(-1)).toEqual({ good: 0, other: 0 });
    const two = leavers(2);
    expect(two.good).toBeGreaterThan(two.other * 1.3);
    const most = 200 * 10 * B.POACHED * 2 * 1.5;
    expect(two.good + two.other).toBeGreaterThan(most * 0.5);
    expect(two.good + two.other).toBeLessThan(most * 1.3);
  });
});

describe('homes', () => {
  it('are better by a well and worse by a quarry', () => {
    const sim = game();
    const home = sim.s.buildings.find((b) => b.what === 'cottage')!;
    const plain = comfort(sim, 'cottage', home.at);
    expect(plain).toBe(BUILDINGS.cottage.comfort);
    const lines: Line[] = [];
    built(sim, 'well').at = home.at + 1;
    expect(comfort(sim, 'cottage', home.at, lines)).toBe(plain + B.WELL);
    expect(lines).toHaveLength(2);
  });

  it('fill up, best first, and nobody sleeps in a ruin', () => {
    const sim = game();
    expect(beds(sim)).toBe(8);
    expect(homeless(sim)).toHaveLength(0);
    const home = sim.s.buildings.find((b) => b.what === 'cottage')!;
    expect(living(sim, home.id)).toHaveLength(4);
    home.hurt = true;
    house(sim);
    expect(homeless(sim)).toHaveLength(4);
    expect(freeBeds(sim)).toBe(0);
    home.hurt = false;
    house(sim);
    expect(homeless(sim)).toHaveLength(0);
  });
});

describe('coming and going', () => {
  it('nobody comes without a bed to come to', () => {
    const sim = game();
    const lines: Line[] = [];
    expect(arrivals(sim, lines)).toBe(0);
    expect(lines.at(-1)?.text).toBe('No free beds');
    built(sim, 'cottage');
    built(sim, 'farm');
    built(sim, 'quarry');
    shareOut(sim);
    expect(arrivals(sim)).toBeGreaterThan(0.1);
    stock(sim, { bread: 100, fish: 100, firewood: 100 });
    days(sim, 11);
    expect(sim.s.settlers.length).toBeGreaterThan(8);
    expect(sim.s.settlers.length).toBeLessThanOrEqual(beds(sim));
  });

  it('happier colonies grow faster, and so do ones with work going', () => {
    const sim = game();
    built(sim, 'cottage');
    built(sim, 'farm');
    built(sim, 'quarry');
    shareOut(sim);
    const was = arrivals(sim);
    for (const p of sim.s.settlers) p.mood = 90;
    expect(arrivals(sim)).toBeGreaterThan(was);
    for (const p of sim.s.settlers) p.mood = 10;
    expect(arrivals(sim)).toBe(0);
    for (const p of sim.s.settlers) p.mood = 60;
    built(sim, 'fishery');
    built(sim, 'mill');
    expect(arrivals(sim)).toBeGreaterThan(was);
  });

  it('nobody comes to stand about with the ones who are standing about already', () => {
    const sim = game();
    built(sim, 'cottage');
    const lines: Line[] = [];
    expect(arrivals(sim, lines)).toBe(0);
    expect(lines).toContainEqual({ text: '6 with nothing to do', add: -6 * B.PULL.idle * B.PULL.rate });
    // Somebody helping on a building site isn't, for now, and nor is anybody ill in bed.
    sim.s.settlers.filter((p) => p.job === null).forEach((p, n) => Object.assign(p, n < 3 ? { site: 1 } : { sick: 2 }));
    expect(arrivals(sim)).toBeGreaterThan(0.1);
  });

  it('people with no work leave when their credit runs out, and don’t starve beside a full store', () => {
    const sim = game();
    ok(sim, { t: 'policy', set: { rent: 0 } });
    // The clock doesn't move in here, so say they came yesterday.
    for (const p of sim.s.settlers) p.since = -1;
    const supper = (): void => {
      stock(sim, { bread: 100, fish: 100, firewood: 100 });
      evening(sim);
    };
    // Twelve marks and twenty of credit go further than a week, but not much.
    for (let d = 0; d < 8; d++) supper();
    expect(sim.s.settlers).toHaveLength(8);
    while (sim.s.settlers.length === 8) supper();
    // One of them goes first, and says why.
    expect(sim.s.settlers).toHaveLength(7);
    expect(sim.out.at(-1)).toMatchObject({ t: 'left', why: 'no work and no supper' });
    for (let d = 0; d < 8; d++) supper();
    expect(sim.s.settlers.every((p) => p.job !== null)).toBe(true);
    expect(sim.s.count.died).toBeUndefined();
  });

  it('miserable people leave after six days, not all at once', () => {
    const sim = game();
    const stuck = (): void => {
      for (const p of sim.s.settlers) Object.assign(p, { mood: 0, food: 90, warmth: 90 });
    };
    for (let d = 1; d < B.LEAVE_DAYS; d++) {
      stuck();
      evening(sim);
      expect(sim.s.settlers).toHaveLength(8);
    }
    stuck();
    evening(sim);
    expect(sim.s.settlers).toHaveLength(7);
    expect(sim.out.at(-1)).toMatchObject({ t: 'left' });
  });

  it('starving people leave, or die of it, and everyone minds', () => {
    let left = 0;
    let died = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const sim = game(seed);
      for (const g of ['bread', 'fish', 'grain'] as const) {
        sim.s.stock[g] = 0;
        sim.s.markets.home[g].s = 0;
      }
      for (let d = 0; d < 10 && sim.s.settlers.length; d++) {
        for (const g of ['bread', 'fish', 'grain'] as const) sim.s.markets.home[g].s = 0;
        evening(sim);
      }
      expect(sim.s.settlers).toHaveLength(0);
      left += sim.s.count.left ?? 0;
      died += sim.s.count.died ?? 0;
      if (sim.s.count.died) expect(sim.s.events.some((h) => h.id === 'mourning')).toBe(true);
    }
    expect(left).toBeGreaterThan(died);
    expect(died).toBeGreaterThan(0);
  });

  it('behind closed gates there’s nowhere to go, and it’s the cold that does it if there’s supper', () => {
    for (const [without, why] of [[['firewood'], 'cold'], [['bread', 'fish', 'grain'], 'hunger']] as const) {
      const sim = game();
      sim.s.tick = WINTER;
      sim.s.goalSince = Math.floor(WINTER / B.HOURS);
      sim.s.events.push({ id: 'quarantine', until: 1e6 });
      for (const p of sim.s.settlers) p.food = 100;
      let nights = 0;
      while (sim.s.settlers.length > 0 && ++nights < 40) {
        stock(sim, { bread: 100, fish: 100, grain: 100, firewood: 100 });
        for (const g of without) sim.s.stock[g] = sim.s.markets.home[g].s = 0;
        evening(sim);
      }
      expect(sim.s.count.left, why).toBeUndefined();
      expect(sim.out.flatMap((e) => (e.t === 'died' ? [e.why] : [])), why).toEqual(Array(8).fill(why));
      expect(nights).toBeGreaterThanOrEqual(B.DEATH_DAYS);
    }
  });

  it('an island with nobody on it is over', () => {
    const sim = game();
    sim.s.settlers.length = 0;
    step(sim);
    expect(sim.s.over).toBe('empty');
  });

  it('newcomers bring twelve marks, a name of their own and no opinions yet', () => {
    const sim = game();
    built(sim, 'cottage');
    join(sim, 4, 3);
    const fresh = sim.s.settlers.slice(8);
    expect(fresh).toHaveLength(4);
    for (const p of fresh) expect(p).toMatchObject({ coin: B.PURSE, since: 3, slate: 0, trade: null });
    expect(new Set(sim.s.settlers.map((p) => p.name)).size).toBe(12);
    expect(mood(sim)).toBeGreaterThan(50);
  });
});

describe('illness', () => {
  it('passes, and nobody works through it or is paid for it', () => {
    const { sim, p } = alone();
    p.sick = B.SICK_DAYS;
    const purse = p.coin;
    evening(sim);
    expect(p.coin).toBeLessThan(purse);
    expect(sim.s.ledger.today.wages).toBeUndefined();
    for (let i = 1; i < B.SICK_DAYS; i++) evening(sim);
    expect(p.sick).toBe(0);
  });

  it('spreads in a plague, half as fast behind closed gates', () => {
    const cases = (gates: boolean): number => {
      let n = 0;
      for (let seed = 1; seed <= 12; seed++) {
        const sim = game(seed);
        while (sim.s.settlers.length < 40) sim.s.settlers.push({ ...sim.s.settlers[0]!, id: sim.s.next++ });
        sim.s.events.push({ id: 'plague', until: 1e6 });
        if (gates) sim.s.events.push({ id: 'quarantine', until: 1e6 });
        sim.s.settlers.slice(0, 8).forEach((p) => (p.sick = 4));
        pay(sim, 'rewards', 1e5);
        stock(sim, { bread: 100, fish: 100, firewood: 100 });
        for (let d = 0; d < 6; d++) {
          stock(sim, { bread: 100 });
          evening(sim);
        }
        n += sim.s.settlers.filter((p) => p.sick > 0).length;
      }
      return n;
    };
    expect(cases(false)).toBeGreaterThan(cases(true) * 1.4);
  });
});

it('the store charges the market price, so a shortage costs everybody', () => {
  const sim = game();
  expect(shopPrice(sim, 'bread')).toBe(priceOf(sim, 'home', 'bread'));
  sim.s.markets.home.bread.s = 1;
  expect(shopPrice(sim, 'bread')).toBeGreaterThan(5);
});
