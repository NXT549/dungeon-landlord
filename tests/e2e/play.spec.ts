import { expect, test, type Page } from '@playwright/test';
import { alerts, dispatch, pay, toward } from '../../src/sim';
import { game, stock } from '../unit/helpers';
import { begin, colony, handy, overflow, partOf, resume, shoot, skip, spot, state, turnTo, village, watchConsole } from './helpers';

// The core loop, played through the interface: build, staff, set terms, live through a season, save and come back.

/** How many people work at the fishery. */
const fishing = (page: Page): Promise<number> =>
  page.evaluate(() => {
    const { buildings, settlers } = window.freehold.game.sim!.s;
    return settlers.filter((p) => p.job === buildings.find((b) => b.what === 'fishery')!.id).length;
  });

test('builds, staffs, passes a season, saves and comes back', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  await begin(page);
  const when = page.locator('.when');
  await expect(when).toContainText('Spring 1');
  await expect(when).toContainText('Paused');

  // Build a fishery, which is what the steward has in mind, so it's open. The bar says what it would make there before anybody pays.
  await page.getByRole('button', { name: 'Build a fishery' }).click();
  const at = await spot(page);
  await page.mouse.move(...at);
  await expect(page.locator('.build-bar')).toContainText(/Would make [\d.]+ fish a day/);
  await shoot(page, 'placing-1280');
  await page.mouse.click(...at);
  await expect(page.getByTestId('coin')).toHaveText('545');
  await page.mouse.click(...at);
  const file = page.getByRole('region', { name: 'Fishery' });
  await expect(file).toContainText('Being built');

  // Nothing happens until somebody starts the clock, and the board says so. Then it runs, and stops.
  await expect(page.locator('.message')).toContainText('Start the clock');
  const clock = page.getByRole('group', { name: 'Clock' });
  const { tick } = await state(page);
  await page.keyboard.press('Space');
  await expect(clock.getByRole('button', { name: 'Pause' })).toBeVisible();
  await expect.poll(async () => (await state(page)).tick).toBeGreaterThan(tick);
  await expect(page.locator('.message')).not.toContainText('Start the clock');
  await page.keyboard.press('Space');
  await expect(when).toContainText('Paused');

  // One button says how fast, and goes round. It doesn't start a clock that's stopped. A number does.
  for (const speed of ['normal', 'double', 'triple']) await clock.getByRole('button', { name: `Speed: ${speed}` }).click();
  await expect(clock.getByRole('button', { name: 'Speed: normal' })).toBeVisible();
  await expect(when).toContainText('Paused');
  await page.keyboard.press('3');
  await expect(clock.getByRole('button', { name: 'Speed: triple' })).toBeVisible();
  await clock.getByRole('button', { name: 'Pause' }).click();
  await expect(clock.getByRole('button', { name: 'Start the clock' })).toBeVisible();

  // It opens, and settlers with nothing to do go and work in it.
  await skip(page, 4);
  await expect(file).toContainText('Working, 2 of 2 hands');
  await shoot(page, 'file-1280');

  // One hand fewer, then a particular somebody somewhere in particular.
  await turnTo(page, 'People');
  const row = page.locator('.works li', { hasText: 'Fishery' });
  await expect(row.locator('output')).toHaveText('2');
  await page.getByRole('button', { name: 'Hands at the fishery: less' }).click();
  await page.getByRole('button', { name: 'Hands at the fishery: less' }).click();
  await expect(row.locator('small')).toHaveText('Closed');
  await page.getByRole('button', { name: 'Hands at the fishery: more' }).click();
  await expect(row.locator('output')).toHaveText('1');
  // A place that's getting on with it has nothing said about it.
  await expect(row.locator('small')).toHaveCount(0);
  expect(await fishing(page)).toBe(1);
  await partOf(page, 'Settlers');
  await page.locator('.folk button', { hasText: 'Nothing to do' }).first().click();
  await page.getByLabel('Change job').selectOption({ label: 'Fishery, 1 of 2' });
  expect(await fishing(page)).toBe(2);
  await turnTo(page, 'People');
  await partOf(page, 'Terms');
  await page.getByRole('button', { name: 'Wages: more' }).click();
  await expect(page.locator('.terms')).toContainText('5.5 a day');
  await shoot(page, 'terms-1280');

  // A season goes by. People have been paid and fed, and the board has changed with it.
  await skip(page, 10);
  await expect(when).toContainText('Summer');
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
  await page.getByRole('button', { name: 'Settings and help' }).click();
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
  await card.getByRole('button', { name: /^Iron mine/ }).click();
  await expect(card).toContainText('Nothing on your land will do yet');
  await card.getByRole('button', { name: 'Build an iron mine' }).click();
  const bar = page.locator('.build-bar');
  await expect(bar).toContainText('The nearest ground that would is 2 deeds away');
  await shoot(page, 'deeds-1280');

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

test('has an hour hand that goes round by itself, keeps time and stops when it should', async ({ page }) => {
  await resume(page, village());
  /** What the hand says, how far that is from the right time, and how long the clock's been going, all in hours. */
  const look = (): Promise<{ says: number; out: number; gone: number }> =>
    page.evaluate(() => {
      const { sim, frac } = window.freehold.game;
      const m = new DOMMatrix(getComputedStyle(document.querySelector('.dial > svg:nth-of-type(2)')!).transform);
      const says = ((Math.atan2(m.b, m.a) / Math.PI / 2 + 1) % 1) * 24;
      const out = Math.abs(says - ((sim!.s.tick % 24) + frac));
      return { says, out: Math.min(out, 24 - out), gone: sim!.s.tick };
    });
  const { gone: from } = await look();
  await page.keyboard.press('3');
  // Long enough to be nowhere near where it started, if it hadn't moved.
  await expect.poll(async () => (await look()).gone - from, { intervals: [50] }).toBeGreaterThan(9);
  expect((await look()).out).toBeLessThan(4);
  await page.keyboard.press('Space');
  await expect(page.locator('.when')).toContainText('Paused');
  const frames = (n: number): Promise<void> =>
    page.evaluate(async (n) => {
      for (let i = 0; i < n; i++) await new Promise(requestAnimationFrame);
    }, n);
  // A browser takes a frame or two to stop something that's moving by itself. After that it's stopped, and a dozen more would be hours.
  await frames(3);
  const { says, out } = await look();
  expect(out).toBeLessThan(4);
  await frames(12);
  expect((await look()).says).toBeCloseTo(says, 3);
  // Anybody who'd rather things kept still has no hand to watch.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => window.freehold.game.skip(1));
  await expect(page.locator('.dial > svg')).toHaveCount(2);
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
  const message = page.locator('.message li button');
  await expect(message).not.toHaveCSS('box-shadow', 'none');
  await message.focus();
  await expect(message).toHaveCSS('box-shadow', 'rgb(255, 255, 255) 0px 0px 0px 2px');
  await page.keyboard.press('?');
  const dialog = page.getByRole('dialog', { name: 'How it works' });
  await expect(dialog).toBeVisible();
  // The clock doesn't run behind a dialog, and Tab doesn't leave it.
  for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
  expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  // Escape gets out of a dialog wherever the keyboard is in it.
  await page.getByRole('button', { name: 'Settings and help' }).click();
  const settings = page.getByRole('dialog', { name: 'Settings' });
  for (const field of [settings.getByLabel('Keep the board still'), settings.getByLabel('Music: how loud'), settings.getByLabel('What the colony’s called')]) {
    await field.focus();
    await page.keyboard.press('Escape');
    await expect(settings).toBeHidden();
    await page.getByRole('button', { name: 'Settings and help' }).click();
  }
  // Nor does Tab get out of one after a click on nothing in particular, or on a button, whichever way it goes.
  const inside = (): Promise<boolean> => settings.evaluate((el) => el.contains(document.activeElement));
  for (const press of [() => settings.getByText('Settings', { exact: true }).click(), () => settings.getByRole('button', { name: 'How it works' }).focus(), () => settings.getByText('Save codes and backups').click()]) {
    for (const key of ['Shift+Tab', 'Tab']) {
      await press();
      await page.keyboard.press(key);
      expect(await inside(), key).toBe(true);
    }
  }
  const back = page.locator('.modal-back');
  await back.evaluate(() => (document.activeElement as HTMLElement).blur());
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab');
    expect(await inside()).toBe(true);
  }
  // M does without the sound, even from one of the sliders.
  await settings.getByLabel('Music: how loud').focus();
  await page.keyboard.press('m');
  await expect(settings.getByLabel('Not a sound')).toBeChecked();
  await expect(settings.getByLabel('Music')).toHaveCount(0);
  await page.keyboard.press('m');
  await expect(settings.getByLabel('Not a sound')).not.toBeChecked();
  await expect(settings.getByLabel('Sea and sheep: how loud')).toBeVisible();
  expect(errors, 'console errors').toEqual([]);
});

