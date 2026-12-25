import { expect, test, type Page } from '@playwright/test';
import { B, BUILDING_LIST, TERRAINS } from '../../src/data';
import { call, canPlace, dispatch, remains, wake } from '../../src/sim';
import { play } from '../../tools/sim/bot';
import { built, game, stock } from '../unit/helpers';
import { run } from '../unit/run';
import { begin, colony, drawn, PAGES, partOf, resume, skip, state, turnTo, village, watchConsole } from './helpers';

// Everything that can be done to something from its own file, everything about saves in Settings, and where every number came from.

type Picked = { k: 'building' | 'settler'; id: number } | { k: 'hex'; at: number };
const openFile = (page: Page, what: Picked): Promise<void> => page.evaluate((picked) => window.freehold.setUi({ picked, map: true }), what);

test('mends a building, thinks better of pulling it down, does it anyway, and clears a wood', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  const sim = village();
  const mill = sim.s.buildings.find((b) => b.what === 'mill')!;
  mill.hurt = true;
  // Something they've only just started on.
  dispatch(sim, { t: 'place', what: 'cottage', at: sim.s.land.findIndex((_, at) => canPlace(sim, 'cottage', at).ok) });
  const site = sim.s.buildings.at(-1)!;
  await resume(page, sim);

  const file = page.locator('.file');
  await openFile(page, { k: 'building', id: site.id });
  await file.getByRole('button', { name: 'Call it off' }).click();
  await page.getByRole('dialog', { name: 'Call it off?' }).getByRole('button', { name: 'Call it off' }).click();
  expect((await state(page)).buildings.some((b) => b.id === site.id)).toBe(false);

  await openFile(page, { k: 'building', id: mill.id });
  await expect(file).toContainText('It’s shut until then.');
  await file.getByRole('button', { name: /^Mend it/ }).click();
  await expect(file).toContainText(/About \d+ days? to go/);
  await expect(file.getByRole('button', { name: /^Mend it/ })).toHaveCount(0);
  await skip(page, 4);
  await expect(page.locator('.notices')).toContainText('Mill open again');
  expect((await state(page)).buildings.find((b) => b.id === mill.id)).toMatchObject({ hurt: false, todo: 0 });

  // It says what you'd get back, and that's what you get. The stores are full of stone, so it isn't any of that.
  const now = await state(page);
  const back = remains(wake(now), now.buildings.find((b) => b.id === mill.id)!);
  await file.getByRole('button', { name: 'Pull it down' }).click();
  const sure = page.getByRole('dialog', { name: 'Pull down the mill?' });
  await expect(sure).toContainText(`You’d get back ${back.marks} marks`);
  await expect(sure).toContainText('There’s no room for');
  await page.keyboard.press('Escape');
  await expect(sure).toBeHidden();
  expect((await state(page)).buildings).toHaveLength(now.buildings.length);
  await file.getByRole('button', { name: 'Pull it down' }).click();
  await sure.getByRole('button', { name: 'Pull it down' }).click();
  await expect(file).toHaveCount(0);
  const after = await state(page);
  expect(after.buildings.some((b) => b.id === mill.id)).toBe(false);
  expect(after.coin).toBeCloseTo(now.coin + back.marks, 6);
  expect(after.stock.stone).toBeCloseTo(now.stock.stone + (back.goods.stone ?? 0), 6);

  // A wood of yours, with nothing on it.
  const { land, buildings, coin, stock: had } = await state(page);
  const at = land.findIndex((tile, i) => tile.own && tile.t === 'forest' && !buildings.some((b) => b.at === i));
  await openFile(page, { k: 'hex', at });
  await expect(file).toContainText('Forest');
  await file.getByRole('button', { name: /^Clear it/ }).click();
  await page.getByRole('dialog', { name: 'Clear the forest?' }).getByRole('button', { name: 'Clear it' }).click();
  await expect(file).toContainText('Meadow');
  const cleared = await state(page);
  expect(cleared.land[at]!.t).toBe('meadow');
  expect(cleared.coin).toBeCloseTo(coin - B.CLEAR_COST, 6);
  expect(cleared.stock.timber).toBeCloseTo(had.timber + B.CLEAR_TIMBER, 6);
  expect(errors, 'console errors').toEqual([]);
});

