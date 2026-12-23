/**
 * Where everything on the board is, in board units: the hexes, the coast, the border of the lease, the tracks people
 * wear between their work and the stores, and the King's Road, which goes off the edge to the mainland.
 */
import { COLS, HEXES, NEXT, ROWS, SIDES, colOf, flood, rowOf } from '../../sim/hex';
import type { Tile } from '../../sim/types';
import { noise } from '../art/strokes';

export type P = [x: number, y: number];

/** A hex, squashed a little, as if the board were lying on a table in front of you. */
const W = 72;
const H = 68;
const STEP = (H * 3) / 4;
/** Sea round the island, before the frame. */
const MARGIN = 36;

export const BOARD = { w: COLS * W + W / 2 + MARGIN * 2, h: (ROWS - 1) * STEP + H + MARGIN * 2 };

/** Where a building stands and where the tracks meet, below the middle of the hex, so people pass in front. */
export const FOOT = 9;
export const HUB = 17;

export const centre = (at: number): P => [MARGIN + W / 2 + colOf(at) * W + ((rowOf(at) % 2) * W) / 2, MARGIN + H / 2 + rowOf(at) * STEP];
const hub = (at: number): P => {
  const [x, y] = centre(at);
  return [x, y + HUB];
};

/** The corners round a hex. Side n of SIDES runs from corner n to the next one. */
const CORNERS: readonly P[] = [[W / 2, -H / 4], [W / 2, H / 4], [0, H / 2], [-W / 2, H / 4], [-W / 2, -H / 4], [0, -H / 2]];

/** The middle of each side, from the middle of the hex. */
export const SIDE_AT: readonly P[] = CORNERS.map(([x, y], i) => {
  const [a, b] = CORNERS[(i + 1) % 6]!;
  return [(x + a) / 2, (y + b) / 2];
});

const f = (n: number): string => String(Math.round(n * 10) / 10);
const thread = (points: readonly P[]): string => `M${points.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}`;
const line = (points: readonly P[]): string => `${thread(points)}z`;

/** A hex round 0,0, `inset` smaller all round. */
export const tile = (inset = 0): string => line(CORNERS.map(([x, y]): P => [x * (1 - inset / 34), y * (1 - inset / 34)]));
export const hexPath = (at: number, inset = 0): string => {
  const [cx, cy] = centre(at);
  return line(CORNERS.map(([x, y]): P => [cx + x * (1 - inset / 34), cy + y * (1 - inset / 34)]));
};

/** Which hex a point is in, or -1 out at sea. Stretched back to a regular lattice, a hex is whatever is nearest its middle. */
export function hexFrom(x: number, y: number): number {
  const tall = (W * 2) / Math.sqrt(3) / H;
  let best = -1;
  let near = ((W / 2) * 1.16) ** 2;
  for (let at = 0; at < HEXES; at++) {
    const [cx, cy] = centre(at);
    const d = (cx - x) ** 2 + ((cy - y) * tall) ** 2;
    if (d < near) {
      near = d;
      best = at;
    }
  }
  return best;
}

/** The edge round some hexes, holes included: a loop of corners for each. */
function edges(inside: (at: number) => boolean): P[][] {
  const key = ([x, y]: P): string => `${Math.round(x)},${Math.round(y)}`;
  const from = new Map<string, { to: P; at: P }>();
  // Two loops can touch at a corner, so each corner can be left twice.
  const spare = new Map<string, { to: P; at: P }>();
  for (let at = 0; at < HEXES; at++) {
    if (!inside(at)) continue;
    const [cx, cy] = centre(at);
    SIDES[at]!.forEach((n, i) => {
      if (n >= 0 && inside(n)) return;
      const [a, b] = [CORNERS[i]!, CORNERS[(i + 1) % 6]!].map(([x, y]): P => [cx + x, cy + y]) as [P, P];
      (from.has(key(a)) ? spare : from).set(key(a), { to: b, at: a });
    });
  }
  const loops: P[][] = [];
  while (from.size > 0) {
    const loop: P[] = [];
    let next: { to: P; at: P } | undefined = [...from.values()][0];
    while (next) {
      loop.push(next.at);
      const k = key(next.at);
      from.delete(k);
      const other = spare.get(k);
      if (other) {
        spare.delete(k);
        from.set(k, other);
      }
      next = from.get(key(next.to));
    }
    loops.push(loop);
  }
  return loops;
}

/** The same, as one line. */
export const outline = (inside: (at: number) => boolean): string => edges(inside).map(line).join('');

/**
 * The same, in running stitch: one round each corner, and the rest spaced out evenly in between. A dashed line would do it, but let
 * that out anywhere and every dash after it moves along. These stay where they are.
 */
export function stitches(inside: (at: number) => boolean, long: number, gap: number): string {
  const half = long / (long + gap) / 2;
  let d = '';
  for (const loop of edges(inside)) {
    // How many there are to each side, and where you are after so many of them.
    const sides = loop.map((a, i) => {
      const b = loop[(i + 1) % loop.length]!;
      const many = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (long + gap));
      return { many, at: (n: number): P => [a[0] + ((b[0] - a[0]) * n) / many, a[1] + ((b[1] - a[1]) * n) / many] };
    });
    sides.forEach(({ many, at }, i) => {
      const last = sides.at(i - 1)!;
      d += thread([last.at(last.many - half), at(0), at(half)]);
      for (let n = 1; n < many; n++) d += thread([at(n - half), at(n + half)]);
    });
  }
  return d;
}

