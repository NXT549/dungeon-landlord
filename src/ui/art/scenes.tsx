/**
 * The picture on each card: a corner of the business, 84 x 74, with its wares at the front. Those with a
 * tenant or an adventurer to show leave room for them in the middle.
 */
import type { ComponentChildren } from 'preact';
import type { BusinessDef } from '../../data/types';
import { still } from '../still';
import { Line, Panes } from './Line';
import { C } from './palette';
import { flecks, grid, scallop } from './strokes';

type SceneId = NonNullable<BusinessDef['icon'] | BusinessDef['scene']>;

const Wall = ({ c, print }: { c: string; print?: string }) => (
  <>
    <path d="M0 0h84v74H0z" fill={c} />
    {print && <path d="M0 0h84v74H0z" fill={`url(#t-${print})`} />}
  </>
);

const Coin = ({ x, y, r = 3.4 }: { x: number; y: number; r?: number }) => (
  <>
    <ellipse cx={x} cy={y + 1.2} rx={r} ry={r * 0.5} fill={C.yellowDark} />
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.5} fill={C.yellow} />
    <Line d={`M${x - r * 0.5} ${y}h${r}`} c={C.yellowDark} w={0.6} />
  </>
);

const Bottle = ({ x, y, c, h = 10 }: { x: number; y: number; c: string; h?: number }) => (
  <>
    <path d={`M${x} ${y}v${-h}q0-2 1.6-2.6v-3h2v3q1.6.6 1.6 2.6v${h}z`} fill={c} />
    <path d={`M${x + 3.6} ${y}v${-h - 2.4}q1.6.6 1.6 2.6v${h}z`} fill={C.ink} fill-opacity="0.24" />
    <path d={`M${x} ${y - h * 0.75}h5.2v${h * 0.45}h-5.2z`} fill={C.cream} />
    <path d={`M${x + 1.4} ${y - h - 6.6}h2.4v1.6h-2.4z`} fill={C.wood} />
  </>
);

// ---------------------------------------------------------------------------------------------
// The inn
// ---------------------------------------------------------------------------------------------

/** The Ale Tap. The glass is larger than a pint, and so is the bill. */
const Tap = () => (
  <>
    <Wall c="#f7deac" />
    <path d="M0 0h84v5H0z" fill={C.woodDark} />
    <path d="M0 0h84v5H0z" fill="url(#t-boards)" />
    <path d="M0 36h84v38H0z" fill="#b87a48" />
    <path d="M0 36h84v38H0z" fill="url(#t-planks)" />
    <path d="M0 34h84v3H0z" fill={C.woodDark} />
    {/* A shelf of things left behind. */}
    <Bottle x={43} y={20} c={C.green} />
    <Bottle x={50} y={20} c={C.brown} h={8} />
    <Bottle x={65} y={20} c={C.teal} h={9} />
    <Bottle x={72} y={20} c={C.redDark} />
    <Bottle x={78.5} y={20} c={C.leafDark} h={7} />
    <path d="M40 20h44v2.6H40z" fill={C.woodDark} />
    <path d="M44 22.6h3l-3 4z" fill={C.brownDark} />
    {/* The cask. */}
    <circle cx="17" cy="34" r="20" fill={C.woodDark} />
    <circle cx="17" cy="34" r="18.5" fill={C.ironLight} />
    <circle cx="17" cy="34" r="16.5" fill={C.woodLight} />
    <Line d="M6 22v24M10.5 19v30M15 18v32M19.5 18v32M24 19v30M28.5 22v24" c={C.wood} w={0.8} />
    <path d="M24 19.5a16.5 16.5 0 0 1 0 29q5.5-14 0-29z" fill={C.ink} fill-opacity="0.2" />
    <Line d="M3.5 29q1.5-7 7-10" c={C.cream} w={1} o={0.8} />
    <path d="M4 28h26v11H4z" fill={C.woodLight} />
    <text x="17" y="37.5" text-anchor="middle" font-size="10" font-weight="800" fill={C.brownDark}>
      ALE
    </text>
    <path d="M13 43h8v5h-8z" fill={C.yellowDark} />
    <path d="M21 44h8.5q3.5 0 3.5 3.5V52h-4.5v-3.5H21z" fill={C.yellow} />
    <path d="M25 44v-3h-3v-2.2h8.5V41h-3v3z" fill={C.yellowDark} />
    <path d="M30.7 53q2.4 3.7 0 5-2.4-1.3 0-5z" fill="#e89a1c" />
    {/* The glass. */}
    <path d="M70 61l13-9V31l-12-4z" fill="url(#t-shade)" />
    <Line d="M69 34h4.5q5.5 0 5.5 5.5v7q0 5.5-5.5 5.5H69" c="#dbc58f" w={4.6} />
    <Line d="M69 33.3h4.5q5.5 0 5.5 5.5v7" c="#fff6dc" w={1.3} />
    <path d="M41 26h29v33q0 3-3 3H44q-3 0-3-3z" fill="#fff0c4" />
    <path d="M43.5 28h24v29.5q0 2-2 2h-20q-2 0-2-2z" fill="#eda325" />
    <path d="M59.5 28h8v29.5q0 2-2 2h-6z" fill="#cc7d14" />
    <path d="M59.5 28h8v29.5q0 2-2 2h-6z" fill="url(#t-hatch)" />
    <path d={grid(45.4, 36, 3, 2, 7.2, 11.5, 'q0-1.5 2.8-1.5t2.8 1.5v6.5q0 1.5-2.8 1.5t-2.8-1.5z')} fill="#ffd676" fill-opacity="0.75" />
    <Line d="M46.7 37.5v4M53.9 37.5v4M46.7 49v4M53.9 49v4" c={C.paper} w={1} />
    <path d="M39 27q-3-5 1.5-7.5 0-5.5 5.5-5.5 3-5 8.5-3 5-3.5 9 .5 6-1 6.5 4.5 5 2 2.5 7.5-1 3-3.5 1.5-.5 7.5-3 7.5t-2.5-7q-3 2-6 .5-4.5 2-8-.5-1 4.5-3 4.5t-2.5-4q-3.5 3-5 1z" fill={C.paper} />
    <path d="M64 12.5q5.5 0 6 4.5 5 2 2.5 7.5-1 3-3.5 1.5-.5 7.5-3 7.5l-.8-1q2-2.5-.2-8 3-6-1-12z" fill="#e3d5b8" />
    <Line d="M45 17.5q1.5-2.5 4-2M54 14.5q2-1.5 4 0M44 23q2 1.5 4 .5M54 22q2 1.5 4.5 0" c="#d8c7a2" w={0.9} />
    {/* The bar. */}
    <path d="M0 61h84v13H0z" fill={C.wood} />
    <path d="M0 61h84v3H0z" fill={C.woodLight} />
    <path d="M0 64h84v10H0z" fill="url(#t-boards)" />
    <Coin x={8} y={61} />
    <Coin x={8.7} y={58.8} />
    <Coin x={15} y={61.5} />
  </>
);

