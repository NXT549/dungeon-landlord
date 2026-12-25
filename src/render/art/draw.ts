/**
 * Canvas helpers for the portraits. Shapes are SVG path data, which is the shortest way to write one down,
 * and are drawn RES times their logical size, so they stay sharp when they're shown large.
 */
import { WEAVES, type Weave, type WeaveName } from './weaves';

const RES = 6;
export const INK = '#22202b';
export const GOLD = '#f2c14e';
export const WHITE = '#ffffff';
export const CREAM = '#fff6e3';
export const RED = '#d9483b';

export type Ctx = CanvasRenderingContext2D;
export type Shape = Path2D | string;

export function canvas(w: number, h: number): { c: HTMLCanvasElement; g: Ctx } {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * RES);
  c.height = Math.ceil(h * RES);
  // They're drawn to be read straight back and made into images, so there's no use the graphics card having them, and Safari's engine is
  // two or three times as quick without it.
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.scale(RES, RES);
  g.lineJoin = 'round';
  g.lineCap = 'round';
  return { c, g };
}

const path = (s: Shape): Path2D => (typeof s === 'string' ? new Path2D(s) : s);

export function oval(x: number, y: number, rx: number, ry = rx, turn = 0): Path2D {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  return p;
}

export function box(x: number, y: number, w: number, h: number, r = 0): Path2D {
  const p = new Path2D();
  p.roundRect(x, y, w, h, r);
  return p;
}

export function fill(g: Ctx, s: Shape, color: string): void {
  g.fillStyle = color;
  g.fill(path(s));
}

/** Lines in one colour: creases, seams, whiskers, and limbs if it's wide enough. */
export function ink(g: Ctx, s: Shape, color = INK, width = 0.7): void {
  g.strokeStyle = color;
  g.lineWidth = width;
  g.stroke(path(s));
}

/** A row of stitches. */
export function stitch(g: Ctx, s: Shape, color: string, width = 0.6, dash = 1.3): void {
  g.setLineDash([dash, dash]);
  ink(g, s, color, width);
  g.setLineDash([]);
}

export function dot(g: Ctx, x: number, y: number, r: number, color: string): void {
  fill(g, oval(x, y, r), color);
}

/** Draws with 0,0 somewhere else, and to another scale. */
export function at(g: Ctx, x: number, y: number, scale: number, draw: () => void, turn = 0): void {
  g.save();
  g.translate(x, y);
  g.rotate(turn);
  g.scale(scale, scale);
  draw();
  g.restore();
}

/** Draws only where `s` is. */
export function inside(g: Ctx, s: Shape, draw: () => void): void {
  g.save();
  g.clip(path(s));
  draw();
  g.restore();
}

const patterns = new Map<WeaveName, CanvasPattern>();

/** A printed texture, ready to fill with. */
function weave(g: Ctx, name: WeaveName): CanvasPattern {
  let p = patterns.get(name);
  if (!p) {
    const t: Weave = WEAVES[name];
    const { c, g: tile } = canvas(t.w, t.h);
    // A repeat has to be a whole number of pixels, so it's stretched to fit and squeezed back.
    tile.setTransform(c.width / t.w, 0, 0, c.height / t.h, 0, 0);
    tile.globalAlpha = t.ink;
    ink(tile, t.d, t.color ?? INK, t.width);
    p = g.createPattern(c, 'repeat')!;
    p.setTransform(new DOMMatrix().rotateSelf(t.turn ?? 0).scaleSelf(t.w / c.width, t.h / c.height));
    patterns.set(name, p);
  }
  return p;
}

/** Lays a printed texture over a shape. */
export function etch(g: Ctx, s: Shape, name: WeaveName, strength = 1): void {
  g.save();
  g.globalAlpha *= strength;
  g.fillStyle = weave(g, name);
  g.fill(path(s));
  g.restore();
}

/**
 * The house style: a flat wooden piece. One colour, and one darker plane down the right with an engraver's
 * lines through it. No outline. The shape must be one simple outline, and `color` a #rrggbb.
 */
export function cel(g: Ctx, s: Shape, color: string, depth = 2.6): void {
  const p = path(s);
  fill(g, p, color);
  // Whatever a copy of the shape, nudged to the left, doesn't cover.
  const rest = new Path2D();
  rest.rect(-500, -500, 1500, 1500);
  rest.addPath(p, new DOMMatrix([1, 0, 0, 1, -depth * 1.9, -depth * 0.3]));
  g.save();
  g.clip(p);
  g.fillStyle = shade(color, -0.2);
  g.fill(rest, 'evenodd');
  if (depth >= 1.6) {
    g.fillStyle = weave(g, 'hatch');
    g.fill(rest, 'evenodd');
  }
  g.restore();
}

/** Lighter or darker version of a hex colour. `amount` from -1 to 1. */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number): number => Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount));
  return `#${((1 << 24) | (mix((n >> 16) & 255) << 16) | (mix((n >> 8) & 255) << 8) | mix(n & 255)).toString(16).slice(1)}`;
}
