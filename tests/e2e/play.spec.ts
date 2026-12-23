import { expect, test } from '@playwright/test';
import { dispatch, pay, toward } from '../../src/sim';
import { game, stock } from '../unit/helpers';
import { begin, colony, overflow, resume, skip, spot, state, watchConsole } from './helpers';

// The core loop, played through the interface: build, staff, set terms, live through a season, save and come back.

test('builds, staffs, passes a season, saves and comes back', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  await begin(page);
  await expect(page.locator('.when')).toContainText('Spring 1');
  await expect(page.getByText('The clock hasn’t started')).toBeVisible();

  // Build a fishery. The bar says what it would make there before anybody pays for it.
  await page.getByRole('button', { name: /Build a fishery/ }).click();
  const at = await spot(page);
  await page.mouse.move(...at);
  await expect(page.locator('.build-bar')).toContainText(/Would make [\d.]+ fish a day/);
  await page.screenshot({ path: 'test-results/screens/placing-1280.png' });
  await page.mouse.click(...at);
  await expect(page.getByTestId('coin')).toHaveText('545');
  await page.mouse.click(...at);
  const file = page.getByRole('region', { name: 'Fishery' });
  await expect(file).toContainText('Being built');

  // The clock runs, and stops.
  await page.keyboard.press('Space');
  await expect(page.locator('.when')).not.toContainText('06:00');
  await page.keyboard.press('Space');
  await expect(page.getByText('Paused')).toBeVisible();

  // The speeds look pressed when they are, with the pointer still on them.
  const speeds = page.getByRole('group', { name: 'Speed' });
  for (const name of ['Triple speed', 'Pause']) {
    const speed = speeds.getByRole('button', { name });
    await speed.click();
    await expect(speed).toHaveAttribute('aria-pressed', 'true');
    await expect(speed).toHaveCSS('background-color', 'rgb(34, 32, 43)');
  }
  await expect(page.getByText('Paused')).toBeVisible();

  // It opens, and settlers with nothing to do go and work in it.
  await skip(page, 4);
  await expect(file).toContainText('Working, 2 of 2 hands');
  await page.screenshot({ path: 'test-results/screens/file-1280.png' });

  // One hand fewer, then a particular somebody somewhere in particular.
  await page.getByRole('navigation', { name: 'Pages' }).getByRole('button', { name: 'People' }).click();
  await page.getByRole('button', { name: 'Hands at the fishery: less' }).click();
  await expect(page.locator('.works li', { hasText: 'Fishery' })).toContainText('Working, 1 of 1 hand');
  await page.getByRole('button', { name: 'Settlers', exact: true }).click();
  await page.locator('.folk button', { hasText: 'Nothing to do' }).first().click();
  await page.getByLabel('Change job').selectOption({ label: 'Fishery, 1 of 2' });
  expect(await page.evaluate(() => {
    const { buildings, settlers } = window.freehold.game.sim!.s;
    return settlers.filter((p) => p.job === buildings.find((b) => b.what === 'fishery')!.id).length;
  })).toBe(2);
  await page.getByRole('navigation', { name: 'Pages' }).getByRole('button', { name: 'People' }).click();
  await page.getByRole('button', { name: 'Wages: more' }).click();
  await expect(page.locator('.terms')).toContainText('5.5 a day');
  await page.screenshot({ path: 'test-results/screens/people-1280.png' });

  // A season goes by. People have been paid and fed, and the board has changed with it.
  await skip(page, 10);
  await expect(page.locator('.when')).toContainText('Summer');
  await expect(page.locator('html')).toHaveAttribute('data-season', '1');
  const lived = await page.evaluate(() => {
    const { ledger, flows, settlers } = window.freehold.game.sim!.s;
    return { wages: ledger.past.at(-1)?.book.wages ?? 0, caught: flows.fish.made, people: settlers.length };
  });
  expect(lived.wages).toBeLessThan(0);
  expect(lived.caught).toBeGreaterThan(0);
  expect(lived.people).toBeGreaterThanOrEqual(8);

  // Saved, closed, opened again: not a hair out of place.
  const before = await colony(page);
  await page.getByRole('button', { name: 'Settings and saving' }).click();
  await page.getByRole('button', { name: 'Save and quit' }).click();
  await page.reload();
  await page.getByRole('button', { name: /Continue.*Testwater/ }).click();
  await expect(page.getByTestId('coin')).toBeVisible();
  expect(await colony(page)).toBe(before);
  expect(errors, 'console errors').toEqual([]);
});

