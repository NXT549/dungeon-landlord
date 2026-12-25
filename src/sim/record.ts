/**
 * What's left of an island once you've finished with it: a valuation, a small map, and something to take to the next one. The records
 * outlive the game they're about, so they're kept by themselves and looked at just as hard when they're read back.
 */
import {
  B, BUILDINGS, BUILDING_LIST, CHARTERS, CLAUSES, HEIRLOOMS, HEIRLOOM_LIST, LEASES, TRAITS, TRAIT_LIST, VALUERS,
  type BuildingId, type ClauseId, type HeirloomId, type LeaseId, type TerrainId, type TraitId,
} from '../data';
import { greatWork, greatWorks } from './build';
import { OK, YEAR, count, dayOf, no } from './core';
import { HEXES } from './hex';
import { netWorth } from './ledger';
import { mood } from './people';
import { rnd, seedStreams } from './rng';
import { isObject, whole } from './save/check';
import type { Ending, GameState, Line, Result, Sim } from './types';

/** An island you've finished with. */
export interface Deed {
  name: string;
  seed: number;
  lease: LeaseId;
  trait: TraitId | null;
  clauses: ClauseId[];
  /** What you'd brought with you. */
  heirloom: HeirloomId | null;
  how: Ending;
  /** How it was won, if it was, and on which day. */
  won: GameState['won'];
  /** How long you had it. */
  days: number;
  people: number;
  worth: number;
  value: number;
  shown: BuildingId[];
  great: BuildingId | null;
  rank: number;
  /** The map: a letter for each hex's ground, a capital if it was yours, another for whatever stood on it, and how good it was. */
  land: string;
  built: string;
  grades: string;
}

/** Everything that outlives an island. */
export interface Records {
  islands: Deed[];
  /** What you've brought away, the latest last. */
  heirlooms: HeirloomId[];
  /** Three to choose from, if you haven't yet. */
  offered: HeirloomId[];
}

/** What an island with this number is known for. */
export const traitOf = (seed: number): TraitId => TRAIT_LIST[Math.floor(rnd({ rng: seedStreams(seed ^ 0x1e57) }, 'land') * TRAIT_LIST.length)]!.id;

// ---------------------------------------------------------------------------------------------
// The valuer
// ---------------------------------------------------------------------------------------------

/** What the Crown's valuer makes of it. */
export function valuation(sim: Sim, lines?: Line[]): number {
  const { s } = sim;
  const { VALUE } = B;
  let sum = 0;
  const add = (text: string, n: number): void => {
    const by = Math.round(n);
    if (by === 0) return;
    sum += by;
    lines?.push({ text, add: by });
  };
  if (s.won) {
    add(s.won.how === 'charter' ? 'The freehold' : 'A Merchant Prince', VALUE[s.won.how]);
    // Counted to the day you go, not the day you won, so nothing's gained by sitting on it.
    add('How long you’ve had it', (VALUE.years - dayOf(s.tick) / YEAR) * VALUE.year);
  }
  add('Charters', s.rank * VALUE.rank);
  add('The people', s.settlers.length * VALUE.settler);
  if (s.settlers.length > 0) add('How they feel about it', mood(sim) * VALUE.mood);
  add('What it’s worth', Math.sqrt(Math.max(0, netWorth(sim))) * VALUE.worth);
  add('Something to look at', greatWorks(sim).reduce((n, b) => n + b.level, 0) * VALUE.stage);
  add('What’s on show in the Hall', s.shown.length * VALUE.shown);
  add('Contracts kept', Math.min(VALUE.keptMost, count(sim, 'kept') * VALUE.kept));
  const times = (text: string, mul: number): void => {
    if (mul === 1) return;
    sum *= mul;
    lines?.push({ text, mul });
  };
  times(LEASES[s.lease].name, VALUE.lease[s.lease]);
  for (const id of s.clauses) times(CLAUSES[id].name, 1 + CLAUSES[id].worth);
  return Math.max(0, Math.round(sum));
}