/** The Stew Pot. Nobody has seen the bottom. */
const Stew = () => (
  <>
    <Wall c="#cbb9a5" print="stones" />
    <path d="M7 74V31Q7 9 42 9t35 22v43z" fill={C.stoneDeep} />
    <Line d="M8 46h5M8 33l5.5 1.5M12.5 22l4.5 3.5M21 14.5l3 4.5M32 11l1.3 5M42 10v5M52 11l-1.3 5M63 14.5l-3 4.5M71.5 22L67 25.5M76 33l-5.5 1.5M76 46h-5M8 58h5M76 58h-5" c={C.stoneLight} w={0.8} />
    <path d="M12.5 74V33Q12.5 14.5 42 14.5T71.5 33v41z" fill="#33232a" />
    <path d="M0 0h84v6H0z" fill={C.wood} />
    <path d="M0 0h84v6H0z" fill="url(#t-boards)" />
    <path d="M0 6h84v2H0z" fill={C.brownDark} />
    {/* Onions, and a pan nobody is allowed to use. */}
    <Line d="M5 6v20" c={C.leafDark} w={1.2} />
    <path d={`${scallop(3.5, 13, 2.6, 2.6, 5)}${scallop(6.8, 17, 2.6, 2.6, 5)}${scallop(3.6, 21.5, 2.6, 2.6, 5)}${scallop(6, 25.5, 2.6, 2.6, 5)}`} fill="#e6b98a" />
    <Line d="M79.5 6v11" c={C.brownDark} w={1.2} />
    <circle cx="79.5" cy="22" r="6" fill="#c9773c" />
    <circle cx="79.5" cy="22" r="4" fill="#e6a56c" />
    {/* The fire, on for eleven years. */}
    <path d="M16 74q-3-10 5-17 0 5 3.5 6 0-10 8-14-1 8 5 9.5 1.5-9 9-12-2 8 4 11 2-4 6-5-1 6 5 8 2-3 4.5-3.5 3 9-1 17z" fill={C.red} />
    <path d="M22 74q-1-7 4-11 1 4 4 4.5 0-6 5-9 0 6 4.5 7 2-6 7-7.5-1 5 4 7.5 1.5-2.5 4-3 0 4 4 5 1 4-1 6.5z" fill={C.orange} />
    <path d="M30 74q0-4 3-6 1.5 2 3.5 2 1-3.5 4-5 1 3.5 4.5 4.5 1.5-2 3.5-2.5 1 3 3 4-.5 2-1 3z" fill={C.yellowLight} />
    <Line d="M42 8v6" c={C.ironLight} w={1.6} />
    <Line d="M18 34Q19 13 42 13t24 21" c={C.iron} w={2} />
    {/* The pot. */}
    <path d="M16.5 33h51q4 15-4 25-8 8-21.5 8t-21.5-8q-8-10-4-25z" fill="#3a3b47" />
    <path d="M55 34h12.5q4 14-4 24-5 5-12.5 7 9-14 4-31z" fill={C.ink} />
    <path d="M55 34h12.5q4 14-4 24-5 5-12.5 7 9-14 4-31z" fill="url(#t-hatch)" />
    <Line d="M20.5 41q-.5 9 5 14.5" c="#8f92a6" w={1.7} />
    <ellipse cx="42" cy="33.5" rx="26.5" ry="6" fill="#565868" />
    <ellipse cx="42" cy="33.5" rx="23" ry="4.3" fill="#c4622a" />
    <ellipse cx="41" cy="33" rx="20" ry="3" fill="#dd8143" />
    <path d="M26 32.5l5-1.3 1.5 2-5 1.5z" fill={C.orange} />
    <circle cx="37" cy="34" r="1.7" fill={C.leaf} />
    <circle cx="46" cy="31.5" r="1.5" fill={C.leaf} />
    <circle cx="33.5" cy="31.2" r="1.2" fill={C.leafDark} />
    <path d="M48 34.5q2.5-2.5 6-.5-2.5 2.5-6 .5z" fill={C.yellowLight} />
    <Line d="M40.5 32.5a1.7 1.7 0 0 1 3.4 0M56 33a1.5 1.5 0 0 1 3 0" c={C.cream} w={0.8} />
    <path d="M24 37.5q1.5 0 1.5 4t2 4 1.5-5 2-2.5z" fill="#c4622a" />
    <Line d="M58 32L73 12" c={C.woodLight} w={2.6} />
    <Line d="M58.7 32.3L73.7 12.3" c={C.wood} w={0.9} />
    <Line d="M31 26q-4-4 0-8t0-8M44 25q-4-4 0-7.5" c={C.paper} w={2.4} o={0.7} />
  </>
);

/** The Guest Rooms: sleeping one, charging three. */
const Rooms = () => (
  <>
    <Wall c="#bfe0d8" />
    <path d={grid(3, 0, 8, 1, 11, 0, 'v50h5.5v-50z')} fill="#a7d2c8" />
    <Line d={grid(5.7, 6, 8, 5, 11, 10, 'l1.2 1.8-1.2 1.8-1.2-1.8z')} c={C.paper} w={0.6} />
    {/* Night, and a view of it for two gold extra. */}
    <path d="M6 5h24v26H6z" fill={C.cream} />
    <path d="M8 7h20v22H8z" fill="#2b3966" />
    <path d="M22.5 11a5 5 0 1 0 3 7.5 4 4 0 1 1-3-7.5z" fill={C.yellowLight} />
    <path d={flecks(14, 18, 5.5, 9, 8, 'h.01')} stroke={C.paper} stroke-width="1" stroke-linecap="round" />
    <path d="M8 29v-4l3-2 2 1.5 3-4 3 4 3-1.5 6 3v3z" fill="#1c2747" />
    <Line d="M18 7v22M8 18h20" c={C.cream} w={1.3} />
    <path d="M3 3h9q0 14-6 17 1 5-1 12H3zM33 3h-9q0 14 6 17-1 5 1 12h2z" fill={C.red} />
    <Line d="M5.5 5q0 9-1 13M8.5 5q0 8-2 12M30.5 5q0 9 1 13M27.5 5q0 8 2 12" c={C.redDeep} w={0.7} />
    <Line d="M1 3.5h34" c={C.yellowDark} w={1.7} />
    {/* The founder. Possibly. */}
    <path d="M56 6h18v18H56z" fill={C.yellowDark} />
    <path d="M58 8h14v14H58z" fill={C.tealDark} />
    <path d="M60.5 22q0-5 4.5-5.5t5 5.5z" fill={C.red} />
    <circle cx="65" cy="13.5" r="3.4" fill="#e9b892" />
    <path d="M61 12.5q0-3.5 4-3.5t4 3.5z" fill={C.ink} />
    <path d="M0 50h84v24H0z" fill={C.woodLight} />
    <path d="M0 50h84v24H0z" fill="url(#t-boards)" />
    <path d="M0 48h84v3.5H0z" fill={C.cream} />
    <ellipse cx="44" cy="70" rx="38" ry="4" fill={C.lilac} />
    <ellipse cx="44" cy="70" rx="33" ry="2.6" fill="none" stroke={C.lilacLight} stroke-width="0.8" />
    {/* The bed. */}
    <path d="M78 69l6-5V44l-6-4z" fill="url(#t-shade)" />
    <path d="M8 33q0-3 3-3t3 3v37H8zM72 42q0-2.5 3-2.5t3 2.5v28h-6z" fill={C.brown} />
    <circle cx="11" cy="29" r="2.6" fill={C.wood} />
    <circle cx="75" cy="38.5" r="2.6" fill={C.wood} />
    <path d="M14 58h58v6H14z" fill={C.woodDark} />
    <path d="M14 50h58v9H14z" fill={C.cream} />
    <path d="M14 44q0-5 5-5h13q5 0 5 5v7H14z" fill="#f3c6cf" />
    <Line d="M18 39.5v11M22 39v12M32 39v12M35.5 40v11" c={C.paper} w={1.5} />
    
    <circle cx="27" cy="39.5" r="7.5" fill="#e9b892" />
    <path d="M19.5 38Q20 29.5 28 30q8.5.5 7 8.5-7-3.5-15.5-.5z" fill={C.blue} />
    <Line d="M24 31l-1.5 5.5M29 30l0 6M33 32.5l.5 4.5" c={C.paper} w={1.3} />
    <path d="M27 30q-9-3-13 3.5 4 .5 6 3.5z" fill={C.blueDark} />
    <path d={scallop(13, 34.5, 2.3, 2.3, 6)} fill={C.yellow} />
    <path d="M19.3 38.7Q27 34.5 35 38.2l-.2 2Q27 37 19.5 40.7z" fill={C.yellow} />
    <Line d="M22.5 42q1.3 1 2.6 0M29.5 42q1.3 1 2.6 0" w={0.9} />
    <path d="M26 46q1.8 1.5 3.6 0-.4 2.6-1.8 2.6T26 46z" fill="#7d3a30" />
    <path d="M31 50q3-9 14-9.5 14-.5 27 5v16H29q-1-6 2-11.5z" fill="var(--c)" />
    <path d="M37 44.5l8-4 1 9.5-10 .5zM56 41l9 2 .5 7.5-9-.5zM46 50.2l10.3-.2.4 10.5H46zM66 50.5l6 .3v9.7h-5.5z" fill={C.cream} fill-opacity="0.65" />
    <path d="M65 43l7 2.5v16h-9q4-9 2-18.5z" fill={C.ink} fill-opacity="0.18" />
    <Line d="M36 50.5l36 .3M45 41.5L46 61M56 41l.8 20M65 43l1.5 18M36.5 45l-1 16" c={C.tealDark} w={0.6} />
    <path d="M29 58h43v4H29z" fill={C.cream} />
    <Line d="M48 33h6l-6 7h6M58 24h8l-8 9h8" c={C.ink} w={1.9} />
    <path d="M52 70q0-3 4.5-3t4.5 3zM62 71q0-3 4.5-3t4.5 3z" fill={C.red} />
  </>
);

