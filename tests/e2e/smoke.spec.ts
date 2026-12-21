import { expect, test, type Page } from '@playwright/test';

// Smoke test against the built game, served from a sub-folder (see playwright.config.ts).
// It starts a new game, builds a trap, lets a party in, waits for the raid to finish, checks that
// nothing went to the console, and leaves screenshots in test-results/screens/ for a human to look at.

/** The bits of window.dungeon (exposed with ?debug=1) these tests read. */
interface Debug {
  dungeon: { game: { sim: { s: { run: { gold: number; stats: Record<string, number>; floors: { rooms: { fix: string | null }[] }[] } } } } };
}

const MAP_W = 960;
const STREET_H = 88;
const ROOM = { w: 192, h: 128 };

function watchConsole(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/** Screen position of a room's centre on the Phaser map, whatever size the map is shown at. */
async function roomPoint(page: Page, col: number, row: number): Promise<{ x: number; y: number }> {
  const box = await page.locator('.map canvas').boundingBox();
  if (!box) throw new Error('The map has no size.');
  const s = box.width / MAP_W;
  return { x: box.x + (col + 0.5) * ROOM.w * s, y: box.y + (STREET_H + (row + 0.5) * ROOM.h) * s };
}

const raids = (page: Page): Promise<number> => page.evaluate(() => (window as unknown as Debug).dungeon.game.sim.s.run.stats['raids'] ?? 0);
const fixAt = (page: Page, cell: number): Promise<string | null> =>
  page.evaluate((c) => (window as unknown as Debug).dungeon.game.sim.s.run.floors[0]!.rooms[c]!.fix, cell);

/**
 * How far the page sticks out past the screen. A phone browser widens its layout to fit anything that
 * sticks out, so innerWidth grows with it; the visual viewport stays the size of the screen.
 */
const overflow = (page: Page): Promise<number> =>
  page.evaluate(() => document.documentElement.scrollWidth - (window.visualViewport?.width ?? window.innerWidth));

async function startNewGame(page: Page): Promise<void> {
  await page.goto('./?debug=1');
  await expect(page.getByRole('heading', { name: 'Dungeon Landlord' })).toBeVisible();
  expect(await overflow(page), 'title screen wider than the screen').toBeLessThanOrEqual(0);
  await page.getByRole('button', { name: 'New game' }).click();
  // The Windows exe hands its save copy to every new browser profile, so a later test can find the
  // last test's game waiting. Start over anyway.
  const restart = page.getByRole('dialog', { name: 'Start a new game?' });
  await expect(page.locator('.map canvas').or(restart)).toBeVisible();
  if (await restart.isVisible()) await restart.getByRole('button', { name: 'Start again' }).click();
  await expect(page.locator('.map canvas')).toBeVisible();
  // Give Phaser a moment to draw its first frame.
  await page.waitForTimeout(500);
}

/** Builds a Spike Pit in the room at column 1, row 1 of B1, which is on the starting path. */
async function buildSpikes(page: Page, tap: (x: number, y: number) => Promise<void>): Promise<void> {
  const before = await page.evaluate(() => (window as unknown as Debug).dungeon.game.sim.s.run.gold);
  await page.locator('.fixture-card', { hasText: 'Spike Pit' }).click();
  const p = await roomPoint(page, 1, 1);
  await tap(p.x, p.y);
  await expect.poll(() => fixAt(page, 1 * 5 + 1)).toBe('spikes');
  const after = await page.evaluate(() => (window as unknown as Debug).dungeon.game.sim.s.run.gold);
  expect(after).toBeLessThan(before);
}

async function runRaid(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Open gates' }).click();
  // A first party takes 20 to 60 seconds of game time at 1×.
  await expect.poll(() => raids(page), { timeout: 120_000, intervals: [1000] }).toBeGreaterThan(0);
}

test('desktop: build a trap, run a raid, no console errors', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  await startNewGame(page);
  await buildSpikes(page, (x, y) => page.mouse.click(x, y));
  await page.keyboard.press('Escape');
  await runRaid(page);
  await expect(page.locator('.log-list li').first()).toBeVisible();
  await page.screenshot({ path: 'test-results/screens/desktop.png' });

  // Every tab that has unlocked opens without breaking anything.
  for (const tab of await page.locator('.tab').all()) {
    await tab.click();
    await expect(page.locator('.panel-error')).toHaveCount(0);
  }

  // The save survives a reload.
  await page.waitForTimeout(500);
  await page.reload();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect.poll(() => fixAt(page, 6)).toBe('spikes');

  expect(errors, 'console errors').toEqual([]);
});

test.describe('phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test('phone: build a trap by touch, run a raid, no console errors', async ({ page }) => {
    const errors = watchConsole(page);
    await startNewGame(page);
    await buildSpikes(page, (x, y) => page.touchscreen.tap(x, y));
    await runRaid(page);
    await page.screenshot({ path: 'test-results/screens/phone.png' });

    // The phone layout has a Log tab instead of the log under the map.
    await page.locator('.tab', { hasText: 'Log' }).tap();
    await expect(page.locator('.log-list li').first()).toBeVisible();
    await page.screenshot({ path: 'test-results/screens/phone-log.png' });

    // Nothing should be wider than the screen.
    expect(await overflow(page), 'game screen wider than the screen').toBeLessThanOrEqual(0);

    expect(errors, 'console errors').toEqual([]);
  });
});
