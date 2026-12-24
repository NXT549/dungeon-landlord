/**
 * Whatever moves: people carrying what they've made, smoke, sails, ships, caravans. It's laid over the board rather
 * than drawn into it, so the browser needn't paint the whole island again every time somebody takes a step.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { BUILDINGS, CALLERS, type BuildingId, type GoodId, type TownId } from '../../data';
import { dayOf, entries, flood, foremost, jobOf, living, now, open, profit, recipeOf, snag, wanted, type Building, type Caravan, type Sim } from '../../sim';
import { GoodMark } from '../art/goods';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { scallop } from '../art/strokes';
import { still } from '../still';
import { CHIMNEY } from './buildings';
import { HUB_OF_MILL, Sails } from './food';
import { BOARD, FOOT, centre, walkAlong, wayTo, type P } from './geometry';
import { roadAlong } from './Land';
import { Pawn } from './parts';
import { chartOf, lettersOf } from './Sea';
import { Mule, Wagon } from './trades';
import './movers.css';

// ---------------------------------------------------------------------------------------------
// Moving things about
// ---------------------------------------------------------------------------------------------

interface BitProps {
  x?: number;
  y?: number;
  /** A route to follow, by the name of its keyframes, with how long it takes and how far along to start. */
  path?: string;
  seconds?: number;
  late?: number;
  /** A class that does something to the picture itself: hop, turn, rise. */
  motion?: string;
  /** Goes on when the clock stops: weather, birds, and news on its way up. */
  free?: boolean;
  /** Something carried half the way round and not the other half. */
  load?: ComponentChildren;
  children: ComponentChildren;
}

/**
 * One moving thing. Each is a small picture of its own rather than part of a big one, and only ever slides, turns or
 * fades: the graphics card does that alone, without the page lifting a finger.
 */
const Bit = ({ x = 0, y = 0, path, seconds = 0, late = 0, motion, free = false, load, children }: BitProps) => (
  <div class={free ? 'bit free' : 'bit'} style={path ? { animation: `${path} ${seconds}s linear ${-late}s infinite` } : { transform: `translate(${x}px,${y}px)` }}>
    <svg class={motion} style={motion && !path ? { animationDelay: `${-late}s` } : undefined}>
      {children}
    </svg>
    {load && (
      <svg class="load" style={{ '--trip': `${seconds}s`, '--late': `${-late}s` }}>
        {load}
      </svg>
    )}
  </div>
);

const lengths = (at: readonly P[]): number[] => {
  const far = [0];
  for (let i = 1; i < at.length; i++) far.push(far[i - 1]! + Math.hypot(at[i]![0] - at[i - 1]![0], at[i]![1] - at[i - 1]![1]));
  return far;
};
const lengthOf = (at: readonly P[]): number => lengths(at).at(-1)!;

/** The point a share of the way along a line. */
function along(at: readonly P[], share: number): P {
  const far = lengths(at);
  const d = Math.max(0, Math.min(1, share)) * far.at(-1)!;
  const i = Math.max(1, far.findIndex((f) => f >= d));
  const [a, b] = [at[i - 1]!, at[i] ?? at[i - 1]!];
  const k = (d - far[i - 1]!) / Math.max(0.001, (far[i] ?? 0) - far[i - 1]!);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
}

/** Keyframes that carry something along a line at an even pace. */
function stops(at: readonly P[], from: number, to: number): string {
  const far = lengths(at);
  const every = Math.max(1, Math.floor(at.length / 18));
  return at
    .map(([x, y], i) => {
      if (i % every !== 0 && i !== at.length - 1) return '';
      return `${(from + (far[i]! / far.at(-1)!) * (to - from)).toFixed(1)}%{transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)}`;
    })
    .join('');
}

/** There with a load, a moment at the counter, and back without it. */
const errand = (name: string, at: readonly P[]): string => {
  const back = [...at].reverse();
  return `@keyframes ${name}{${stops(at, 3, 47)}${stops(back, 53, 97)}0%,to{transform:translate(${at[0]!.map((n) => `${n.toFixed(1)}px`).join(',')});opacity:0}3%,97%{opacity:1}}`;
};
const loop = (name: string, at: readonly P[]): string => `@keyframes ${name}{${stops(at, 0, 100)}}`;

