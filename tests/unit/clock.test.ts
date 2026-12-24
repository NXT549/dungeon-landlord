import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { game } from '../../src/app/game';
import { pushModal } from '../../src/app/modals';
import { KEYS } from '../../src/app/storage';
import { B } from '../../src/data';
import { readRecords, step } from '../../src/sim';

// The clock that moves a game on in the browser, with its frames and timers stood in for, so that a minute takes no time.

/** How long this browser takes over a frame. */
let frame = 16;
/** What the page was asked to listen out for. */
const heard: Record<string, (e: object) => void> = {};
/** What the browser is keeping. */
const kept = new Map<string, string>();
const wait = (ms: number): unknown => vi.advanceTimersByTime(ms);
const hours = (): number => game.sim!.s.tick;

beforeAll(() => {
  vi.useFakeTimers();
  vi.stubGlobal('document', { visibilityState: 'visible', addEventListener: () => undefined });
  vi.stubGlobal('addEventListener', (what: string, then: (e: object) => void) => void (heard[what] = then));
  vi.stubGlobal('localStorage', { getItem: (k: string) => kept.get(k) ?? null, setItem: (k: string, v: string) => void kept.set(k, v), removeItem: (k: string) => void kept.delete(k) });
  vi.stubGlobal('requestAnimationFrame', (draw: (t: number) => void) => setTimeout(() => draw(performance.now()), frame));
});
beforeEach(() => {
  frame = 16;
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
  // Give or take whatever's waiting for the next frame.
  expect(Math.abs(hours() - start - 20 * B.TPS * speed)).toBeLessThanOrEqual(speed);
});

test('lives the same life however long the frames take', () => {
  const end = 30 * B.HOURS;
  const lives = [4, 16, 47, 130].map((ms) => {
    frame = ms;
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
  frame = 60 * 60_000;
  wait(frame + 100);
  // Half a second is the most that any frame counts for.
  expect(hours() - at).toBeLessThanOrEqual((3 * B.TPS) / 2 + 3);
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
