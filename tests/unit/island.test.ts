import { describe, expect, it } from 'vitest';
import { B, type TerrainId } from '../../src/data';
import { HEXES, NEXT, SIDES, canPlace, flood, hexAt, idle, steps, within } from '../../src/sim';
import { island } from '../../src/sim/island';
import { seedStreams } from '../../src/sim/rng';
import { game } from './helpers';

describe('the board', () => {
  it('knows its neighbours', () => {
    for (let at = 0; at < HEXES; at++) {
      SIDES[at]!.forEach((n, side) => {
        if (n < 0) return;
        // Whoever is east of you has you to the west.
        expect(SIDES[n]![(side + 3) % 6]).toBe(at);
        expect(steps(at, n)).toBe(1);
      });
    }
    expect(NEXT[hexAt(4, 4)]).toHaveLength(6);
    expect(within(hexAt(4, 4), 2)).toHaveLength(19);
    expect(hexAt(-1, 3)).toBe(-1);
  });

  it('counts steps the same way walking does', () => {
    const from = hexAt(3, 7);
    const far = flood([from], () => true);
    for (let at = 0; at < HEXES; at++) expect(far[at]).toBe(steps(from, at));
  });
});

describe('an island', () => {
  it('is the same every time for the same seed', () => {
    expect(island({ rng: seedStreams(9) })).toEqual(island({ rng: seedStreams(9) }));
    expect(island({ rng: seedStreams(9) })).not.toEqual(island({ rng: seedStreams(10) }));
  });

  it('always has a lease somebody could live on', () => {
    const count = (land: { t: TerrainId; own: boolean }[], t: TerrainId): number => land.filter((x) => x.own && x.t === t).length;
    for (let seed = 0; seed < 250; seed++) {
      const { land, hall } = island({ rng: seedStreams(seed) });
      expect(land).toHaveLength(HEXES);
      expect(land.filter((x) => x.own)).toHaveLength(B.LEASED);
      expect(land[hall]).toEqual({ t: 'meadow', own: true });
      expect(count(land, 'forest')).toBeGreaterThanOrEqual(3);
      expect(count(land, 'soil')).toBeGreaterThanOrEqual(2);
      expect(count(land, 'hills')).toBeGreaterThanOrEqual(1);
      expect(count(land, 'meadow')).toBeGreaterThanOrEqual(4);
      expect(count(land, 'water') + count(land, 'mountain')).toBe(0);
      expect(land.some((x) => x.t === 'mountain')).toBe(true);
      // Everything dry can be walked to.
      const far = flood([hall], (at) => land[at]!.t !== 'water');
      land.forEach((x, at) => expect(x.t === 'water' || far[at]! < Infinity).toBe(true));
    }
  });

  it('starts every game with work, beds and somewhere to fish', () => {
    for (let seed = 0; seed < 60; seed++) {
      const sim = game(seed);
      const { s } = sim;
      expect(s.buildings.map((b) => b.what)).toEqual(['hall', 'cottage', 'woodcutter']);
      expect(s.settlers).toHaveLength(B.SETTLERS);
      expect(s.settlers.every((p) => p.home !== null)).toBe(true);
      expect(idle(sim)).toHaveLength(6);
      expect(s.land.some((_, at) => canPlace(sim, 'fishery', at).ok)).toBe(true);
      expect(s.land.some((_, at) => canPlace(sim, 'farm', at).ok)).toBe(true);
      expect(s.land.some((_, at) => canPlace(sim, 'cottage', at).ok)).toBe(true);
    }
  });
});
