/**
 * Saves. A save is the GameState as JSON inside a small envelope that says which game wrote it, which
 * version of the format, and when (wall-clock milliseconds, supplied by the app: the sim has no clock).
 *
 * Old saves are brought up to date one version at a time by MIGRATIONS, then any field that is still
 * missing is filled in from a fresh game, so a save from before a field existed still loads.
 */
import LZString from 'lz-string';
import { SAVE_VERSION, blankMeta, blankRun } from '../create';
import type { GameState } from '../types';

export const GAME_ID = 'dungeon-landlord';
/** Export codes start with this, so a pasted string can be recognised (and rejected) at a glance. */
export const CODE_PREFIX = 'DL1:';

export interface SaveFile {
  game: typeof GAME_ID;
  v: number;
  savedAt: number;
  state: GameState;
}

export interface Loaded {
  state: GameState;
  savedAt: number;
  /** Version the save was written in, before migrating. */
  from: number;
}

/** Plain JSON objects only: migrations work on whatever the save happens to contain. */
type Json = Record<string, unknown>;
const isObject = (x: unknown): x is Json => typeof x === 'object' && x !== null && !Array.isArray(x);

/**
 * MIGRATIONS[n] turns a version-n state into a version-(n + 1) state. Never edit one that has
 * shipped: add a new one and bump SAVE_VERSION in src/sim/create.ts.
 */
export const MIGRATIONS: Record<number, (s: Json) => void> = {
  // v1 -> v2: the goal "Reach 18 fame" became "Reach 14 fame" when floor 2 got cheaper.
  1: (s) => {
    const run = s.run as Json;
    if (Array.isArray(run.goals)) run.goals = run.goals.map((g: unknown) => (g === 'fame18' ? 'fame14' : g));
  },
  // v2 -> v3: per-floor raid counts arrived, and some unlocks wait for them. Count the raids so far as
  // first-floor raids, and treat every other open floor as already busy, so nothing re-locks.
  2: (s) => {
    const run = s.run as Json;
    const stats = (isObject(run.stats) ? run.stats : (run.stats = {})) as Record<string, number>;
    const floors = Array.isArray(run.floors) ? run.floors.length : 1;
    stats['raids.f1'] ??= stats.raids ?? 0;
    for (let f = 2; f <= floors; f++) stats[`raids.f${f}`] ??= 200;
  },
};

/** Copies in anything the template has and the save lacks, recursing into plain objects. */
function fillMissing(target: Json, template: Json): void {
  for (const [key, value] of Object.entries(template)) {
    const have = target[key];
    if (have === undefined) target[key] = value;
    else if (isObject(have) && isObject(value)) fillMissing(have, value);
  }
}

/** Brings a parsed save up to date. Throws an Error with a message a player can read. */
export function migrate(raw: unknown): Loaded {
  if (!isObject(raw)) throw new Error('That isn’t a save file.');
  if (raw.game !== GAME_ID) throw new Error('That save is from a different game.');
  const from = typeof raw.v === 'number' ? raw.v : 0;
  if (from < 1) throw new Error('That save is too old to read.');
  if (from > SAVE_VERSION) throw new Error('That save is from a newer version of the game. Update first.');
  const state = raw.state;
  if (!isObject(state) || !isObject(state.run) || !isObject(state.meta) || typeof state.tick !== 'number') {
    throw new Error('That save is damaged.');
  }
  for (let v = from; v < SAVE_VERSION; v++) {
    const step = MIGRATIONS[v];
    if (!step) throw new Error(`No way to upgrade a version ${v} save.`);
    step(state);
  }
  state.v = SAVE_VERSION;
  const run = state.run as Json;
  fillMissing(run, blankRun(typeof run.n === 'number' ? run.n : 1, '', 'standard', state.tick) as unknown as Json);
  fillMissing(state.meta as Json, blankMeta() as unknown as Json);
  const savedAt = typeof raw.savedAt === 'number' ? raw.savedAt : 0;
  return { state: state as unknown as GameState, savedAt, from };
}

/** The save as stored in the browser. */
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

/** A copy-and-pasteable string. Compressed, because a late-game save is a few hundred kilobytes of JSON. */
export const exportCode = (state: GameState, savedAt: number): string => CODE_PREFIX + LZString.compressToBase64(pack(state, savedAt));

export function importCode(code: string): Loaded {
  const trimmed = code.replace(/\s+/g, '');
  if (trimmed.startsWith('{')) return unpack(trimmed);
  if (!trimmed.startsWith(CODE_PREFIX)) throw new Error('That doesn’t look like a Dungeon Landlord save code.');
  const json = LZString.decompressFromBase64(trimmed.slice(CODE_PREFIX.length));
  if (!json) throw new Error('That save code is incomplete. Copy all of it and try again.');
  return unpack(json);
}
