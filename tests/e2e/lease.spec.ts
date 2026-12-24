import { expect, test, type Page } from '@playwright/test';
import { B, CLAUSES, HEIRLOOMS, LEASES } from '../../src/data';
import { inFull, type Sim } from '../../src/sim';
import { overflow, partOf, resume, shoot, state, turnTo, village, watchConsole } from './helpers';

// What comes after an island: the valuer, the records, and the next one with something out of the last.

/** The village, bought and paid for. */
function mine(): Sim {
  const sim = village();
  Object.assign(sim.s, { rank: 4, name: 'Mould', won: { day: 9, how: 'charter' }, liberties: ['estovers', 'piepowder', 'quittance'], shown: [{ of: 'farm', by: 'Aldith', day: 8 }] });
  return sim;
}

const dialog = (page: Page, name: string) => page.getByRole('dialog', { name });

for (const [width, height] of [[1280, 800], [375, 667], [320, 568]] as const) {
  test(`an island is handed over, and the next has something of it, ${width} wide`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    const errors = watchConsole(page);
    const fits = async (what: string): Promise<void> => {
      expect(await overflow(page), `${what} is wider than the screen`).toBeLessThanOrEqual(0);
      await shoot(page, `${what}-${width}`);
    };
    await resume(page, mine());
    await turnTo(page, 'Crown');
    await partOf(page, 'Charters');
    await fits('keys');
    await page.getByRole('button', { name: 'Hand over the keys' }).click();
    // Not without asking.
    await page.getByRole('button', { name: 'Hand them over' }).click();
    const given = dialog(page, 'Mould is handed over');
    await expect(given.getByRole('row', { name: /The freehold/ })).toBeVisible();
    await fits('given');
    expect((await state(page)).over).toBe('given');

    await given.getByRole('button', { name: 'Take something with you' }).click();
    const keep = dialog(page, 'One thing to take with you');
    await expect(keep.locator('.choice')).toHaveCount(B.KEEPSAKES);
    await fits('keep');
    const [first] = await page.evaluate(() => window.freehold.game.records.offered);
    await keep.locator('.choice').first().click();

    // Straight to the next one, with that on the boat.
    const form = page.getByRole('form', { name: 'A new colony' });
    await expect(form.getByRole('button', { name: /^Bring/ })).toContainText(HEIRLOOMS[first!].name);
    await expect(form).toContainText('Known for');
    await form.getByRole('button', { name: /^Bring/ }).click();
    await fits('bring');
    await expect(dialog(page, 'What to bring').getByRole('button', { name: HEIRLOOMS[first!].name })).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
    await form.getByRole('button', { name: /^Small print/ }).click();
    const print = dialog(page, 'The small print');
    for (const id of ['dry', 'winter'] as const) await print.getByRole('button', { name: CLAUSES[id].name }).click();
    await fits('print');
    await print.getByRole('button', { name: /^Agree to 2 clauses, for 44% more/ }).click();
    await expect(form.getByRole('button', { name: /^Small print/ })).toContainText('2 clauses');
    await form.getByRole('textbox', { name: 'Colony' }).fill('Mildew');
    await form.getByRole('button', { name: 'Hard' }).click();
    await expect(form).toContainText(LEASES.hard.text);
    await fits('next');
    await form.getByRole('button', { name: 'Start' }).click();
    await expect(page.getByTestId('coin')).toBeVisible();
    expect(await state(page)).toMatchObject({ name: 'Mildew', lease: 'hard', clauses: ['dry', 'winter'], heirloom: first, over: null, won: null });

    // It's all in writing.
    await turnTo(page, 'Crown');
    await partOf(page, 'Charters');
    await page.getByText('What you signed').click();
    for (const said of [LEASES.hard.name, inFull(CLAUSES.dry), inFull(CLAUSES.winter), inFull(HEIRLOOMS[first!])]) await expect(page.locator('.rights')).toContainText(said);
    await page.locator('.rights').scrollIntoViewIfNeeded();
    await fits('signed');

    // And the last one is where it was left, whatever happens to this one.
    await page.reload();
    await page.getByRole('button', { name: 'Islands you’ve had' }).click();
    const had = dialog(page, 'Islands you’ve had');
    await had.getByRole('button', { name: /^Mould/ }).click();
    await expect(had.getByRole('img', { name: 'Mould, as you left it' })).toBeVisible();
    await fits('had');
    await had.getByText(/^Brought away: 1 of/).click();
    await expect(had).toContainText(inFull(HEIRLOOMS[first!]));
    expect(errors, 'console errors').toEqual([]);
  });
}

test('one that’s been won has to be handed over before there’s another', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await resume(page, mine());
  await page.reload();
  await page.getByRole('button', { name: 'New game' }).click();
  await page.getByRole('button', { name: 'Hand them over' }).click();
  const given = dialog(page, 'Mould is handed over');
  await given.getByRole('button', { name: 'Take something with you' }).click();
  // Changing your mind about when to choose doesn't lose you the choice.
  await dialog(page, 'One thing to take with you').getByRole('button', { name: 'Close' }).click();
  await given.getByRole('button', { name: 'Take something with you' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: /Continue/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'New game' }).click();
  await page.getByRole('button', { name: /^Bring/ }).click();
  await expect(dialog(page, 'One thing to take with you').locator('.choice')).toHaveCount(B.KEEPSAKES);
});
