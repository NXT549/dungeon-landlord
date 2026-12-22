/**
 * Head offices. Every rival builds in a style of their own, and any region you buy gets a branch of the
 * Leaky Flagon. Drawn around the front step at 0,0, about 40 wide and 45 tall.
 */
import type { JSX } from 'preact';
import type { RivalId } from '../../data/types';
import { Line, Panes } from '../art/Line';
import { C } from '../art/palette';
import { scallop } from '../art/strokes';
import { Shade } from './pieces';

/**
 * Each party's mark, in a 10 x 10 box around 0,0, so a flag or a name plate can be told apart without its
 * colour. Drawn in `currentColor`.
 */
export const Emblem = ({ id }: { id: RivalId }) => (
  <g fill="currentColor">
    {id === 'you' && (
      <>
        <path d="M-3.8-2.5h5.6v6.7h-5.6z" />
        <path d="M1.8-1h1.3q1.5 0 1.5 1.7T3.1 2.5H1.8V1.3h1q.7 0 .7-.6T2.8.2h-1z" />
        <path d={scallop(-1, -3, 3, 1.3, 6)} />
      </>
    )}
    {id === 'goose' && <path d="M-4.9.5q2 1.1 3.9.2Q.6-.3.3-2.7q-.3-2.4 1.6-2.7 1.5 0 1.7 1.3l1.5.6-1.7.4q-.8.4-.7 1.6 0 1 .7 2.1Q4.5 3 2.3 4.2q-2 .9-4.2.2Q-4.5 3.7-4.9.5z" />}
    {id === 'oddwick' && <path d="M-2.8-4.5h5.6l-.4 5.3h2.3q0 1.9-1.9 2.2h-5.6q-1.9-.3-1.9-2.2h2.3zM-2.5-.8l.1.9h4.8l.1-.9z" fill-rule="evenodd" />}
    {id === 'ladle' && <path d="M-4.5 1H2.3Q2.2 4.5-1.1 4.5T-4.5 1zM1.2.8l1.9-5q.5-1.2 1.5-.7l-.4.8q-.4-.1-.6.3L2.3.8z" />}
    {id === 'night' && <path d="M1.5-4.6a4.7 4.7 0 1 0 2.9 7A4.2 4.2 0 0 1 1.5-4.6zM3.3-2.4l.4 1.1 1.1.4-1.1.4-.4 1.1-.4-1.1L1.8-.9l1.1-.4z" />}
    {id === 'union' && <path d="M-4.6-4.6l1.5.2L.0-1.2 3.1-4.4l1.5-.2-.2 1.5L1.2.0 3 1.8l.7-.7.7.7-1.1 1.1 1.2 1.2-.6.6-1.2-1.2-1.1 1.1-.7-.7.7-.7L0 1.2-1.6 3.2l.7.7-.7.7-1.1-1.1-1.2 1.2-.6-.6 1.2-1.2-1.1-1.1.7-.7.7.7L-1.2 0-4.4-3.1z" />}
  </g>
);