// ---------------------------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------------------------

type Hat = 'none' | 'straw' | 'hood' | 'cap' | 'helm';

const COATS = [C.red, C.teal, C.lilac, C.yellow, C.blue, C.pink, C.green, C.orange, C.woodDark];
const HATS: Partial<Record<BuildingId, Hat>> = {
  farm: 'straw', sheepfold: 'straw', woodcutter: 'hood', quarry: 'helm', mine: 'helm', smithy: 'cap', fishery: 'hood', bakery: 'cap', mill: 'cap',
};

/** Units a second a pawn gets through, on the board. */
const STRIDE = 13;

/** Somebody taking what their workplace makes to the nearest store, over and over. It's a living. */
const Porter = still<{ id: number; what: BuildingId; good: GoodId; seconds: number }>(({ id, what, good, seconds }) => (
  <Bit path={`errand-${id}`} seconds={seconds} late={(id * 7.3) % seconds} motion="hop" load={<GoodMark id={good} x={-5.2} y={-6.4} size={7.4} />}>
    <Pawn c={COATS[id % COATS.length]!} hat={HATS[what] ?? 'none'} />
  </Bit>
));

const Builder = still<{ x: number; y: number; n: number }>(({ x, y, n }) => (
  <Bit x={x} y={y} motion="hop" late={n * 0.23}>
    <Pawn c={COATS[(n * 4 + 3) % COATS.length]!} hat={n % 2 ? 'cap' : 'none'} />
    <g transform="rotate(28 3 -6)">
      <path d="M3-12h1v8H3z" fill={C.woodLight} />
      <path d="M1.4-13.4h4.4v2.6H1.4z" fill={C.iron} />
    </g>
  </Bit>
));

// ---------------------------------------------------------------------------------------------
// Machinery, weather and shipping
// ---------------------------------------------------------------------------------------------

const Turning = still<{ x: number; y: number; moving: boolean; late: number }>(({ x, y, moving, late }) => (
  <Bit x={x} y={y} motion={moving ? 'turn' : undefined} late={late}>
    <g transform="rotate(28)">
      <Sails />
    </g>
  </Bit>
));

const Smoke = still<{ x: number; y: number; dark: boolean; late: number }>(({ x, y, dark, late }) => (
  <>
    {[0, 1.35].map((more) => (
      <Bit key={more} x={x} y={y} motion="rise" late={late + more} free>
        <path d={scallop(0, 0, 3, 2.4, 7)} fill={dark ? C.stoneDark : C.paper} />
      </Bit>
    ))}
  </>
));

/** A trading ship, on a course nobody else can see. */
const Ship = ({ sail, trim }: { sail: string; trim: string }) => (
  <>
    <path d="M-19 5q6 2.5 19 2.5T20 4.5q-3 3.5-20 3.5T-19 5z" fill={C.paper} fill-opacity="0.8" />
    <path d="M-16-3H15.5q3.5-.3 4.5-2.5-.3 7-5 10.5-15 2.5-28 0-3.5-3.3-3-8z" fill={C.wood} />
    <path d="M3-3h12.5q3.5-.3 4.5-2.5-.3 7-5 10.5-7 1.2-12 1.2z" fill={C.woodDark} />
    <path d="M-16.2-3H15.5l.8 1.7H-16z" fill={trim} />
    <path d="M-16-3v-4.5h7V-3z" fill={C.woodLight} />
    <Line d="M-12 1h.01M-7 1h.01M-2 1h.01M3 1h.01M8 1h.01" w={1.7} />
    <Line d="M-3.5-3v-25M7.5-3v-20M15.5-4l9-6" c={C.brownDark} w={1.1} />
    <path d="M-12.5-24.5q9-1.5 17 0 2.5 6 0 11.5-8.5-1.5-17 0 2-6 0-11.5z" fill={sail} />
    <path d="M-.5-25.3q2.5.2 5 .8 2.5 6 0 11.5-2.5-.5-5-.7 2-6 0-11.6z" fill={C.ink} fill-opacity="0.15" />
    <path d="M-12.5-20.3q8.5-1.5 18-.3.5 1.5.5 3-9.5-1.2-18 .2 0-1.5-.5-2.9z" fill={trim} />
    <path d="M4.5-20q5-1 9.5 0 1.5 5 0 10-4.5-1-9.5 0 1.5-5 0-10z" fill={sail} />
    <path d="M10-20.5q2 0 4 .5 1.5 5 0 10-2-.4-4-.5 1.3-5 0-10z" fill={C.ink} fill-opacity="0.15" />
    <Line d="M-3.5-28 24.5-10M-3.5-28-16-7.5M7.5-23l8 19" w={0.35} />
    <path d="M-3.5-31.5l8 1.8-8 1.8z" fill={C.red} />
  </>
);

