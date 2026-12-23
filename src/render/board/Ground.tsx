/** The land: what each hex is made of, what grows on it, and what has to go when somebody builds. */
import type { TerrainId } from '../../data/types';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { noise, scallop, strew } from '../art/strokes';
import { still } from '../still';
import { FOOT, HUB, SIDE_AT, centre, hexPath, tile } from './geometry';
import { Piece, type PieceId } from './pieces';

const TUFTS = ['l-.7-2.2m1 2.2v-2.8m1.1 2.8l.7-2.1', 'l-.5-1.7m.9 1.7l.3-2.1', 'q.2-1.5-.6-2.5m1.3 2.5q-.1-1.7.7-2.7'];
const CURVES = ['q4-2.2 8 0', 'q3-1.7 6 .3', 'q5-2 9 .6'];

/** The print under everything: grass, scree, turned earth. One tile of it for each kind of ground. */
const PRINTS: Record<TerrainId, [marks: string, color: string, width: number][]> = {
  meadow: [
    [strew(64, 64, 26, 11, TUFTS), 'var(--meadow-1)', 0.6],
    [strew(64, 64, 14, 12, TUFTS), 'var(--meadow-2)', 0.55],
    [strew(64, 64, 9, 13, ['h.01m1.7.6h.01']), C.paper, 1.2],
    [strew(64, 64, 5, 14, ['h.01']), C.yellow, 1.3],
  ],
  soil: [
    [strew(64, 64, 22, 21, ['q3-1 6 0', 'q2.5-1 5 .2', 'q4-1.2 8 0']), 'var(--soil-1)', 0.8],
    [strew(64, 64, 16, 22, TUFTS), 'var(--soil-2)', 0.6],
    [strew(64, 64, 20, 23, ['h.01', 'h.01m1.5-.8h.01']), 'var(--loam)', 1.3],
    [strew(64, 64, 10, 24, ['h.01']), '#fdeab9', 1],
  ],
  forest: [
    [strew(64, 64, 34, 31, ['q.8-1.2 1.6 0', 'q.7 1 1.5 0', 'l1.2-1']), 'var(--forest-1)', 0.65],
    [strew(64, 64, 14, 32, TUFTS), 'var(--forest-2)', 0.55],
    [strew(64, 64, 5, 33, ['h.01']), C.red, 1.1],
  ],
  hills: [
    [strew(64, 64, 15, 51, CURVES), 'var(--hills-1)', 0.65],
    [strew(64, 64, 18, 52, TUFTS), 'var(--hills-2)', 0.55],
    [strew(64, 64, 9, 53, ['h.01', 'h.01m1.6.4h.01']), '#fffbe6', 1.1],
  ],
  mountain: [
    [strew(64, 64, 26, 41, ['l2 -2.6', 'l1.4-2', 'l2.4-2.2m.4 1.2l1-1']), 'var(--mountain-1)', 0.65],
    [strew(64, 64, 16, 42, ['h.01', 'h.01m1.3.5h.01']), 'var(--mountain-2)', 1],
    [strew(64, 64, 10, 43, CURVES), '#efe0d0', 0.6],
  ],
  water: [
    [strew(64, 64, 22, 61, ['q1.2-1 2.4 0t2.4 0', 'q1.6-1.1 3.2 0t3.2 0', 'q1-.8 2 0']), C.paper, 0.6],
    [strew(64, 64, 12, 62, ['h4', 'h2.5m1 0h2', 'h6']), C.tealLight, 0.6],
  ],
};

const GROUND: Record<TerrainId, string> = {
  meadow: 'var(--meadow)',
  soil: 'var(--soil)',
  forest: 'var(--forest)',
  hills: 'var(--hills)',
  mountain: 'var(--mountain)',
  water: 'var(--mere)',
};

/** Goes in with the other textures, once. */
export const GroundDefs = () => (
  <>
    {(Object.keys(PRINTS) as TerrainId[]).map((t) => (
      <pattern key={t} id={`g-${t}`} width="64" height="64" patternUnits="userSpaceOnUse">
        {PRINTS[t].map(([d, color, width], i) => (
          <path key={i} d={d} fill="none" style={`stroke:${color}`} stroke-width={width} stroke-linecap="round" />
        ))}
      </pattern>
    ))}
  </>
);

// ---------------------------------------------------------------------------------------------
// What grows
// ---------------------------------------------------------------------------------------------

/** Broadleaves come in three kinds, which don't all turn on the same day. */
const BROAD = ['--l:var(--al);--m:var(--am);--d:var(--ad)', '--l:var(--bl);--m:var(--bm);--d:var(--bd)', '--l:var(--cl);--m:var(--cm);--d:var(--cd)'];
const POSIES = ['--b:#d8432b', '--b:#8f79c9', '--b:#f2b632', '--b:#ee8aa0'];

