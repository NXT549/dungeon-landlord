/**
 * Whatever's going on, drawn where it's going on. Most things take over an empty hex: the fair, the King's men, three people in a
 * wood. The rest get into a building that's there already. They stand on the same doorstep as the buildings do, at 0,0.
 */
import type { ComponentChildren, FunctionComponent } from 'preact';
import type { TownId } from '../../data/types';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { flecks, grid, scallop } from '../art/strokes';
import { still } from '../still';
import type { Scene } from './news';
import { At, Barrel, Cart, Cask, Crate, Fence, Flag, Haystack, Lantern, Pawn, SNOW, SNOW_SHADE, Sack } from './parts';
import { Shade } from './pieces';
import { Mule, STRIPES, Wagon } from './trades';

const f = (n: number): string => String(Math.round(n * 100) / 100);
const LEAF = 'visibility:var(--leaves,visible)';

// ---------------------------------------------------------------------------------------------
// What an occasion's made of
// ---------------------------------------------------------------------------------------------

/** Grass that's had a lot of feet on it. */
const Worn = ({ rx = 29, ry = 10, y = 2, c = '#dcc48c' }: { rx?: number; ry?: number; y?: number; c?: string }) => (
  <>
    <ellipse cy={y} rx={rx} ry={ry} fill={c} fill-opacity="0.9" />
    <ellipse cy={y} rx={rx} ry={ry} fill="url(#t-dots)" />
  </>
);

const PARTY = [C.red, C.yellow, C.teal, C.paper, C.lilac];

/** Little flags on a string, from one place to another. */
const Pennants = ({ x, y, w, drop = 0, dip = 3, n, colors = PARTY }: { x: number; y: number; w: number; drop?: number; dip?: number; n: number; colors?: readonly string[] }) => (
  <>
    <Line d={`M${x} ${y}Q${f(x + w / 2)} ${f(y + drop / 2 + dip * 2)} ${x + w} ${y + drop}`} c={C.brownDark} w={0.5} />
    {Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n;
      return <path key={i} d={`M${f(x + w * t - 1.6)} ${f(y + drop * t + 4 * dip * t * (1 - t))}h3.2l-1.6 3.6z`} fill={colors[i % colors.length]} />;
    })}
  </>
);

const Pole = ({ x, y, h, c = C.woodDark }: { x: number; y: number; h: number; c?: string }) => (
  <>
    <Line d={`M${x} ${y}v${-h}`} c={c} w={1.2} />
    <circle cx={x} cy={f(y - h - 0.8)} r="1.2" fill={C.yellow} />
  </>
);

interface TentProps {
  x: number;
  y: number;
  s?: number;
  c: string;
  d: string;
  /** What it's striped with, if it's that sort of tent. */
  stripe?: string;
}

/** Round, striped, and up in ten minutes. Down takes all day. */
const Tent = ({ x, y, s = 1, c, d, stripe = C.paper }: TentProps) => (
  <At x={x} y={y} s={s}>
    <Shade w={12} h={26} />
    <path d="M-12 .4V-9.8h24V.4z" fill={stripe} />
    <path d="M-12 .4V-9.8h4.2V.4zM-4.2 .4V-9.8h3.4V.4zM4 .4V-9.8h4V.4z" fill={c} />
    <path d="M7 .4V-9.8h5V.4z" fill={C.ink} fill-opacity="0.24" />
    <path d="M-3.6 .4 0-9.6 3.6.4z" fill={C.ink} />
    <path d="M-3.6.4 0-9.6l-.8 6.4L-2.2.4z" fill={d} />
    <path d="M-14-9.6 0-27l14 17.4q-14 3.2-28 0z" fill={stripe} />
    <path d="M-14-9.6 0-27-9-8.6q-2.8-.4-5-1zM-4-8 0-27 1.4-7.9Q-1.4-7.8-4-8zM6.4-8.2 0-27l11 18q-2.4.6-4.6.8z" fill={c} />
    <path d="M0-27l14 17.4q-3.4.9-7.6 1.4z" fill={C.ink} fill-opacity="0.24" />
    <path d="M-14-9.7q1.2 3 2.6.5 1.2 2.9 2.5.5 1.3 2.8 2.7.3 1.3 2.8 2.7.2 1.4 2.8 2.8 0 1.4 2.7 2.8-.1 1.4 2.6 2.7-.3 1.3 2.4 2.5-.5 1.4 2.4 2.7-.6l0-1.1Q0-6.9-14-10.4z" fill={d} />
    <Line d="M-13.6-9.4-18 .6M13.6-9.4 18 .6" c={C.creamDark} w={0.5} />
    <g style={SNOW}>
      <path d="M-6.4-19-.6-27.4h1.2L6.4-19q-1.4 1.8-2.8.1-1.4 1.9-2.8.1-1.4 1.9-2.8 0-1.4 1.7-2.6 0-.9.8-1.8-.2z" fill={C.paper} />
      <path d="M0-27.4h.6L6.4-19q-1.2 1.6-2.4.4z" fill={SNOW_SHADE} />
    </g>
    <Flag x={0} y={-26.6} h={6.4} w={8} c={c} d={d} />
  </At>
);

/** Somebody who's come. `flip` turns them round, which only matters if they're holding something. */
const Folk = ({ x, y, c, s = 1, hat = 'none', flip = false }: { x: number; y: number; c: string; s?: number; hat?: 'none' | 'straw' | 'hood' | 'cap' | 'helm'; flip?: boolean }) => (
  <At x={x} y={y} s={s} flip={flip}>
    <Pawn c={c} hat={hat} />
  </At>
);

/** What somebody's saying, or what they'd say if they were asked. */
const Bubble = ({ x, y, w = 11, h = 8, flip = false, children }: { x: number; y: number; w?: number; h?: number; flip?: boolean; children: ComponentChildren }) => (
  <At x={x} y={y}>
    <path d={`M${-w / 2} ${-h - 3}h${w}v${h}h${flip ? f(-w * 0.2) : f(-w * 0.55)}L${flip ? 2.4 : -2.4} 0l${flip ? -1.4 : -0.6}-3H${-w / 2}z`} fill={C.paper} stroke={C.ink} stroke-width="0.8" stroke-linejoin="round" />
    <At x={0} y={-h / 2 - 3}>{children}</At>
  </At>
);

const heart = (x: number, y: number): string => `M${x} ${y + 2.9}C${x - 4} ${y}  ${x - 3.4} ${y - 3} ${x - 1.7} ${y - 3}Q${x - 0.5} ${y - 3} ${x} ${y - 1.6} ${x + 0.5} ${y - 3} ${x + 1.7} ${y - 3}C${x + 3.4} ${y - 3} ${x + 4} ${y} ${x} ${y + 2.9}z`;

const Coins = ({ x, y, n = 3 }: { x: number; y: number; n?: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => (
      <g key={i}>
        <ellipse cx={f(x + ((i * 2) % 3) * 0.5)} cy={f(y - i * 1.1)} rx="2.2" ry="0.9" fill={C.yellowDark} />
        <ellipse cx={f(x + ((i * 2) % 3) * 0.5)} cy={f(y - i * 1.1 - 0.5)} rx="2.2" ry="0.9" fill={C.yellow} />
      </g>
    ))}
  </>
);

/** Three stones, two logs, and somebody else's hedge. */
const Fire = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <At x={x} y={y} s={s}>
    <ellipse cy="0.4" rx="5.6" ry="2" fill={C.ink} fill-opacity="0.45" />
    <Line d="M-4.6.8h.01M-2.4 1.8h.01M.4 2h.01M3 1.6h.01M4.8.6h.01" c={C.stone} w={2.1} />
    <Line d="M-3.6.4 3.4-1.8M-3.4-1.8 3.6.4" c={C.woodDark} w={1.6} />
    <path d="M0 0q-4.4-.2-4.4-4 0-2.3 1.9-3.9.2 1.4 1 1.8-.3-3.3 2.3-5-.1 2.1 1.4 3.4 2 1.7 1.8 4-.4 3.5-4 3.7z" fill={C.orange} />
    <path d="M0 0q-2.3-.1-2.3-2.2 0-1.4 1.1-2.3.2.9.8 1.1 0-1.6 1.2-2.6 0 1.2.7 1.9.9.9.8 2.1-.2 1.9-2.3 2z" fill={C.yellow} />
  </At>
);

// ---------------------------------------------------------------------------------------------
// On a hex of their own
// ---------------------------------------------------------------------------------------------

/** It has seen better fairs. Not printed, because it dances. */
export const Bear = () => (
  <>
    <path d="M-5.4.6h10.8l7-3.4H-1z" fill={C.ink} fill-opacity="0.18" />
    <path d="M-5.4.6-4.4-4.4h8.8L5.4.6z" fill={C.red} />
    <path d="M2-4.4h2.4L5.4.6H2.6z" fill={C.redDark} />
    <path d="M-5-1.6h10l-.3-1.4h-9.4z" fill={C.yellow} />
    <path d="M-6.4-14.8q-2.4-1.4-2.6-4.2l1.8-.6 3.4 3.4zM6.4-14.8q2.4-1.4 2.6-4.2l-1.8-.6-3.4 3.4z" fill="#8a5a3a" />
    <path d="M-4.4-4.4q-1.8-6.4 1-10.2h6.8q2.8 3.8 1 10.2z" fill="#8a5a3a" />
    <path d="M.8-4.4q1.8-5 .8-10.2h1.8q2.8 3.8 1 10.2z" fill="#6b4329" />
    <path d="M-2.4-4.6q-1-4.6 1.4-7 2.6 1.4 2.4 7z" fill="#c99b6c" />
    <circle cx="-3" cy="-20.6" r="1.6" fill="#6b4329" />
    <circle cx="3" cy="-20.6" r="1.6" fill="#6b4329" />
    <circle cy="-17.2" r="4.1" fill="#8a5a3a" />
    <path d="M.6-21.3a4.1 4.1 0 0 1 0 8.2q2.6-4.2 0-8.2z" fill="#6b4329" />
    <ellipse cy="-15.7" rx="2.1" ry="1.6" fill="#c99b6c" />
    <path d="M-.9-16.7h1.8L0-15.6z" fill={C.ink} />
    <Line d="M-1.7-18.2h.01M1.7-18.2h.01" w={0.95} />
    <path d="M-2.6-21 .4-27.2 2.6-21q-2.6.9-5.2 0z" fill={C.yellow} />
    <path d="M.4-27.2 2.6-21l-1.8.4z" fill={C.yellowDark} />
    <circle cx="0.4" cy="-27.4" r="0.9" fill={C.red} />
    <path d="M-3.4-13.4h6.8v1.3h-6.8z" fill={C.teal} />
  </>
);

/** Eight days of it. */
const Fair = () => (
  <>
    <Worn />
    <Tent x={17} y={-6} s={0.76} c={C.teal} d={C.tealDark} />
    <Tent x={-14} y={-4} c={C.red} d={C.redDark} />
    <Pennants x={-14} y={-31} w={31} drop={4.4} n={8} />
    {/* Pies, and what's under the pies. */}
    <At x={-18} y={8}>
      <Shade w={8} h={7} />
      <path d="M-8 .4v-5H8v5z" fill={C.wood} />
      <path d="M4 .4v-5h4v5z" fill={C.woodDark} />
      <path d="M-8.8-5.8H8.8v1.6H-8.8z" fill={C.woodLight} />
      <path d="M-7-5.8q.3-2.6 2.4-2.6t2.4 2.6zM-1.4-5.8q.3-2.4 2.2-2.4T3-5.8zM3.6-5.8q.3-2.6 2.2-2.6T8-5.8z" fill="#dc9a4c" />
      <Line d="M-5-7.4h1M.4-7.2h1M5.4-7.4h1" c={C.brown} w={0.5} />
    </At>
    <Folk x={-6} y={9} c={C.lilac} s={0.86} />
    <Folk x={18} y={9} c={C.green} s={0.86} hat="straw" />
    <Folk x={25} y={5.4} c={C.pink} s={0.82} />
  </>
);

