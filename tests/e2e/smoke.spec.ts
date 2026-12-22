import { expect, test, type Page } from '@playwright/test';

// Smoke test against the built game, served from a sub-folder (see playwright.config.ts).

function watchConsole(page: Page): string[] {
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
const overflow = (page: Page): Promise<number> =>
  page.evaluate(() => document.documentElement.scrollWidth - (window.visualViewport?.width ?? window.innerWidth));

for (const [width, height] of [[1280, 800], [375, 812], [320, 568]] as const) {
  test(`boots at ${width} wide`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors = watchConsole(page);
    await page.goto('./');
    await expect(page.getByRole('heading', { name: 'Freehold' })).toBeVisible();
    expect(await overflow(page), 'wider than the screen').toBeLessThanOrEqual(0);
    await page.screenshot({ path: `test-results/screens/cover-${width}.png` });
    expect(errors, 'console errors').toEqual([]);
  });
}
