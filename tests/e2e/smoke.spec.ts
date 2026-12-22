import { expect, test, type Page } from '@playwright/test';

// Smoke test against the built game, served from a sub-folder (see playwright.config.ts).
// It plays the first few taps for real, then fills the game in from the console to visit every screen,
// checks that nothing is wider than the screen or went to the console, and leaves screenshots in
// test-results/screens/ for a human to look at.

/** The bits of window.dungeon (exposed with ?debug=1) these tests touch. */
interface Debug {
  dungeon: {
    game: { sim: { s: { run: { gold: number; earned: number; owned: Record<string, number>; regions: string[] }; meta: { crowns: number } } } };
  };
}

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

/** Controls that are cut off by the right edge of the screen, which scrollWidth can miss inside a scroller. */
const clipped = (page: Page): Promise<string[]> =>
  page.evaluate(() => {
    const width = window.visualViewport?.width ?? window.innerWidth;
    return [...document.querySelectorAll('.topbar button, .bottom-tabs button, .layers .layer, .inn button, .modal button')]
      .filter((el) => el.getBoundingClientRect().right > width + 1)
      .map((el) => `${el.className}: ${el.textContent?.trim().slice(0, 40)}`);
  });

async function fits(page: Page, what: string): Promise<void> {
  expect(await overflow(page), `${what} is wider than the screen`).toBeLessThanOrEqual(0);
  expect(await clipped(page), `${what} has controls off the side`).toEqual([]);
  await expect(page.locator('.panel-error')).toHaveCount(0);
}

const shot = (page: Page, name: string): Promise<Buffer> => page.screenshot({ path: `test-results/screens/${name}.png` });
const gold = (page: Page): Promise<number> => page.evaluate(() => (window as unknown as Debug).dungeon.game.sim.s.run.gold);
const ales = (page: Page): Promise<number> => page.evaluate(() => (window as unknown as Debug).dungeon.game.sim.s.run.owned['ale'] ?? 0);

async function startNewGame(page: Page): Promise<void> {
  await page.goto('./?debug=1');
  await expect(page.getByRole('heading', { name: 'Dungeon Landlord' })).toBeVisible();
  await fits(page, 'the title screen');
  await page.getByRole('button', { name: 'New game' }).click();
  // The Windows exe hands its save copy to every new browser profile, so a later test can find the
  // last test's game waiting. Start over anyway.
  const restart = page.getByRole('dialog', { name: 'Start a new game?' });
  await expect(page.locator('.biz').first().or(restart)).toBeVisible();
  if (await restart.isVisible()) await restart.getByRole('button', { name: 'Start again' }).click();
  await expect(page.locator('.biz').first()).toBeVisible();
}

/** Pours ale until there's enough for a second tap, and buys it. */
async function firstMinute(page: Page, press: () => Promise<void>): Promise<void> {
  const tap = page.getByRole('button', { name: /: Ale Tap, you own/ });
  await expect(tap).toBeVisible();
  await expect
    .poll(
      async () => {
        await press();
        return gold(page);
      },
      { timeout: 90_000, intervals: [500] },
    )
    .toBeGreaterThanOrEqual(11);
  await page.locator('.biz .buy').first().click();
  await expect.poll(() => ales(page)).toBe(2);
}

/** Enough of everything that every tab has opened. */
async function fillTheGame(page: Page): Promise<void> {
  await page.evaluate(() => {
    const { s } = (window as unknown as Debug).dungeon.game.sim;
    s.run.gold = 3e21;
    s.run.earned = 3e25;
    Object.assign(s.run.owned, { ale: 120, stew: 100, rooms: 60, stage: 50, market: 30, smithy: 25, knight: 50, rogue: 25, cellar: 10, mushrooms: 5 });
    s.run.regions = ['pondside', 'butterby'];
    s.meta.crowns = 120;
  });
  // Tabs open on the next whole second of game time.
  await expect(page.getByRole('button', { name: /Rivals/ }).first()).toBeVisible();
}