/** Somebody else's wedding, and everybody's excuse. */
const Feast = () => (
  <>
    <Worn c="#cfd083" />
    <Pole x={-28} y={0} h={22} />
    <Pole x={28} y={0} h={22} />
    <Pennants x={-28} y={-21.4} w={16} drop={-3} n={4} />
    <Pennants x={12} y={-24.4} w={16} drop={3} n={4} />
    <Line d="M-12.6-2V-20A12.6 12 0 0 1 12.6-20V-2" c={C.greenDark} w={3.4} />
    <Line d="M-13.2-2.4V-20A12.8 12.2 0 0 1 8-29.8" c={C.greenLight} w={1.3} />
    <Line d="M-12.4-6.4h.01M-13-12h.01M-12.4-18h.01M-10.8-24.6h.01M-6.6-29.6h.01M-.6-32.2h.01M5.6-30.4h.01M10.6-25.8h.01M12.8-19h.01M12.4-13h.01M13-7h.01" c={C.pink} w={3.3} />
    <Line d="M-13-9.2h.01M-12.2-15.2h.01M-12-21.4h.01M-9-27.4h.01M-3.6-31.4h.01M2.4-31.8h.01M8.4-28.4h.01M12.2-22.4h.01M13-16h.01M12.6-10h.01" c={C.paper} w={2.1} />
    <Shade w={22} h={9} />
    <path d="M-22 2-19-4.6h38L22 2z" fill={C.paper} />
    <path d="M9 2l-.6-6.6H19L22 2z" fill={C.creamDark} fill-opacity="0.7" />
    <path d="M-22 2h44v5.4q-2.75 1.7-5.5 0t-5.5 0-5.5 0-5.5 0-5.5 0-5.5 0-5.5 0-5.5 0z" fill={C.cream} />
    <path d="M11 2h11v5.4q-2.75 1.7-5.5 0t-5.5 0z" fill={C.creamDark} />
    <Line d="M-22 2h44" c={C.pinkDark} w={0.9} />
    {/* Three floors, and two residents. */}
    <At x={0} y={0.4}>
      <path d="M-6.6 0v-4.6H6.6V0zM-4.6-4.6v-4h9.2v4zM-2.7-8.6V-12h5.4v3.4z" fill={C.paper} />
      <path d="M2.8 0v-4.6h3.8V0zM1.8-4.6v-4h2.8v4zM1-8.6V-12h1.7v3.4z" fill={C.creamDark} />
      <path d="M-6.6-4.8H6.6v1.5q-1.1 1.4-2.2 0t-2.2 0-2.2 0-2.2 0-2.2 0-2.2 0zM-4.6-8.8h9.2v1.3q-1.15 1.4-2.3 0t-2.3 0-2.3 0-2.3 0zM-2.7-12.2h5.4v1.2q-.9 1.2-1.8 0t-1.8 0-1.8 0z" fill={C.pink} />
      <Folk x={-1.2} y={-12} c={C.ink} s={0.34} />
      <Folk x={1.4} y={-12} c={C.paper} s={0.34} />
    </At>
    <path d="M-17.6-1.4q.3-2.4 3-2.4t3 2.4z" fill="#dc9a4c" />
    <ellipse cx="14.6" cy="-1.2" rx="3.6" ry="1.2" fill={C.stoneLight} />
    <Line d={flecks(14.6, -2, 2.4, 0.8, 5, 'h.01')} c={C.red} w={1.7} />
    <Line d="M-10-1.6v-2.2M10-1.4v-2.2" c={C.yellowDark} w={1.8} />
    <Folk x={-26} y={7} c={C.teal} s={0.9} />
    <Cask x={26} y={8} r={4} />
    <path d="M23.4 9.4v-2.2h2V9.4z" fill={C.woodLight} />
  </>
);

/** Yours. For a charter, or a great work, or the King's signature. Two days of it, and longer for the one under the table. */
const Party = () => (
  <>
    <Worn rx={30} ry={11} y={3} />
    <Pennants x={-34} y={-15} w={15} drop={-24} dip={5} n={6} />
    <Pennants x={19} y={-39} w={15} drop={24} dip={5} n={6} />
    <Pole x={-19} y={-6} h={33} />
    <Pole x={19} y={-6} h={33} />
    <Line d="M-34 1.4V-15.6M34 1.4V-15.6" c={C.woodDark} w={1} />
    {/* The banner. It was ordered before anybody knew, to be on the safe side. */}
    <Line d="M-18.4-37.4h36.8" c={C.woodDark} w={1} />
    <path d="M-17-37h34v15.6l-4.25-2.6-4.25 3.4-4.25-3L0-20l-4.25-3-4.25 3-4.25-3.4-4.25 2.6z" fill={C.red} />
    <path d="M9.5-37H17v15.6l-4.25-2.6-3.2 2.6z" fill={C.redDark} />
    <Line d="M-17-34.8h34" c={C.yellow} w={0.9} />
    <Line d="M-16.6-22.2l3.9-2.4 4.2 3.4 4.2-3L0-21.2l4.3-3 4.2 3 4.2-3.4 3.9 2.4" c={C.yellow} w={0.8} />
    <path d="M-5.6-25.8v-6.6l2.8 2.6L0-33.4l2.8 3.6 2.8-2.6v6.6z" fill={C.yellow} />
    <path d="M1.8-25.8l.6-4.4.4.4 2.8-2.6v6.6z" fill={C.yellowDark} />
    <path d="M-5.6-25h11.2v1.2H-5.6z" fill={C.yellowDark} />
    <Line d="M-12.4-29.6h.01M12.4-29.6h.01" c={C.yellow} w={2.4} />
    {/* Two barrels up and one down. */}
    <At x={-27.4} y={3}>
      <Shade w={7} h={13} />
      <Cask x={-4} y={0.4} r={3.9} />
      <Cask x={4} y={0.4} r={3.9} />
      <Cask x={0} y={-6.4} r={3.9} />
      <Line d="M0-8.8h2.4v2" c={C.ironDark} w={0.9} />
      <Line d="M2.4-6.4v6" c={C.orange} w={0.7} o={0.85} />
      <ellipse cx="2.6" cy="1" rx="3.6" ry="1" fill={C.orange} fill-opacity="0.5" />
    </At>
    <Shade w={19} h={10} />
    <path d="M-20 .6-17.6-5.8h35.2L20 .6z" fill={C.paper} />
    <path d="M8.6.6 8-5.8h9.6L20 .6z" fill={C.creamDark} fill-opacity="0.7" />
    <path d="M-5.6.6-5-5.8h10L5.6.6z" fill={C.red} />
    <path d="M-20 .6h40v5.2q-2.5 1.8-5 0t-5 0-5 0-5 0-5 0-5 0-5 0-5 0z" fill={C.cream} />
    <path d="M-5.6.6H5.6v5q-2.8 2-5.6.4-2.8 1.6-5.6-.4z" fill={C.red} />
    <path d="M10 .6h10v5.2q-2.5 1.8-5 0t-5 0z" fill={C.creamDark} />
    <Line d="M-20 .6h40" c={C.yellowDark} w={0.9} />
    {/* Asleep since the speeches. */}
    <g transform="translate(-5 8.4) rotate(-90)">
      <path d="M-3.6 .4h7l-2-13.4-3.4-1z" fill={C.ink} fill-opacity="0.2" />
      <Pawn c={C.blue} hat="cap" />
    </g>
    {/* It had a name until this morning. */}
    <At x={0} y={-1.6}>
      <ellipse cy="0.6" rx="8" ry="1.8" fill={C.stoneLight} />
      <path d="M-6.6.2q-1-5.4 4.6-5.8 6.4-.4 8 5.8z" fill="#b4623a" />
      <path d="M1.4-5q3.8 1 4.6 5.2H3.2Q3.4-3 1.4-5z" fill="#8c4626" />
      <path d="M-5-4.4q-1.4-2.6-3.2-2.2.2 1.6 1.4 2.6-2.4.4-2.2 2.6l2.4.8z" fill="#b4623a" />
      <circle cx="-9" cy="-1.4" r="1.3" fill={C.red} />
      <Line d="M-9-2.6l.6-1" c={C.leafDark} w={0.7} />
      <Line d="M-3.6-3.4q2-1.4 4.4-.8M-2.8-1.6q2.4-1.2 5-.4" c="#8c4626" w={0.5} />
      <Line d="M-6.8.6h2M4.6.8h2" c={C.leaf} w={1.2} />
    </At>
    <path d="M-16.4-1.8q.3-2.6 3-2.6t3 2.6z" fill="#dc9a4c" />
    <Line d="M-14.8-3.4h1M-12.6-3.4h1" c={C.brown} w={0.5} />
    <path d="M9.8-1.4v-3.4l5.4-1.2v4.6z" fill={C.yellow} />
    <path d="M12.6-1.4v-4l2.6-.6v4.6z" fill={C.yellowDark} />
    <Line d="M11-3h.01M13.8-3.6h.01M14.2-2h.01" c={C.orange} w={0.9} />
    <Line d="M-9.6-4v-2.8M9-4v-2.8" c={C.paper} w={1} />
    <Line d="M-9.6-7.4h.01M9-7.4h.01" c={C.orange} w={1.5} />
    {/* On a barrel, so that everybody can hear, including them. */}
    <Barrel x={27.6} y={6} s={1.05} />
    <At x={27.6} y={-1.6}>
      <Pawn c={C.lilac} hat="cap" />
      <Line d="M-2.4-6-8.6-3.8" c={C.brownDark} w={1} />
      <path d="M.8-7.4q1.2 1.3.1 2.6t-2.2.8q-1 1.2-2.4.6t-.8-2.2 1.6-1.3q.2-1.3 1.4-1.6t2.3 1.1z" fill={C.orange} />
      <Line d="M-.4-6.2l-2.2.8" c={C.brownDark} w={0.5} />
      <Line d="M-6.6-9.8 1.4-1.4" c={C.paper} w={0.6} />
    </At>
  </>
);

