/**
 * The shape of the kingdom. Region borders are worked out from the region centres (each region is
 * everything nearer to its centre than to any other), then given a hand-drawn wobble.
 */
import { REGIONS } from '../../data';

export type P = [number, number];

/** The island's coast, clockwise from the north-west. */
const COAST: P[] = [
  [95, 90], [210, 62], [300, 108], [405, 52], [520, 64], [612, 84], [720, 50], [852, 76], [912, 140], [884, 205], [948, 262], [930, 335], [962, 410],
  [926, 478], [948, 566], [880, 622], [792, 598], [738, 668], [648, 682], [566, 652], [490, 690], [398, 668], [300, 692], [214, 650], [118, 640],
  [78, 560], [98, 498], [48, 430], [72, 345], [42, 272], [84, 205], [58, 140],
];

/** Deterministic noise, so the map is the same every time it's drawn. */
export function noise(seed: number): () => number {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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

/** Cuts off whatever part of a polygon is nearer to `other` than to `site`. */
function clip(poly: P[], site: P, other: P): P[] {
  const nx = other[0] - site[0];
  const ny = other[1] - site[1];
  const mx = (other[0] + site[0]) / 2;
  const my = (other[1] + site[1]) / 2;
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
    for (const o of REGIONS) if (o !== r) poly = clip(poly, [r.x, r.y], [o.x, o.y]);
    return [r.id, crooked(poly, 14)];
  }),
);

export function onLand([x, y]: P): boolean {
  let inside = false;
  for (let i = 0, j = COAST.length - 1; i < COAST.length; j = i++) {
    const [xi, yi] = COAST[i]!;
    const [xj, yj] = COAST[j]!;
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function regionAt([x, y]: P): string {
  let best = REGIONS[0]!;
  for (const r of REGIONS) if (Math.hypot(r.x - x, r.y - y) < Math.hypot(best.x - x, best.y - y)) best = r;
  return best.id;
}