test('buys its way to a mountain, when nothing in the lease will take a mine', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  const sim = game(3);
  sim.s.rank = 2;
  pay(sim, 'market', 2000);
  stock(sim, { timber: 60, stone: 60 });
  await resume(page, sim);
  await page.getByRole('button', { name: 'Materials' }).click();
  const card = page.locator('.deed', { hasText: 'Iron mine' });
  await expect(card).toContainText('Nothing on your land will do yet');
  await card.getByRole('button', { name: /Build an iron mine/ }).click();
  const bar = page.locator('.build-bar');
  await expect(bar).toContainText('The nearest ground that would is 2 deeds away');
  await page.screenshot({ path: 'test-results/screens/deeds-1280.png' });

  // Press the star, then the button. Pressing the ground alone buys nothing.
  for (const says of ['This is on the way, though', 'It would do, but it isn’t in your lease']) {
    const { at } = toward(sim, 'mine')!;
    const box = (await page.locator(`.marks [data-sale="${at}"]`).boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.move(0, 0);
    await expect(bar).toContainText(says);
    expect((await state(page)).land[at]!.own).toBe(false);
    await bar.getByRole('button', { name: /Buy the deed/ }).click();
    dispatch(sim, { t: 'deed', at });
    expect((await state(page)).land[at]!.own).toBe(true);
  }
  await expect(bar).toContainText(/Would make [\d.]+ iron ore a day/);
  await bar.getByRole('button', { name: 'Build here' }).click();
  expect((await state(page)).buildings.map((b) => b.what)).toContain('mine');
  expect(errors, 'console errors').toEqual([]);
});

test('plays from the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  await begin(page);
  await page.getByRole('application').focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('region', { name: 'Hall' })).toBeVisible();
  await page.keyboard.press('Escape');
  await page.keyboard.press('p');
  await expect(page.getByRole('heading', { name: 'People' })).toBeVisible();
  // Whatever has the focus gets a white ring as well as a dark one, though it may have a shadow of its own.
  const strip = page.locator('.goal-strip');
  await strip.focus();
  await expect(strip).toHaveCSS('box-shadow', 'rgb(255, 255, 255) 0px 0px 0px 2px');
  await page.keyboard.press('?');
  const dialog = page.getByRole('dialog', { name: 'How it works' });
  await expect(dialog).toBeVisible();
  // The clock doesn't run behind a dialog, and Tab doesn't leave it.
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  expect(errors, 'console errors').toEqual([]);
});

// The last is on its side.
for (const [width, height] of [[375, 812], [320, 568], [800, 360]] as const) {
  test.describe(`on a phone ${width} wide`, () => {
    test.use({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

    test('builds with two taps', async ({ page }) => {
      const errors = watchConsole(page);
      await begin(page);
      const tabs = page.getByRole('navigation', { name: 'Pages' });
      await tabs.getByRole('button', { name: 'Build' }).tap();
      expect(await overflow(page), 'the Build page is wider than the screen').toBeLessThanOrEqual(0);
      await page.screenshot({ path: `test-results/screens/build-${width}.png` });
      await page.getByRole('button', { name: /Build a fishery/ }).tap();
      await page.touchscreen.tap(...(await spot(page)));
      await page.screenshot({ path: `test-results/screens/placing-${width}.png` });
      await expect(page.getByTestId('coin')).toHaveText('600');
      await page.getByRole('button', { name: 'Build here' }).tap();
      await expect(page.getByTestId('coin')).toHaveText('545');
      await skip(page, 4);
      await tabs.getByRole('button', { name: 'People' }).tap();
      await expect(page.locator('.works li', { hasText: 'Fishery' })).toContainText('Working, 2 of 2 hands');
      expect(await overflow(page), 'the People page is wider than the screen').toBeLessThanOrEqual(0);
      await page.screenshot({ path: `test-results/screens/people-${width}.png`, fullPage: true });
      await tabs.getByRole('button', { name: 'Map' }).tap();
      await expect(page.locator('.map-stage')).toBeVisible();
      // A phone washes what you tap in its own colour, all over the island, unless it's told not to.
      await expect(page.locator('.map-stage')).toHaveCSS('-webkit-tap-highlight-color', 'rgba(0, 0, 0, 0)');
      await page.screenshot({ path: `test-results/screens/map-${width}.png` });
      expect(errors, 'console errors').toEqual([]);
    });
  });
}

test('opens the backup when the save is damaged, and says so when both are', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await begin(page, 'Mendham');
  await page.evaluate(() => {
    window.freehold.game.save();
    // With no game running, closing the page won't write a good save over this.
    window.freehold.game.sim = null;
    localStorage.setItem('freehold.save.backup', localStorage.getItem('freehold.save')!);
    localStorage.setItem('freehold.save', '{"game":"freehold","v":1,"state":{"coin":"lots"}}');
  });
  await page.reload();
  await expect(page.locator('.lid .error')).toContainText('older copy');
  await page.getByRole('button', { name: /Continue.*Mendham/ }).click();
  await expect(page.getByTestId('coin')).toHaveText('600');
  // The damaged one is put by, in case somebody can mend it.
  expect(await page.evaluate(() => localStorage.getItem('freehold.save.damaged'))).toContain('lots');

  await page.evaluate(() => {
    window.freehold.game.sim = null;
    for (const k of ['freehold.save', 'freehold.save.backup']) localStorage.setItem(k, 'not a save at all');
  });
  await page.reload();
  await expect(page.locator('.lid .error')).toBeVisible();
  await expect(page.getByRole('button', { name: /Continue/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'New game' }).click();
  await expect(page.getByTestId('coin')).toHaveText('600');
});