/** One of the King's, in his colours, with one of his halberds. */
const Soldier = ({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) => (
  <At x={x} y={y} flip={flip}>
    <Shade w={3.4} h={12} />
    <Pawn c={C.red} hat="helm" />
    <path d="M-1.6-6.2h3.2v3.6L0-1.2l-1.6-1.4z" fill={C.yellow} />
    <Line d="M5 .6V-18.6" c={C.woodDark} w={1.1} />
    <path d="M5-23.4l1.5 4.8h-3zM5.4-18.4h3.8q-.2 3.6-3.8 3.4zM4.6-17.6H2.4l1 2h1.2z" fill={C.ironLight} />
  </At>
);

/** The King is having a war, and this is the part of it you get. */
const Camp = () => (
  <>
    <Worn c="#cdb98a" />
    <Tent x={-11} y={-4} s={1.06} c={C.redDark} d={C.yellowDark} stripe={C.red} />
    <Line d="M13 1.6V-34" c={C.woodDark} w={1.3} />
    <Line d="M8-31.6h16" c={C.woodDark} w={1} />
    <path d="M9-31h14v17l-3.5-3-3.5 3-3.5-3L9-14z" fill={C.red} />
    <path d="M18.4-31H23v17l-3.5-3-1.1 1z" fill={C.redDark} />
    <Line d="M9.8-29.8h12.4" c={C.yellow} w={0.9} />
    <path d="M12-20.4v-5l2 2 2-3 2 3 2-2v5z" fill={C.yellow} />
    <Line d="M12-19.4h8" c={C.yellow} w={0.9} />
    <circle cx="13" cy="-34.6" r="1.5" fill={C.yellow} />
    {/* The drum, to keep people in step, and the chest, for afterwards. */}
    <At x={4} y={7.4}>
      <Shade w={5} h={7} />
      <path d="M-5 0v-6h10v6q-5 2-10 0z" fill={C.red} />
      <path d="M2 .9V-6h3V0q-1.4.7-3 .9z" fill={C.redDark} />
      <Line d="M-5-5l2 4.6 2-4 2 4.4 2-4.4 2 4" c={C.cream} w={0.6} />
      <ellipse cy="-6" rx="5" ry="1.7" fill={C.yellow} />
      <ellipse cy="-6.2" rx="4.2" ry="1.3" fill={C.cream} />
      <Line d="M-2.6-7.4 2.4-5.6M2.8-7.6-1.6-5.6" c={C.woodDark} w={0.8} />
    </At>
    <At x={-9} y={8.6}>
      <path d="M-5 .4v-4.6H5V.4z" fill={C.wood} />
      <path d="M1.8.4v-4.6H5V.4z" fill={C.woodDark} />
      <path d="M-5-7.6h10l-.6-2.4h-8.8z" fill={C.woodDark} />
      <path d="M-4.6-4.2q4.6-3.6 9.2 0z" fill={C.yellow} />
      <Line d="M-3-4.8h.01M-.6-5.4h.01M2-5h.01" c={C.yellowDark} w={1.3} />
      <Line d="M-3.4.4v-4.6M3.4.4v-4.6M-5-1.8H5" c={C.ironDark} w={0.6} />
    </At>
    <Soldier x={-24} y={6.6} />
    <Soldier x={24} y={6.6} flip />
  </>
);

/** Three men in a wood, not cutting any of it. */
const Hideout = () => (
  <>
    <Worn rx={26} ry={9} c="#8f9a63" />
    <At x={-9} y={-4}>
      <Shade w={12} h={15} />
      <path d="M-13 .6-1.6-17 11 .6z" fill="#2b2420" />
      <path d="M-15 1.2-2.6-18.4.6-17.6-5.4 1.2z" fill="#8a7650" />
      <path d="M.6-17.6 12.6 1H7.4L-1-13.4z" fill="#6a593b" />
      <Line d="M-4-21 .8-15M1.4-21-3.4-15" c={C.woodDark} w={1.3} />
      <path d="M-10.8-3.6l3.6-1 .8 3.4-3.8 1z" fill={C.red} />
      <Line d="M-11-3.8l3.8-1 .9 3.6-3.9 1z" c={C.cream} w={0.45} dash="0.9 0.7" />
      <path d="M-6-11.4l2.8-.6.4 2.6-2.8.6z" fill={C.teal} />
      <Line d="M-6.2-11.6l3-.6.5 2.8-3 .6z" c={C.cream} w={0.45} dash="0.9 0.7" />
      <path d="M-2.4.4q-1.4-3.6 1.4-4.6 3.4.8 2.6 4.6z" fill={C.brown} />
    </At>
    {/* Whatever was in the last caravan. */}
    <Crate x={17} y={-2} w={8} h={6} />
    <Sack x={15.4} y={0.4} s={0.86} />
    <Sack x={27} y={1} s={0.8} c="#eee0c0" />
    <Coins x={22} y={2.6} n={3} />
    <At x={6} y={5.4}>
      <Line d="M-6 1.4-1.4-10M6 1.4 1.4-10M0-10.6v3" c={C.woodDark} w={0.9} />
      <Fire x={0} y={0} s={0.86} />
      <path d="M-3.4-8h6.8q-.2 3.6-3.4 3.6T-3.4-8z" fill={C.ironDark} />
    </At>
    <Folk x={-10} y={8} c={C.brown} hat="hood" />
    <Folk x={18.4} y={9.2} c={C.iron} hat="hood" />
    <At x={-20} y={5}>
      <Pawn c={C.woodDark} hat="hood" />
      <Line d="M4.6-1.6 9-12.4" c={C.ironLight} w={1.2} />
      <Line d="M4-3.8l3 1.2" c={C.woodDark} w={1.2} />
    </At>
  </>
);

/** A new grave, some flowers, and a crow who didn't know them. */
const Grave = () => (
  <>
    <ellipse cy="2" rx="27" ry="9.4" fill={C.greenLight} fill-opacity="0.45" />
    <Fence x={-26} y={-6} n={5} dx={3.4} c={C.stoneDeep} />
    <Fence x={9} y={-6} n={5} dx={3.4} c={C.stoneDeep} />
    <At x={0} y={-3}>
      <Shade w={5} h={20} />
      <path d="M-6 .6v-2.8H6V.6z" fill={C.stone} />
      <path d="M-2-2.2v-11.4h-4.6v-3.8H-2v-4.4h4v4.4h4.6v3.8H2v11.4z" fill={C.stoneLight} />
      <path d="M.6-2.2v-19.6H2v4.4h4.6v3.8H2v11.4z" fill={C.stoneDark} />
      <circle cy="-15.5" r="2" fill="none" stroke={C.stoneDark} stroke-width="0.7" />
      <g style={SNOW}>
        <Line d="M-6.2-17.8h4M2.4-17.8h4M-1.6-22.2h3.2" c={C.paper} w={1.2} />
      </g>
      <path d="M-.6-22q-1-3 1.6-4.2l2.6-.4 1.6 1-1.4.6q.6 2.4-1.6 3.4l-3.6 1.4z" fill={C.ink} />
      <Line d="M2.8-25.6h.01" c={C.paper} w={0.6} />
    </At>
    <path d="M-12 7.4q1-7.4 12-7.4t12 7.4q-12 3.4-24 0z" fill="#8a5d3b" />
    <path d="M3 0q8.4 1 9 7.4-4 1.2-8 1.5Q6 4 3 0z" fill={C.brown} />
    <Line d={flecks(-1, 5, 9, 2.4, 14, 'h.01')} c="#6d4a2b" w={1.1} />
    <g style={LEAF}>
      <Line d="M-3.4 4.6l-1-3.4M-1.6 4.6v-3.6M.4 4.6l1-3.4M2 4.8l2-2.8" c={C.green} w={0.8} />
    </g>
    <Line d="M-4.6 1h.01M1.6.8h.01" c={C.pink} w={2.5} />
    <Line d="M-1.6.4h.01M4.4 1.8h.01" c={C.paper} w={2.5} />
    <Folk x={-21} y={7} c={C.ironDark} hat="hood" />
    <Folk x={-14} y={9} c="#3a3644" s={0.86} />
    <Folk x={19} y={7.6} c="#3a3644" hat="hood" />
    <Lantern x={26} y={2.6} />
  </>
);

/** Hair, teeth, legs. Please say which. */
const Barber = () => (
  <>
    <Worn />
    <At x={-3} y={-5}>
      <Shade w={16} h={20} />
      <Line d="M-15 1V-19M15 1V-19" c={C.woodDark} w={1.3} />
      <path d="M-15 .4V-15h30V.4z" fill={C.cream} />
      <path d="M8 .4V-15h7V.4z" fill={C.creamDark} />
      <path d="M-18-15.6-14.6-23h29.2L18-15.6z" fill={C.paper} />
      <path d="M-18-15.6-14.6-23h4.2l-2.4 7.4zM-7.8-15.6-6.2-23h4.2l-.8 7.4zM2.2-15.6 2.2-23h4.2l.9 7.4zM12.4-15.6 10.4-23h4.2l3.4 7.4z" fill={C.red} />
      <path d="M-18-15.8h5.2q0 2.6-2.6 2.6t-2.6-2.6zM-7.8-15.8h5q0 2.6-2.5 2.6t-2.5-2.6zM2.2-15.8h5.1q0 2.6-2.55 2.6T2.2-15.8zM12.4-15.8H18q0 2.6-2.8 2.6t-2.8-2.6z" fill={C.red} />
      <path d="M-12.8-15.8h5q0 2.6-2.5 2.6t-2.5-2.6zM-2.8-15.8h5q0 2.6-2.5 2.6t-2.5-2.6zM7.3-15.8h5.1q0 2.6-2.55 2.6T7.3-15.8z" fill={C.paper} />
      {/* Other people's. */}
      <path d="M-12-10.4h11v1h-11z" fill={C.wood} />
      <path d="M-11-10.4v-2.4h2v2.4zM-7.8-10.4v-2.8h2v2.8zM-4.4-10.4v-2.2h2v2.2z" fill={C.tealLight} />
      <Line d="M4-13.4q3 3 7 0" c={C.brown} w={0.5} />
      <path d="M4.4-12.8h1.5l-.2 2h-1.1zM6.6-11.8h1.5l-.2 2H6.8zM8.8-12h1.5l-.2 2H9z" fill={C.paper} />
    </At>
    <At x={-4} y={5.4}>
      <path d="M-5.4.4v-5h9v5h-1.6v-3.4h-6v3.4z" fill={C.woodDark} />
      <path d="M-6.4-4h2v-9h-2z" fill={C.wood} />
      <Folk x={-1} y={-3.4} c={C.teal} />
      <path d="M-4.8-1.6-2.4-9.4H.6L3.4-1.6z" fill={C.paper} />
      <path d="M-.6-9.4h1.2L3.4-1.6H.8z" fill={C.creamDark} />
      <Line d="M-2-13h.01M.2-13h.01" w={0.8} />
      <circle cx="-0.9" cy="-11.4" r="0.7" fill={C.ink} />
    </At>
    <At x={7} y={7}>
      <Pawn c={C.woodLight} />
      <path d="M-2-6.6h4L3-.4h-6z" fill={C.red} />
      <path d="M-2-10q2 1.6 4 0-.2 1.8-2 1.8T-2-10z" fill={C.brownDark} />
      <Line d="M-2.4-5.4-6.6-8.6" c={C.woodLight} w={1.4} />
      <path d="M-6.4-8.4l-3.6-3.4 1.2-1 3.4 3.6z" fill={C.ironLight} />
    </At>
    {/* The pole, so that nobody can say they weren't told. */}
    <Shade w={2} h={26} />
    <path d="M18.4 5V-25h4V5z" fill={C.paper} />
    <path d="M18.4 1l4-4v3.6l-4 4zM18.4-6.4l4-4v3.6l-4 4zM18.4-13.8l4-4v3.6l-4 4zM18.4-21.2l4-3.8v3.4l-4 4z" fill={C.red} />
    <path d="M21-25h1.4V5H21z" fill={C.ink} fill-opacity="0.24" />
    <path d="M17.4-25h6v-1.6h-6zM17.4 5.6h6V4h-6z" fill={C.yellowDark} />
    <circle cx="20.4" cy="-28.6" r="2.2" fill={C.yellow} />
    <At x={-22} y={6.6}>
      <path d="M-6 .4v-2.8H6V.4H4.4v-1.6h-8.8V.4z" fill={C.woodDark} />
      <Folk x={-2} y={-2} c={C.leaf} s={0.92} />
      <path d="M-4.8-11.8q-.6-3.8 2.8-3.8t2.8 3.8l-.9.2q-1.9-2.6-3.8 0z" fill={C.paper} />
      <Line d="M-3.8-13.8-2-16.4M-1.2-16.6l1 2.4" c={C.paper} w={0.9} />
    </At>
    <path d="M10.6 9.4l-.7-4h6l-.7 4z" fill={C.wood} />
    <ellipse cx="12.9" cy="5.4" rx="3" ry="1" fill={C.pinkDark} />
  </>
);

const Skep = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <At x={x} y={y} s={s}>
    <Shade w={4.6} h={9} />
    <path d="M-5.2 0q-1.2-10.4 5.2-11.4Q6.4-10.4 5.2 0z" fill="#efc060" />
    <path d="M1.2 0q2.6-6-.8-11.3Q6.4-10.2 5.2 0z" fill={C.yellowDark} />
    <Line d="M-5.4-2.2q5.4 1.7 10.8 0M-5.3-4.4q5.3 1.6 10.6 0M-4.8-6.6q4.8 1.5 9.6 0M-3.7-8.8q3.7 1.2 7.4 0" c={C.wood} w={0.55} />
    <path d="M-1.6 0v-1.6a1.6 1.6 0 0 1 3.2 0V0z" fill={C.brownDark} />
    <circle cy="-11.7" r="1" fill={C.wood} />
    <g style={SNOW}>
      <path d="M-3.8-8.6q1-3 3.8-3.6 2.8.6 3.8 3.6-1.2 1.2-2.4.1-1.4 1.3-2.6 0-1.4 1.1-2.6-.1z" fill={C.paper} />
    </g>
  </At>
);

