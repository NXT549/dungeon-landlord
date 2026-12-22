/** What grows, grazes and gets built on each kind of ground, and where it ends up. */
import { REGIONS } from '../../data';
import type { RegionDef, Terrain } from '../../data/types';
import { C } from '../art/palette';
import { noise, strew } from '../art/strokes';
import { LANES, RIVERS, ROADS, onLand, once, regionAt, type P } from './geometry';
import type { PieceId } from './pieces';

export const GROUND: Record<Terrain, string> = {
  meadow: '#a9c96f',
  farm: '#f4cd72',
  forest: '#6fae86',
  mountain: '#d3b79c',
  hills: '#c9d47c',
  marsh: '#86bfa9',
  coast: '#f6e0a6',
  snow: '#eef3ee',
};

const TUFTS = ['l-.7-2.2m1 2.2v-2.8m1.1 2.8l.7-2.1', 'l-.5-1.7m.9 1.7l.3-2.1', 'q.2-1.5-.6-2.5m1.3 2.5q-.1-1.7.7-2.7'];
const CURVES = ['q4-2.2 8 0', 'q3-1.7 6 .3', 'q5-2 9 .6'];

/** The print under everything: grass, scree, sand. One tile for each kind of ground. */
const PRINTS: Record<Terrain, [marks: string, color: string, width: number][]> = {
  meadow: [
    [strew(64, 64, 26, 11, TUFTS), '#86ad4b', 0.6],
    [strew(64, 64, 14, 12, TUFTS), '#cbe297', 0.55],
    [strew(64, 64, 9, 13, ['h.01m1.7.6h.01']), C.paper, 1.2],
    [strew(64, 64, 5, 14, ['h.01']), C.yellow, 1.3],
  ],
  farm: [
    [strew(64, 64, 20, 21, ['h5.5', 'h3.5', 'h7']), '#dfae48', 0.6],
    [strew(64, 64, 15, 22, TUFTS), '#c98d2b', 0.55],
    [strew(64, 64, 12, 23, ['h.01', 'h.01m1.5-.8h.01']), '#fdeab9', 1.1],
  ],
  forest: [
    [strew(64, 64, 34, 31, ['q.8-1.2 1.6 0', 'q.7 1 1.5 0', 'l1.2-1']), '#4f9270', 0.65],
    [strew(64, 64, 14, 32, TUFTS), '#9bd0b1', 0.55],
    [strew(64, 64, 5, 33, ['h.01']), C.red, 1.1],
  ],
  mountain: [
    [strew(64, 64, 26, 41, ['l2 -2.6', 'l1.4-2', 'l2.4-2.2m.4 1.2l1-1']), '#b3937a', 0.65],
    [strew(64, 64, 16, 42, ['h.01', 'h.01m1.3.5h.01']), '#8d6f5c', 1],
    [strew(64, 64, 10, 43, CURVES), '#e9d3bd', 0.6],
  ],
  hills: [
    [strew(64, 64, 15, 51, CURVES), '#a7b552', 0.65],
    [strew(64, 64, 18, 52, TUFTS), '#94a344', 0.55],
    [strew(64, 64, 9, 53, ['h.01', 'h.01m1.6.4h.01']), '#fffbe6', 1.1],
  ],
  marsh: [
    [strew(64, 64, 24, 61, ['h4', 'h2.5m1 0h2', 'h6']), '#5f9e89', 0.7],
    [strew(64, 64, 16, 62, TUFTS), '#3f7f6a', 0.6],
    [strew(64, 64, 10, 63, ['h3', 'h5']), '#bfe3d6', 0.6],
  ],
  coast: [
    [strew(64, 64, 60, 71, ['h.01']), '#dcb971', 0.8],
    [strew(64, 64, 12, 72, CURVES), '#e6c887', 0.65],
    [strew(64, 64, 10, 73, TUFTS), '#a9b06a', 0.55],
    [strew(64, 64, 4, 74, ['h.01']), C.pink, 1.2],
  ],
  snow: [
    [strew(64, 64, 14, 81, CURVES), '#bdd2d8', 0.7],
    [strew(64, 64, 34, 82, ['h.01']), '#ffffff', 1.2],
    [strew(64, 64, 14, 83, ['h.01']), '#a9c3cb', 0.8],
  ],
};

export const GroundDefs = () => (
  <>
    {(Object.keys(PRINTS) as Terrain[]).map((t) => (
      <pattern key={t} id={`g-${t}`} width="64" height="64" patternUnits="userSpaceOnUse">
        {PRINTS[t].map(([d, color, width], i) => (
          <path key={i} d={d} fill="none" stroke={color} stroke-width={width} stroke-linecap="round" />
        ))}
      </pattern>
    ))}
  </>
);

