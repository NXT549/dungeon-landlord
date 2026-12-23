import { expect, test } from '@playwright/test';
import { overflow, watchConsole } from './helpers';

// Smoke test against the built game, served from a sub-folder (see playwright.config.ts).

for (const [width, height] of [[1280, 800], [375, 812], [320, 568]] as const) {
  test(`boots at ${width} wide`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors = watchConsole(page);
    await page.goto('./');
    await expect(page.getByRole('heading', { name: 'Freehold' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'New game' })).toBeVisible();
    // The smallest screens have room for the lid and nothing else.
    if (height > 600) await expect(page.locator('.title-screen .map svg').first()).toBeVisible();
    expect(await overflow(page), 'wider than the screen').toBeLessThanOrEqual(0);
    await page.screenshot({ path: `test-results/screens/title-${width}.png` });
    expect(errors, 'console errors').toEqual([]);
  });
}