test('gives a dialog the keyboard from the moment it’s there', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await begin(page);
  await page.getByRole('button', { name: 'Start the clock' }).click();
  // Nobody's as quick as this, but a slow computer makes anybody quick.
  await page.evaluate(
    () =>
      new Promise<void>((done) => {
        new MutationObserver((_, watch) => {
          if (!document.querySelector('.modal')) return;
          watch.disconnect();
          for (const key of [' ', 'Escape']) document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
          done();
        }).observe(document.body, { childList: true, subtree: true });
        window.freehold.setUi({ modal: 'help' });
      }),
  );
  await expect(page.getByRole('dialog')).toHaveCount(0);
  // The dialog had the Space as well, so the clock's still going.
  expect(await page.evaluate(() => window.freehold.game.speed)).toBe(1);
});

test('says one thing at a time, and shows one thing at a time', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  const sim = village();
  await resume(page, sim);
  // The steward goes into something once. Turn the page and turn back, and it's a line, until it's pressed or he's asked about it.
  const steward = page.getByRole('region', { name: 'Your steward suggests' });
  const line = page.getByRole('button', { name: /^Your steward suggests: / });
  await expect(steward).toBeVisible();
  await turnTo(page, 'People');
  await turnTo(page, 'Build');
  await expect(steward).toHaveCount(0);
  await expect(line).toHaveAccessibleName('Your steward suggests: Weave 20 cloths');
  await line.click();
  await expect(steward).toBeVisible();

  // The one that matters most is on the board. The rest are behind it, and go back there once one's been chosen.
  const said = page.locator('.message li');
  const more = alerts(sim).length;
  expect(more).toBeGreaterThan(1);
  await expect(said).toHaveCount(1);
  await page.getByRole('button', { name: `${more} more` }).click();
  await expect(said).toHaveCount(more + 1);
  await shoot(page, 'messages-1280');
  await said.filter({ hasText: 'next charter' }).getByRole('button').click();
  await expect(said).toHaveCount(1);
  await expect(page.getByRole('button', { name: /Petition the Crown/ })).toBeVisible();

  await turnTo(page, 'Build');
  await expect(line).toBeVisible();
  await page.getByRole('button', { name: `${more} more` }).click();
  await said.filter({ hasText: 'Weave 20 cloths' }).getByRole('button').click();
  await expect(steward).toBeVisible();

  // Opening one thing in a list puts away whatever was open, and opening it again puts that away too.
  await turnTo(page, 'Trade');
  const open = page.locator('.ware.on');
  await expect(open).toHaveCount(0);
  for (const good of ['Grain', 'Cloth']) {
    await page.locator('.ware .row', { hasText: good }).click();
    await expect(open).toHaveCount(1);
    await expect(open).toContainText(good);
  }
  await open.locator('.row').click();
  await expect(open).toHaveCount(0);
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
      await shoot(page, `build-${width}`);
      await page.getByRole('button', { name: 'Build a fishery' }).tap();
      await page.touchscreen.tap(...(await spot(page)));
      await shoot(page, `placing-${width}`);
      await expect(page.getByTestId('coin')).toHaveText('600');
      await page.getByRole('button', { name: 'Build here' }).tap();
      await expect(page.getByTestId('coin')).toHaveText('545');
      await skip(page, 4);
      await tabs.getByRole('button', { name: 'People' }).tap();
      await expect(page.locator('.works li', { hasText: 'Fishery' }).locator('output')).toHaveText('2');
      expect(await fishing(page)).toBe(2);
      expect(await overflow(page), 'the People page is wider than the screen').toBeLessThanOrEqual(0);
      await shoot(page, `people-${width}`, true);
      await tabs.getByRole('button', { name: 'Map' }).tap();
      await expect(page.locator('.map-stage')).toBeVisible();
      // A phone washes what you tap in its own colour, all over the island, unless it's told not to.
      await expect(page.locator('.map-stage')).toHaveCSS('-webkit-tap-highlight-color', 'rgba(0, 0, 0, 0)');
      await shoot(page, `map-${width}`);
      expect(errors, 'console errors').toEqual([]);
    });
  });
}

