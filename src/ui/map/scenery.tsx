/** The kingdom's furniture: trees, hills, houses and castles, each drawn around its own foot at 0,0. */
import type { Terrain } from '../../data/types';
import { noise, onLand, regionAt, type P } from './geometry';

export const INK = '#22202b';

/**
 * The map is a game board and everything on it a flat wooden piece: no outlines, light from the left, a
 * darker plane on the right, and a hard shadow lying on the board. `w` is half the width, `h` the height.
 */
export const Shade = ({ w, h }: { w: number; h: number }) => (
  <path d={`M${-w} 0H${w}l${h * 0.55} ${-h * 0.26}H${-w + h * 0.55}z`} fill={INK} opacity="0.2" />
);

const Tree = () => (
  <g>
    <Shade w={3} h={18} />
    <path d="M-1.2 0v-7h2.4v7z" fill="#6d4431" />
    <circle cy="-12" r="7.2" fill="#2f7d5b" />
    <path d="M0-19.2a7.2 7.2 0 0 1 0 14.4z" fill="#22604a" />
  </g>
);

const Pine = () => (
  <g>
    <Shade w={5} h={20} />
    <path d="M0-23 7 0H-7z" fill="#1f6a5c" />
    <path d="M0-23 7 0H0z" fill="#154c47" />
  </g>
);

const Peak = ({ snow }: { snow: boolean }) => (
  <g>
    <Shade w={18} h={22} />
    <path d="M-19 0 0-29 19 0z" fill={snow ? '#9fc0cc' : '#a3806d'} />
    <path d="M0-29 19 0H3z" fill={snow ? '#6f98a9' : '#7a5a4e'} />
    <path d="M0-29 7.2-18 2-14.5-2.5-18-7.2-18z" fill="#fffaf0" />
  </g>
);

const Hill = () => (
  <g>
    <path d="M-17 0a17 13 0 0 1 34 0z" fill="#8fae4c" />
    <path d="M0-13a17 13 0 0 1 17 13H4q3-7-4-13z" fill="#70903a" />
  </g>
);

const Field = () => (
  <g>
    <path d="M-15-2-9-13 17-10 12 2z" fill="#e39a2f" />
    <path d="M-13-5.7 13.2-.8 14.3-3.6-11.3-8.8zM-10-11.2 15.4-6.4 16.3-8.5-9-13z" fill="#f8d27a" />
  </g>
);

const Reeds = () => (
  <g>
    <ellipse rx="11" ry="4.2" fill="#2c7f8a" />
    <path d="M-5 1v-11M0 2v-15M5 1v-10" fill="none" stroke="#235a48" stroke-width="1.3" />
    <path d="M-5-9v-4M0-12v-4M5-8v-4" fill="none" stroke="#a5522f" stroke-width="2.6" stroke-linecap="round" />
  </g>
);

/** The little wooden house every property game has too few of. */
export const House = ({ roof = '#d8432b' }: { roof?: string }) => (
  <g>
    <Shade w={8} h={15} />
    <path d="M-8 0v-8h11v8z" fill="#fff6e3" />
    <path d="M3 0v-8h6v8z" fill="#d9c4a3" />
    <path d="M-9.5-7.5-2.5-16l7 8.5z" fill={roof} />
    <path d="M-2.5-16H4l6.5 8.5h-6z" fill={roof} />
    <path d="M-2.5-16H4l6.5 8.5h-6z" fill={INK} opacity="0.28" />
    <path d="M-4.5 0v-4.5h3.5V0z" fill={INK} />
  </g>
);

export const Boat = () => (
  <g>
    <path d="M-15 4H15" stroke="#fffaf0" stroke-opacity="0.5" stroke-width="1.5" />
    <path d="M-14-4h28l-6 8h-17z" fill="#d8432b" />
    <path d="M-1-6v-19L-11-6z" fill="#fffaf0" />
    <path d="M1-6v-16L12-6z" fill="#f2b632" />
  </g>
);

/** A rival's seat: a rook, flying a flag in their colour. */
export const Castle = ({ color }: { color: string }) => (
  <g>
    <Shade w={13} h={28} />
    <path d="M0-28v-15" stroke={INK} stroke-width="1.4" />
    <path d="M.5-43h15l-4 4.5 4 4.5H.5z" fill={color} stroke={INK} stroke-width="1.2" stroke-linejoin="round" />
    <path d="M-12-28h6v4h3v-4h6v4h3v-4h6v10h-3l2.5 14H-11.5L-9-18h-3z" fill="#fffaf0" />
    <path d="M3-28v4h3v-4h6v10H9l2.5 14H4z" fill="#d5c8b4" />
    <path d="M-14-4h28v5h-28z" fill="#fffaf0" />
    <path d="M4-4h10v5H4z" fill="#d5c8b4" />
    <path d="M-3.5-4v-6a3.5 3.5 0 0 1 7 0v6z" fill={INK} />
  </g>
);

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

const PIECES: Record<Terrain, (i: number) => preact.JSX.Element> = {
  meadow: (i) => (i % 4 === 0 ? <House /> : <Tree />),
  farm: (i) => (i % 3 === 0 ? <House roof="#a5522f" /> : <Field />),
  forest: (i) => (i % 2 ? <Pine /> : <Tree />),
  mountain: (i) => (i % 3 === 2 ? <Pine /> : <Peak snow={false} />),
  hills: (i) => (i % 4 === 3 ? <Tree /> : <Hill />),
  marsh: (i) => (i % 3 === 2 ? <Tree /> : <Reeds />),
  coast: (i) => (i % 3 === 0 ? <House roof="#2a7f8c" /> : <Tree />),
  snow: (i) => (i % 2 ? <Pine /> : <Peak snow />),
};

export interface Spot {
  x: number;
  y: number;
  key: string;
  terrain: Terrain;
  i: number;
}

/**
 * Scatters scenery through a region, keeping clear of the middle (where its name and buildings are)
 * and of anything listed in `avoid` as [x, y, radius].
 */
export function scatter(region: { id: string; x: number; y: number; terrain: Terrain }, seed: number, count: number, avoid: [number, number, number][]): Spot[] {
  const rand = noise(seed * 977 + 13);
  const spots: Spot[] = [];
  for (let tries = 0; tries < 400 && spots.length < count; tries++) {
    const angle = rand() * Math.PI * 2;
    const radius = 26 + rand() * 62;
    const p: P = [region.x + Math.cos(angle) * radius, region.y + Math.sin(angle) * radius * 0.85];
    const clear =
      onLand(p) &&
      onLand([p[0], p[1] - 22]) &&
      onLand([p[0], p[1] + 8]) &&
      regionAt(p) === region.id &&
      !avoid.some(([x, y, r]) => Math.hypot(p[0] - x, p[1] - y) < r) &&
      !spots.some((s) => Math.hypot(p[0] - s.x, p[1] - s.y) < 17);
    if (clear) spots.push({ x: p[0], y: p[1], key: `${region.id}-${spots.length}`, terrain: region.terrain, i: spots.length });
  }
  return spots;
}

export const Scenery = ({ spot }: { spot: Spot }) => <g transform={`translate(${spot.x.toFixed(1)} ${spot.y.toFixed(1)})`}>{PIECES[spot.terrain](spot.i)}</g>;