/** One where the sea is emptiest, and two more round the edges, for wide screens. */
const Fleet = still<{ letters: string; moving: boolean }>(({ letters, moving }) => {
  const [x, y] = chartOf(letters).room[5] ?? [60, 60];
  const fleet: [number, number, string, string][] = [
    [x, y + 8, C.cream, C.red], [-92, 250, C.yellowLight, C.teal], [BOARD.w + 96, 430, C.cream, C.lilac], [BOARD.w + 70, 90, C.pink, C.red], [-120, 610, C.cream, C.green],
  ];
  return (
    <>
      {fleet.map(([sx, sy, sail, trim], i) => (
        <Bit key={i} x={sx} y={sy} motion={moving ? 'sail' : undefined} late={i * 2.3} free>
          <Ship sail={sail} trim={trim} />
        </Bit>
      ))}
    </>
  );
});

const GULLS: P[][] = [
  [[60, 640], [150, 575], [120, 430], [40, 330], [20, 470], [-30, 580], [10, 660], [60, 640]],
  [[770, 90], [800, 230], [780, 380], [810, 520], [850, 420], [860, 210], [820, 110], [770, 90]],
];
const Gulls = still<Record<string, never>>(() => (
  <>
    {[0, 1.3, 27].map((late, i) => (
      <Bit key={i} path={`gull-${i >> 1}`} seconds={48} late={late} free>
        <path d="M-7-1.5Q-3.5-5 0 0 3.5-5 7-1.5 3.5-2.5 0 1.8-3.5-2.5-7-1.5z" fill={C.paper} />
      </Bit>
    ))}
  </>
));

// ---------------------------------------------------------------------------------------------
// The road
// ---------------------------------------------------------------------------------------------

const STRIPES: Record<TownId, string> = { ashby: C.leaf, cragfast: C.orange, wether: C.green, merrowport: C.pinkDark };

/** The end of the trip you can see from here, in hours. The rest of it is somebody else's scenery. */
const IN_SIGHT = 9;

let ways: { key: string; from: number[] } | undefined;

/** From the yard, past the Hall, and away over the causeway. */
function routeOf(sim: Sim, c: Caravan, road: string): P[] | null {
  const yard = sim.plan.byId.get(c.yard);
  const hall = sim.s.buildings.find((b) => b.what === 'hall');
  if (!yard || !hall) return null;
  const key = `${sim.s.seed}:${hall.at}`;
  if (ways?.key !== key) ways = { key, from: flood([hall.at], (hex) => sim.s.land[hex]!.t !== 'water') };
  return [...walkAlong(wayTo(ways.from, yard.at)), ...roadAlong(road).slice(1)];
}

const Cart = still<{ x: number; y: number; flip: boolean; town: TownId; own: boolean }>(({ x, y, flip, town, own }) => (
  <div class="bit glide" style={{ transform: `translate(${x}px,${y}px)` }}>
    <svg>
      <Mule x={flip ? -15 : 15} y={0} s={0.72} flip={flip} />
      <Wagon s={0.72} flip={flip} stripe={own ? C.red : STRIPES[town]} />
    </svg>
  </div>
));

