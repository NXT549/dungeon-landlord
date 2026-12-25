import { expect, test, type Page } from '@playwright/test';
import { B, BUILDINGS, CHARTERS, GOALS } from '../../src/data';
import { canImprove, fits, forecast, nextToImprove, places, priceToImprove, refresh, valuation, wanted, type Sim } from '../../src/sim';
import { built, game as fresh, stock } from '../unit/helpers';
import { begin, handy, overflow, resume, shoot, state, turnTo, village, watchConsole } from './helpers';

// Where the messages send you, and how few presses it takes from there.

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

const word = (page: Page) => page.locator('.message').getByRole('button').first();
const bar = (page: Page) => page.locator('.build-bar');
const count = async (page: Page, what: string): Promise<number> => (await state(page)).buildings.filter((b) => b.what === what).length;
const goal = (sim: Sim, id: string): void => void (sim.s.goal = GOALS.findIndex((g) => g.id === id));

test('does the steward’s first job in three presses, and puts the pencil down after it', async ({ page }) => {
  const errors = watchConsole(page);
  await begin(page);
  await expect(word(page)).toContainText('Find something to eat');
  await word(page).tap();
  await page.getByRole('button', { name: 'Build a fishery' }).tap();
  // The best place for it has been picked out, and the bar says that there are others.
  const sim = fresh();
  const best = Math.max(...sim.s.land.map((_, at) => (fits(sim, 'fishery', at).ok ? (forecast(sim, 'fishery', at).fish ?? 0) : 0)));
  await expect(bar(page)).toContainText(`Would make ${best.toFixed(1)} fish a day. Or try another hex.`);
  expect(await overflow(page)).toBeLessThanOrEqual(0);
  await shoot(page, 'suggested-390');
  await bar(page).getByRole('button', { name: 'Build here' }).tap();
  await expect(page.getByTestId('coin')).toHaveText('545');
  await expect(bar(page)).toHaveCount(0);
  await expect(word(page)).toContainText('Start the clock');
  expect(await count(page, 'fishery')).toBe(1);
  expect(errors, 'console errors').toEqual([]);
});

test('hands over the pencil for something there is one of already, and takes it back when that’s seen to', async ({ page }) => {
  const errors = watchConsole(page);
  const sim = village();
  // A cottage has gone, and so has the last bed.
  const [gone] = sim.s.buildings.filter((b) => b.what === 'cottage');
  sim.s.buildings = sim.s.buildings.filter((b) => b !== gone);
  for (const p of sim.s.settlers) if (p.home === gone!.id) p.home = null;
  refresh(sim);
  const had = sim.s.buildings.filter((b) => b.what === 'cottage').length;
  await resume(page, sim);
  await expect(word(page)).toContainText('4 settlers have nowhere to live. Another cottage would help.');
  await word(page).tap();
  await expect(bar(page).getByRole('heading', { name: 'Cottage' })).toBeVisible();
  // One press on what's been suggested, or on the island where it's been pencilled in, and it's done.
  await bar(page).getByRole('button', { name: 'Build here' }).tap();
  await expect(bar(page)).toHaveCount(0);
  expect(await count(page, 'cottage')).toBe(had + 1);
  await expect(word(page)).toContainText('There’s a cottage on the way.');
  expect(errors, 'console errors').toEqual([]);
});

test('goes on building for as long as you like, wherever you like', async ({ page }) => {
  const errors = watchConsole(page);
  const sim = village();
  stock(sim, { timber: 200 });
  await resume(page, sim);
  const had = await count(page, 'cottage');
  await page.evaluate(() => window.freehold.setUi({ placing: 'cottage' }));
  // A tap says where. What's been pencilled in goes there, and nothing's paid until the button's pressed, or it's tapped again.
  const other = await handy(page);
  await page.touchscreen.tap(...other);
  await expect(bar(page)).not.toContainText('Or try another hex');
  expect(await count(page, 'cottage')).toBe(had);
  await page.touchscreen.tap(...other);
  expect(await count(page, 'cottage')).toBe(had + 1);
  await expect(bar(page)).toHaveCount(0);

  await page.evaluate(() => window.freehold.setUi({ placing: 'cottage' }));
  await bar(page).getByRole('button', { name: 'Build here' }).tap();
  await expect(bar(page)).toContainText('That’s one.');
  await page.touchscreen.tap(...(await handy(page)));
  await bar(page).getByRole('button', { name: 'Another here' }).tap();
  await expect(bar(page)).toContainText('That’s 2.');
  expect(await count(page, 'cottage')).toBe(had + 3);
  // Pressing something that's there already is as good as saying that's enough.
  const { buildings } = await state(page);
  await page.evaluate((id) => window.freehold.setUi({ placing: null, picked: { k: 'building', id } }), buildings.find((b) => b.what === 'bakery')!.id);
  await expect(page.getByRole('region', { name: 'Bakery' })).toBeVisible();
  expect(errors, 'console errors').toEqual([]);
});