/** The most he'd have given since you won it, and at the end of which season. Nothing until one's gone by. */
export function heyday(sim: Sim): { value: number; n: number } | null {
  const { won, ledger } = sim.s;
  const since = ledger.past.filter((p) => won && p.value !== undefined && p.n >= Math.floor(won.day / B.DAYS));
  const best = since.reduce<(typeof since)[number] | null>((a, b) => (a && a.value! > b.value! ? a : b), null);
  return best && { value: best.value!, n: best.n };
}

/** And what he'd call it. */
export const inOtherWords = (value: number): string => VALUERS.findLast(([from]) => value >= from)![1];

// ---------------------------------------------------------------------------------------------
// The map
// ---------------------------------------------------------------------------------------------

const GROUND: Record<TerrainId, string> = { meadow: 'm', soil: 's', forest: 'f', hills: 'h', mountain: 'k', water: 'w' };
const GROUNDS = Object.fromEntries(Object.entries(GROUND).map(([t, c]) => [c, t])) as Record<string, TerrainId>;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const letter = (what: BuildingId): string => LETTERS[BUILDING_LIST.findIndex((b) => b.id === what)] ?? '.';

/** What was on each hex. */
export const mapOf = ({ land, built, grades }: Pick<Deed, 'land' | 'built' | 'grades'>): { t: TerrainId; own: boolean; on: BuildingId | null; grade: number }[] =>
  [...land].map((c, at) => ({
    t: GROUNDS[c.toLowerCase()] ?? 'water', own: c !== c.toLowerCase(), on: BUILDING_LIST[LETTERS.indexOf(built[at] ?? '.')]?.id ?? null, grade: Number(grades[at]) || 1,
  }));

/** Writes an island up. */
export function deedOf(sim: Sim): Deed {
  const { s } = sim;
  const [built, grades] = ['.', '0'].map((c) => Array.from({ length: HEXES }, () => c)) as [string[], string[]];
  for (const b of s.buildings) {
    if (b.level === 0) continue;
    built[b.at] = letter(b.what);
    grades[b.at] = String(b.level);
  }
  return {
    name: s.name, seed: s.seed, lease: s.lease, trait: s.trait, clauses: [...s.clauses], heirloom: s.heirloom,
    how: s.over ?? 'given', won: s.won, days: dayOf(s.tick), people: s.settlers.length, worth: Math.round(netWorth(sim)), value: valuation(sim),
    shown: s.shown.map((m) => m.of), great: greatWork(sim)?.what ?? null, rank: s.rank,
    land: s.land.map((tile) => (tile.own ? GROUND[tile.t].toUpperCase() : GROUND[tile.t])).join(''), built: built.join(''), grades: grades.join(''),
  };
}

// ---------------------------------------------------------------------------------------------
// The records
// ---------------------------------------------------------------------------------------------

export const noRecords = (): Records => ({ islands: [], heirlooms: [], offered: [] });

/** The same island. One you've won is the same one however long you stayed, in case somebody goes back to a copy and does it again. */
const same = (a: Deed, b: Deed): boolean =>
  a.seed === b.seed && a.name === b.name && a.lease === b.lease && (a.won || b.won ? a.won?.day === b.won?.day : a.days === b.days);

/** Takes an island out again, for somebody who's gone back to before they lost it. */
export const strike = (r: Records, s: GameState): Records => ({
  ...r,
  islands: r.islands.filter((d) => d.how === 'given' || d.seed !== s.seed || d.lease !== s.lease || d.name !== s.name || d.days < dayOf(s.tick)),
});

/** Adds an island to the records, once. One that was won brings three things to choose from, none of which you've got. */
export function record(r: Records, d: Deed): Records {
  const twin = r.islands.find((x) => same(x, d));
  if (twin) return { ...r, islands: r.islands.map((x) => (x === twin && d.value > x.value ? d : x)) };
  const islands = [...r.islands, d];
  // When there's no more room, the one nobody would miss goes.
  if (islands.length > B.RECORDS) islands.splice(islands.indexOf(islands.reduce((a, b) => (b.value < a.value ? b : a))), 1);
  if (d.how !== 'given') return { ...r, islands };
  const dice = { rng: seedStreams(d.seed + d.days) };
  const left = HEIRLOOM_LIST.filter((h) => !r.heirlooms.includes(h.id)).map((h) => h.id);
  const offered: HeirloomId[] = [];
  while (offered.length < B.KEEPSAKES && left.length) offered.push(...left.splice(Math.floor(rnd(dice, 'hall') * left.length), 1));
  return { ...r, islands, offered };
}

