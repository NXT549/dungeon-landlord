/**
 * The shape of the kingdom. Region borders are worked out from the region centres (each region is
 * everything nearer to its centre than to any other, give or take its `room`), then given a hand-drawn
 * wobble. Rivers and roads are smooth lines, kept as points too so scenery and bridges know where they run.
 */
import { REGIONS } from '../../data';
import type { RegionDef } from '../../data/types';
import { noise } from '../art/strokes';

export type P = [number, number];

/** Works something out the first time it's wanted, so the title needn't wait for a map it isn't showing yet. */
export function once<T>(work: () => T): () => T {
  let done: { it: T } | undefined;
  return () => (done ??= { it: work() }).it;
}

/** The island's coast, clockwise from the north-west. */
const COAST: P[] = [
  [95, 90], [210, 62], [300, 108], [405, 52], [520, 64], [612, 84], [720, 50], [852, 76], [912, 140], [884, 205], [948, 262], [930, 335], [962, 410],
  [926, 478], [948, 566], [880, 622], [792, 598], [738, 668], [648, 682], [566, 652], [490, 690], [398, 668], [300, 692], [214, 650], [118, 640],
  [78, 560], [98, 498], [48, 430], [72, 345], [42, 272], [84, 205], [58, 140],
];

const hash = (a: P, b: P): number => Math.imul(Math.round(a[0] * 7 + a[1] * 131), 2654435761) ^ Math.round(b[0] * 17 + b[1] * 311);

/** A straight edge made crooked. The same two ends always give the same line, whichever way round. */
function wobble(a: P, b: P, amount: number): P[] {
  const flip = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]);
  const [from, to] = flip ? [b, a] : [a, b];
  const rand = noise(hash(from, to));
  let line: P[] = [from, to];
  let size = amount;
  for (let level = 0; level < 3; level++) {
    const next: P[] = [line[0]!];
    for (let i = 1; i < line.length; i++) {
      const p = line[i - 1]!;
      const q = line[i]!;
      const dx = q[0] - p[0];
      const dy = q[1] - p[1];
      const length = Math.hypot(dx, dy) || 1;
      const push = (rand() - 0.5) * Math.min(size, length * 0.3);
      next.push([(p[0] + q[0]) / 2 - (dy / length) * push, (p[1] + q[1]) / 2 + (dx / length) * push], q);
    }
    line = next;
    size *= 0.55;
  }
  return flip ? line.reverse() : line;
}

const round = (p: P): P => [Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10];

function crooked(points: P[], amount: number): string {
  const out: P[] = [];
  points.forEach((p, i) => out.push(...wobble(round(p), round(points[(i + 1) % points.length]!), amount).slice(0, -1)));
  return `M${out.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z`;
}

/** What a region's `room` is worth. At the usual distance between centres it moves a border by exactly that. */
const pull = (r: RegionDef): number => (r.room ?? 0) * 320;

/** Cuts off whatever part of a polygon belongs to `other` rather than `site`. */
function clip(poly: P[], site: RegionDef, other: RegionDef): P[] {
  const nx = other.x - site.x;
  const ny = other.y - site.y;
  const along = 0.5 + (pull(site) - pull(other)) / (2 * (nx * nx + ny * ny));
  const mx = site.x + nx * along;
  const my = site.y + ny * along;
  const side = (p: P): number => (p[0] - mx) * nx + (p[1] - my) * ny;
  const out: P[] = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    const a = side(p);
    const b = side(q);
    if (a <= 0) out.push(p);
    if (a * b < 0) out.push([p[0] + ((q[0] - p[0]) * a) / (a - b), p[1] + ((q[1] - p[1]) * a) / (a - b)]);
  }
  return out;
}

export const COAST_PATH = crooked(COAST, 16);

/** The outline of each region, by id, to be clipped to the coast. */
export const REGION_PATHS: Record<string, string> = Object.fromEntries(
  REGIONS.map((r) => {
    let poly: P[] = [[-100, -100], [1100, -100], [1100, 820], [-100, 820]];
    for (const o of REGIONS) if (o !== r) poly = clip(poly, r, o);
    return [r.id, crooked(poly, 14)];
  }),
);

export function onLand([x, y]: P): boolean {
  let inside = false;
  let b = COAST.at(-1)!;
  for (const a of COAST) {
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) inside = !inside;
    b = a;
  }
  return inside;
}

export function regionAt([x, y]: P): string {
  const far = (r: RegionDef): number => (r.x - x) ** 2 + (r.y - y) ** 2 - pull(r);
  return REGIONS.reduce((best, r) => (far(r) < far(best) ? r : best)).id;
}

// ---------------------------------------------------------------------------------------------
// Rivers and roads
// ---------------------------------------------------------------------------------------------

export interface Line {
  d: string;
  /** The same line as points a few units apart. */
  at: P[];
}

/** A smooth line through some points. */
export function smooth(points: P[]): Line {
  let d = `M${points[0]!.map((n) => n.toFixed(1)).join(' ')}`;
  const at: P[] = [points[0]!];
  for (let i = 0; i < points.length - 1; i++) {
    const b = points[i]!;
    const c = points[i + 1]!;
    const a = points[i - 1] ?? b;
    const e = points[i + 2] ?? c;
    const p: P = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const q: P = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += `C${[...p, ...q, ...c].map((n) => n.toFixed(1)).join(' ')}`;
    const steps = Math.max(3, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 4));
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const u = 1 - t;
      const mix = (k: 0 | 1): number => u * u * u * b[k] + 3 * u * u * t * p[k] + 3 * u * t * t * q[k] + t * t * t * c[k];
      at.push([mix(0), mix(1)]);
    }
  }
  return { d, at };
}

