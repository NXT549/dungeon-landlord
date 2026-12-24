import LZString from 'lz-string';
import { describe, expect, it } from 'vitest';
import { SAVE_VERSION, dispatch, step, wake } from '../../src/sim';
import { CODE_PREFIX, GAME_ID, exportCode, importCode, migrate, pack, recover, unpack } from '../../src/sim/save';
import { play } from '../../tools/sim/bot';
import { broken, built, days, game, ok, stock } from './helpers';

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
  sim.s.question = { id: 'tax', until: sim.s.tick + 30 };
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
    ['a question nobody asked', 'question', { id: 'harvest', until: 900 }],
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
    expect(unpack(spoil('policy.tariff', undefined)).state.policy.tariff).toBeGreaterThan(0);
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
    const raw = JSON.parse(text()) as { v: number; state: Json };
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
    expect(() => migrate(JSON.parse(text()), {}, 2)).toThrow(/no way to bring a version 1 save/);
  });
});

it('a loaded game can still be played', () => {
  const sim = wake(unpack(text()).state);
  expect(dispatch(sim, { t: 'policy', set: { wage: 6 } }).ok).toBe(true);
  days(sim, 3);
  expect(broken(sim)).toBeNull();
});