/** The Minstrel Stage, between acts. */
const Stage = () => (
  <>
    <Wall c="#3d3170" />
    <path d={flecks(42, 24, 34, 20, 26, 'h.01')} stroke={C.lilacLight} stroke-width="1" stroke-linecap="round" />
    <path d="M36 0h14l16 58H18z" fill={C.yellowLight} fill-opacity="0.28" />
    <path d="M0 55h84v19H0z" fill={C.wood} />
    <path d="M0 55h84v19H0z" fill="url(#t-boards)" />
    <ellipse cx="42" cy="61" rx="24" ry="4.5" fill={C.yellowLight} fill-opacity="0.55" />
    {/* Curtains. */}
    <path d="M0 0h17q3 26-9 42 4 8 2 16H0zM84 0H67q-3 26 9 42-4 8-2 16h10z" fill={C.red} />
    <path d="M11 0h6q3 26-9 42 6-18 3-42zM84 0h-5q2 24-5 38l2 4q-4 8-2 16h10z" fill={C.redDark} />
    <Line d="M4 6q1 20-1 34M8.5 6q1 18-4 32M13 6q1 14-3.5 26M80 6q-1 20 1 34M75.5 6q-1 18 4 32M71 6q-1 14 3.5 26M3 46v11M7 46v11M81 46v11M77 46v11" c={C.redDeep} w={0.7} />
    <path d="M0 40l9 .5.5 3.5-9.5-.5zM84 40l-9 .5-.5 3.5 9.5-.5z" fill={C.yellow} />
    <path d="M0 0h84v8q-7 7-14 0-7 7-14 0-7 7-14 0-7 7-14 0-7 7-14 0-7 7-14 0z" fill={C.red} />
    <Line d="M0 8q7 7 14 0 7 7 14 0 7 7 14 0 7 7 14 0 7 7 14 0 7 7 14 0" c={C.yellow} w={1.7} />
    <Line d="M5 2l2 7M9 2l-1 7M19 2l2 7M23 2l-1 7M33 2l2 7M37 2l-1 7M47 2l2 7M51 2l-1 7M61 2l2 7M65 2l-1 7M75 2l2 7M79 2l-1 7" c={C.redDeep} w={0.6} />
    {/* The stool, and the lute on it. */}
    <Line d="M33 50l-4 12M51 50l4 12M42 50v12" c={C.brownDark} w={2.3} />
    <Line d="M32 57h20" c={C.brownDark} w={1.3} />
    <path d="M28 47h28v4H28z" fill={C.woodLight} />
    <path d="M28 49.5h28V51H28z" fill={C.woodDark} />
    <path d="M47 24l12-14 3 2.6-12.5 14z" fill={C.brown} />
    <path d="M58 11.5l5-7.5 5.5 4.5-6.5 6z" fill={C.brownDark} />
    <Line d="M59.5 5.5l-2-1.5M57.5 8.5l-2-1.5M68.5 11.5l2 1.5M65.5 13.5l2 2" c={C.cream} w={1.5} />
    <path d="M50 22q7 8 0 17.5T32 45.5Q23 39 27.5 30 34 20.5 43 20.5q4 0 7 1.5z" fill="#dfa04c" />
    <path d="M50 22q7 8 0 17.5T32 45.5q-2.5-1.7-4-4 12 1 17.5-6.5T50 22z" fill="#b87729" />
    <path d="M50 22q7 8 0 17.5T32 45.5q-2.5-1.7-4-4 12 1 17.5-6.5T50 22z" fill="url(#t-hatch)" />
    <Line d="M30.5 32q3-6.5 9-8" c={C.cream} w={1.2} o={0.8} />
    <circle cx="40.5" cy="31.5" r="4.7" fill={C.cream} />
    <circle cx="40.5" cy="31.5" r="3.7" fill={C.brownDark} />
    <Line d="M31.5 37l5.5 5.5" c={C.brownDark} w={2} />
    <Line d="M59.5 12L33.5 39.5M61 13.3L35 40.8M60.2 12.7L34.2 40" c={C.paper} w={0.5} />
    {/* Tonight's takings. */}
    <path d="M59 66q0-6 6-6t6 6z" fill={C.greenDark} />
    <ellipse cx="65" cy="66" rx="9.5" ry="2.4" fill={C.green} />
    <Coin x={62} y={63} r={2.3} />
    <Coin x={67} y={63.5} r={2.3} />
    <Coin x={52} y={68} r={2.6} />
    {/* Footlights. */}
    <path d={grid(5, 74, 6, 1, 14.5, 0, 'q0-5 4-5t4 5z')} fill={C.yellow} />
    <Line d={grid(7, 73, 6, 1, 14.5, 0, 'l1-3m1 3v-3.5m2 3.5l-1-3')} c={C.yellowDark} w={0.6} />
    <text x="21" y="32" font-size="13" font-weight="700" fill={C.cream}>♪</text>
    <text x="66" y="40" font-size="11" font-weight="700" fill={C.cream}>♫</text>
  </>
);