test('copies a colony out as text and in again, goes back to the one before, and throws it all away', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = watchConsole(page);
  await resume(page, village());
  const settings = page.getByRole('dialog', { name: 'Settings' });
  const openSettings = async (): Promise<void> => {
    await page.getByRole('button', { name: 'Settings and help' }).click();
    await settings.getByText('Save codes and backups').click();
  };
  await openSettings();
  await settings.getByRole('button', { name: 'Copy save code' }).click();
  const code = await settings.getByRole('textbox', { name: 'Your save code' }).inputValue();
  expect(code).toMatch(/^FH1:/);
  const first = await colony(page);
  await page.keyboard.press('Escape');
  await skip(page, 5);
  const second = await colony(page);
  expect(second).not.toBe(first);

  // One that won't do is turned away before anybody's asked if they're sure.
  await openSettings();
  const load = settings.getByRole('button', { name: 'Load it' });
  await expect(load).toBeDisabled();
  for (const wrong of ['FH1:not a colony', 'DL2:N4Ig', code.slice(0, code.length / 2)]) {
    await settings.getByLabel('Load a save code').fill(wrong);
    await load.click();
    await expect(settings.locator('.error')).toBeVisible();
    await expect(page.getByRole('dialog', { name: 'Load this colony?' })).toHaveCount(0);
    expect(await colony(page)).toBe(second);
  }
  // With a line break in the middle and a space at the end, the way a message would have it.
  await settings.getByLabel('Load a save code').fill(` ${code.slice(0, 60)}\n${code.slice(60)} `);
  await load.click();
  const sure = page.getByRole('dialog', { name: 'Load this colony?' });
  await expect(sure).toContainText('It’s Test, summer 3, year 1, with 16 settlers.');
  await sure.getByRole('button', { name: 'Load it' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  expect(await colony(page)).toBe(first);

  // The one it replaced is the backup now, and doing that twice brings you back to where you were.
  for (const then of [second, first]) {
    await openSettings();
    await settings.getByRole('button', { name: 'Restore backup' }).click();
    await page.getByRole('dialog', { name: 'Go back to the backup?' }).getByRole('button', { name: 'Go back' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
    expect(await colony(page)).toBe(then);
  }

  // The King's yes-man, twice, and then there's nothing.
  await page.evaluate(() => localStorage.setItem('freehold.records', '{"islands":[],"heirlooms":["spoon"],"offered":[]}'));
  await openSettings();
  await settings.getByRole('button', { name: 'Delete everything' }).click();
  await page.getByRole('dialog', { name: 'Delete everything?' }).getByRole('button', { name: 'Delete everything' }).click();
  await expect(page.getByRole('button', { name: 'New game' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Continue/ })).toHaveCount(0);
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => /save|records/.test(k)))).toEqual([]);
  expect(errors, 'console errors').toEqual([]);
});

test('keeps two yards busy, one of them for good', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  const sim = village();
  const other = built(sim, 'yard');
  stock(sim, { cloth: 40 });
  // The one that goes by itself hasn't enough to go with yet.
  other.plan = { town: 'merrowport', load: { ale: 20 }, buy: {}, purse: 0, guards: false, repeat: true };
  await resume(page, sim);
  await turnTo(page, 'Trade');
  await partOf(page, 'Towns');
  const which = page.getByRole('group', { name: 'Which yard' });
  await which.getByRole('button', { name: 'Yard 2' }).click();
  await expect(page.locator('.said')).toContainText('Waiting for enough to fill the carts, then off to Merrowport with 20 ale.');
  await page.getByRole('button', { name: 'Keep it at home' }).click();
  await expect(page.locator('.said')).toHaveCount(0);

  await which.getByRole('button', { name: 'Yard 1' }).click();
  await page.getByRole('button', { name: 'Load it for me' }).click();
  await page.getByRole('button', { name: 'Keep going, trip after trip' }).click();
  await page.getByRole('button', { name: /^Send them off/ }).click();
  await which.getByRole('button', { name: 'Yard 1, out' }).click();
  await expect(page.locator('.trip')).toContainText('It’ll go again when it’s back.');
  await page.locator('.trip').getByRole('button', { name: 'Keep it at home' }).click();
  await expect(page.locator('.trip')).not.toContainText('It’ll go again');
  expect((await state(page)).buildings.filter((b) => b.what === 'yard').some((b) => b.plan?.repeat)).toBe(false);
  expect(errors, 'console errors').toEqual([]);
});

