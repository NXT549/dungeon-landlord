/**
 * Draws an island from a seed. The middle is arranged so that nobody starts without something to eat, burn and build
 * with; the rest is up to the seed.
 */
import { B, type TerrainId } from '../data';
import { HEXES, NEXT, colOf, flood, hexAt, rowOf, steps, within } from './hex';
import { rnd, type Streams } from './rng';
import type { Tile } from './types';

/** Where a hex sits, in hex-widths. */
const spot = (at: number): [number, number] => [colOf(at) + (rowOf(at) % 2) / 2, rowOf(at) * 0.75];

export interface Island {
  land: Tile[];
  hall: number;
}

/** A patch of ground: its middle, and how far it reaches. */
interface Patch {
  x: number;
  y: number;
  t: TerrainId;
  size: number;
}

/** What has to be in the lease for the colony to have a chance: how many hexes of each. */
const NEEDS: [TerrainId, number][] = [['forest', 3], ['soil', 2], ['hills', 1], ['meadow', 4]];

export function island(s: { rng: Streams }): Island {
  const r = (): number => rnd(s, 'land');
  const hall = hexAt(4 + Math.floor(r() * 2), 5 + Math.floor(r() * 2));
  const [hx, hy] = spot(hall);

  // The coast: an oval with a few bays in it.
  const waves = [2, 3, 5].map((n) => ({ n, size: 0.035 + r() * 0.045, turn: r() * Math.PI * 2 }));
  const [mx, my] = [4.75, 4.125];
  const inland = (at: number): boolean => {
    const [x, y] = spot(at);
    const dx = (x - mx) / 5.35;
    const dy = (y - my) / 4.75;
    const a = Math.atan2(dy, dx);
    return Math.hypot(dx, dy) + waves.reduce((sum, w) => sum + Math.sin(a * w.n + w.turn) * w.size, 0) < 0.99;
  };

  // The mountain goes one way from the Hall, the mere the other, and the rest fills in round them.
  const turn = r() * Math.PI * 2;
  const way = r() < 0.5 ? 1 : -1;
  const patch = (degrees: number, far: number, t: TerrainId, size: number): Patch => {
    const a = turn + way * ((degrees + (r() - 0.5) * 24) * Math.PI) / 180;
    const d = far + (r() - 0.5) * 0.5;
    // The island is taller than it's wide, so patches spread out a little more that way.
    return { x: hx + Math.cos(a) * d, y: hy + Math.sin(a) * d * 0.92, t, size };
  };
  const patches: Patch[] = [
    patch(0, 3.7, 'mountain', 0.95),
    patch(0, 3.6, 'hills', 1.9),
    patch(150, 2.35, 'water', 0.8),
    patch(62, 2.3, 'forest', 1.25),
    patch(80, 4.2, 'forest', 1.35),
    patch(-70, 3.4, 'forest', 1.2),
    patch(195, 4.4, 'forest', 1.25),
    patch(205, 2.1, 'soil', 1.15),
    patch(118, 3.9, 'soil', 1.2),
    patch(-105, 2.6, 'soil', 1.1),
  ];

  const land: Tile[] = Array.from({ length: HEXES }, (_, at) => {
    if (!inland(at)) return { t: 'water', own: false };
    const [x, y] = spot(at);
    let t: TerrainId = 'meadow';
    let best = 0;
    for (const p of patches) {
      const pull = p.size + (r() - 0.5) * 0.3 - Math.hypot(x - p.x, y - p.y);
      // The first two share a middle: the mountain wins there, and the hills are what's left round it.
      if (pull > 0 && (pull > best || p.t === 'mountain')) {
        t = p.t;
        best = p.t === 'mountain' ? Infinity : pull;
      }
    }
    // Copses and odd corners.
    if (t === 'meadow' && r() < 0.16) t = r() < 0.65 ? 'forest' : 'soil';
    return { t, own: false };
  });

  land[hall]!.t = 'meadow';
  const touching = NEXT[hall]!;
  for (const at of touching) if (land[at]!.t === 'water' || land[at]!.t === 'mountain') land[at]!.t = 'meadow';

  // Water within reach: the mere can fall in the sea on a small island, so dig another.
  const near = within(hall, 2).filter((at) => at !== hall && !touching.includes(at));
  if (!near.some((at) => land[at]!.t === 'water')) land[near[Math.floor(r() * near.length)]!]!.t = 'water';

  // Anything that can only be reached by swimming is sea.
  const reach = flood([hall], (at) => land[at]!.t !== 'water');
  land.forEach((tile, at) => {
    if (reach[at] === Infinity) tile.t = 'water';
  });
  if (!land.some((tile) => tile.t === 'mountain')) {
    const far = land.map((tile, at) => ({ tile, at })).filter(({ tile, at }) => tile.t !== 'water' && steps(at, hall) >= 3);
    far[Math.floor(r() * far.length)]!.tile.t = 'mountain';
  }

  lease(land, hall, r);
  return { land, hall };
}

/** Picks the hexes that come with the lease, and mends the ground where they'd leave somebody stuck. */
function lease(land: Tile[], hall: number, r: () => number): void {
  const own = new Set([hall, ...NEXT[hall]!]);
  const beside = (at: number, t: TerrainId): boolean => NEXT[at]!.some((n) => land[n]!.t === t);
  const count = (t: TerrainId): number => [...own].filter((at) => land[at]!.t === t).length;
  const dry = (at: number): boolean => land[at]!.t !== 'water' && land[at]!.t !== 'mountain';
  const edge = (): number[] => within(hall, 2).filter((at) => !own.has(at) && dry(at) && NEXT[at]!.some((n) => own.has(n)));

  // Somewhere to fish from: open ground beside the water, cleared if need be. There's always water two hexes from the Hall.
  const shore = [...own, ...edge()].filter((at) => at !== hall && beside(at, 'water'));
  const quay = shore.find((at) => land[at]!.t !== 'forest') ?? shore[0]!;
  own.add(quay);
  if (land[quay]!.t === 'forest') land[quay]!.t = 'meadow';
  for (const [t, n] of NEEDS) {
    while (count(t) < n && own.size < B.LEASED) {
      const from = edge();
      const at = from.find((e) => land[e]!.t === t) ?? from[Math.floor(r() * from.length)];
      if (at === undefined) break;
      own.add(at);
    }
  }
  while (own.size < B.LEASED) {
    const from = edge();
    const at = from[Math.floor(r() * from.length)] ?? land.findIndex((tile, i) => !own.has(i) && dryLand(tile) && NEXT[i]!.some((n) => own.has(n)));
    own.add(at);
  }
  // Still short of something: plough, plant or level a hex there's plenty of.
  for (const [t, n] of NEEDS) {
    while (count(t) < n) {
      const spare = [...own].filter((at) => at !== hall && at !== quay && land[at]!.t !== t && !(land[at]!.t !== 'meadow' && count(land[at]!.t) <= (NEEDS.find(([k]) => k === land[at]!.t)?.[1] ?? 0)));
      const most = spare.sort((a, b) => count(land[b]!.t) - count(land[a]!.t) || a - b)[0];
      if (most === undefined) break;
      land[most]!.t = t;
    }
  }
  for (const at of own) land[at]!.own = true;
}

const dryLand = (tile: Tile): boolean => tile.t !== 'water' && tile.t !== 'mountain';
