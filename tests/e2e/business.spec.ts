import { expect, test, type Locator } from '@playwright/test';
import { B } from '../../src/data';
import { PAGES, begin, overflow, partOf, resume, shoot, skip, state, turnTo, village, watchConsole } from './helpers';

// Everything to do with money, done through the interface: the market, the towns, the Crown, the books and the bank.

/** What a ticket says it's for, in marks. */
const priced = async (ticket: Locator): Promise<number> => Number((await ticket.locator('.amount').innerText()).replace(/[^\d.]/g, ''));

test('trades at the market, and sends a caravan where things are dearer', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  await resume(page, village());
  await turnTo(page, 'Trade');

  // Ten bolts of cloth fetch what the ticket says they will, and it's worth less afterwards.
  await page.getByRole('button', { name: /^Cloth/ }).click();
  const cloth = page.locator('.ware.on');
  await expect(cloth.getByRole('slider', { name: 'Price of cloth at your market' })).toBeVisible();
  const before = await state(page);
  const sell = cloth.getByRole('button', { name: /^Sell 10/ });
  const fetches = await priced(sell);
  await sell.click();
  const sold = await state(page);
  expect(sold.stock.cloth).toBe(before.stock.cloth - 10);
  expect(sold.coin - before.coin).toBeCloseTo(fetches, 0);
  expect(await priced(sell)).toBeLessThan(fetches);
  // It's rung up beside the purse for a moment, and then put away.
  const rung = page.locator('.topbar .rung');
  await expect(rung).toHaveText(`+${Math.round(sold.coin - before.coin)} Merchants`);
  await expect(rung).toHaveText('');
  await expect(page.locator('.flying')).toHaveCount(0);

  // Buying it back costs more than it fetched. Merchants have to eat.
  const buy = cloth.getByRole('button', { name: /^Buy 10/ });
  const costs = await priced(buy);
  expect(costs).toBeGreaterThan(fetches);
  await buy.click();
  const bought = await state(page);
  expect(bought.stock.cloth).toBe(before.stock.cloth);
  expect(sold.coin - bought.coin).toBeCloseTo(costs, 0);

  // Standing orders, stalls and tolls all stick.
  await cloth.getByRole('button', { name: 'Cloth to keep: less' }).click();
  await expect(cloth).toContainText('Every noon');
  await shoot(page, 'market-1280');
  await partOf(page, 'Stalls');
  await page.getByRole('button', { name: 'Stalls for the drapers: more' }).click();
  await page.getByRole('button', { name: 'Toll: more' }).click();
  const set = await state(page);
  expect(set.orders.cloth).toMatchObject({ sell: true, buy: false });
  expect(set.stalls).toContain('drapers');
  expect(set.policy.toll).toBeCloseTo(before.policy.toll + B.TOLL.step);
  await shoot(page, 'stalls-1280');

  // Then the towns. The steward loads the carts, and they come home with more than they left with.
  await partOf(page, 'Towns');
  await page.locator('.places button', { hasText: 'Merrowport' }).click();
  await expect(page.locator('.reckoning')).toHaveCount(0);
  await page.getByRole('button', { name: 'Load it for me' }).click();
  await expect(page.locator('.reckoning')).toContainText('Better off by');
  await page.getByRole('button', { name: /^Guards/ }).click();
  await shoot(page, 'towns-1280');
  await page.getByRole('button', { name: /Send them off/ }).click();
  await expect(page.locator('.trip')).toContainText('On the way to Merrowport');
  await expect(page.locator('.trip')).toContainText('It has guards');
  await shoot(page, 'trip-1280');
  // What things fetch in every town is there for anybody who wants to do it themselves.
  await expect(page.locator('.prices')).toHaveCount(0);
  await page.getByText('What everything fetches in each town').click();
  await expect(page.locator('.prices tbody tr', { hasText: 'Cloth' }).locator('td')).toHaveCount(5);
  const gone = await state(page);
  expect(gone.caravans).toHaveLength(1);
  expect(gone.stock.cloth).toBeLessThan(set.stock.cloth);
  await skip(page, 14);
  const home = await state(page);
  expect(home.caravans).toHaveLength(0);
  expect((home.ledger.season.caravans ?? 0) + (home.ledger.past.at(-1)?.book.caravans ?? 0)).toBeGreaterThan(0);
  expect(errors, 'console errors').toEqual([]);
});

