/**
 * Canvas helpers shared by all procedural art. Everything is drawn at RES times its logical size, so it
 * stays sharp when the map is shown large or on a high-density screen.
 */
export const RES = 2;
export const INK = '#241a26';
export const PAPER = '#fff4de';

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

/** Fills the current path, then outlines it in ink. */
export function ink(g: Ctx, fill: string | CanvasGradient, width = 2.2): void {
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = width;
  g.stroke();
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

/** Lighter or darker version of a hex colour. `amount` from -1 to 1. */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number): number => Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount));
  const r = mix((n >> 16) & 255);
  const gg = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1)}`;
}

/**
 * The paper cut-out look: a light border around the whole silhouette, as if it had been cut out of a
 * magazine with slightly careless scissors.
 */
export const CUT_PAD = Math.ceil(2.5 * RES) + 1;

export function cutOut(src: HTMLCanvasElement, border = 2.5): HTMLCanvasElement {
  const pad = Math.ceil(border * RES) + 1;
  const out = document.createElement('canvas');
  out.width = src.width + pad * 2;
  out.height = src.height + pad * 2;
  const g = out.getContext('2d')!;
  const steps = 12;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    g.drawImage(src, pad + Math.cos(a) * border * RES, pad + Math.sin(a) * border * RES);
  }
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = PAPER;
  g.fillRect(0, 0, out.width, out.height);
  g.globalCompositeOperation = 'source-over';
  g.drawImage(src, pad, pad);
  return out;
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