function Caravans({ sim, frac, road }: { sim: Sim; frac: number; road: string }) {
  const { s } = sim;
  return (
    <>
      {s.caravans.map((c) => {
        const [gone, left] = [s.tick + frac - c.from, c.until - s.tick - frac];
        const away = c.home ? left : gone;
        const way = away < IN_SIGHT ? routeOf(sim, c, road) : null;
        if (!way) return null;
        const share = away / IN_SIGHT;
        const [x, y] = along(way, share);
        const [nx] = along(way, share + 0.04);
        return <Cart key={c.id} x={Math.round(x * 10) / 10} y={Math.round(y * 10) / 10 + 2} flip={c.home ? nx > x : nx < x} town={c.town} own />;
      })}
    </>
  );
}

/** Somebody else's caravan, in the square if there is one and outside the Hall if there isn't. */
const Visitor = still<{ x: number; y: number; town: TownId }>(({ x, y, town }) => (
  <Bit x={x} y={y}>
    <g class="arrive">
      <Mule x={16} y={1.5} s={0.8} pack />
      <Wagon s={0.85} stripe={STRIPES[town]} />
      <g transform="translate(-13 0)">
        <Pawn c={STRIPES[town]} hat="hood" />
      </g>
    </g>
  </Bit>
));

/** Somebody outside the Hall with something to ask, and a hat to hold while they're asking it. */
const Caller = still<{ x: number; y: number; coat: string; urgent: boolean }>(({ x, y, coat, urgent }) => (
  <>
    <Bit x={x} y={y}>
      <g class="arrive">
        <Pawn c={coat} hat="hood" />
      </g>
    </Bit>
    <Bit x={x - 1} y={y - 13} motion="beckon">
      <path d="M-6.5-14h13v11H1.5L0 0l-2.5-3h-4z" fill={C.ink} fill-opacity="0.28" transform="translate(1.2 1.4)" />
      <path d="M-6.5-14h13v11H1.5L0 0l-2.5-3h-4z" fill={urgent ? C.red : C.paper} stroke={C.ink} stroke-width="1.1" stroke-linejoin="round" />
      <text x="0" y="-5.2" font-size="10" font-weight="800" text-anchor="middle" fill={urgent ? C.paper : C.red}>{urgent ? '!' : '?'}</text>
    </Bit>
  </>
));

// ---------------------------------------------------------------------------------------------
// News
// ---------------------------------------------------------------------------------------------

/** Long enough to read, short enough not to meet tomorrow's. */
const POP_MS = 1500;

/** What the day came to, going up from the Hall at midnight, in the right colour and with a sign for good measure. */
function Takings({ sim, x, y }: { sim: Sim; x: number; y: number }) {
  const [pop, setPop] = useState<{ day: number; n: number } | null>(null);
  const seen = useRef(dayOf(sim.s.tick));
  const day = dayOf(sim.s.tick);
  useEffect(() => {
    if (day === seen.current) return;
    const next = day === seen.current + 1;
    seen.current = day;
    const n = Math.round(profit(sim.s.ledger.yesterday));
    if (!next || n === 0) return;
    setPop({ day, n });
    const timer = setTimeout(() => setPop(null), POP_MS);
    return () => clearTimeout(timer);
  }, [day]);
  if (!pop) return null;
  const text = `${pop.n > 0 ? '+' : '−'}${Math.abs(pop.n)}`;
  const left = -text.length * 3.7 - 6;
  return (
    <Bit key={pop.day} x={x} y={y} motion={`pop ${pop.n < 0 ? 'pop-loss' : ''}`} free>
      <circle cx={left} cy="-4.5" r="4.7" fill={C.yellow} stroke={C.ink} stroke-width="1.2" />
      <path d={`M${left - 0.6} -6.7h1.2v4.4h-1.2z`} fill={C.ink} />
      <text text-anchor="middle">{text}</text>
    </Bit>
  );
}

type Mark = 'nobody' | 'sick' | 'hurt' | 'full' | 'without';

