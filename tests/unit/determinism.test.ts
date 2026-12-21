import { describe, expect, it } from 'vitest';
import { B } from '../../src/data';
import { dispatch } from '../../src/sim/actions';
import { stat } from '../../src/sim/core';
import { newGame } from '../../src/sim/create';
import { step } from '../../src/sim/step';
import { play } from './helpers';

describe('reproducibility and fairness', () => {
  it('the same seed plays out the same way', () => {
    const a = newGame(42);
    const b = newGame(42);
    play(a, 12);
    play(b, 12);
    expect(JSON.stringify(a.s)).toBe(JSON.stringify(b.s));
  });

  it('different seeds play out differently', () => {
    const a = newGame(1);
    const b = newGame(2);
    play(a, 6);
    play(b, 6);
    expect(JSON.stringify(a.s)).not.toBe(JSON.stringify(b.s));
  });

  it('stepping in small or large chunks gives the same result', () => {
    const a = newGame(9);
    const b = newGame(9);
    for (const sim of [a, b]) {
      dispatch(sim, { do: 'build', floor: 0, cell: 1, fix: 'spikes' });
      dispatch(sim, { do: 'autoGates', on: true });
    }
    for (let i = 0; i < 600; i++) step(a, 5);
    step(b, 3000);
    expect(JSON.stringify(a.s)).toBe(JSON.stringify(b.s));
  });

  it('a player who wastes every coin can always earn again', () => {
    for (const seed of [1, 2, 3]) {
      const sim = newGame(seed);
      play(sim, 30, 'waster', seed);
      // Broke, with whatever mess the waster made.
      sim.s.run.gold = 0;
      dispatch(sim, { do: 'autoGates', on: true });
      const before = stat(sim.s, 'goldEarned');
      step(sim, 10 * 60 * B.TPS);
      expect(stat(sim.s, 'goldEarned')).toBeGreaterThan(before);
      expect(sim.s.run.gold).toBeGreaterThan(0);
    }
  });
});
