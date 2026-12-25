/**
 * The island: drag it about, zoom in, point at it, press it. The land is printed, whatever moves is laid on top of it, and the
 * pencil marks go over both.
 */
import type { ComponentChild, RefObject } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { game } from '../app/game';
import { reducedMotion } from '../app/settings';
import { setUi, ui, type Picked as Pick } from '../app/store';
import { BUILDINGS, type BuildingId } from '../data';
import { Choices, Cursor, Ghost, Picked, Reach, Tag, Way } from '../render/board/Marks';
import { Island } from '../render/board/Island';
import { viewOf } from '../render/board/Land';
import { Movers, type MoversProps } from '../render/board/Movers';
import { Weather } from '../render/board/Weather';
import { BOARD, centre, hexFrom, wayTo } from '../render/board/geometry';
import { chartOf } from '../render/board/Sea';
import { skyOf } from '../render/weather';
import { NEXT, another, asked, clamp, colOf, dayOf, deedPrice, entries, fits, hexAt, now, ordered, recipeOf, rowOf, steps, suits, toward, within, type Sim } from '../sim';
import { act, pick, showIn } from './control';
import { partyAt } from './Cheer';
import { board } from './till';
import { useSize } from './hooks';
import { BuildBar } from './BuildBar';
import { Icon } from './Icon';
import { hexText, prospect } from './say';

/** Pixels to a board unit, at the closest. */
const CLOSEST = 2.6;
/** How far a press can wander and still be a press. */
const SLIP = 5;
/** A pause this long and whoever is zooming has finished. */
const SETTLED_MS = 130;

// ---------------------------------------------------------------------------------------------
// Where something could go
// ---------------------------------------------------------------------------------------------

interface Room {
  /** Every hex it could go on and what it would be worth there, as a string for the marks. */
  spots: string;
  /** If there aren't any, every hex that would do if it were bought, and what the deed costs. */
  sale: string;
  /** Where your steward would put it, or the deed they'd buy first. -1 if there's nowhere on the island. */
  first: number;
}

let sums: { key: string; room: Room } | undefined;

/** Worked out once a day, or when something's built or bought. */
function roomFor(sim: Sim, what: BuildingId, seen: string): Room {
  const key = `${what}|${dayOf(sim.s.tick)}|${seen}`;
  if (sums?.key === key) return sums.room;
  const list = sim.s.land.flatMap((_, at) => (fits(sim, what, at).ok ? [{ at, ...prospect(sim, what, at) }] : []));
  const top = Math.max(...list.map((p) => p.n));
  // If half the island is the best place for it, none of it is.
  const best = list.filter((p) => p.n > top - 1e-6).length;
  const star = best <= 3 && best < list.length && top > 0;
  const spots = list.map((p) => `${p.at}:${p.show}:${star && p.n > top - 1e-6 ? 1 : 0}`).join(' ');
  // Out of the best, whichever's nearest the Hall, and on ground that's good for nothing else.
  const hall = sim.s.buildings.find((b) => b.what === 'hall')!.at;
  const waste = (at: number): number => steps(at, hall) + (sim.s.land[at]!.t === 'meadow' ? 0 : 3);
  const [first] = list.filter((p) => p.n > top - 1e-6).sort((a, b) => waste(a.at) - waste(b.at) || a.at - b.at);
  sums = { key, room: { spots, sale: spots ? '' : forSale(sim, what), first: first?.at ?? toward(sim, what)?.at ?? -1 } };
  return sums.room;
}

/** Ground that would do, with a price where it touches yours, and the next deed on the way to the nearest of it. */
function forSale(sim: Sim, what: BuildingId): string {
  const { land } = sim.s;
  const next = toward(sim, what)?.at;
  return land
    .flatMap((tile, at) => {
      if (at !== next && (tile.own || !suits(sim, what, at).ok)) return [];
      const price = NEXT[at]!.some((n) => land[n]!.own) ? deedPrice(sim, at) : '';
      return [`${at}:${price}:${at === next ? 1 : 0}`];
    })
    .join(' ');
}

