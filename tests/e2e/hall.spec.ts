import { expect, test } from '@playwright/test';
import { B, BUILDINGS, OFFICERS, type CallerId } from '../../src/data';
import { viewOf } from '../../src/render/board/Land';
import { itemsOf } from '../../src/render/board/news';
import { bentOf, call, dateOf, feeOf, profit, refresh, wake, type Sim } from '../../src/sim';
import { signed } from '../../src/ui/say';
import { overflow, partOf, resume, shoot, skip, spot, state, turnTo, village, watchConsole } from './helpers';

// Everybody who comes to the Hall: with something to ask, for a chair, or for somewhere to be buried.

/** The village, with somebody at the door and nobody else expected. */
function door(id: CallerId): Sim {
  const sim = village();
  call(sim, id);
  sim.out.length = 0;
  return sim;
}

test('sees somebody at the door, and does what it says on the button', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  await resume(page, door('landlord'));
  // He's standing outside, and the message over the map says so.
  await expect(page.locator('.beckon')).toBeVisible();
  await page.locator('.message').getByRole('button', { name: /At the door: The last landlord/ }).click();
  const dialog = page.getByRole('dialog', { name: 'The last landlord' });
  await expect(dialog.locator('.choice')).toHaveCount(3);
  await shoot(page, 'caller-1280');

  // Somebody reaching for Space to stop the clock hasn't said anything yet.
  const before = await state(page);
  await page.keyboard.press('Space');
  await page.keyboard.press('Enter');
  await expect(dialog.locator('.choice')).toHaveCount(3);
  expect(await state(page)).toEqual(before);

  const boots = dialog.getByRole('button', { name: /^Give him his boots/ });
  await expect(boots).toContainText('+4 standing');
  await boots.click();
  const after = await state(page);
  expect(after.standing).toBe(before.standing + 4);
  expect(after.callers).toEqual([]);
  // He says so, and he's gone.
  await expect(dialog).toContainText('He went off happy');
  await shoot(page, 'answered-1280');
  await dialog.getByRole('button', { name: 'Very good' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator('.beckon')).toHaveCount(0);
  expect(errors, 'console errors').toEqual([]);
});

test('stops the clock for the King’s collector, and lets him wait', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  const sim = village();
  sim.s.later = [{ who: 'tax', at: sim.s.tick }];
  await resume(page, sim);
  const dialog = page.getByRole('dialog', { name: 'The King’s collector' });
  await skip(page, 1);
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  // Closing it hasn't answered him. He's in front of everything else there is to say.
  expect((await state(page)).callers.map((c) => c.id)).toEqual(['tax']);
  await expect(page.locator('.message li')).toHaveCount(1);
  await page.locator('.message li button', { hasText: 'At the door' }).click();
  await dialog.getByRole('button', { name: /^Decline/ }).click();
  await expect(dialog).toContainText('wrote for some time');
  expect((await state(page)).callers).toEqual([]);
  expect(errors, 'console errors').toEqual([]);
});

test('says what somebody was born to, moves them there, and shows what they made of it', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  const sim = village();
  const mill = sim.s.buildings.find((b) => b.what === 'mill')!;
  // A born miller who's anywhere but the mill, with one evening left to learn.
  const p = sim.s.settlers.find((q) => q.job !== null && q.job !== mill.id)!;
  Object.assign(p, { look: 6 * 48, trade: 'mill', skill: 0.99, sick: 0 });
  expect(bentOf(p)).toBe('mill');
  await resume(page, sim);

  await turnTo(page, 'People');
  await partOf(page, 'Settlers');
  const row = page.locator('.folk li', { hasText: p.name });
  await expect(row).toContainText('but a born miller');
  await row.getByRole('button').click();
  const file = page.getByRole('region', { name: p.name });
  await expect(file).toContainText('A born miller');
  await file.getByLabel('Change job').selectOption(String(mill.id));
  // Every place there was taken, so somebody has gone the other way.
  const after = await state(page);
  expect(after.settlers.find((q) => q.id === p.id)).toMatchObject({ job: mill.id, told: true });
  expect(after.settlers.filter((q) => q.job === mill.id)).toHaveLength(BUILDINGS.mill.hands);

  await skip(page, 1);
  await expect(page.locator('.notice', { hasText: `${p.name} is a master miller` })).toContainText('a sack of flour');
  await expect(file).toContainText('nothing left to learn');
  await file.getByRole('button', { name: 'Close' }).click();
  await partOf(page, 'The Hall');
  await page.getByText('On show: 1 masterpiece').click();
  await expect(page.locator('.show li')).toContainText([`A sack of flour`]);
  await expect(page.locator('.show li')).toContainText([p.name]);
  await shoot(page, 'on-show-1280');
  expect(errors, 'console errors').toEqual([]);
});

