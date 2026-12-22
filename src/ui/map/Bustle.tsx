/**
 * Whatever moves: customers, smoke, sails, ships, and news from the front. It's laid over the board rather than
 * drawn into it, so the browser needn't paint the whole kingdom again every time somebody takes a step.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { game } from '../../app/game';
import { ui } from '../../app/store';
import { BUSINESSES, REGIONS } from '../../data';
import { owned } from '../../sim/business';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { scallop } from '../art/strokes';
import { num } from '../hooks';
import { LANES, QUEST, REGION_PATHS, once, smooth, type Line as Route } from './geometry';
import { SIGNS, home, type HomeProps } from './Home';
import { Shade } from './pieces';
import { spots } from './scenery';
import { Plate } from './Town';

// ---------------------------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------------------------

type Hat = 'none' | 'feather' | 'wizard' | 'helm' | 'straw' | 'top' | 'hood';

const Hats = ({ hat }: { hat: Hat }) => (
  <>
    {hat === 'feather' && (
      <>
        <path d="M-3.3-11.2q3.3-3.2 6.6 0z" fill={C.green} />
        <path d="M1.5-12.2q1.5-3.5 4-3.3-.6 2.6-3 3.9z" fill={C.red} />
      </>
    )}
    {hat === 'wizard' && (
      <>
        <path d="M-2.6-11.3.8-18.5l1.8 7.2z" fill={C.lilacDark} />
        <path d="M-4.2-10.9q4.2-1.7 8.4 0-4.2 1.3-8.4 0z" fill={C.lilac} />
        <path d="M0-14.3h.01" stroke={C.yellow} stroke-width="1.2" stroke-linecap="round" />
      </>
    )}
    {hat === 'helm' && (
      <>
        <path d="M-3-9.3v-1.2a3 3 0 0 1 6 0v1.2z" fill={C.ironLight} />
        <path d="M.3-13.5a3 3 0 0 1 2.7 3v1.2H.8z" fill={C.iron} />
        <path d="M-.6-13.3q.2-3 2.5-3.2-.3 2-1 3.4z" fill={C.red} />
      </>
    )}
    {hat === 'straw' && (
      <>
        <path d="M-2-11.7q2-2.8 4 0z" fill={C.yellow} />
        <path d="M-4.3-11.2q4.3-1.5 8.6 0-4.3 1.2-8.6 0z" fill={C.yellowDark} />
      </>
    )}
    {hat === 'top' && <path d="M-3.7-11h7.4v.9h-7.4zM-2.2-11l-.3-4.3h5l-.3 4.3z" fill={C.ink} />}
    {hat === 'hood' && <path d="M-3.2-7.3q-.6-6.7 3.7-6.3 3.5.6 2.7 6.3-1-3.2-3.2-3.2t-3.2 3.2z" fill={C.greenDark} />}
  </>
);

/** Whoever plays a traveller is a pawn. */
const Pawn = ({ color, hat = 'none', bag = false }: { color: string; hat?: Hat; bag?: boolean }) => (
  <>
    <Shade w={3.3} h={10} />
    {bag && <path d="M-5.2-6.3q0-1.7 2-1.7h1.7v4.5h-2.5q-1.2 0-1.2-1.3z" fill={C.wood} />}
    <path d="M-4 0q.2-2 1.9-3L-1.3-8h2.6L2.1-3Q3.8-2 4 0z" fill={color} />
    <circle cy="-9.9" r="2.8" fill={color} />
    <path d="M0 0v-12.7a2.8 2.8 0 0 1 0 5.6h1.3l.8 4.1Q3.8-2 4 0z" fill={C.ink} fill-opacity="0.25" />
    <path d="M-1.7-7.7h3.4v.8h-3.4z" fill={C.ink} fill-opacity="0.5" />
    <path d="M-4 0h8v.7h-8z" fill={C.ink} />
    <Hats hat={hat} />
  </>
);

const CUSTOMERS: [color: string, hat: Hat, bag: boolean][] = [
  [C.red, 'feather', false], [C.teal, 'straw', true], [C.lilac, 'none', false], [C.paper, 'top', false],
  [C.yellow, 'hood', true], [C.ink, 'none', true], [C.pink, 'straw', false],
];
const HEROES: [color: string, hat: Hat, bag: boolean][] = [
  [C.ironLight, 'helm', false], [C.lilac, 'wizard', true], [C.green, 'hood', true], [C.yellow, 'helm', true],
];

// ---------------------------------------------------------------------------------------------
// Moving things about
// ---------------------------------------------------------------------------------------------

interface BitProps {
  x?: number;
  y?: number;
  /** A route to follow, from `ROUTES`, with how long it takes and how far along to start. */
  path?: string;
  seconds?: number;
  late?: number;
  motion?: string;
  children: ComponentChildren;
}

