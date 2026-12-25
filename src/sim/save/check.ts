/**
 * Whether something read back from storage is really a game. A save can be cut short, edited by hand or half
 * overwritten, and one wrong number would spread to every other within a day, so every field is looked at.
 */
import {
  B, BUILDINGS, CALLERS, CHARTERS, CLAUSES, EVENTS, GOODS, GOOD_IDS, GUILDS, HEIRLOOMS, LEASES, LENDERS, LIBERTIES, OFFICERS, PATRONS, RESOLVES, TERRAINS, TOWNS, TOWN_IDS, TRAITS,
} from '../../data';
import { HEXES } from '../hex';
import { STREAMS } from '../rng';
import type { Building, Caller, Caravan, Contract, GameState, Happening, Loan, Masterpiece, Resolve, SeasonBook, Seat, Settler, Wait } from '../types';
import { clash } from './mend';

type Test = (x: unknown) => boolean;
export type Json = Record<string, unknown>;

export const isObject = (x: unknown): x is Json => typeof x === 'object' && x !== null && !Array.isArray(x);
const num: Test = (x) => typeof x === 'number' && Number.isFinite(x);
const more: Test = (x) => num(x) && (x as number) >= 0;
export const whole = (x: unknown): x is number => Number.isSafeInteger(x) && (x as number) >= 0;
const text: Test = (x) => typeof x === 'string';
const flag: Test = (x) => typeof x === 'boolean';
const upTo = (max: number): Test => (x) => more(x) && (x as number) <= max;
const maybe = (t: Test): Test => (x) => x === null || t(x);
const some = (t: Test): Test => (x) => x === undefined || t(x);
const among = (ids: object): Test => (x) => typeof x === 'string' && Object.hasOwn(ids, x);
const list = (t: Test, n?: number): Test => (x) => Array.isArray(x) && (n === undefined || x.length === n) && x.every(t);
const values = (t: Test): Test => (x) => isObject(x) && Object.values(x).every(t);
const bundle: Test = (x) => isObject(x) && Object.entries(x).every(([g, n]) => g in GOODS && more(n));
/** Every one of these keys, each passing the same test. */
const keyed = (keys: readonly string[], t: Test): Test => (x) => isObject(x) && keys.every((k) => t(x[k]));
/** An object with exactly the fields the type says, each with its own test. Leave one out and it won't compile. */
const shape = <T extends object>(fields: { [K in keyof Required<T>]: Test }): Test =>
  (x) => isObject(x) && Object.entries(fields as Record<string, Test>).every(([k, t]) => t(x[k]));

const hex: Test = (x) => whole(x) && x < HEXES;
const flow = keyed(['made', 'used', 'bought', 'sold'], more);
const markets = ['home', ...TOWN_IDS];
const plan = shape({ town: among(TOWNS), load: bundle, buy: bundle, purse: more, guards: flag, repeat: flag });

const building = shape<Building>({
  id: whole, what: among(BUILDINGS), at: hex, level: upTo(B.LEVELS), todo: more, hurt: flag, paid: some(more), want: whole, first: flag, recipe: whole,
  batch: maybe(more), using: whole, use: upTo(1), waits: maybe(shape<Wait>({ k: among({ without: 0, full: 0 }), good: among(GOODS) })), idle: flag, today: more, yesterday: more, plan: some(plan),
});
const settler = shape<Settler>({
  id: whole, name: text, look: whole, home: maybe(whole), job: maybe(whole), site: maybe(whole), trade: maybe(among(BUILDINGS)), skill: upTo(1), told: flag,
  coin: more, slate: more, food: upTo(100), warmth: upTo(100), mood: upTo(100), coat: num, sick: whole, low: whole, hungry: whole, cold: whole,
  paid: flag, supper: maybe(among(GOODS)), ale: flag, since: whole,
});
const caravan = shape<Caravan>({
  id: whole, yard: whole, town: among(TOWNS), load: bundle, buy: bundle, coin: more, guards: flag, home: flag, from: whole, until: whole,
  took: more, spent: more, robbed: flag,
});
const contract = shape<Contract>({
  id: whole, patron: among(PATRONS), letter: whole, good: among(GOODS), qty: whole, done: whole, reward: more, penalty: more, standing: num,
  days: whole, until: whole, signed: flag,
});
const loan = shape<Loan>({ id: whole, lender: among(LENDERS), borrowed: more, owed: more, rate: more, due: whole });
const happening = shape<Happening>({ id: among(EVENTS), until: whole, town: some(among(TOWNS)), by: some(num) });
const promise = shape<Resolve>({ id: among(RESOLVES), n: whole, from: more, marks: more, standing: num, until: whole });
const caller = shape<Caller>({ id: among(CALLERS), until: whole, who: some(text), drafts: some(list(promise)) });
const piece = shape<Masterpiece>({ of: among(BUILDINGS), by: text, day: whole });
const seat = shape<Seat>({ id: among(OFFICERS), since: whole, unpaid: whole });

