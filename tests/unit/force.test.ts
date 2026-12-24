/** Whatever changes the rules, and there's a lot of it: that all of it does what it says, and that it can say what it does. */
import { describe, expect, it } from 'vitest';
import {
  B, BUILDING_LIST, CLAUSE_LIST, EVENT_LIST, HEIRLOOM_LIST, LEASE_LIST, LIBERTY_LIST, OFFICER_LIST, PATRON_LIST, TRAIT_LIST, type BuildingId, type Effect, type GoodId,
} from '../../src/data';
import {
  arrivals, cartRoom, crewPace, danger, doingOf, dues, duty, evening, feeling, fuelNeed, goingWage, homeSize, inWords, marketDay, notice, plus, portion, priceOf, priceToBuild, rate, rateFrom,
  refresh, roadDays, seats, sentence, shareOut, spread, stallRent, times, upkeepOf, visitors, wearOut, write, type Line, type Sim,
} from '../../src/sim';
import { built, game, stock } from './helpers';

/** Everything in the data that has effects, by what it is and what it's called, and how to have it. */
const SOURCES: [name: string, effects: readonly Effect[], have: (sim: Sim) => void][] = [
  ...EVENT_LIST.map((e): (typeof SOURCES)[0] => [`the news: ${e.id}`, e.effects ?? [], (sim) => void sim.s.events.push({ id: e.id, until: 1e6 })]),
  ...LIBERTY_LIST.map((l): (typeof SOURCES)[0] => [`a liberty: ${l.id}`, l.effects, (sim) => void sim.s.liberties.push(l.id)]),
  ...OFFICER_LIST.map((o): (typeof SOURCES)[0] => [`a seat for the ${o.id}`, o.effects, (sim) => void sim.s.household.push({ id: o.id, since: 0, unpaid: 0 })]),
  ...PATRON_LIST.map((p): (typeof SOURCES)[0] => [`a friend: ${p.id}`, p.boon, (sim) => void (sim.s.favour[p.id] = B.FAVOUR.friend)]),
  ...LEASE_LIST.map((l): (typeof SOURCES)[0] => [`a lease: ${l.id}`, l.effects ?? [], (sim) => void (sim.s.lease = l.id)]),
  ...TRAIT_LIST.map((t): (typeof SOURCES)[0] => [`an island: ${t.id}`, t.effects, (sim) => void (sim.s.trait = t.id)]),
  ...CLAUSE_LIST.map((c): (typeof SOURCES)[0] => [`a clause: ${c.id}`, c.effects ?? [], (sim) => void sim.s.clauses.push(c.id)]),
  ...HEIRLOOM_LIST.map((h): (typeof SOURCES)[0] => [`an heirloom: ${h.id}`, h.effects ?? [], (sim) => void (sim.s.heirloom = h.id)]),
  ...BUILDING_LIST.map((b): (typeof SOURCES)[0] => [
    `a building: ${b.id}`,
    b.effects ?? [],
    (sim) => {
      const at = built(sim, b.id);
      at.level = 1 + (b.stages?.length ?? 0);
      at.first = true;
    },
  ]),
];
const WITH = SOURCES.filter(([, effects]) => effects.length > 0);

/** Somewhere with free beds, work going and something to eat, in the spring. */
function village(): Sim {
  const sim = game(3);
  sim.s.coin = 5000;
  sim.s.rank = 1;
  for (const what of ['cottage', 'cottage', 'cottage', 'cottage', 'market', 'yard', 'quarry'] as const) built(sim, what);
  stock(sim, { bread: 90, fish: 90, firewood: 90, tools: 20 });
  for (const p of sim.s.settlers) Object.assign(p, { food: 50, warmth: 50, mood: 60 });
  shareOut(sim);
  return sim;
}
const at = (sim: Sim, what: BuildingId) => sim.s.buildings.find((b) => b.what === what)!;

/** What each stat comes to, somewhere a player would notice. */
const STATS: Record<string, (sim: Sim, which: string) => number> = {
  work: (sim, what) => {
    const b = at(sim, (what || 'farm') as BuildingId) ?? built(sim, (what || 'farm') as BuildingId);
    b.first = true;
    shareOut(sim);
    return rate(sim, b);
  },
  learning: (sim) => {
    for (const p of sim.s.settlers) p.skill = 0;
    wearOut(sim);
    return Math.max(...sim.s.settlers.map((p) => p.skill));
  },
  trade: (sim) => homeSize(sim),
  cut: (sim) => spread(sim, 'home'),
  stalls: (sim) => stallRent(sim),
  fuel: (sim) => fuelNeed(sim, { home: 1, coat: 5 }),
  supper: (sim) => portion(sim),
  mood: (sim) => {
    // Whatever they expect to be paid, they get.
    sim.s.policy.wage = goingWage(sim);
    return feeling(sim, sim.s.settlers[0]!);
  },
  wages: (sim) => goingWage(sim),
  arrivals: (sim) => arrivals(sim),
  rent: (sim) => {
    for (const p of sim.s.settlers) p.coin = 50;
    sim.s.ledger.today = {};
    evening(sim);
    return sim.s.ledger.today.rent!;
  },
  room: (sim) => sim.plan.room,
  building: (sim) => priceToBuild(sim, 'counting').marks,
  crews: (sim) => crewPace(sim, { ...at(sim, 'market'), id: -1 }),
  upkeep: (sim) => upkeepOf(sim, at(sim, 'market')),
  road: (sim) => roadDays(sim, 'merrowport'),
  loads: (sim) => cartRoom(sim, at(sim, 'yard')),
  duty: (sim) => duty(sim, 'merrowport'),
  robbery: (sim) => danger(sim),
  dues: (sim) => dues(sim),
  rewards: (sim) => write(sim).reward,
  standing: (sim) => write(sim).standing,
  interest: (sim) => rateFrom(sim, 'bardolf'),
  seats: (sim) => seats(sim),
  omens: (sim) => notice(sim),
};

