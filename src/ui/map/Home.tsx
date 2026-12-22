/**
 * Your own patch: the inn and its yard, the town, the guild, and the dungeon's front door, each as far along
 * as you are. Places are measured from the inn's step. None of it moves (see Bustle.tsx), so it's drawn again
 * only when something gets built.
 */
import type { JSX } from 'preact';
import { BUSINESSES, REGIONS } from '../../data';
import type { LayerId } from '../../data/types';
import { owned } from '../../sim/business';
import type { Sim } from '../../sim/types';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { still } from '../still';
import { Bandstand, BeerTable, Inn, grandeur, type InnProps } from './Inn';
import { Piece, Shade, type PieceId } from './pieces';
import { GuildHall, Mouth, Plot, Shop } from './Town';

export const home = REGIONS.find((r) => r.id === 'home')!;

export interface HomeProps extends InnProps {
  /** Your shops as `id:tier`, and the guild's classes and open floors by id, each joined by spaces. */
  shops: string;
  classes: string;
  floors: string;
  /** Guild members, rounded down to the sizes the hall comes in. */
  members: number;
}

const step = (n: number, ...at: number[]): number => at.filter((a) => n >= a).length;

/** What to draw for this save. With no game running it's the brochure version. */
export function homeNow(sim: Sim | null): HomeProps {
  const some = (layer: string): string[] => BUSINESSES.filter((b) => b.layer === layer && (!sim || owned(sim, b.id) > 0)).map((b) => b.id);
  const count = (layer: string): number => (sim ? BUSINESSES.reduce((n, b) => n + (b.layer === layer ? owned(sim, b.id) : 0), 0) : 400);
  const has = (id: string): number => (sim ? owned(sim, id) : 60);
  return {
    size: grandeur(count('inn')),
    lit: Math.min(8, Math.ceil(has('rooms') / 4)),
    barrels: step(has('ale'), 1, 10, 25),
    stage: has('stage') > 0,
    stew: has('stew') > 0,
    shops: some('town')
      .map((id) => `${id}:${step(has(id), 10, 50)}`)
      .join(' '),
    classes: some('guild').join(' '),
    floors: some('dungeon').join(' '),
    members: [0, 1, 50, 150][step(count('guild'), 1, 50, 150)]!,
  };
}

/** Where things go. */
const GUILD = [-84, -30] as const;
const DUNGEON = [50, -66] as const;
const SHOPS: Record<string, readonly [number, number]> = { market: [66, 76], smithy: [80, 27], apothecary: [101, -14], bank: [108, 28] };

/** The signs. Bustle.tsx draws them, so that people walk behind them; here they're only something to press. */
export const SIGNS: { layer: LayerId; x: number; y: number; w: number; text: string }[] = [
  { layer: 'dungeon', x: DUNGEON[0], y: DUNGEON[1] + 16, w: 44, text: 'Dungeon' },
  { layer: 'guild', x: GUILD[0], y: GUILD[1] + 19, w: 34, text: 'Guild' },
  { layer: 'town', x: SHOPS.market![0] - 4, y: SHOPS.market![1] + 9, w: 32, text: 'Town' },
];

const TREES = ['', '--l:#c3d982;--m:#8fae4c;--d:#70903a', '--l:#fbd97e;--m:#e9a93a;--d:#c27f17'];

type Growth = [PieceId, x: number, y: number, size?: number, colors?: string, flip?: boolean];

/** Orchard, hedges and livestock. */
const GROUNDS: Growth[] = [
  // Behind.
  ['pine', 22, -100, 1], ['fir', 30, -104, 1.1], ['pine', 14, -91, 0.9],
  ['oak', -8, -94, 1, TREES[1]], ['apple', -28, -88, 0.95], ['oak', -44, -80, 1], ['apple', -14, -74, 0.9], ['poplar', -58, -74, 1, TREES[1]], ['oak', -32, -66, 0.85, TREES[2]],
  // The guild's side of the river.
  ['tent', -108, 8, 0.9], ['bush', -105, 22, 0.8], ['willow', -76, 12, 0.8],
  // The kitchen garden, and what guards it.
  ['cabbages', -60, 60, 0.95], ['furrows', -42, 82, 0.95], ['scarecrow', -61, 78, 0.95], ['haystacks', -26, 104, 0.9], ['poplar', -41, 100, 0.9, TREES[1]], ['apple', -76, 50, 0.85], ['bush', -42, 40, 0.8], ['oak', -8, 110, 0.95, TREES[1]],
  ['cow', 8, 92, 1, '', true], ['bush', 18, 102, 0.85],
  // Between the lanes, and round the town.
  ['well', 41, 52, 0.95], ['sign', 24, 44, 1], ['oak', 104, 72, 0.95], ['bush', 27, 84, 0.8], ['fir', 121, -8, 0.8], ['bush', 74, -30, 0.8], ['oak', 113, -38, 0.9, TREES[1]], ['oak', 98, -48, 0.95],
];

/** What stands where something will be built one day. Nobody has asked it. */
const BEFORE: Record<'stage' | 'rooms' | 'ale' | 'town', Growth[]> = {
  stage: [['oak', -28, 52, 1.05], ['rocks', -12, 50, 0.9], ['bush', -20, 56, 0.8]],
  rooms: [['cow', -18, 74, 1], ['bush', 2, 66, 0.75]],
  ale: [['bush', 30, 15, 0.8], ['toadstools', -32, 70, 0.8]],
  town: [['apple', 74, 27, 0.95], ['oak', 94, 31, 0.9, TREES[2]], ['bush', 109, 27, 0.8], ['apple', 104, -16, 0.95], ['oak', 88, -12, 1]],
};