interface Cover {
  id: PieceId;
  /** How many to try for, how much room each wants round its foot, and the chance of trying at all. */
  n: number;
  r: number;
  odds?: number;
  /** How big it's drawn, where that isn't life-size. */
  size?: number;
  colors?: string[];
}

/** Largest first: the small things fill in round them. */
const COVER: Record<TerrainId, Cover[]> = {
  meadow: [
    { id: 'oak', n: 2, r: 8.5, odds: 0.75, colors: BROAD }, { id: 'apple', n: 1, r: 8.5, odds: 0.35, colors: BROAD.slice(0, 1) },
    { id: 'willow', n: 1, r: 9.5, odds: 0.25, colors: BROAD.slice(1, 2) }, { id: 'poplar', n: 2, r: 6, odds: 0.4, colors: BROAD },
    { id: 'rocks', n: 1, r: 7, odds: 0.25 }, { id: 'bush', n: 2, r: 5.5, colors: POSIES }, { id: 'rabbit', n: 1, r: 5, odds: 0.3 },
    { id: 'snowman', n: 1, r: 6, odds: 0.1 }, { id: 'flowers', n: 3, r: 7.5, colors: POSIES },
  ],
  soil: [
    { id: 'loam', n: 2, r: 14.5 }, { id: 'poplar', n: 2, r: 6, odds: 0.6, colors: BROAD }, { id: 'apple', n: 1, r: 8, odds: 0.4, colors: BROAD.slice(0, 1) },
    { id: 'bush', n: 3, r: 5.5, colors: POSIES }, { id: 'flowers', n: 2, r: 7, colors: ['--b:#d8432b'] }, { id: 'rabbit', n: 1, r: 5, odds: 0.3 },
  ],
  forest: [
    { id: 'oak', n: 6, r: 7, colors: BROAD }, { id: 'pine', n: 6, r: 6 }, { id: 'deer', n: 1, r: 7, odds: 0.35 }, { id: 'fir', n: 5, r: 5 },
    { id: 'poplar', n: 1, r: 5, colors: BROAD }, { id: 'log', n: 1, r: 8, odds: 0.4 }, { id: 'stump', n: 1, r: 6, odds: 0.35 },
    { id: 'toadstools', n: 2, r: 5, odds: 0.6, size: 0.7 }, { id: 'fern', n: 4, r: 5 },
  ],
  hills: [
    { id: 'hill', n: 2, r: 15 }, { id: 'oak', n: 1, r: 8, odds: 0.5, colors: BROAD }, { id: 'rocks', n: 2, r: 7 },
    { id: 'poplar', n: 1, r: 6, odds: 0.3, colors: BROAD }, { id: 'bush', n: 3, r: 5.5, colors: ['--b:#f2b632'] }, { id: 'goat', n: 1, r: 5, odds: 0.3 },
    { id: 'fern', n: 1, r: 5 },
  ],
  mountain: [
    { id: 'peak', n: 1, r: 17 }, { id: 'range', n: 1, r: 17 }, { id: 'pine', n: 4, r: 6 }, { id: 'rocks', n: 2, r: 7 }, { id: 'fir', n: 3, r: 5 },
    { id: 'goat', n: 1, r: 5, odds: 0.45 },
  ],
  water: [],
};

export interface Spot {
  id: PieceId;
  x: number;
  y: number;
  /** Room it takes up on the ground. */
  r: number;
  size: number;
  flip: boolean;
  colors?: string;
}

const inside = (x: number, y: number, r: number): boolean => {
  // Nothing hangs over the edge at the sides, and trees near the top would hide the hex behind.
  const half = Math.abs(y) <= 17 ? 36 : (36 * (34 - Math.abs(y))) / 17;
  return Math.abs(x) + r * 0.7 < half && y < 27 && y > -19;
};

const spots = new Map<string, Spot[]>();

/**
 * Everything that grows on a hex when it's left alone, back to front. It's settled once for each hex, so building there
 * clears a space and nothing else moves.
 */
function wild(at: number, t: TerrainId): Spot[] {
  const key = `${at}${t}`;
  const known = spots.get(key);
  if (known) return known;
  const rand = noise(at * 977 + t.length * 131 + 13);
  const out: Spot[] = [];
  for (const cover of COVER[t]) {
    const want = rand() < (cover.odds ?? 1) ? cover.n : 0;
    for (let i = 0, tries = 0; i < want && tries < 40; tries++) {
      const x = (rand() - 0.5) * 66;
      const y = -19 + rand() * 46;
      if (!inside(x, y, cover.r)) continue;
      // Things stand closer side by side than one behind the other, where they'd be hidden.
      if (out.some((s) => Math.hypot(s.x - x, (s.y - y) * 1.5) < (s.r + cover.r) * 0.86)) continue;
      out.push({
        id: cover.id,
        x,
        y,
        r: cover.r,
        // One of five sizes: enough that no two trees are alike, and few enough that each need only be printed once.
        size: (0.88 + Math.floor(rand() * 5) * 0.06) * (cover.size ?? 1),
        flip: rand() > 0.5 && (cover.id === 'deer' || cover.id === 'rabbit' || cover.id === 'goat'),
        colors: cover.colors?.[Math.floor(rand() * cover.colors.length)],
      });
      i++;
    }
  }
  out.sort((a, b) => a.y - b.y);
  spots.set(key, out);
  return out;
}