// ---------------------------------------------------------------------------------------------
// The town
// ---------------------------------------------------------------------------------------------

const Crate = ({ x, w, children }: { x: number; w: number; children: ComponentChildren }) => (
  <>
    {children}
    <path d={`M${x} 52h${w}v15h${-w}z`} fill={C.woodLight} />
    <path d={`M${x + w - 5} 52h5v15h-5z`} fill={C.wood} />
    <Line d={`M${x} 57h${w}M${x} 62h${w}M${x + 2.5} 52v15M${x + w - 2.5} 52v15`} c={C.woodDark} w={0.9} />
  </>
);

/** The Market. Fresh is a point of view. */
const Stall = () => (
  <>
    <Wall c="#cfe6ea" />
    <path d="M0 40V26l6-5 6 5v-7l7-6 7 6v8l5-4 6 4v13zM52 40V24l6-6 6 6v-4l5-9 5 9v6l5-4 5 4v14z" fill="#aed0d6" />
    <path d="M0 38h84v36H0z" fill="#c3d98a" />
    <path d={grid(3, 44, 11, 3, 8, 5, 'l1-2.5 1 2.5')} fill="none" stroke={C.leafDark} stroke-width="0.7" />
    <path d="M9 14h4v56H9zM71 14h4v56h-4z" fill={C.woodDark} />
    {/* Scales, and hams that have heard about them. */}
    <Line d="M42 18v8M30 27h24M42 24v3M30 27l-4 9M30 27l4 9M54 27l-4 9M54 27l4 9" c={C.ink} w={0.9} />
    <path d="M25 36h10q-1 4-5 4t-5-4zM49 36h10q-1 4-5 4t-5-4z" fill={C.yellow} />
    <circle cx="30" cy="34" r="2.6" fill={C.red} />
    <path d="M51 36v-4h6v4z" fill={C.iron} />
    <Line d="M18.5 18v4M64.5 18v3" c={C.brownDark} w={0.8} />
    <path d="M18.5 21q5 5 2.5 11-2.5 3-5 0-2.5-6 2.5-11z" fill="#c4607a" />
    <path d="M18.5 21q5 5 2.5 11-1 1.3-2.5 1.3 2-6 0-12.3z" fill="#9c4159" />
    <path d={`${scallop(64.5, 23.5, 2.3, 2.3, 5)}${scallop(63, 27.5, 2.3, 2.3, 5)}${scallop(66, 31, 2.3, 2.3, 5)}`} fill={C.paper} />
    {/* Today's stock. */}
    <path d="M6 50h72v20H6z" fill={C.wood} />
    <path d="M6 50h72v20H6z" fill="url(#t-planks)" />
    <Crate x={7} w={23}>
      {[[11, 49], [18, 48], [25, 49.5], [14.5, 45], [21.5, 44.5]].map(([x, y]) => (
        <>
          <circle cx={x} cy={y} r="4" fill={C.red} />
          <path d={`M${x! + 1} ${y! - 3.9}a4 4 0 0 1 0 7.8q2-4 0-7.8z`} fill={C.redDark} />
          <Line d={`M${x} ${y! - 3.7}q0-1.5 1.5-2`} c={C.brownDark} w={0.8} />
          <Line d={`M${x! - 2} ${y! - 1.5}l.8-1`} c={C.paper} w={0.9} />
        </>
      ))}
    </Crate>
    <Crate x={31} w={23}>
      {[[37, 47], [47.5, 47], [42, 43.5]].map(([x, y]) => (
        <>
          <path d={scallop(x!, y!, 5.5, 5, 8)} fill={C.leafLight} />
          <path d={scallop(x! + 0.8, y! + 0.5, 3.7, 3.5, 7)} fill={C.leaf} />
          <Line d={`M${x} ${y! + 4}v-6m0 3l-3-2.5m3 1.5l3-2.5`} c={C.leafDark} w={0.7} />
        </>
      ))}
    </Crate>
    <Crate x={55} w={22}>
      <path d={grid(57, 46, 5, 1, 4, 0, 'l1.7-3.5 1.7 3.5z')} fill={C.leafDark} />
      <path d={grid(56.8, 45, 5, 1, 4, 0, 'h3.8l-1.2 9h-1.4z')} fill={C.orange} />
      <Line d={grid(57.7, 47.5, 5, 1, 4, 0, 'h1.7m-1.2 2h1.3')} c={C.orangeDark} w={0.6} />
    </Crate>
    {[[13, '3'], [38, '5'], [61, '8']].map(([x, n]) => (
      <>
        <path d={`M${x} 56.5h10v7.5h-10z`} fill={C.paper} transform={`rotate(-4 ${x} 60)`} />
        <text x={+x! + 5} y="62.7" text-anchor="middle" font-size="7" font-weight="800" fill={C.ink}>{n}</text>
      </>
    ))}
    {/* The awning. */}
    <path d="M4 2h76l4 13H0z" fill={C.paper} />
    <path d="M4 2h9.5L10.5 15H0zM23 2h9.5l-1.5 13H20.5zM42 2h9.5l1.5 13H42zM61 2h9.5l3.5 13H63.5z" fill="var(--c)" />
    <path d="M0 15h10.5v3q-5.2 5-10.5 0zM20.5 15H31v3q-5.2 5-10.5 0zM42 15h11v3q-5.5 5-11 0zM63.5 15H74v3q-5.2 5-10.5 0z" fill="var(--c)" />
    <path d="M10.5 15h10v3q-5 5-10 0zM31 15h11v3q-5.5 5-11 0zM53 15h10.5v3q-5.2 5-10.5 0zM74 15h10v3q-5 5-10 0z" fill={C.paper} />
    <path d="M0 15h84v1.6H0z" fill={C.ink} fill-opacity="0.2" />
    <path d="M4 2h76l.6 2H3.4z" fill={C.ink} fill-opacity="0.12" />
  </>
);