/** Which bit of the board is under a point of the screen, in its own units. It goes by the pencil marks, so there has to be something in hand. */
const under = (page: Page, x: number, y: number): Promise<[number, number]> =>
  page.evaluate(
    ([x, y]) => {
      const p = new DOMPoint(x, y).matrixTransform(document.querySelector<SVGSVGElement>('.marks')!.getScreenCTM()!.inverse());
      return [p.x, p.y];
    },
    [x, y] as const,
  );
const widthOf = (page: Page): Promise<number> => page.locator('.map-stage').evaluate((el) => el.getBoundingClientRect().width);

test('looks closer with the wheel, without losing its place, and moves about with the mouse', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await resume(page, village());
  await page.evaluate(() => window.freehold.setUi({ placing: 'cottage' }));
  const had = (await state(page)).buildings.length;
  const map = (await page.locator('.map-scroll').boundingBox())!;
  const [x, y] = [map.x + map.width * 0.6, map.y + map.height * 0.45];
  const [wide, before] = [await widthOf(page), await under(page, x, y)];
  await page.mouse.move(x, y);
  for (let i = 0; i < 3; i++) await page.mouse.wheel(0, -240);
  await expect.poll(() => widthOf(page)).toBeGreaterThan(wide * 1.5);
  // Once it's settled, what was under the pointer still is.
  await expect.poll(() => page.locator('.map-stage').evaluate((el) => el.style.transform)).toBe('');
  const after = await under(page, x, y);
  expect(Math.hypot(after[0] - before[0], after[1] - before[1])).toBeLessThan(2);

  await page.mouse.down();
  await page.mouse.move(x - 40, y - 25, { steps: 4 });
  await page.mouse.move(x - 120, y - 60, { steps: 4 });
  await page.mouse.up();
  const dragged = await under(page, x - 120, y - 60);
  expect(Math.hypot(dragged[0] - after[0], dragged[1] - after[1])).toBeLessThan(2);
  // Letting go at the end of that isn't a click on whatever was there, or there'd be cottages all over the place.
  expect((await state(page)).buildings).toHaveLength(had);

  // All the way out, and no further.
  for (let i = 0; i < 12; i++) await page.mouse.wheel(0, 240);
  await expect.poll(() => widthOf(page)).toBeCloseTo(wide, 0);
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

  test('looks closer with two fingers, without losing its place', async ({ page }) => {
    await resume(page, village());
    await page.evaluate(() => window.freehold.setUi({ placing: 'cottage' }));
    const map = (await page.locator('.map-scroll').boundingBox())!;
    const [x, y] = [map.x + map.width / 2, map.y + map.height / 2];
    const [wide, before] = [await widthOf(page), await under(page, x, y)];
    const cdp = await page.context().newCDPSession(page);
    const fingers = (apart: number) => [{ x: x - apart, y, id: 1 }, { x: x + apart, y, id: 2 }];
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: fingers(50) });
    for (let apart = 55; apart <= 80; apart += 5) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: fingers(apart) });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => page.locator('.map-stage').evaluate((el) => el.style.transform)).toBe('');
    expect(await widthOf(page)).toBeGreaterThan(wide * 1.3);
    const after = await under(page, x, y);
    expect(Math.hypot(after[0] - before[0], after[1] - before[1])).toBeLessThan(3);
    // Two fingers going up aren't a tap, so nobody's said where.
    await expect(page.locator('.build-bar').getByRole('button', { name: 'Build here' })).toHaveCount(0);
  });
});

/** Somewhere that has a bit of everything going on. */
function busy() {
  const { sim } = run(game(2), 4, (at) => play(at));
  const { s } = sim;
  for (const id of ['plague', 'drought', 'embargo', 'fair'] as const) if (!s.events.some((e) => e.id === id)) s.events.push({ id, until: s.tick + 5 * B.HOURS, ...(id === 'embargo' ? { town: 'ashby' as const } : {}) });
  s.visit = { town: 'merrowport', until: s.tick + 60, wares: { tools: 12, cloth: 8 }, room: 60 };
  s.settlers[0]!.sick = 3;
  return sim;
}