test('sorts the jobs by trade, and improves the best of them that hasn’t been', async ({ page }) => {
  const errors = watchConsole(page);
  const sim = village();
  sim.s.rank = 1;
  sim.s.liberties = ['estovers'];
  for (let i = 0; i < 2; i++) built(sim, 'farm');
  stock(sim, { timber: 60, stone: 60 });
  const farms = sim.s.buildings.filter((b) => b.what === 'farm');
  farms[0]!.level = 2;
  refresh(sim);
  await resume(page, sim);
  await turnTo(page, 'People');
  const list = page.locator('.side-body .works').first();
  const farm = list.locator(':scope > li', { hasText: 'Farm' });
  await expect(farm).toContainText(`Farm × ${farms.length}`);
  // One row to a trade, and nothing in the row but how it's doing and how many you want.
  await expect(list.locator(':scope > li')).toHaveCount(new Set(sim.s.buildings.filter((b) => BUILDINGS[b.what].hands > 0).map((b) => b.what)).size);
  const all = farms.reduce((n, b) => n + wanted(b), 0);
  const hands = farm.locator('output').first();
  await expect(hands).toHaveText(String(all));
  await farm.getByRole('button', { name: 'Hands in all, farm: less' }).tap();
  await expect(hands).toHaveText(String(all - 1));

  await farm.getByRole('button', { name: /^Farm/ }).tap();
  await expect(farm.locator('li')).toHaveCount(farms.length);
  await expect(farm).toContainText('Improved once');
  await shoot(page, 'trades-390');
  expect(await overflow(page), 'the People page is wider than the screen').toBeLessThanOrEqual(0);
  const next = nextToImprove(sim, farms)!;
  expect([next.level, canImprove(sim, next).ok]).toEqual([1, true]);
  const { coin } = await state(page);
  await farm.getByRole('button', { name: /^Improve one of them/ }).tap();
  const after = await state(page);
  expect(after.buildings.filter((b) => b.what === 'farm' && b.todo > 0).map((b) => b.id)).toEqual([next.id]);
  expect(coin - after.coin).toBeCloseTo(priceToImprove(sim, next).marks, 6);
  expect(errors, 'console errors').toEqual([]);
});

test('holds a button down to go on pressing it', async ({ page }) => {
  const sim = village();
  await resume(page, sim);
  await turnTo(page, 'People');
  const row = page.locator('.works > li', { hasText: 'Quarry' });
  const quarry = sim.s.buildings.find((b) => b.what === 'quarry')!;
  await expect(row.locator('output')).toHaveText(String(places(quarry)));
  const less = (await row.getByRole('button', { name: /: less$/ }).boundingBox())!;
  const touch = { x: less.x + less.width / 2, y: less.y + less.height / 2, id: 1 };
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [touch] });
  await expect(row.locator('output')).toHaveText('0');
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  // And one press is still one.
  await row.getByRole('button', { name: /: more$/ }).tap();
  await expect(row.locator('output')).toHaveText('1');
});

test('says what a charter still wants, and goes to where it’s asked for', async ({ page }) => {
  const errors = watchConsole(page);
  const sim = village();
  sim.s.rank = 1;
  sim.s.liberties = ['estovers'];
  sim.s.standing = 60;
  goal(sim, 'town');
  await resume(page, sim);
  const short = CHARTERS[2]!.settlers - sim.s.settlers.length;
  await expect(word(page)).toContainText(`Become a market town. You need ${short} more settlers`);
  await word(page).tap();
  const card = page.locator('.goal');
  await expect(card).toContainText(`${sim.s.settlers.length} of ${CHARTERS[2]!.settlers} settlers`);
  await expect(page.getByRole('group', { name: 'Show' }).getByRole('button', { name: 'Charters' })).toHaveAttribute('aria-pressed', 'true');
  expect(errors, 'console errors').toEqual([]);
});

test('says when the best of it is over, once it’s all yours', async ({ page }) => {
  const errors = watchConsole(page);
  const sim = village();
  Object.assign(sim.s, { rank: 4, won: { day: 0, how: 'charter' }, liberties: ['estovers', 'piepowder', 'quittance'], goal: GOALS.length });
  refresh(sim);
  const now = valuation(sim);
  sim.s.ledger.past.push({ n: 0, book: {}, coin: 0, worth: 0, people: 16, value: now + B.WARN.faded + 30 });
  await resume(page, sim);
  const says = page.locator('.message');
  if ((await says.getByRole('button').count()) > 1) await says.getByRole('button').last().tap();
  const line = says.getByRole('button', { name: `The valuer says ${now}. In the spring of year 1 it was ${now + B.WARN.faded + 30}` });
  await line.tap();
  await expect(page.locator('.side-body')).toContainText(`The most he’d ever have said is ${now + B.WARN.faded + 30}, in the spring of year 1.`);
  expect(errors, 'console errors').toEqual([]);
});

test('never picks out anywhere it wouldn’t go, or that nobody can see', async ({ page }) => {
  await resume(page, village());
  for (const what of ['farm', 'woodcutter', 'well', 'fishery', 'quarry'] as const) {
    await page.evaluate((w) => window.freehold.setUi({ placing: w }), what);
    await expect(bar(page).getByRole('button', { name: /^(Build here|Buy the deed)/ })).toBeVisible();
    const ghost = (await page.locator('.marks [data-ghost]').boundingBox())!;
    const map = (await page.locator('.map-scroll').boundingBox())!;
    const over = (await bar(page).boundingBox())!;
    expect(ghost.x, what).toBeGreaterThan(map.x - 4);
    expect(ghost.x + ghost.width, what).toBeLessThan(map.x + map.width + 4);
    expect(ghost.y + ghost.height / 2, what).toBeLessThan(over.y);
    await page.evaluate(() => window.freehold.setUi({ placing: null }));
  }
});
