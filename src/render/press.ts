/**
 * The press. Every picture in the game is written as SVG, and a browser paints an SVG again, shape by shape, each time it comes
 * into view. For an icon that's nothing. The island is nine thousand shapes, a thousand of them textured, and there was a touch
 * screen somewhere that took twenty seconds to turn a page. So whatever is big is set here as a list of marks, printed on a
 * canvas, and is one flat picture from then on.
 *
 * It's a small press. It knows the elements and attributes the drawings use and refuses any others, so that a test can hold every
 * drawing up to it. Setting needs no browser. Printing does.
 */
import { Fragment, type ComponentChildren, type FunctionComponent, type VNode } from 'preact';
import type { Inks } from './seasons';
import { finish, type Job } from './spare';

type G = CanvasRenderingContext2D;
type Props = Record<string, unknown> & { children?: ComponentChildren };
export type Matrix = readonly [a: number, b: number, c: number, d: number, e: number, f: number];
export type Box = readonly [left: number, top: number, right: number, bottom: number];

/** Works something out once for each string it's asked about. */
function once<T>(work: (text: string) => T): (text: string) => T {
  const known = new Map<string, T>();
  return (text) => {
    let found = known.get(text);
    if (found === undefined) known.set(text, (found = work(text)));
    return found;
  };
}

// ---------------------------------------------------------------------------------------------
// Where things are
// ---------------------------------------------------------------------------------------------

const SAME: Matrix = [1, 0, 0, 1, 0, 0];

const times = (m: Matrix, n: Matrix): Matrix => [
  m[0] * n[0] + m[2] * n[1],
  m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3],
  m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4],
  m[1] * n[4] + m[3] * n[5] + m[5],
];

const NUMBER = /-?(?:\d*\.\d+|\d+)/g;

/** What a `transform` comes to. */
const matrixOf = once((text): Matrix => {
  let m = SAME;
  for (const [, name, list] of text.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const [a = 0, b, c = 0] = (list!.match(NUMBER) ?? []).map(Number);
    if (name === 'translate') m = times(m, [1, 0, 0, 1, a, b ?? 0]);
    else if (name === 'scale') m = times(m, [a, 0, 0, b ?? a, 0, 0]);
    else if (name === 'rotate') {
      const [cos, sin] = [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)];
      m = times(times(m, [1, 0, 0, 1, b ?? 0, c]), times([cos, sin, -sin, cos, 0, 0], [1, 0, 0, 1, -(b ?? 0), -c]));
    } else throw new Error(`The press can’t ${name}.`);
  }
  return m;
});

export const NOWHERE: Box = [Infinity, Infinity, -Infinity, -Infinity];
export const both = (a: Box, b: Box): Box => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
const apart = (a: Box, b: Box): boolean => a[0] > b[2] || a[2] < b[0] || a[1] > b[3] || a[3] < b[1];