/** Every district, the map, the throne, help and settings. */
async function visitEverything(page: Page, size: string, tabs: string): Promise<void> {
  for (const name of ['Inn', 'Town', 'Guild', 'Dungeon', 'Rivals']) {
    await page.locator(tabs, { hasText: name }).click();
    await fits(page, `the ${name} screen`);
    await shot(page, `${size}-${name.toLowerCase()}`);
  }
  await page.getByRole('button', { name: /^The throne/ }).click();
  const throne = page.getByRole('dialog', { name: 'The throne' });
  for (const name of ['Abdicate', 'Perks', 'Records']) {
    await throne.getByRole('group', { name: 'Throne pages' }).getByRole('button', { name }).click();
    await fits(page, `the throne's ${name} page`);
    await shot(page, `${size}-throne-${name.toLowerCase()}`);
  }
  await page.keyboard.press('Escape');
  for (const name of ['Help', 'Settings']) {
    await page.getByRole('button', { name, exact: true }).click();
    await fits(page, name);
    await shot(page, `${size}-${name.toLowerCase()}`);
    await page.keyboard.press('Escape');
  }
}

test('desktop: first purchase, every screen, abdicate, reload', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  await startNewGame(page);
  await firstMinute(page, () => page.keyboard.press('1'));
  await fillTheGame(page);
  await visitEverything(page, 'desktop', '.layers .layer');

  await page.getByRole('button', { name: /^The throne/ }).click();
  const throne = page.getByRole('dialog', { name: 'The throne' });
  await throne.getByRole('group', { name: 'Throne pages' }).getByRole('button', { name: 'Abdicate' }).click();
  await throne.locator('.btn-danger').click();
  await page.getByRole('dialog', { name: 'Abdicate?' }).getByRole('button', { name: 'Abdicate' }).click();
  await expect(throne.locator('.perk').first()).toBeVisible();
  const staff = throne.getByRole('button', { name: /^The Staff Stay On/ });
  await staff.click();
  await expect(staff).toHaveClass(/owned/);
  await page.keyboard.press('Escape');

  // The music has its own switch.
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByLabel('Music', { exact: true }).uncheck();
  await expect(page.getByLabel('Music volume')).toBeDisabled();
  await expect(page.getByLabel('Sound effects')).toBeChecked();
  await page.keyboard.press('Escape');

  // The save and the settings survive a reload.
  await page.reload();
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await expect(page.getByLabel('Music', { exact: true })).not.toBeChecked();
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.manager.hired').first()).toBeVisible();

  expect(errors, 'console errors').toEqual([]);
});

test.describe('phone', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test('phone: first purchase by touch, every screen and the map', async ({ page }) => {
    const errors = watchConsole(page);
    await startNewGame(page);
    // Forced: the icon bobs for as long as it’s waiting, so it never counts as holding still.
    await firstMinute(page, () => page.locator('.biz-icon').first().tap({ force: true }));
    await shot(page, 'phone-start');
    await fillTheGame(page);
    await visitEverything(page, 'phone', '.bottom-tabs button');
    await page.locator('.bottom-tabs button', { hasText: 'Map' }).tap();
    await fits(page, 'the map');
    await shot(page, 'phone-map');
    await page.getByRole('button', { name: 'Kingdom' }).tap();
    // The whole map is wider than a phone: it scrolls sideways, without widening the page.
    const spare = () => page.locator('.map-scroll').evaluate((el) => el.scrollWidth - el.clientWidth);
    await expect.poll(spare).toBeGreaterThan(100);
    await fits(page, 'the kingdom');
    // Let the camera finish gliding out.
    await page.waitForTimeout(900);
    await shot(page, 'phone-kingdom');
    expect(errors, 'console errors').toEqual([]);
  });
});

test.describe('small phone', () => {
  test.use({ viewport: { width: 320, height: 568 }, hasTouch: true, isMobile: true });

  test('small phone: nothing hangs off the side', async ({ page }) => {
    const errors = watchConsole(page);
    await startNewGame(page);
    await fillTheGame(page);
    await visitEverything(page, 'small', '.bottom-tabs button');
    expect(errors, 'console errors').toEqual([]);
  });
});