test.describe('with a finger', () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

  test('builds as many as you like without going back for each, and buys what they’re short of', async ({ page }) => {
    const errors = watchConsole(page);
    const sim = village();
    stock(sim, { timber: 24 });
    await resume(page, sim);
    const before = sim.s.buildings.filter((b) => b.what === 'cottage').length;
    await turnTo(page, 'Build');
    await page.getByRole('group', { name: 'Kinds of building' }).getByRole('button', { name: 'Homes' }).tap();
    await page.getByRole('button', { name: /^Cottage/ }).tap();
    await page.getByRole('button', { name: 'Build a cottage' }).tap();
    const bar = page.locator('.build-bar');
    await expect(bar.getByRole('button', { name: 'Cancel' })).toBeVisible();
    // Ten timber each, so there's enough for two.
    for (const said of ['That’s one. Choose a hex for another.', 'You’re 6 timber short.']) {
      await page.touchscreen.tap(...(await handy(page)));
      await bar.getByRole('button', { name: 'Build here' }).tap();
      await expect(bar).toContainText(said);
    }
    await shoot(page, 'short-375');
    await expect(bar.getByRole('button', { name: /^Buy the rest/ })).toHaveText(/−\d+(\.\d)? marks$/);
    const poor = await state(page);
    await bar.getByRole('button', { name: /^Buy the rest/ }).tap();
    const stocked = await state(page);
    expect(stocked.stock.timber).toBeCloseTo(poor.stock.timber + 6, 6);
    expect(stocked.coin).toBeLessThan(poor.coin);
    await expect(bar).toContainText('That’s 2. Choose a hex for another.');
    await page.touchscreen.tap(...(await handy(page)));
    await bar.getByRole('button', { name: 'Build here' }).tap();
    await bar.getByRole('button', { name: 'Done' }).tap();
    await expect(bar).toHaveCount(0);
    expect((await state(page)).buildings.filter((b) => b.what === 'cottage')).toHaveLength(before + 3);
    expect(errors, 'console errors').toEqual([]);
  });
});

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
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByTestId('coin')).toHaveText('600');
});