/** Three hives, and the good chair, which is now a fourth. */
const Bees = () => (
  <>
    <ellipse cy="2" rx="29" ry="10" fill={C.leafLight} fill-opacity="0.75" />
    <g style={LEAF}>
      <Line d={flecks(0, 3, 27, 8, 40, 'v-1.7')} c={C.leafDark} w={0.5} />
      <Line d={flecks(1, 2.4, 26, 7.6, 21, 'h.01')} c={C.pink} w={1.7} />
      <Line d={flecks(-3, 3.6, 26, 7.2, 17, 'h.01', undefined, 1.2)} c={C.paper} w={1.7} />
    </g>
    <Line d="M-24-1.4v3.4M-8-1.4v3.4M6-1.4v3.4" c={C.woodDark} w={1.4} />
    <path d="M-27-3H9v1.8h-36z" fill={C.woodLight} />
    <path d="M-27-1.2H9v.9h-36z" fill={C.woodDark} />
    <Skep x={-20.4} y={-3} s={0.96} />
    <Skep x={-9} y={-3} />
    <Skep x={2.4} y={-3} s={0.96} />
    <At x={18} y={5}>
      <Shade w={5} h={16} />
      <path d="M-5.6-7.6V-19q4.8-2.4 9.6 0v11.4z" fill={C.lilac} />
      <path d="M.8-19.9q1.8.2 3.2.9v11.4H.8z" fill={C.lilacDark} />
      <Line d="M-5.6.4V-19M4 .4V-19M-5.8-7h10.2M7 1.8v-7M-2.6 1.8v-7" c={C.yellowDark} w={1.3} />
      <path d="M-5.8-7.6H4.2l3 3h-10z" fill={C.lilac} />
      <path d={`${scallop(-1, -9, 5, 3.6, 9)}${scallop(-1.6, -13.4, 3.8, 3.8, 8)}${scallop(1, -5.6, 4.4, 2.2, 8)}`} fill="#8a5a1f" />
      <path d={`${scallop(-2.2, -10, 3, 2.4, 7)}${scallop(-2.4, -14, 2.2, 2.2, 7)}`} fill={C.yellowDark} />
      <Line d={flecks(-0.8, -10, 4.4, 5.6, 26, 'l.7.3')} c={C.yellow} w={0.8} />
      <Line d={flecks(-0.4, -9.6, 4.2, 5.4, 15, 'l.5.4', undefined, 0.7)} c={C.ink} w={0.7} />
    </At>
    <At x={-6} y={9}>
      <Pawn c={C.cream} d={C.creamDeep} hat="straw" />
      <path d="M-3.4-10.4h6.8l-.7 4h-5.4z" fill={C.ink} fill-opacity="0.35" />
      <Line d="M2.6-5 6-5.6" c={C.cream} w={1.3} />
      <path d="M5.4-4.4v-3h2.4l1.6-1.4v5.4L7.8-4.4z" fill={C.ironLight} />
    </At>
  </>
);

const Butt = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <At x={x} y={y} s={s}>
    <Shade w={6} h={15} />
    <Line d="M-4.6.6-1.4-17M4.6.6 1.4-17M1.4 0V-9" c={C.woodDark} w={1.2} />
    <circle cy="-9.6" r="7.8" fill={C.yellowDark} />
    <circle cx="-0.4" cy="-9.8" r="7.1" fill="#efcf83" />
    <circle cx="-0.4" cy="-9.8" r="5.9" fill={C.paper} />
    <circle cx="-0.4" cy="-9.8" r="4.5" fill={C.blue} />
    <circle cx="-0.4" cy="-9.8" r="3.1" fill={C.red} />
    <circle cx="-0.4" cy="-9.8" r="1.4" fill={C.yellow} />
    <path d="M.6-16.8a7.1 7.1 0 0 1 0 14q4-7 0-14z" fill={C.ink} fill-opacity="0.16" />
  </At>
);

const Archer = ({ x, y, c, flip = false }: { x: number; y: number; c: string; flip?: boolean }) => (
  <At x={x} y={y} flip={flip}>
    <Shade w={3.4} h={12} />
    <Pawn c={c} hat="hood" />
    <Line d="M2.2-6 6.6-7.2" c={c} w={1.4} />
    <path d="M5-14.4q5.4 2.6 4.6 7.4T3.6-.6q3.6-3 3.9-6.8T5-14.4z" fill={C.woodDark} />
    <Line d="M5-14.4-1-7 3.6-.6" c={C.cream} w={0.4} />
    <Line d="M-1-7 11.4-7.6M10-8.6l1.8 1-1.6 1.1" c={C.woodLight} w={0.7} />
  </At>
);

/** Every Sunday, by order. Stand behind somebody. */
const Drill = () => (
  <>
    <ellipse cy="2" rx="28" ry="9.6" fill={C.leafLight} fill-opacity="0.8" />
    <Line d={flecks(0, 2, 25, 8, 24, 'l-.5-1.6m.9 1.6l.3-1.8')} c={C.leafDark} w={0.5} />
    <Butt x={-18} y={-3} />
    <Butt x={0} y={-6} s={0.88} />
    <Line d="M-17-12.4-10.4-15.6M-10.6-16.8l.4 1.2-1.1.6M-19.4-9.6-13-12M1-13.6 7-16.6" c={C.woodDark} w={0.8} />
    <Line d="M-11-15.2l1.8-1.6M-13.4-11.8l1.8-1.4M6.6-16.4l1.8-1.6" c={C.red} w={1} />
    {/* The hat belonged to somebody. */}
    <At x={18} y={-5}>
      <Line d="M0 1V-14" c={C.woodDark} w={1.1} />
      <path d="M-2.8-14.6q-.2-5 2.8-5.2 3 .2 2.8 5.2z" fill={C.green} />
      <path d="M-5.6-14.4q5.6-2.2 11.2 0-5.6 1.9-11.2 0z" fill={C.greenDark} />
      <Line d="M-6.4-15.2 6.6-19.4M5.2-20.2l1.8.6-1 1.6" c={C.woodDark} w={0.8} />
      <Line d="M-7.4-14.6l-1.4-.8M-6.8-14l-.8 1.2" c={C.red} w={0.9} />
    </At>
    <Line d="M8 1.4 10.8-4.6M10-5.6l1.6-.4M10.4-4l1.6.2" c={C.woodDark} w={0.8} />
    <Archer x={14} y={8.4} c={C.teal} flip />
    <Archer x={-3} y={10} c={C.lilac} flip />
    <Barrel x={25} y={7} s={0.9} />
    <Line d="M23.6 1V-4.4M25-.2v-6M26.4.8v-5" c={C.woodDark} w={0.7} />
    <Line d="M23.6-4.6v1.4M25-6.4V-5M26.4-4.4V-3" c={C.red} w={1.3} />
  </>
);

/** Somebody on a barrel asking why, and some people who'd only come for water. */
const Why = () => (
  <>
    <Worn />
    <At x={15} y={-3}>
      <Shade w={7} h={17} />
      <Line d="M-6 .8-2.6-18M6 .8 2.6-18M0-2v-16" c={C.woodDark} w={1.1} />
      <path d="M-8.4-4v-13H8.4v13z" fill={C.woodDark} />
      <path d="M-7.4-5v-11H7.4v11z" fill="#3b4a45" />
      <path d="M-5.6-6.4-2.4-13.6.8-6.4z" fill="none" stroke={C.paper} stroke-width="0.7" stroke-linejoin="round" />
      <circle cx="3.8" cy="-11.6" r="2.2" fill="none" stroke={C.paper} stroke-width="0.7" />
      <Line d="M1.8-7.2h4M2.6-8.6h2.6" c={C.yellowLight} w={0.6} />
    </At>
    <Barrel x={-7} y={2.4} s={1.5} />
    <At x={-7} y={-8.8}>
      <Pawn c={C.paper} d={C.creamDeep} />
      <path d="M-2.5-9q2.5 1.4 5 0-.3 4.6-2.5 6.4Q-2.2-4.4-2.5-9z" fill={C.stoneLight} />
      <Line d="M2-6 5.4-12.4" c={C.paper} w={1.5} />
      <Line d="M5.4-12.4l.4-1.8" c={C.creamDark} w={1} />
      <path d="M-6.8-3.6l1.2-3.6 3 1-1.2 3.6z" fill={C.yellowLight} />
    </At>
    <Bubble x={-16} y={-14} w={9} h={8.4} flip>
      <text x="0" y="2.8" font-size="8" font-weight="800" text-anchor="middle" fill={C.red}>?</text>
    </Bubble>
    <Folk x={-24} y={6} c={C.teal} hat="cap" />
    <Folk x={-14.6} y={9.6} c={C.orange} s={0.9} />
    <Folk x={3} y={9.8} c={C.pink} s={0.94} />
    <Folk x={12} y={8.4} c={C.blue} hat="straw" />
    <At x={22.4} y={7}>
      <path d="M-2.6 0l-.6-4h6.4L2.6 0z" fill={C.wood} />
      <path d="M-3.2-4q3.2-6 6.4 0" fill="none" stroke={C.ironDark} stroke-width="0.7" />
      <ellipse cy="-4" rx="3.2" ry="1" fill={C.river} />
    </At>
  </>
);

const Pilgrim = ({ x, y, flip = false, c = C.brown }: { x: number; y: number; flip?: boolean; c?: string }) => (
  <At x={x} y={y} flip={flip}>
    <Shade w={3.4} h={12} />
    <Pawn c={c} />
    <path d="M-5-10.8q5-1.7 10 0-5 1.6-10 0z" fill={C.woodDark} />
    <path d="M-2.4-11.4q.2-3 2.4-3t2.4 3z" fill={C.wood} />
    <path d="M-1.4-11.8q1.4-2.6 2.8 0L0-10.6z" fill={C.paper} />
    <Line d="M5 .6V-15.4" c={C.woodDark} w={1} />
    <circle cx="5" cy="-15.8" r="1.1" fill={C.woodLight} />
    <path d="M5.4-12.6q2 0 1.7 1.9.9 2-1.7 2z" fill={C.orange} />
  </At>
);

/** The toe of a saint, under glass. Nobody has asked which saint. */
const Shrine = () => (
  <>
    <ellipse cy="2" rx="28" ry="9.8" fill={C.stoneLight} />
    <ellipse cy="2" rx="28" ry="9.8" fill="url(#t-stones)" />
    <At x={0} y={-3}>
      <Shade w={12} h={28} />
      <path d="M-14 2.8v-2.6h28v2.6zM-12 .2v-2.6h24V.2z" fill={C.stoneLight} />
      <path d="M8 2.8v-2.6h6v2.6zM7 .2v-2.6h5V.2z" fill={C.stoneDark} />
      <path d="M-8.4-2.4v-15H8.4v15z" fill={C.lilacDark} />
      <Line d="M-5.6-14.8h.01M-2-16h.01M2.4-14.4h.01M6-15.6h.01M-6-10.6h.01M5.8-10.8h.01" c={C.yellow} w={0.9} />
      <path d="M-10.4-2.4v-15.4h3.2v15.4zM7.2-2.4v-15.4h3.2v15.4z" fill={C.paper} />
      <path d="M-8.4-2.4v-15.4h1.2v15.4zM9.2-2.4v-15.4h1.2v15.4z" fill={C.stone} />
      <path d="M-13-17.4 0-28l13 10.6z" fill={C.blue} />
      <path d="M0-28l13 10.6H4z" fill={C.blueDark} />
      <path d="M-13-17.4 0-28l13 10.6z" fill="url(#t-tiles)" />
      <path d="M-13.6-16.6h27.2v-1.8h-27.2z" fill={C.yellow} />
      <Line d="M0-28v-5M-1.9-31h3.8" c={C.yellow} w={1.1} />
      <g style={SNOW}>
        <path d="M-6-23.6-.6-28.6h1.2L6-23.6q-1.4 1.6-2.6.1-1.6 1.7-3.2 0-1.6 1.7-3.2 0-1.4 1.4-3-.1z" fill={C.paper} />
      </g>
      <path d="M-5-2.4v-3H5v3z" fill={C.red} />
      <path d="M1.6-2.4v-3H5v3z" fill={C.redDark} />
      <Line d="M-5-5.4H5" c={C.yellow} w={0.9} />
      <path d="M-1.8-5.8v-4.4q0-2.6 1.8-2.6t1.8 2.6v4.4z" fill={C.yellow} />
      <path d="M.4-12.8q1.4.2 1.4 2.6v4.4H.4z" fill={C.yellowDark} />
      <path d="M-1-10.4q1-1.4 2 0v1.4h-2z" fill={C.yellowLight} />
      <path d="M-3.4-5.8v-5a3.4 3.4 0 0 1 6.8 0v5z" fill={C.paper} fill-opacity="0.3" />
      <Line d="M-3.4-5.8v-5a3.4 3.4 0 0 1 6.8 0v5" c={C.paper} w={0.6} />
    </At>
    {[-13.6, -10.6, 10.6, 13.6].map((x, i) => (
      <g key={x}>
        <path d={`M${x - 0.8} 2.6v${i % 2 ? -4 : -5.4}h1.6v${i % 2 ? 4 : 5.4}z`} fill={C.cream} />
        <circle cx={x} cy={i % 2 ? -2.6 : -4} r="1" fill={C.orange} />
      </g>
    ))}
    <Pilgrim x={-22} y={7} />
    <Pilgrim x={-8} y={10.4} c={C.woodDark} />
    <Pilgrim x={21} y={7.4} flip c="#7d6a4a" />
    <At x={5} y={9.6}>
      <path d="M-3.6.4v-4h7.2v4z" fill={C.wood} />
      <path d="M1.4.4v-4h2.2v4z" fill={C.woodDark} />
      <Line d="M-1.4-3.6h2.8" w={0.8} />
      <Coins x={-0.4} y={-3.8} n={1} />
    </At>
  </>
);

