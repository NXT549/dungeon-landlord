import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest';
import { game } from '../../src/app/game';
import { pushModal } from '../../src/app/modals';
import { B } from '../../src/data';
import { step } from '../../src/sim';

// The clock that moves a game on in the browser, with its frames and timers stood in for, so that a minute takes no time.

/** How long this browser takes over a frame. */
let frame = 16;
const wait = (ms: number): unknown => vi.advanceTimersByTime(ms);
const hours = (): number => game.sim!.s.tick;

beforeAll(() => {
  vi.useFakeTimers();
  vi.stubGlobal('document', { visibilityState: 'visible', addEventListener: () => undefined });
  vi.stubGlobal('addEventListener', () => undefined);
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
