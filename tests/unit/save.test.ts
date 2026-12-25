import { readFileSync } from 'node:fs';
import LZString from 'lz-string';
import { describe, expect, it } from 'vitest';
import { B, GOALS, PATRONS } from '../../src/data';
import { SAVE_VERSION, advertise, call, court, dispatch, drafts, seat, step, wake, type Resolve } from '../../src/sim';
import { CODE_PREFIX, GAME_ID, exportCode, importCode, migrate, pack, recover, unpack } from '../../src/sim/save';
import { play } from '../../tools/sim/bot';
import { seedStreams } from '../../src/sim/rng';
import { broken, built, days, game, ok, stock } from './helpers';
import { run } from './run';

/** A game with a bit of everything in it: caravans out, money owed, somebody at the gate. */
function busy(): ReturnType<typeof game> {
  const sim = game(4);
  sim.s.rank = 1;
  sim.s.coin = 3000;
  const yard = built(sim, 'yard');
  built(sim, 'market');
  built(sim, 'mill');
  yard.first = true;
  days(sim, 20);
  stock(sim, { wool: 40, timber: 60 });
  ok(sim, { t: 'borrow', lender: 'bardolf', amount: 200 });
  ok(sim, { t: 'send', yard: yard.id, plan: { town: 'wether', load: { wool: 20 }, buy: { grain: 10 }, purse: 20, guards: false, repeat: true } });
  sim.s.events.push({ id: 'embargo', until: sim.s.tick + 100, town: 'ashby' });
  sim.s.callers = [];
  call(sim, 'tax');
  call(sim, 'miller');
  call(sim, 'newyear');
  sim.s.later = [{ who: 'mother', at: sim.s.tick + 900 }];
  sim.s.coming = { id: 'frost', at: sim.s.tick + 60, told: true };
  [sim.s.resolve] = drafts(sim) as [Resolve];
  advertise(sim);
  seat(sim, 'cook');
  ok(sim, { t: 'liberty', id: 'estovers' });
  court(sim, 'abbess', 5);
  return sim;
}
const text = (): string => pack(busy().s, 1234);
type Json = Record<string, unknown>;
/** Puts one thing in a save that shouldn't be there: `buildings.1.what`, say. Undefined takes it out. */
function spoil(path: string, value: unknown): string {
  const raw = JSON.parse(text()) as { state: Json };
  const keys = path.split('.');
  const last = keys.pop()!;
  keys.reduce((x, k) => x[k] as Json, raw.state)[last] = value;
  return JSON.stringify(raw);
}

describe('a save', () => {
  it('comes back exactly as it went, and plays on exactly the same', () => {
    const sim = busy();
    const { state, savedAt, from } = unpack(pack(sim.s, 99));
    expect(state).toEqual(sim.s);
    expect(savedAt).toBe(99);
    expect(from).toBe(SAVE_VERSION);
    const copy = wake(state);
    for (let d = 0; d < 30; d++) {
      for (const x of [sim, copy]) {
        step(x, 24);
        play(x);
      }
    }
    expect(copy.s).toEqual(sim.s);
    expect(copy.plan.walk).toEqual(sim.plan.walk);
    expect(broken(copy)).toBeNull();
  });

  it('is only ever plain data', () => {
    const { s } = busy();
    expect(JSON.parse(JSON.stringify(s))).toEqual(s);
  });

  it('goes into a code and out again', () => {
    const { s } = busy();
    const code = exportCode(s, 5);
    expect(code.startsWith(CODE_PREFIX)).toBe(true);
    expect(code.length).toBeLessThan(pack(s, 5).length / 1.5);
    // However the message it was pasted into wrapped it.
    expect(importCode(` ${code.replace(/(.{60})/g, '$1\n')} `).state).toEqual(s);
  });
});

