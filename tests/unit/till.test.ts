import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { game } from '../../src/app/game';
import { ui } from '../../src/app/store';
import { closeSeason, pay } from '../../src/sim';
import { byAsking, look } from '../../src/ui/till';

vi.mock('../../src/render/art', () => ({ portraitUrl: () => '', sitFor: () => Promise.resolve() }));

// What gets rung up beside the purse, and what doesn't.

const rung = (): [string, number][] => ui.rung.map((r) => [r.on, r.n]);

beforeAll(() => {
  vi.useFakeTimers();
  vi.stubGlobal('document', { visibilityState: 'visible', addEventListener: () => undefined, querySelector: () => null });
  vi.stubGlobal('addEventListener', () => undefined);
  vi.stubGlobal('requestAnimationFrame', () => 0);
  vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => undefined, removeItem: () => undefined });
});
beforeEach(() => {
  ui.rung = [];
  game.newGame({ seed: 4, lease: 'fair', name: 'Test' });
  look();
});
afterAll(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('rings up what comes all at once, and not what trickles in', () => {
  const sim = game.sim!;
  pay(sim, 'shop', 3);
  pay(sim, 'rent', 9);
  pay(sim, 'wages', -14);
  look();
  expect(rung()).toEqual([]);
  pay(sim, 'contracts', 240);
  look();
  expect(rung()).toEqual([['contracts', 240]]);
  // The same thing again adds to it, and it's gone when everybody's had a look.
  vi.advanceTimersByTime(1000);
  pay(sim, 'contracts', 60);
  look();
  expect(rung()).toEqual([['contracts', 300]]);
  vi.advanceTimersByTime(3000);
  look();
  expect(rung()).toEqual([]);
});

test('rings up anything at all if you did it yourself', () => {
  const sim = game.sim!;
  // What came in before that is nothing to do with it.
  pay(sim, 'market', 400);
  byAsking(() => pay(sim, 'market', 16));
  expect(rung()).toEqual([['market', 16]]);
  byAsking(() => pay(sim, 'goods', -30));
  expect(rung()).toEqual([['market', 16], ['goods', -30]]);
  // There's room for two.
  byAsking(() => pay(sim, 'building', -80));
  expect(rung()).toEqual([['goods', -30], ['building', -80]]);
  // And nothing for pressing something that costs nothing.
  vi.advanceTimersByTime(3000);
  byAsking(() => undefined);
  expect(rung()).toEqual([]);
});

test('counts what came in on either side of a season’s end', () => {
  const sim = game.sim!;
  pay(sim, 'caravans', 100);
  look();
  vi.advanceTimersByTime(3000);
  pay(sim, 'caravans', 40);
  closeSeason(sim, 0, 0);
  pay(sim, 'caravans', 5);
  look();
  expect(rung()).toEqual([['caravans', 45]]);
});

test('has nothing to say about somebody else’s money', () => {
  pay(game.sim!, 'contracts', 500);
  game.newGame({ seed: 5, lease: 'fair', name: 'Another' });
  look();
  expect(rung()).toEqual([]);
  pay(game.sim!, 'losses', -25);
  look();
  expect(rung()).toEqual([['losses', -25]]);
});

test('tells what came in apart from what went out, even for the same thing', () => {
  const sim = game.sim!;
  pay(sim, 'callers', 50);
  look();
  pay(sim, 'callers', -20);
  look();
  expect(rung()).toEqual([['callers', 50], ['callers', -20]]);
});