/** The Smithy, mid-sentence. */
const Forge = () => (
  <>
    <Wall c="#8f5f4a" print="bricks" />
    <path d="M0 0h84v5H0z" fill={C.brownDark} />
    {/* The fire. */}
    <path d="M-2 62V26Q-2 11 15 11t17 15v36z" fill={C.stoneDark} />
    <Line d="M0 24l5 2M6 15l3.5 4M15 11.5v4.5M24 15l-3.5 4M31 24l-5 2M32 36h-5M32 48h-5" c={C.stoneLight} w={0.8} />
    <path d="M3 62V28Q3 16 15 16t12 12v34z" fill="#3a1a18" />
    <path d="M3 62V44q4-2 5-9 4 4 4 8 4-4 3-12 6 5 5 13 3-2 3.5-6Q27 42 27 48v14z" fill={C.red} />
    <path d="M6 62V51q3-1.5 4-6 3 3 3 6 3-3 2.5-9 4.5 4 4 10 2.5-1.5 3-4 1.5 5 1.5 9v5z" fill={C.orange} />
    <path d="M9 62v-6q3-1 3.5-4 2 2 2 4.5 2-2 2-5 3 3 3 7v3.5z" fill={C.yellowLight} />
    <path d="M-2 60h36v5H-2z" fill={C.stoneDeep} />
    {/* Tools, in the order they were last thrown. */}
    <Line d="M40 10h42" c={C.brownDark} w={2.2} />
    <Line d="M47 11v15M46 26l-3.5 8M48 26l3.5 8M47 11q-3 6 0 15M47 11q3 6 0 15" c={C.iron} w={1.5} />
    <path d="M57 14h13v6H57z" fill={C.iron} />
    <path d="M62 11h3.5v21H62z" fill={C.woodLight} />
    <Line d="M75 27q-3.5-5-1.5-9.5 1.5-2.5 4-2.5t4 2.5q2 4.5-1.5 9.5" c={C.ironLight} w={2.5} />
    <path d={grid(74.5, 18, 1, 2, 0, 4, 'h.01m5.5 0h.01')} stroke={C.ink} stroke-width="0.9" stroke-linecap="round" />
    <path d="M0 65h84v9H0z" fill={C.stoneDark} />
    <path d="M0 65h84v9H0z" fill="url(#t-stones)" />
    {/* The anvil on its stump. */}
    <path d="M71 71l13-7v-8l-13 2z" fill="url(#t-shade)" />
    <path d="M42 57h28l2 15H40z" fill={C.wood} />
    <path d="M60 57h10l2 15H60z" fill={C.woodDark} />
    <path d="M42 57h28l2 15H40z" fill="url(#t-planks)" />
    <Line d="M41.5 62h29.5" c={C.iron} w={2} />
    <path d="M28 38q9 .5 14-1h38v5q-14 .5-14.5 7.5 0 3 4 4.5v3.5H43V54q4-1.5 4-4.5Q46.5 45 40 44q-8-1-12-6z" fill="#454b57" />
    <path d="M28 38q9 .5 14-1h38v2H28.8z" fill={C.ironLight} />
    <path d="M62 39h18v3q-14 .5-14.5 7.5 0 3 4 4.5v3.5H58q6-9 4-18.5z" fill={C.ink} fill-opacity="0.45" />
    <path d="M62 39h18v3q-14 .5-14.5 7.5 0 3 4 4.5v3.5H58q6-9 4-18.5z" fill="url(#t-hatch)" />
    {/* Somebody's sword. They were told Tuesday. */}
    <path d="M36 34.5l5-2.5h31v5H41z" fill={C.orange} />
    <path d="M36 34.5l5-2.5h31v2z" fill={C.yellowLight} />
    <path d="M72 29.5h3v10h-3zM75 33h7v3.5h-7z" fill={C.brownDark} />
    <path d="M44 27l1.5-6 1.5 6 5-4-2.5 5.5 6-.5-5 3H40l-5-3.5 6 .5-3-5.5z" fill={C.yellow} />
    <path d="M45 29l1-3 1 3 2.5-1.5-1 3.5h-6l-1-3.5z" fill={C.paper} />
    <Line d="M34 24l-4-4M37 19l-2-6M55 22l4-4M33 30l-5-.5M57 28.5l4 .5" c={C.yellowLight} w={1.2} />
  </>
);

/** The Apothecary. The skull is a paperweight. */
const Physic = () => (
  <>
    <Wall c="#a9d2e4" />
    <path d="M0 0h84v74H0z" fill="url(#t-check)" fill-opacity="0.6" />
    {/* Herbs, drying or dead. */}
    <path d="M0 0h84v4H0z" fill={C.woodDark} />
    {([[10, C.leafDark], [24, C.lilac], [62, C.leaf], [76, C.pinkDark]] as const).map(([x, c]) => (
      <>
        <path d={`M${x} 6q-5 5-4.5 13l2.5-2 2 3 2-3 2.5 2q.5-8-4.5-13z`} fill={c} />
        <Line d={`M${x} 3v14M${x} 9l-2.5 5M${x} 9l2.5 5`} c={C.greenDark} w={0.7} />
        <path d={`M${x - 1.6} 6h3.2v1.7h-3.2z`} fill={C.yellow} />
      </>
    ))}
    {/* Shelves. */}
    <path d="M0 34h28v3H0zM56 34h28v3H56z" fill={C.woodDark} />
    <path d="M2 24h8v10H2zM11.5 26.5h6V34h-6zM19 23h7.5v11H19zM57.5 25.5h7V34h-7zM66 23h7v11h-7zM75 26h7.5v8H75z" fill={C.cream} />
    <path d="M2 28h8v6H2zM19 26.5h7.5V34H19z" fill={C.leaf} />
    <path d="M11.5 29h6v5h-6zM66 27h7v7h-7z" fill={C.pink} />
    <path d="M57.5 29h7v5h-7zM75 29.5h7.5V34H75z" fill={C.orange} />
    <path d="M1.5 22h9v2.5h-9zM11 24.5h7V27h-7zM18.5 21h8.5v2.5h-8.5zM57 23.5h8V26h-8zM65.5 21h8v2.5h-8zM74.5 24h8.5v2.5h-8.5z" fill={C.wood} />
    <path d="M3.5 29.5h5v2.5h-5zM20.5 28.5h4.5V31h-4.5zM67.5 28.5h4V31h-4z" fill={C.paper} />
    {/* The bench. */}
    <path d="M0 62h84v12H0z" fill={C.wood} />
    <path d="M0 62h84v3H0z" fill={C.woodLight} />
    <path d="M0 65h84v9H0z" fill="url(#t-boards)" />
    {/* Mortar, and a former patient. */}
    <Line d="M8 50l7-10" c={C.stoneDark} w={3.2} />
    <path d="M1 49h18q0 8-5 10.5l2 3.5H4l2-3.5Q1 57 1 49z" fill={C.stoneLight} />
    <path d="M13 49h6q0 8-5 10.5l2 3.5h-6q5-6 3-14z" fill={C.stone} />
    <path d="M65 56q0-8 8-8t8 8q0 3-2.5 4.5V64h-11v-3.5Q65 59 65 56z" fill={C.cream} />
    <circle cx="70" cy="56" r="2.2" fill={C.ink} />
    <circle cx="76.5" cy="56" r="2.2" fill={C.ink} />
    <Line d="M71 61v3M73.3 61v3M75.6 61v3" c={C.creamDeep} w={0.8} />
    <path d="M69 46h8v2.5h-8z" fill={C.yellowDark} />
    <path d="M71.5 46v-6h3v6z" fill={C.paper} />
    <path d="M73 40q-2.2-1.5 0-5 2.2 3.5 0 5z" fill={C.orange} />
    {/* The flask, and what's in it. */}
    <Line d="M33 62l4-9M52 62l-4-9M31 54h23" c={C.ink} w={1.8} />
    <path d="M42.5 62q-5-1.5-2.5-6.5 1.5 1.5 1.5 0 0-1.5 1.2-3 .8 2.5 2.5 3.7 2 4.3-2.7 5.8z" fill={C.orange} />
    <path d="M36.5 10h12v3h-1.5v11.5Q60 29 60 40q0 13.5-17.5 13.5T25 40q0-11 13-15.5V13h-1.5z" fill="#eaf6f8" />
    <path d="M26.3 36.5q8 3.5 16.2 0t16.2 0q1.3 2 1.3 3.5 0 13.5-17.5 13.5T25 40q0-2 1.3-3.5z" fill="#5fae58" />
    <path d="M52 37q3.5-1.5 6.7-.5 1.3 2 1.3 3.5 0 12-14 13.4Q56 47 52 37z" fill={C.green} />
    <path d="M52 37q3.5-1.5 6.7-.5 1.3 2 1.3 3.5 0 12-14 13.4Q56 47 52 37z" fill="url(#t-hatch)" />
    <Line d="M28.5 35q1.5-5 7-7.5M40 14v8" c={C.paper} w={1.7} />
    {([[33, 45, 2.4], [40, 48, 1.5], [38, 41, 1.7], [46, 43, 2.2], [42.5, 31, 1.6], [41, 24, 1.2], [44, 18, 0.9]] as const).map(([x, y, r]) => (
      <circle cx={x} cy={y} r={r} fill={C.leafLight} />
    ))}
    <path d="M36 4.5q-3 0-3 2.5t3 2.5h13q3 0 3-2.5t-3-2.5z" fill={C.paper} fill-opacity="0.9" />
    <path d={scallop(42.5, 5.5, 8, 3.2, 9)} fill={C.leafLight} />
  </>
);

