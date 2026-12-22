/**
 * The home-screen icon: the inn on its own square of the board, lamps lit. Drawn in code like the rest of the
 * game's art, in a 64-unit square. Phones crop icons to a circle or anything else, so the ground runs to the
 * edges and everything but the smoke stays within 26 units of the middle.
 */
import { C } from '../../src/ui/art/palette.ts';
import { png } from '../png.ts';

type Point = readonly [number, number];
interface Shape {
  color: string;
  points: Point[];
  /** 0 to 1. */
  alpha?: number;
}

const poly = (color: string, ...points: Point[]): Shape => ({ color, points });
const box = (color: string, x: number, y: number, w: number, h: number): Shape => poly(color, [x, y], [x + w, y], [x + w, y + h], [x, y + h]);
const disc = (color: string, x: number, y: number, r: number, from = 0, to = 2): Shape =>
  poly(color, ...Array.from({ length: 49 }, (_, i): Point => {
    const a = Math.PI * (from + ((to - from) * i) / 48);
    return [x + r * Math.cos(a), y + r * Math.sin(a)];
  }));
const faint = (alpha: number, shape: Shape): Shape => ({ ...shape, alpha });

/** A window with an arched top, a frame, glazing bars and a sill. */
const pane = (x: number, y: number, dark = false): Shape[] => [
  disc(dark ? C.brownDark : C.brown, x, y, 2.6, 1, 2),
  box(dark ? C.brownDark : C.brown, x - 2.6, y - 0.2, 5.2, 5.2),
  disc(dark ? C.yellow : C.yellowLight, x, y, 1.9, 1, 2),
  box(dark ? C.yellow : C.yellowLight, x - 1.9, y - 0.2, 3.8, 4.5),
  box(dark ? C.brownDark : C.brown, x - 0.25, y - 1.9, 0.5, 6.2),
  box(dark ? C.brownDark : C.brown, x - 1.9, y + 1, 3.8, 0.5),
  box(C.cream, x - 3.1, y + 4.8, 6.2, 0.9),
];