/** A ticket over a workplace that has stopped, with the reason on it. */
const Ticket = still<{ x: number; y: number; mark: Mark; good?: GoodId }>(({ x, y, mark, good }) => (
  <Bit x={x} y={y}>
    <path d="M-8.5-16h17v14.5H2.5L0 1.5-2.5-1.5h-6z" fill={C.ink} fill-opacity="0.28" transform="translate(1.2 1.4)" />
    <path d="M-8.5-16h17v14.5H2.5L0 1.5-2.5-1.5h-6z" fill={mark === 'nobody' || mark === 'full' ? C.yellow : C.paper} stroke={C.ink} stroke-width="1.1" stroke-linejoin="round" />
    {good && <GoodMark id={good} x={0} y={-8.7} size={11.5} />}
    {mark === 'without' && <Line d="M-6.3-3.7 6.3-13.7" c={C.red} w={1.8} />}
    {mark === 'full' && <Line d="M-6.5-3.4h13" c={C.red} w={1.7} />}
    {mark === 'nobody' && (
      <g transform="translate(-1.5 -2.9) scale(.86)">
        <Pawn c={C.ink} d={C.ink} />
      </g>
    )}
    {mark === 'nobody' && <text x="4.6" y="-5.4" font-size="8.5" font-weight="800" text-anchor="middle" fill={C.red}>?</text>}
    {mark === 'sick' && <path d="M-1.7-14.2h3.4v3.6h3.6v3.4H1.7v3.6h-3.4v-3.6h-3.6v-3.4h3.6z" fill={C.red} />}
    {mark === 'hurt' && (
      <>
        <path d="M0-2.8q-4.8-.3-4.8-4.6 0-2.6 2.3-4.3 0 1.5 1 2-.2-3.7 2.8-5.6-.2 2.4 1.6 3.9 2.1 1.8 1.9 4.3-.3 4-4.8 4.3z" fill={C.red} />
        <path d="M0-2.8q-2.6-.2-2.6-2.6 0-1.6 1.3-2.7.2 1 .9 1.2 0-1.8 1.3-2.9 0 1.3.9 2.2 1 1 .9 2.3-.2 2.3-2.7 2.5z" fill={C.yellow} />
      </>
    )}
  </Bit>
));

/** How far along a site is. */
const Progress = still<{ x: number; y: number; done: number }>(({ x, y, done }) => (
  <Bit x={x} y={y}>
    <path d="M-15-3.5h30v6h-30z" fill={C.paper} stroke={C.ink} stroke-width="1.1" />
    <path d={`M-13.8-2.3h${((27.6 * done) / 20).toFixed(1)}v3.6h-${((27.6 * done) / 20).toFixed(1)}z`} fill={C.teal} />
  </Bit>
));

// ---------------------------------------------------------------------------------------------
// All of it
// ---------------------------------------------------------------------------------------------

/** Enough to look busy. Any more and it's a crowd, and somebody would have to be paid to manage it. */
const PORTERS = 26;
const CHIMNEYS = 16;

export interface MoversProps {
  sim: Sim;
  /** Hours since the last step, so that carts glide. */
  frac: number;
  road: string;
  /** False for players who'd rather things kept still. */
  moving: boolean;
  /** Changes when anybody's way to work does. */
  tracks: string;
  /** Leaves out anything that needs reading. */
  quiet?: boolean;
}

const busy = (sim: Sim, b: Building): boolean => BUILDINGS[b.what].hands > 0 && snag(sim, b) === null;

/** The keyframes everybody walks by. They have to be on the page before the walkers are, so this goes first. */
const Ways = still<{ css: string }>(({ css }) => <style>{css}</style>);
let planned: { key: string; css: string; lengths: Map<number, number> } | undefined;

function errands(sim: Sim, tracks: string): { css: string; lengths: Map<number, number> } {
  const works = sim.s.buildings.filter((b) => BUILDINGS[b.what].recipes && open(b));
  const key = `${sim.s.seed}|${tracks}|${works.map((b) => `${b.id}@${b.at}`).join()}`;
  if (planned?.key === key) return planned;
  const far = new Map<number, number>();
  let css = GULLS.map((g, i) => loop(`gull-${i}`, g)).join('');
  for (const b of works) {
    const way = wayTo(sim.plan.walk, b.at);
    if (way.length < 2) continue;
    const line = walkAlong(way);
    far.set(b.id, lengthOf(line));
    css += errand(`errand-${b.id}`, line);
  }
  planned = { key, css, lengths: far };
  return planned;
}