/** They're at work. You can see them being at it. */
const Slow = () => (
  <>
    <Worn />
    <Fence x={-28} y={-5} n={8} dx={3.6} h={7} />
    <Line d="M-22-4-19.4-17M-15-4l1.4-13" c={C.woodLight} w={1.1} />
    <path d="M-20.8-16.6l3 .6-.6 3.6-1.6 1-1.4-1.4z" fill={C.ironLight} />
    <path d="M-17.4-18.6q4-2.4 8 1.4-4-1.4-7.6.4z" fill={C.iron} />
    <Line d="M-8-4l-.6-12.6" c={C.woodLight} w={1.1} />
    <path d="M-10.8-20h4.4l1 4.4h-6z" fill={C.yellow} />
    <Line d="M-10-16.6l-.4 1M-8.6-17v1.4M-7-16.6l.4 1" c={C.wood} w={0.5} />
    {/* The barrow's as good as a bed, if you've been up since ten. */}
    <At x={13} y={-1}>
      <Shade w={11} h={9} />
      <path d="M-12-6.6H8.6L5-1h-14z" fill={C.wood} />
      <path d="M1.6-6.6h7L5-1H.6z" fill={C.woodDark} />
      <Line d="M-12-6.4-18-4.4M-7-1-8 2.4" c={C.woodDark} w={1.2} />
      <circle cx="7.4" cy="0" r="2.9" fill={C.woodDark} />
      <circle cx="7.4" cy="0" r="1.7" fill={C.woodLight} />
      <g transform="translate(-9 -7) rotate(84)">
        <Pawn c={C.blue} />
      </g>
      <path d="M-.6-11.6q3.6-2.8 6 .4l-1.4 3.2q-3-.6-4.6-3.6z" fill={C.yellow} />
      <Line d="M-1.6-11.8 5-7.4" c={C.yellowDark} w={1} />
    </At>
    <Barrel x={-8} y={7.6} s={1.2} />
    <path d="M-11-1.4h2.2v-1h-2.2zM-8.4-.8h2.2v-1h-2.2z" fill={C.paper} />
    <Line d="M-9.9-2h.01M-7.3-1.4h.01" w={0.6} />
    <Crate x={-23} y={9} w={6} h={4} />
    <Folk x={-19.8} y={5.4} c={C.red} hat="cap" />
    <Crate x={0.6} y={9} w={6} h={4} />
    <Folk x={3.8} y={5.4} c={C.green} />
    <Folk x={22} y={8.6} c={C.yellow} />
  </>
);

/** A pole, some ribbon, and whoever had the day off. */
const Maypole = () => (
  <>
    <Worn c="#cfd083" />
    <Shade w={2} h={34} />
    <path d="M-1 1.4V-36h2V1.4z" fill={C.paper} />
    <path d="M-1-2l2-2v3l-2 2zM-1-9l2-2v3l-2 2zM-1-16l2-2v3l-2 2zM-1-23l2-2v3l-2 2zM-1-30l2-2v3l-2 2z" fill={C.red} />
    <Line d="M0-34Q-14-26-24 1" c={C.red} w={1} />
    <Line d="M0-34Q-8-22-11 6" c={C.yellow} w={1} />
    <Line d="M0-34Q4-20 4 8" c={C.teal} w={1} />
    <Line d="M0-34Q12-24 18 4" c={C.lilac} w={1} />
    <Line d="M0-34Q16-28 26-1" c={C.pinkDark} w={1} />
    <ellipse cy="-34" rx="6" ry="2.4" fill="none" stroke={C.greenDark} stroke-width="2" />
    <Line d={flecks(0, -34, 6.4, 2.8, 12, 'h.01', (x, y) => Math.hypot(x, y) > 0.6)} c={C.pink} w={1.9} />
    <Line d="M-5.4-34.6h.01M4.8-32.4h.01M-1-31.6h.01" c={C.paper} w={1.8} />
    <circle cy="-37.6" r="1.7" fill={C.yellow} />
    <Cask x={27} y={6} r={3.4} />
    <path d="M24.8 8.6v-2.2h1.8v2.2z" fill={C.woodLight} />
    <Crate x={-31} y={5} w={6} h={4.4} />
    <path d="M-30.4.6q.2-2.6 2.4-2.6t2.4 2.6z" fill="#dc9a4c" />
  </>
);

/** Fourteen verses, of which you're in eleven. */
const Minstrel = () => (
  <>
    <Worn />
    <At x={0} y={-3}>
      <Shade w={18} h={24} />
      <path d="M-18 2.4v-5h36v5z" fill={C.wood} />
      <path d="M10 2.4v-5h8v5z" fill={C.woodDark} />
      <path d="M-18 2.4v-5h36v5z" fill="url(#t-boards)" />
      <path d="M-19-2.6h38v1.6h-38z" fill={C.woodLight} />
      <Line d="M-16-2.6V-26M16-2.6V-26M-17-25h34" c={C.woodDark} w={1.4} />
      <path d="M-15.4-2.8V-24.4h30.8v21.6z" fill={C.lilacDark} />
      <Line d="M-9-19h.01M-3-21.4h.01M5-20.6h.01M10-17.6h.01M-11-12h.01M11-10h.01" c={C.yellow} w={1.3} />
      <path d="M7.4-22a4 4 0 1 0 3.6 5.4 3.2 3.2 0 1 1-3.6-5.4z" fill={C.yellow} fill-opacity="0" />
      <path d="M-15.4-24.4h7q0 12-7 16zM15.4-24.4h-7q0 12 7 16z" fill={C.red} />
      <path d="M15.4-24.4h-3q0 9 3 14z" fill={C.redDark} />
      <path d="M-17-27.4h34v3.6q-2.1 2-4.25 0t-4.25 0-4.25 0-4.25 0-4.25 0-4.25 0-4.25 0-4.25 0z" fill={C.red} />
      <Line d="M-17-24.2h34" c={C.yellow} w={0.7} />
      <g style={SNOW}>
        <Line d="M-16.4-28h32.8" c={C.paper} w={1.5} />
      </g>
      <At x={0} y={-3}>
        <Pawn c={C.green} />
        <path d="M-3-11.2q.4-2.6 3.2-2.4l3.4.8-1 1.8z" fill={C.red} />
        <Line d="M2.6-12.6q2.6-2.8 1.4-5" c={C.paper} w={1} />
        <path d="M-4.6-2.8q-2-2.4.2-4t4 1L4-8.6l.8 1.2L.6-4.4q.2 3-2 3T-4.6-2.8z" fill={C.woodLight} />
        <circle cx="-1.8" cy="-4.4" r="1" fill={C.brownDark} />
        <Line d="M-3-3.6 4.4-8M3.8-9.4l1.6 2.2" c={C.brownDark} w={0.5} />
      </At>
    </At>
    <Folk x={-21} y={7.4} c={C.pink} />
    <Folk x={-11} y={10} c={C.blue} s={0.92} hat="hood" />
    <Folk x={9} y={10} c={C.orange} s={0.92} />
    <Folk x={18} y={8} c={C.teal} hat="straw" />
    <At x={-1} y={9.6}>
      <path d="M-4-2.6q0 3 4 3t4-3z" fill={C.woodDark} />
      <ellipse cy="-2.6" rx="4" ry="1.4" fill={C.ink} />
      <Coins x={-0.6} y={-2.2} n={2} />
    </At>
    {/* Everybody's a critic. */}
    <At x={27} y={7}>
      <Shade w={3.6} h={8} />
      <path d="M-4 .4q-1.4-5.8 2.6-7.4l3.4.6Q4-3 3 .4z" fill={C.brown} />
      <path d="M-.4-7l2.4.6Q4-3 3 .4H.4Q2-3.6-.4-7z" fill={C.brownDark} />
      <path d="M-1.4-6.6-.2-10.8 1.4-15l1.8.8L2.6-11l1.6 1-2.2 4z" fill={C.brown} />
      <path d="M-.2-10.8q-2.6.2-3 3.4l1 .8 2.6-2z" fill={C.brownDark} />
      <Line d="M1.4-15l.4-.6M-3.8-.4q-2.8 0-3-3" c={C.ink} w={1.1} />
      <Line d="M.6-11.6h.01" c={C.ink} w={0.9} />
      <Line d="M-2.4.4h1.6M.8.4h1.6" c={C.cream} w={1} />
    </At>
  </>
);

/** Gold is only a matter of time, and eyebrows. */
const Alchemist = () => (
  <>
    <Worn c="#c3c58b" />
    <At x={-10} y={-3}>
      <Shade w={11} h={20} />
      <path d="M-11 .4v-10q11-5 22 0v10z" fill={C.red} />
      <path d="M5 .4v-12l6 2.2V.4z" fill={C.redDeep} />
      <path d="M-11 .4v-10q11-5 22 0v10z" fill="url(#t-bricks)" />
      <path d="M-5.4.4v-4.6q3.4-4 6.8 0V.4z" fill={C.ink} />
      <path d="M-4 .4q-.6-3.6 1.8-5.2 0 1.6 1 2.2 1.8 1 .8 3z" fill="#7ddb7a" />
      <path d="M2.4-11v-13h5v13z" fill={C.brown} />
      <path d="M5.4-11v-13h2v13z" fill={C.brownDark} />
      <path d="M1.6-24h6.6v-1.8H1.6z" fill={C.brownDark} />
      <path d="M-7.6-11.8q-1.8-6.4 3-7.6v-3h2.4v3q4.4 1.4 2.6 7.6z" fill="#8fe08b" fill-opacity="0.9" />
      <path d="M-7.4-13.4q3.8-1.6 7.6 0l-.2 1.6h-7z" fill="#3f9a57" />
      <Line d="M-7.6-11.8q-1.8-6.4 3-7.6v-3h2.4v3q4.4 1.4 2.6 7.6z" c={C.paper} w={0.5} />
      <path d="M-5.2-22.4h3.6v-1.4h-3.6z" fill={C.wood} />
    </At>
    <Line d="M-13.4-26.6q0-6 6-5.6 12 .8 18 10.4t5.4 17.6" c={C.yellowDark} w={1.8} />
    <Line d="M-13.6-26.8q0-5.6 5.8-5.2 11.6.8 17.6 10" c={C.yellowLight} w={0.6} />
    <Barrel x={16} y={3} s={1.24} c={C.tealDark} />
    <path d="M14-3h4l-2-3.6z" fill="#7ddb7a" />
    <At x={7} y={9}>
      <Shade w={3.4} h={14} />
      <Pawn c={C.lilac} d={C.lilacDark} />
      <Line d="M-1.4-3h.01M1-4.8h.01M-.4-1.4h.01" c={C.yellow} w={0.9} />
      <path d="M-3.4-11q3.4-1.4 6.8 0L-1.4-19.6z" fill={C.lilacDark} />
      <Line d="M-1.8-13h.01M-.6-15.4h.01" c={C.yellow} w={0.8} />
      <path d="M-2.2-8.8q2.2 1.2 4.4 0-.4 3.6-2.2 4.6-1.8-1-2.2-4.6z" fill={C.stoneLight} />
    </At>
    <At x={25} y={5}>
      <path d="M-4.4.4v-9h9v9z" fill={C.woodDark} />
      <path d="M-3.8-4.8v-3h7.8v3zM-3.8-.4v-3h7.8v3z" fill={C.brownDark} />
      <path d="M-3.2-4.8v-2h1.6v2zM2-4.8v-2.2h1.4v2.2z" fill={C.orange} />
      <path d="M-.8-4.8v-2.4H1v2.4z" fill={C.blue} />
      <path d="M-3-.4v-2.2h1.4v2.2zM1.6-.4v-1.8h1.8v1.8z" fill="#7ddb7a" />
      <path d="M-1-.4v-2h1.6v2z" fill={C.pinkDark} />
    </At>
    <Folk x={-25} y={7.6} c={C.leaf} s={0.92} />
    <Line d="M-26-1.8q1-1 2 0" c={C.paper} w={1.2} />
  </>
);

