import { describe, expect, it } from 'vitest';
import { STREAMS, between, pick, rnd, seedStreams, type Stream } from '../../src/sim/rng';

const draw = (seed: number, k: Stream, n: number): number[] => {
  const s = { rng: seedStreams(seed) };
  return Array.from({ length: n }, () => rnd(s, k));
};

describe('chance', () => {
  it('gives the same numbers for the same seed', () => {
    expect(draw(42, 'market', 50)).toEqual(draw(42, 'market', 50));
    expect(draw(42, 'market', 50)).not.toEqual(draw(43, 'market', 50));
  });

  it('keeps its streams apart', () => {
    expect(new Set(STREAMS.map((k) => draw(1, k, 1)[0])).size).toBe(STREAMS.length);
    const s = { rng: seedStreams(5) };
    const alone = draw(5, 'events', 3);
    const mixed = [0, 1, 2].map(() => {
      rnd(s, 'people');
      return rnd(s, 'events');
    });
    expect(mixed).toEqual(alone);
  });

  it('spreads evenly from 0 to 1', () => {
    const all = draw(9, 'land', 20_000);
    expect(Math.min(...all)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...all)).toBeLessThan(1);
    for (let i = 0; i < 10; i++) expect(all.filter((x) => Math.floor(x * 10) === i).length / all.length).toBeCloseTo(0.1, 1);
  });

  it('picks from the whole of a range or a list', () => {
    const s = { rng: seedStreams(3) };
    expect([...new Set(Array.from({ length: 200 }, () => between(s, 'road', 2, 5)))].sort()).toEqual([2, 3, 4, 5]);
    expect([...new Set(Array.from({ length: 200 }, () => pick(s, 'road', ['a', 'b', 'c'])))].sort()).toEqual(['a', 'b', 'c']);
  });
});