/** Two rivers down from the mountains, and a brook that couldn't commit. */
export const RIVERS: (Line & { width: number })[] = [
  { width: 8, ...smooth([[462, 126], [438, 172], [426, 226], [414, 276], [372, 322], [334, 350], [312, 376], [296, 404], [268, 424], [240, 442], [226, 464], [216, 492], [200, 524], [172, 540], [130, 547], [84, 541]]) },
  { width: 8, ...smooth([[716, 196], [690, 238], [676, 286], [664, 332], [668, 382], [672, 432], [656, 494], [640, 548], [635, 610], [628, 692]]) },
  { width: 4, ...smooth([[862, 306], [838, 330], [822, 366], [826, 402], [806, 440], [794, 482], [802, 530], [790, 566], [792, 612]]) },
];

const home = REGIONS.find((r) => r.id === 'home')!;

/**
 * The lanes at home, from the inn's door. Customers come up the first two; then the way to the dungeon, the way
 * south, and the guild's own path.
 */
export const LANES: Line[] = [
  smooth([[home.x - 106, home.y + 30], [home.x - 74, home.y + 31], [home.x - 36, home.y + 23], [home.x, home.y + 9]]),
  smooth([[home.x + 110, home.y + 46], [home.x + 70, home.y + 42], [home.x + 34, home.y + 31], [home.x, home.y + 9]]),
  smooth([[home.x + 34, home.y + 31], [home.x + 56, home.y + 16], [home.x + 65, home.y - 10], [home.x + 60, home.y - 38], [home.x + 50, home.y - 60]]),
  smooth([[home.x, home.y + 9], [home.x + 7, home.y + 36], [home.x + 26, home.y + 64], [home.x + 40, home.y + 98]]),
  smooth([[home.x - 84, home.y - 26], [home.x - 90, home.y - 2], [home.x - 93, home.y + 15], [home.x - 90, home.y + 31]]),
];

/** The way to work, for an adventurer: out of the guild, past the inn (or through it), and into the dungeon. */
export const QUEST: Line = smooth(
  ([[-84, -24], [-90, -2], [-92, 16], [-86, 30], [-60, 29], [-36, 23], [0, 11], [34, 31], [56, 16], [65, -10], [60, -38], [50, -60]] as P[]).map(([x, y]): P => [home.x + x, home.y + y]),
);

/** Where the road from each neighbour joins them. */
const GATES: Record<string, P> = {
  pondside: LANES[0]!.at[0]!,
  butterby: LANES[0]!.at[0]!,
  henfield: LANES[1]!.at[0]!,
  saltlick: LANES[3]!.at.at(-1)!,
  tollbridge: [home.x + 64, home.y - 16],
  oddwick: [home.x - 82, home.y - 28],
};

/** Neighbours nobody has built a road between. */
const TRACKLESS = new Set([
  'anvil-gloomwood', 'anvil-tollbridge', 'cinder-ladleford', 'frostgate-highkeep', 'frostgate-ladleford',
  'henfield-tollbridge', 'murmur-tollbridge', 'oddwick-pondside', 'sable-valour', 'glory-sable',
  'crown-whitefell', 'gloomwood-pennyworth', 'henfield-saltlick', 'highkeep-valour',
]);

/** A road between every pair of neighbours worth visiting, with a bend in it. */
export const ROADS: Line[] = REGIONS.flatMap((r) =>
  r.next
    .filter((id) => r.id < id && !TRACKLESS.has(`${r.id}-${id}`))
    .map((id) => {
      const other = REGIONS.find((o) => o.id === id)!;
      const end = (a: RegionDef, b: RegionDef): P => (a.id === 'home' ? GATES[b.id]! : [a.x, a.y + 4]);
      const from = end(r, other);
      const to = end(other, r);
      const rand = noise(hash([r.x, r.y], [other.x, other.y]));
      const bend = (t: number, amount: number): P => {
        const push = (rand() - 0.5) * amount;
        return [from[0] + (to[0] - from[0]) * t - (to[1] - from[1]) * push, from[1] + (to[1] - from[1]) * t + (to[0] - from[0]) * push];
      };
      return smooth([from, bend(0.33, 0.3), bend(0.67, 0.3), to]);
    }),
);

/** Where a road meets water: the point, and the road's angle there in degrees. */
export const bridges = once(() => {
  const out: { x: number; y: number; turn: number }[] = [];
  for (const road of [...LANES, ...ROADS])
    for (const river of RIVERS)
      for (let i = 1; i < road.at.length; i++) {
        const a = road.at[i - 1]!;
        const b = road.at[i]!;
        const abx = b[0] - a[0];
        const aby = b[1] - a[1];
        for (let j = 1; j < river.at.length; j++) {
          const c = river.at[j - 1]!;
          const acx = c[0] - a[0];
          const acy = c[1] - a[1];
          // Steps along a line are a few units long, so nearly all of them can be ruled out at a glance.
          if (Math.abs(acx) > 16 || Math.abs(acy) > 16) continue;
          const d = river.at[j]!;
          const cdx = d[0] - c[0];
          const cdy = d[1] - c[1];
          const den = abx * cdy - aby * cdx;
          if (Math.abs(den) < 1e-9) continue;
          const t = (acx * cdy - acy * cdx) / den;
          const u = (acx * aby - acy * abx) / den;
          if (t < 0 || t >= 1 || u < 0 || u >= 1) continue;
          out.push({ x: a[0] + abx * t, y: a[1] + aby * t, turn: (Math.atan2(aby, abx) * 180) / Math.PI });
        }
      }
  return out;
});