/** A flag in the owner's colour, with their mark on it. `y` is the foot of the pole. */
const Banner = ({ id, y, x = 0 }: { id: RivalId; x?: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-.6 0v-17H.6V0z" fill={C.ink} />
    <circle cy="-17.3" r="1.1" fill={C.yellow} />
    <path d="M.6-16.5q4.5-1.5 8.5 0t8 0l-2.4 4.7 2.4 4.8q-4 1.5-8 0t-8.5 0z" fill="var(--c)" />
    <path d="M9.1-16.5q4 1.5 8 0l-2.4 4.7 2.4 4.8q-4 1.5-8 0z" fill={C.ink} fill-opacity="0.16" />
    <g transform="translate(7.3 -11.7) scale(.72)" style={{ color: C.ink }}>
      <Emblem id={id} />
    </g>
  </g>
);

/** Gilded Goose Company: a counting house with a dome, a pediment and a goose. */
const GooseHall = () => (
  <>
    <Shade w={19} h={27} />
    <path d="M-20 .3v-11H20v11z" fill={C.cream} />
    <path d="M14 .3v-11h6v11z" fill={C.creamDark} />
    <path d="M-21.5-10.5l2-3h39l2 3z" fill={C.yellowDark} />
    <path d="M-21.5-10.5l2-3h39l2 3z" fill="url(#t-tiles)" />
    <path d="M-9-19.5a9 9.5 0 0 1 18 0z" fill={C.yellow} />
    <path d="M1-29a9 9.5 0 0 1 8 9.5H4Q4.5-25 1-29z" fill={C.yellowDark} />
    <Line d="M-4.5-19.5q0-6.5 3.5-9.3M0-19.5V-29M4.5-19.5q0-6.5-3.5-9.3" c={C.woodDark} w={0.45} o={0.7} />
    <path d="M-1.5-28.5h3v-2.5h-3z" fill={C.yellowDark} />
    <g transform="translate(.3 -34.4) scale(.9)" style={{ color: C.yellow }}>
      <Emblem id="goose" />
    </g>
    <path d="M-11.5.3V-14h23V.3z" fill={C.creamDark} />
    <path d="M-13.5-13.7 0-21l13.5 7.3z" fill={C.cream} />
    <path d="M0-21l13.5 7.3H4.5z" fill={C.creamDark} />
    <path d="M-8.8-14.7 0-19.4l8.8 4.7z" fill={C.yellow} />
    <circle cy="-16.4" r="1.4" fill={C.redDark} />
    <path d="M-3.5.3v-6.8a3.5 3.5 0 0 1 7 0V.3z" fill={C.ink} />
    <path d="M-2.7.3v-6.5q.7-2 2.3-2.5V.3z" fill={C.redDark} />
    <circle cx="-1.1" cy="-3.2" r=".45" fill={C.yellow} />
    {[-10.5, -6.3, 4.3, 8.5].map((x) => (
      <g key={x}>
        <path d={`M${x} .3v-13h2v13z`} fill={C.paper} />
        <path d={`M${x + 1.3} .3v-13h.7v13zM${x - 0.5} -13.7h3v1.2h-3zM${x - 0.5} .3v-1.3h3v1.3z`} fill={C.creamDeep} />
      </g>
    ))}
    <Panes d="M-18-3.5v-3.7h3v3.7zM15.5-3.5v-3.7h3v3.7z" />
    <path d="M-13 .3h26v1.5h-26zM-14.5 1.8h29v1.5h-29z" fill={C.stoneLight} />
    <Line d="M-13 1.8h26" o={0.3} />
    <Banner id="goose" x={17} y={-13.3} />
  </>
);

/** Oddwick Holdings: no two walls agree, and the Baron won't hear a word about it. */
const OddwickHouse = () => (
  <>
    <Shade w={12} h={32} />
    <path d="M9 .3 9.5-11h7L18 .3z" fill="#cdbfe8" />
    <path d="M14 .3 14-11h2.5L18 .3z" fill={C.lilac} />
    <path d="M7.7-10.5 12-20.5l2.8-1.8 3.9 11.5z" fill={C.lilac} />
    <path d="M14.8-22.3l3.9 11.5-4.7.1z" fill={C.lilacDark} />
    <path d="M7.7-10.5 12-20.5l2.8-1.8 3.9 11.5z" fill="url(#t-tiles)" />
    <path d="M-9 .3-7.5-14.5H7.5L9 .3z" fill={C.lilacLight} />
    <path d="M3.5.3 3-14.5h4.5L9 .3z" fill="#bba9dd" />
    <path d="M-12.5-13.5-10-26.5 8.5-28.5l2 14z" fill={C.lilacLight} />
    <path d="M4-14.2 3.5-28l5-.5 2 14z" fill="#bba9dd" />
    <Line d="M-12.3-13.8 10.3-14.8M-11.3-20 9.5-21.5M-7-14v-6.2M2.3-14.5 1.8-21M-7.5-7.5l15.7-.5M-5.5-14.5l1 7M7-28l-.5 6.5" c={C.lilacDark} w={0.85} />
    <path d="M-14-25-5.5-37-3-44.5.5-45.5 5-38.5l6.5 11q-12 4-25.5 2.5z" fill="var(--c)" />
    <path d="M.5-45.5 5-38.5l6.5 11q-4 1.3-8 2-.5-12-3-20z" fill={C.lilacDark} />
    <path d="M-14-25-5.5-37-3-44.5.5-45.5 5-38.5l6.5 11q-12 4-25.5 2.5z" fill="url(#t-tiles)" />
    {/* The chimney, in a top hat. */}
    <path d="M5-34l1.5-6.5-1.2-4 3-1 1.2 5L7.7-30.5z" fill={C.brown} />
    <path d="M5-34l1.5-6.5-1.2-4 3-1 1.2 5L7.7-30.5z" fill="url(#t-bricks)" />
    <path d="M3.8-44.3l6.5-2.2.4 1.1-6.5 2.2zM4.8-45.2l-1.1-4.3 4-1.3 1.3 4.2z" fill={C.ink} />
    <circle cx="-5" cy="-23.2" r="2.6" fill={C.yellow} stroke={C.lilacDark} stroke-width="0.9" />
    <Line d="M-7.6-23.2h5.2M-5-25.8v5.2" c={C.lilacDark} w={0.5} />
    <path d="M.8-17v-4.5a1.7 1.7 0 0 1 3.2-.1v4.5z" fill={C.yellow} stroke={C.lilacDark} stroke-width="0.7" />
    <path d="M-10-15.5l.4-3 2.5-.2.2 3zM3.5-3l-.2-3.7 3-.2.6 3.7z" fill={C.yellow} stroke={C.lilacDark} stroke-width="0.7" />
    <path d="M11.3-4v-3.5a1.2 1.2 0 0 1 2.3 0V-4z" fill={C.yellow} stroke={C.lilacDark} stroke-width="0.6" />
    <path d="M-5.5.3-5-7.5q2-2.5 4.2 0L-.5.3z" fill={C.ink} />
    <path d="M-4.9.3l.4-7.5q1.3-1.6 2.6-.6V.3z" fill={C.redDark} />
    <circle cx="-2.5" cy="-3.3" r=".4" fill={C.yellow} />
    <path d="M-6.5.3h7v1.2h-7.5zM-7.5 1.5h8.7v1.2h-9.2z" fill={C.stoneLight} />
    <Line d="M-20 1.5v-6M-17.7 1.5v-6M-15.4 1.5v-6M-13.1 1.5v-6M-21-3h9.5M20 1.5v-6M22.3 1.5v-6M18.8-3h4.7" w={0.6} />
    <Banner id="oddwick" x={-1.3} y={-45} />
  </>
);

/** Iron Ladle Guild: half canteen, half foundry. The same pots do for both. */
const LadleWorks = () => (
  <>
    <Shade w={20} h={22} />
    <path d="M10.5-15v-17h6v17z" fill={C.stoneDark} />
    <path d="M14-15v-17h2.5v17z" fill={C.stoneDeep} />
    <path d="M10.5-15v-17h6v17z" fill="url(#t-bricks)" />
    <path d="M9.7-32.5h7.6v2H9.7zM10-24h7v1.2h-7z" fill={C.ironDark} />
    <path d="M-20 .3V-12h40V.3z" fill={C.ironLight} />
    <path d="M13 .3V-12h7V.3z" fill={C.iron} />
    <path d="M-20 .3V-12h40V.3z" fill="url(#t-stones)" />
    <path d="M-21-11.5v-9.5l9.5 9.5zM-11.5-11.5V-21l9.5 9.5zM-2-11.5V-21l9.5 9.5zM7.5-11.5V-21L17-11.5z" fill={C.ironDark} />
    <path d="M-20-13.3v-4.2l4.2 4.2zM-10.5-13.3v-4.2l4.2 4.2zM-1-13.3v-4.2l4.2 4.2zM8.5-13.3v-4.2l4.2 4.2z" fill={C.orange} />
    <path d="M-21.5-12.2h43v2.2h-43z" fill="var(--c)" />
    <Line d="M-19.5-11.1h.01M-14.5-11.1h.01M-9.5-11.1h.01M-4.5-11.1h.01M.5-11.1h.01M5.5-11.1h.01M10.5-11.1h.01M15.5-11.1h.01M19.5-11.1h.01" w={0.9} />
    <path d="M-6 .3v-5.5a5 4.5 0 0 1 10 0V.3z" fill={C.ink} />
    <path d="M-4.5.3v-5a3.5 3.3 0 0 1 7 0V.3z" fill={C.orange} />
    <path d="M-3 .3Q-4-3-1.8-4.2-1.8-2.5-.5-3-.8-5 .8-6.2.7-4.2 1.7-3 2.2-1.5 1 .3z" fill={C.yellowLight} />
    <Panes d="M-17.5-3.5v-4h4v4zM-11.5-3.5v-4h3v4zM7-3.5v-4h4v4zM14.5-3.5v-4h3v4z" c={C.orange} />
    <Line d="M-15.5-3.5v-4M-10-3.5v-4M9-3.5v-4M16-3.5v-4" c={C.brown} />
    {/* The Ladle, over the door. */}
    <path d="M-10-24.5q.3 5.5 5 5.5t5-5.5z" fill={C.iron} />
    <path d="M-4.3-19q4.1-.5 4.3-5.5h-2.5q0 3.5-1.8 5.5z" fill={C.ironDark} />
    <Line d="M-.8-24.3 6.3-37q.8-1.3 2-.4" c={C.iron} w={1.5} />
    <Line d="M-8.7-23.8q.4 2.6 2.2 3.5" c={C.ironLight} w={0.6} />
    <Line d="M-5-19v2.5" c={C.ironDark} w={1.2} />
    <Banner id="ladle" x={19} y={-11.5} />
    <path d="M-17.5 1.5v-3.3h4.5v3.3zM-12 1.7v-2.6h3.7v2.6z" fill={C.wood} />
    <Line d="M-17.3-.2h4.2M-11.8.4h3.4" w={0.4} o={0.5} />
    <path d={scallop(13.5, 0.3, 3.8, 1.8, 7)} fill={C.ink} />
  </>
);

/** The Night Market: tents, lanterns, and a door that wasn't there yesterday. */
const NightTents = () => (
  <>
    <Shade w={17} h={26} />
    <path d="M-23 .3q2.5-6 1.5-9L-14-16l7 7q-1 3 1.5 9.3z" fill="#2d5f63" />
    <path d="M-14-16l7 7q-1 3 1.5 9.3h-6.5q-1-9-2-16.3z" fill={C.tealDark} />
    <path d="M23 .3q-2.5-6-1.5-9L14-16l-7 7q1 3-1.5 9.3z" fill={C.tealDark} />
    <path d="M14-16l7.5 7.3q-1 3 1.5 9h-6q-1-9-3-16.3z" fill="#123f45" />
    <path d="M-12.5.3Q-9.5-7-11-16h22q-1.5 9 1.5 16.3z" fill="var(--c)" />
    <path d="M-12.5.3Q-9.5-7-11-16h4.4q.6 9-1 16.3zM-2.7.3Q-2-8-2.2-16h4.4Q2-8 2.7.3zM7.6.3Q6-7 6.6-16H11q-1.5 9 1.5 16.3z" fill={C.tealDark} />
    <path d="M-14.5-15.5Q-4-20.5 0-34 4-20.5 14.5-15.5z" fill="var(--c)" />
    <path d="M0-34q4 13.5 14.5 18.5H6Q3-22 0-34zM0-34q-3 12-6 18.5h-4.2Q-3-22 0-34z" fill={C.tealDark} />
    <path d="M-14.5-15.7h29q0 2.8-2.4 2.8t-2.4-2.5q0 2.5-2.4 2.5T4.8-15.4q0 2.5-2.4 2.5T0-15.4q0 2.5-2.4 2.5t-2.4-2.5q0 2.5-2.4 2.5t-2.4-2.5q0 2.5-2.5 2.5t-2.4-2.8z" fill={C.yellow} />
    <path d="M-4.5.3Q-3-6 0-11.5 3-6 4.5.3z" fill={C.ink} />
    <circle cx="-1.2" cy="-4.2" r=".75" fill={C.yellow} />
    <circle cx="1.2" cy="-4.2" r=".75" fill={C.yellow} />
    <Line d="M-22.5 1.2V-19M22.5 1.2V-19M-22.5-18.5Q-17-13-10.5-16.5M22.5-18.5Q17-13 10.5-16.5" w={0.7} />
    {([[-19.5, -15.6, C.red], [-14.5, -14.3, C.yellow], [14.5, -14.3, C.yellow], [19.5, -15.6, C.red]] as const).map(([x, y, c]) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        <path d="M-1.7.8q0-1 1.7-1t1.7 1v2.6q0 1-1.7 1t-1.7-1z" fill={c} />
        <Line d="M-1 0h2M-1 4.3h2M-1.7 2.1h3.4" w={0.4} />
      </g>
    ))}
    <g transform="translate(0 -38) scale(.85)" style={{ color: C.yellow }}>
      <Emblem id="night" />
    </g>
    <path d="M-21 1.7v-3h6v3zM15 1.7V-2h5.5v3.7z" fill={C.woodDark} />
    <path d="M-20-1.3q.6-1.7 1.6 0 .7-2 1.7 0zM16-2q1.3-2 1.7 0 1-1.5 1.9 0z" fill={C.lilac} />
    <Banner id="night" x={12.5} y={-19} />
  </>
);