// ---------------------------------------------------------------------------------------------
// The board
// ---------------------------------------------------------------------------------------------

interface Hold {
  /** The point of the board under the pointer, and where on the screen it has to stay. */
  board: [number, number];
  screen: [number, number];
}

export function Board() {
  const sim = game.sim!;
  const frame = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [w, h] = useSize(frame);
  /** Pixels to a unit, or null for whatever suits the window. */
  const [zoom, setZoom] = useState<number | null>(null);
  const [hover, setHover] = useState(-1);
  /** Where the arrow keys are, or the last tap, or somewhere that was suggested. */
  const [cursor, setCursor] = useState(-1);
  const [keys, setKeys] = useState(false);
  /** How many of whatever's in hand have gone up since it was picked. */
  const [put, setPut] = useState(0);

  // ----- How it's laid out -----

  const whole = Math.min(w / BOARD.w, h / BOARD.h);
  // On a tall screen the island is as high as the window, and wider than it: swipe along.
  const usual = w > h ? whole : Math.min(h / BOARD.h, CLOSEST);
  const scale = clamp(zoom ?? usual, whole, CLOSEST);
  const far = scale <= whole + 0.001;
  // Whole pixels, so that the last of the island's tiles is a whole number of them too.
  const [sw, sh] = [Math.ceil(Math.max(w, BOARD.w * scale)), Math.ceil(Math.max(h, BOARD.h * scale))];
  const [ox, oy] = [(sw - BOARD.w * scale) / 2, (sh - BOARD.h * scale) / 2];
  const box = `${-ox / scale} ${-oy / scale} ${sw / scale} ${sh / scale}`;

  // ----- Zooming -----

  const hold = useRef<Hold | null>(null);
  const stretch = useRef<{ k: number; x: number; y: number; timer?: ReturnType<typeof setTimeout> } | null>(null);

  const zoomTo = (to: number, x = w / 2, y = h / 2): void => {
    const el = frame.current!;
    hold.current = { board: [(el.scrollLeft + x - ox) / scale, (el.scrollTop + y - oy) / scale], screen: [x, y] };
    const next = clamp(to, whole, CLOSEST);
    if (next === scale) stage.current!.style.transform = '';
    setZoom(next);
  };
  /** While it's going on, the finished picture is stretched, which costs nothing. It's printed afresh once it stops. */
  const pull = (k: number, x: number, y: number): void => {
    const s = (stretch.current ??= { k: 1, x, y });
    s.k = clamp(scale * k, whole, CLOSEST) / scale;
    const [el, sheet] = [frame.current!, stage.current!];
    sheet.style.transformOrigin = `${el.scrollLeft + s.x}px ${el.scrollTop + s.y}px`;
    sheet.style.transform = `scale(${s.k})`;
  };
  const settle = (): void => {
    const s = stretch.current;
    stretch.current = null;
    if (s) zoomTo(scale * s.k, s.x, s.y);
  };

  useLayoutEffect(() => {
    const el = frame.current!;
    stage.current!.style.transform = '';
    const at = hold.current;
    hold.current = null;
    if (!at) return;
    el.scrollLeft = at.board[0] * scale + ox - at.screen[0];
    el.scrollTop = at.board[1] * scale + oy - at.screen[1];
  }, [scale]);

  // A new board starts with the Hall in the middle.
  const hall = sim.s.buildings.find((b) => b.what === 'hall')?.at ?? 0;
  const ready = w > 0;
  useLayoutEffect(() => {
    if (ready) show(hall, true);
  }, [ready, sim.s.seed]);

  // Whatever's been picked might be out of sight, or under its own file.
  const chosen = placeOf(sim, ui.picked);
  useEffect(() => {
    if (ready && chosen !== undefined && outBy(chosen) > 0) show(chosen, true);
  }, [chosen, ready]);

  /** Where a hex is in the window, and how far across and down there's nothing lying over it: no bar, and no file. */
  const inWindow = (at: number): { x: number; y: number; right: number; foot: number } => {
    const el = frame.current!;
    const file = el.closest('.table')?.querySelector<HTMLElement>('.sheet');
    const under = file && file.offsetWidth >= w ? file.offsetTop : h;
    return {
      x: centre(at)[0] * scale + ox - el.scrollLeft,
      y: centre(at)[1] * scale + oy - el.scrollTop,
      right: file && file.offsetWidth < w ? file.offsetLeft : w,
      foot: under - (bar.current ? bar.current.offsetHeight + 12 : 0),
    };
  };
  /** How far a hex is from being properly in view. */
  const outBy = (at: number): number => {
    const { x, y, right, foot } = inWindow(at);
    return Math.hypot(x - clamp(x, 40, right - 40), y - clamp(y, 40, foot - 40));
  };
  /** Scrolls until a hex is comfortably in view, or right to the middle. */
  const show = (at: number, middle = false): void => {
    const { x, y, right, foot } = inWindow(at);
    const [mx, my] = middle ? [right / 2, foot / 2] : [Math.min(right / 2, 90), Math.min(foot / 2, 90)];
    frame.current!.scrollLeft += x - clamp(x, mx, right - mx);
    frame.current!.scrollTop += y - clamp(y, my, foot - my);
  };

  // ----- Pressing things -----

  const hexAtPoint = (e: { clientX: number; clientY: number }): number => {
    const at = stage.current!.getBoundingClientRect();
    return hexFrom((e.clientX - at.left - ox) / scale, (e.clientY - at.top - oy) / scale);
  };

  /** Puts one up, and perhaps goes on holding the pencil: not if somebody sent you to do it, and they've got what they wanted. */
  const place = (at: number, more: boolean, unless = false): void => {
    const what = ui.placing;
    if (!what || at < 0) return;
    const sent = unless && (ui.errand === what || ordered(sim, what));
    if (!act({ t: 'place', what, at }).ok) return;
    if (more && another(sim, what) && (!sent || asked(sim, what))) setPut((n) => n + 1);
    else setUi({ placing: null, errand: null });
  };
  const press = (at: number): void => {
    const b = sim.plan.at[at];
    // The sea is nobody's file.
    if (at < 0 || chartOf(view.letters).sea[at]) pick(null);
    else if (b?.what === 'hall' && sim.s.callers.length > 0) showIn();
    else pick(b ? { k: 'building', id: b.id } : { k: 'hex', at });
  };

  const drag = useRef<{ x: number; y: number; left: number; top: number; far: boolean; touch: boolean } | null>(null);
  const onDown = (e: PointerEvent): void => {
    const el = frame.current!;
    drag.current = { x: e.clientX, y: e.clientY, left: el.scrollLeft, top: el.scrollTop, far: false, touch: e.pointerType !== 'mouse' };
    setKeys(false);
  };
  const onMove = (e: PointerEvent): void => {
    if (e.pointerType !== 'mouse') return;
    const d = drag.current;
    if (d && e.buttons & 1) {
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > SLIP && !d.far) {
        d.far = true;
        (e.currentTarget as Element).setPointerCapture(e.pointerId);
      }
      if (d.far) {
        frame.current!.scrollLeft = d.left - (e.clientX - d.x);
        frame.current!.scrollTop = d.top - (e.clientY - d.y);
        return;
      }
    }
    setHover(hexAtPoint(e));
  };
  const onClick = (e: MouseEvent): void => {
    if (drag.current?.far) return;
    const at = hexAtPoint(e);
    // Once one's gone up, pressing anything that's there already is as good as saying that's enough.
    if (!ui.placing || (put > 0 && sim.plan.at[at])) return press(at);
    // With a finger there's no pointing first, so the first tap says where and the second says yes. Land has to be bought before
    // anything else, so that's only ever chosen.
    const tile = sim.s.land[at];
    if (at !== cursor && (drag.current?.touch || (tile && tile.t !== 'water' && !tile.own))) return setCursor(at);
    place(at, e.shiftKey);
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const at = cursor >= 0 ? cursor : hall;
    const [c, r] = [colOf(at), rowOf(at)];
    const to: Record<string, number> = { ArrowLeft: hexAt(c - 1, r), ArrowRight: hexAt(c + 1, r), ArrowUp: hexAt(c, r - 1), ArrowDown: hexAt(c, r + 1) };
    if (e.key in to) {
      e.preventDefault();
      const next = cursor < 0 ? hall : to[e.key]! < 0 ? at : to[e.key]!;
      setKeys(true);
      setHover(-1);
      setCursor(next);
      show(next);
    } else if (e.key === 'Enter' && cursor >= 0) {
      if (ui.placing) place(cursor, e.shiftKey);
      else press(cursor);
    } else if (e.key === '+' || e.key === '=') zoomTo(scale * 1.25);
    else if (e.key === '-') zoomTo(scale / 1.25);
    else if (e.key === '0') setZoom(null);
  };

  // For whatever's set up once and has to know how things stand now. An effect with no list would cost a frame at every redraw.
  const latest = useRef({ pull, settle, inWindow });
  latest.current = { pull, settle, inWindow };
  // Coins come from somewhere, if it's anywhere to be seen.
  useEffect(() => {
    board.find = (at) => {
      const r = frame.current!.getBoundingClientRect();
      const { x, y } = latest.current.inWindow(at);
      return r.width > 0 && x > 0 && y > 0 && x < r.width && y < r.height ? [r.left + x, r.top + y] : null;
    };
    return () => {
      board.find = null;
    };
  }, []);
  // The wheel, and two fingers. The browser has to be told in advance that these might be ours.
  useEffect(() => {
    const el = frame.current!;
    const at = (x: number, y: number): [number, number] => {
      const r = el.getBoundingClientRect();
      return [x - r.left, y - r.top];
    };
    const onWheel = (e: WheelEvent): void => {
      e.preventDefault();
      const by = Math.exp(-clamp(e.deltaY * (e.deltaMode === 1 ? 24 : 1), -120, 120) * 0.0022);
      latest.current.pull((stretch.current?.k ?? 1) * by, ...at(e.clientX, e.clientY));
      const s = stretch.current!;
      clearTimeout(s.timer);
      s.timer = setTimeout(() => latest.current.settle(), SETTLED_MS);
    };
    let apart = 0;
    const span = (t: TouchList): number => Math.hypot(t[0]!.clientX - t[1]!.clientX, t[0]!.clientY - t[1]!.clientY);
    const onTouch = (e: TouchEvent): void => {
      if (e.touches.length !== 2) {
        if (apart > 0) latest.current.settle();
        apart = 0;
        return;
      }
      if (e.cancelable) e.preventDefault();
      const [a, b] = [e.touches[0]!, e.touches[1]!];
      if (apart === 0) apart = span(e.touches);
      latest.current.pull(span(e.touches) / apart, ...at((a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) el.addEventListener(t, onTouch, { passive: false });
    return () => {
      // The board may be put away before it's finished settling.
      clearTimeout(stretch.current?.timer);
      el.removeEventListener('wheel', onWheel);
      for (const t of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) el.removeEventListener(t, onTouch);
    };
  }, []);

  // ----- What to draw over it -----

  const view = viewOf(sim, sim.s.tick < ui.party);
  const moving = !reducedMotion(game.settings);
  const { placing } = ui;
  const at = hover >= 0 ? hover : cursor;
  const room = placing && roomFor(sim, placing, view.works + view.own + view.letters);
  // Somewhere's suggested as soon as the pencil's in hand, and again once that's been built on, or bought and was only on the way. The
  // keyboard stays where it was after the first of them, and goes on from there.
  const had = useRef<BuildingId | null>(null);
  useEffect(() => {
    const fresh = had.current !== placing;
    had.current = placing;
    if (fresh) setPut(0);
    if (!room || !placing) {
      if (!keys) setCursor(-1);
      return;
    }
    if (!fresh && cursor >= 0 && (keys || fits(sim, placing, cursor).ok)) return;
    setCursor(room.first);
    if (ready && room.first >= 0 && outBy(room.first) > 0) show(room.first, true);
  }, [placing, ready, view.own, view.works]);

  // People keep pace with the clock, and stop when it does.
  const quick = useRef(false);
  const rate = game.moving ? 1 + (game.speed - 1) / 2 : 1;
  useEffect(() => {
    if (rate === 1 && !quick.current) return;
    quick.current = rate !== 1;
    const hurry = (all: Element): void => {
      for (const a of all.getAnimations({ subtree: true })) if (a.playbackRate !== rate) a.updatePlaybackRate(rate);
    };
    hurry(stage.current!);
    if (rate === 1) return;
    // Anybody who turns up later, or starts doing something else, is told in the first frame they're in. Asking any sooner would have the
    // browser work out how everything looks twice.
    const fresh = new Set<Node>();
    let frame = 0;
    const watch = new MutationObserver((list) => {
      for (const { type, target, addedNodes } of list) for (const el of type === 'attributes' ? [target] : addedNodes) fresh.add(el);
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        for (const el of fresh) if (el instanceof Element && el.isConnected) hurry(el);
        fresh.clear();
      });
    });
    watch.observe(stage.current!, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    return () => {
      watch.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [rate]);

  const marks = room && placing ? <Placing sim={sim} what={placing} at={at} room={room} letters={view.letters} /> : shown(sim, at, keys && hover < 0, view.letters);
  const text = at < 0 ? '' : at === partyAt(sim) ? 'A party. It’s for you.' : describe(sim, at, view.letters);
  return (
    <div class={`map ${placing ? 'placing' : ''}`}>
      <div
        ref={frame}
        class="map-scroll"
        tabIndex={0}
        role="application"
        aria-label="The island. Arrow keys move from hex to hex, and Enter picks one."
        onKeyDown={onKeyDown}
      >
        <div
          ref={stage}
          class={`map-stage ${game.moving ? '' : 'halt'}`}
          style={{ width: `${sw}px`, height: `${sh}px` }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(-1)}
          onClick={onClick}
        >
          {ready && (
            <>
              <Island view={view} scale={scale} ox={ox} oy={oy} w={sw} h={sh} frame={frame} />
              <div class="movers" style={{ transform: `translate(${ox}px,${oy}px) scale(${scale})` }} aria-hidden="true">
                <Crowd frame={frame} scale={scale} ox={ox} oy={oy} w={w} h={h} sim={sim} frac={game.frac + game.ahead} road={view.road} moving={moving} tracks={view.tracks} news={view.news} works={view.works} />
              </div>
              {marks && (
                <svg class="marks" viewBox={box} aria-hidden="true">
                  {marks}
                </svg>
              )}
            </>
          )}
        </div>
      </div>
      {ready && moving && <Weather sky={skyOf(sim)} w={w} h={h} />}
      {text !== '' && !placing && (
        <p class="plaque" aria-hidden="true">
          {text}
        </p>
      )}
      <p class="sr" aria-live="polite">
        {keys && text !== '' && text}
      </p>
      <button type="button" class="zoom" onClick={() => zoomTo(!far ? whole : usual > whole * 1.2 ? usual : whole * 2)} aria-label={far ? 'Closer' : 'The whole island'}>
        <Icon name={far ? 'more' : 'whole'} size={20} />
      </button>
      {room && placing && <BuildBar bar={bar} sim={sim} what={placing} at={at} first={room.first} put={put} build={() => place(at, true, true)} />}
    </div>
  );
}

/** What's in sight is reckoned in steps of this much of the board, with this much to spare all round. */
const [STEP, SPARE] = [40, 28];
/** One person walking about to so many pixels of island. */
const ELBOW_ROOM = 17_000;

interface Sight {
  frame: RefObject<HTMLDivElement | null>;
  scale: number;
  ox: number;
  oy: number;
  w: number;
  h: number;
}

/** Everybody on the board who's in the window. On a phone that's about half of them, and the rest needn't walk about for nobody. */
function Crowd({ frame, scale, ox, oy, w, h, ...rest }: Sight & Omit<MoversProps, 'sight' | 'room'>) {
  const look = (): string => {
    const { scrollLeft, scrollTop } = frame.current!;
    const [x, y] = [(scrollLeft - ox) / scale, (scrollTop - oy) / scale];
    const from = (n: number): number => Math.floor(n / STEP) * STEP - SPARE;
    const to = (n: number): number => Math.ceil(n / STEP) * STEP + SPARE;
    return `${from(x)} ${from(y)} ${to(x + w / scale)} ${to(y + h / scale)}`;
  };
  const [sight, set] = useState(look);
  useLayoutEffect(() => {
    const el = frame.current!;
    const again = (): void => set(look());
    again();
    el.addEventListener('scroll', again, { passive: true });
    return () => el.removeEventListener('scroll', again);
  }, [scale, ox, oy, w, h]);
  return <Movers {...rest} sight={sight} room={Math.round((w * h) / ELBOW_ROOM)} />;
}

/** The hex that somebody or something is on, if there's one that would do. */
function placeOf(sim: Sim, picked: Pick | null): number | undefined {
  if (picked?.k === 'hex') return picked.at;
  const p = picked?.k === 'settler' ? sim.s.settlers.find((q) => q.id === picked.id) : undefined;
  const id = picked?.k === 'building' ? picked.id : (p?.job ?? p?.home);
  return id == null ? undefined : sim.plan.byId.get(id)?.at;
}

/** What the plaque says about a hex. The sea has nothing to declare. */
const describe = (sim: Sim, at: number, letters: string): string => (chartOf(letters).sea[at] ? '' : hexText(sim, at));

/** While something's being placed: everywhere it could go, and what it would look like under the pointer. */
function Placing({ sim, what, at, room, letters }: { sim: Sim; what: BuildingId; at: number; room: Room; letters: string }) {
  const def = BUILDINGS[what];
  const makes = def.recipes && entries((def.pick ? def.recipes[0]! : (def.recipes.find((r) => (r.season?.[now(sim)] ?? 1) > 0) ?? def.recipes[0]!)).makes)[0]?.[0];
  const land = at >= 0 && !chartOf(letters).sea[at];
  const reach = def.reach ?? (def.nuisance ? 1 : 0);
  // What it costs is the bar's business.
  const ok = land && fits(sim, what, at).ok;
  return (
    <>
      <Choices letters={letters} good={makes} spots={room.spots} sale={room.sale} />
      {land && reach > 0 && ok && <Reach hexes={within(at, reach).join(' ')} />}
      {land && <Ghost what={what} at={at} ok={ok} deed={!sim.s.land[at]!.own && suits(sim, what, at).ok} />}
    </>
  );
}

/** The rest of the time: the hex under the pointer, and whatever's picked. Mostly nothing. */
function shown(sim: Sim, at: number, keys: boolean, letters: string): ComponentChild {
  const { picked } = ui;
  const land = at >= 0 && !chartOf(letters).sea[at];
  const cursor = land && <Cursor at={at} keys={keys} />;
  if (!picked) return cursor;
  if (picked.k === 'hex') {
    return (
      <>
        {cursor}
        <Picked at={picked.at} />
      </>
    );
  }
  if (picked.k === 'settler') {
    const p = sim.s.settlers.find((q) => q.id === picked.id);
    const [home, work] = [p?.home, p?.job ?? p?.site].map((id) => (id == null ? undefined : sim.plan.byId.get(id)));
    return (
      <>
        {cursor}
        {home && <Picked at={home.at} />}
        {work && <Picked at={work.at} />}
        {home && <Tag at={home.at} text={home === work ? 'Lives and works here' : 'Lives here'} />}
        {work && work !== home && <Tag at={work.at} text="Works here" />}
      </>
    );
  }
  const b = sim.plan.byId.get(picked.id);
  if (!b) return cursor;
  const reach = BUILDINGS[b.what].reach;
  const way = recipeOf(sim, b) ? wayTo(sim.plan.walk, b.at) : [];
  return (
    <>
      {reach && <Reach hexes={within(b.at, reach).join(' ')} />}
      {way.length > 1 && <Way hexes={way.join(' ')} />}
      {cursor}
      <Picked at={b.at} />
    </>
  );
}