/** The Bank. It's bigger on the ledger. */
const Vault = () => (
  <>
    <Wall c="#e9dcb4" />
    <Line d="M0 12h84M0 28h84M0 44h84M14 0v12M40 0v12M66 0v12M2 12v16M27 12v16M54 12v16M80 12v16M14 28v16M66 28v16M2 44v16M80 44v16" c="#cdbb87" w={0.9} />
    <path d="M0 58h84v16H0z" fill={C.cream} />
    <path d="M0 58h10l-4 8H0zM20 58h10l-1.5 8H16zM40 58h9l1 8H38.5zM60 58h10l4 8H61.5zM80 58h4v8h-2zM6 66h10l-5 8H1zM28.5 66h10l-.8 8H25.5zM50 66h11.5l1.7 8H50.5zM74 66h10v8h-6z" fill="#c9b27a" />
    <path d="M0 0h6v58H0zM78 0h6v58h-6z" fill={C.paper} />
    <Line d="M2 0v58M4 0v58M80 0v58M82 0v58" c="#cdbb87" w={0.8} />
    {/* The door. */}
    <path d="M62 60l18-9V21L64 14z" fill="url(#t-shade)" />
    <circle cx="42" cy="33" r="29.5" fill={C.iron} />
    <circle cx="42" cy="33" r="27" fill={C.ironLight} />
    <circle cx="42" cy="33" r="23" fill="#b9c4cd" />
    <path d="M51 11.8a23 23 0 0 1 0 42.4Q61 33 51 11.8z" fill="#93a0ac" />
    <path d="M51 11.8a23 23 0 0 1 0 42.4Q61 33 51 11.8z" fill="url(#t-hatch)" />
    <path
      d={Array.from({ length: 16 }, (_, i) => i * 0.3927)
        .map((a) => `M${(42 + Math.cos(a) * 25).toFixed(1)} ${(33 + Math.sin(a) * 25).toFixed(1)}h.01`)
        .join('')}
      stroke={C.ink}
      stroke-width="2.2"
      stroke-linecap="round"
    />
    <circle cx="42" cy="33" r="18.5" fill="none" stroke={C.iron} stroke-width="0.8" />
    <Line d="M24 25q3-8 10-11" c={C.paper} w={1.6} />
    <path d="M66 24h9v5h-9zM66 38h9v5h-9z" fill={C.iron} />
    {/* The wheel. */}
    <Line d="M42 33V18.5M42 33l12.6-7.3M42 33l12.6 7.3M42 33v14.5M42 33l-12.6 7.3M42 33l-12.6-7.3" c={C.yellowDark} w={3} />
    <circle cx="42" cy="33" r="11" fill="none" stroke={C.yellow} stroke-width="3" />
    {[[42, 17], [55.9, 25], [55.9, 41], [42, 49], [28.1, 41], [28.1, 25]].map(([x, y]) => (
      <circle cx={x} cy={y} r="2.4" fill={C.yellow} />
    ))}
    <circle cx="42" cy="33" r="5" fill={C.yellowDark} />
    <circle cx="41.3" cy="32.3" r="3.6" fill={C.yellow} />
    <path d="M42 30.3a1.5 1.5 0 0 1 .8 2.7l.6 2.6h-2.8l.6-2.6a1.5 1.5 0 0 1 .8-2.7z" fill={C.ink} />
    {/* Gold that didn't fit. */}
    {[[2, 70], [15, 70], [8.5, 64]].map(([x, y]) => (
      <>
        <path d={`M${x} ${y}l2.5-6h9l2.5 6z`} fill={C.yellow} />
        <path d={`M${x! + 10} ${y! - 6}h1.5l2.5 6h-3z`} fill={C.yellowDark} />
        <Line d={`M${x! + 4} ${y! - 3}h5`} c={C.yellowDark} w={0.9} />
      </>
    ))}
    <path d="M60 71q-3-9 5-13l-2-4.5h10L71 58q8 4 5 13z" fill="#cf9a63" />
    <path d="M71 58q8 4 5 13h-7q4-7 2-13z" fill={C.wood} />
    <Line d="M63.5 57.7h9" c={C.redDark} w={1.7} />
    <Line d="M68 62.5v5M66.2 63.5h3.6M66.2 66.5h3.6" c={C.brownDark} w={1.2} />
    <Coin x={54} y={70} />
    <Coin x={56.5} y={67.5} r={2.8} />
  </>
);

// ---------------------------------------------------------------------------------------------
// Rooms with somebody in them
// ---------------------------------------------------------------------------------------------

/** The guild hall, for whoever is up for hire. */
const Hall = () => (
  <>
    <Wall c="#cfd6dc" print="stones" />
    <path d="M0 0h84v5H0z" fill={C.woodDark} />
    <path d="M0 60h84v14H0z" fill={C.woodLight} />
    <path d="M0 60h84v14H0z" fill="url(#t-boards)" />
    <path d="M0 58h84v2.5H0z" fill={C.stoneDark} />
    {[3, 62].map((x) => (
      <>
        <path d={`M${x} 5h19v36l-9.5-6-9.5 6z`} fill="var(--c)" />
        <path d={`M${x + 13} 5h6v36l-6-4z`} fill={C.ink} fill-opacity="0.18" />
        <Line d={`M${x + 1.7} 6v32l7.8-5 7.8 5V6`} c={C.yellow} w={1} />
        <Line d={`M${x - 1} 5.5h21`} c={C.yellowDark} w={2} />
        <Line d={`M${x + 5} 12l9 11M${x + 14} 12l-9 11M${x + 4} 20l3.5 3.5M${x + 15} 20l-3.5 3.5`} c={C.ink} w={1.5} />
        <path d={`M${x + 7.3} 27h4.4l-2.2 3.5z`} fill={C.yellow} />
      </>
    ))}
    {/* A rack of other people's weapons. */}
    <Line d="M4 60V42M8 60V40M76 60V41M80 60V43" c={C.brown} w={1.5} />
    <path d="M4 38l2 4H2zM8 35.5l2.2 5H5.8zM76 36l3 5h-6z" fill={C.iron} />
    <path d="M77 42q6-1 5 5-4-.5-5-2z" fill={C.iron} />
    <Line d="M1 50h11M72 50h11" c={C.woodDark} w={1.7} />
    <ellipse cx="42" cy="67" rx="26" ry="4" fill={C.ink} fill-opacity="0.16" />
  </>
);