test('stands aside for another window, and takes the game back when it’s asked to', async ({ page, context }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  await resume(page, village());
  const day = async (p: Page): Promise<number> => Math.floor((await state(p)).tick / 24);
  const start = await day(page);

  // The same game, opened again. This one has it now, so that one stops, and doesn't save over it.
  const other = await context.newPage();
  await other.goto('./?debug=1');
  await other.getByRole('button', { name: /Continue/ }).click();
  const aside = page.getByRole('dialog', { name: 'Open in another window' });
  await expect(aside).toBeVisible();
  await shoot(page, 'elsewhere-1280');
  await skip(other, 20);
  await other.evaluate(() => window.freehold.game.save());
  await page.evaluate(() => window.freehold.game.save());

  await aside.getByRole('button', { name: 'Play here instead' }).click();
  await expect(aside).toBeHidden();
  expect(await day(page)).toBe(start + 20);
  await expect(other.getByRole('dialog', { name: 'Open in another window' })).toBeVisible();
  expect(errors, 'console errors').toEqual([]);
});

test('goes back a little and says so if one of its rules breaks', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await resume(page, village());
  const before = await colony(page);
  await page.evaluate(() => {
    // Nothing a player can press does this.
    window.freehold.game.sim!.s.settlers[0]!.job = 98_765;
    window.freehold.game.setSpeed(3);
  });
  const dialog = page.getByRole('dialog', { name: 'Something’s gone wrong' });
  await expect(dialog).toBeVisible({ timeout: 15_000 });
  await shoot(page, 'fault-1280');
  await dialog.getByRole('button', { name: 'Copy save code' }).click();
  await expect(dialog.getByRole('textbox', { name: 'Your save code' })).toHaveValue(/^FH1:/);
  await dialog.getByRole('button', { name: 'Carry on' }).click();
  await expect(dialog).toBeHidden();
  expect(await colony(page)).toBe(before);
  // And the clock still goes.
  await page.keyboard.press('Space');
  await expect.poll(async () => (await state(page)).tick).toBeGreaterThan((JSON.parse(before) as { tick: number }).tick);
});
