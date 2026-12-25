import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { game } from '../../src/app/game';
import { pushModal } from '../../src/app/modals';
import { KEYS } from '../../src/app/storage';
import { B } from '../../src/data';
import { readRecords, step } from '../../src/sim';

// The clock that moves a game on in the browser, with its timers stood in for, so that a minute takes no time.

/** How late this browser is for everything. */
let late = 4;
let hidden = false;
/** What the page was asked to listen out for. */
const heard: Record<string, (e: object) => void> = {};
/** What the browser is keeping. */
const kept = new Map<string, string>();
const wait = (ms: number): unknown => vi.advanceTimersByTime(ms);
const hours = (): number => game.sim!.s.tick;

beforeAll(() => {
  vi.useFakeTimers();
  const listen = (what: string, then: (e: object) => void) => void (heard[what] = then);
  vi.stubGlobal('document', { get visibilityState() { return hidden ? 'hidden' : 'visible'; }, addEventListener: listen });
  vi.stubGlobal('addEventListener', listen);
  vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
  const { setTimeout: soon } = globalThis;
  vi.stubGlobal('setTimeout', (then: () => void, ms: number) => soon(then, ms + late));
});
beforeEach(() => {
  late = 4;
  hidden = false;
  game.newGame({ seed: 4, lease: 'fair', name: 'Test' });
});
afterAll(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test.each([0, 1, 2, 3] as const)('goes at %i times the usual pace', (speed) => {
  const start = hours();
  game.setSpeed(speed);
  wait(20_000);
  // Give or take whatever's waiting for the next beat.
  expect(Math.abs(hours() - start - 20 * B.TPS * speed)).toBeLessThanOrEqual(speed);
});

test('draws the interface again three times a second or so, and at once when anything’s done', () => {
  let looks = 0;
  const stop = game.subscribe(() => looks++);
  game.setSpeed(3);
  looks = 0;
  wait(10_000);
  expect(looks).toBeGreaterThan(25);
  expect(looks).toBeLessThan(40);
  looks = 0;
  game.act({ t: 'rename', name: 'Testwater' });
  expect(looks).toBe(1);
  stop();
});

test('knows how far on it’ll be when it’s next drawn', () => {
  expect([game.pace, game.ahead]).toEqual([0, 0]);
  game.setSpeed(3);
  expect(game.pace).toBe(3 * B.TPS);
  const at = hours() + game.frac;
  let then = -1;
  const stop = game.subscribe(() => (then = hours() + game.frac));
  late = 0;
  wait(1000);
  const { ahead } = game;
  const now = then;
  wait(300);
  expect(then - now).toBeCloseTo(ahead, 0);
  expect(now).toBeGreaterThan(at);
  stop();
});

test('lives the same life however late the beats are', () => {
  const end = 30 * B.HOURS;
  const lives = [0, 16, 47, 230].map((ms) => {
    late = ms;
    game.newGame({ seed: 4, lease: 'fair', name: 'Test' });
    game.setSpeed(3);
    while (hours() < end) wait(20);
    game.setSpeed(0);
    // A slow browser takes several hours at a stride, so it may have gone a little past.
    step(game.sim!, end + 10 - hours());
    return JSON.stringify(game.sim!.s);
  });
  expect(new Set(lives).size).toBe(1);
});

test('stands still while there’s a dialog in the way, and doesn’t hurry afterwards', () => {
  game.setSpeed(3);
  wait(1000);
  const shut = pushModal({});
  const at = hours();
  wait(60_000);
  expect(hours()).toBe(at);
  shut();
  wait(1000);
  expect(hours()).toBeGreaterThan(at);
  expect(hours() - at).toBeLessThanOrEqual(3 * B.TPS + 3);
});

test('doesn’t make up for an hour the computer slept through', () => {
  game.setSpeed(3);
  wait(1000);
  const at = hours();
  late = 60 * 60_000;
  wait(late + 300);
  // Half a second is the most that any beat counts for.
  expect(hours() - at).toBeLessThanOrEqual((3 * B.TPS) / 2 + 3);
  // There's one more of those on its way, and whoever's next shouldn't have to wait for it.
  late = 4;
  game.setSpeed(0);
  wait(60 * 60_000 + 300);
});

test('stands still while nobody can see it, and carries on from there', () => {
  game.setSpeed(3);
  wait(1000);
  hidden = true;
  heard.visibilitychange!({});
  const at = hours();
  wait(60_000);
  expect(hours()).toBe(at);
  hidden = false;
  heard.visibilitychange!({});
  wait(1000);
  expect(hours() - at).toBeGreaterThan(0);
  expect(hours() - at).toBeLessThanOrEqual(3 * B.TPS + 3);
});

test('goes back to where it last made sense if a rule breaks half-way through an hour', () => {
  const said = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  game.setSpeed(3);
  wait(21_000);
  const was = JSON.stringify(game.sim!.s);
  game.save();
  wait(3000);
  // Nobody should be able to do this.
  game.sim!.s.settlers[0]!.job = 98_765;
  wait(20_000);
  expect(said).toHaveBeenCalledOnce();
  expect(game.fault?.what).toMatch(/undefined/);
  expect(game.fault?.lost).toBeGreaterThan(1);
  expect(JSON.stringify(game.sim!.s)).toBe(was);
  expect(game.moving).toBe(false);
  // It isn't stuck there.
  game.fault = null;
  game.setSpeed(3);
  wait(20_000);
  expect(game.fault).toBeNull();
  expect(hours()).toBeGreaterThan((JSON.parse(was) as { tick: number }).tick);
  said.mockRestore();
});

test('stands still and writes nothing once another window has the game', () => {
  game.setSpeed(3);
  wait(1000);
  // Its own note of having opened it doesn't count, and nor does anything else that's written down.
  const claim = kept.get('freehold.open')!;
  heard.storage!({ key: 'freehold.save' });
  heard.storage!({ key: 'freehold.open' });
  expect(game.elsewhere).toBe(false);
  kept.set('freehold.open', 'the other one');
  heard.storage!({ key: 'freehold.open' });
  expect(game.elsewhere).toBe(true);
  // The other one gets on with it.
  const theirs = kept.get('freehold.save')!.replace('"name":"Test"', '"name":"Theirs"');
  kept.set('freehold.save', theirs);
  const at = hours();
  game.setSpeed(3);
  wait(60_000);
  expect(hours()).toBe(at);
  expect(game.save()).toBe(false);
  expect(kept.get('freehold.save')).toBe(theirs);
  // Asked for back, it's whatever the other one saved last, and the other one hears about it.
  game.takeBack();
  expect(game.elsewhere).toBe(false);
  expect(game.sim!.s.name).toBe('Theirs');
  expect(kept.get('freehold.open')).toBe(claim);
});

test('finds out for itself that the game has gone, before it writes over it', () => {
  // A phone that has put a page to sleep may not pass the message on.
  kept.set('freehold.open', 'the other one');
  kept.set('freehold.save', 'theirs');
  expect(game.save()).toBe(false);
  expect(game.elsewhere).toBe(true);
  expect(kept.get('freehold.save')).toBe('theirs');
});

test('never writes nonsense over a good save', () => {
  const said = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  expect(game.save()).toBe(true);
  const good = kept.get('freehold.save');
  const { coin } = game.sim!.s;
  game.sim!.s.coin = NaN;
  expect(game.save()).toBe(false);
  expect(kept.get('freehold.save')).toBe(good);
  expect(game.fault?.what).toMatch(/coin/);
  expect(game.sim!.s.coin).toBe(coin);
  said.mockRestore();
});

test('gives up gracefully if there’s nothing left to go back to', () => {
  const said = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const { sim } = game;
  sim!.s.settlers[0]!.job = 98_765;
  sim!.s.coin = NaN;
  // Whatever's kept is spoiled as well.
  kept.set('freehold.save', '{}');
  (game as unknown as { copy: string }).copy = 'no';
  kept.delete('freehold.save.backup');
  expect(game.save()).toBe(false);
  expect(game.sim).toBeNull();
  expect(game.fault?.lost).toBeNull();
  said.mockRestore();
});

test('writes an island up the moment it’s finished with, and has something of it for the next', () => {
  kept.delete(KEYS.records);
  game.act({ t: 'rename', name: 'Testwater' });
  expect(game.act({ t: 'retire' }).ok).toBe(false);
  expect(kept.get(KEYS.records)).toBeUndefined();
  game.sim!.s.won = { day: 0, how: 'charter' };
  expect(game.act({ t: 'retire' }).ok).toBe(true);
  expect(readRecords(kept.get(KEYS.records)!)).toMatchObject({ islands: [{ name: 'Testwater', seed: 4, how: 'given' }], heirlooms: [] });
  // It's saved as finished with, so nobody can close the window and hand it over again.
  expect(game.saved().loaded!.state.over).toBe('given');
  const [mine] = game.records.offered;
  game.keep(mine!);
  // Another window's records count, and so do this one's.
  expect(readRecords(kept.get(KEYS.records)!)).toMatchObject({ islands: [{ name: 'Testwater' }], heirlooms: [mine], offered: [] });
  game.newGame({ seed: 5, lease: 'hard', name: 'Next', clauses: ['road'], heirloom: mine! });
  expect(game.sim!.s).toMatchObject({ heirloom: mine, clauses: ['road'], over: null });
});

test('forgets that an island was lost, if somebody goes back to before it was', () => {
  kept.delete(KEYS.records);
  game.skip(3);
  const code = game.exportSave();
  game.sim!.s.coin = -1e5;
  game.skip(B.GRACE + 2);
  expect(game.sim!.s.over).toBe('broke');
  expect(readRecords(kept.get(KEYS.records)!).islands).toHaveLength(1);
  game.importSave(code);
  expect(game.sim!.s.over).toBeNull();
  expect(readRecords(kept.get(KEYS.records)!).islands).toEqual([]);
});

test('goes on saving if somebody puts the clock on the wall back', () => {
  game.setSpeed(1);
  wait(1000);
  vi.setSystemTime(Date.now() - 60 * 60_000);
  const before = kept.get(KEYS.save);
  wait(25_000);
  expect(kept.get(KEYS.save)).not.toBe(before);
});

test('puts aside a save that won’t open, however the next game’s begun', () => {
  // Both copies, so there's nothing to carry on with.
  kept.clear();
  kept.set(KEYS.save, 'hello');
  kept.set(KEYS.backup, 'goodbye');
  game.newGame({ seed: 5, lease: 'fair', name: 'Testwick' });
  expect(kept.get(KEYS.damaged)).toBe('hello');
  // One that opens is only an older game, and there's a place for that already.
  const last = kept.get(KEYS.save);
  game.newGame({ seed: 6, lease: 'fair', name: 'Testham' });
  expect(kept.get(KEYS.damaged)).toBe('hello');
  expect(kept.get(KEYS.backup)).toBe(last);
});

test('knows when the browser won’t keep anything, and when it will again', () => {
  expect(game.saveFailed).toBe(false);
  const { setItem } = localStorage;
  localStorage.setItem = () => {
    throw new Error('Full.');
  };
  expect(game.save()).toBe(false);
  expect(game.saveFailed).toBe(true);
  localStorage.setItem = setItem;
  expect(game.save()).toBe(true);
  expect(game.saveFailed).toBe(false);
});