/** Floor one: the Cellar. */
const Cellar = () => (
  <>
    <Wall c="#c98f6d" print="bricks" />
    <path d="M0 60V22Q0 4 18 4t18 18v38z" fill="#7a4e3c" />
    <Line d="M36 60V22Q36 4 18 4T0 22" c={C.stoneLight} w={2.2} />
    <path d="M0 58h84v16H0z" fill={C.stoneDark} />
    <path d="M0 58h84v16H0z" fill="url(#t-stones)" />
    {[[10, 50], [26, 50], [18, 36]].map(([x, y]) => (
      <>
        <circle cx={x} cy={y} r="8.3" fill={C.ironLight} />
        <circle cx={x} cy={y} r="7" fill={C.woodLight} />
        <Line d={`M${x! - 3.5} ${y! - 5.5}v11M${x} ${y! - 6.5}v13M${x! + 3.5} ${y! - 5.5}v11`} c={C.woodDark} w={0.7} />
        <circle cx={x} cy={y! + 2.5} r="1.5" fill={C.brownDark} />
      </>
    ))}
    {/* A web, long vacant. */}
    <Line d="M84 0L62 0M84 0L66 14M84 0v22M66 0q1 5 4.5 10.5 6 1.5 13.5 1.5M72 0q0 3 2.5 7 4 1 9.5 1M78 0q.5 2 1.5 3.7 2 .5 4.5.5" c={C.paper} w={0.6} o={0.85} />
    <Line d="M46 0v13" c={C.ink} w={1} />
    <path d="M41 17l5-4 5 4z" fill={C.ink} />
    <path d="M42 17h8l1 7H41z" fill={C.yellowLight} />
    <circle cx="46" cy="20" r="11" fill={C.yellowLight} fill-opacity="0.25" />
    <path d="M62 60V42h18v18z" fill={C.wood} />
    <path d="M62 60V42h18v18z" fill="url(#t-boards)" />
    <Line d="M62 42l18 18M80 42L62 60M62 42h18v18H62z" c={C.woodDark} w={1.5} />
    <path d="M64 42q0-7 7-7t7 7z" fill={C.yellow} />
    <Line d="M68 39h.01M73 38h.01M71 41h.01" c={C.yellowDark} w={1.6} />
  </>
);

/** Floor two: the Mushroom Flats. Damp, but sociable. */
const Cave = () => (
  <>
    <Wall c="#5aa287" />
    <path d="M0 0h84v10l-5 9-4-10-6 14-5-14-7 7-5-8-8 9-5-9-7 15-6-15-6 8-5-7-6 14-5-8-4 4z" fill={C.greenDark} />
    <path d="M0 74V34q8 4 10 14t14 12h40q8-4 10-15t10-13v42z" fill="#3b7d66" />
    <path d="M0 74V34q8 4 10 14t14 12h40q8-4 10-15t10-13v42z" fill="url(#t-dots)" />
    {/* Front doors. */}
    <path d="M2 58v-9q0-3.5 3.5-3.5T9 49v9zM75 58v-9q0-3.5 3.5-3.5T82 49v9z" fill={C.brown} />
    <Panes d="M12.5 55.5v-4h4v4zM68 55.5v-4h4v4zM3 41v-4h3.5v4zM78 40v-4h3.5v4z" />
    <Line d="M7.5 53.5h.01M76.5 53.5h.01" c={C.yellow} w={1.5} />
    {/* The neighbours. */}
    {([[14, 72, 1, C.pink], [71, 72, 1.2, C.orange], [25, 73, 0.6, C.yellow], [61, 73.5, 0.6, C.pink], [30, 25, 0.5, C.yellowLight], [57, 23, 0.6, C.lilac]] as const).map(([x, y, s, c]) => (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <circle cy="-11" r="13" fill={c} fill-opacity="0.22" />
        <path d="M-2.5 0q-.5-5 .5-9h4q1 4 .5 9z" fill={C.cream} />
        <path d="M-9-8.5q.5-10 9-10t9 10q-9 3-18 0z" fill={c} />
        <path d="M2-18.3q6.5 1.3 7 9.8-3 1-6 1.3 2-5-1-11.1z" fill={C.ink} fill-opacity="0.2" />
        <path d="M-5-13.5h.01M-.5-15.5h.01M4-12.5h.01M-1-10.5h.01" stroke={C.paper} stroke-width="2.6" stroke-linecap="round" />
      </g>
    ))}
    <path d={flecks(42, 30, 24, 18, 14, 'h.01')} stroke={C.yellowLight} stroke-width="1.2" stroke-linecap="round" stroke-opacity="0.8" />
  </>
);

/** Floor three: the Crypt. Quiet tenants, long leases. */
const Tomb = () => (
  <>
    <Wall c="#7f8cc4" print="stones" />
    <path d="M5 60V26Q5 8 16 8t11 18v34zM57 60V26Q57 8 68 8t11 18v34z" fill="#3c4478" />
    <Line d="M5 60V26Q5 8 16 8t11 18v34M57 60V26Q57 8 68 8t11 18v34" c="#c8cfee" w={1.7} />
    {/* Two of the long leases. */}
    {[16, 68].map((x) => (
      <>
        <path d={`M${x - 4} 60l-3.5-26 3-8h9l3 8L${x + 4} 60z`} fill={C.brown} />
        <path d={`M${x + 2} 26h2.5l3 8L${x + 4} 60h-3z`} fill={C.brownDark} />
        <Line d={`M${x} 31v13M${x - 3.5} 35.5h7`} c={C.yellow} w={1.4} />
      </>
    ))}
    <path d="M0 60h84v14H0z" fill="#5a659f" />
    <path d="M0 60h84v14H0z" fill="url(#t-stones)" />
    <path d="M0 58h84v2.5H0z" fill="#c8cfee" />
    {([[27.5, 5.5, 0.62], [57, 9, 0.5], [44, 3.5, 0.4]] as const).map(([x, y, size]) => (
      <g transform={`translate(${x} ${y}) scale(${size})`}>
        <path d="M0 3q-3-4-6-2-1-3-7-3 3 2 3 5 3-1 4 2 2-1.5 3 1h6q1-2.5 3-1 1-3 4-2 0-3 3-5-6 0-7 3-3-2-6 2z" fill={C.ink} />
        <Line d="M-1.5 4.5h.01M1.5 4.5h.01" c={C.yellow} w={1.2} />
      </g>
    ))}
    {([[28.5, 8], [32, 5], [52.5, 5], [56, 9]] as const).map(([x, h]) => (
      <>
        <path d={`M${x - 1.7} 60v${-h}h3.4v${h}z`} fill={C.cream} />
        <path d={`M${x} ${59.5 - h}q-2-1.5 0-4.5 2 3 0 4.5z`} fill={C.orange} />
      </>
    ))}
    <path d="M2 71q0-9 5.5-9t5.5 9zM71 72q0-10 5.5-10T82 72z" fill={C.stoneLight} />
    <Line d="M5 66h5M5 68.5h5M74 66h5M74 68.5h5" c={C.stoneDark} w={0.9} />
  </>
);