/** Tree colours: the usual, a lighter green, and two that have noticed it's autumn. */
const FOLIAGE = [
  '', '--l:#c3d982;--m:#8fae4c;--d:#70903a', '', '--l:#fbd97e;--m:#e9a93a;--d:#c27f17', '', '--l:#f6b07a;--m:#dd6f3c;--d:#a94a22',
];
const ROOFS = ['--roof:#d8432b', '--roof:#a5522f', '--roof:#2a7f8c', '--roof:#e39a2f', '--roof:#7b66b8'];

interface Cover {
  id: PieceId;
  /** How many, and how much room each one wants round its foot. */
  n: number;
  r: number;
  colors?: string[];
}

/** Largest first: the small things fill in round them. */
const COVER: Record<Terrain, Cover[]> = {
  meadow: [
    { id: 'cottage', n: 3, r: 11, colors: ROOFS }, { id: 'townhouse', n: 1, r: 9, colors: ROOFS }, { id: 'haystacks', n: 1, r: 11 },
    { id: 'oak', n: 6, r: 7.5, colors: FOLIAGE }, { id: 'apple', n: 2, r: 8 }, { id: 'poplar', n: 4, r: 5.5, colors: FOLIAGE },
    { id: 'cow', n: 2, r: 6 }, { id: 'sign', n: 1, r: 5 }, { id: 'bush', n: 5, r: 5 },
  ],
  farm: [
    { id: 'mill', n: 1, r: 14 }, { id: 'wheat', n: 2, r: 15 }, { id: 'cabbages', n: 1, r: 15 }, { id: 'barn', n: 1, r: 13 },
    { id: 'lavender', n: 1, r: 15 }, { id: 'furrows', n: 1, r: 15 }, { id: 'cottage', n: 2, r: 11, colors: ROOFS },
    { id: 'haystacks', n: 2, r: 10 }, { id: 'apple', n: 3, r: 7.5 }, { id: 'poplar', n: 3, r: 5.5 }, { id: 'scarecrow', n: 1, r: 6 },
    { id: 'cow', n: 2, r: 6 }, { id: 'bush', n: 4, r: 5, colors: ['--b:#f2b632'] },
  ],
  forest: [
    { id: 'tent', n: 1, r: 10 }, { id: 'oak', n: 9, r: 6.5, colors: FOLIAGE }, { id: 'pine', n: 9, r: 5.5 }, { id: 'fir', n: 7, r: 5 },
    { id: 'poplar', n: 3, r: 5, colors: FOLIAGE }, { id: 'stump', n: 1, r: 8 }, { id: 'toadstools', n: 3, r: 6 },
    { id: 'bush', n: 5, r: 4.5 },
  ],
  mountain: [
    { id: 'peak', n: 4, r: 16 }, { id: 'range', n: 3, r: 16 }, { id: 'pine', n: 7, r: 5.5 }, { id: 'rocks', n: 4, r: 7 },
    { id: 'fir', n: 5, r: 5 }, { id: 'stump', n: 1, r: 8 },
  ],
  hills: [
    { id: 'hill', n: 4, r: 16 }, { id: 'vines', n: 2, r: 16 }, { id: 'cottage', n: 2, r: 11, colors: ROOFS },
    { id: 'oak', n: 4, r: 7.5, colors: FOLIAGE }, { id: 'poplar', n: 4, r: 5.5 }, { id: 'cow', n: 1, r: 6 }, { id: 'rocks', n: 2, r: 7 },
    { id: 'bush', n: 4, r: 5 },
  ],
  marsh: [
    { id: 'pond', n: 5, r: 13 }, { id: 'willow', n: 4, r: 9.5 }, { id: 'cottage', n: 1, r: 11, colors: ['--roof:#8a7a4a'] },
    { id: 'heron', n: 2, r: 6 }, { id: 'stump', n: 1, r: 8 }, { id: 'fir', n: 3, r: 5 }, { id: 'toadstools', n: 1, r: 6 },
    { id: 'bush', n: 5, r: 5, colors: ['--b:#fbd97e'] },
  ],
  coast: [
    { id: 'cottage', n: 3, r: 11, colors: ['--roof:#2a7f8c', '--roof:#5b9bd8'] }, { id: 'dune', n: 3, r: 12 },
    { id: 'umbrella', n: 6, r: 7.5 }, { id: 'hut', n: 3, r: 7.5, colors: ['', '--roof:#d8432b', '--roof:#e39a2f'] },
    { id: 'fishrack', n: 1, r: 9 }, { id: 'townhouse', n: 1, r: 9, colors: ['--roof:#2a7f8c'] }, { id: 'rocks', n: 3, r: 7 },
    { id: 'bush', n: 3, r: 5 },
  ],
  snow: [
    { id: 'snowpeak', n: 3, r: 16 }, { id: 'snowrange', n: 2, r: 16 }, { id: 'cabin', n: 2, r: 11 }, { id: 'snowpine', n: 9, r: 5.5 },
    { id: 'snowman', n: 1, r: 6 }, { id: 'rocks', n: 2, r: 7 }, { id: 'fir', n: 3, r: 5 },
  ],
};

