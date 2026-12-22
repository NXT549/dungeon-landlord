/** The twelve goods, 32 x 32. They turn up in the stores, on price lists, over doorways and on people's backs. */
import type { ComponentChildren } from 'preact';
import type { GoodId } from '../../data/types';
import { still } from '../still';
import { Line } from './Line';
import { C } from './palette';
import { flecks, scallop } from './strokes';

/** A squared beam, end on, running away to the right. */
const Beam = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 0l13-5h7L7 0z" fill="#dfb27f" />
    <path d="M7 0l13-5v6.4L7 6.6z" fill={C.wood} />
    <path d="M0 0h7v6.6H0z" fill={C.woodLight} />
    <Line d="M2 3.4a1.6 1.6 0 0 1 3 0M3.4 5h.01M9.4 2.2l3.4-1.3M12 4l5-1.9" c={C.woodDark} w={0.7} o={0.75} />
  </g>
);

/** A cut stone, chipped where it was dropped. */
const Ashlar = ({ x, y, w = 11 }: { x: number; y: number; w?: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M0 0l4-3.5h${w}l-4 3.5z`} fill={C.paper} />
    <path d={`M0 0h${w}v7.5H0z`} fill={C.stoneLight} />
    <path d={`M${w} 0l4-3.5v7.5l-4 3.5z`} fill={C.stoneDark} />
    <Line d={`M2.4 2.4l1.8 1M${w - 3.4} 5.2l1.6-.8M2.2 5.6h.01M${w - 2.6} 2h.01`} c={C.stoneDeep} w={0.75} o={0.6} />
  </g>
);

const GOODS_ART: Record<GoodId, ComponentChildren> = {
  timber: (
    <>
      <Beam x={2} y={20.6} />
      <Beam x={10} y={21.6} />
      <Beam x={5.8} y={13} />
    </>
  ),
  firewood: (
    <>
      <path d="M9 9.5 25.5 4.5l3.7 3-.4 12.4-16.3 7.6z" fill={C.woodDark} />
      <Line d="M12 11.6 27.4 6.2M13.2 16.4l15.4-6M13.6 21.4l15.2-6.6" c={C.wood} w={3.4} />
      <Line d="M12.4 10.7 26.8 5.6M13.8 15.4l14.4-5.5M14 20.4l14-6" c={C.woodLight} w={0.8} />
      {[[8.5, 10.5], [5.2, 15.6], [10.6, 15.4], [7, 21], [12.6, 20.8], [9.2, 26]].map(([x, y]) => (
        <g key={y}>
          <circle cx={x} cy={y} r="3.1" fill={C.woodDark} />
          <circle cx={x} cy={y} r="2.3" fill="#e2b98a" />
          <Line d={`M${x! - 1} ${y}a1 1 0 0 1 2 0`} c={C.wood} w={0.7} />
        </g>
      ))}
      <Line d="M18.4 5.6q4.6 8.4 2.8 18.6" c={C.creamDeep} w={2.1} />
      <Line d="M18.4 5.6q4.6 8.4 2.8 18.6" c={C.brown} w={0.6} dash="1 1.4" />
      <Line d="M21.4 13l3.6-2.6M21.6 13.4l3.4 1.6" c={C.creamDeep} w={1.4} />
    </>
  ),
  stone: (
    <>
      <Ashlar x={2} y={20.4} />
      <Ashlar x={14.6} y={20.4} w={10.5} />
      <Ashlar x={7.6} y={11.4} w={12} />
    </>
  ),
  grain: (
    <>
      <Line d="M16 29 8.4 12M16 29l-3.8-19M16 29V9M16 29l3.8-19M16 29l7.6-17M16 29 5.6 16M16 29l10.4-13" c={C.yellowDark} w={1.3} />
      {([[5.2, 14.6, -42], [8, 10.4, -26], [12, 8, -11], [16, 6.8, 0], [20, 8, 11], [24, 10.4, 26], [26.8, 14.6, 42]] as const).map(([x, y, a]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>
          <path d="M0-5.6Q2.3-2.5 1.5 2.6 0 4.2-1.5 2.6-2.3-2.5 0-5.6z" fill={C.yellow} />
          <path d="M0-5.6Q2.3-2.5 1.5 2.6 0 4.2 0 3.4z" fill={C.yellowDark} />
          <Line d="M-1.5-1.6 0-.4l1.5-1.2M-1.5.8 0 2l1.5-1.2M0-5.6v-2" c="#8f6312" w={0.5} />
        </g>
      ))}
      <path d="M10.8 20.4q5.2 2.4 10.4 0l-.6 3.4q-4.6 1.8-9.2 0z" fill={C.red} />
      <path d="M17.4 21.5q2-.3 3.8-1.1l-.6 3.4q-1.5.6-3.2.8z" fill={C.redDark} />
      <path d="M12 24.4q4 1.2 8 0l2.2 5.4q-6.2 1.4-12.4 0z" fill={C.yellow} />
      <path d="M17 24.9q1.5-.1 3-.5l2.2 5.4q-2 .5-4 .6z" fill={C.yellowDark} />
      <Line d="M13.4 25.6l-1 3.8M15.8 25.8l-.2 4" c="#8f6312" w={0.6} />
    </>
  ),
  flour: (
    <>
      <path d="M7.5 30Q3 24 6.4 16.5L10.5 11h11l4.1 5.5Q29 24 24.5 30 16 31.6 7.5 30z" fill="#f1e3c8" />
      <path d="M8.6 28.4Q5.2 23.4 8 17.2L11.3 12.7h2.2Q8.5 18.5 9.9 28.7z" fill={C.paper} />
      <path d="M19 11h2.5l4.1 5.5Q29 24 24.5 30q-2.9.5-5.9.7Q23.5 20 19 11z" fill={C.creamDark} />
      <path d="M9.5 11.4q-2.5-5 1-7.4 2.4 1.7 5.5 0 3.1 1.7 5.5 0 3.5 2.4 1 7.4z" fill={C.cream} />
      <path d="M17.5 4.3q1.8.6 4-.3 3.5 2.4 1 7.4h-4q1.6-3.6-1-7.1z" fill={C.creamDeep} />
      <Line d="M9.3 11.3h13.4" c={C.blueDark} w={2} />
      <path d="M10 17.5h9.5v8H10z" fill={C.cream} />
      <Line d="M14.8 24.6v-5.4M14.8 21l-2.2-1.6M14.8 21l2.2-1.6M14.8 23l-2.2-1.6M14.8 23l2.2-1.6" c={C.blueDark} w={0.9} />
      <Line d="M7.5 21q-.4 3.5 1 6.5M22 15q2 3 2 6.5" c={C.creamDeep} w={0.8} />
    </>
  ),
  bread: (
    <>
      <path d="M12.5 13.5q.8-6.5 9-6.5 8.7 0 8.7 7.5 0 4.5-3 5.5H13z" fill={C.orangeDark} />
      <path d="M15.5 11.5q1.5-3 5.5-3" fill="none" stroke="#f2b36e" stroke-width="1.3" stroke-linecap="round" />
      <path d="M1.8 21.5Q2 12 13.5 12t11.7 9.5q0 5.5-4.7 6h-14q-4.7-.5-4.7-6z" fill="#d98236" />
      <path d="M17.5 12.6q7.7 1.7 7.7 8.9 0 5.5-4.7 6h-5q6-6 2-14.9z" fill={C.orangeDark} />
      <Line d="M7 15.5l3 5.5M11.7 13.8l3 6M16.5 13.8l2.7 5.6" c="#fbe3b8" w={1.9} />
      <Line d="M7.3 15.6l2.7 5M12 13.9l2.7 5.4" c="#f2b36e" w={0.7} />
      <Line d="M4 21q.3-3.6 2.6-5.6" c="#f7c78b" w={1.2} />
      <Line d="M5.5 29.5h.01M10 30h.01M22.5 29.6h.01M27 28h.01" c="#d98236" w={1.2} />
    </>
  ),
  fish: (
    <>
      <path d="M2 23.5 7.5 19H29l1.5 4.5L25 28H3.5z" fill={C.woodLight} />
      <path d="M25 28l5.5-4.5L29 19h-4l1 4z" fill={C.wood} />
      <Line d="M7 24.5h9M19 26h4M10 21.3h3" c={C.wood} w={0.7} />
      <path d="M3.5 15.5Q9 7 18 8.5q4.5.8 7 4.5l5-3.5q-1 4 .3 8L25 16q-3 4.5-9 5-7.5.3-12.5-5.5z" fill="#8fb4c2" />
      <path d="M3.5 15.5Q9 7 18 8.5q4.5.8 7 4.5l-1 1.5q-10-3.5-20.5 1z" fill="#4f7f93" />
      <path d="M6.5 18q9 2.5 18-1-3 3.7-8.5 4-5.5.2-9.5-3z" fill={C.paper} />
      <path d="M12.5 8.8Q15 4.8 19.5 6l-.5 2.7q-3.3-.7-6.5.1zM15 20.9l3.5 3 1-3.5z" fill="#4f7f93" />
      <circle cx="7.5" cy="14.3" r="1.4" fill={C.paper} />
      <circle cx="7.3" cy="14.3" r=".7" fill={C.ink} />
      <Line d="M11 11.5q1.7 3.3 0 7M14 13.5q1 1.2 0 2.5M17 13q1 1.3 0 2.6M20 13.2q1 1.2 0 2.4M27.5 12.3l2-1.2M27.5 15.2l2 .8" c="#35606f" w={0.75} />
    </>
  ),
  ale: (
    <>
      <path d="M21.5 14h4.3q3.7 0 3.7 4v3.5q0 4-3.7 4h-4.3v-3.2h3.6q1 0 1-1V18q0-1-1-1h-3.6z" fill={C.woodDark} />
      <path d="M4.5 11h18.3l-1.3 18.5H6z" fill={C.wood} />
      <path d="M16.5 11h6.3l-1.3 18.5h-5.5z" fill={C.woodDark} />
      <Line d="M9 12l.7 17M13.6 12v17M18.2 12l-.6 17" c={C.brownDark} w={0.7} o={0.6} />
      <Line d="M5 15.6h17.5M5.8 26h16" c={C.ironDark} w={2.1} />
      <Line d="M5.2 15h11M6 25.4h9.5" c={C.ironLight} w={0.6} />
      <path d={`${scallop(8, 9.5, 4.6, 3.8, 8)}${scallop(14, 7.6, 5, 4.6, 8)}${scallop(19.6, 9.5, 4.2, 3.8, 8)}`} fill={C.paper} />
      <path d="M5 11.5q1 3.5 3 3.2.4 3.3 2.6 2.3.8-1.2.7-3.5 2 1.5 4 0 1.5 2 3.5.5 2.3 1 3.4-2z" fill={C.paper} />
      <Line d="M11 6q1.5-1.5 3.5-1.2M17.5 8.5q1.3-1 2.6-.3M7 9.5q.8-1 2-.8" c={C.creamDark} w={0.9} />
    </>
  ),
  wool: (
    <>
      <path d={scallop(16, 17.5, 12.6, 10.6, 13, 0.3)} fill="#efe0c6" />
      <path d={scallop(14.6, 16.2, 9.6, 7.8, 11, 0.3)} fill={C.paper} />
      <path d="M22 8.7q7.5 3.5 6.5 10.3-1.2 7.5-9 9.3 6.5-9 2.5-19.6z" fill={C.creamDark} />
      <Line d={flecks(14.6, 16.8, 9.6, 8, 21, 'q1.3-1.5 2.6 0t-1.2 1.2')} c={C.creamDeep} w={0.75} />
      <path d="M9 26.5q7 3.5 14 0l1 2.5q-8 3-16 0z" fill={C.creamDeep} fill-opacity="0.5" />
      <path d="M12.5 5q3.5-2 7 0l-1 3h-5z" fill={C.ink} />
      <path d="M12.7 5.5l-2.4.5 2.5 1.2zM19.3 5.5l2.4.5-2.5 1.2z" fill={C.ink} />
      <Line d="M14.7 5.7h.01M17.3 5.7h.01" c={C.paper} w={0.9} />
    </>
  ),
  cloth: (
    <>
      <path d="M3.5 23.5 18 28.6l11-5.8v4.7L18 33 3.5 28z" fill={C.tealDark} transform="translate(0 -2.3)" />
      <path d="M3.5 21.3 18 26.3l11-5.8-14-4.7z" fill={C.teal} />
      <Line d="M4.5 23.3 18 28l10.5-5.6" c={C.tealLight} w={0.7} />
      <path d="M3.5 16.5 18 21.5l11-5.8v4.5l-11 5.8-14.5-5z" fill={C.yellowDark} />
      <path d="M3.5 16.5 18 21.5l11-5.8L15 11z" fill={C.yellow} />
      <Line d="M4.5 18.7 18 23.4l10.5-5.6" c={C.yellowLight} w={0.7} />
      <path d="M3.5 11.5 18 16.5l11-5.8v4.5L18 21 3.5 16z" fill={C.redDark} />
      <path d="M3.5 11.5 18 16.5l11-5.8L15 6z" fill={C.red} />
      <Line d="M4.5 13.8 18 18.5l10.5-5.6" c={C.pink} w={0.7} />
      <Line d="M7.5 11.3 15.6 8.2M11 12.5l8.2-3.2M14.5 13.8l8.2-3.3M18 15l8-3.7" c={C.redDark} w={0.8} />
      <path d="M22 13.9l3.5-1.9 3.5 6.5-2.3 5.5-4.2-1.5z" fill={C.red} />
      <path d="M25.5 12l3.5 6.5-2.3 5.5-1.7-.7q2.5-5 .5-11.3z" fill={C.redDark} />
      <Line d="M22.9 22.2l3.7 1.5" c={C.yellow} w={1.3} dash="0.8 0.7" />
    </>
  ),
  ore: (
    <>
      <path d="M2 24 5.5 14.5l7-3 5 4.5 1 10-5 3.5-8-.5z" fill="#b5533a" />
      <path d="M12.5 11.5l5 4.5 1 10-5 3.5L11 19z" fill="#7d3324" />
      <path d="M5.5 14.5l7-3L11 19l-5.5 1.5z" fill="#d0714f" />
      <path d="M15 23l2.5-9.5 6-4 5.5 5L30 24l-4.5 5.5-7-.5z" fill="#a34630" />
      <path d="M23.5 9.5l5.5 5L30 24l-4.5 5.5-2.5-9z" fill="#6f2c20" />
      <path d="M17.5 13.5l6-4L23 20.5l-5 .5z" fill="#c8674a" />
      <path d="M8 23.5l2-1.5 1.5 1.5-1.6 1.7zM19.5 24.5l1.8-1.3 1.5 1.5-1.5 1.5zM25.5 17l1.3-1.3 1 1.5-1.2 1.5z" fill={C.ironLight} />
      <Line d="M7.5 17h.01M9.7 15h.01M20 15.5h.01M21.7 13h.01M5 25.3l1.5 1" c="#f3b394" w={1.2} />
      <Line d="M22.5 6l-1-2.5M26.5 7l1-2.5M29.5 10l2.3-1.2" c={C.yellow} w={0.9} />
    </>
  ),
  tools: (
    <>
      <Line d="M7 29 22.5 8.5" c={C.woodDark} w={3.4} />
      <Line d="M6.7 28.3 22 8.2" c={C.woodLight} w={1.2} />
      <path d="M14.5 5.5 19 2l9 6.5-1.3 5.5-4.2-1.2-2.7 3.7-5.3-4 2.6-3.5z" fill={C.ironLight} />
      <path d="M19 2l9 6.5-1.3 5.5-4.2-1.2 1-1.6z" fill={C.iron} />
      <Line d="M25.5 29 10 9.5" c={C.brownDark} w={3.4} />
      <Line d="M25 28.5 10 9.8" c={C.wood} w={1.2} />
      <path d="M2.5 13.5Q4 6 12.5 3.5l3 4.5Q8 10.5 6.5 16z" fill={C.ironLight} />
      <path d="M12.5 3.5l3 4.5Q8 10.5 6.5 16l-2-1.2Q6.5 7.5 13.5 5z" fill={C.iron} />
      <Line d="M3.5 12.8Q5.2 7 11.8 4.7" c={C.paper} w={0.8} />
      <path d="M23.7 28.7l2.8-2.2 2.6 3-2 1.7z" fill={C.red} />
    </>
  ),
};

/** The master copies, for the page to stamp. Textures.tsx mounts them. */
export const GoodDefs = () => (
  <defs>
    {(Object.keys(GOODS_ART) as GoodId[]).map((id) => (
      <g key={id} id={`good-${id}`}>
        {GOODS_ART[id]}
      </g>
    ))}
  </defs>
);

/** A good, `size` pixels across. It always stands beside its name or its number. */
export const Good = still<{ id: GoodId; size?: number }>(({ id, size = 22 }) => (
  <svg class="good" viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false">
    <use href={`#good-${id}`} />
  </svg>
));

/** The same, inside another picture, with its middle at x, y. */
export const GoodMark = ({ id, x = 0, y = 0, size }: { id: GoodId; x?: number; y?: number; size: number }) => (
  <use href={`#good-${id}`} transform={`translate(${x - size / 2} ${y - size / 2}) scale(${size / 32})`} />
);
