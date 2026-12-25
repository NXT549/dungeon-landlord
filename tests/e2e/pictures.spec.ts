import { expect, test, type Page } from '@playwright/test';
import { built, stock } from '../unit/helpers';
import { PAGES, drawn, partOf, resume, skip, state, turnTo, village, watchConsole } from './helpers';

/**
 * The island and the bigger pictures are drawn once and kept. When the browser had them as shapes it painted them all again whenever
 * a page was turned, nine thousand for the island alone, and that could take seconds. These are what would bring that back.
 */

/** How many shapes the browser has to paint for itself, and any of them with a texture, which is what takes the time. */
const shapes = (page: Page): Promise<{ all: number; textured: string[] }> =>
  page.evaluate(() => {
    const seen = [...document.querySelectorAll('svg *')].filter((el) => !el.closest('defs') && el.checkVisibility());
    const inside = seen.flatMap((el) => [...(document.querySelector(el.getAttribute('href')?.match(/^#.+/)?.[0] ?? 'none')?.querySelectorAll('*') ?? [])]);
    const all = [...seen, ...inside];
    return { all: all.length, textured: all.filter((el) => /url\(/.test(getComputedStyle(el).fill)).map((el) => el.outerHTML.slice(0, 90)) };
  });

/** Everything that changes on the page in a quarter of a second, which is time to draw it again twice. */
const changes = (page: Page): Promise<string[]> =>
  page.evaluate(async () => {
    const seen: string[] = [];
    const watch = new MutationObserver((all) => seen.push(...all.map((m) => `${m.type} in ${m.target.parentElement?.outerHTML.slice(0, 90)}`)));
    watch.observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
    await new Promise((done) => setTimeout(done, 250));
    watch.disconnect();
    return seen;
  });

/** What's printed of the island, tile by tile, whether or not it's on show. */
const island = (page: Page): Promise<string> =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLCanvasElement>('.map .land canvas')]
      .map((c) => {
        const { data } = c.getContext('2d')!.getImageData(0, 0, c.width, c.height);
        let sum = 7;
        for (let i = 0; i < data.length; i += 3) sum = (sum * 31 + data[i]!) | 0;
        return `${c.style.cssText} ${sum}`;
      })
      .sort()
      .join('\n'),
  );

/**
 * How many pixels in a thousand are another colour in two pictures of the same size. A line that's drawn in two goes is a shade out
 * here and there along the join, and nobody could tell, so that doesn't count.
 */
const apart = (page: Page, a: Buffer, b: Buffer): Promise<number> =>
  page.evaluate(
    async (both) => {
      const [x, y] = await Promise.all(
        both.map(async (png) => {
          const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
          const g = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height }).getContext('2d')!;
          g.drawImage(image, 0, 0);
          return g.getImageData(0, 0, image.width, image.height);
        }),
      );
      let n = 0;
      for (let i = 0; i < x!.data.length; i += 4) if ([0, 1, 2].some((k) => Math.abs(x!.data[i + k]! - y!.data[i + k]!) > 90)) n++;
      return x!.width === y!.width && x!.height === y!.height ? (n / (x!.width * x!.height)) * 1000 : 1000;
    },
    [a.toString('base64'), b.toString('base64')],
  );

/** Only the island. Whatever lies over it comes and goes as it likes, and some of it's the weather. */
const board = async (page: Page): Promise<Buffer> => {
  await drawn(page);
  await page.addStyleTag({ content: '.movers, .message, .notices, .zoom, .falling { visibility: hidden !important; }' });
  return page.locator('.map-scroll').screenshot();
};
/** The same, drawn from nothing. */
const anew = async (page: Page): Promise<Buffer> => {
  await page.evaluate(() => window.freehold.game.save());
  await page.reload();
  await page.getByRole('button', { name: /Continue/ }).click();
  return board(page);
};

/** Somewhere there's plenty left to do. */
function halfDone(): ReturnType<typeof village> {
  const sim = village();
  sim.s.rank = 4;
  stock(sim, { timber: 90, stone: 90 });
  sim.s.coin = 5000;
  // Whoever made the village took the whole island to do it. Give the far half back.
  sim.s.land.forEach((l, at) => (l.own &&= at < 40 || sim.s.buildings.some((b) => b.at === at)));
  return sim;
}

for (const [width, height] of [[390, 844], [1280, 800]] as const) {
  const phone = width < 600;
  test.describe(`${width} wide`, () => {
    test.use({ viewport: { width, height }, hasTouch: phone, isMobile: phone });

    test('has next to nothing for the browser to draw, and leaves it alone when nothing’s happening', async ({ page }) => {
      const errors = watchConsole(page);
      const check = async (where: string): Promise<void> => {
        await drawn(page);
        const { all, textured } = await shapes(page);
        expect(textured, `${where}: shapes with a texture`).toEqual([]);
        expect(all, `${where}: shapes`).toBeLessThan(1500);
        expect(await changes(page), `${where}: changes with the clock stopped`).toEqual([]);
      };
      await resume(page, village());
      if (phone) await check('Map');
      for (const [name, parts] of Object.entries(PAGES)) {
        await turnTo(page, name);
        if (parts.length === 0) await check(name);
        for (const part of parts) {
          await partOf(page, part);
          // The first line that opens, if any do and nothing has yet.
          if ((await page.locator('.fold').count()) > 0 && (await page.locator('.fold.on').count()) === 0) await page.locator('.fold .row').first().click();
          await check(`${name}, ${part}`);
        }
      }
      expect(errors, 'console errors').toEqual([]);
    });

    test('mends the island so that it looks as if it had just been drawn', async ({ page }) => {
      const errors = watchConsole(page);
      await resume(page, halfDone());
      const before = await board(page);
      // A phone has room for one page at a time, so there it's all done behind another's back, in spare moments.
      if (phone) await turnTo(page, 'Trade');
      const act = (a: Parameters<typeof window.freehold.game.act>[0]): Promise<boolean> => page.evaluate((what) => window.freehold.game.act(what).ok, a);
      const { land, buildings } = await state(page);
      let bought = 0;
      for (let at = 0; at < land.length && bought < 3; at++) if (!land[at]!.own && (await act({ t: 'deed', at }))) bought++;
      expect(bought).toBe(3);
      let sites = 0;
      for (let at = 0; at < land.length && sites < 2; at++) if (!buildings.some((b) => b.at === at) && (await act({ t: 'place', what: 'cottage', at }))) sites++;
      expect(sites).toBe(2);
      await skip(page, 2);
      await drawn(page);
      if (phone) await turnTo(page, 'Map');
      const mended = await board(page);
      const fresh = await anew(page);
      expect(await apart(page, before, fresh), 'nothing changed to begin with').toBeGreaterThan(5);
      expect(await apart(page, mended, fresh)).toBeLessThan(0.05);
      expect(errors, 'console errors').toEqual([]);
    });

    test('keeps up with an island that changes while it’s being drawn', async ({ page }) => {
      const errors = watchConsole(page);
      await resume(page, halfDone());
      const before = await board(page);
      // A new season is a new printing of everything. In the middle of it, somebody builds in one place after another.
      const during = await page.evaluate(async () => {
        const { game, drawing } = window.freehold;
        const frame = (): Promise<unknown> => new Promise((done) => requestAnimationFrame(done));
        game.skip(12);
        const taken = new Set(game.sim!.s.buildings.map((b) => b.at));
        let n = 0;
        for (let at = 0; at < game.sim!.s.land.length && n < 9; at++) {
          if (taken.has(at) || !game.act({ t: 'place', what: 'cottage', at }).ok) continue;
          await frame();
          await frame();
          if (drawing()) n++;
        }
        return n;
      });
      expect(during, 'built while it was still being drawn').toBeGreaterThan(5);
      const kept = await board(page);
      const fresh = await anew(page);
      expect(await apart(page, before, fresh), 'nothing changed to begin with').toBeGreaterThan(5);
      expect(await apart(page, kept, fresh)).toBeLessThan(0.05);
      expect(errors, 'console errors').toEqual([]);
    });
  });
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });

  test('keeps the island up to date behind the other pages', async ({ page }) => {
    const errors = watchConsole(page);
    const sim = village();
    built(sim, 'well');
    await resume(page, sim);
    await drawn(page);
    const spring = await island(page);
    await turnTo(page, 'Trade');
    await skip(page, 12);
    await drawn(page);
    const summer = await island(page);
    expect(summer).not.toBe(spring);
    // So there's nothing to wait for on the way back.
    await turnTo(page, 'Map');
    await drawn(page);
    expect(await island(page)).toBe(summer);
    await expect(page.locator('.map .land canvas').first()).toBeVisible();
    expect(errors, 'console errors').toEqual([]);
  });
});
