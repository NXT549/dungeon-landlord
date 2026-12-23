import { expect, test } from '@playwright/test';
import { overflow, shoot, watchConsole } from './helpers';

// Smoke test against the built game, served from a sub-folder (see playwright.config.ts).

for (const [width, height] of [[1280, 800], [375, 812], [320, 568]] as const) {
  test(`boots at ${width} wide`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors = watchConsole(page);
    await page.goto('./?debug=1');
    await expect(page.getByRole('heading', { name: 'Freehold' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'New game' })).toBeVisible();
    // The smallest screens have room for the lid and nothing else.
    if (height > 600) await expect(page.locator('.title-screen .land canvas').first()).toBeVisible();
    // Everybody who's on the lid turns up for the picture.
    await expect(page.locator('.lid image')).toHaveCount(5);
    expect(await overflow(page), 'wider than the screen').toBeLessThanOrEqual(0);
    await shoot(page, `title-${width}`);
    expect(errors, 'console errors').toEqual([]);
  });
}