describe('a save that isn’t right', () => {
  it.each([
    ['', /damaged/],
    ['{"game":"freehold"', /damaged/],
    ['null', /isn’t a save/],
    ['[]', /isn’t a save/],
    ['{"game":"dungeon-landlord","v":4,"state":{}}', /different game/],
    [`{"game":"${GAME_ID}","v":1}`, /damaged/],
    [`{"game":"${GAME_ID}","v":0,"state":{}}`, /too old/],
    [`{"game":"${GAME_ID}","v":1.5,"state":{}}`, /too old/],
    [`{"game":"${GAME_ID}","v":${SAVE_VERSION + 1},"state":{}}`, /newer version/],
  ])('says so: %s', (raw, says) => {
    expect(() => unpack(raw)).toThrow(says);
  });

  it.each([
    ['a missing number', 'coin', null],
    ['words for numbers', 'tick', 'noon'],
    ['less than nothing in the store', 'stock.bread', -4],
    ['half the land', 'land', Array(60).fill({ t: 'meadow', own: false })],
    ['a building nobody has heard of', 'buildings.1.what', 'casino'],
    ['a building off the edge of the world', 'buildings.1.at', 4000],
    ['two buildings on one hex', 'buildings.2.at', busy().s.buildings[1]!.at],
    ['no Hall', 'buildings.0.what', 'well'],
    ['a settler made of nothing', 'settlers.0', {}],
    ['a wage in roubles', 'policy.wage', '5r'],
    ['a market with less than no bread', 'markets.ashby.bread.s', -3],
    ['a caravan to nowhere', 'caravans.0.town', 'atlantis'],
    ['a loan from nobody', 'loans.0.lender', 'nobody'],
    ['a charter too high', 'rank', 9],
    ['somebody at the door that nobody has heard of', 'callers.0.id', 'milkman'],
    ['a seat for nobody', 'household.0.id', 'jester'],
    ['a right that nobody has', 'liberties.0', 'parking'],
    ['more favour than there is', 'favour.abbess', 900],
    ['a resolution to do nothing in particular', 'resolve.id', 'jogging'],
  ])('is turned away: %s', (_, path, value) => {
    expect(() => unpack(spoil(path, value))).toThrow(new RegExp(`damaged.*${path.split('.')[0]}`));
  });

  it('is turned away when nobody could say which of two things is meant', () => {
    const raw = JSON.parse(text()) as { state: { buildings: { id: number }[] } };
    raw.state.buildings[2]!.id = raw.state.buildings[1]!.id;
    expect(() => unpack(JSON.stringify(raw))).toThrow(/numbering/);
  });

  // Every one of these used to open, and most of them stopped the game before the day was out.
  it.each<[string, string, unknown]>([
    ['a job at a building that isn’t there', 'settlers.0.job', 98_765],
    ['a job at a cottage', 'settlers.0.job', busy().s.buildings[1]!.id],
    ['a home that isn’t there', 'settlers.0.home', 98_765],
    ['a home in the woodcutter’s', 'settlers.0.home', busy().s.buildings[2]!.id],
    ['a site that isn’t there', 'settlers.0.site', 98_765],
    ['a recipe nobody wrote', 'buildings.2.recipe', 9],
    ['half a batch of nothing', 'buildings.2', { ...busy().s.buildings[2]!, batch: 1, using: 9 }],
    ['a site with no work left on it', 'buildings.2', { ...busy().s.buildings[2]!, level: 0, todo: 0 }],
    ['a numbering that starts again', 'next', 1],
    ['a king’s ransom for wages', 'policy.wage', 1e9],
    ['a bigger order than there are numbers for', 'orders.bread', { keep: 1e300, sell: true, buy: true }],
    ['more goals than there are', 'goal', 400],
    ['the same person at the door twice', 'callers', [{ id: 'tax', until: 900 }, { id: 'tax', until: 950 }]],
    ['somebody at the door who should have gone home', 'callers', [{ id: 'bear', until: 1 }]],
    ['one of your people at the door, and nobody knows which', 'callers', [{ id: 'miller', until: 900 }]],
    ['two rights from the same charter', 'liberties', ['pasture', 'estovers', 'pasture']],
    ['two of the same cook', 'household', [{ id: 'cook', since: 1, unpaid: 0 }, { id: 'cook', since: 2, unpaid: 0 }]],
    ['more people at the Hall than chairs', 'household', [{ id: 'cook', since: 1, unpaid: 0 }, { id: 'reeve', since: 2, unpaid: 0 }, { id: 'clerk', since: 2, unpaid: 0 }]],
    ['a cook who wants the job they have', 'candidates', ['cook', 'cook', 'reeve']],
    ['two chairs that nobody’s allowed to sit on', 'shown', [{ of: 'woodcutter', by: 'A', day: 1 }, { of: 'woodcutter', by: 'B', day: 2 }]],
    ['something on show from a trade that makes nothing', 'shown', [{ of: 'tavern', by: 'A', day: 1 }]],
    ['somebody told to stay in a job they haven’t got', 'settlers.0', { ...busy().s.settlers[0]!, job: null, told: true }],
    ['the same frost twice', 'events', [{ id: 'frost', until: 900 }, { id: 'frost', until: 950 }]],
  ])('is put right, and plays on: %s', (_, path, value) => {
    const { state } = unpack(spoil(path, value));
    const sim = wake(state);
    days(sim, 5);
    for (let d = 0; d < 5; d++) play(sim);
    expect(broken(sim)).toBeNull();
    expect(sim.s.buildings.every((b) => b.level > 0 || b.todo > 0)).toBe(true);
    // And it's a save that opens again.
    expect(unpack(pack(sim.s, 0)).state).toEqual(sim.s);
  });

  it('is left alone if there’s nothing wrong with it', () => {
    const { s } = busy();
    expect(JSON.stringify(unpack(pack(s, 0)).state)).toBe(JSON.stringify(s));
  });

  it('fills in anything a new version added', () => {
    expect(unpack(spoil('gifts', undefined)).state.gifts).toBe(0);
    expect(unpack(spoil('policy.toll', undefined)).state.policy.toll).toBeGreaterThan(0);
  });

  it('falls back to the last good copy, and says what was wrong', () => {
    const good = text();
    const cut = good.slice(0, 900);
    expect(recover([good, cut])).toMatchObject({ from: 0, faults: [] });
    const got = recover([cut, null, good]);
    expect(got.from).toBe(2);
    expect(got.loaded?.state).toEqual(unpack(good).state);
    expect(got.faults).toHaveLength(1);
    expect(recover([cut, '{}'])).toMatchObject({ loaded: null, from: -1 });
    expect(recover([null, null])).toEqual({ loaded: null, from: -1, faults: [] });
  });

  it('is recognised as a code from the wrong game, or half a code', () => {
    expect(() => importCode('DL4:abcdef')).toThrow(/Dungeon Landlord/);
    expect(() => importCode('hello')).toThrow(/isn’t a Freehold code/);
    expect(() => importCode(`${CODE_PREFIX}@@@@`)).toThrow();
    const code = exportCode(game().s, 1);
    expect(() => importCode(code.slice(0, code.length / 2))).toThrow();
    expect(() => importCode(CODE_PREFIX + LZString.compressToBase64('{"game":"other"}'))).toThrow(/different game/);
  });
});

