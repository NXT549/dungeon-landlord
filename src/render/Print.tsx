/**
 * A picture on a page, off the press. It stands in for an <svg>: the same class, the same viewBox, the same room on the page. The
 * difference is that it's drawn once. After that it's kept, so a page you've looked at before comes back with its pictures on.
 */
import { createContext, type ComponentChildren } from 'preact';
import { useContext, useLayoutEffect, useRef } from 'preact/hooks';
import { caseFor } from './art/Textures';
import { NOWHERE, both, clear, moved, print, scrap, set, sheet, tray, type Mark, type Matrix, type Tray } from './press';
import { queue, type Job } from './spare';
import './print.css';

/** Whose inks to use: 0 is spring. */
export const Season = createContext(1);

interface PrintProps {
  /** Says everything about how it looks, but for the season and the size. Two with one name are one picture. */
  name: string;
  class: string;
  viewBox: string;
  /** Fills a frame that isn't its shape, instead of fitting inside it. What to keep: 0 is the left or the top, 1 the right or the bottom. */
  fill?: readonly [x: number, y: number];
  /** How far it can go on past its edges, in its own units, if there's anything there. */
  over?: number;
  children: ComponentChildren;
}

/** Changing size isn't always over at once. */
const PAUSE_MS = 80;
/** Any sharper than this and nobody can tell. */
const SHARPEST = 3;
/** How many pixels of prints to keep that aren't being looked at. */
const ROOM = 8_000_000;
/** How many textures to keep to hand. There's one for every size of picture. */
const TEXTURES = 90;

/** Every print there is, the one that was wanted last at the end. */
const drawer = new Map<string, HTMLCanvasElement>();
/** How to do every picture on show again. */
const hung = new Set<() => void>();

function file(key: string, c: HTMLCanvasElement): void {
  drawer.set(key, c);
  const spare = [...drawer].filter(([, it]) => !it.isConnected && it !== c);
  let full = spare.reduce((sum, [, it]) => sum + it.width * it.height, 0);
  for (const [old, it] of spare) {
    if (full <= ROOM) break;
    full -= it.width * it.height;
    scrap(it);
    drawer.delete(old);
  }
}

/** A print that's been made before, or a copy of it if it's already up somewhere. */
function find(key: string): HTMLCanvasElement | undefined {
  const c = drawer.get(key);
  if (!c) return undefined;
  drawer.delete(key);
  drawer.set(key, c);
  if (!c.isConnected) return c;
  const copy = sheet(c.width, c.height);
  copy.g.drawImage(c, 0, 0);
  copy.c.style.cssText = c.style.cssText;
  return copy.c;
}

/** A phone that's short of room can wipe every picture there is while it's put away. They've all got something in the middle. */
function onReturn(): void {
  const [c] = drawer.values();
  if (document.hidden || !c || c.getContext('2d')!.getImageData(c.width >> 1, c.height >> 1, 1, 1).data[3]! > 0) return;
  for (const it of drawer.values()) scrap(it);
  drawer.clear();
  for (const again of hung) again();
}

let pots: { season: number; ready: Tray } | undefined;
function trayFor(season: number): Tray {
  if (pots?.season !== season || pots.ready.textures.size > TEXTURES) {
    if (pots) clear(pots.ready);
    pots = { season, ready: tray() };
  }
  return pots.ready;
}

/** Sees to one picture for as long as it's up. */
function hang(el: HTMLElement, { name, viewBox, fill, over = 0, children }: PrintProps, season: number): () => void {
  let size: [width: number, height: number] | undefined;
  let job: Job | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let up = true;

  function* make(key: string, dots: number): Job {
    const kit = caseFor(season);
    const marks: Mark[] = [];
    yield* set(children, kit, marks);
    if (marks.length === 0) return el.replaceChildren();
    if (document.fonts.status !== 'loaded' && marks.some((m) => m.words)) {
      // There's lettering in it, and the type hasn't come.
      void document.fonts.ready.then(() => up && show());
      return;
    }
    const [x, y, w, h] = viewBox.split(' ').map(Number) as [number, number, number, number];
    const [across, down] = size!;
    const k = (fill ? Math.max : Math.min)(across / w, down / h) * dots;
    const [keepX, keepY] = fill ?? [0.5, 0.5];
    const [left, top] = [(across * dots - w * k) * keepX - x * k, (down * dots - h * k) * keepY - y * k];
    // As much of it as there is, as far as the frame goes, in pixels from the corner of the frame. They're whole ones of the page's
    // too, if the screen has a whole number to each, so that nobody has to stretch it to fit.
    const [ax, ay, bx, by] = moved([k, 0, 0, k, left, top], marks.reduce((all, m) => both(all, m.box), NOWHERE));
    const whole = Number.isInteger(dots) ? dots : 1;
    const x0 = Math.floor(Math.max(ax, -over * k) / whole) * whole;
    const y0 = Math.floor(Math.max(ay, -over * k) / whole) * whole;
    const x1 = Math.ceil(Math.min(bx, across * dots + over * k) / whole) * whole;
    const y1 = Math.ceil(Math.min(by, down * dots + over * k) / whole) * whole;
    const base: Matrix = [k, 0, 0, k, left - x0, top - y0];
    const { c } = yield* print(x1 - x0, y1 - y0, marks, base, kit, trayFor(season));
    c.style.cssText = `left:${x0 / dots}px;top:${y0 / dots}px;width:${c.width / dots}px;height:${c.height / dots}px`;
    el.replaceChildren(c);
    file(key, c);
  }

  const show = (): void => {
    job?.return();
    if (!size) return;
    const dots = Math.min(SHARPEST, devicePixelRatio);
    const key = `${name}|${season}|${size.join('x')}|${dots}`;
    const kept = find(key);
    if (kept) el.replaceChildren(kept);
    else queue((job = make(key, dots)));
  };

  // It's told the size to begin with, before anything's painted, and again whenever that changes.
  const watch = new ResizeObserver(([entry]) => {
    const { width, height } = entry!.contentRect;
    if (!width || !height || (size?.[0] === width && size[1] === height)) return;
    const first = !size;
    size = [width, height];
    clearTimeout(timer);
    if (first) show();
    else timer = setTimeout(show, PAUSE_MS);
  });
  watch.observe(el);
  if (hung.size === 0) document.addEventListener('visibilitychange', onReturn);
  hung.add(show);
  return () => {
    up = false;
    hung.delete(show);
    if (hung.size === 0) document.removeEventListener('visibilitychange', onReturn);
    watch.disconnect();
    clearTimeout(timer);
    job?.return();
  };
}

export function Print(props: PrintProps) {
  const el = useRef<HTMLSpanElement>(null);
  const season = useContext(Season);
  useLayoutEffect(() => hang(el.current!, props, season), [props.name, season]);
  // The drawer's for prints. One that's still in its frame keeps the wall as well.
  useLayoutEffect(() => {
    const frame = el.current!;
    return () => frame.replaceChildren();
  }, []);
  const [, , w, h] = props.viewBox.split(' ');
  return <span ref={el} class={`print ${props.class}`} style={{ aspectRatio: `${w} / ${h}`, overflow: props.over ? 'visible' : 'hidden' }} aria-hidden="true" />;
}
