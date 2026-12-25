/**
 * Whatever moves: people carrying what they've made, smoke, sails, ships, caravans. It's laid over the board rather
 * than drawn into it, so the browser needn't paint the whole island again every time somebody takes a step.
 */
import { Fragment } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { BUILDINGS, CALLERS, type BuildingId, type GoodId, type TownId } from '../../data';
import { dayOf, entries, flood, foremost, going, jobOf, now, open, profit, recipeOf, snag, wanted, type Building, type Caravan, type Sim } from '../../sim';
import { GoodMark } from '../art/goods';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { scallop } from '../art/strokes';
import { still } from '../still';
import { Bit, Smoke } from './Bit';
import { CHIMNEY } from './buildings';
import { HUB_OF_MILL, Sails } from './food';
import { Goings } from './Goings';
import { BOARD, FOOT, centre, walkAlong, wayTo, type P } from './geometry';
import { roadAlong } from './Land';
import { Charger } from './occasions';
import { Pawn } from './parts';
import { chartOf, lettersOf } from './Sea';
import { Mule, STRIPES, Wagon } from './trades';
import { CLOUD_WAYS, Shadows } from './Weather';
import { skyOf, type Sky } from '../weather';
import './movers.css';

// ---------------------------------------------------------------------------------------------
// Moving things about
// ---------------------------------------------------------------------------------------------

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
const Fleet = still<{ letters: string; moving: boolean; left: number; right: number }>(({ letters, moving, left, right }) => {
  const [x, y] = chartOf(letters).room[5] ?? [60, 60];
  const fleet: [number, number, string, string][] = [
    [x, y + 8, C.cream, C.red], [-92, 250, C.yellowLight, C.teal], [BOARD.w + 96, 430, C.cream, C.lilac], [BOARD.w + 70, 90, C.pink, C.red], [-120, 610, C.cream, C.green],
  ];
  return (
    <>
      {fleet.map(
        ([sx, sy, sail, trim], i) =>
          sx > left && sx < right && (
            <Bit key={i} x={sx} y={sy} motion={moving ? 'sail' : undefined} late={i * 2.3} free>
              <Ship sail={sail} trim={trim} />
            </Bit>
          ),
      )}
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

const Cart = still<{ x: number; y: number; flip: boolean; horse: boolean }>(({ x, y, flip, horse }) => (
  <div class="bit glide" style={{ transform: `translate(${x}px,${y}px)` }}>
    <svg>
      {horse ? <Charger x={flip ? -17 : 17} y={0} s={0.74} flip={flip} /> : <Mule x={flip ? -15 : 15} y={0} s={0.72} flip={flip} />}
      <Wagon s={0.72} flip={flip} />
      {horse && <Mule x={0} y={-14} s={0.6} flip={flip} />}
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
        return <Cart key={c.id} x={Math.round(x * 10) / 10} y={Math.round(y * 10) / 10 + 2} flip={c.home ? nx > x : nx < x} horse={going(sim, 'horse')} />;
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

/** How long it takes to settle. */
const DUST_MS = 1300;
/** Which way it goes, and what was lying about when it went up. */
const PUFFS: [far: number, up: number, size: number][] = [[-27, 1, 1.1], [25, 0, 1], [-15, 8, 0.8], [17, 8, 0.85]];
const BITS: [far: number, up: number, turn: number, c: string][] = [
  [-24, -27, -340, C.yellow], [-13, -37, 260, C.red], [-3, -43, -220, C.paper], [9, -40, 380, C.teal], [19, -31, -300, C.yellow], [27, -21, 240, C.lilac],
];

/** Something's just been finished, or mended, or gone up in the world: a thump, some dust, and whatever was on the scaffolding. */
function Dust({ sim, works }: { sim: Sim; works: string }) {
  const [puffs, setPuffs] = useState<{ key: number; at: number }[]>([]);
  const seen = useRef<Map<number, number> | null>(null);
  useEffect(() => {
    // How far on each one is. The Hall goes by your charter, and anything burnt has further to go.
    const now = new Map(sim.s.buildings.map((b) => [b.id, b.hurt ? -1 : b.what === 'hall' ? 1 + sim.s.rank : b.level]));
    const was = seen.current;
    seen.current = now;
    const done = was ? sim.s.buildings.filter((b) => was.has(b.id) && now.get(b.id)! > was.get(b.id)!) : [];
    if (done.length === 0) return;
    const fresh = done.map((b) => ({ key: b.id + performance.now(), at: b.at }));
    setPuffs((old) => [...old, ...fresh]);
    setTimeout(() => setPuffs((old) => old.filter((p) => !fresh.includes(p))), DUST_MS);
  }, [works, sim.s.rank]);
  return (
    <>
      {puffs.map(({ key, at }) => {
        const [x, y] = centre(at);
        return (
          <Fragment key={key}>
            {PUFFS.map(([far, up, size]) => (
              <Bit key={far} x={x} y={y + FOOT} motion="puff" vars={{ '--far': `${far}px`, '--up': `${up}px` }} free>
                <path d={scallop(0, 0, 8 * size, 5 * size, 8)} fill={C.cream} />
                <path d={scallop(1.5 * size, 1.6 * size, 5.6 * size, 3 * size, 7)} fill={C.creamDark} />
              </Bit>
            ))}
            {BITS.map(([far, up, turn, c]) => (
              <Bit key={far} x={x} y={y + FOOT - 10} motion="fling" vars={{ '--far': `${far}px`, '--up': `${up}px`, '--turn': `${turn}deg` }} free>
                <path d="M-1.8-1.1h3.6v2.2h-3.6z" fill={c} />
              </Bit>
            ))}
          </Fragment>
        );
      })}
    </>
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

/**
 * So many of a list. Whoever was among them last time still is, or people would vanish because somebody else had turned up. They're in
 * the order they came in, too, since anything that's moved about on the page starts its journey again.
 */
export function sameAgain<T extends { id: number }>(list: readonly T[], was: ReadonlySet<number>, most: number): T[] {
  const stay = list.filter((x) => was.has(x.id)).slice(0, most);
  const more = list.filter((x) => !was.has(x.id)).slice(0, most - stay.length);
  const all = new Set([...stay, ...more]);
  return list.filter((x) => all.has(x));
}

function useSame<T extends { id: number }>(list: readonly T[], most: number): T[] {
  const was = useRef<ReadonlySet<number>>(new Set());
  const now = sameAgain(list, was.current, most);
  was.current = new Set(now.map((x) => x.id));
  return now;
}

/** In a blizzard there's nothing to cast one. */
const CLOUDS: Record<Sky, number> = { clear: 0, blossom: 1, cloud: 2, leaves: 2, snow: 2, rain: 3, blizzard: 0 };

export interface MoversProps {
  sim: Sim;
  /** Hours from the last step to the next time this is drawn, so that carts set off for wherever they'll be by then. */
  frac: number;
  /** What part of the board can be seen: left, top, right and bottom. Nobody's drawn outside it. Leave it out for all of it. */
  sight?: string;
  /** How many people there's room for. */
  room?: number;
  road: string;
  /** False for players who'd rather things kept still. */
  moving: boolean;
  /** Changes when anybody's way to work does. */
  tracks: string;
  /** What's going on where. */
  news: string;
  /** Changes whenever a building does. */
  works: string;
  /** Leaves out anything that needs reading. */
  quiet?: boolean;
}

/** The keyframes everybody walks by. They have to be on the page before the walkers are, so this goes first. */
const Ways = still<{ css: string }>(({ css }) => <style>{css}</style>);
/** How far it is to the store and back, and the box round it. */
interface Errand {
  length: number;
  box: [left: number, top: number, right: number, bottom: number];
}
let planned: { key: string; css: string; errands: Map<number, Errand> } | undefined;

function errandsOf(sim: Sim, tracks: string): { css: string; errands: Map<number, Errand> } {
  const works = sim.s.buildings.filter((b) => BUILDINGS[b.what].recipes && open(b));
  const key = `${sim.s.seed}|${tracks}|${works.map((b) => `${b.id}@${b.at}`).join()}`;
  if (planned?.key === key) return planned;
  const all = new Map<number, Errand>();
  let css = CLOUD_WAYS + GULLS.map((g, i) => loop(`gull-${i}`, g)).join('');
  for (const b of works) {
    const way = wayTo(sim.plan.walk, b.at);
    if (way.length < 2) continue;
    const line = walkAlong(way);
    const [xs, ys] = [line.map((p) => p[0]), line.map((p) => p[1])];
    all.set(b.id, { length: lengthOf(line) * 2, box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] });
    css += errand(`errand-${b.id}`, line);
  }
  planned = { key, css, errands: all };
  return planned;
}

export function Movers({ sim, frac, sight, room = PORTERS, road, moving, tracks, news, works, quiet = false }: MoversProps) {
  const { s } = sim;
  const { css, errands } = errandsOf(sim, tracks);
  const [left, top, right, bottom] = sight ? (sight.split(' ').map(Number) as Errand['box']) : [-Infinity, -Infinity, Infinity, Infinity];
  const seen = (x: number, y: number): boolean => x > left && x < right && y > top && y < bottom;
  const passes = ([l, t, r, b]: Errand['box']): boolean => r > left && l < right && b > top && t < bottom;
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
  const lived = new Set(s.settlers.map((p) => p.home));
  const snags = new Map(s.buildings.map((b) => [b, snag(sim, b)]));
  const busy = (b: Building): boolean => BUILDINGS[b.what].hands > 0 && snags.get(b) === null;
  const smoking = useSame(
    s.buildings.filter((b) => moving && CHIMNEY[b.what] && open(b) && (BUILDINGS[b.what].hands > 0 ? busy(b) : hearths && lived.has(b.id)) && seen(...foot(b.at))),
    Math.min(CHIMNEYS, room),
  );
  const porters = useSame(
    s.buildings.filter((b) => moving && errands.has(b.id) && busy(b) && passes(errands.get(b.id)!.box)),
    Math.min(PORTERS, room),
  );
  return (
    <>
      <Ways css={css} />
      <Fleet letters={letters} moving={moving} left={left} right={right} />
      {moving && <Shadows n={CLOUDS[skyOf(sim)]} />}
      {s.buildings.map((b) => {
        if (b.what !== 'mill' || b.level === 0 || b.hurt) return null;
        const [x, y] = foot(b.at);
        return seen(x, y) && <Turning key={`m${b.id}`} x={x + HUB_OF_MILL[0]} y={y + HUB_OF_MILL[1]} moving={moving && busy(b)} late={b.id % 9} />;
      })}
      {smoking.map((b) => {
        const [x, y] = foot(b.at);
        const [cx, cy] = CHIMNEY[b.what]!;
        return <Smoke key={`s${b.id}`} x={x + cx} y={y + cy} c={b.what === 'smithy' ? C.stoneDark : C.paper} late={(b.id * 1.7) % 2.7} />;
      })}
      {porters.map((b) => {
        const good = entries(recipeOf(sim, b)?.makes ?? {})[0]?.[0];
        return good && <Porter key={`p${b.id}`} id={b.id} what={b.what} good={good} seconds={Math.round(errands.get(b.id)!.length / STRIDE) + 2} />;
      })}
      {moving &&
        s.buildings.map((b) => {
          const [x, y] = foot(b.at);
          if (b.todo <= 0 || !seen(x, y)) return null;
          const crew = Math.min(3, 1 + s.settlers.filter((p) => p.site === b.id).length);
          return Array.from({ length: crew }, (_, n) => <Builder key={`b${b.id}.${n}`} x={x + [-9, 12, 1][n]!} y={y + [7, 6, 11][n]!} n={n} />);
        })}
      <Goings sim={sim} news={news} road={road} lively={moving} />
      {moving && !quiet && <Dust key={s.seed} sim={sim} works={works} />}
      {s.visit && <Visitor x={sx + (square === hall ? 25 : 27)} y={sy + 13} town={s.visit.town} />}
      {caller && <Caller key={caller.id} x={hx - 25} y={hy + 14} coat={COATS[(caller.id.length * 5 + caller.id.charCodeAt(0)) % COATS.length]!} urgent={CALLERS[caller.id].urgent === true} />}
      <Caravans sim={sim} frac={frac} road={road} />
      {moving && <Gulls />}
      {!quiet && s.buildings.map((b) => {
        const [x, y] = foot(b.at);
        if (!seen(x, y)) return null;
        if (b.todo > 0) {
          return <Progress key={`w${b.id}`} x={x} y={y + 13.5} done={Math.round(20 * (1 - Math.min(1, b.todo / jobOf(b))))} />;
        }
        const k = snags.get(b);
        if (!k || k.k === 'site' || (k.k === 'nobody' && wanted(b) === 0)) return null;
        return <Ticket key={`t${b.id}`} x={x + 19} y={y - 21} mark={k.k} {...('good' in k ? { good: k.good } : {})} />;
      })}
      {!quiet && <Takings key={s.seed} sim={sim} x={hx} y={hy - 52} />}
    </>
  );
}