/** Nobody sells anything here but them. They aren't selling anything either. */
const Closed = () => (
  <>
    <Worn />
    <At x={0} y={-4}>
      <Shade w={17} h={22} />
      <Line d="M-15 .6V-20M15 .6V-20" c={C.woodDark} w={1.4} />
      <path d="M-15 .4V-17h30V.4z" fill={C.woodLight} />
      <path d="M8 .4V-17h7V.4z" fill={C.wood} />
      <path d="M-15 .4V-17h30V.4z" fill="url(#t-planks)" />
      <path d="M-18-17-14.6-24.6h29.2L18-17z" fill={C.iron} />
      <path d="M-18-17-14.6-24.6h4.2L-12.8-17zM-7.8-17-6.2-24.6H-2L-2.8-17zM2.2-17 2.2-24.6h4.2L7.3-17zM12.4-17 10.4-24.6h4.2L18-17z" fill={C.ironLight} />
      <path d="M-18-17.2h36v1.7h-36z" fill={C.ironDark} />
      <Line d="M-13.6-2.6 13.4-13.6M-13.4-13.6 13.6-2.6" c={C.brownDark} w={3.6} />
      <Line d="M-13.6-3 13.4-14M-13.4-14 13.6-3" c={C.wood} w={2.4} />
      <Line d="M-12.4-3.6h.01M12.2-13.4h.01M-12.2-13.4h.01M12.4-3.6h.01" c={C.ironLight} w={1.1} />
      <circle cy="-8.4" r="5.4" fill={C.paper} />
      <circle cy="-8.4" r="4.4" fill="none" stroke={C.red} stroke-width="1.7" />
      <Line d="M-3-11.4 3-5.4" c={C.red} w={1.7} />
      <g style={SNOW}>
        <path d="M-15.8-21.6-14.4-25.2h28.8l1.4 3.6q-1.9 1.6-3.6 0-1.8 1.8-3.6 0-1.8 1.7-3.6 0-1.8 1.8-3.6 0-1.8 1.7-3.6 0-1.8 1.8-3.6 0-1.7 1.7-3.4 0-2.4 1.4-4.2 0z" fill={C.paper} />
      </g>
    </At>
    {[[-18, 7.6, C.greenDark], [-6, 10, C.green], [6, 10, C.greenDark], [18, 7.6, C.green]].map(([x, y, c]) => (
      <At key={x} x={Number(x)} y={Number(y)}>
        <Shade w={3.6} h={12} />
        <Pawn c={String(c)} />
        <path d="M-3-11.4q0-3 3-3t3 3z" fill={C.yellow} />
        <path d="M-4-11.6h8v1.1h-8z" fill={C.yellowDark} />
        <Line d="M-2.6-5.4 1.4-4M2.6-5.4-1.4-4" c={C.creamDark} w={1.4} />
      </At>
    ))}
    <Line d="M-26 6v-6M26 6v-6" c={C.woodDark} w={1.5} />
    <Line d="M-26 1.6q4 3.2 6 1M26 1.6q-4 3.2-6 1" c={C.red} w={0.9} />
  </>
);

/** Two people who know each other, and one who knows you. */
const gossip = (kindly: boolean) => () => (
  <>
    <Worn rx={26} ry={9} />
    <At x={0} y={-5}>
      <Shade w={5} h={16} />
      <path d="M-3.4.6v-15h6.8v15z" fill={C.stoneLight} />
      <path d="M1 .6v-15h2.4v15z" fill={C.stoneDark} />
      <path d="M-4.6-14.4h9.2l-1.6-3h-6z" fill={C.stone} />
      <Line d="M3.4-10.6q4-.4 4.2 3M-3.4-11.4-8-16" c={C.ironDark} w={1.2} />
      <path d="M4 1.6v-4.6h8v4.6z" fill={C.stone} />
      <path d="M4.8-3h6.6v1.2H4.8z" fill={C.river} />
      <Line d="M7.6-7.4v4" c={C.tealLight} w={0.9} />
    </At>
    <Folk x={-21} y={6} c={C.lilac} hat="hood" />
    <Folk x={-12.6} y={7.8} c={C.orange} />
    <Bubble x={-18} y={-7.6} w={14} h={10}>
      {kindly ? (
        <>
          <path d="M-5.8 2v-4.4l1.6 1.4L-2.8-4l1.4 3L.2-2.4V2z" fill={C.yellow} />
          <path d={heart(3.4, 0)} fill={C.red} />
        </>
      ) : (
        <>
          <path d="M-5.8 2v-4.4l1.6 1.4L-2.8-4l1.4 3L.2-2.4V2z" fill={C.yellow} />
          <path d={heart(3.4, 0)} fill={C.ironDark} />
          <Line d="M3.6-1.9 2.6-.6l1.6 1L3.2 2.6" c={C.paper} w={0.9} />
        </>
      )}
    </Bubble>
    <Folk x={14} y={8.4} c={C.teal} hat="straw" />
    <Folk x={22.4} y={6} c={C.pink} />
    <Bubble x={20} y={-7.6} w={10} h={7} flip>
      <Line d="M-3 0h.01M0 0h.01M3 0h.01" w={1.6} />
    </Bubble>
    <path d="M1 9.8l-.6-4h5.8l-.6 4z" fill={C.wood} />
    <ellipse cx="3.3" cy="5.8" rx="2.9" ry="0.9" fill={C.river} />
  </>
);

/** Next week's weather, with pictures. */
const Almanac = () => (
  <>
    <Worn rx={26} ry={9} />
    <At x={0} y={-3}>
      <Shade w={14} h={24} />
      <Line d="M-13 1.6V-23M13 1.6V-23" c={C.woodDark} w={2} />
      <path d="M-14-5v-16h28v16z" fill={C.wood} />
      <path d="M-14-5v-16h28v16z" fill="url(#t-boards)" />
      <path d="M-18-21.4 0-29.4l18 8z" fill={C.red} />
      <path d="M0-29.4l18 8H5z" fill={C.redDark} />
      <path d="M-18-21.4 0-29.4l18 8z" fill="url(#t-tiles)" />
      <g style={SNOW}>
        <path d="M-9.4-25.4-.6-30h1.2l8.8 4.6q-1.8 1.4-3.4 0-1.7 1.6-3.4 0-1.6 1.6-3.2 0-1.7 1.6-3.4 0-1.6 1.6-3.2 0-1.6 1.2-3.2 0z" fill={C.paper} />
      </g>
      <path d="M-8-6.2V-20H8v13.8z" fill={C.paper} />
      <path d="M4.6-6.2 8-9.6v3.4z" fill={C.creamDark} />
      <path d="M-8-20H8v2.6H-8z" fill={C.teal} />
      <circle cx="-5" cy="-14.4" r="1.6" fill={C.yellow} />
      <path d={scallop(0, -14.2, 1.9, 1.3, 6)} fill={C.stoneLight} />
      <Line d="M-1-12.6l-.4 1M.6-12.6l-.4 1" c={C.blue} w={0.6} />
      <path d="M4.4-16a1.7 1.7 0 1 0 1.8 2.4 1.5 1.5 0 0 1-1.8-2.4z" fill={C.lilac} />
      <Line d="M-6.6-10.4h5M-6.6-8.6h3.6" c={C.stoneDark} w={0.6} />
      <path d={scallop(3.4, -9.2, 2.6, 1.6, 7)} fill={C.stoneDark} fill-opacity="0.55" />
      <Line d="M-7-19.4h.01M7-19.4h.01" c={C.red} w={1.3} />
      <path d="M-13-7v-6h3.6v6z" fill={C.yellowLight} />
      <path d="M10-9v-7h2.8v7z" fill={C.cream} />
    </At>
    <Folk x={-15} y={8} c={C.green} hat="straw" />
    <Folk x={5} y={9.6} c={C.pink} s={0.94} />
    <Folk x={18} y={7.4} c={C.blue} hat="hood" />
  </>
);

/** Fresh herbs, clean sheets, and a man with a beak. */
const Lazaret = () => (
  <>
    <Worn c="#d3cba6" />
    <Tent x={-13} y={-4} c={C.creamDark} d={C.creamDeep} stripe={C.paper} />
    <path d="M-15.6-14.4h2.2v-2.2h2.2v2.2H-9v2.2h-2.2v2.2h-2.2v-2.2h-2.2z" fill={C.red} />
    <Pole x={25} y={0} h={27} />
    <path d="M25.6-27q3-1.3 5.6 0t5.4 0v8q-2.8 1.2-5.4 0t-5.6 0z" fill={C.yellow} transform="translate(-1 0) scale(.98 1)" />
    <At x={11} y={-2}>
      <Shade w={9} h={8} />
      <Line d="M-8.6 1.4v-9.6M8.6 1.4v-6.4" c={C.woodDark} w={1.3} />
      <path d="M-8.6-1.6v-3.6H8.6v3.6z" fill={C.paper} />
      <path d="M-3.4-1.4v-4.6H8.6v4.6z" fill={C.teal} />
      <path d="M4.4-1.4v-4.6h4.2v4.6z" fill={C.tealDark} />
      <circle cx="-5.6" cy="-6.4" r="2.4" fill={C.leaf} />
      <Line d="M-6.4-6.8h.01M-4.8-6.8h.01M-6.2-5.2q.7-.5 1.4 0" w={0.6} />
    </At>
    <At x={0} y={8}>
      <Shade w={4} h={14} />
      <Pawn c={C.ink} d="#000" />
      <path d="M-4.8-11.2q4.8-1.6 9.6 0-4.8 1.5-9.6 0z" fill="#000" />
      <path d="M-2.4-11.8v-3.4h4.8v3.4z" fill={C.ironDark} />
      <Line d="M-2.4-12h4.8" c={C.stoneDark} w={0.7} />
      <path d="M-2.4-10.4h3.4v2.8q-4.4.2-7 2.4 1-3.6 3.6-5.2z" fill={C.cream} />
      <circle cx="-1" cy="-9.4" r="0.8" fill={C.red} />
      <Line d="M5 .6-1-6.6" c={C.woodDark} w={1} />
    </At>
    <At x={-22} y={8}>
      <Line d="M-5.4 1.4 0-10M5.4 1.4 0-10M0-9.8v3" c={C.woodDark} w={0.9} />
      <Fire x={0} y={0.4} s={0.6} />
      <path d="M-4-6.6h8q-.2 4.4-4 4.4t-4-4.4z" fill={C.ironDark} />
      <ellipse cy="-6.6" rx="4" ry="1.2" fill={C.greenLight} />
    </At>
    <Folk x={18} y={9} c={C.leafLight} s={0.92} />
  </>
);

