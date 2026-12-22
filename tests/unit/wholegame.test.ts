import { expect, it } from 'vitest';
import { play } from '../../tools/sim/bot';

// In a file of its own so it runs beside the others: it's the slowest test there is.
it('takes eight to ten hours to hold the whole map, without a long wait for the last region', () => {
  const report = play(1, 660, 1800, true);
  const crowned = report.sim.s.meta.crowned;
  expect(crowned).not.toBeNull();
  const hours = crowned! / 36_000;
  expect(hours).toBeGreaterThan(8);
  expect(hours).toBeLessThan(10);
  const last = report.samples.findLastIndex((s) => s.regions < 22) + 1;
  expect(crowned! / 600 - report.samples[last]!.at / 60).toBeLessThan(60);
}, 600_000);
