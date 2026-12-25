import { cpSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { worker } from '../../tools/offline';
import { BASE, serve } from '../../tools/serve';
import { begin, colony, overflow, resume, skip, turnTo, village, watchConsole } from './helpers';

// Opening the game without the internet, putting it with the other programs, and what there is to look at before it comes.

/** The built game at an address of its own, which can close, and open again with something else in the window. */
async function shop() {
  const dir = mkdtempSync(join(tmpdir(), 'freehold-'));
  cpSync('dist', dir, { recursive: true });
  let server = await serve(dir, BASE, 0);
  const { port } = server.address() as AddressInfo;
  const shut = async (): Promise<void> => {
    const closed = once(server, 'close');
    server.close();
    server.closeAllConnections();
    await closed;
  };
  return {
    url: `http://localhost:${port}${BASE}`,
    shut,
    open: async (): Promise<void> => void (server = await serve(dir, BASE, port)),
    /** Another edition, in place of the one before. It says which it is. */
    publish(edition: string): void {
      const read = (file: string): string => readFileSync(join(dir, file), 'utf8');
      const page = read('index.html');
      const script = /assets\/index-[\w-]+\.js/.exec(page)![0];
      const next = `assets/index-${edition}.js`;
      renameSync(join(dir, script), join(dir, next));
      writeFileSync(join(dir, next), `${read(next)};document.documentElement.dataset.edition = '${edition}';`);
      writeFileSync(join(dir, 'index.html'), page.replace(script, next));
      const files = JSON.parse(/FILES = (\[.*?\]);/.exec(read('sw.js'))![1]!) as string[];
      writeFileSync(join(dir, 'sw.js'), worker(read('index.html'), files.map((file) => (file === script ? next : file))));
    },
    async gone(): Promise<void> {
      if (server.listening) await shut();
      rmSync(dir, { recursive: true, force: true });
    },
  };
}

/** Waits until there's one whole copy of the game here, and gives back what it's called. */
const copyOf = async (page: Page): Promise<string> => {
  let names: string[] = [];
  await expect
    .poll(async () => {
      names = await page.evaluate(async () => {
        await navigator.serviceWorker.ready;
        return caches.keys();
      });
      return names.length;
    })
    .toBe(1);
  return names[0]!;
};
const editionOf = (page: Page): Promise<string | undefined> => page.evaluate(() => document.documentElement.dataset.edition);

test.describe('without the internet', () => {
  test.skip(!!process.env.PW_URL, 'The Windows program is all on the player’s computer already.');

  test('the game opens and carries on, and a new edition takes over from the old one', async ({ browser }) => {
    test.setTimeout(60_000);
    const it = await shop();
    const context = await browser.newContext({ baseURL: it.url });
    try {
      const page = await context.newPage();
      const errors = watchConsole(page);
      await begin(page, 'Farwater');
      const first = await copyOf(page);
      await skip(page, 3);
      await page.evaluate(() => window.freehold.game.save());
      const before = await colony(page);

      // The internet goes, and so does everything that isn't here.
      await it.shut();
      await page.reload();
      await page.getByRole('button', { name: /Continue.*Farwater/ }).click();
      expect(await colony(page)).toBe(before);
      await turnTo(page, 'Trade');
      await expect(page.getByRole('heading', { name: 'Trade', exact: true })).toBeVisible();
      await skip(page, 2);
      await page.evaluate(() => window.freehold.game.save());
      const after = await colony(page);
      expect(after).not.toBe(before);

      // It comes back, and there's been an update. Whoever opens the game gets it there and then, with their colony as they left it.
      it.publish('second');
      await it.open();
      await page.reload();
      expect(await editionOf(page)).toBe('second');
      await page.getByRole('button', { name: /Continue.*Farwater/ }).click();
      expect(await colony(page)).toBe(after);

      // Before long the copy's the new one too, and the old one's been thrown away. The browser sees to that when it has a moment.
      await expect.poll(async () => (await copyOf(page)) !== first, { timeout: 25_000 }).toBe(true);
      await it.shut();
      await page.reload();
      expect(await editionOf(page)).toBe('second');
      await page.getByRole('button', { name: /Continue.*Farwater/ }).click();
      expect(await colony(page)).toBe(after);
      expect(errors.filter((e) => !/Failed to load resource|ERR_/.test(e))).toEqual([]);
    } finally {
      await context.close();
      await it.gone();
    }
  });

  test('settings say so, and have a button for a browser that makes an offer', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await resume(page, village());
    await copyOf(page);
    await page.getByRole('button', { name: 'Settings and help' }).click();
    const settings = page.getByRole('dialog', { name: 'Settings' });
    await settings.getByText('Without the internet').click();
    await expect(settings.getByText('on this device now')).toBeVisible();
    await expect(settings.getByRole('button', { name: 'Install it' })).toHaveCount(0);

    // Browsers make up their own minds when to offer, so this one's been put up to it.
    const taken = page.evaluate(
      () =>
        new Promise<string>((done) => {
          const offer = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: async () => done('taken up') });
          window.dispatchEvent(offer);
          if (!offer.defaultPrevented) done('left to the browser');
        }),
    );
    expect(await overflow(page)).toBe(0);
    await settings.getByRole('button', { name: 'Install it' }).click();
    expect(await taken).toBe('taken up');
    // It's only good for once.
    await expect(settings.getByRole('button', { name: 'Install it' })).toHaveCount(0);
  });

  test('there’s everything a phone asks for before it’ll have the game among its own', async ({ page, request }) => {
    await page.goto('./');
    const at = (await page.locator('link[rel="manifest"]').getAttribute('href'))!;
    const answer = await request.get(new URL(at, page.url()).href);
    expect(answer.headers()['content-type']).toContain('application/manifest+json');
    const manifest = (await answer.json()) as { name: string; start_url: string; scope: string; display: string; icons: { src: string; sizes: string; purpose?: string }[] };
    expect(manifest).toMatchObject({ name: 'Freehold', display: 'standalone' });
    // It might be served from any folder, and it ought to open the same one.
    expect(new URL(manifest.start_url, new URL(at, page.url())).href).toBe(page.url());
    const icons = [...manifest.icons, { src: (await page.locator('link[rel="apple-touch-icon"]').getAttribute('href'))!, sizes: '180x180' }];
    for (const { src, sizes } of icons) {
      const size = await page.evaluate(async (url) => {
        const picture = await createImageBitmap(await (await fetch(url)).blob());
        return `${picture.width}x${picture.height}`;
      }, new URL(src, page.url()).href);
      expect(size, src).toBe(sizes);
    }
    expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true);
  });
});