function picture(): Shape[] {
  const out: Shape[] = [box(C.red, 0, 0, 64, 64)];
  // Sunbeams behind the roof, and the engraved rule round the square.
  for (let i = 0; i < 24; i += 2) {
    const a = (Math.PI * 2 * i) / 24;
    const b = (Math.PI * 2 * (i + 1)) / 24;
    out.push(faint(0.5, poly(C.redDark, [32, 34], [32 + 60 * Math.cos(a), 34 + 60 * Math.sin(a)], [32 + 60 * Math.cos(b), 34 + 60 * Math.sin(b)])));
  }
  // The hill it stands on, with rows of crops.
  out.push(disc(C.greenDark, 32, 92, 44), disc(C.green, 30, 93, 44));
  for (let i = 0; i < 7; i++) out.push(faint(0.6, poly(C.greenLight, [6 + i * 9, 64], [7.2 + i * 9, 64], [22.4 + i * 3.4, 52.5], [22 + i * 3.4, 52.5])));
  // The hard shadow, up and to the right.
  out.push(faint(0.55, poly(C.redDeep, [44, 50], [44, 28], [32, 12], [38, 8], [54, 22], [54, 46])));

  // The path to the door.
  out.push(poly(C.creamDark, [25.5, 51], [31.5, 51], [37, 64], [22, 64]), poly(C.creamDeep, [29.5, 51], [31.5, 51], [37, 64], [32, 64]));

  // The front wall, its timbers, and the side wall in shade.
  out.push(poly(C.cream, [14, 51], [14, 31], [27, 14], [38, 28.5], [38, 51]));
  out.push(poly(C.creamDeep, [38, 51], [38, 28], [48, 26], [48, 48.5]));
  out.push(box(C.stoneDark, 14, 48.6, 24, 2.4), poly(C.stoneDeep, [38, 51], [38, 48.6], [48, 46.3], [48, 48.5]));
  for (let i = 0; i < 6; i++) out.push(box(C.stoneLight, 14.4 + i * 4, 49, 3.2, 0.7));
  out.push(box(C.wood, 14, 37.4, 24, 1.3), box(C.wood, 14, 31, 1.3, 17.6), box(C.wood, 36.7, 29, 1.3, 19.6));
  out.push(poly(C.wood, [17, 37.4], [18.4, 37.4], [22, 30], [20.9, 29.4]), poly(C.wood, [35.4, 37.4], [34, 37.4], [31.8, 30], [32.9, 29.4]));
  out.push(poly(C.woodDark, [38, 38.7], [38, 37.4], [48, 35.6], [48, 36.8]), box(C.woodDark, 46.8, 27, 1.2, 21.4));

  // The roof: front gable boards, then the side slope with its rows of tiles.
  out.push(poly(C.tealDark, [27, 10], [38.5, 8], [51.5, 25.8], [39.6, 29]));
  for (let row = 0; row < 5; row++) {
    const t = (row + 1) / 5.4;
    const l: Point = [27 + 12.6 * t, 10 + 19 * t];
    const r: Point = [38.5 + 13 * t, 8 + 17.8 * t];
    for (let k = 0; k < 6; k++) {
      const u = (k + (row % 2 ? 0.5 : 0.25)) / 6;
      if (u < 0.97) out.push(disc(C.teal, l[0] + (r[0] - l[0]) * u + 0.2, l[1] + (r[1] - l[1]) * u - 0.9, 1, -0.055, 0.945));
    }
    out.push(faint(0.55, poly(C.tealLight, l, r, [r[0], r[1] + 0.3], [l[0], l[1] + 0.35])));
  }
  out.push(poly(C.teal, [27, 10], [11.4, 31], [14, 32.6], [27, 15]), poly(C.tealLight, [27, 10], [11.4, 31], [12.1, 31.5], [27, 11.4]));
  out.push(poly(C.teal, [27, 10], [39.6, 29], [37.6, 30.6], [27, 15]), poly(C.tealLight, [27, 10], [39.6, 29], [39, 29.4], [27, 11.4]));

  // The chimney, standing on the slope, and its smoke.
  out.push(poly(C.stone, [36.6, 8.6], [39.4, 8.6], [39.4, 16.4], [36.6, 16.9]), poly(C.stoneDeep, [39.4, 8.6], [41.2, 8.6], [41.2, 16.1], [39.4, 16.4]));
  out.push(box(C.stoneLight, 36, 7.6, 3.4, 1.4), box(C.stoneDark, 39.4, 7.6, 2.4, 1.4), box(C.stoneDark, 37, 11, 1.6, 0.4), box(C.stoneDark, 37.8, 13.4, 1.6, 0.4));
  out.push(disc(C.cream, 40.4, 5.6, 1.3), disc(C.cream, 43, 4.4, 1.8), disc(C.creamDark, 43.6, 4.1, 1));

  // Windows: one in the gable, one by the door, two round the side.
  out.push(...pane(27, 24.5), ...pane(19.6, 41.5), ...pane(43, 30.5, true).map((s) => ({ ...s, points: s.points.map(([x, y]): Point => [43 + (x - 43) * 0.75, y - (x - 43) * 0.18]) })));
  out.push(...pane(43, 41, true).map((s) => ({ ...s, points: s.points.map(([x, y]): Point => [43 + (x - 43) * 0.75, y - (x - 43) * 0.18]) })));

  // The door.
  out.push(disc(C.brownDark, 28.5, 43.4, 3.7, 1, 2), box(C.brownDark, 24.8, 43.2, 7.4, 7.8));
  out.push(disc(C.red, 28.5, 43.4, 2.9, 1, 2), box(C.red, 25.6, 43.2, 5.8, 7.8), box(C.redDark, 28.5, 43.2, 2.9, 7.8), disc(C.redDark, 28.5, 43.4, 2.9, 1.5, 2));
  out.push(poly(C.redDark, [28.5, 43.4], [28.5, 40.5], [31.2, 42.4], [31.4, 43.4]));
  out.push(box(C.redDeep, 27, 41, 0.3, 10), box(C.redDeep, 29.9, 41, 0.3, 10), disc(C.yellow, 30.6, 47, 0.6), box(C.stoneLight, 24, 50.4, 9, 1.4));

  // The sign: a crown, because that's how it ends.
  out.push(box(C.brownDark, 34.2, 38.9, 0.6, 1.8), box(C.brownDark, 32.8, 40.4, 3.4, 5), box(C.yellow, 33.2, 40.8, 2.6, 4.2));
  out.push(poly(C.redDeep, [33.5, 44.1], [33.4, 41.8], [34, 42.8], [34.5, 41.4], [35, 42.8], [35.6, 41.8], [35.5, 44.1]));

  // Bushes either side.
  for (const [x, y, r] of [[13.2, 50.4, 2.6], [16.6, 51.2, 2], [46.8, 49.4, 2.4], [43.4, 50.6, 1.8]] as const)
    out.push(disc(C.leafDark, x, y, r), disc(C.leaf, x - r * 0.2, y - r * 0.1, r * 0.78), disc(C.leafLight, x - r * 0.4, y - r * 0.4, r * 0.3));
  return out;
}

/** The icon as a PNG, `size` pixels square. */
export function icon(size: number): Buffer {
  // Each row of pixels is cut into this many slices; along a slice, the cover is exact.
  const slices = 6;
  const px = new Float64Array(size * size * 3);
  const cover = new Float64Array(size);
  const k = size / 64;
  for (const { color, points, alpha = 1 } of picture()) {
    const ink = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
    const ys = points.map((p) => p[1] * k);
    const bottom = Math.min(size, Math.ceil(Math.max(...ys)));
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y < bottom; y++) {
      cover.fill(0);
      for (let s = 0; s < slices; s++) {
        const at = (y + (s + 0.5) / slices) / k;
        const edges: number[] = [];
        points.forEach(([x1, y1], i) => {
          const [x2, y2] = points[(i + 1) % points.length]!;
          if (y1 > at !== y2 > at) edges.push(Math.min(size, Math.max(0, (((x2 - x1) * (at - y1)) / (y2 - y1) + x1) * k)));
        });
        edges.sort((a, b) => a - b);
        for (let e = 0; e + 1 < edges.length; e += 2) {
          const [from, to] = [edges[e]!, edges[e + 1]!];
          for (let x = Math.floor(from); x < to; x++) cover[x]! += (Math.min(to, x + 1) - Math.max(from, x)) / slices;
        }
      }
      for (let x = 0; x < size; x++) {
        const a = alpha * cover[x]!;
        if (a > 0) for (let c = 0; c < 3; c++) px[(y * size + x) * 3 + c]! += (ink[c]! - px[(y * size + x) * 3 + c]!) * a;
      }
    }
  }
  const rgba = new Uint8Array(size * size * 4).fill(255);
  for (let i = 0; i < size * size; i++) for (let c = 0; c < 3; c++) rgba[i * 4 + c] = Math.round(px[i * 3 + c]!);
  return png(size, rgba);
}
