import { expect, type Page } from '@playwright/test';
import type { game } from '../../src/app/game';
import type * as store from '../../src/app/store';

declare global {
  interface Window {
    /** What ?debug=1 leaves lying about (see src/app/main.ts). */
    freehold: { game: typeof game } & typeof store;
  }
}

export function watchConsole(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/**
 * How far the page sticks out past the screen. A phone browser widens its layout to fit anything that
 * sticks out, so innerWidth grows with it; the visual viewport stays the size of the screen.
 */
export const overflow = (page: Page): Promise<number> =>
  page.evaluate(() => document.documentElement.scrollWidth - (window.visualViewport?.width ?? window.innerWidth));

/** Fills in the lid of the box and starts. Everybody who tests gets the same island. */
export async function begin(page: Page, name = 'Testwater'): Promise<void> {
  await page.goto('./?debug=1');
  await page.getByLabel('Colony').fill(name);
  await page.getByLabel('Island').fill('1');
  await page.getByLabel('Island').blur();
  await page.getByRole('button', { name: 'New game' }).click();
  await expect(page.getByTestId('coin')).toHaveText('600');
}

/** Lives through some days all at once. */
export const skip = (page: Page, days: number): Promise<void> => page.evaluate((n) => window.freehold.game.skip(n), days);

/** The whole colony, as it would be saved. */
export const colony = (page: Page): Promise<string> => page.evaluate(() => JSON.stringify(window.freehold.game.sim!.s));

/** The middle of the nth place that the pencil marks say would do for what's in hand. */
export async function spot(page: Page, n = 0): Promise<[x: number, y: number]> {
  const box = (await page.locator('.marks [data-at]').nth(n).boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2];
}
