/** Whole games by somebody who can play. Every number is checked every day: see run.ts. */
import { describe, expect, it } from 'vitest';
import { GOOD_IDS } from '../../src/data';
import { create, step } from '../../src/sim';
import { play } from '../../tools/sim/bot';
import { game } from './helpers';
import { run } from './run';

describe('somebody who knows what they’re doing', () => {
  // Ten years each. The bot is an ordinary player: see tools/sim/bot.ts.
  it.each([[1, 'fair'], [2, 'peppercorn'], [3, 'hard']] as const)('makes a town of seed %i on the %s lease', (seed, lease) => {
    const { sim, span, events, won } = run(create({ seed, lease, name: 'Bot' }), 10, (s) => play(s));
    expect(won).toBe('charter');
    expect(sim.s.over).toBeNull();
    expect(sim.s.rank).toBe(4);
    expect(sim.s.settlers.length).toBeGreaterThan(50);
    expect(sim.s.count.kept).toBeGreaterThan(5);
    expect(sim.s.count['made.bread']).toBeGreaterThan(1000);
    for (const e of ['built', 'joined', 'sold', 'visitor', 'back', 'kept', 'season', 'charter', 'goal']) expect(events.has(e), e).toBe(true);
    // Its own trade moves its own market.
    expect(Math.min(...GOOD_IDS.map((g) => span[g]![0]))).toBeLessThan(0.8);
  });

  it('gets the same game from the same seed, to the last decimal', () => {
    const [a, b] = [game(7), game(7)];
    for (const sim of [a, b]) run(sim, 2, (s) => play(s));
    expect(JSON.stringify(a.s)).toBe(JSON.stringify(b.s));
    const c = game(8);
    run(c, 2, (s) => play(s));
    expect(JSON.stringify(c.s)).not.toBe(JSON.stringify(a.s));
  });

  it('gets the same game however the hours are dealt out', () => {
    const [a, b] = [game(11), game(11)];
    step(a, 700);
    for (let i = 0; i < 100; i++) step(b, 7);
    expect(JSON.stringify(a.s)).toBe(JSON.stringify(b.s));
  });
});
