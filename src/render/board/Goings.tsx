/** Whatever won't keep still in the news: a bear, five dancers, a ghost, and the barrier at the gate, which has always been up. */
import type { ComponentChildren } from 'preact';
import { going, open, type Sim } from '../../sim';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { still } from '../still';
import { Bit, Smoke } from './Bit';
import { FOOT, centre, type Road } from './geometry';
import { itemsOf, type Scene } from './news';
import { Bear } from './occasions';
import { Pawn } from './parts';

/** It's good at the job. It's just that people can hear it adding up. */
const Ghost = () => (
  <>
    <path d="M-7 10.4q-1.6-14 1.4-18.2T3.4-10.6q5.2 1 5.2 8.4 0 6 1 12.4-1.8 2-3.4 0-1.7 2.2-3.4 0-1.7 2.2-3.4 0-1.6 2.2-3.2 0-1.6 1.6-3.2.2z" fill={C.paper} fill-opacity="0.92" />
    <path d="M3.4-10.6q5.2 1 5.2 8.4 0 6 1 12.4-1.8 2-3.4 0-.8 1-1.6 1Q6.6-3 3.4-10.6z" fill={C.lilac} fill-opacity="0.4" />
    <ellipse cx="-2.6" cy="-4.4" rx="1.2" ry="1.7" fill={C.ink} />
    <ellipse cx="2" cy="-4.4" rx="1.2" ry="1.7" fill={C.ink} />
    <ellipse cx="-0.4" cy="-0.6" rx="1.1" ry="1.5" fill={C.ink} />
    {/* The abacus. */}
    <path d="M-9.6 1.4h11.4v7H-9.6z" fill={C.wood} />
    <path d="M-8.6 2.4h9.4v5h-9.4z" fill={C.cream} />
    <Line d="M-8.6 4.1h9.4M-8.6 5.8h9.4" c={C.brownDark} w={0.4} />
    <Line d="M-7.4 4.1h.01M-5.8 4.1h.01M-.8 4.1h.01M-7.4 5.8h.01M-2.4 5.8h.01M-.8 5.8h.01" c={C.red} w={1.5} />
    <path d="M-10.6 3q1.8-1.6 2.6.4t-1.6 2zM1 3.4q1.8-1.6 2.6.2t-2.2 2z" fill={C.paper} />
  </>
);

const Bell = () => (
  <>
    <Line d="M0 0v3" c={C.yellowDark} w={0.6} />
    <path d="M-3.2 7.4q.9-1 .9-2.6.2-2.2 2.3-2.4 2.1.2 2.3 2.4 0 1.6.9 2.6z" fill={C.yellow} />
    <path d="M.6 2.5q1.6.4 1.7 2.3 0 1.6.9 2.6H1.2z" fill={C.yellowDark} />
    <circle cy="7.9" r="0.9" fill={C.brown} />
  </>
);

/** Who's got hold of which ribbon. */
const RING: [x: number, y: number, coat: string, hat: 'none' | 'straw' | 'hood' | 'cap'][] = [
  [-24, 3.4, C.red, 'none'], [26, 1.4, C.pink, 'none'], [18, 6.4, C.lilac, 'straw'], [-11, 8.4, C.yellow, 'cap'], [4, 10.4, C.teal, 'none'],
];

/** Everybody at the party who's still up. */
const FLOOR: typeof RING = [[-24, 12, C.teal, 'none'], [1, 15, C.pink, 'straw'], [12, 14.4, C.yellow, 'none'], [21, 12, C.green, 'cap']];

/** Where people throw paper from, how far it goes, and what colour it was. */
const THROWN: [x: number, y: number, far: number, late: number, c: string][] = [
  [-24, 1, -9, 0, C.yellow], [-23, 1, 8, 1.5, C.red], [1, 4, 11, 0.8, C.paper], [0, 4, -8, 2.2, C.lilac], [12, 3, -7, 0.4, C.teal], [13, 3, 10, 1.9, C.yellow],
  [21, 1, 9, 1.1, C.pink], [20, 1, -6, 2.6, C.paper],
];

const Bee = () => (
  <>
    <path d="M-.4-1q-2-2.2-2.6-.6t2 1.4zM.6-1.1q1-2.4 2-1.2T1.4-.4z" fill={C.paper} fill-opacity="0.85" />
    <ellipse rx="1.9" ry="1.3" fill={C.yellow} />
    <Line d="M-.5-1.2v2.4M.7-1.1v2.2" w={0.6} />
  </>
);

const Letter = ({ text, size }: { text: string; size: number }) => (
  <text x="0" y="0" font-size={size} font-weight="800" text-anchor="middle" fill={C.ink}>{text}</text>
);

const Note = () => (
  <>
    <ellipse cx="-1" cy="0" rx="1.6" ry="1.2" fill={C.ink} transform="rotate(-20 -1 0)" />
    <Line d="M.5-.4V-6q2.4.4 2.4 2.6" w={0.8} />
  </>
);

/** The same things standing still, for a picture that's printed once. */
export const Posed = ({ scene }: { scene: Scene }) => {
  if (scene === 'fair') return <g transform="translate(5 4.4)"><Bear /></g>;
  if (scene === 'wedding') return <g transform="translate(0 -31)"><Bell /></g>;
  if (scene === 'party') return <>{FLOOR.map(([x, y, coat, hat]) => <g key={x} transform={`translate(${x} ${y})`}><Pawn c={coat} hat={hat} /></g>)}</>;
  if (scene === 'holiday') return <>{RING.map(([x, y, coat, hat]) => <g key={x} transform={`translate(${x} ${y})`}><Pawn c={coat} hat={hat} /></g>)}</>;
  return null;
};