/** Floor four: the Boiler Room. Heating is included. That's the complaint. */
const Boiler = () => (
  <>
    <Wall c="#a8513a" print="bricks" />
    <path d="M0 40h84v34H0z" fill={C.orange} fill-opacity="0.25" />
    <Line d="M-1 8h26v50M85 14H64v44M85 24H71v34" c={C.brownDark} w={7} />
    <Line d="M-1 8h26v50M85 14H64v44M85 24H71v34" c="#d9925a" w={4.6} />
    <Line d="M-1 6.8h24M23.8 12v44M66 12.7h18M62.8 18v38" c="#f3c39a" w={1} />
    <path d="M20.5 17h9v4h-9zM20.5 42h9v4h-9zM59.5 30h9v4h-9zM7 4h4v8.5H7z" fill={C.brownDark} />
    {/* A gauge, in the red since installation. */}
    <circle cx="10" cy="26" r="8.5" fill={C.yellowDark} />
    <circle cx="10" cy="26" r="6.8" fill={C.paper} />
    <path d="M10 26l6.3-2.5a6.8 6.8 0 0 1-1.5 7.3z" fill={C.red} />
    <Line d="M10 26l5 1.5M5 23l1 .5M7 20.5l.7 1M10 19.7v1.2M13 20.5l-.7 1" w={1} />
    <Line d="M10 17v-6" c={C.brownDark} w={2.5} />
    <circle cx="76" cy="38" r="6.5" fill="none" stroke={C.red} stroke-width="2.4" />
    <Line d="M76 31.5v13M69.5 38h13" c={C.red} w={1.7} />
    <path d="M0 58h84v16H0z" fill={C.ironDark} />
    <path d="M0 58h84v16H0z" fill="url(#t-check)" />
    <path d="M0 57h84v2.2H0z" fill={C.ironLight} />
    <path d={`${scallop(8, 69, 8, 5.5, 7)}${scallop(77, 70, 7, 5, 7)}`} fill={C.ink} />
    <Line d="M5 67l2-1.5M10 69l2-1M75 68l2-1.5M79 70.5l1.5-1" c={C.orange} w={1.3} />
    <path d={`${scallop(34, 9, 5, 3.5, 7)}${scallop(43, 5.5, 6.5, 4.5, 8)}${scallop(53, 9, 4, 3, 6)}`} fill={C.paper} fill-opacity="0.75" />
  </>
);

/** Floor five: the Waterfront. Every room has a sea view, and some have the sea. */
const Dock = () => (
  <>
    <Wall c="#4fa0b3" />
    <path d="M0 0h84v16q-4 6-9 1-4 8-9 2-4 7-8 1-5 6-9-1-4 5-9 0-5 8-10 1-5 6-9-1-4 7-9 1-5 5-12 0z" fill={C.tealDark} />
    <circle cx="60" cy="27" r="6" fill={C.yellowLight} />
    <path d="M57 41h6l1.5 14h-9z" fill={C.yellowLight} fill-opacity="0.5" />
    <path d="M0 40h84v34H0z" fill={C.river} />
    <path d="M0 40h84v34H0z" fill="url(#t-ripple)" />
    <path d="M55 41h11M54 45h13M56 49h9" stroke={C.yellowLight} stroke-width="1.3" stroke-linecap="round" />
    {/* A boat, and its mooring fees. */}
    <path d="M70 26v16" stroke={C.brownDark} stroke-width="1.3" />
    <path d="M71 26q8 4 9 13h-9z" fill={C.cream} />
    <path d="M64 41h20v2q-2 5-6 5H68q-3 0-4-7z" fill={C.red} />
    <Line d="M64.5 43.5H84" c={C.cream} w={1} />
    {/* The pier. */}
    <path d="M4 40h4v28H4zM18 40h4v28h-4z" fill={C.brownDark} />
    <path d="M0 43h28v6H0z" fill={C.woodLight} />
    <path d="M0 46h28v3H0z" fill={C.wood} />
    <Line d="M6 43v6M12 43v6M18 43v6M24 43v6" c={C.brownDark} w={0.8} />
    <path d="M5 36h2.5v7H5z" fill={C.iron} />
    <path d="M2 32h8v5H2z" fill={C.red} />
    <Line d="M10 34.5h.01" c={C.cream} w={1.3} />
    <path d="M12 43v-6h10v6z" fill={C.wood} />
    <Line d="M12 40h10M17 37v6" c={C.brownDark} w={0.8} />
    <Line d="M20 43q4 12 1.5 16" c={C.creamDark} w={1.1} />
  </>
);

/** Floor six: the Penthouse, which is at the bottom. */
const Suite = () => (
  <>
    <Wall c="#7a4a93" />
    <Line d={grid(4, 4, 9, 6, 10, 10, 'q3 2 0 5-3-3 0-5m0 5v2')} c="#a06cb9" w={0.9} />
    {/* A view of what it's under. */}
    <path d="M24 54V22Q24 5 42 5t18 17v32z" fill={C.yellow} />
    <path d="M26.5 54V22Q26.5 7.5 42 7.5T57.5 22v32z" fill="#2b3966" />
    <circle cx="51" cy="17" r="3.5" fill={C.yellowLight} />
    <path d={flecks(41, 22, 13, 12, 12, 'h.01')} stroke={C.paper} stroke-width="1" stroke-linecap="round" />
    <Line d="M42 7.5V54M26.5 24h31M26.5 39h31" c={C.yellow} w={1.1} />
    {/* Velvet. */}
    <path d="M12 2h17q-1 26-13 32 3 12-1 25H8zM72 2H55q1 26 13 32-3 12 1 25h7z" fill={C.red} />
    <path d="M23 2h6q-1 26-13 32 9-14 7-32zM76 59h-7q-4-13-1-25 5 3 8 2z" fill={C.redDark} />
    <Line d="M16 4q0 18-3 28M20 4q0 16-4 26M13 38v20M68 4q0 18 3 28M64 4q0 16 4 26M72 38v20" c={C.redDeep} w={0.8} />
    <Line d="M8 34l9 1M67 35l9-1" c={C.yellow} w={2.4} />
    <path d="M7 0h70v4H7z" fill={C.yellowDark} />
    <path d="M0 58h84v16H0z" fill={C.cream} />
    <path d="M0 58h9l-4 8H0zM18 58h9l-2 8H15zM36 58h10v8H35zM56 58h9l3 8H57zM74 58h10l-1 8h-6zM5 66h10l-4 8H0zM25 66h10l-1 8H22zM46 66h11l2 8H46zM68 66h9l5 8H71z" fill={C.ink} />
    {/* The deposit. */}
    <path d="M2 60V47h16v13z" fill={C.brown} />
    <path d="M1 47q0-7 9-7t9 7z" fill={C.woodDark} />
    <Line d="M2 51h16M5.5 41v19M14.5 41v19" c={C.yellow} w={1.3} />
    <path d="M65 60q0-10 8.5-10T82 60z" fill={C.yellow} />
    <Line d="M69 57h.01M74 54h.01M78 57.5h.01M72.5 58h.01" c={C.yellowDark} w={1.8} />
  </>
);

const SCENES: Record<SceneId, () => ComponentChildren> = {
  mug: Tap,
  pot: Stew,
  bed: Rooms,
  lute: Stage,
  stall: Stall,
  anvil: Forge,
  flask: Physic,
  vault: Vault,
  hall: Hall,
  cellar: Cellar,
  cave: Cave,
  tomb: Tomb,
  boiler: Boiler,
  dock: Dock,
  suite: Suite,
};

/** Fills whatever it's put in, losing a little off the sides if it has to. */
export const Scene = still<{ id: SceneId }>(({ id }) => {
  const Picture = SCENES[id];
  return (
    <svg class="scene" viewBox="0 0 84 74" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <Picture />
    </svg>
  );
});
