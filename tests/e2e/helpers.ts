import { expect, type Page } from '@playwright/test';
import type { game } from '../../src/app/game';
import type * as store from '../../src/app/store';
import { B, GOALS } from '../../src/data';
import type { drawing } from '../../src/render/spare';
import { join, pay, write, type GameState, type Sim } from '../../src/sim';
import { pack } from '../../src/sim/save';
import { built, days, game as fresh, stock } from '../unit/helpers';

declare global {
  interface Window {
    /** What ?debug=1 leaves lying about (see src/app/main.ts). */
    freehold: { game: typeof game; drawing: typeof drawing } & typeof store;
  }
}

export function watchConsole(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

/**
 * How far the page sticks out past the screen, or anything in it past what it scrolls in. A phone browser widens its
 * layout to fit anything that sticks out, so innerWidth grows with it; the visual viewport stays the size of the screen.
 */
export const overflow = (page: Page): Promise<number> =>
  page.evaluate(() =>
    Math.max(
      document.documentElement.scrollWidth - (window.visualViewport?.width ?? window.innerWidth),
      ...[...document.querySelectorAll('.side-body, .sheet, .modal-body')].map((el) => el.scrollWidth - el.clientWidth),
    ),
  );

/** Asks for a new game, and signs for it. Everybody who tests gets the same island. */
export async function begin(page: Page, name = 'Testwater'): Promise<void> {
  // The Windows program gives every new browser the last save it saw, and the game won't replace one without asking.
  await page.goto('./');
  await page.evaluate(() => localStorage.clear());
  await page.goto('./?debug=1');
  await page.getByRole('button', { name: 'New game' }).click();
  await page.getByRole('textbox', { name: 'Colony' }).fill(name);
  const island = page.getByRole('spinbutton', { name: 'Island' });
  await island.fill('1');
  await island.blur();
  await page.getByRole('button', { name: 'Start' }).click();
  await expect(page.getByTestId('coin')).toHaveText('600');
}

/**
 * Somewhere that's been going for two weeks: sixteen people with work to do, a square, a caravan yard, goods in the stores,
 * marks in the treasury and a letter on the mat. It's made here rather than played for, so it doesn't matter to a test how long that
 * would take.
 */
export function village(): Sim {
  const sim = fresh();
  for (const what of ['cottage', 'cottage', 'fishery', 'farm', 'quarry', 'mill', 'bakery', 'market', 'yard'] as const) built(sim, what).first = true;
  join(sim, 16 - sim.s.settlers.length, 0);
  stock(sim, { bread: 100, fish: 100, firewood: 100 });
  sim.s.coming = null;
  days(sim, 14);
  // Whatever has happened since, this is what there is now. It's on a goal that no test finishes, so nobody's paid for one.
  const goal = GOALS.findIndex((g) => g.id === 'cloth');
  Object.assign(sim.s, { events: [], coming: null, callers: [], later: [], nextCaller: sim.s.tick + 60 * B.HOURS, visit: null, goal, contracts: [{ ...write(sim, true), good: 'timber', qty: 45 }] });
  stock(sim, { bread: 60, fish: 40, timber: 40, firewood: 60, cloth: 40, wool: 30 });
  pay(sim, 'market', 2000 - sim.s.coin);
  sim.out.length = 0;
  return sim;
}

/** Opens a game that was saved somewhere else, the way anybody coming back to one would. */
export async function resume(page: Page, sim: Sim): Promise<void> {
  await page.goto('./');
  await page.evaluate((text) => localStorage.setItem('freehold.save', text), pack(sim.s, Date.now()));
  await page.goto('./?debug=1');
  await page.getByRole('button', { name: /Continue/ }).click();
  await expect(page.getByTestId('coin')).toBeVisible();
}

export const turnTo = (page: Page, name: string): Promise<void> => page.getByRole('navigation', { name: 'Pages' }).getByRole('button', { name }).click();

/** Every page, and the parts it's in. */
export const PAGES = {
  Build: [],
  People: ['Jobs', 'Settlers', 'Terms', 'The Hall'],
  Trade: ['Market', 'Towns', 'Stalls'],
  Crown: ['Contracts', 'Charters'],
  Accounts: ['Books', 'Charts', 'Loans'],
} as const;

/** The middle of somewhere else that would do and that a finger could get at: on the screen, with nothing lying over it. */
export const handy = (page: Page): Promise<[x: number, y: number]> =>
  page.evaluate(() => {
    const picked = document.querySelector<SVGElement>('.marks [data-ghost]')?.dataset['ghost'];
    for (const el of document.querySelectorAll<SVGElement>('.marks [data-at]')) {
      if (el.dataset['at'] === picked) continue;
      const r = el.getBoundingClientRect();
      const [x, y] = [r.left + r.width / 2, r.top + r.height / 2];
      if (document.elementFromPoint(x, y)?.closest('.map-stage')) return [x, y];
    }
    throw new Error('Nowhere in view would do.');
  });

/** Turns to one part of the page that's open. */
export const partOf = (page: Page, name: string): Promise<void> => page.getByRole('group', { name: 'Show' }).getByRole('button', { name }).click();

/** Waits until every picture that's wanted is there. */
export const drawn = (page: Page): Promise<void> =>
  page.evaluate(async () => {
    // One that's only just been asked for hasn't always started.
    for (let still = 0; still < 3; still = window.freehold.drawing() ? 0 : still + 1) await new Promise((done) => requestAnimationFrame(done));
  });

/** Takes a picture of the screen, to be looked at. They're all in test-results/screens. */
export async function shoot(page: Page, name: string, fullPage = false): Promise<void> {
  await drawn(page);
  await page.screenshot({ path: `test-results/screens/${name}.png`, fullPage });
}

/** Lives through some days all at once. */
export const skip = (page: Page, days: number): Promise<void> => page.evaluate((n) => window.freehold.game.skip(n), days);

/** The whole colony, as it would be saved. */
export const colony = (page: Page): Promise<string> => page.evaluate(() => JSON.stringify(window.freehold.game.sim!.s));

/** The middle of the nth place that the pencil marks say would do for what's in hand. */
export async function spot(page: Page, n = 0): Promise<[x: number, y: number]> {
  const box = (await page.locator('.marks [data-at]').nth(n).boundingBox())!;
  return [box.x + box.width / 2, box.y + box.height / 2];
}

/** The whole colony, to look things up in. */
export const state = async (page: Page): Promise<GameState> => JSON.parse(await colony(page)) as GameState;
