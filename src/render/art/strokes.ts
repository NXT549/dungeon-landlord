/**
 * Generators for the fiddly parts of a drawing: a tree's bumpy edge, a hundred blades of grass. Each gives
 * back path data, so a whole coat of fleece is still one shape. All seeded, so nothing changes between draws.
 */

/** Deterministic noise, so a picture is the same every time it's drawn. */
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

/** Two decimals is a fiftieth of a pixel up close. Nobody has complained. */
export const f = (n: number): string => String(Math.round(n * 100) / 100);

/** A bumpy ring: a tree, a cloud, a sheep. */
export function scallop(cx: number, cy: number, rx: number, ry: number, bumps: number, turn = 0): string {
  const at = (i: number): [number, number] => {
    const a = ((i + turn) / bumps) * Math.PI * 2;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  };
  let d = `M${at(0).map(f).join(' ')}`;
  for (let i = 1; i <= bumps; i++) {
    const [x, y] = at(i);
    const [px, py] = at(i - 1);
    const r = f(Math.hypot(x - px, y - py) * 0.56);
    d += `A${r} ${r} 0 0 1 ${f(x)} ${f(y)}`;
  }
  return `${d}z`;
}

const everywhere = (_x: number, _y: number): boolean => true;

/** The same small mark, spread evenly through an ellipse: leaves, fleece, pebbles. `keep` can leave some out. */
export function flecks(cx: number, cy: number, rx: number, ry: number, count: number, mark: string, keep = everywhere, turn = 0): string {
  let d = '';
  for (let i = 0; i < count; i++) {
    const a = i * 2.399963 + turn;
    const r = Math.sqrt((i + 0.5) / count);
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (keep(x, y)) d += `M${f(cx + x * rx)} ${f(cy + y * ry)}${mark}`;
  }
  return d;
}

/** The same mark in rows and columns, each row pushed along by `lean`. */
export function grid(x: number, y: number, cols: number, rows: number, dx: number, dy: number, mark: string, lean = 0): string {
  let d = '';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) d += `M${f(x + c * dx + r * lean)} ${f(y + r * dy)}${mark}`;
  return d;
}

/** Marks thrown about a rectangle at random, for ground cover. */
export function strew(w: number, h: number, count: number, seed: number, marks: string[]): string {
  const rand = noise(seed);
  let d = '';
  for (let i = 0; i < count; i++) d += `M${f(rand() * w)} ${f(rand() * h)}${marks[Math.floor(rand() * marks.length)]}`;
  return d;
}