/** These can only be seen to move, over a while. More of them is more, and more of a supply is a lower price. */
const TRENDS: Record<string, (sim: Sim, which: string) => number> = {
  demand: (sim, good) => {
    for (let d = 0; d < 6; d++) marketDay(sim);
    return priceOf(sim, 'home', good as GoodId);
  },
  supply: (sim, good) => {
    for (let d = 0; d < 6; d++) marketDay(sim);
    return -priceOf(sim, 'home', good as GoodId);
  },
  illness: (sim) => {
    let ill = 0;
    for (let i = 0; i < 60; i++) {
      const them = sim.s.settlers.map((p) => ({ ...p }));
      for (let n = 0; n < 12; n++) sim.s.settlers.push(...them.map((p) => ({ ...p, id: sim.s.next++ })));
      evening(sim);
      ill += sim.s.settlers.filter((p) => p.sick > 0).length;
      sim.s.settlers = them;
      stock(sim, { bread: 90, fish: 90, firewood: 90 });
    }
    return ill;
  },
  visits: (sim) => {
    let days = 0;
    for (let i = 0; i < 40; i++) {
      sim.s.visit = { town: 'ashby', until: 0, wares: {}, room: 0 };
      visitors(sim);
      days += sim.s.nextVisit - sim.s.tick;
    }
    return 40 / days;
  },
};

describe.each(WITH)('%s', (_, effects, have) => {
  it.each(effects.map((e): [string, Effect] => [e.stat, e]))('does what it says to %s', (stat, { mul, add }) => {
    const [kind, which = ''] = stat.split('.') as [string, string | undefined];
    const measure = STATS[kind] ?? TRENDS[kind];
    expect(measure, `nobody here knows how to measure ${kind}`).toBeDefined();
    const [without, sim] = [village(), village()];
    have(sim);
    refresh(sim);
    shareOut(sim);
    // Everybody's as happy as they were, whatever they've just been told.
    const [was, is] = [measure!(without, which), measure!(sim, which)];
    if (TRENDS[kind]) expect(Math.sign(is - was)).toBe(Math.sign((mul ?? 1 + add!) - 1));
    else if (kind === 'standing') expect(is - was).toBeGreaterThan(0);
    else if (add !== undefined) {
      const least = kind === 'seats' ? 0 : -Infinity;
      expect(is).toBeCloseTo(Math.max(least, was + add), 6);
    } else expect(is / was).toBeCloseTo(mul!, kind === 'rewards' ? 1 : 2);
  });
});

describe('effects', () => {
  it('can all be put in words, with a figure where there is one', () => {
    for (const [name, effects] of WITH) {
      const said = sentence(effects);
      expect(said, name).toMatch(/^[A-Z0-9+−].*\.$/);
      expect(said, name).not.toMatch(/undefined|NaN|Infinity|\b0%|\b1 times/);
      expect(inWords(effects).length, name).toBeGreaterThan(0);
    }
    expect(sentence([])).toBe('');
  });

  it('multiply together, and each has its own line', () => {
    const sim = village();
    sim.s.liberties.push('murage');
    sim.s.household.push({ id: 'mason', since: 0, unpaid: 0 });
    const lines: Line[] = [];
    expect(times(sim, 'building', lines)).toBeCloseTo(0.75 * 0.85, 9);
    expect(lines).toEqual([{ text: 'Murage', mul: 0.75 }, { text: 'Wat Stonor', mul: 0.85 }]);
  });

  it('count once from two of the same building, and not at all from one with nobody in it', () => {
    const sim = village();
    const [one, two] = [built(sim, 'tavern'), built(sim, 'tavern')];
    one.first = two.first = true;
    shareOut(sim);
    expect(plus(sim, 'omens')).toBe(3);
    one.want = two.want = 0;
    shareOut(sim);
    expect(plus(sim, 'omens')).toBe(0);
  });

  it('of talk are as much as there is of it', () => {
    const sim = village();
    sim.s.events.push({ id: 'talk', until: 1e6, by: -6 });
    expect(plus(sim, 'mood')).toBe(-6);
    expect(sentence(doingOf(sim.s.events[0]!))).toBe('−6 mood.');
  });
});