/** Takes one of the three. */
export const keep = (r: Records, id: HeirloomId): Records => (r.offered.includes(id) ? { ...r, heirlooms: [...r.heirlooms, id], offered: [] } : r);

/** Whether you've ever won one. The small print is only for people who have. */
export const seasoned = (r: Records): boolean => r.islands.some((d) => d.won !== null);

// ---------------------------------------------------------------------------------------------
// Handing over
// ---------------------------------------------------------------------------------------------

/** Hands over the keys, and that's the end of it. */
export function retire(sim: Sim): Result {
  if (!sim.s.won) return no('It isn’t yours to hand over yet.');
  sim.s.over = 'given';
  sim.out.push({ t: 'over', how: 'given' });
  return OK;
}

// ---------------------------------------------------------------------------------------------
// Reading them back
// ---------------------------------------------------------------------------------------------

const known = <T extends object>(ids: T, x: unknown): x is keyof T => typeof x === 'string' && Object.hasOwn(ids, x);
const some = <T extends object>(ids: T, x: unknown): (keyof T)[] => (Array.isArray(x) ? [...new Set(x.filter((id) => known(ids, id)))] : []);
/** A row of letters, one for each hex, or nothing at all. Half a map isn't one. */
const row = (x: unknown, of: RegExp): string => (typeof x === 'string' && x.length === HEXES && of.test(x) ? x : '');

/** A record, if there's enough of one to go on. */
function readDeed(x: unknown): Deed | null {
  if (!isObject(x) || typeof x.name !== 'string' || !whole(x.seed) || !known(LEASES, x.lease) || !whole(x.days) || !whole(x.value)) return null;
  const { day, how } = isObject(x.won) ? x.won : {};
  const won = whole(day) && (how === 'charter' || how === 'prince') ? ({ day, how } as const) : null;
  const [land, built, grades] = [row(x.land, /^[msfhkw]+$/i), row(x.built, /^[a-z.]+$/i), row(x.grades, /^[0-3]+$/)];
  return {
    name: x.name.slice(0, 40), seed: x.seed, lease: x.lease, days: x.days, value: x.value, won,
    trait: known(TRAITS, x.trait) ? x.trait : null, clauses: some(CLAUSES, x.clauses), heirloom: known(HEIRLOOMS, x.heirloom) ? x.heirloom : null,
    how: x.how === 'broke' || x.how === 'empty' ? x.how : 'given', people: whole(x.people) ? x.people : 0, worth: Number.isSafeInteger(x.worth) ? (x.worth as number) : 0,
    shown: some(BUILDINGS, x.shown).filter((id) => BUILDINGS[id].masterpiece), great: known(BUILDINGS, x.great) ? x.great : null,
    rank: whole(x.rank) ? Math.min(x.rank, CHARTERS.length - 1) : 0,
    ...(land && built && grades ? { land, built, grades } : { land: '', built: '', grades: '' }),
  };
}

/** Whatever can be read of what was written down. A page that's been spoilt costs you that page, and not the book. */
export function readRecords(text: string | null): Records {
  if (text === null) return noRecords();
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return noRecords();
  }
  if (!isObject(raw)) return noRecords();
  const islands = (Array.isArray(raw.islands) ? raw.islands : []).map(readDeed).filter((d) => d !== null).slice(-B.RECORDS);
  const heirlooms = some(HEIRLOOMS, raw.heirlooms);
  return { islands, heirlooms, offered: some(HEIRLOOMS, raw.offered).filter((id) => !heirlooms.includes(id)).slice(0, B.KEEPSAKES) };
}

export const writeRecords = (r: Records): string => JSON.stringify({ v: 1, ...r });
