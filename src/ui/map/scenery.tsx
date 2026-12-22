/** The kingdom's furniture: trees, hills, houses and castles, each drawn around its own foot at 0,0. */
import type { Terrain } from '../../data/types';
import { noise, onLand, regionAt, type P } from './geometry';

export const INK = '#1b2440';

const Tree = () => (
  <g>
    <ellipse cy="0" rx="7" ry="2" fill="#0003" />
    <path d="M0 0v-5" stroke="#6b4527" stroke-width="2.4" />
    <circle cy="-10" r="7" fill="#3f9b46" stroke={INK} stroke-width="1" />
    <circle cx="-2" cy="-12" r="3.2" fill="#6cc05a" />
  </g>
);

const Pine = () => (
  <g>
    <ellipse rx="6" ry="1.8" fill="#0003" />
    <path d="M0 0v-3" stroke="#6b4527" stroke-width="2" />
    <path d="M0-20 7-9H3l5 7H-8l5-7h-4z" fill="#24774e" stroke={INK} stroke-width="1" stroke-linejoin="round" />
  </g>
);

const Peak = ({ snow }: { snow: boolean }) => (
  <g stroke={INK} stroke-width="1.1" stroke-linejoin="round">
    <path d="M-19 0 0-28 19 0z" fill={snow ? '#b9cbe0' : '#9a8f86'} />
    <path d="M0-28 19 0H5z" fill={snow ? '#93a9c8' : '#776d66'} stroke="none" />
    <path d="M-7-18 0-28 7-18 3-20 0-17-3-20z" fill="#fff" />
  </g>
);

const Hill = () => <path d="M-16 0c4-14 28-14 32 0z" fill="#8fbf52" stroke={INK} stroke-width="1" />;

const Field = () => (
  <g>
    <path d="M-15-2-9-13 17-10 12 2z" fill="#f2cd55" stroke={INK} stroke-width="1" stroke-linejoin="round" />
    <path d="M-9-4 11-1M-7-8l19 3" stroke="#c99a2b" stroke-width="1.2" />
  </g>
);

const Reeds = () => (
  <g>
    <ellipse rx="10" ry="4" fill="#4aa3b8" stroke={INK} stroke-width="0.8" />
    <path d="M-5 0c0-6-1-8-2-10M0 1v-12M5 0c0-5 2-8 3-9" fill="none" stroke="#4d7a2e" stroke-width="1.4" />
  </g>
);

export const House = ({ roof = '#d9573f' }: { roof?: string }) => (
  <g stroke={INK} stroke-width="1" stroke-linejoin="round">
    <ellipse cy="1" rx="10" ry="2.4" fill="#0003" stroke="none" />
    <path d="M-7 0v-9H7V0z" fill="#fbe9c6" />
    <path d="M-10-8 0-17 10-8z" fill={roof} />
    <path d="M-2 0v-5h4v5z" fill="#7a4b2a" />
  </g>
);

export const Boat = () => (
  <g stroke={INK} stroke-width="1" stroke-linejoin="round">
    <path d="M-13-4h26l-5 7h-16z" fill="#9c6336" />
    <path d="M0-4v-18" fill="none" />
    <path d="M1-21 12-8H1z" fill="#fdf6e8" />
  </g>
);

/** A rival's seat: walls, two towers and a flag in their colour. */
export const Castle = ({ color }: { color: string }) => (
  <g stroke={INK} stroke-width="1.1" stroke-linejoin="round">
    <ellipse cy="1" rx="19" ry="4" fill="#0004" stroke="none" />
    <path d="M-15 0v-18h4v3h3v-3h3v18z M5 0v-18h4v3h3v-3h3v18z" fill="#d8d3cc" />
    <path d="M-5 0v-12h3v3h4v-3h3v12z" fill="#eeeae3" />
    <path d="M-2.5 0v-5a2.5 2.5 0 0 1 5 0v5z" fill="#5a3b26" />
    <path d="M0-12v-17" fill="none" />
    <path d="M0-29h13l-3 4 3 4H0z" fill={color} />
  </g>
);

export const GROUND: Record<Terrain, string> = {
  meadow: '#9ccf5b',
  farm: '#c4d463',
  forest: '#69ad55',
  mountain: '#b5b39a',
  hills: '#b3c860',
  marsh: '#82b88a',
  coast: '#d8d58a',
  snow: '#e8f1fa',
};

const PIECES: Record<Terrain, (i: number) => preact.JSX.Element> = {
  meadow: (i) => (i % 4 === 0 ? <House /> : <Tree />),
  farm: (i) => (i % 3 === 0 ? <House roof="#b9632f" /> : <Field />),
  forest: (i) => (i % 2 ? <Pine /> : <Tree />),
  mountain: (i) => (i % 3 === 2 ? <Pine /> : <Peak snow={false} />),
  hills: (i) => (i % 4 === 3 ? <Tree /> : <Hill />),
  marsh: (i) => (i % 3 === 2 ? <Tree /> : <Reeds />),
  coast: (i) => (i % 3 === 0 ? <House roof="#3c7fb8" /> : <Tree />),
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