test('gives somebody a seat at the Hall, pays them, and lets them go', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  const sim = village();
  Object.assign(sim.s, { rank: 1, liberties: ['estovers'], candidates: ['clerk', 'cook', 'ratcatcher'] });
  refresh(sim);
  await resume(page, sim);
  await turnTo(page, 'People');
  await partOf(page, 'The Hall');
  const { name } = OFFICERS.ratcatcher;
  await page.getByRole('button', { name: new RegExp(`^${name}`) }).click();
  await page.getByRole('button', { name: 'Give them a seat' }).click();
  const hired = await state(page);
  expect(hired.household.map((o) => o.id)).toEqual(['ratcatcher']);
  await expect(page.locator('.said')).toContainText('Every seat at the Hall is taken');
  await shoot(page, 'hall-1280');
  // There's more room in the stores already.
  expect(await page.evaluate(() => window.freehold.game.sim!.plan.room)).toBeCloseTo(sim.plan.room * 1.3, 6);
  await skip(page, 1);
  expect((await state(page)).ledger.season.hall).toBe(-feeOf(sim, 'ratcatcher'));

  await page.getByRole('button', { name: 'Let them go' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Let them go' }).click();
  await expect(page.locator('.said')).toContainText('You’ve a seat at the Hall');
  const gone = await state(page);
  expect(gone.household).toEqual([]);
  // Whoever has been let go isn't looking for a place until there's another season.
  expect(gone.candidates).toEqual(['clerk', 'cook']);
  expect(errors, 'console errors').toEqual([]);
});

test('starts something that will be finished by somebody else, and is asked for it by the King', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  const sim = village();
  Object.assign(sim.s, { rank: 3, coin: 9000, liberties: ['estovers', 'murage', 'burgage'] });
  for (const good of ['timber', 'stone', 'tools', 'cloth'] as const) sim.s.stock[good] = sim.plan.room;
  refresh(sim);
  await resume(page, sim);
  await turnTo(page, 'Crown');
  await partOf(page, 'Charters');
  await expect(page.locator('.needs li', { hasText: 'A great work' })).toContainText('You haven’t begun one');
  await turnTo(page, 'Build');
  await page.getByRole('button', { name: 'Works', exact: true }).click();
  await page.getByRole('button', { name: /^Minster/ }).click();
  await shoot(page, 'great-1280');
  await page.getByRole('button', { name: /^Begin/ }).click();
  await page.mouse.click(...(await spot(page)));
  const begun = await state(page);
  expect(begun.buildings.filter((b) => b.what === 'minster')).toHaveLength(1);
  // There's only the one, until the place is theirs.
  await page.getByRole('button', { name: /^Lighthouse/ }).click();
  await expect(page.getByText('One great work is as many as the King can stand.')).toBeVisible();
  await turnTo(page, 'Crown');
  await expect(page.locator('.needs li', { hasText: 'A great work' })).toContainText('Your minster is going up');
  expect(errors, 'console errors').toEqual([]);
});

for (const [width, height] of [[375, 812], [320, 568], [800, 360]] as const) {
  test.describe(`on a phone ${width} wide`, () => {
    test.use({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

    test('has room for everybody who comes', async ({ page }) => {
      const errors = watchConsole(page);
      const sim = door('landlord');
      sim.s.rank = 1;
      refresh(sim);
      await resume(page, sim);
      await expect(page.locator('.beckon')).toBeVisible();
      await shoot(page, `door-${width}`);
      // A finger on the Hall lets them in, the same as the message does.
      await page.locator('.message').getByRole('button', { name: /At the door/ }).tap();
      const dialog = page.getByRole('dialog', { name: 'The last landlord' });
      await expect(dialog).toBeVisible();
      expect(await overflow(page), 'what he wants is wider than the screen').toBeLessThanOrEqual(0);
      await shoot(page, `caller-${width}`);
      await dialog.getByRole('button', { name: /^Give him his boots/ }).tap();
      await expect(dialog).toContainText('He went off happy');
      await shoot(page, `answered-${width}`);
      await dialog.getByRole('button', { name: 'Very good' }).tap();
      await page.evaluate(() => window.freehold.setUi({ modal: 'liberty' }));
      await expect(page.getByRole('dialog', { name: 'Claim a liberty' }).locator('.choice')).toHaveCount(3);
      expect(await overflow(page), 'the liberties are wider than the screen').toBeLessThanOrEqual(0);
      await shoot(page, `liberty-${width}`);
      expect(errors, 'console errors').toEqual([]);
    });
  });
}

for (const calm of [false, true]) {
  test(`makes ${calm ? 'less of a' : 'a'} fuss of a good day${calm ? ' for anybody who’d rather it didn’t' : ''}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    if (calm) await page.emulateMedia({ reducedMotion: 'reduce' });
    const errors = watchConsole(page);
    await resume(page, village());
    await turnTo(page, 'Crown');
    await partOf(page, 'Charters');
    await page.getByRole('button', { name: /Petition the Crown/ }).click();
    await expect(page.getByRole('dialog', { name: 'Village charter' })).toBeVisible();
    // Paper, unless things are being kept still. Either way it's soon gone, and nothing has to be shut to be rid of it.
    await expect(page.locator('.paper')).toHaveCount(calm ? 0 : 1);
    await expect(page.locator('.paper')).toHaveCount(0, { timeout: 8000 });
    await page.keyboard.press('Escape');

    // There's a party on the green, and it says who it's for.
    const sim = wake(await state(page));
    const party = itemsOf(viewOf(sim, true).news).find((n) => n.scene === 'party')!;
    await page.evaluate((at) => window.freehold.setUi({ map: true, picked: { k: 'hex', at } }), party.at);
    const file = page.getByRole('region', { name: 'A party' });
    await expect(file).toContainText('It’s for you');
    await shoot(page, `party-${calm ? 'calm' : '1280'}`);
    // Two days of it is plenty.
    await skip(page, 3);
    await expect(file).toHaveCount(0);
    // And when a season's over, it says what it came to.
    await skip(page, B.DAYS + 1 - dateOf((await state(page)).tick));
    const { ledger } = await state(page);
    const [last] = ledger.past.slice(-1);
    await expect(page.locator('.notice', { hasText: ` came to ${signed(profit(last!.book))} marks.` })).toBeVisible();
    expect(errors, 'console errors').toEqual([]);
  });
}