/** What moves at each thing, from its doorstep. `lively` is off for anybody who'd rather it didn't, so what's left has to make sense standing still. */
const MOVES: Partial<Record<Scene, (props: { x: number; y: number; lively: boolean }) => ComponentChildren>> = {
  fair: ({ x, y }) => <Bit x={x + 5} y={y + 4.4} motion="sway"><Bear /></Bit>,
  wedding: ({ x, y }) => <Bit x={x} y={y - 31} motion="swing"><Bell /></Bit>,
  holiday: ({ x, y }) => RING.map(([dx, dy, coat, hat], i) => <Bit key={i} x={x + dx} y={y + dy} motion="hop" late={i * 0.17}><Pawn c={coat} hat={hat} /></Bit>),
  party: ({ x, y, lively }) => (
    <>
      {FLOOR.map(([dx, dy, coat, hat], i) => <Bit key={i} x={x + dx} y={y + dy} motion="hop" late={i * 0.21}><Pawn c={coat} hat={hat} /></Bit>)}
      {lively && THROWN.map(([dx, dy, far, late, c]) => <Bit key={dx} x={x + dx} y={y + dy} motion="toss" late={late} vars={{ '--far': `${far}px` }} free><path d="M-1.3-.8h2.6v1.6h-2.6z" fill={c} /></Bit>)}
      {lively && [0, 1.35].map((late) => <Bit key={late} x={x + 22} y={y - 12} motion="rise" late={late} free><Note /></Bit>)}
    </>
  ),
  bandits: ({ x, y, lively }) => lively && <Smoke x={x + 6} y={y - 8} c={C.stoneLight} />,
  smoke: ({ x, y, lively }) => lively && [0, 0.7].map((late) => <Smoke key={late} x={x - 5} y={y - 30} c="#8fd06a" late={late} size={1.5} />),
  plague: ({ x, y, lively }) => lively && <Smoke x={x - 22} y={y} c={C.greenLight} size={0.8} />,
  foulwater: ({ x, y, lively }) => lively && <Smoke x={x} y={y - 12} c="#8fc24e" size={0.7} />,
  ballad: ({ x, y, lively }) => lively && [0, 0.9, 1.8].map((late, i) => <Bit key={late} x={x + 4 + i * 2} y={y - 18} motion="rise" late={late} free><Note /></Bit>),
  goslow: ({ x, y, lively }) =>
    lively ? [0, 1.35].map((late) => <Bit key={late} x={x + 21} y={y - 13} motion="rise" late={late} free><Letter text="z" size={7} /></Bit>)
      : <Bit x={x + 22} y={y - 15}><Letter text="z" size={7} /></Bit>,
  bees: ({ x, y, lively }) => lively && [[-10, -15, 0], [3, -13, 1.1], [17, -20, 0.6]].map(([dx, dy, late]) => <Bit key={dx} x={x + dx!} y={y + dy!} motion="buzz" late={late!} free><Bee /></Bit>),
};

/** Down, for once. It turns on the left-hand post, and comes to rest on the other. */
const Barrier = still<{ x: number; y: number; shut: boolean }>(({ x, y, shut }) => (
  <>
    <div class={shut ? 'bit bar shut' : 'bit bar'} style={{ '--at': `translate(${x - 8.6}px,${y - 6.6}px)` }}>
      <svg>
        <Line d="M0 1V-19.4" c={C.ink} w={2.7} />
        <Line d="M0 1V-19.4" c={C.paper} w={1.9} />
        <Line d="M0 1V-19.4" c={C.red} w={1.9} dash="2.8 2.8" />
      </svg>
    </div>
    {shut && (
      <Bit x={x + 9} y={y - 12}>
        <Line d="M0 0v-15" c={C.woodDark} w={1.1} />
        <path d="M.4-15q3-1.1 5.6 0t5.4 0v7.4q-2.8 1.1-5.4 0t-5.6 0z" fill={C.yellow} stroke={C.ink} stroke-width="0.6" stroke-linejoin="round" />
      </Bit>
    )}
  </>
));

export function Goings({ sim, news, road, lively }: { sim: Sim; news: string; road: string; lively: boolean }) {
  const { gate } = JSON.parse(road) as Road;
  const mill = going(sim, 'ghost') && sim.s.buildings.find((b) => b.what === 'mill' && open(b));
  const [mx, my] = mill ? centre(mill.at) : [0, 0];
  return (
    <>
      <Barrier x={gate[0]} y={gate[1]} shut={going(sim, 'quarantine')} />
      {itemsOf(news).map(({ at, scene }) => {
        const [x, y] = centre(at);
        const Moves = MOVES[scene];
        return Moves && <Moves key={`${scene}${at}`} x={x} y={y + FOOT} lively={lively} />;
      })}
      {mill && (
        <Bit x={mx + 20} y={my - 4} motion="hover" free>
          <Ghost />
        </Bit>
      )}
      {/* Something that's burnt goes on saying so. */}
      {lively &&
        sim.s.buildings
          .filter((b) => b.hurt)
          .slice(0, 6)
          .map((b) => {
            const [x, y] = centre(b.at);
            return <Smoke key={b.id} x={x + 2} y={y + FOOT - 24} c={C.stoneDeep} late={(b.id * 1.3) % 2.7} size={1.5} />;
          })}
    </>
  );
}
