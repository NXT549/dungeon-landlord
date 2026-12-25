/**
 * The island on show. It's printed in tiles: sharp ones wherever you're looking, laid over a rough proof of the whole board, which
 * is there before them. Once they're down, scrolling only moves them, and going off to read another page and coming back costs
 * nothing at all. When something's built, the press goes over that part of the board again and leaves the rest.
 */
import type { RefObject } from 'preact';
import { useContext, useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { caseFor } from '../art/Textures';
import { Season } from '../Print';
import { clear, moved, print, scrap, set, tray, type Box, type Mark, type Matrix, type Tray } from '../press';
import { finish, hurry, queue, type Job } from '../spare';
import { Land, type View } from './Land';
import { centre, pairsOf } from './geometry';
import './island.css';

/** Where the board is on whatever it's laid out on, in CSS pixels, and how many of those there are to a unit of it. */
interface Stage {
  scale: number;
  ox: number;
  oy: number;
  w: number;
  h: number;
}

interface IslandProps extends Stage {
  view: View;
  /** The window it's seen through, if that's smaller than it is. */
  frame?: RefObject<HTMLElement | null>;
}

/** Part of a printing. Its corner is counted in its own pixels, from the corner of the stage. */
interface Place {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Tile extends Place {
  c: HTMLCanvasElement;
  g: CanvasRenderingContext2D;
}

/** The board, printed at one size. */
interface Printing {
  el: HTMLElement;
  at: Stage;
  /** Its pixels to a CSS pixel. */
  dots: number;
  edition: number;
  tiles: Map<string, Tile>;
  ready: Tray;
}

/** The side of a tile, in pixels, give or take a few. The long lines round the coast are drawn again on every one, so they're big. */
const SIDE = 1024;
/** The proof is this many pixels all told. */
const ROUGH = 900_000;
/** Any sharper than this and nobody can tell. */
const SHARPEST = 3;
/** How far outside the window to have tiles ready, and how far to keep them, in windows. */
const READY = 0.35;
const KEEP = 0.7;
/** Changing size isn't always over at once. */
const PAUSE_MS = 80;
const FADE_MS = 180;

const STAGE = ['scale', 'ox', 'oy', 'w', 'h'] as const;
/** What an island's made of. That never changes, so if it has, it's another island. */
const GROUND = ['letters', 'road'] as const;
const VIEW = [...GROUND, 'own', 'works', 'tracks', 'news'] as const;
const alike = <T,>(a: T, b: T, keys: readonly (keyof T)[]): boolean => keys.every((k) => a[k] === b[k]);

/** As far as anything on a hex reaches from the middle of it, and a little more. Whatever changes there, going over this much covers it. */
export const REACH: Box = [-60, -84, 76, 46];
const around = (at: number): Box => moved([1, 0, 0, 1, ...centre(at)], REACH);
/** With any more hexes than this to go over, it's quicker to print the lot. */
const FEW = 12;

const listOf = (text: string): Set<string> => new Set(text.split(' ').filter(Boolean));

/** The hexes that don't look the same in two views of an island. */
export function changed(a: View, b: View): number[] {
  const out = new Set<number>();
  const compare = (was: string, is: string, hexes: (one: string) => readonly number[]): void => {
    if (was === is) return;
    const [x, y] = [listOf(was), listOf(is)];
    for (const one of [...x, ...y]) if (!x.has(one) || !y.has(one)) for (const at of hexes(one)) out.add(at);
  };
  compare(a.works, b.works, (one) => [parseInt(one)]);
  compare(a.news, b.news, (one) => [parseInt(one)]);
  compare(a.tracks, b.tracks, (one) => pairsOf(one)[0]!);
  [...a.own].forEach((mine, at) => mine !== b.own[at] && out.add(at));
  return [...out];
}

function fade(el: HTMLElement): void {
  if (!document.documentElement.classList.contains('calm')) el.animate([{ opacity: 0 }, { opacity: 1 }], FADE_MS);
}

/** Everything that goes on behind one `Island`. */
function easel(host: HTMLElement, frame?: RefObject<HTMLElement | null>) {
  let props: IslandProps & { season: number };
  /** The board, set and ready to print, and what it was set from. */
  let marks: { view: View; season: number; list: Mark[] } | null = null;
  /** Goes up when nothing that's been printed is any good any more. */
  let edition = 0;
  /** Hexes that have changed since they were printed. */
  const stale = new Set<number>();
  let proof: Printing | null = null;
  /** The sharp one, and whatever it's taking over from. */
  let sharp: Printing | null = null;
  let old: Printing | null = null;
  let job: Job | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  /** The window, in CSS pixels of the stage. One that's hidden hasn't got a size, so it goes by what it was. */
  let seen: Box = [0, 0, 0, 0];
  let away = false;

  // ----- Printings -----

  const dotsNow = (): number => Math.min(SHARPEST, devicePixelRatio);
  const current = (p: Printing | null): p is Printing => p?.edition === edition;
  const fits = (p: Printing | null): p is Printing => current(p) && p.dots === dotsNow() && alike<Stage>(p.at, props, STAGE);
  const veiled = (p: Printing): boolean => p.el.style.visibility === 'hidden';

  const begin = (dots: number): Printing => {
    const { scale, ox, oy, w, h } = props;
    return { el: document.createElement('div'), at: { scale, ox, oy, w, h }, dots, edition, tiles: new Map(), ready: tray() };
  };
  const drop = (p: Printing | null): void => {
    if (!p) return;
    p.el.remove();
    for (const { c } of p.tiles.values()) scrap(c);
    p.tiles.clear();
    clear(p.ready);
  };
  /** The same, once nobody's looking at it any more. Handing back that much paper takes a while, so it's a sheet at a time. */
  function* bin(sheets: Iterable<{ c: HTMLCanvasElement }>): Job {
    for (const { c } of sheets) {
      scrap(c);
      yield;
    }
  }
  /** One that was made for another size is stretched to this one until there's a better. */
  const place = (p: Printing | null): void => {
    if (!p) return;
    const by = props.scale / p.at.scale;
    p.el.style.transform = alike<Stage>(p.at, props, STAGE) ? '' : `translate(${props.ox - p.at.ox * by}px,${props.oy - p.at.oy * by}px) scale(${by})`;
  };
  const baseOf = (p: Printing, { x, y }: Place): Matrix => {
    const k = p.at.scale * p.dots;
    return [k, 0, 0, k, p.at.ox * p.dots - x, p.at.oy * p.dots - y];
  };

  const spoil = (): void => {
    edition++;
    stale.clear();
  };

  const pull = (p: Printing, at: Place): ReturnType<typeof print> =>
    print(at.w, at.h, marks!.list, baseOf(p, at), caseFor(marks!.season), p.ready, { alpha: false });
  /** A tile takes a while, and an island doesn't stand still. Whatever changes on it meanwhile comes first, and then this one's gone over too. */
  function* lay(p: Printing, at: Place): Job {
    const { x, y, w, h } = at;
    const from = marks!.view;
    const work = pull(p, at);
    try {
      let step = work.next();
      for (; !step.done; step = work.next()) {
        yield;
        if (behind()) yield* catchUp();
        // That was too much to go over. There'll be another edition.
        if (!current(p)) return;
      }
      const { c, g } = step.value;
      c.style.cssText = `left:${x / p.dots}px;top:${y / p.dots}px;width:${w / p.dots}px;height:${h / p.dots}px`;
      p.tiles.set(`${x},${y}`, { ...at, c, g });
      if (marks!.view !== from) for (const hex of changed(from, marks!.view)) yield* goOver(around(hex), [p]);
      p.el.append(c);
    } finally {
      work.return(null!);
    }
  }

  /** Prints part of the board again, and pastes it over whatever tiles have any of it. */
  function* goOver(part: Box, all: readonly (Printing | null)[] = [proof, old, sharp]): Job {
    for (const p of all) {
      if (!current(p)) continue;
      for (const { x, y, w, h, g } of p.tiles.values()) {
        const [l, t, r, b] = moved(baseOf(p, { x: 0, y: 0, w, h }), part);
        const [x0, y0] = [Math.max(x, Math.floor(l)), Math.max(y, Math.floor(t))];
        const [x1, y1] = [Math.min(x + w, Math.ceil(r)), Math.min(y + h, Math.ceil(b))];
        if (x0 >= x1 || y0 >= y1) continue;
        const { c } = yield* pull(p, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 });
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalAlpha = 1;
        g.drawImage(c, x0 - x, y0 - y);
        scrap(c);
      }
    }
  }

  // ----- What to do next -----

  function* setUp(): Job {
    const { view, season } = props;
    const list: Mark[] = [];
    yield* set(<Land {...view} />, caseFor(season), list, true);
    marks = { view, season, list };
  }

  function* rough(): Job {
    const { w, h } = props;
    const p = begin(Math.min(dotsNow(), Math.sqrt(ROUGH / (w * h))));
    yield* lay(p, { x: 0, y: 0, w: Math.round(w * p.dots), h: Math.round(h * p.dots) });
    if (!current(p)) return;
    if (!proof && !sharp) fade(p.el);
    drop(proof);
    proof = p;
    host.prepend(p.el);
    place(p);
  }

  const behind = (): boolean => stale.size > 0 || !alike(marks!.view, props.view, VIEW);

  /** Something's been built, or bought, or walked over. If it's called off half way, it can go on from there. */
  function* catchUp(): Job {
    while (behind()) {
      const was = marks!.view;
      if (!alike(was, props.view, VIEW)) {
        yield* setUp();
        for (const at of changed(was, marks!.view)) stale.add(at);
        if (stale.size > FEW) spoil();
      }
      const [at] = stale;
      if (at === undefined) continue;
      yield* goOver(around(at));
      stale.delete(at);
    }
  }

  /** Starts a sharp one for the size it is now. There's always the last to look at until there's enough of it. */
  const turnOver = (): void => {
    if (sharp && old && (veiled(sharp) || sharp.tiles.size < old.tiles.size)) drop(sharp);
    else {
      drop(old);
      old = sharp;
    }
    sharp = begin(dotsNow());
    // If it's not the same picture any more, it isn't to be seen until it's all there.
    const last = old ?? proof;
    if (last && !current(last)) sharp.el.style.visibility = 'hidden';
    host.append(sharp.el);
  };

  /** The nearest tile to the middle of the window that isn't there yet, as far out as `by` windows from the edge. */
  const missing = (p: Printing, by: number): Place | undefined => {
    let best: Place | undefined;
    let near = Infinity;
    for (const at of tilesIn(p, by)) {
      const far = Math.hypot(at.x + at.w / 2 - ((seen[0] + seen[2]) / 2) * p.dots, at.y + at.h / 2 - ((seen[1] + seen[3]) / 2) * p.dots);
      if (far >= near || p.tiles.has(`${at.x},${at.y}`)) continue;
      best = at;
      near = far;
    }
    return best;
  };
  const tilesIn = (p: Printing, by: number): Place[] => {
    const [w, h] = [Math.round(p.at.w * p.dots), Math.round(p.at.h * p.dots)];
    // A whole number of CSS pixels, wherever there is one, so that they meet.
    const side = Math.round(p.dots * 8 * Math.round(SIDE / (p.dots * 8)));
    const [mx, my] = [(seen[2] - seen[0]) * by, (seen[3] - seen[1]) * by];
    const [l, t, r, b] = [seen[0] - mx, seen[1] - my, seen[2] + mx, seen[3] + my].map((v) => v * p.dots) as [number, number, number, number];
    const out: Place[] = [];
    for (let x = 0; x < w; x += side)
      for (let y = 0; y < h; y += side)
        if (x < r && y < b && x + side > l && y + side > t) out.push({ x, y, w: Math.min(side, w - x), h: Math.min(side, h - y) });
    return out;
  };

  const next = (): [work: Job, canWait?: boolean] | null => {
    const { view, season } = props;
    if (!marks || marks.season !== season || !alike(marks.view, view, GROUND)) {
      spoil();
      return [setUp()];
    }
    if (behind()) return [catchUp()];
    if (!proof && !sharp) return [rough()];
    if (!fits(sharp)) {
      if (timer) return null;
      turnOver();
    }
    const p = sharp!;
    const here = missing(p, 0);
    if (here) return [lay(p, here)];
    if (veiled(p)) {
      p.el.style.visibility = '';
      fade(p.el);
    }
    if (old) {
      setTimeout(drop, FADE_MS, old);
      old = null;
    }
    if (!current(proof)) return [rough()];
    const nearby = missing(p, READY);
    return nearby ? [lay(p, nearby), true] : null;
  };

  function* turn(work: Job): Job {
    yield* work;
    job = null;
    getOn();
  }
  /** Gets on with whatever most wants doing, unless it already is. */
  const getOn = (): void => {
    if (job) return;
    look();
    const todo = next();
    if (!todo) return;
    job = turn(todo[0]);
    queue(job, todo[1] || away);
  };
  const stop = (): void => {
    job?.return();
    job = null;
  };

  // ----- What it's told -----

  const look = (): void => {
    const el = frame?.current;
    away = el?.clientWidth === 0;
    if (!el) seen = [0, 0, props.w, props.h];
    else if (!away) seen = [el.scrollLeft, el.scrollTop, el.scrollLeft + el.clientWidth, el.scrollTop + el.clientHeight];
  };
  const onScroll = (): void => {
    look();
    if (sharp) {
      const keep = new Set(tilesIn(sharp, KEEP).map(({ x, y }) => `${x},${y}`));
      for (const [name, { c }] of sharp.tiles) {
        if (keep.has(name)) continue;
        c.remove();
        scrap(c);
        sharp.tiles.delete(name);
      }
    }
    getOn();
  };
  frame?.current?.addEventListener('scroll', onScroll, { passive: true });

  /** A phone that's short of room can wipe a picture while it's put away. Nowhere on the board is black. */
  const onReturn = (): void => {
    const [tile] = (sharp ?? proof)?.tiles.values() ?? [];
    if (document.hidden || !tile || tile.g.getImageData(0, 0, 1, 1).data.some((v, i) => i < 3 && v > 0)) return;
    stop();
    for (const p of [proof, old, sharp]) drop(p);
    proof = old = sharp = null;
    getOn();
  };
  document.addEventListener('visibilitychange', onReturn);

  // The names on the sea are in the page's own type, which can be late.
  let open = true;
  if (document.fonts.status !== 'loaded')
    void document.fonts.ready.then(() => {
      if (!open || !marks) return;
      stop();
      for (const { words, box } of marks.list) if (words) finish(goOver(box));
      getOn();
    });

  return {
    show(to: IslandProps & { season: number }): void {
      if (job && away) {
        look();
        if (!away) hurry(job);
      }
      const was = props as typeof props | undefined;
      const same = was && alike<Stage>(was, to, STAGE);
      if (same && was.season === to.season && alike(was.view, to.view, VIEW) && (!sharp || sharp.dots === dotsNow())) return;
      props = to;
      if (!same) {
        for (const p of [proof, old, sharp]) place(p);
        clearTimeout(timer);
        timer = undefined;
        if (sharp)
          timer = setTimeout(() => {
            timer = undefined;
            stop();
            getOn();
          }, PAUSE_MS);
      }
      if (was && (was.season !== to.season || !alike(was.view, to.view, GROUND))) stop();
      // Somebody may have done whatever it is on purpose, and be waiting to see it.
      else if (job && !away) hurry(job);
      getOn();
    },
    close(): void {
      open = false;
      clearTimeout(timer);
      stop();
      document.removeEventListener('visibilitychange', onReturn);
      for (const p of [proof, old, sharp]) {
        if (!p) continue;
        // The big ones go ahead of whatever's coming instead, which will want the room.
        queue(bin(p.tiles.values()));
        queue(bin(p.ready.cuts.values()), true);
      }
    },
  };
}

export function Island(props: IslandProps) {
  const host = useRef<HTMLDivElement>(null);
  const behind = useRef<ReturnType<typeof easel> | null>(null);
  const season = useContext(Season);
  useLayoutEffect(() => (behind.current ??= easel(host.current!, props.frame)).show({ ...props, season }));
  useEffect(() => () => behind.current?.close(), []);
  return <div ref={host} class="land" aria-hidden="true" />;
}