/** Two people, one sheet of glass, and a ball. It's only a matter of time. */
const Glaziers = () => (
  <>
    <Worn />
    <At x={-6} y={-6}>
      <Shade w={13} h={14} />
      <Line d="M-14 1-11-15M14 1 11-15M-13-1h26" c={C.woodDark} w={1.3} />
      {[-10, -4.4, 1.2].map((x, i) => (
        <g key={x} transform={`translate(${x} ${-1.6 + i * 0.7})`}>
          <path d="M0 0v-13h10V0z" fill={C.wood} />
          <path d="M1.2-1.2v-10.6h7.6v10.6z" fill="#a9dbe2" />
          <path d="M1.2-1.2v-3l6-7.6h1.6v2.6L2.6-1.2z" fill={C.paper} fill-opacity="0.65" />
          <Line d="M5-1.2v-10.6M1.2-6.5h7.6" c={C.wood} w={0.8} />
        </g>
      ))}
    </At>
    <At x={-22} y={6.8}>
      <Pawn c={C.blue} hat="cap" />
      <Line d="M2-6 6.4-7" c={C.blue} w={1.5} />
    </At>
    <At x={9} y={8}>
      <Pawn c={C.orange} hat="cap" />
      <Line d="M-2-6-6.4-7" c={C.orange} w={1.5} />
    </At>
    <path d="M-16.4 5.4V-9.4H3.4V5.4z" fill={C.woodDark} />
    <path d="M-15.2 4.2V-8.2H2.2V4.2z" fill="#bfe6ea" />
    <path d="M-15.2 4.2v-4l9-8.4h4.4L-13 4.2zM-5.4 4.2 2.2-3v3.4l-4 3.8z" fill={C.paper} fill-opacity="0.75" />
    <Line d="M-6.5 4.2V-8.2M-15.2-2H2.2" c={C.woodDark} w={0.8} />
    <Folk x={25} y={8} c={C.pink} s={0.7} />
    <Line d="M24-2.4q-2.6-5-7-5.6" c={C.ink} w={0.5} dash="1.2 1.4" />
    <circle cx="15.4" cy="-8" r="2.4" fill={C.red} />
    <path d="M15.8-10.4a2.4 2.4 0 0 1 0 4.8q1.4-2.4 0-4.8z" fill={C.redDark} />
    <path d="M13.2-7.2q2.2-1 4.4 0" fill="none" stroke={C.paper} stroke-width="0.7" />
  </>
);

/** Eleven, he makes it. */
const Census = () => (
  <>
    <Worn />
    {/* Everybody else. */}
    <At x={-17} y={-4}>
      <Shade w={8} h={13} />
      <path d={`${scallop(0, -6, 9, 7, 11)}`} fill={C.green} />
      <path d={scallop(-2, -8, 5.4, 4, 8)} fill={C.greenLight} />
      <path d="M3-12.4q5 1.4 6 6.6-.4 4.8-5 6Q8-6.4 3-12.4z" fill={C.greenDark} />
      <Line d="M-2.6-5.6h.01M1-5.6h.01" c={C.paper} w={2.4} />
      <Line d="M-2.1-5.6h.01M1.5-5.6h.01" w={1.1} />
      <Line d="M-4 1.4h3M1.6 1.4h3" c={C.brownDark} w={1.6} />
    </At>
    {[[-1, -6, C.lilac], [9.4, -4, C.yellow], [20, -5, C.pink]].map(([x, y, c], i) => (
      <At key={x} x={Number(x)} y={Number(y)}>
        <At x={0} y={-6.4}>
          <Pawn c={String(c)} />
          <Line d="M-.9-9.6h.01M1.3-9.6h.01" w={0.8} />
        </At>
        <Barrel x={0} y={1} s={1.12} />
        {i === 1 && <path d="M-4.2-17.6q4.2-3 8.4 0l-.6 1.4h-7.2z" fill={C.wood} />}
      </At>
    ))}
    {/* And the gentleman from the Exchequer, who is very busy. */}
    <At x={-3} y={8.4}>
      <Shade w={12} h={8} />
      <path d="M-13-5.4H13v1.8H-13z" fill={C.woodLight} />
      <path d="M-13-3.6H13v1.2H-13z" fill={C.woodDark} />
      <Line d="M-11.4 1V-2.6M11.4 1V-2.6" c={C.woodDark} w={1.6} />
      <path d="M-9.6-5.4v-1h11v6.6q-2.8 1.6-5.6.2t-5.4.2z" fill={C.paper} />
      <Line d="M-8-3.2v2.4M-6.6-3.2v2.4M-5.2-3.2v2.4M-3.8-3.2v2.4M-8.8-.8l5.8-2.4M-1-3.2v2.4" c={C.ink} w={0.6} />
      <path d="M8.6-5.4q-.4-2 .6-2.4h1.6q1 .4.6 2.4z" fill={C.ironDark} />
    </At>
    <At x={16} y={9}>
      <Shade w={3.4} h={12} />
      <Pawn c={C.ironDark} />
      <path d="M-3.4-11.6h6.8v1.1h-6.8zM-2.4-11.6v-4.6h4.8v4.6z" fill={C.ink} />
      <Line d="M-2.4-12.2h4.8" c={C.red} w={0.7} />
      <Line d="M-2-6-7-8.4" c={C.ironDark} w={1.5} />
      <Line d="M-7-8.4l-1.6 3" c={C.creamDark} w={0.7} />
      <path d="M-7.2-8.4q.4-3.6 3.4-5-.2 3.4-2.6 5.2z" fill={C.paper} />
    </At>
    <Bubble x={21} y={-1.4} w={10} h={7.4} flip>
      <text x="0" y="2.4" font-size="6.8" font-weight="800" text-anchor="middle" fill={C.ink}>11</text>
    </Bubble>
  </>
);

const TOWNS: readonly TownId[] = ['ashby', 'cragfast', 'wether', 'merrowport'];
/** Which way each arm points, and how high it's nailed. */
const ARMS = [[-32.4, -1], [-27.4, 1], [-22.4, -1], [-17.4, 1]] as const;

/** Four towns, and one that isn't answering. */
const Signpost = ({ town }: { town?: TownId | undefined }) => (
  <>
    <Worn />
    <At x={-14} y={-2}>
      <Shade w={2.4} h={28} />
      <path d="M-1.3 1V-35h2.6V1z" fill={C.wood} />
      <path d="M.3 1V-35h1V1z" fill={C.woodDark} />
      <circle cy="-36.2" r="1.9" fill={C.yellow} />
      <path d="M-4.4 1.4q.6-2.6 4.4-2.6t4.4 2.6z" fill={C.stone} />
      {TOWNS.map((id, i) => {
        const [y, way] = ARMS[i]!;
        const shut = id === town;
        return (
          <g key={id} transform={`translate(0 ${y}) rotate(${shut ? way * 38 : 0}) scale(${way} 1)`}>
            <path d="M-2.6-2h13l2.8 2-2.8 2h-13z" fill={STRIPES[id]} />
            <path d="M-2.6.6h15L10.4 2h-13z" fill={C.ink} fill-opacity="0.22" />
            <Line d="M1 0h1.6M4 0h2.6M8 0h1" c={C.paper} w={0.9} />
            <Line d="M0-1h.01" c={C.ironDark} w={1} />
            {shut && <Line d="M3-3.4l5 6.8M8-3.4l-5 6.8" c={C.red} w={1.5} />}
          </g>
        );
      })}
    </At>
    <Wagon x={10} y={4} s={0.86} stripe={town ? STRIPES[town] : C.red} />
    <At x={26} y={8}>
      <Pawn c={C.woodDark} hat="hood" />
    </At>
    <At x={-2} y={10}>
      <path d="M-5.4.4q-1.6-4.6 2-5.6l4.6-.6 3-3.6.4 1.8 1.6-.6-.4 2 2.6 2.4-1.2 1.4-3-.4-2 3.2z" fill="#94795f" />
      <path d="M1.2-5.8l3-3.6.4 1.8 1.6-.6-.4 2 2.6 2.4-1.2 1.4-3-.4z" fill="#6f5846" />
      <Line d="M5.2-5h.01" c={C.ink} w={0.9} />
      <Line d="M-5.4-.4q-2 .2-2.6-1.6" c={C.ink} w={0.6} />
    </At>
  </>
);

// ---------------------------------------------------------------------------------------------
// Added to what's there
// ---------------------------------------------------------------------------------------------

const Stook = ({ x, y }: { x: number; y: number }) => (
  <>
    <path d={`M${x - 3} ${y}l2.1-6-1.7-2.5 2.6 1 2.6-1L${x + 0.9} ${y - 6}l2.1 6z`} fill="#f4c65c" />
    <path d={`M${x + 0.4} ${y}l.4-6 1.8-2.5L${x + 0.9} ${y - 6}l2.1 6z`} fill={C.yellowDark} />
    <Line d={`M${x - 1} ${y - 5}h2.2`} c={C.brown} w={0.7} />
  </>
);

/** Nowhere left to put it. */
const Heaps = () => (
  <>
    <Haystack x={-26} y={-9} s={0.9} />
    <Haystack x={27} y={-8} s={1.05} />
    <Stook x={25} y={3} />
    <Stook x={18.6} y={5.4} />
    <Stook x={-27} y={4.4} />
    <Stook x={-20} y={6} />
    <Cart x={0} y={10} c={C.woodLight}>
      <path d="M-10-8.4q-1-6.4 4-7.4 1-3.4 4.6-2.8 4.4-1.6 6.4 2.4 4.4 1.4 3.6 7.8z" fill="#f4c65c" />
      <path d="M1-18.4q2.8-.4 4 2.2 4.4 1.4 3.6 7.8H3.4q1.4-5-2.4-10z" fill={C.yellowDark} />
      <Line d="M-7-11.6l-.8 1.8M-3.6-14.6l-.8 2M-1-11.8l-.4 2M2-15.4l.6 2M5.4-12l.6 1.8" c={C.wood} w={0.5} />
      <Line d="M-9.6-11q9 2.6 18 0" c={C.wood} w={0.6} />
    </Cart>
  </>
);

const prickles = (x: number, y: number, mark: string): string => grid(x + 0.6, y, 6, 4, 3.7, -3.9, mark, 0.5);

/** There's some wheat in there as well. */
const Thistles = () => (
  <>
    {[-28.6, 9.4].map((x) => (
      <g key={x}>
        <Line d={prickles(x, 6.2, 'v-5.4m0 3.4l-1.7-1.4m1.7 1.4l1.7-1.6m-1.7 3l-1.5-1')} c="#4f7a4a" w={0.75} />
        <Line d={prickles(x, 0.6, 'h.01')} c={C.lilacDark} w={2.3} />
        <Line d={prickles(x, 0.2, 'l-1-1.7m1 1.7v-2m0 2l1-1.7')} c="#c06fc0" w={0.9} />
      </g>
    ))}
  </>
);

/** It's short, it's sure of itself, and it's won something. */
const Prize = () => (
  <>
    <path d="M-31 6.4-25.4-12.6H-2L-7.6 6.4z" fill="#d9a531" />
    <Line d={grid(-29.6, 6, 11, 8, 2.05, -2.35, 'v-3.8', 0.66)} c="#8f7a1d" w={0.7} />
    <Line d={grid(-29.6, 2.6, 11, 8, 2.05, -2.35, 'v-2m0 1.6l-1-1.1m1 1.1l1-1.1m-1 .2l-.9-1m.9 1l.9-1', 0.66)} c="#ffe58a" w={0.65} />
    <At x={-16} y={9.6}>
      <Line d="M0 .4V-9" c={C.woodDark} w={1.3} />
      <path d="M-2.4-9.4-3.6-2.6l2-1.2 1 1.6.6-6zM2.4-9.4l1.2 6.8-2-1.2-1 1.6-.6-6z" fill={C.redDark} />
      <path d={scallop(0, -11.4, 4.4, 4.2, 11)} fill={C.red} />
      <circle cy="-11.4" r="2.8" fill={C.yellow} />
      <text x="0" y="-9.8" font-size="4.6" font-weight="800" text-anchor="middle" fill={C.brownDark}>1</text>
    </At>
  </>
);

