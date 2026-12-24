/** Somebody who presses anything, sensible or not, in the office of somebody who knows what they're doing. */
import { expect, it } from 'vitest';
import { alerts, dispatch, pay } from '../../src/sim';
import { pack, unpack } from '../../src/sim/save';
import { play } from '../../tools/sim/bot';
import { dice, idea } from '../../tools/sim/monkey';
import { broken, game, why } from './helpers';
import { run } from './run';

it.each([4, 9])('nothing anybody can press breaks the colony, its books or its save (island %i)', (seed) => {
  const rand = dice(seed);
  const done = new Set<string>();
  let day = 0;
  const { sim } = run(game(seed), 2, (at) => {
    if (at.s.coin < 100) pay(at, 'market', 1500);
    play(at);
    // Comparing the whole state every time is slow, so it's done every third day.
    const close = day++ % 3 === 0;
    for (let i = 0; i < 6; i++) {
      const was = close ? JSON.stringify(at.s) : '';
      const a = idea(at, rand);
      const r = dispatch(at, a);
      if (r.ok) done.add(a.t);
      // Being told no costs nothing, and comes with a reason.
      else {
        expect(r.why, a.t).toMatch(/[.?!]$/);
        if (close) expect(JSON.stringify(at.s), `${JSON.stringify(a)}: ${why(r)}`).toBe(was);
      }
      expect(broken(at), JSON.stringify(a)).toBeNull();
    }
    alerts(at);
    if (close) expect(unpack(pack(at.s, 0)).state).toEqual(at.s);
  });
  expect(sim.s.over).toBeNull();
  expect(done.size).toBeGreaterThan(15);
});