/** Whether something on the ground is in the way of the tracks leaving by these sides. */
function trodden(s: Spot, exits: number): boolean {
  for (let i = 0; i < 6; i++) {
    if (!(exits & (1 << i))) continue;
    const [ex, ey] = SIDE_AT[i]!;
    for (let k = 0; k <= 1.7; k += 0.2) if (Math.hypot(s.x - ex * k, (s.y - HUB - ey * k) * 1.3) < s.r * 0.55 + 4) return true;
  }
  return false;
}

/** What's still standing on a hex once there's a building on it, or a track through it. */
export function standing(at: number, t: TerrainId, built: boolean, exits: number): Spot[] {
  return wild(at, t).filter((s) => {
    if (exits && trodden(s, exits)) return false;
    if (!built) return true;
    const back = s.y < FOOT - 13;
    // Behind a building only something tall is worth keeping, and only out at the sides.
    return back ? Math.abs(s.x) > 13 && s.id !== 'hill' && s.id !== 'loam' && s.id !== 'range' && s.id !== 'peak' : Math.abs(s.x) > 27 + s.r * 0.35;
  });
}

export const Growth = ({ spots: list }: { spots: Spot[] }) => (
  <>
    {list.map((s, i) => (
      <Piece key={i} id={s.id} x={s.x} y={s.y} size={s.size} flip={s.flip} colors={s.colors} />
    ))}
  </>
);

// ---------------------------------------------------------------------------------------------
// The tile itself
// ---------------------------------------------------------------------------------------------

/** A mere, with whoever's on it. */
const Mere = ({ at }: { at: number }) => {
  const rand = noise(at * 331 + 7);
  const turn = rand() > 0.5;
  return (
    <>
      <path d={scallop(0, 0, 31, 27, 13, rand())} fill={C.paper} fill-opacity="0.16" />
      <path d={scallop(1, 1, 25, 21, 11, rand())} fill={C.tealDark} fill-opacity="0.22" />
      <Piece id="reeds" x={turn ? 24 : -24} y={-6} size={0.9} />
      <Piece id="reeds" x={turn ? -20 : 21} y={18} size={0.8} />
      <Piece id="lilies" x={turn ? -10 : 9} y={15} />
      <Piece id="duck" x={turn ? 4 : -8} y={-1 + rand() * 6} size={0.95} flip={turn} />
      {rand() > 0.45 && <Piece id="duck" x={turn ? 14 : 4} y={4 + rand() * 6} size={0.7} flip={turn} colors="--m:#8a6d3b;--d:#6d4431" />}
      {rand() > 0.5 && <Piece id="heron" x={turn ? 20 : -18} y={4} />}
      <g style="visibility:var(--winter,hidden)">
        <Line d="M-22-8l9 5-3 7 8 4M8-20l-4 9 9 4M16 6l-7 5 3 8" c={C.paper} w={0.8} o={0.9} />
        <path d="M-9 6l9-2 3 4-8 3zM10-6l7 0-2 4-6 1z" fill={C.paper} fill-opacity="0.5" />
      </g>
    </>
  );
};

const FACE = tile();
const SEAM = tile(1.2);

/** One hex of cardboard. The seams between them are part of the look. On its own, without an `at`, it's round 0,0. */
export const Tile = still<{ t: TerrainId; at?: number }>(({ t, at }) => {
  const [x, y] = at === undefined ? [0, 0] : centre(at);
  const face = at === undefined ? FACE : hexPath(at);
  return (
    <>
      <path d={face} style={`fill:${GROUND[t]}`} />
      <path d={face} fill={`url(#g-${t})`} />
      <g transform={`translate(${x} ${y})`}>
        {t === 'water' && <Mere at={at ?? 0} />}
        <path d="M-36-17 0-34 36-17l-4.6 2.2L0-29.6l-31.4 14.8V14.8L-36 17z" fill={C.paper} fill-opacity="0.2" />
        <path d="M36-17V17L0 34-36 17l4.6-2.2L0 29.6l31.4-14.8v-29.6z" fill={C.ink} fill-opacity="0.07" />
        <path d={SEAM} fill="none" stroke={C.ink} stroke-opacity="0.3" stroke-width="0.7" />
        <path d={FACE} fill="none" stroke={C.paper} stroke-opacity="0.75" stroke-width="1.2" />
      </g>
    </>
  );
});