/** The lambs have started to stand like that. */
const Ram = () => (
  <At x={2} y={9.6} s={1.16}>
    <Shade w={8} h={16} />
    <path d="M-9.6 1.2-7.6-3h15.2l2 4.2z" fill={C.yellowDark} />
    <path d="M3-3h4.6l2 4.2H4z" fill={C.woodDark} />
    <path d="M-9.8 1.2H9.8v1.4H-9.8z" fill={C.wood} />
    <Line d="M-4.4-7v4M-2.4-7v4M2.4-7v4M4.4-7v4" c={C.ink} w={1.2} />
    <path d={scallop(-0.6, -9.4, 7, 4.6, 11)} fill={C.paper} />
    <path d="M1.6-13.8q6 .8 5 5.4-1 3.4-5.6 3.4 3-4 .6-8.8z" fill={C.creamDark} />
    <Line d="M-4.6-10.6q.9-1 1.8 0M-1.6-11.6q.9-1 1.8 0M-3.4-8.2q.9-1 1.8 0M.4-8.6q.9-1 1.8 0" c={C.creamDeep} w={0.5} />
    <path d="M4.6-16.4q4.4-1 5.6 1.6l1 3.4q-.6 2-3 1.4l-3.4-1.8z" fill={C.ink} />
    <Line d="M8.4-13.8h.01" c={C.yellow} w={1} />
    <path d="M6-16.4q-4.6-1.6-5.6 2t2.6 4.6 3.6-2.4-2.2-1.8" fill="none" stroke={C.yellow} stroke-width="1.9" stroke-linecap="round" />
    <path d="M6-16.4q-4.6-1.6-5.6 2" fill="none" stroke={C.yellowLight} stroke-width="0.7" />
    <At x={-3} y={-9}>
      <path d="M-1.4.6-2 5l1.2-.8.8 1 .8-1L2 5 1.4.6z" fill={C.blueDark} />
      <circle r="2.1" fill={C.blue} />
      <circle r="1.1" fill={C.paper} />
    </At>
  </At>
);

/** It gets everywhere, and it isn't coming out. */
const Blue = () => (
  <>
    <Line d="M-31 8V-9M-7 11V-8" c={C.woodDark} w={1.3} />
    <Line d="M-31-8.4q12 3.4 24 .8" c={C.creamDark} w={0.6} />
    <path d="M-29.6-8q3 1 6.4 1.2l-.4 12.4q-3 .4-6.2-.8z" fill={C.blue} />
    <path d="M-22.4-6.6q3.4.3 6.8.1l.2 12.8q-3.4.7-6.8 0z" fill={C.blueDark} />
    <path d="M-14.8-6.6q3.4-.1 6.4-.8l.4 12.2q-3.2 1.2-6.4 1.2z" fill="#86b8ea" />
    <Line d="M-28-7.2v12M-26-6.8V5M-20.6-6v12M-18-6v12M-13-6.2v11.6M-10.6-6.6V5" c={C.ink} w={0.4} o={0.3} />
    <At x={3} y={11}>
      <Pawn c={C.pink} />
      <Line d="M-2.4-5.6-6-3M2.4-5.6 6-3" c={C.blue} w={1.6} />
    </At>
  </>
);

/** After you. */
const Queue = () => (
  <>
    <Folk x={8} y={10.6} c={C.orange} hat="cap" />
    <Folk x={16} y={11.4} c={C.teal} />
    <Folk x={24} y={10} c={C.leaf} hat="hood" />
    <Bubble x={13} y={-2.4} w={8} h={7}>
      <text x="0" y="2.6" font-size="7" font-weight="800" text-anchor="middle" fill={C.ink}>!</text>
    </Bubble>
  </>
);

/** It's a hat, or it was. */
const Hat = () => (
  <>
    <path d={`${scallop(-1, 6.6, 9, 2.6, 9)}`} fill="#8fc24e" fill-opacity="0.75" />
    <ellipse cy="-6.2" rx="6.3" ry="1.7" fill="#6fae45" />
    <path d="M-3.4-6.6q0-5.4 3.4-5.6 3.6.2 3.4 5.6z" fill={C.brown} />
    <path d="M.6-12.2q3 .6 2.8 5.6H1.6z" fill={C.brownDark} />
    <path d="M-6.4-6.4q6.4-2.4 12.8 0-6.4 2.2-12.8 0z" fill={C.woodDark} />
    <Line d="M-3.3-7.6q3.3 1 6.6 0" c={C.red} w={0.9} />
    <Line d="M-4.6-3.6v2.4M2-3v3M5-3.6v1.8" c="#8fc24e" w={1} />
    <Folk x={17} y={9.4} c={C.pink} s={0.94} />
    <Line d="M16.4 1.2q.6.6 1.2 0" w={0.6} />
  </>
);

/** Nothing by mouth but soup, and somebody to read to it. */
const Poorly = () => (
  <>
    <At x={-3} y={10.6}>
      <Shade w={12} h={10} />
      <path d="M-13.4 1.2v-13q2-1.4 4 0v13z" fill={C.wood} />
      <path d="M11 1.2v-8.4q1.6-1 3 0v8.4z" fill={C.woodDark} />
      <path d="M-10-1v-4.4h21V-1z" fill={C.paper} />
      <path d="M-10-1h21v1.2h-21z" fill={C.wood} />
      <path d="M-11-5q-.6-3.8 2.8-3.8h5q2 .4 1.6 3.8z" fill={C.cream} />
      <path d={scallop(-3.6, -7.4, 4, 2.9, 9)} fill={C.paper} />
      <path d="M-4.6-5q7-3.4 15.6-.6V-.8H-4.6z" fill={C.red} />
      <path d="M6-6.6q2.8.2 5 1V-.8H6z" fill={C.redDark} />
      <path d="M-2.6-4.8h3v2.6h-3zM3-5.6h3v2.6H3zM-.2-2.2h3.2v1.4H-.2zM6.6-3h3v2.2h-3z" fill={C.yellow} />
      <Line d="M-2.6-4.8h3v2.6h-3zM3-5.6h3v2.6H3z" c={C.cream} w={0.4} dash="0.8 0.6" />
      <path d="M-9.4-8.6q.4-2.6 3-2.4l2 1.2q.6 2-1 3-2.4.6-3.8-.4z" fill={C.ink} />
      <path d="M-5-10.4q1.6-1.6 3-.6l-1.6 1.8zM-9-10l-2-.4.6 1.8z" fill={C.ink} />
      <Line d="M-7.9-9.2h1M-5.9-9h.9" c={C.paper} w={0.55} />
      <Line d="M-9-7.2l-4.4-2.2" c={C.paper} w={1} />
      <Line d="M-12-8.7l-1.4-.7" c={C.red} w={1} />
      <path d="M-9-10.8q.2-3 2.6-3t2.2 3q-2.4 1-4.8 0z" fill={C.blue} />
      <path d="M-7.2-13.8h1.6v-1.2h-1.6z" fill={C.blueDark} />
    </At>
    <At x={18} y={10.4}>
      <path d="M-3.4.4v-3h6.8v3z" fill={C.woodDark} />
      <At x={0} y={-2.6}>
        <Pawn c={C.leafDark} hat="straw" />
        <path d="M-7-7.4l3-1 2.6 1.2v3.6l-2.6-1.2-3 1z" fill={C.paper} />
        <path d="M-4-8.4l2.6 1.2v3.6L-4-4.8z" fill={C.creamDark} />
      </At>
    </At>
  </>
);

/** A knight's horse. It still thinks it's going to one of those. */
export const Charger = ({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) => (
  <At x={x} y={y} s={s} flip={flip}>
    <path d="M-7.6.6h14l5-2.4H-1z" fill={C.ink} fill-opacity="0.2" />
    <Line d="M-5.6-3V.2M-3.4-3V.2M3-3V.2M5-3V.2" c={C.stoneDeep} w={1.5} />
    <Line d="M-8.4-10.6q-3 1.4-2.4 6.6" c={C.stoneDark} w={1.5} />
    <path d="M-8-11.4q7-2 14-.4l.6 9q-1.3 1.6-2.6 0-1.3 1.6-2.6 0-1.3 1.6-2.6 0-1.3 1.6-2.6 0-1.3 1.6-2.6 0-1.2 1.6-2.4 0z" fill={C.red} />
    <path d="M-7.9-9.8l4.6-.8v3.8l-4.4.3zM-3.3-6.8l4.4-.2.1 4-4.4.2zM1-11l4.6.2.4 3.6-4.9.2z" fill={C.yellow} />
    <path d="M3-12.3l3 .5.6 9q-1.3 1.6-2.4 0z" fill={C.ink} fill-opacity="0.22" />
    <path d="M2.8-11.6 6.6-19l3.2.4 4.2 3.8-.8 2-3.6-.6-2.8 6z" fill={C.stoneLight} />
    <path d="M7.4-19l2.4.4 4.2 3.8-.8 2-2.6-.4z" fill={C.ironLight} />
    <path d="M6.8-18.6l.2-3 1.6 2.4z" fill={C.stoneLight} />
    <path d="M6.4-19.4q-3.6-5-6.4-2.4 2.6.2 3 2.6-3-.6-3.4 1.4 3.4-.6 5.4 1z" fill={C.red} />
    <Line d="M9.6-16h.01" w={1} />
    <Line d="M12.6-13.4 5-11.4" c={C.yellowDark} w={0.7} />
  </At>
);

/** The mule rides on top. */
const Newcomer = () => (
  <At x={11} y={10.4}>
    <Charger x={0} y={0} s={1.12} />
    <Mule x={-1.6} y={-12.4} s={0.62} />
  </At>
);

/** It's straight, and dry, and there's a milestone. */
const Milestone = () => (
  <At x={19} y={3}>
    <Shade w={5.4} h={14} />
    <path d="M-7 1.4q1-2.6 7-2.6t7 2.6z" fill={C.leafDark} />
    <path d="M-5 .4v-13.6a5 5 0 0 1 10 0V.4z" fill={C.stoneLight} />
    <path d="M2-17.8a5 5 0 0 1 3 4.6V.4H2z" fill={C.stoneDark} />
    <path d="M-3.4-10.2v-3.4l1.5 1.2 1.5-2.2 1.5 2.2 1.5-1.2v3.4z" fill={C.yellow} transform="translate(-.6 -.4)" />
    <text x="-0.5" y="-5.8" font-size="3.1" font-weight="800" text-anchor="middle" fill={C.ink}>NOT</text>
    <text x="-0.5" y="-2.6" font-size="3.1" font-weight="800" text-anchor="middle" fill={C.ink}>FAR</text>
    <Line d="M-6.4 1v-3M-5.4 1.2l.4-2.4M6.4 1l.8-2.6" c={C.leaf} w={0.7} />
    <g style={SNOW}>
      <path d="M-4.6-15.4q1-3.4 4.6-3.4t4.6 3.4q-1.4 1-2.6 0-1.2 1.2-2.4 0-1.2 1.1-2.2 0-1 .8-2 0z" fill={C.paper} />
    </g>
  </At>
);

// ---------------------------------------------------------------------------------------------

/** Every occasion there's a picture for. news.ts says which hex it's on. */
export const OCCASIONS: Partial<Record<Scene, FunctionComponent<{ town?: TownId | undefined }>>> = {
  fair: Fair, wedding: Feast, tax: Camp, bandits: Hideout, mourning: Grave, barber: Barber, bees: Bees, drill: Drill, philosophy: Why, pilgrims: Shrine,
  goslow: Slow, holiday: Maypole, ballad: Minstrel, smoke: Alchemist, closedshop: Closed, talk: gossip(true), gripe: gossip(false), almanac: Almanac, plague: Lazaret,
  windows: Glaziers, undercount: Census, embargo: Signpost, harvest: Heaps, thistles: Thistles, newwheat: Prize, ram: Ram, murrain: Poorly, blue: Blue,
  sleepless: Queue, foulwater: Hat, horse: Newcomer, kingsroad: Milestone, party: Party,
};

export const Occasion = still<{ id: Scene; town?: TownId | undefined }>(({ id, town }) => {
  const Art = OCCASIONS[id];
  return Art ? <Art town={town} /> : null;
});