export interface Spot {
  id: PieceId;
  x: number;
  y: number;
  flip?: boolean;
  size?: number;
  colors?: string;
}

type Circle = [x: number, y: number, r: number];

const home = REGIONS.find((r) => r.id === 'home')!;

const tracks = once((): Circle[] => [
  ...[...LANES, ...ROADS].flatMap((l) => l.at.map(([x, y]): Circle => [x, y, 2])),
  ...RIVERS.flatMap((l) => l.at.map(([x, y]): Circle => [x, y, l.width / 2 + 1])),
]);

/**
 * Finds room in a region for whatever belongs there, keeping off the roads, the rivers, the coast and
 * anything in `avoid`. Things stand closer side by side than one behind the other, where they'd be hidden.
 */
export function scatter(region: RegionDef, seed: number, avoid: Circle[], reach = 92): Spot[] {
  const rand = noise(seed * 977 + 13);
  const blocked = [...avoid, ...tracks().filter((t) => Math.hypot(t[0] - region.x, t[1] - region.y) < reach + 20)];
  const taken: Circle[] = [];
  const spots: Spot[] = [];
  const room = ([x, y]: P, r: number): boolean =>
    regionAt([x, y]) === region.id &&
    onLand([x - r, y]) &&
    onLand([x + r, y]) &&
    onLand([x, y + 7]) &&
    onLand([x, y - 12 - r]) &&
    blocked.every((b) => Math.hypot(b[0] - x, b[1] - y) > b[2] + r * 0.62) &&
    taken.every((t) => Math.hypot(t[0] - x, (t[1] - y) * 1.5) > (t[2] + r) * 0.86);
  for (const cover of COVER[region.terrain]) {
    for (let i = 0, tries = 0; i < cover.n && tries < 70; tries++) {
      const angle = rand() * Math.PI * 2;
      const far = Math.sqrt(rand()) * reach;
      const p: P = [region.x + Math.cos(angle) * far, region.y + Math.sin(angle) * far];
      if (!room(p, cover.r)) continue;
      taken.push([p[0], p[1], cover.r]);
      spots.push({
        id: cover.id,
        x: p[0],
        y: p[1],
        size: 0.88 + rand() * 0.24,
        flip: cover.id === 'cow' && rand() > 0.5,
        colors: cover.colors?.[Math.floor(rand() * cover.colors.length)],
      });
      i++;
    }
  }
  return spots;
}

/** Roughly how much room a letter needs in print: thin ones, narrow ones, wide ones, capitals and the rest. */
const letterWidth = (c: string): number => (/[ijl ’]/.test(c) ? 3 : /[frst]/.test(c) ? 4.1 : /[mwGHMNOQ]/.test(c) ? 8.5 : /[A-Z]/.test(c) ? 6.8 : 5.9);

/** How long a region's name plate is, with whoever owns it at one end. */
export const plateWidth = (r: RegionDef): number => Math.round([...r.name].reduce((n, c) => n + letterWidth(c), 28));

/** Parts of your own patch that lean over the border: the neighbours' trees keep clear. */
const LEANING: Circle[] = ([[112, -10, 24], [122, 24, 16], [-62, 82, 20], [-50, 104, 20], [-108, -28, 14], [84, -72, 16], [98, 84, 14], [70, 88, 14]] as Circle[]).map(([x, y, r]) => [home.x + x, home.y + y, r]);

/** Every tree, cow and cottage outside your own region, which is laid out by hand in Home.tsx. */
export const spots = once(() =>
  REGIONS.flatMap((r, i) =>
    r.id === 'home'
      ? []
      : scatter(r, i + 1, [
          ...LEANING,
          [r.x, r.y - 14, 27],
          ...[-0.4, 0, 0.4].map((k): Circle => [r.x + plateWidth(r) * k, r.y + 16, 14]),
          ...(r.sight ? [[r.x + r.sight.x, r.y + r.sight.y - 6, 23] as Circle, [r.x + r.sight.x, r.y + r.sight.y - 22, 15] as Circle] : []),
        ]),
  ),
);
