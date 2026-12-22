import { mkdtempSync, rmSync } from 'node:fs';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { build } from 'vite';
import { serve } from '../../tools/serve';

// The offline copy, tested by really turning the server off, and by publishing a second build over the first.
// It brings its own servers and builds, so it says nothing about a game served from elsewhere (PW_URL): the
// Windows program keeps no copy.
test.skip(!!process.env.PW_URL, 'Only the web build keeps an offline copy.');

const BASE = '/games/dungeon-landlord/';
const SAVE = 'dungeon-landlord2.save';

/** A real build that can be told apart from another. */
async function makeBuild(outDir: string, name: string): Promise<void> {
  await build({
    logLevel: 'error',
    build: { outDir, emptyOutDir: true },
    plugins: [{ name: 'label', transform: (code, id) => (id.endsWith('/src/app/main.ts') ? `${code}\nwindow.__build = '${name}';` : null) }],
  });
}

const listen = (server: Server, port: number): Promise<number> =>
  new Promise((done, fail) => server.once('error', fail).listen(port, () => done((server.address() as AddressInfo).port)));
const stop = (server: Server): Promise<void> =>
  new Promise((done) => {
    server.close(() => done());
    server.closeAllConnections();
  });

const running = (page: Page): Promise<string> => page.evaluate(() => (window as unknown as { __build: string }).__build);
/** What the copies hold: one line for each file in each. */
const kept = (page: Page): Promise<string[]> =>
  page.evaluate(async () => {
    const names = await caches.keys();
    const files = await Promise.all(names.map(async (name) => (await (await caches.open(name)).keys()).map((r) => `${name} ${new URL(r.url).pathname}`)));
    return files.flat();
  });
const copies = (page: Page): Promise<string[]> => page.evaluate(() => caches.keys());

async function carryOn(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Continue' }).click();
  const gold = (): Promise<number> => page.evaluate(() => (window as unknown as { dungeon: { game: { sim: { s: { run: { earned: number } } } } } }).dungeon.game.sim.s.run.earned);
  const before = await gold();
  await page.keyboard.press('1');
  await expect.poll(gold).toBeGreaterThan(before);
}

test('offline: opens without a server, and a new build replaces the old', async ({ page }) => {
  const dir = mkdtempSync(join(tmpdir(), 'dungeon-landlord-'));
  let server = serve(join(dir, 'a'), BASE);
  const broken: string[] = [];
  page.on('pageerror', (e) => broken.push(e.message));
  try {
    await makeBuild(join(dir, 'a'), 'a');
    await makeBuild(join(dir, 'b'), 'b');
    const port = await listen(server, 0);
    const url = `http://localhost:${port}${BASE}?debug=1`;

    // The first visit takes a whole copy.
    await page.goto(url);
    await page.getByRole('button', { name: 'New game' }).click();
    await page.keyboard.press('1');
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
    const files = await kept(page);
    expect(files.length, 'page, script, styles and typeface').toBe(4);
    const first = await copies(page);

    // No server at all: it opens, with the save, and plays.
    await stop(server);
    await page.reload();
    expect(await running(page)).toBe('a');
    await expect(page.locator('.lid')).toBeVisible();
    expect(await page.evaluate(() => document.fonts.load('16px Jost').then((f) => f.length))).toBeGreaterThan(0);
    await carryOn(page);
    // Leaving saves, so read it once the page has been left.
    await page.reload();
    const save = await page.evaluate((key) => localStorage.getItem(key), SAVE);
    expect(save).toBeTruthy();

    // A connection that takes the call and never answers is worse than none. It isn't waited for.
    server = createServer(() => undefined);
    await listen(server, port);
    await page.reload();
    expect(await running(page)).toBe('a');
    await stop(server);

    // The next build is there on the very next visit, not the one after.
    server = serve(join(dir, 'b'), BASE);
    await listen(server, port);
    await page.reload();
    expect(await running(page)).toBe('b');
    expect(await page.evaluate((key) => localStorage.getItem(key), SAVE), 'the save').toBe(save);

    // It takes the old copy's place, and is the one that opens with the server off.
    await expect.poll(async () => (await copies(page)).length === 1 && (await copies(page))[0] !== first[0]).toBe(true);
    await stop(server);
    await page.reload();
    expect(await running(page)).toBe('b');
    expect(await page.evaluate((key) => localStorage.getItem(key), SAVE), 'the save').toBe(save);
    await carryOn(page);
    expect(broken).toEqual([]);
  } finally {
    await stop(server);
    rmSync(dir, { recursive: true, force: true });
  }
});

test('the manifest and its icons are where it says', async ({ page, request, baseURL }) => {
  await page.goto('./');
  const href = await page.locator('link[rel="manifest"]').evaluate((el) => (el as HTMLLinkElement).href);
  expect(href).toBe(`${baseURL}manifest.webmanifest`);
  const manifest = (await (await request.get(href)).json()) as { start_url: string; icons: { src: string; sizes: string }[] };
  expect(new URL(manifest.start_url, href).href).toBe(baseURL);
  const apple = await page.locator('link[rel="apple-touch-icon"]').evaluate((el) => (el as HTMLLinkElement).href);
  for (const [src, size] of [...manifest.icons.map((i): [string, number] => [new URL(i.src, href).href, parseInt(i.sizes)]), [apple, 180] as [string, number]]) {
    const png = await (await request.get(src)).body();
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([size, size]);
  }
  // Chrome's own opinion of whether it can be installed.
  const cdp = await page.context().newCDPSession(page);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  expect(installabilityErrors.map((e) => e.errorId).filter((id) => id !== 'in-incognito')).toEqual([]);
});