/** Where a box ends up, `more` wider all round to begin with. */
export function moved(m: Matrix, [x0, y0, x1, y1]: Box, more = 0): Box {
  let out = NOWHERE;
  for (const x of [x0 - more, x1 + more])
    for (const y of [y0 - more, y1 + more]) {
      const [px, py] = [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
      out = both(out, [px, py, px, py]);
    }
  return out;
}

/** The room a path takes up. It can say a little more than the truth, where there are curves, but never less. */
export const roomOf = once((d): Box => {
  const parts = d.match(/[a-z]|-?(?:\d*\.\d+|\d+)/gi) ?? [];
  let [x0, y0, x1, y1] = NOWHERE as [number, number, number, number];
  const see = (x: number, y: number, by = 0): void => {
    x0 = Math.min(x0, x - by);
    y0 = Math.min(y0, y - by);
    x1 = Math.max(x1, x + by);
    y1 = Math.max(y1, y + by);
  };
  let i = 0;
  const n = (): number => Number(parts[i++]);
  let [x, y, homeX, homeY] = [0, 0, 0, 0];
  // The last handle of a curve, which a smooth one after it carries on from.
  let [hx, hy] = [0, 0];
  let to = '';
  while (i < parts.length) {
    if (/[a-z]/i.test(parts[i]!)) to = parts[i++]!;
    const small = to >= 'a';
    const [ox, oy] = small ? [x, y] : [0, 0];
    const [fromX, fromY] = [x, y];
    let handle = false;
    switch (to.toLowerCase()) {
      case 'm':
        [x, y] = [ox + n(), oy + n()];
        [homeX, homeY] = [x, y];
        to = small ? 'l' : 'L';
        break;
      case 'l':
        [x, y] = [ox + n(), oy + n()];
        break;
      case 'h':
        x = ox + n();
        break;
      case 'v':
        y = oy + n();
        break;
      case 'c':
        see(ox + n(), oy + n());
        [hx, hy, handle] = [ox + n(), oy + n(), true];
        [x, y] = [ox + n(), oy + n()];
        break;
      case 's':
        see(2 * x - hx, 2 * y - hy);
        [hx, hy, handle] = [ox + n(), oy + n(), true];
        [x, y] = [ox + n(), oy + n()];
        break;
      case 'q':
        [hx, hy, handle] = [ox + n(), oy + n(), true];
        [x, y] = [ox + n(), oy + n()];
        break;
      case 't':
        [hx, hy, handle] = [2 * x - hx, 2 * y - hy, true];
        [x, y] = [ox + n(), oy + n()];
        break;
      case 'a': {
        let [rx, ry] = [Math.abs(n()), Math.abs(n())];
        i++;
        const long = n() === 1;
        i++;
        [x, y] = [ox + n(), oy + n()];
        // Radii too short to reach are stretched until they do.
        const [dx, dy] = [(x - fromX) / 2, (y - fromY) / 2];
        const short = Math.max(1, Math.hypot(dx / rx, dy / ry));
        [rx, ry] = [rx * short, ry * short];
        const r = Math.max(rx, ry);
        const sag = rx === ry ? Math.sqrt(Math.max(0, r * r - dx * dx - dy * dy)) : 0;
        const by = long ? r + (sag || r) : r - sag;
        see(fromX, fromY, by);
        see(x, y, by);
        break;
      }
      case 'z':
        [x, y] = [homeX, homeY];
        break;
      default:
        throw new Error(`The press can’t follow ${to || d}.`);
    }
    if (handle) see(hx, hy);
    else [hx, hy] = [x, y];
    see(x, y);
  }
  return [x0, y0, x1, y1];
});

// ---------------------------------------------------------------------------------------------
// Setting: from a drawing to a list of marks
// ---------------------------------------------------------------------------------------------

interface Shape {
  /** Path data, whatever it was before. */
  d: string;
  fill: string;
  fillAlpha: number;
  stroke: string;
  strokeAlpha: number;
  width: number;
  cap: CanvasLineCap;
  join: CanvasLineJoin;
  dash: number[];
}

/** A few words, centred on 0,0. */
interface Words {
  text: string;
  /** As CSS has it, but for the family, which is whatever the page is set in. */
  font: string;
  spacing: number;
  ink: string;
  alpha: number;
}

/** A small drawing that's printed once at each size it's wanted, and then put down whole. */
export interface Stamp {
  name: string;
  marks: Mark[];
  box: Box;
}

/** One thing to go down on the paper, and the room it takes up there. */
export interface Mark {
  m: Matrix;
  box: Box;
  shape?: Shape;
  words?: Words;
  stamp?: Stamp;
}

/** Whatever has an `id`, for whatever refers to it. */
export type Plates = ReadonlyMap<string, VNode<Props>>;

/** Everything that's needed to set and print in one season's inks, and whatever's worth keeping of what has been set in them. */
export interface Case {
  inks: Inks;
  plates: Plates;
  stamps: Map<string, Stamp>;
  /** What each still part of the board came to when it was last set, by what it was given. */
  stills: Map<unknown, Map<string, Mark[]>>;
}

export const newCase = (inks: Inks, plates: Plates): Case => ({ inks, plates, stamps: new Map(), stills: new Map() });

/**
 * Marks part of a drawing as worth a stamp of its own. The name has to say everything about how it looks, since that's all the
 * press goes by. Drawn live, it's just whatever is inside it.
 */
export const Stamped: FunctionComponent<{ name: string }> = ({ children }) => children;

/** What a group hands down to whatever is in it. */
interface Pen extends Omit<Shape, 'd' | 'dash'> {
  m: Matrix;
  inks: Inks;
  hidden: boolean;
  dash: string;
  anchor: string;
  slant: string;
  weight: string;
}

const PEN: Omit<Pen, 'inks'> = {
  m: SAME, hidden: false, fill: '#000', fillAlpha: 1, stroke: 'none', strokeAlpha: 1, width: 1, cap: 'butt', join: 'miter', dash: '',
  anchor: 'start', slant: 'normal', weight: '400',
};

const styleOf = once((text): [name: string, value: string][] =>
  text.split(';').filter(Boolean).map((s) => [s.slice(0, s.indexOf(':')).trim(), s.slice(s.indexOf(':') + 1).trim()]),
);

/** Follows a custom property to an ink. */
function mix(value: string, inks: Inks): string {
  if (!value.startsWith('var(')) return value;
  const [, name = '', spare] = /^var\((--[\w-]+)(?:,\s*(.*))?\)$/.exec(value) ?? [];
  const found = inks[name] ?? spare;
  if (found === undefined) throw new Error(`The press is out of ${value}.`);
  return mix(found, inks);
}

/** What each element sees to for itself. */
const OWN = new Set(['children', 'style', 'id', 'd', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'href', 'font-size', 'letter-spacing']);

/** The pen for one element, or for everything in it. */
function dip(pen: Pen, props: Props): Pen {
  const next = { ...pen };
  const set = (name: string, raw: unknown): void => {
    if (raw === undefined || raw === null) return;
    const value = String(raw);
    if (name === 'transform') next.m = times(pen.m, matrixOf(value));
    else if (name === 'fill') next.fill = mix(value, next.inks);
    else if (name === 'stroke') next.stroke = mix(value, next.inks);
    else if (name === 'fill-opacity') next.fillAlpha = Number(value);
    else if (name === 'stroke-opacity') next.strokeAlpha = Number(value);
    else if (name === 'stroke-width') next.width = Number(value);
    else if (name === 'stroke-linecap') next.cap = value as CanvasLineCap;
    else if (name === 'stroke-linejoin') next.join = value as CanvasLineJoin;
    else if (name === 'stroke-dasharray') next.dash = value;
    else if (name === 'visibility') next.hidden = mix(value, next.inks) === 'hidden';
    else if (name === 'text-anchor') next.anchor = value;
    else if (name === 'font-style') next.slant = value;
    else if (name === 'font-weight') next.weight = value;
    else if (name.startsWith('--')) next.inks = { ...next.inks, [name]: mix(value, pen.inks) };
    else if (!OWN.has(name)) throw new Error(`The press doesn’t know what to do about ${name}.`);
  };
  for (const name in props) set(name, props[name]);
  if (props.style) for (const [name, value] of styleOf(String(props.style))) set(name, value);
  return next;
}

const n = (value: unknown): number => Number(value ?? 0);

/** Every shape there is, as path data. */
function outlineOf(type: string, p: Props): string {
  if (type === 'path') return String(p.d);
  if (type === 'rect') return `M${n(p.x)} ${n(p.y)}h${n(p.width)}v${n(p.height)}h${-n(p.width)}z`;
  if (type !== 'circle' && type !== 'ellipse') throw new Error(`The press has no ${type}.`);
  const [x, y, rx, ry] = [n(p.cx), n(p.cy), n(p.rx ?? p.r), n(p.ry ?? p.r)];
  return `M${x - rx} ${y}a${rx} ${ry} 0 0 1 ${rx * 2} 0a${rx} ${ry} 0 0 1 ${-rx * 2} 0z`;
}

/** Whether it's one of `still`'s, which only want drawing again when they're given something new. */
const isStill = (type: unknown): boolean => (type as { prototype?: { shouldComponentUpdate?: unknown } }).prototype?.shouldComponentUpdate !== undefined;

/** Lays a component out, the way Preact would. They're pictures, so there's never any more to it than that. */
function unfold({ type, props }: VNode<Props>): ComponentChildren {
  const Type = type as unknown as { new (p: Props): { render: () => ComponentChildren }; (p: Props): ComponentChildren; prototype?: { render?: unknown } };
  return Type.prototype?.render ? new Type(props).render() : Type(props);
}

/** Everything in a drawing with an `id`. */
export function platesIn(art: ComponentChildren): Plates {
  const out = new Map<string, VNode<Props>>();
  const look = (node: ComponentChildren): void => {
    if (Array.isArray(node)) return node.forEach((one) => look(one as ComponentChildren));
    if (node === null || typeof node !== 'object') return;
    const it = node as VNode<Props>;
    if (typeof it.type === 'function' && (it.type as unknown) !== Fragment) return look(unfold(it));
    if (it.props.id) out.set(String(it.props.id), it);
    else look(it.props.children);
  };
  look(art);
  return out;
}

/** One mark, for one element that makes one. */
function markOf(type: string, props: Props, { m, inks: _inks, hidden, dash, anchor, slant, weight, ...look }: Pen): Mark | null {
  if (hidden) return null;
  if (type === 'text') {
    if (anchor !== 'middle') throw new Error('The press only centres its lettering.');
    const [text, size, spacing] = [String(props.children), n(props['font-size']), n(props['letter-spacing'])];
    const at = times(m, [1, 0, 0, 1, n(props.x), n(props.y)]);
    const half = (text.length * (size + spacing)) / 2;
    const words = { text, font: `${slant} ${weight} ${size}px`, spacing, ink: look.fill, alpha: look.fillAlpha };
    return { m: at, box: moved(at, [-half, -size, half, size / 2]), words };
  }
  if (look.fill === 'none' && look.stroke === 'none') return null;
  const d = outlineOf(type, props);
  // A sharp corner sticks out up to four times as far as half the line, which is where SVG gives up on it.
  const more = look.stroke === 'none' ? 0 : look.width * (look.join === 'miter' ? 2 : 0.75);
  return { m, box: moved(m, roomOf(d), more), shape: { ...look, d, dash: (dash.match(NUMBER) ?? []).map(Number) } };
}

/**
 * Sets a drawing: adds every mark in it to `out`, in the order they go down. With `stamping`, which is for the board, whatever there
 * are dozens of is set as stamps, and a still part that was given the same as last time isn't set again. A picture with one of
 * everything is better without.
 */
export function* set(art: ComponentChildren, kit: Case, out: Mark[], stamping = false): Job {
  const pen: Pen = { ...PEN, inks: kit.inks };
  const { stills } = kit;
  if (stamping) kit.stills = new Map();
  yield* lay(art, pen, kit, out, stamping ? { pen, stills } : null);
}

/** What's inside a drawing, to be got through from the front. Not a function that calls itself, so that it can stop anywhere. */
function* lay(art: ComponentChildren, start: Pen, kit: Case, out: Mark[], board: { pen: Pen; stills: Case['stills'] } | null): Job {
  const left: [node: ComponentChildren, pen: Pen, top?: boolean][] = [[art, start, true]];
  for (let next = left.pop(); next; next = left.pop()) {
    const [node, pen, top] = next;
    if (node === null || node === undefined || typeof node === 'boolean') continue;
    if (Array.isArray(node)) {
      for (let i = node.length; i-- > 0; ) left.push([node[i] as ComponentChildren, pen]);
      continue;
    }
    if (typeof node !== 'object') throw new Error(`The press can’t set ${String(node)}.`);
    const it = node as VNode<Props>;
    const { type, props } = it;
    if ((type as unknown) === Fragment) {
      left.push([props.children, pen]);
    } else if (typeof type === 'function') {
      if (board && (type as unknown) === Stamped) {
        yield* stamp(String(props.name), pen.m, '', props.children, kit, out);
      } else if (board && !top && pen === board.pen && isStill(type)) {
        // It would say it needn't be drawn again if it was given the same, so it needn't be set again either.
        const given = Object.values(props).join('|');
        let marks = board.stills.get(type)?.get(given);
        if (!marks) yield* lay(unfold(it), pen, kit, (marks = []), board);
        if (!kit.stills.has(type)) kit.stills.set(type, new Map());
        kit.stills.get(type)!.set(given, marks);
        for (const mark of marks) out.push(mark);
      } else {
        left.push([unfold(it), pen]);
      }
    } else if (type === 'g') {
      left.push([props.children, dip(pen, props)]);
    } else if (type === 'use') {
      const plate = kit.plates.get(String(props.href).slice(1));
      if (!plate) throw new Error(`The press has no plate for ${String(props.href)}.`);
      const [style, inside] = [String(props.style ?? ''), plate.props.children];
      if (board && !pen.hidden) yield* stamp(`${String(props.href)} ${style}`, times(pen.m, matrixOf(String(props.transform ?? ''))), style, inside, kit, out);
      else left.push([inside, dip(pen, props)]);
    } else {
      const mark = markOf(type, props, dip(pen, props));
      if (mark) out.push(mark);
    }
    yield;
  }
}

/** Sets a stamp, if there isn't one by that name yet, and a mark where it goes. */
function* stamp(name: string, m: Matrix, style: string, inside: ComponentChildren, kit: Case, out: Mark[]): Job {
  let it = kit.stamps.get(name);
  if (!it) {
    const marks: Mark[] = [];
    yield* lay(inside, dip({ ...PEN, inks: kit.inks }, { style }), kit, marks, null);
    it = { name, marks, box: marks.reduce((box, mark) => both(box, mark.box), NOWHERE) };
    kit.stamps.set(name, it);
  }
  // Some have nothing to show until winter.
  if (it.marks.length > 0) out.push({ m, box: moved(m, it.box), stamp: it });
}

// ---------------------------------------------------------------------------------------------
// Printing: from a list of marks to a canvas
// ---------------------------------------------------------------------------------------------

/** What's been got ready for printing at one size, or thereabouts. */
export interface Tray {
  textures: Map<string, CanvasPattern>;
  cuts: Map<string, { c: HTMLCanvasElement; x: number; y: number }>;
}

export const tray = (): Tray => ({ textures: new Map(), cuts: new Map() });

/** Gives a canvas's memory back. Safari isn't in any hurry to do it by itself. */
export const scrap = (c: HTMLCanvasElement): void => void (c.width = c.height = 0);

export function clear(t: Tray): void {
  for (const { c } of t.cuts.values()) scrap(c);
  t.cuts.clear();
  t.textures.clear();
}

interface Sheet {
  c: HTMLCanvasElement;
  g: G;
}

/**
 * Paper to print on. Browsers would give each one a layer of its own on the graphics card, which is no use to a picture that never
 * changes, and Safari's engine loses what's on it when the page it's on is put away. To ask for one that's to be read back is to ask
 * for a plain picture, in memory, that's put on the page like any other.
 */
export function sheet(w: number, h: number, options?: CanvasRenderingContext2DSettings): Sheet {
  const c = document.createElement('canvas');
  [c.width, c.height] = [Math.max(1, w), Math.max(1, h)];
  const g = c.getContext('2d', { ...options, willReadFrequently: true });
  // There's a limit to the canvas a phone will allow, and what's over it can't be drawn on.
  if (!g) throw new Error('There’s no canvas left.');
  return { c, g };
}

const path = once((d) => new Path2D(d));

/** A tile of texture has to be a whole number of pixels: so this many repeats of one that isn't, for as near as makes no difference. */
function repeats(px: number): number {
  let many = 1;
  while (many < 20 && Math.abs(Math.round(px * many) / (px * many) - 1) > 0.008) many++;
  return many;
}

/** Gets a texture ready, `size` pixels to a unit. */
function texture(g: G, id: string, size: number, kit: Case): CanvasPattern {
  const plate = kit.plates.get(id);
  if (!plate) throw new Error(`The press has no texture called ${id}.`);
  const [w, h] = [n(plate.props.width), n(plate.props.height)];
  const [across, down] = [repeats(w * size), repeats(h * size)];
  const { c, g: t } = sheet(Math.round(w * size * across), Math.round(h * size * down));
  const [kx, ky] = [c.width / (w * across), c.height / (h * down)];
  const marks: Mark[] = [];
  finish(set(plate.props.children, kit, marks));
  for (let x = 0; x < across; x++)
    for (let y = 0; y < down; y++) {
      const at: Matrix = [kx, 0, 0, ky, x * w * kx, y * h * ky];
      t.save();
      t.setTransform(...at);
      t.beginPath();
      t.rect(0, 0, w, h);
      t.clip();
      finish(strike(t, marks, at, kit, tray()));
      t.restore();
    }
  const pattern = g.createPattern(c, 'repeat')!;
  pattern.setTransform(new DOMMatrix([...times(matrixOf(String(plate.props.patternTransform ?? '')), [1 / kx, 0, 0, 1 / ky, 0, 0])]));
  return pattern;
}

/** A letter at a time, because not every browser can space them out by itself. */
function letter(g: G, { text, font, spacing }: Words): void {
  g.font = `${font} ${getComputedStyle(document.documentElement).fontFamily}`;
  g.textAlign = 'left';
  const upTo = (i: number): number => g.measureText(text.slice(0, i)).width + spacing * i;
  const start = -upTo(text.length) / 2;
  for (let i = 0; i < text.length; i++) g.fillText(text[i]!, start + upTo(i), 0);
}

/** Puts marks on the paper, or as many of them as touch `only`. `base` is where the drawing goes on it. Stops for breath after each. */
function* strike(g: G, marks: readonly Mark[], base: Matrix, kit: Case, ready: Tray, only?: Box): Job {
  g.miterLimit = 4;
  for (const { m: own, box, shape, words, stamp } of marks) {
    if (only && apart(box, only)) continue;
    const m = times(base, own);
    if (stamp) {
      const name = `${stamp.name} ${m[0].toFixed(3)} ${m[1].toFixed(3)} ${m[2].toFixed(3)} ${m[3].toFixed(3)}`;
      let cut = ready.cuts.get(name);
      if (!cut) {
        const at: Matrix = [m[0], m[1], m[2], m[3], 0, 0];
        const [x0, y0, x1, y1] = moved(at, stamp.box);
        const [x, y] = [Math.floor(x0) - 1, Math.floor(y0) - 1];
        const { c, g: small } = sheet(Math.ceil(x1) + 1 - x, Math.ceil(y1) + 1 - y);
        yield* strike(small, stamp.marks, times([1, 0, 0, 1, -x, -y], at), kit, ready);
        ready.cuts.set(name, (cut = { c, x, y }));
      }
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      // On whole pixels, or it would blur.
      g.drawImage(cut.c, Math.round(m[4]) + cut.x, Math.round(m[5]) + cut.y);
      yield;
      continue;
    }
    const inked = (ink: string): string | CanvasPattern => {
      if (!ink.startsWith('url(')) return ink;
      const id = ink.slice(5, -1);
      const size = Math.max(0.05, Math.round(Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) * 20) / 20);
      const name = `${id} ${size}`;
      let pattern = ready.textures.get(name);
      if (!pattern) ready.textures.set(name, (pattern = texture(g, id, size, kit)));
      return pattern;
    };
    g.setTransform(...m);
    if (words) {
      g.globalAlpha = words.alpha;
      g.fillStyle = words.ink;
      letter(g, words);
    } else if (shape) {
      const p = path(shape.d);
      if (shape.fill !== 'none') {
        g.globalAlpha = shape.fillAlpha;
        g.fillStyle = inked(shape.fill);
        g.fill(p);
      }
      if (shape.stroke !== 'none') {
        g.globalAlpha = shape.strokeAlpha;
        g.strokeStyle = inked(shape.stroke);
        g.lineWidth = shape.width;
        g.lineCap = shape.cap;
        g.lineJoin = shape.join;
        g.setLineDash(shape.dash);
        g.stroke(p);
      }
    }
    yield;
  }
}

/** From pixels back to the drawing, for a base that only ever moves it and makes it bigger. */
const under = ([k, , , , left, top]: Matrix, [x0, y0, x1, y1]: Box): Box => [(x0 - left) / k, (y0 - top) / k, (x1 - left) / k, (y1 - top) / k];

/** How many marks to a look. */
const LOOK = 40;

/** Prints whatever part of a drawing falls on a sheet that size, and hands it over when it's all there. */
export function* print(w: number, h: number, marks: readonly Mark[], base: Matrix, kit: Case, ready: Tray, options?: CanvasRenderingContext2DSettings): Generator<void, Sheet> {
  const made = sheet(w, h, options);
  let done = false;
  try {
    let n = 0;
    for (const _ of strike(made.g, marks, base, kit, ready, under(base, [0, 0, w, h]))) {
      // Chrome only makes a note of what it's asked to draw, and does the lot when somebody next looks, which would be all at once.
      if (++n % LOOK === 0) made.g.getImageData(0, 0, 1, 1);
      yield;
    }
    done = true;
    return made;
  } finally {
    // Called off half way.
    if (!done) scrap(made.c);
  }
}