describe('an older save', () => {
  it('is brought up one version at a time', () => {
    const raw = { ...(JSON.parse(text()) as { state: Json }), v: 1 };
    // As if the treasury used to be called something else, two versions ago.
    raw.state.purse = raw.state.coin;
    delete raw.state.coin;
    const seen: number[] = [];
    const { state, from } = migrate(raw, {
      1: (s) => {
        seen.push(1);
        s.coins = s.purse;
        delete s.purse;
      },
      2: (s) => {
        seen.push(2);
        s.coin = s.coins;
        delete s.coins;
      },
    }, 3);
    expect(seen).toEqual([1, 2]);
    expect(from).toBe(1);
    expect(state.v).toBe(3);
    expect(state.coin).toBeGreaterThan(0);
  });

  it('is turned away if nobody wrote the step', () => {
    expect(() => migrate(JSON.parse(text()), {}, SAVE_VERSION + 1)).toThrow(new RegExp(`no way to bring a version ${SAVE_VERSION} save`));
  });

  // Saved by the first version that anybody could play, a year and a bit in: a village of 23, the war tax at the door, and refugees on the way.
  const first = readFileSync(new URL('./saves/v1.txt', import.meta.url), 'utf8');

  it('opens, from the first version there was', () => {
    const { state: s, from } = importCode(first);
    expect(from).toBe(1);
    expect(s).toMatchObject({ v: SAVE_VERSION, name: 'Old Mould', rank: 1, liberties: [], household: [], clauses: [], heirloom: null, trait: null, resolve: null });
    expect(s.settlers).toHaveLength(23);
    expect(s.settlers.some((p) => p.told)).toBe(false);
    // Nobody had been keeping an eye on the workplaces, so they're taken to have been working.
    expect(s.buildings.every((b) => b.use === 1 && b.waits === null && !b.idle)).toBe(true);
    expect(s.shown).toEqual([]);
    // It was the 19th thing on the list, and it's the same thing now.
    expect(GOALS[s.goal]!.id).toBe('town');
    // The question's at the door, with as long to go, and whoever was coming still is.
    expect(s.callers).toEqual([{ id: 'tax', until: s.tick + 72 }]);
    expect(s.coming).toBeNull();
    expect(s.later.map((l) => l.who)).toEqual(['landlord', 'refugees']);
    expect(Object.values(s.favour)).toEqual(Object.keys(PATRONS).map(() => B.FAVOUR.start));
    // Its dice are its own.
    expect(s.rng.callers).toBe(seedStreams(s.seed).callers);
    expect('question' in s).toBe(false);
  });

  it('opens one that had no question at the door, somebody else on the way, and a tariff in its books', () => {
    const raw = JSON.parse(LZString.decompressFromBase64(first.trim().slice(CODE_PREFIX.length))!) as { state: Record<string, unknown> & { tick: number; policy: Record<string, number>; ledger: { season: Record<string, number>; past: { book: Record<string, number> }[] } } };
    const { state: old } = raw;
    delete old.question;
    old.coming = { id: 'bandits', at: old.tick + 50 };
    old.policy.tariff = 0.1;
    old.ledger.season = { market: 40, tariff: 12 };
    old.ledger.past[0]!.book = { toll: 3, tariff: 4.5, wages: -20 };
    const { state: s } = migrate(raw);
    expect(s.callers).toEqual([]);
    expect(s.coming).toEqual({ id: 'bandits', at: s.tick + 50, told: false });
    expect(s.later.map((l) => l.who)).toEqual(['landlord']);
    // They all pay the one toll now, and the books still come to the same.
    expect('tariff' in s.policy).toBe(false);
    expect(s.ledger.season).toEqual({ market: 40, toll: 12 });
    expect(s.ledger.past[0]!.book).toEqual({ toll: 7.5, wages: -20 });
    const sim = wake(s);
    days(sim, 3);
    expect(broken(sim)).toBeNull();
  });

  it('knows everybody and everything that could have been in one', () => {
    const raw = JSON.parse(LZString.decompressFromBase64(first.trim().slice(CODE_PREFIX.length))!) as { state: Record<string, unknown> & { tick: number } };
    const { tick } = raw.state;
    for (const id of ['tax', 'plague', 'refugees']) {
      raw.state.question = { id, until: tick + 30 };
      expect(migrate(structuredClone(raw)).state.callers, id).toEqual([{ id, until: tick + 30 }]);
    }
    for (const id of ['harvest', 'frost', 'drought', 'tax', 'plague', 'quarantine', 'embargo', 'bandits', 'murrain', 'fire', 'wedding', 'fair', 'mourning']) {
      raw.state.coming = { id, at: tick + 30, ...(id === 'embargo' ? { town: 'ashby' } : {}) };
      raw.state.events = [{ id, until: tick + 60, ...(id === 'embargo' ? { town: 'ashby' } : {}) }];
      const { state: s } = migrate(structuredClone(raw));
      expect([s.coming?.id, s.events[0]?.id], id).toEqual([id, id]);
      const sim = wake(s);
      days(sim, 4);
      expect(broken(sim), id).toBeNull();
    }
  });

  it('plays on, from the first version there was', () => {
    const { sim, events } = run(wake(importCode(first).state), 1, (at) => play(at));
    expect(sim.s.over).toBeNull();
    expect(sim.s.settlers.length).toBeGreaterThan(23);
    expect(sim.s.liberties.length).toBeGreaterThan(0);
    expect(events).toContain('caller');
    expect(unpack(pack(sim.s, 0)).state).toEqual(sim.s);
  });

  it('asks somebody who only had the freehold left to buy to build something first', () => {
    const raw = JSON.parse(LZString.decompressFromBase64(first.trim().slice(CODE_PREFIX.length))!) as { state: { goal: number } };
    for (const [was, now] of [[21, 'great'], [20, 'borough'], [0, 'food'], [22, 'shown']] as const) {
      raw.state.goal = was;
      expect(GOALS[migrate(structuredClone(raw)).state.goal]?.id).toBe(now);
    }
  });
});

it('a loaded game can still be played', () => {
  const sim = wake(unpack(text()).state);
  expect(dispatch(sim, { t: 'policy', set: { wage: 6 } }).ok).toBe(true);
  days(sim, 3);
  expect(broken(sim)).toBeNull();
});