/** Which water is the sea: whatever joins up with the edge of the board. The rest is a mere. */
export function seaOf(land: readonly Tile[]): boolean[] {
  const wet = (at: number): boolean => land[at]!.t === 'water';
  const edge = land.map((_, at) => at).filter((at) => wet(at) && SIDES[at]!.includes(-1));
  return flood(edge, wet).map((n) => n !== Infinity);
}

// ---------------------------------------------------------------------------------------------
// Tracks
// ---------------------------------------------------------------------------------------------

export interface Route {
  d: string;
  /** The same line as points a few units apart. */
  at: P[];
}

/** A smooth line through some points. */
export function smooth(points: readonly P[]): Route {
  let d = `M${points[0]!.map(f).join(' ')}`;
  const at: P[] = [points[0]!];
  for (let i = 0; i < points.length - 1; i++) {
    const b = points[i]!;
    const c = points[i + 1]!;
    const a = points[i - 1] ?? b;
    const e = points[i + 2] ?? c;
    const p: P = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const q: P = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += `C${[...p, ...q, ...c].map(f).join(' ')}`;
    const steps = Math.max(3, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 5));
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const u = 1 - t;
      const mix = (k: 0 | 1): number => u * u * u * b[k] + 3 * u * u * t * p[k] + 3 * u * t * t * q[k] + t * t * t * c[k];
      at.push([mix(0), mix(1)]);
    }
  }
  return { d, at };
}

const lanes = new Map<number, Route>();

/** The track between two hexes that touch, with a bend in it. The same one whichever way you walk. */
export function lane(a: number, b: number): Route {
  if (a > b) {
    const { d, at } = lane(b, a);
    return { d, at: [...at].reverse() };
  }
  const key = a * HEXES + b;
  let route = lanes.get(key);
  if (!route) {
    const [from, to] = [hub(a), hub(b)];
    const rand = noise(key + 1);
    const bend = (t: number): P => {
      const push = (rand() - 0.5) * 0.24;
      return [from[0] + (to[0] - from[0]) * t - (to[1] - from[1]) * push, from[1] + (to[1] - from[1]) * t + (to[0] - from[0]) * push * 0.8];
    };
    route = smooth([from, bend(0.34), bend(0.66), to]);
    lanes.set(key, route);
  }
  return route;
}

/** The hexes on the way from one to the nearest store, itself included. Empty if there's no way. */
export function wayTo(walk: readonly number[], from: number): number[] {
  if (walk[from] === undefined || walk[from] === Infinity) return [];
  const way = [from];
  for (let at = from; walk[at]! > 0; ) {
    at = NEXT[at]!.find((n) => walk[n]! === walk[at]! - 1)!;
    way.push(at);
  }
  return way;
}

/** Every pair of neighbours with a track between them, as "a-b" joined by spaces, so a change is easy to spot. */
export function tracksOf(walk: readonly number[], places: readonly number[]): string {
  const pairs = new Set<string>();
  for (const from of places) {
    const way = wayTo(walk, from);
    for (let i = 1; i < way.length; i++) pairs.add([way[i - 1]!, way[i]!].sort((a, b) => a - b).join('-'));
  }
  return [...pairs].sort().join(' ');
}

export const pairsOf = (tracks: string): [number, number][] =>
  tracks ? tracks.split(' ').map((p) => p.split('-').map(Number) as [number, number]) : [];

/** Which sides of a hex a track leaves by, one bit each. */
export const exits = (tracks: [number, number][], at: number): number =>
  SIDES[at]!.reduce((bits, n, i) => (n >= 0 && tracks.some(([a, b]) => (a === at && b === n) || (b === at && a === n)) ? bits | (1 << i) : bits), 0);

/** One line along a chain of hexes, for somebody to walk. */
export function walkAlong(way: readonly number[]): P[] {
  const out: P[] = way.length > 0 ? [hub(way[0]!)] : [];
  for (let i = 1; i < way.length; i++) out.push(...lane(way[i - 1]!, way[i]!).at.slice(1));
  return out;
}

export interface Road {
  /** Hexes from the Hall to the shore. */
  way: number[];
  /** The last door before the sea, the gate on the edge of the island, and where the causeway leaves the board. */
  shore: P;
  gate: P;
  end: P;
}

/** The King's Road: from the Hall to the south coast, and over a causeway to everybody else. */
export function kingsRoad(land: readonly Tile[], sea: readonly boolean[], hall: number): Road {
  const dry = (at: number): boolean => land[at]!.t !== 'water' && land[at]!.t !== 'mountain';
  const far = flood([hall], dry);
  const bottom = BOARD.h - MARGIN / 2;
  // Somewhere on the coast with nothing but sea straight below it.
  const clear = (at: number): boolean =>
    land.every((_, n) => sea[n] || rowOf(n) <= rowOf(at) || Math.abs(centre(n)[0] - centre(at)[0]) > W / 2 + 1);
  const cost = (at: number): number => far[at]! * STEP + (bottom - centre(at)[1]) * 1.5;
  const coast = land.map((_, at) => at).filter((at) => far[at]! !== Infinity && clear(at));
  const last = coast.sort((a, b) => cost(a) - cost(b) || a - b)[0] ?? hall;
  const way = [last];
  for (let at = last; far[at]! > 0; ) {
    at = NEXT[at]!.find((n) => far[n]! === far[at]! - 1)!;
    way.unshift(at);
  }
  const [x, y] = hub(last);
  const end: P = [x + (x < BOARD.w / 2 ? 9 : -9), BOARD.h + 40];
  const k = (H / 2 - HUB + 5) / (end[1] - y);
  return { way, shore: [x, y], gate: [x + (end[0] - x) * k, y + (end[1] - y) * k], end };
}