/**
 * One moving thing, at a place on the map. Each is a small picture of its own rather than part of a big one,
 * and only ever slides, turns or fades: the graphics card does that alone, without the page lifting a finger.
 */
const Bit = ({ x = 0, y = 0, path, seconds = 0, late = 0, motion, children }: BitProps) => (
  <div class="bit" style={path ? { animation: `${path} ${seconds}s linear ${-late}s infinite` } : { left: `${x}px`, top: `${y}px` }}>
    <svg class={motion} style={motion && !path ? { animationDelay: `${-late}s` } : undefined}>
      {children}
    </svg>
  </div>
);

/** Keyframes that carry something along a line at an even pace, appearing at one end and slipping away at the other. */
function carry(name: string, line: Route, fades = true): string {
  const last = line.at.length - 1;
  const far = [0];
  for (let i = 1; i <= last; i++) far.push(far[i - 1]! + Math.hypot(line.at[i]![0] - line.at[i - 1]![0], line.at[i]![1] - line.at[i - 1]![1]));
  const every = Math.max(1, Math.floor(line.at.length / 24));
  const stops = line.at.map(([x, y], i) => {
    if (i % every !== 0 && i !== last) return '';
    return `${((far[i]! / far[last]!) * 100).toFixed(1)}%{transform:translate(${x.toFixed(1)}px,${y.toFixed(1)}px)}`;
  });
  return `@keyframes ${name}{${stops.join('')}${fades ? '0%,to{opacity:0}5%,95%{opacity:1}' : ''}}`;
}

const GULLS = [smooth([[900, 640], [990, 560], [975, 400], [935, 320], [900, 480], [840, 610], [850, 665], [900, 640]]), smooth([[40, 120], [15, 270], [30, 420], [40, 560], [85, 590], [60, 420], [65, 240], [40, 120]])];

/** The way round for everybody who travels. It has to be on the page before they are: adding it late restyles the lot. */
export const ROUTES = [
  ...[LANES[0]!, LANES[1]!, QUEST, LANES[3]!].map((l, i) => carry(`lane-${i}`, l)),
  ...GULLS.map((l, i) => carry(`gull-${i}`, l, false)),
].join('');

const Walker = ({ who, lane, seconds, late }: { who: [string, Hat, boolean]; lane: number; seconds: number; late: number }) => (
  <Bit path={`lane-${lane}`} seconds={seconds} late={late} motion="hop">
    <Pawn color={who[0]} hat={who[1]} bag={who[2]} />
  </Bit>
);

// ---------------------------------------------------------------------------------------------
// Machinery and shipping
// ---------------------------------------------------------------------------------------------

const mills = once(() => spots().filter((s) => s.id === 'mill'));

const Sails = () => (
  <>
    {[0, 90, 180, 270].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <path d="M-.5 0v-15h1V0z" fill={C.brownDark} />
        <path d="M.5-3.5h3.8v-11H.5z" fill={C.paper} />
        <Line d="M.5-6.2h3.8M.5-9h3.8M.5-11.8h3.8M2.4-3.5v-11" c={C.creamDeep} w={0.45} />
      </g>
    ))}
    <circle r="1.3" fill={C.ink} />
  </>
);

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

/** Where they lie at anchor, and their colours. The last three only show round the edges of a wide screen. */
const FLEET: [x: number, y: number, sail: string, trim: string][] = [
  [398, 712, C.cream, C.red], [764, 700, C.yellowLight, C.teal],
  [690, -14, C.cream, C.lilac], [1040, 330, C.pink, C.red], [-60, 380, C.cream, C.green],
];

// ---------------------------------------------------------------------------------------------
// News
// ---------------------------------------------------------------------------------------------

interface Pop {
  id: number;
  text: string;
  x: number;
}

/** Long enough between two amounts for the first to float clear of the second. */
const POP_MS = 750;

/** Coins drifting up from the roof when money comes in. */
function CoinPops() {
  const [pops, setPops] = useState<Pop[]>([]);
  useEffect(() => {
    let last = 0;
    let sum = 0;
    let id = 0;
    return game.onEvents((events) => {
      for (const e of events) if (e.t === 'paid') sum += e.n;
      const now = performance.now();
      if (sum <= 0 || now - last < POP_MS) return;
      last = now;
      const pop = { id: id++, text: `+${num(sum)}`, x: ((id * 17) % 40) - 20 };
      sum = 0;
      setPops((list) => [...list.slice(-3), pop]);
      setTimeout(() => setPops((list) => list.filter((p) => p.id !== pop.id)), 1100);
    });
  }, []);
  return (
    <>
      {pops.map((p) => (
        <Bit key={p.id} x={home.x + p.x} y={home.y - 62} motion="pop">
          <circle cx={-p.text.length * 3.7 - 6} cy="-4.5" r="4.7" fill={C.yellow} stroke={C.ink} stroke-width="1.2" />
          <path d={`M${-p.text.length * 3.7 - 6.6} -6.7h1.2v4.4h-1.2z`} fill={C.ink} />
          <text text-anchor="middle">{p.text}</text>
        </Bit>
      ))}
    </>
  );
}