test('gets a charter, keeps a promise, and pays back what it borrowed', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  await resume(page, village());

  // Sixteen people and two thousand marks is a village, if you ask nicely.
  await turnTo(page, 'Crown');
  await partOf(page, 'Charters');
  await page.getByRole('button', { name: /Petition the Crown/ }).click();
  const charter = page.getByRole('dialog', { name: 'Village charter' });
  await expect(charter).toBeVisible();
  await shoot(page, 'charter-1280');
  // A liberty comes with it, and it's one of three.
  await charter.getByRole('button', { name: 'Claim a liberty' }).click();
  const liberties = page.getByRole('dialog', { name: 'Claim a liberty' });
  await expect(liberties.locator('.choice')).toHaveCount(3);
  await shoot(page, 'liberty-1280');
  await liberties.getByRole('button', { name: /^Estovers/ }).click();
  await expect(liberties).toBeHidden();
  await expect(page.locator('.rights li')).toHaveText(/Estovers/);
  expect(await state(page)).toMatchObject({ rank: 1, liberties: ['estovers'] });

  // A letter, open already: signed, five short, made up at the market and sent.
  await partOf(page, 'Contracts');
  const before = await state(page);
  const [c] = before.contracts;
  await page.getByRole('button', { name: 'Sign it' }).click();
  await expect(page.locator('.letter')).toContainText(`0 of ${c!.qty} timber sent`);
  await shoot(page, 'contract-1280');
  await page.getByRole('button', { name: /^Buy the rest for/ }).click();
  const ready = await state(page);
  await page.getByRole('button', { name: new RegExp(`^Send ${c!.qty}`) }).click();
  await expect(page.getByText('Nothing in the post')).toBeVisible();
  const kept = await state(page);
  expect(kept.coin - ready.coin).toBeCloseTo(c!.reward, 6);
  expect(kept.standing - before.standing).toBeCloseTo(c!.standing, 6);
  expect(kept.count.kept).toBe(1);

  // Two hundred from the Abbey. It costs a little for every day it's kept.
  await turnTo(page, 'Accounts');
  await partOf(page, 'Loans');
  const abbey = page.locator('.lender', { hasText: 'The Abbey' });
  await abbey.getByRole('button', { name: /^The Abbey/ }).click();
  const borrow = abbey.getByRole('button', { name: /^Borrow/ });
  const lent = await priced(borrow);
  await borrow.click();
  await expect(abbey).toContainText('You owe them');
  const owing = await state(page);
  expect(owing.coin - kept.coin).toBeCloseTo(lent, 6);
  await skip(page, 2);
  const later = await state(page);
  expect(later.loans[0]!.owed).toBeGreaterThan(lent);
  await shoot(page, 'loans-1280');
  await abbey.getByRole('button', { name: /Pay it off/ }).click();
  const paid = await state(page);
  expect(paid.loans).toHaveLength(0);
  expect(later.coin - paid.coin).toBeCloseTo(later.loans[0]!.owed, 6);

  // The books say what the treasury says.
  await partOf(page, 'Books');
  const change = await page.locator('.books-total', { hasText: 'Change in the treasury' }).locator('td').first().innerText();
  expect(Number(change.replace('−', '-').replace(/[+,]/g, ''))).toBe(Math.round(paid.coin - paid.ledger.past.at(-1)!.coin));
  await shoot(page, 'books-1280');

  // So do the charts, however you read them.
  await partOf(page, 'Charts');
  const chart = page.getByRole('slider', { name: 'Marks in the treasury' });
  await expect(chart).toHaveAttribute('aria-valuetext', new RegExp(`^Now: ${Math.floor(paid.coin).toLocaleString('en-GB')} marks`));
  await chart.focus();
  await page.keyboard.press('ArrowLeft');
  await expect(chart).toHaveAttribute('aria-valuetext', new RegExp(`${Math.floor(paid.ledger.coin.at(-1)!).toLocaleString('en-GB')} marks$`));
  await page.getByText('These four, in figures').click();
  await expect(page.getByRole('region', { name: 'These four, in figures' }).getByRole('row').nth(1)).toContainText(`Now${Math.floor(paid.coin).toLocaleString('en-GB')}`);
  await shoot(page, 'charts-1280');
  expect(errors, 'console errors').toEqual([]);
});

