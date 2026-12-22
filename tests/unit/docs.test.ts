import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { TABLES, fill } from '../../tools/docs';

const design = readFileSync(new URL('../../DESIGN.md', import.meta.url), 'utf8');

it('DESIGN.md says what the data says (if not, run `npm run docs`)', () => {
  expect(fill(design)).toBe(design);
});

it('has every table in it, and leaves the words between them alone', () => {
  for (const name of Object.keys(TABLES)) expect(design).toContain(`<!-- table:${name} -->`);
  const text = 'Before.\n<!-- table:leases -->\n<!-- /table -->\nBetween.\n<!-- table:goals -->\nold\n<!-- /table -->\nAfter.';
  expect(fill(text)).toMatch(/^Before\.\n[\s\S]*Fair lease[\s\S]*\nBetween\.\n[\s\S]*Buy the freehold[\s\S]*\nAfter\.$/);
  expect(() => fill('<!-- table:nonsense -->\n<!-- /table -->')).toThrow(/no table called nonsense/);
});