/** A pennant over a head office: something is happening there. */
function Alarm({ region, text }: { region: string; text: string }) {
  const { x, y } = REGIONS.find((r) => r.id === region)!;
  return (
    <Bit x={x} y={y - 58} motion="alarm">
      <path d="M-35-9h70l-5 8 5 8H4L0 13-4 7h-31l5-8z" fill={C.ink} fill-opacity="0.3" transform="translate(1.5 1.8)" />
      <path d="M-35-9h70l-5 8 5 8H4L0 13-4 7h-31l5-8z" fill="#b8321c" stroke={C.paper} stroke-width="1.3" />
      <text y="2.4" text-anchor="middle" font-size="9.5" font-weight="800" fill="#fff">
        {text}
      </text>
    </Bit>
  );
}

/** `inn` is the same description the still half of your patch is drawn from. */
export function Bustle({ inn, moving }: { inn: HomeProps; moving: boolean }) {
  const sim = game.sim;
  const run = sim?.s.run;
  const total = sim ? BUSINESSES.reduce((n, b) => n + owned(sim, b.id), 0) : 300;
  const walkers = moving ? Math.min(9, 1 + Math.floor(Math.log2(1 + total))) : 0;
  const quests = sim ? Object.values(sim.s.run.quests).filter((q) => q.kind === 'public').length : 2;
  const heroes = moving ? Math.min(4, quests * 2) : 0;
  const picked = ui.layer === 'rivals' && ui.region ? REGION_PATHS[ui.region] : undefined;
  const on = (motion: string): string | undefined => (moving ? motion : undefined);
  return (
    <>
      {picked && (
        <Bit motion={on('pulse')}>
          <path d={picked} clip-path="url(#land)" fill="none" stroke={C.ink} stroke-width="5" stroke-linejoin="round" />
          <path d={picked} clip-path="url(#land)" fill="none" stroke={C.yellow} stroke-width="1.6" stroke-linejoin="round" />
        </Bit>
      )}
      {mills().map((s, i) => (
        <Bit key={i} x={s.x} y={s.y - 22 * (s.size ?? 1)} motion={on('sails')} late={i * 2.7}>
          <Sails />
        </Bit>
      ))}
      {FLEET.map(([x, y, sail, trim], i) => (
        <Bit key={i} x={x} y={y} motion={on('ship')} late={i * 2.3}>
          <Ship sail={sail} trim={trim} />
        </Bit>
      ))}
      {inn.stew &&
        moving &&
        [0, 1, 2, 3].map((i) => (
          <Bit key={i} x={home.x + (i % 2 ? 15.5 : 11.5)} y={home.y - (inn.size > 0 ? 76 : 54)} motion="smoke" late={i * 0.8}>
            <path d={scallop(0, 0, 3.2, 2.6, 7)} fill={C.paper} />
          </Bit>
        ))}
      {inn.stage &&
        (['♪', '♫'] as const).map((note, i) => (
          <Bit key={note} x={home.x - 6 - i * 40} y={home.y + 27 + i * 6} motion={on('note')} late={i * 0.9}>
            <text font-size={11 - i * 2} font-weight="700" fill={C.ink}>
              {note}
            </text>
          </Bit>
        ))}
      {Array.from({ length: heroes }, (_, i) => (
        <Walker key={`h${i}`} who={HEROES[i]!} lane={2} seconds={30} late={i * 7.5 + 12} />
      ))}
      {Array.from({ length: walkers }, (_, i) => (
        <Walker key={i} who={CUSTOMERS[i % CUSTOMERS.length]!} lane={i % 4 === 3 ? 3 : i % 2} seconds={10 + (i % 3)} late={i * 2.3} />
      ))}
      {SIGNS.map((s) => (
        <Bit key={s.layer} x={home.x + s.x} y={home.y + s.y}>
          <Plate w={s.w} text={s.text} />
        </Bit>
      ))}
      {moving &&
        [0, 1.3, 27].map((late, i) => (
          <Bit key={`g${i}`} path={`gull-${i >> 1}`} seconds={48} late={late}>
            <path d="M-7-1.5Q-3.5-5 0 0 3.5-5 7-1.5 3.5-2.5 0 1.8-3.5-2.5-7-1.5z" fill={C.paper} />
          </Bit>
        ))}
      <CoinPops />
      {run?.war && <Alarm region={run.war.region} text="Attacking" />}
      {run?.priceWar && <Alarm region={run.priceWar.region} text="Price war" />}
      {run?.raid && <Alarm region={run.raid.region} text="Raid!" />}
    </>
  );
}