test('can say where every number came from', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  await begin(page);
  const sim = busy();
  await resume(page, sim);
  /** Points at everything that has something to say for itself, and gives back whatever's said badly, or not at all. */
  const pointAtAll = (where: string): Promise<string[]> =>
    page.evaluate(async (where) => {
      const odd = /NaN|undefined|null|Infinity|\[object|function|\{|\}/;
      const bad: string[] = [];
      const turn = (): Promise<void> => new Promise((done) => setTimeout(done, 0));
      const words = document.body.innerText;
      if (odd.test(words)) bad.push(`${where}: ${odd.exec(words)![0]} on the page`);
      for (const more of document.querySelectorAll<HTMLDetailsElement>('details:not([open])')) more.open = true;
      await turn();
      for (const el of document.querySelectorAll('.tip')) {
        el.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
        await turn();
        const says = document.getElementById('tip')?.textContent ?? '';
        if (!says.trim() || odd.test(says)) bad.push(`${where}, “${el.textContent}”: “${says}”`);
        el.dispatchEvent(new PointerEvent('pointerleave', { pointerType: 'mouse' }));
        await turn();
      }
      return bad;
    }, where);

  const bad: string[] = [];
  for (const [tab, parts] of Object.entries({ ...PAGES, Trade: [...PAGES.Trade, 'Visitors'] })) {
    await turnTo(page, tab);
    for (const part of parts.length ? parts : ['']) {
      if (part) await partOf(page, part);
      bad.push(...(await pointAtAll(`${tab}, ${part}`)));
      // Whatever opens, one at a time.
      const rows = page.locator('.side-body .fold > .row');
      for (let i = 0; i < Math.min(await rows.count(), 24); i++) {
        await rows.nth(i).click();
        bad.push(...(await pointAtAll(`${tab}, ${part}, ${i}`)));
      }
    }
  }
  const { s } = sim;
  const files: Picked[] = [
    ...BUILDING_LIST.flatMap((d) => s.buildings.filter((b) => b.what === d.id).slice(0, 1)).map((b) => ({ k: 'building', id: b.id }) as const),
    ...s.settlers.slice(0, 4).map((p) => ({ k: 'settler', id: p.id }) as const),
    ...Object.keys(TERRAINS).flatMap((t) => s.land.flatMap((tile, at) => (tile.t === t && !sim.plan.at[at] ? [at] : [])).slice(0, 2)).map((at) => ({ k: 'hex', at }) as const),
  ];
  for (const it of files) {
    await openFile(page, it);
    bad.push(...(await pointAtAll(JSON.stringify(it))));
  }
  expect(bad).toEqual([]);
  expect(files.length).toBeGreaterThan(20);
  expect(errors, 'console errors').toEqual([]);
});

test('says so if the browser won’t keep the game, and hands over a save code instead', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = watchConsole(page);
  await begin(page);
  await expect(page.getByText('The browser isn’t saving this game')).toHaveCount(0);
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Full.', 'QuotaExceededError');
    };
    window.freehold.game.save();
  });
  await page.getByRole('button', { name: 'The browser isn’t saving this game' }).click();
  const settings = page.getByRole('dialog', { name: 'Settings' });
  await expect(settings).toContainText('or that’s the last of it');
  await settings.getByRole('button', { name: 'Copy save code' }).click();
  await expect(settings.getByLabel('Your save code')).toHaveValue(/^FH1:/);
  expect(errors).toEqual([]);
});

test('leaves the map alone once it’s been put away', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  await begin(page);
  // The map waits for the wheel to stop before it prints itself again, and by then there may not be one.
  await page.mouse.move(400, 400);
  await page.mouse.wheel(0, -200);
  await page.evaluate(() => window.freehold.game.quit());
  await expect(page.getByRole('button', { name: /Continue/ })).toBeVisible();
  await page.evaluate(() => new Promise((done) => setTimeout(done, 400)));
  expect(errors).toEqual([]);
});

