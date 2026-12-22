/**
 * Canvas helpers shared by all procedural art. Everything is drawn at RES times its logical size, so it
 * stays sharp when the map is shown large or on a high-density screen.
 */
export const RES = 4;
export const INK = '#22202b';

export type Ctx = CanvasRenderingContext2D;

export function canvas(w: number, h: number): { c: HTMLCanvasElement; g: Ctx } {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * RES);
  c.height = Math.ceil(h * RES);
  const g = c.getContext('2d')!;
  g.scale(RES, RES);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  return { c, g };
}

export function rrect(g: Ctx, x: number, y: number, w: number, h: number, r: number): void {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

export function circle(g: Ctx, x: number, y: number, r: number): void {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
}

export function ellipse(g: Ctx, x: number, y: number, rx: number, ry: number, rot = 0): void {
  g.beginPath();
  g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}

export function poly(g: Ctx, pts: number[]): void {
  g.beginPath();
  g.moveTo(pts[0]!, pts[1]!);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i]!, pts[i + 1]!);
  g.closePath();
}

export function line(g: Ctx, pts: number[], color = INK, width = 2.2): void {
  g.beginPath();
  g.moveTo(pts[0]!, pts[1]!);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i]!, pts[i + 1]!);
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke();
}

export function dot(g: Ctx, x: number, y: number, r: number, color: string): void {
  circle(g, x, y, r);
  g.fillStyle = color;
  g.fill();
}

// ---------------------------------------------------------------------------------------------
// Shapes as paths, for anything that gets shaded or clipped
// ---------------------------------------------------------------------------------------------

export function pPath(build: (p: Path2D) => void): Path2D {
  const p = new Path2D();
  build(p);
  return p;
}

export const pCircle = (x: number, y: number, r: number): Path2D => pPath((p) => p.arc(x, y, r, 0, Math.PI * 2));

export const pEllipse = (x: number, y: number, rx: number, ry: number, rot = 0): Path2D => pPath((p) => p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2));

export const pRect = (x: number, y: number, w: number, h: number, r = 0): Path2D => pPath((p) => p.roundRect(x, y, w, h, r));

export const pPoly = (pts: number[]): Path2D =>
  pPath((p) => {
    p.moveTo(pts[0]!, pts[1]!);
    for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i]!, pts[i + 1]!);
    p.closePath();
  });

export function fill(g: Ctx, path: Path2D, color: string | CanvasGradient): void {
  g.fillStyle = color;
  g.fill(path);
}

export function outline(g: Ctx, path: Path2D, color = INK, width = 2.2): void {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke(path);
}

/** A stroked limb, rail or tail, in one flat colour. */
export function limb(g: Ctx, path: Path2D, color: string, width: number): void {
  outline(g, path, color, width);
}

/** Paints whatever part of `path` a copy of itself, nudged by (dx, dy), doesn't cover. */
function crescent(g: Ctx, path: Path2D, dx: number, dy: number, color: string): void {
  const rest = new Path2D();
  rest.rect(-500, -500, 1500, 1500);
  rest.addPath(path, new DOMMatrix([1, 0, 0, 1, dx, dy]));
  g.fillStyle = color;
  g.fill(rest, 'evenodd');
}

/**
 * The house style: a flat wooden piece. One colour, one darker plane down the right, and no outline.
 * `path` must be one simple shape, and `color` a #rrggbb.
 */
export function cel(g: Ctx, path: Path2D, color: string, depth = 2.6): void {
  fill(g, path, color);
  g.save();
  g.clip(path);
  crescent(g, path, -depth * 1.9, -depth * 0.3, shade(color, -0.24));
  g.restore();
}

/** Lighter or darker version of a hex colour. `amount` from -1 to 1. */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number): number => Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount));
  const r = mix((n >> 16) & 255);
  const gg = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1)}`;
}

/** Deterministic noise for textures, so a room looks the same every time it is drawn. */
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