for (const [where, width, height] of [['a phone', 390, 844], ['a desk', 1280, 800]] as const) {
  test(`the lid’s there before the game is, and stays put when it comes, on ${where}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await resume(page, village());
    let arrive = (): void => undefined;
    const late = new Promise<void>((done) => (arrive = done));
    // The copy would have it here at once.
    await page.evaluate(async () => {
      for (const it of await navigator.serviceWorker.getRegistrations()) await it.unregister();
      for (const name of await caches.keys()) await caches.delete(name);
    });
    await page.route('**/*.js', async (route) => {
      await late;
      await route.continue();
    });
    await page.goto('./', { waitUntil: 'commit' });
    await expect(page.getByText('Looking for the keys')).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const lid = page.getByRole('heading', { name: 'Freehold' });
    const look = async () => ({ at: (await lid.boundingBox())!, tiles: await lid.innerHTML(), says: await page.getByText('Lease an island. Buy it off the King.').count() });
    const before = await look();
    expect(before.says).toBe(1);
    arrive();
    await expect(page.getByRole('button', { name: /Continue/ })).toBeVisible();
    const after = await look();
    for (const side of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(after.at[side] - before.at[side]), side).toBeLessThan(1);
    expect(after.says).toBe(1);
    const plainly = (html: string): string => html.replace(/\s+/g, '').replace(/;"/g, '"').replace(/--c:/g, '');
    expect(plainly(after.tiles)).toBe(plainly(before.tiles));
    await expect(page.getByText('Looking for the keys')).toHaveCount(0);
  });
}