// Two phones, a phone on its side, and a tablet, where the paperwork gets a narrow column of a wide window.
for (const [width, height] of [[375, 812], [320, 568], [800, 360], [834, 1194]] as const) {
  test.describe(`on a touch screen ${width} wide`, () => {
    test.use({ viewport: { width, height }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

    test('keeps every page on the screen, with everything on it open', async ({ page }) => {
      const errors = watchConsole(page);
      const sim = village();
      // Somebody's selling in the square.
      sim.s.visit = { town: 'merrowport', until: sim.s.tick + 60, wares: { tools: 12, cloth: 8 }, room: 60 };
      sim.s.coin = 123_456;
      await resume(page, sim);
      await expect(page.getByTestId('coin')).toHaveText('123,456');
      const [purse, figure] = [(await page.locator('.purse').boundingBox())!, (await page.getByTestId('coin').boundingBox())!];
      expect(figure.x + figure.width, 'the treasury is cut off').toBeLessThanOrEqual(purse.x + purse.width);
      expect(purse.x + purse.width, 'the treasury runs off the screen').toBeLessThan(width);
      expect(figure.y + figure.height / 2, 'the treasury has dropped out of sight').toBeLessThan(purse.y + purse.height);
      for (const [tab, parts] of Object.entries({ ...PAGES, Trade: [...PAGES.Trade, 'Visitors'] })) {
        await turnTo(page, tab);
        for (const part of parts) {
          await page.getByRole('group', { name: 'Show' }).getByRole('button', { name: part }).tap();
          if (part === 'Market') await page.getByRole('button', { name: /^Cloth/ }).tap();
          if (part === 'Towns') await page.getByRole('button', { name: 'Load it for me' }).tap();
          if (part === 'Loans') await page.getByRole('button', { name: /^The Abbey/ }).tap();
          for (const more of await page.locator('.away summary').all()) await more.tap();
          expect(await overflow(page), `${tab}, ${part} is wider than the screen`).toBeLessThanOrEqual(0);
          await shoot(page, `${part.toLowerCase()}-${width}`);
          if (part !== 'Market') continue;
          // The line is a button, so a finger finds out why it costs that much from the figures under it.
          await page.locator('.fact', { hasText: 'Merchants have' }).locator('.tip').tap();
          await expect(page.getByRole('tooltip')).toContainText(/Usually [\d.]+.*They have \d+ in hand/);
        }
      }
      // And everybody's file.
      const { buildings, settlers, land } = await state(page);
      const mill = buildings.find((b) => b.what === 'mill')!.id;
      const spare = land.findIndex((l, at) => l.own && !buildings.some((b) => b.at === at));
      for (const [name, picked] of [['mill', { k: 'building', id: mill }], ['settler', { k: 'settler', id: settlers[0]!.id }], ['hex', { k: 'hex', at: spare }]] as const) {
        await page.evaluate((what) => window.freehold.setUi({ picked: what, map: true }), picked);
        await expect(page.locator('.file')).toBeVisible();
        expect(await overflow(page), `the file on a ${name} is wider than the screen`).toBeLessThanOrEqual(0);
        await shoot(page, `file-${name}-${width}`);
      }
      expect(errors, 'console errors').toEqual([]);
    });
  });
}

test('is won by being worth too much to argue with', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const rich = village();
  rich.s.coin = B.PRINCE;
  await resume(page, rich);
  await skip(page, 1);
  const dialog = page.getByRole('dialog', { name: 'A Merchant Prince' });
  await expect(dialog).toContainText('What it’s all worth');
  await dialog.getByRole('button', { name: 'Stay' }).click();
  await expect(dialog).toBeHidden();
  expect((await state(page)).won?.how).toBe('prince');
  // It carries on, and doesn't mention it again.
  await skip(page, 2);
  await expect(dialog).toBeHidden();
});

test('is lost by running out of money, but not at once', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const broke = village();
  broke.s.coin = -9000;
  await resume(page, broke);
  await turnTo(page, 'Accounts');
  await expect(page.getByRole('heading', { name: 'The treasury is empty' })).toBeVisible();
  await skip(page, B.GRACE - 1);
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await skip(page, 1);
  const dialog = page.getByRole('dialog', { name: 'The lease is up' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Try another island' }).click();
  await expect(page.getByRole('button', { name: 'New game' })).toBeVisible();
  // It can be looked back at, but not gone back to, and nobody minds it making way for another.
  await expect(page.getByRole('button', { name: /Continue/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Islands you’ve had' }).click();
  const had = page.getByRole('dialog', { name: 'Islands you’ve had' });
  await had.getByRole('button', { name: /Taken back in year/ }).click();
  await expect(had).toContainText('Valued at');
  await had.getByRole('button', { name: 'Close' }).click();
  await begin(page, 'Second try');
});