/** Heroes' Union: a proper castle. Kevin insisted. */
const UnionKeep = () => (
  <>
    <Shade w={19} h={26} />
    <path d="M-11 .3V-13h1.5v-2.3h3v2.3h3v-2.3h3v2.3h3v-2.3h3v2.3h3v-2.3H10V-13h1V.3z" fill={C.stoneLight} />
    <path d="M-11 .3V-13h22V.3z" fill="url(#t-stones)" />
    <path d="M-5.5-13v-14h1.7v-2h2.2v2h2.2v-2h2.2v2h2.7v14z" fill={C.cream} />
    <path d="M2-13v-14h3.5v14z" fill={C.creamDark} />
    <path d="M-5.5-13v-14h11v14z" fill="url(#t-stones)" fill-opacity="0.7" />
    <path d="M-2.8-16.5v-4.5h5.6v2.7q0 2.3-2.8 3.8-2.8-1.5-2.8-3.8z" fill="var(--c)" />
    <g transform="translate(0 -18.3) scale(.46)" style={{ color: C.paper }}>
      <Emblem id="union" />
    </g>
    {[-1, 1].map((s) => (
      <g key={s} transform={`translate(${s * 15.5} 0)`}>
        <path d="M-5 .3v-21H5v21z" fill={C.cream} />
        <path d="M1.5.3v-21H5v21z" fill={C.creamDark} />
        <path d="M-5 .3v-21H5v21z" fill="url(#t-stones)" fill-opacity="0.7" />
        <path d="M-6-20.5h12v-2.2H-6z" fill={C.stoneDark} />
        <path d="M-7-22.2 0-36l7 13.8z" fill="var(--c)" />
        <path d="M0-36l7 13.8H2z" fill={C.blueDark} />
        <path d="M-7-22.2 0-36l7 13.8z" fill="url(#t-tiles)" />
        <path d="M-1-13v-3.5a1 1 0 0 1 2 0v3.5zM-1-5.5V-9a1 1 0 0 1 2 0v3.5z" fill={C.ink} />
        <Line d="M0-36v-3.5" w={0.6} />
        <path d="M0-39.5l4.5 1.3L0-36.8z" fill={C.red} />
      </g>
    ))}
    <path d="M-5.5.3v-5.8a5.5 5 0 0 1 11 0V.3z" fill={C.stoneDark} />
    <path d="M-4.2.3v-5.6a4.2 3.9 0 0 1 8.4 0V.3z" fill={C.ink} />
    <Line d="M-2.5.3v-8.3M0 .3v-9.2M2.5.3v-8.3M-4.2-2.3h8.4M-4.2-5h8.4" c={C.ironLight} w={0.6} />
    <Banner id="union" y={-28.5} />
  </>
);

