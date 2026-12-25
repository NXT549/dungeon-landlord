/**
 * Saves. A save is the GameState as JSON in a small envelope that says which game wrote it, which version of the format
 * and when. (The time comes from the app: the sim has no clock.)
 *
 * Old saves are brought up to date one version at a time by MIGRATIONS, anything still missing is filled in from a fresh
 * game, and the result is checked field by field before anybody is allowed to play it. Then its parts are made to agree
 * with each other: see mend.ts.
 */
import LZString from 'lz-string';
import { B, GOALS } from '../../data';
import { hours } from '../core';
import { SAVE_VERSION, create } from '../create';
import { seedStreams } from '../rng';
import type { GameState } from '../types';
import { faulty, isObject } from './check';
import { mend } from './mend';

export const GAME_ID = 'freehold';
/** Codes start with this, so a pasted one can be recognised, or turned away, at a glance. */
export const CODE_PREFIX = 'FH1:';

export interface Loaded {
  state: GameState;
  savedAt: number;
  /** The version it was written in, before it was brought up to date. */
  from: number;
}

type Json = Record<string, unknown>;
export type Migrations = Record<number, (s: Json) => void>;

/**
 * MIGRATIONS[n] turns a version-n state into a version-(n + 1) one. Never edit one that has shipped: add another, and
 * bump SAVE_VERSION in src/sim/create.ts.
 */
const MIGRATIONS: Migrations = {
  // Questions came with the news and there was one at a time. Now people bring them, and there may be a few at the door.
  1: (s) => {
    const { seed, tick, rng, question, coming, goal, settlers, buildings, policy, ledger } = s as {
      seed: number; tick: number; rng: Json; question?: Json; coming?: Json; goal: number; settlers: Json[]; buildings: Json[]; policy: Json; ledger: Json & { past: { book: Json }[] };
    };
    s.rng = { ...seedStreams(seed), ...rng };
    s.callers = isObject(question) ? [question] : [];
    s.later = [{ who: 'landlord', at: tick + hours(2) }];
    if (isObject(coming)) coming.told = false;
    if (isObject(coming) && coming.id === 'refugees') {
      s.later = [...(s.later as Json[]), { who: 'refugees', at: coming.at }];
      s.coming = null;
    }
    delete s.question;
    for (const p of settlers) p.told = false;
    for (const b of buildings) Object.assign(b, { use: 1, waits: null, idle: false });
    s.nextCaller = tick + hours(B.CALL.min);
    // The list has things on it that it didn't then. You carry on from the same place, except that the King wants to see something first,
    // and that there's more to do afterwards.
    const was = GOALS_V1[goal] ?? 'shown';
    s.goal = GOALS.findIndex((g) => g.id === (was === 'freehold' ? 'great' : was));
    s.goalSince = Math.floor(tick / B.HOURS);
    // Caravans paid a tariff of their own. Now they pay the toll, like everybody else.
    delete policy.tariff;
    for (const book of [ledger.today, ledger.yesterday, ledger.season, ...ledger.past.map((p) => p.book)] as Record<string, number>[]) {
      if (book.tariff) book.toll = (book.toll ?? 0) + book.tariff;
      delete book.tariff;
    }
    // An island that nobody said anything about isn't going to be known for something all of a sudden.
    s.trait = null;
  },
};

/** What was on the steward's list in version 1, in order. */
const GOALS_V1 = [
  'food', 'farm', 'beds', 'sale', 'square', 'stall', 'orders', 'stone', 'fuel', 'bread', 'order', 'land', 'village', 'winter', 'better', 'caravan', 'cloth', 'tavern', 'town',
  'tools', 'borough', 'freehold',
];

/** Copies in anything the template has and the save lacks. Lists are left alone: an empty one means none. */
function fillMissing(target: Json, template: Json): void {
  for (const [key, value] of Object.entries(template)) {
    if (target[key] === undefined) target[key] = value;
    else if (isObject(target[key]) && isObject(value)) fillMissing(target[key], value);
  }
}

function template(): Json {
  const { s } = create({ seed: 1, lease: 'fair', name: '' });
  return { ...s, orders: {}, count: {} } as unknown as Json;
}

/** Brings a parsed save up to date. Throws an Error with a message a player can read. */
export function migrate(raw: unknown, steps: Migrations = MIGRATIONS, to: number = SAVE_VERSION): Loaded {
  if (!isObject(raw) || typeof raw.game !== 'string') throw new Error('That isn’t a save.');
  if (raw.game !== GAME_ID) throw new Error('That save is from a different game.');
  const from = typeof raw.v === 'number' ? raw.v : 0;
  if (!Number.isInteger(from) || from < 1) throw new Error('That save is too old to read.');
  if (from > to) throw new Error('That save is from a newer version of the game. Update first.');
  const { state } = raw;
  if (!isObject(state)) throw new Error('That save is damaged.');
  for (let v = from; v < to; v++) {
    const step = steps[v];
    if (!step) throw new Error(`There’s no way to bring a version ${v} save up to date.`);
    step(state);
  }
  state.v = to;
  fillMissing(state, template());
  const fault = faulty(state);
  if (fault) throw new Error(`That save is damaged. (It’s the ${fault}.)`);
  mend(state as unknown as GameState);
  return { state: state as unknown as GameState, savedAt: typeof raw.savedAt === 'number' ? raw.savedAt : 0, from };
}

/** What's wrong with a game that's being played, if anything is. Nothing should ever be, and it's not to be written over a good save. */
export const wrong = (state: GameState): string | null => faulty(state as unknown as Json);

/** A save as text. */
export const pack = (state: GameState, savedAt: number): string => JSON.stringify({ game: GAME_ID, v: SAVE_VERSION, savedAt, state });

export function unpack(text: string): Loaded {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('That save is damaged.');
  }
  return migrate(raw);
}

/** A save as something to paste into a message to yourself. */
export const exportCode = (state: GameState, savedAt: number): string => CODE_PREFIX + LZString.compressToBase64(pack(state, savedAt));

export function importCode(code: string): Loaded {
  const text = code.replace(/\s+/g, '');
  if (/^DL\d:/.test(text)) throw new Error('That code is from Dungeon Landlord, which was a different game.');
  if (!text.startsWith(CODE_PREFIX)) throw new Error('That isn’t a Freehold code. They start with FH1.');
  const json = LZString.decompressFromBase64(text.slice(CODE_PREFIX.length));
  if (!json) throw new Error('Part of that code is missing.');
  return unpack(json);
}

export interface Recovered {
  loaded: Loaded | null;
  /** Which of the copies it came from. */
  from: number;
  /** What was wrong with the ones before it. */
  faults: string[];
}

/** The first copy that can be read, in order. Copies that don't exist are passed over without comment. */
export function recover(copies: readonly (string | null)[]): Recovered {
  const faults: string[] = [];
  for (const [from, text] of copies.entries()) {
    if (text === null) continue;
    try {
      return { loaded: unpack(text), from, faults };
    } catch (e) {
      faults.push(e instanceof Error ? e.message : 'That save is damaged.');
    }
  }
  return { loaded: null, from: -1, faults };
}