const game: { [K in keyof Required<GameState>]: Test } = {
  v: whole,
  seed: num,
  rng: keyed(STREAMS, num),
  tick: whole,
  name: text,
  lease: among(LEASES),
  land: list(shape({ t: among(TERRAINS), own: flag }), HEXES),
  buildings: list(building),
  settlers: list(settler),
  next: whole,
  gate: more,
  coin: num,
  stock: keyed(GOOD_IDS, more),
  wear: more,
  orders: (x) => isObject(x) && Object.entries(x).every(([g, o]) => g in GOODS && shape({ keep: more, sell: flag, buy: flag })(o)),
  policy: shape({ wage: more, rent: more, toll: upTo(1), provisions: among(B.PROVISIONS) }),
  stalls: list(maybe(among(GUILDS))),
  markets: keyed(markets, keyed(GOOD_IDS, shape({ s: more, f: (x) => more(x) && x !== 0, d: num }))),
  prices: keyed(markets, keyed(GOOD_IDS, list(more))),
  goodwill: keyed(TOWN_IDS, upTo(100)),
  visit: maybe(shape({ town: among(TOWNS), until: whole, wares: bundle, room: num })),
  nextVisit: whole,
  caravans: list(caravan),
  contracts: list(contract),
  nextOffer: whole,
  loans: list(loan),
  blacklist: whole,
  rank: (x) => whole(x) && x < CHARTERS.length,
  standing: upTo(100),
  gifts: whole,
  favour: keyed(Object.keys(PATRONS), upTo(B.FAVOUR.most)),
  liberties: list(among(LIBERTIES)),
  household: list(seat),
  candidates: list(among(OFFICERS)),
  clauses: list(among(CLAUSES)),
  heirloom: maybe(among(HEIRLOOMS)),
  trait: maybe(among(TRAITS)),
  shown: list(piece),
  events: list(happening),
  coming: maybe(shape({ id: among(EVENTS), at: whole, told: flag })),
  callers: list(caller),
  nextCaller: whole,
  later: list(shape({ who: among(CALLERS), at: whole })),
  resolve: maybe(promise),
  ledger: shape({
    today: values(num), yesterday: values(num), season: values(num),
    past: list(shape<SeasonBook>({ n: whole, book: values(num), coin: num, worth: num, people: whole, value: some(num) })),
    coin: list(num), worth: list(num), people: list(num), mood: list(num),
  }),
  flows: keyed(GOOD_IDS, flow),
  pace: keyed(GOOD_IDS, flow),
  count: values(num),
  goal: whole,
  goalSince: whole,
  broke: whole,
  over: (x) => x === null || x === 'broke' || x === 'empty' || x === 'given',
  won: maybe(shape({ day: whole, how: (x) => x === 'charter' || x === 'prince' })),
};

/** The first field that isn't what it should be, or null if they all are. */
export function faulty(s: Json): string | null {
  for (const [key, test] of Object.entries(game)) if (!test(s[key])) return key;
  if (clash(s as unknown as GameState)) return 'numbering';
  const { buildings, land } = s as unknown as GameState;
  const on = new Set(buildings.map((b) => b.at));
  if (on.size !== buildings.length || buildings.some((b) => land[b.at]!.t === 'water')) return 'buildings';
  return buildings.some((b) => b.what === 'hall') ? null : 'buildings';
}