test('leaves nothing behind when a game’s put away', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await resume(page, village());
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Performance.enable');
  await cdp.send('HeapProfiler.enable');
  /** How many nodes the browser's keeping, on the page or off it, once it's thrown out whatever it can. */
  const nodes = async (): Promise<number> => {
    await drawn(page);
    for (let i = 0; i < 3; i++) await cdp.send('HeapProfiler.collectGarbage');
    return (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'Nodes')!.value;
  };
  const round = async (): Promise<void> => {
    for (const name of Object.keys(PAGES)) await turnTo(page, name);
    await turnTo(page, 'Map');
    await page.evaluate(() => window.freehold.game.quit());
    await page.getByRole('button', { name: /Continue/ }).click();
    await expect(page.getByTestId('coin')).toBeVisible();
  };
  // Once round to fill the drawers, and then it's the same every time.
  await round();
  const first = await nodes();
  for (let i = 0; i < 4; i++) await round();
  expect(await nodes()).toBeLessThan(first + 200);
});

test('takes two quick presses for two of the same, and never for one of something else', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  const errors = watchConsole(page);
  const sim = village();
  sim.s.visit = { town: 'merrowport', until: sim.s.tick + 90, wares: { tools: 3, ore: 6 }, room: 60 };
  for (const id of ['miller', 'bear'] as const) call(sim, id);
  await resume(page, sim);

  // There are three tools, and then there's ore where they were.
  await turnTo(page, 'Trade');
  await partOf(page, 'Visitors');
  const tools = page.locator('.bargains').first().getByRole('listitem').filter({ hasText: '3 tools' });
  await tools.getByRole('button', { name: /^Buy 3/ }).dblclick();
  await expect(tools).toHaveCount(0);
  expect((await state(page)).visit!.wares).toMatchObject({ ore: 6 });
  // Nor is the keyboard left on it, for Space to finish the job.
  expect(await page.evaluate(() => document.activeElement?.tagName)).toBe('BODY');

  // Buying the same thing again is another matter.
  await partOf(page, 'Market');
  const had = (await state(page)).stock.cloth;
  await page.locator('.side-body .fold > .row').filter({ hasText: 'Cloth' }).click();
  await page.getByRole('group', { name: 'How many at a time' }).getByRole('button', { name: '1', exact: true }).click();
  await page.getByRole('button', { name: /^Sell 1/ }).click({ clickCount: 3 });
  expect((await state(page)).stock.cloth).toBeCloseTo(had - 3, 6);

  // One present at a time: they go up.
  await turnTo(page, 'Crown');
  await page.getByRole('button', { name: /^Send a gift/ }).dblclick();
  expect((await state(page)).gifts).toBe(1);

  // Whatever a press opens is still open after the second one, and so is what somebody said to it.
  await page.getByRole('list', { name: 'Things that need seeing to' }).getByRole('button').first().dblclick();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const asked = await dialog.getAttribute('aria-label');
  await dialog.locator('.choice').last().dblclick();
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.choice')).toHaveCount(0);
  expect((await state(page)).callers, `after ${asked}`).toHaveLength(1);
  expect(errors).toEqual([]);
});

test('knows a double tap when it feels one', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL: baseURL!, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await context.newPage();
  const errors = watchConsole(page);
  await resume(page, village());
  await turnTo(page, 'Crown');
  // It opens the dialog, and the second one's for nobody. It'd be the way out of it, if it fell on the table.
  await page.evaluate(() => {
    const gift = [...document.querySelectorAll('button')].find((b) => b.textContent!.startsWith('Send a gift'))!;
    gift.addEventListener('click', () => window.freehold.setUi({ modal: 'help' }), { once: true });
  });
  const { x, y, width, height } = (await page.getByRole('button', { name: /^Send a gift/ }).boundingBox())!;
  await page.touchscreen.tap(x + width / 2, y + height / 2);
  await page.touchscreen.tap(x + width / 2, y + height / 2);
  await expect(page.getByRole('dialog', { name: 'How it works' })).toBeVisible();
  expect((await state(page)).gifts).toBe(1);
  expect(errors).toEqual([]);
  await context.close();
});