export function Movers({ sim, frac, road, moving, tracks, quiet = false }: MoversProps) {
  const { s } = sim;
  const { css, lengths: far } = errands(sim, tracks);
  const letters = lettersOf(s.land);
  const hall = s.buildings.find((b) => b.what === 'hall')!;
  const square = s.buildings.find((b) => b.what === 'market' && open(b)) ?? hall;
  const foot = (at: number): P => {
    const [x, y] = centre(at);
    return [x, y + FOOT];
  };
  const [hx, hy] = foot(hall.at);
  const [sx, sy] = foot(square.at);
  const caller = quiet ? undefined : foremost(sim);
  // In summer nobody lights a fire at home, and with no firewood nobody can.
  const hearths = now(sim) !== 1 && s.stock.firewood >= 1;
  const smoking = s.buildings.filter((b) => CHIMNEY[b.what] && open(b) && (BUILDINGS[b.what].hands > 0 ? busy(sim, b) : hearths && living(sim, b.id).length > 0));
  const porters = s.buildings.filter((b) => far.has(b.id) && busy(sim, b));
  return (
    <>
      <Ways css={css} />
      <Fleet letters={letters} moving={moving} />
      {s.buildings.map((b) => {
        if (b.what !== 'mill' || b.level === 0 || b.hurt) return null;
        const [x, y] = foot(b.at);
        return <Turning key={`m${b.id}`} x={x + HUB_OF_MILL[0]} y={y + HUB_OF_MILL[1]} moving={moving && busy(sim, b)} late={b.id % 9} />;
      })}
      {moving &&
        smoking.slice(0, CHIMNEYS).map((b) => {
          const [x, y] = foot(b.at);
          const [cx, cy] = CHIMNEY[b.what]!;
          return <Smoke key={`s${b.id}`} x={x + cx} y={y + cy} dark={b.what === 'smithy'} late={(b.id * 1.7) % 2.7} />;
        })}
      {moving &&
        porters.slice(0, PORTERS).map((b) => {
          const good = entries(recipeOf(sim, b)?.makes ?? {})[0]?.[0];
          return good && <Porter key={`p${b.id}`} id={b.id} what={b.what} good={good} seconds={Math.round((far.get(b.id)! * 2) / STRIDE) + 2} />;
        })}
      {moving &&
        s.buildings.map((b) => {
          if (b.todo <= 0) return null;
          const crew = Math.min(3, 1 + s.settlers.filter((p) => p.site === b.id).length);
          const [x, y] = foot(b.at);
          return Array.from({ length: crew }, (_, n) => <Builder key={`b${b.id}.${n}`} x={x + [-9, 12, 1][n]!} y={y + [7, 6, 11][n]!} n={n} />);
        })}
      {s.visit && <Visitor x={sx + (square === hall ? 25 : 27)} y={sy + 13} town={s.visit.town} />}
      {caller && <Caller key={caller.id} x={hx - 25} y={hy + 14} coat={COATS[(caller.id.length * 5 + caller.id.charCodeAt(0)) % COATS.length]!} urgent={CALLERS[caller.id].urgent === true} />}
      <Caravans sim={sim} frac={frac} road={road} />
      {moving && <Gulls />}
      {!quiet && s.buildings.map((b) => {
        const [x, y] = foot(b.at);
        if (b.todo > 0) {
          return <Progress key={`w${b.id}`} x={x} y={y + 13.5} done={Math.round(20 * (1 - Math.min(1, b.todo / jobOf(b))))} />;
        }
        const k = snag(sim, b);
        if (!k || k.k === 'site' || (k.k === 'nobody' && wanted(b) === 0)) return null;
        return <Ticket key={`t${b.id}`} x={x + 19} y={y - 21} mark={k.k} {...('good' in k ? { good: k.good } : {})} />;
      })}
      {!quiet && <Takings key={s.seed} sim={sim} x={hx} y={hy - 52} />}
    </>
  );
}