/** Yours: another branch of the Leaky Flagon. The stew is sent over by cart. */
const Branch = () => (
  <>
    <Shade w={15} h={26} />
    <path d="M8-24v-9h4.5v11z" fill={C.brown} />
    <path d="M8-24v-9h4.5v11z" fill="url(#t-bricks)" />
    <path d="M7.3-33.5h5.9v1.5H7.3z" fill={C.brownDark} />
    <path d="M-15 .3V-11H15V.3z" fill={C.cream} />
    <path d="M8.5.3V-11H15V.3z" fill={C.creamDark} />
    <path d="M-16.5-10.5V-20h33v9.5z" fill={C.cream} />
    <path d="M9.5-10.5V-20h7v9.5z" fill={C.creamDark} />
    <Line d="M-15.8-10.8v-9M-8.5-10.8v-9M0-10.8v-9M8.9-10.8v-9M16-10.8v-9M-15.5-11.5l6.5-7.5M8.5-11.5-.2-19M-14.5.3V-10M-6 .3V-10M5.5.3V-10M14.5.3V-10" c={C.brown} w={0.9} />
    <path d="M-17.3-11.5h34.6v1.8h-34.6z" fill={C.redDark} />
    <path d="M-20-19-11.5-31h23L20-19z" fill={C.red} />
    <path d="M11.5-31 20-19H10L7-31z" fill={C.redDark} />
    <path d="M-20-19-11.5-31h23L20-19z" fill="url(#t-tiles)" />
    <path d="M-4.5-20.5v-5L0-29.5l4.5 4v5z" fill={C.cream} />
    <path d="M-5.8-24.3 0-30l5.8 5.7-1 .9L0-28l-4.8 4.6z" fill={C.redDeep} />
    <Panes d="M-1.7-21v-3.7h3.4V-21z" />
    <Panes d="M-13.7-13v-4h3.5v4zM-6-13v-4h3.5v4zM2.7-13v-4h3.5v4zM11-13v-4h3.3v4z" />
    <Panes d="M-12-3.5v-4h4v4zM8-3.5v-4h4v4z" />
    <Line d="M-12-15h1.8M-4.3-13v-4M4.5-13v-4M12.7-13v-4M-12-13v-4M-10-3.5v-4M10-3.5v-4" c={C.brown} />
    <path d="M-3.7.3v-5.8a3.5 3.5 0 0 1 7 0V.3z" fill={C.ink} />
    <path d="M-2.9.3v-5.7q.8-2 2.5-2.1V.3z" fill={C.wood} />
    <path d="M-5 .3H4.7v1.5H-5.5z" fill={C.stoneLight} />
    <Line d="M-15.5-8.5h-4.5M-19-8.5v1.3" w={0.8} />
    <path d="M-22-7.3h6v6h-6z" fill={C.yellow} />
    <g transform="translate(-19.2 -4.2) scale(.52)" style={{ color: C.ink }}>
      <Emblem id="you" />
    </g>
    <path d="M11 1.5v-3.8q2-.7 4 0v3.8q-2 .6-4 0z" fill={C.wood} />
    <Line d="M11-1h4M11 .6h4" w={0.4} />
    <Banner id="you" x={-7.5} y={-30.5} />
  </>
);

const SEATS: Record<RivalId, () => JSX.Element> = {
  you: Branch,
  goose: GooseHall,
  oddwick: OddwickHouse,
  ladle: LadleWorks,
  night: NightTents,
  union: UnionKeep,
};

/** Whoever owns the place, housed the way they like it. */
export function Seat({ owner, color }: { owner: RivalId; color: string }) {
  const House = SEATS[owner];
  return (
    <g style={{ '--c': color }}>
      <House />
    </g>
  );
}