/** Proof that the sheets are changed. */
const Washing = () => (
  <>
    <Shade w={1} h={15} />
    <Line d="M-15 .3v-15M15 1.3v-15" c={C.woodDark} w={1.2} />
    <Line d="M-15-13.5Q0-10.5 15-12.5" />
    <path d="M-12.5-13l8 1.2v7.3q-2-1-4 0t-4 .3z" fill={C.paper} />
    <path d="M-7-12.2l2.5.4v7.3q-1.2-.6-2.5-.4z" fill={C.creamDark} />
    <path d="M-2.5-11.7h6v5.5q-1.5-.8-3 0t-3 0z" fill={C.sky} />
    <path d="M5.5-11.7l7.5-.8v7.5q-2-.7-3.7.2t-3.8.3z" fill={C.paper} />
    <path d="M10.5-12.2l2.5-.3v7.5q-1.2-.4-2.5-.2z" fill={C.creamDark} />
    <path d="M-12-.5h5l-.7 2.8h-3.6z" fill={C.woodLight} />
    <path d="M-11.8-.7q2.3-2 4.6 0z" fill={C.paper} />
  </>
);

/** Hens. They came with the stew. */
export const Hen = ({ x, y, c = C.paper, flip = false }: { x: number; y: number; c?: string; flip?: boolean }) => (
  <g transform={`translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}`}>
    <path d="M-3-2.7q.4-1 1.5-.6 1.2.7 2-.2.3-1.3 1.2-1.2 1 .1.9 1.3Q2.4 0 0 0-2.6 0-3-2.7z" fill={c} />
    <path d="M1.7-4.7q-.2-.8.4-.6.6-.3.5.5zM2.6-3.8l1 .3-1 .5z" fill={C.red} />
    <Line d="M-.4 0v1M.7 0v1" c={C.orangeDark} w={0.5} />
    <Line d="M2-3.8h.01" w={0.6} />
  </g>
);

const at = (x: number, y: number, k = 1): string => `translate(${x} ${y})${k === 1 ? '' : ` scale(${k})`}`;

function Patch(p: HomeProps) {
  const shops = p.shops ? p.shops.split(' ').map((s) => s.split(':') as [string, string]) : [];
  const items: { y: number; el: JSX.Element }[] = [];
  const put = (y: number, el: JSX.Element): void => void items.push({ y, el });

  const wild = [
    ...GROUNDS,
    ...(p.stage ? [] : BEFORE.stage),
    ...(p.lit > 0 ? [] : BEFORE.rooms),
    ...(p.barrels > 1 ? [] : BEFORE.ale),
    ...(shops.length > 0 ? [] : BEFORE.town),
  ];
  wild.forEach(([id, x, y, size, colors, flip], i) => {
    put(y, <Piece key={i} id={id} x={x} y={y} size={size} colors={colors} flip={flip} />);
  });

  put(
    DUNGEON[1],
    <g key="dungeon" transform={at(...DUNGEON)} data-layer="dungeon">
      <Mouth floors={p.floors} />
    </g>,
  );
  put(
    GUILD[1],
    <g key="guild" transform={at(...GUILD)} data-layer="guild">
      <g transform={at(0, 0, 1 + 0.07 * step(p.members, 50, 150))}>
        <GuildHall members={p.members} classes={p.classes} />
      </g>
    </g>,
  );
  put(
    0,
    <g key="inn" data-layer="inn">
      <Inn size={p.size} lit={p.lit} barrels={p.barrels} stage={p.stage} stew={p.stew} />
    </g>,
  );
  if (p.lit > 0)
    put(
      66,
      <g key="washing" transform={at(-14, 66)} data-layer="inn">
        <Washing />
      </g>,
    );
  if (p.stage)
    put(
      52,
      <g key="stage" transform={at(-22, 50, 0.9)} data-layer="inn">
        <Bandstand x={0} y={0} />
      </g>,
    );
  if (p.barrels > 1) put(38, <BeerTable key="table" x={28} y={13} guests={[C.lilac, C.yellow]} />);
  if (p.barrels > 2) put(74, <BeerTable key="table2" x={-30} y={68} guests={[C.red, C.teal]} />);
  if (p.stew)
    put(
      88,
      <g key="hens">
        <Hen x={-6} y={82} />
        <Hen x={-16} y={86} c={C.woodLight} flip />
        <Hen x={3} y={78} c={C.creamDark} flip />
      </g>,
    );

  if (shops.length === 0)
    put(
      74,
      <g key="plot" transform={at(68, 74)}>
        <Plot />
      </g>,
    );
  else
    for (const [id, [x, y]] of Object.entries(SHOPS)) {
      const tier = shops.find((s) => s[0] === id)?.[1];
      put(
        y,
        <g key={id} transform={at(x, y, 0.88)} data-layer="town">
          {tier === undefined ? <Plot w={14} /> : <Shop id={id} tier={Number(tier)} />}
        </g>,
      );
    }
  items.sort((a, b) => a.y - b.y);
  return (
    <g transform={at(home.x, home.y)}>
      {items.map((i) => i.el)}
      {SIGNS.map((s) => (
        <path key={s.layer} data-layer={s.layer} d={`M${s.x - s.w / 2} ${s.y - 6}h${s.w}v11.5h${-s.w}z`} fill="none" pointer-events="all" />
      ))}
    </g>
  );
}

export const Home = still<HomeProps>(Patch);
