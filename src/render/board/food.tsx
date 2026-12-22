/** Supper, at each stage of becoming supper. */
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { flecks, grid, scallop } from '../art/strokes';
import type { WorksProps } from './homes';
import { At, BarnDoor, Barrel, Cart, Cask, Chimney, Crate, Door, Fence, Gable, Haystack, Lantern, Logs, Pane, Roof, SNOW, SNOW_SHADE, Sack, Sign, Spire, Wall } from './parts';
import { Shade } from './pieces';

// ---------------------------------------------------------------------------------------------
// The farm
// ---------------------------------------------------------------------------------------------

/** Only one of these shows at a time: the board says which season it is. */
const IN = {
  spring: 'visibility:var(--spring,hidden)',
  summer: 'visibility:var(--summer,visible)',
  autumn: 'visibility:var(--autumn,hidden)',
  winter: 'visibility:var(--winter,hidden)',
};

const LEFT = 'M-30.5 6.2-24.5-13H-1.4L-7.4 6.2z';
const RIGHT = 'M30.5 6.2 24.5-13H1.4L7.4 6.2z';

/** One field, all year round. Drawn for the left-hand side; the other is the same in the mirror. */
const Field = ({ path }: { path: string }) => {
  const rows = (mark: string, y = 4.9): string => grid(-28.4, y, 9, 8, 2.45, -2.3, mark, 0.72);
  const furrows = Array.from({ length: 9 }, (_, i) => `M${-29.4 + i * 0.68} ${5.4 - i * 2.2}q5.6.9 11.2 0t11 0`).join('');
  return (
    <>
      <path d={path} fill="#a06d45" />
      <Line d={furrows} c={C.brown} w={0.75} o={0.75} />
      <g style={IN.spring}>
        <Line d={rows('v-1.4m0 .7l-.8-.7m.8.7l.8-.7')} c={C.leafLight} w={0.6} />
      </g>
      <g style={IN.summer}>
        <path d={path} fill="#b7bb4d" />
        <Line d={rows('v-2.5')} c="#7f9a37" w={0.75} />
        <Line d={rows('m.9-1v-2.2m0 1l-.7-.8m.7.8l.7-.8')} c="#e6e08a" w={0.45} />
      </g>
      <g style={IN.autumn}>
        <path d={path} fill="#e8ab37" />
        <Line d={rows('v-2.6')} c={C.yellowDark} w={0.7} />
        <Line d={rows('m0-2.4v-1.3m0 1l-.9-.9m.9.9l.9-.9')} c="#fdeab0" w={0.55} />
      </g>
      <g style={IN.winter}>
        <path d={path} fill={C.paper} fill-opacity="0.45" />
        <Line d={furrows} c={C.paper} w={1.1} />
      </g>
    </>
  );
};

/** Sheaves, standing about in threes. */
const Stook = ({ x, y }: { x: number; y: number }) => (
  <>
    <path d={`M${x - 2.6} ${y}l1.9-5.4-1.5-2.2 2.2.9 2.2-.9-1.5 2.2L${x + 2.6} ${y}z`} fill="#f0bd4d" />
    <path d={`M${x + 0.3} ${y}l.4-5.4 1.5-2.2-1.5 2.2L${x + 2.6} ${y}z`} fill={C.yellowDark} />
    <Line d={`M${x - 1} ${y - 4.4}h2`} c={C.brown} w={0.6} />
  </>
);

/** Most of a year's supper, in rows. */
export const Farm = ({ level }: WorksProps) => (
  <>
    {level >= 3 ? (
      <At x={1} y={-13.4}>
        <Shade w={14} h={18} />
        <Wall x={-13} w={18} h={9} side={8} c={C.red} d={C.redDark} print="planks" />
        <Roof l={-15.5} a={-10} b={9} r={15.5} e={-8.6} t={-19.5} c={C.iron} print="boards" />
        <path d="M-6.5-8.7v-3.8l3.8-4.6 3.8 4.6v3.8z" fill={C.red} />
        <Gable l={-8.3} m={-2.7} r={2.9} e={-11.4} t={-18.6} w={1.8} c={C.ironDark} />
        <path d="M-4.2-9.4v-3.4h3v3.4z" fill={C.ink} />
        <path d="M-4.2-9.4q1.5-2 3 0z" fill={C.yellow} />
        <BarnDoor x={-6} w={6.6} h={7} c={C.redDeep} />
        <Pane x={7.4} y={-6.4} w={2.6} h={2.6} />
      </At>
    ) : (
      <At x={0} y={-13.4}>
        <Shade w={10} h={14} />
        <Wall x={-9.5} w={12} h={7.6} side={6} c={C.wood} d={C.woodDark} print="planks" />
        <Roof l={-12} a={-7} b={6} r={11.5} e={-7.2} t={-16} c="#d6a043" print="thatch" />
        <BarnDoor x={-6.6} w={5.4} h={5.8} />
        <path d="M3.8-2v-3h2.4v3z" fill={C.ink} />
      </At>
    )}
    <Haystack x={18} y={-13} s={0.82} />
    <path d="M-7.4 7.4-1.4-13h2.8L7.4 7.4z" fill="#d9b47c" />
    <Line d="M-4.6 6.6l3-11.4M4.6 6.6l-3-11.4M-1 3h2M-.6-3H1M-1.4 5.8h1.6" c="#b98e5c" w={0.6} />
    <Field path={LEFT} />
    {level >= 2 ? (
      <g transform="scale(-1 1)">
        <Field path={LEFT} />
      </g>
    ) : (
      <>
        {/* The other half, resting. The scarecrow is not. */}
        <path d={RIGHT} fill="#a9bd63" />
        <Line d={grid(10, 4.4, 8, 6, 2.6, -3, 'l-.6-1.8m1 1.8l.3-2.2', -0.9)} c={C.leafDark} w={0.5} />
        <Line d={flecks(18, -3, 10, 7, 13, 'h.01')} c={C.paper} w={1.1} />
      </>
    )}
    <Fence x={-30.4} y={7.6} n={7} dx={3.3} />
    <Fence x={7.4} y={7.6} n={7} dx={3.3} />
    <At x={level >= 2 ? 22 : 17} y={1}>
      <Shade w={1.5} h={12} />
      <Line d="M0 .4V-9M-6-8.3 6-7.7" c={C.woodDark} w={0.9} />
      <path d="M-5-9.5 5-9l.3 2.2-2.8-.1.4 4.6h-5.6l.3-4.7-2.8-.1z" fill={C.teal} />
      <path d="M.4-9.2 5-9l.3 2.2-2.8-.1.4 4.6H1z" fill={C.ink} fill-opacity="0.3" />
      <path d="M-1.5-6.3h1.7v1.7h-1.7z" fill={C.red} />
      <circle cy="-11.1" r="2" fill={C.creamDark} />
      <path d="M-3.6-12.1h7.2l-.8-.9H1.6L1-15.6h-2.4l-.5 2.6h-1.3z" fill={C.woodDark} />
      <Line d="M-.8-11.2h.01M.8-11.2h.01M-.7-10h1.4M-5.4-9.5l-1.3-.9M-5.4-8.3h-1.5M5.4-9l1.3-.8M5.4-7.8h1.5" w={0.45} />
      <path d="M3.9-9.9q.2-1.8 1.8-1.9l1.3.7-1 .4q.1 1.2-1.3 1.3z" fill={C.ink} />
    </At>
    <g style={IN.autumn}>
      <Stook x={-24} y={4.4} />
      <Stook x={-18.6} y={5} />
      <Stook x={-13} y={4.2} />
    </g>
    {level >= 3 && (
      <At x={-16} y={-3.5} s={0.85}>
        <Line d="M-6.4-2.6V.2M-4.6-2.6V.2M0-2.6V.2M1.6-2.6V.2" c={C.ink} w={0.9} />
        <path d="M-7.6-6.6q5.4-1.5 9.6-.2 1.4 2.5 0 5h-9q-1.4-2.4-.6-4.8z" fill={C.brown} />
        <path d="M-2.6-7.2q2.6-.2 4.6.4 1.4 2.5 0 5h-4z" fill={C.brownDark} />
        <path d="M-10.6-6.4q.4-1.7 2.2-1.6l1.6 1.2-.6 2.6-2.4.2z" fill={C.brown} />
        <Line d="M-10-7.8l-1.2-1.3M-8.3-8l.4-1.5" c={C.cream} w={0.7} />
        <Line d="M2-4.6h5.6l2.8 4.4M7.6-4.6l3-2.8M10.4-.2l2.2-.6" c={C.woodDark} w={0.95} />
      </At>
    )}
  </>
);

// ---------------------------------------------------------------------------------------------
// The fishery
// ---------------------------------------------------------------------------------------------

const Fish = ({ x, y }: { x: number; y: number }) => (
  <>
    <path d={`M${x} ${y}q1.5 1.9 0 5.2q-1.5-3.3 0-5.2z`} fill={C.ironLight} />
    <path d={`M${x} ${y}q1.5 1.9 0 5.2z`} fill={C.iron} />
    <Line d={`M${x - 1} ${y + 6.1}l1-1.1 1 1.1`} c={C.iron} w={0.7} />
  </>
);

/** Food straight away. Smells of it, too. */
export const Fishery = ({ level }: WorksProps) => (
  <>
    <Shade w={14} h={20} />
    {level >= 2 && (
      <At x={17} y={-3}>
        {/* The smokehouse. */}
        <Wall x={-5} w={7} h={13} side={4} c="#5d4a40" d={C.brownDark} print="planks" />
        <Roof l={-7} a={-3} b={3} r={8} e={-12.6} t={-20} c={C.woodDark} print="boards" side={3} />
        <path d="M-1.4-20h3v-2.6h-3z" fill={C.ironDark} />
        <Door x={-3.6} w={3.6} h={6.6} round={false} step={false} />
        <Line d="M-3.4-9h5M-3.4-10.4h5" c={C.orange} w={0.6} />
      </At>
    )}
    {/* The hut, up on legs, for the days the mere comes to it. */}
    <Line d="M-15 1.4v-5M-8.6 1.4v-5M-2 1.4v-5M4 .4v-4.4M8.6 0v-4" c={C.brownDark} w={1.5} />
    <Wall x={-16} y={-3.4} w={19} h={9.6} side={7} c="#cfe0dc" d="#9dbbb8" print="boards" />
    <path d="M-17.4-3.6H11v1.6H-17.4z" fill={C.woodLight} />
    <path d="M3-3.6h8v1.6H3z" fill={C.wood} />
    <Line d="M-15.4-3.6v-9.4M2.8-3.6v-9.4M9.6-3.6v-9.4" c={C.tealDark} w={1.1} />
    <Roof l={-19} a={-12} b={5} r={13} e={-12.4} t={-23} c={C.teal} print="tiles" />
    <Chimney x={-11} y={-20} w={3} h={5.6} />
    <Pane x={-13.4} y={-10} w={3.8} h={3.4} />
    <Door x={-6.4} y={-3.4} w={4} h={7} c={C.redDark} step={false} />
    <Pane x={5} y={-9.6} w={2.6} h={3} c={C.yellowDark} />
    <Line d="M-6.8-3.4l-1.6 4.6M-2.2-3.4l1.6 4.6M-7.2-2h5.4M-7.8-.4h6.6" c={C.woodDark} w={0.8} />
    {/* A net, and the glass floats nobody has ever seen float. */}
    <path d="M-.6-12.2Q4-8.4 10-12L10.6-4Q5-1.6-.4-4z" fill="none" stroke={C.brownDark} stroke-width="0.4" stroke-opacity="0.75" />
    <Line d="M1-11.2 1.2-3.2M3-10.6V-2.8M5-10.4V-2.8M7-10.8 7.4-3M9-11.4l.4 7.8M-.6-10Q4-6.6 10.2-10M-.5-7.6Q4-4.6 10.4-7.8M-.4-5.6Q4-3 10.5-5.8" c={C.brownDark} w={0.35} o={0.7} />
    <circle cx="1.4" cy="-11.4" r="1.1" fill={C.tealLight} />
    <circle cx="5.4" cy="-10.6" r="1.1" fill={C.orange} />
    <circle cx="9" cy="-11.6" r="1.1" fill={C.tealLight} />
    {/* The rack. */}
    <At x={-19} y={8}>
      <Shade w={6} h={8} />
      <Line d="M-7.6.4l1.5-10M-4.4.4l-1.6-10M5 .4l1.5-10M8.2.4l-1.6-10M-6.6-8.6H7" c={C.woodDark} w={0.85} />
      {[-4.4, -1.6, 1.2, 4].map((x) => (
        <Fish key={x} x={x} y={-8.4} />
      ))}
    </At>
    {level >= 3 && (
      <At x={-25} y={-3.4} s={0.9}>
        <Line d="M-6.6.4l1.5-10M7.2.4l-1.6-10M-5.6-8.6H6" c={C.woodDark} w={0.85} />
        {[-3.4, -0.6, 2.2].map((x) => (
          <Fish key={x} x={x} y={-8.4} />
        ))}
      </At>
    )}
    {/* The fleet. */}
    <At x={12} y={7.4}>
      <path d="M-12-3.4q11 2.6 23-.8-1.6 5.4-6 6.2-7 .8-12 0-3.8-1-5-5.4z" fill={C.red} />
      <path d="M2-2q4.4-.5 9-2.2-1.6 5.4-6 6.2l-4 .3q2.2-2 1-4.3z" fill={C.redDark} />
      <path d="M-12-3.4q11 2.6 23-.8l-.5 1.6q-11 3-22 .9z" fill={C.cream} />
      <Line d="M-6-2.4l1-2.2M3-2.4l1-2.2M-9 .4 6.4-5.6" c={C.woodDark} w={0.9} />
      <path d="M6-6.4l3.4-1.4.5 1.2-3.4 1.4z" fill={C.woodLight} />
      {level >= 3 && (
        <>
          <Line d="M-.5-2v-19" c={C.brownDark} w={1.1} />
          <path d="M.3-20.4q8 6 8.6 15.4H.3z" fill={C.cream} />
          <path d="M.3-20.4q8 6 8.6 15.4H5Q5-14 .3-20.4z" fill={C.creamDark} />
          <path d="M-1.2-18.6v13h-6.4q1.8-7.8 6.4-13z" fill={C.cream} />
          <path d="M-.5-21l-4 1.2 4 1.2z" fill={C.red} />
        </>
      )}
    </At>
    <Barrel x={-6} y={8} s={0.86} />
    <At x={-0.6} y={8.4}>
      <path d="M-3.4 0l-.8-3.8h8.4L3.4 0z" fill={C.woodLight} />
      <Line d="M-3.8-2.6h7.6M-3.5-1.2h7M-1.6-3.8l.3 3.8M1.6-3.8l-.3 3.8" c={C.wood} w={0.45} />
      <path d="M-3.4-3.8q.6-1.8 2-1l1.4-1 1 1.2q1.6-.8 2.4.8z" fill={C.ironLight} />
      <Line d="M-1.8-4.4h.01M1.8-4.4h.01" c={C.ink} w={0.6} />
    </At>
  </>
);

// ---------------------------------------------------------------------------------------------
// The mill
// ---------------------------------------------------------------------------------------------

/** Where the sails turn. They're drawn with the things that move. */
export const HUB_OF_MILL: readonly [number, number] = [0, -31.5];

export const Sails = () => (
  <>
    {[0, 90, 180, 270].map((a) => (
      <g key={a} transform={`rotate(${a})`}>
        <path d="M-.7 0v-20.5H.7V0z" fill={C.brownDark} />
        <path d="M.7-4.4h5.2V-20H.7z" fill={C.paper} />
        <path d="M4-4.4h1.9V-20H4z" fill={C.creamDark} />
        <Line d="M.7-7.4h5.2M.7-10.5h5.2M.7-13.6h5.2M.7-16.8h5.2M3.3-4.4V-20M.7-4.4h5.2V-20H.7" c={C.creamDeep} w={0.5} />
      </g>
    ))}
    <circle r="2" fill={C.ironDark} />
    <circle cx="-.4" cy="-.4" r="0.9" fill={C.ironLight} />
  </>
);

/** One mill keeps up with several farms, and is heard by all of them. */
export const Mill = ({ level }: WorksProps) => (
  <>
    <Shade w={11} h={34} />
    {level >= 2 && (
      <>
        <Wall x={6} w={12} h={8} side={6} c={C.woodLight} d={C.wood} print="planks" />
        <Roof l={5} a={9} b={20} r={26} e={-7.6} t={-15} c="#a5522f" side={4} />
        <BarnDoor x={10.6} w={5} h={5.4} />
      </>
    )}
    {level >= 3 && (
      <>
        <Wall x={-25} w={13} h={7} side={4} c={C.woodLight} d={C.wood} print="planks" />
        <Roof l={-27} a={-22} b={-11} r={-6} e={-6.6} t={-13.5} c="#a5522f" side={4} />
        <Pane x={-21} y={-5} w={3.4} h={2.6} />
      </>
    )}
    <path d="M-10.5.6-6.7-27H6.7L10.5.6z" fill={C.cream} />
    <path d="M2.4.6 2.6-27h4.1L10.5.6z" fill={C.creamDark} />
    <path d="M-10.5.6-6.7-27H6.7L10.5.6z" fill="url(#t-bricks)" fill-opacity="0.75" />
    <path d="M-10.5.6-9.8-4.6H9.8l.7 5.2z" fill={C.stone} />
    <path d="M-10.5.6-9.8-4.6H9.8l.7 5.2z" fill="url(#t-stones)" />
    {/* The cap. */}
    <path d="M-8-26.6Q-7.4-37 .6-37.4 8-36.6 8.4-26.6z" fill="var(--roof,#d8432b)" />
    <path d="M.6-37.4Q8-36.6 8.4-26.6H2.6Q3.4-33 .6-37.4z" fill={C.ink} fill-opacity="0.28" />
    <path d="M-8-26.6Q-7.4-37 .6-37.4 8-36.6 8.4-26.6z" fill="url(#t-tiles)" />
    <g style={SNOW}>
      <path d="M-6.4-32Q-4-37.8.6-38.2q5 .5 6.6 5.6-1.6 1.6-2.8.2-1.4 1.6-2.7 0-1.4 1.8-2.8.2-1.3 1.6-2.5.2-1.4 1-2.8 0z" fill={C.paper} />
      <path d="M2.8-37.4q3.4 1 4.4 4.8-1 1-1.8.6-.4-3.4-2.6-5.4z" fill={SNOW_SHADE} />
    </g>
    <path d="M-8.6-27.4H9v1.5H-8.6z" fill={C.brownDark} />
    <path d="M.6-37.4v-3" stroke={C.brownDark} stroke-width="0.8" />
    <path d="M.6-40.6l3.6 1-3.6 1.1z" fill={C.yellow} />
    {/* The gallery, for shouting from. */}
    <path d="M-11.6-12H11.6v1.7H-11.6z" fill={C.wood} />
    <path d="M4.6-12h7v1.7h-7z" fill={C.woodDark} />
    <Line d="M-11.2-12v-3.6M-7.6-12v-3.6M-3.8-12v-3.6M0-12v-3.6M3.8-12v-3.6M7.6-12v-3.6M11.2-12v-3.6M-11.6-15.6h23.2M-10-10.2l2.6 2.6M10-10.2l-2.6 2.6" c={C.wood} w={0.65} />
    <Door x={-2.6} w={5.2} h={8} c={C.redDark} />
    <Pane x={-6.6} y={-8.4} w={2.2} h={2.6} />
    <path d="M-2-18.8v-3a2 2 0 0 1 4 0v3z" fill={C.brown} />
    <path d="M-1.4-18.8v-2.9a1.4 1.4 0 0 1 2.8 0v2.9z" fill={C.yellow} />
    <Sack x={8.8} y={3} s={0.95} />
    <Sack x={12.6} y={4.6} s={1} c="#eee0c0" />
    <Sack x={-9.6} y={3.6} s={0.9} />
    <circle cx="-15.6" cy="0.8" r="4.4" fill={C.stoneLight} />
    <circle cx="-15.6" cy="0.8" r="4.4" fill="url(#t-dots)" />
    <path d="M-14.2-3.4a4.4 4.4 0 0 1 0 8.4q2.2-4.2 0-8.4z" fill={C.stoneDark} />
    <circle cx="-15.6" cy="0.8" r="1" fill={C.ink} />
    <Line d="M-15.6-2.6v2M-15.6 2.4v1.8M-18.8.8h2M-13.4-1.4l-1.2 1.2M-17.8-1.4l1.2 1.2" w={0.4} o={0.45} />
    {level >= 3 && (
      <Cart x={-20} y={8.6} s={0.8} flip>
        <Sack x={-4} y={-8} s={0.9} />
        <Sack x={1.6} y={-8} s={0.9} c="#eee0c0" />
      </Cart>
    )}
    <path d="M-1.8 2.8h3.6L2 4h-4zM-2.2 5h4.6l.3 1.3h-5.2z" fill={C.stoneLight} />
  </>
);

// ---------------------------------------------------------------------------------------------
// The bakery
// ---------------------------------------------------------------------------------------------

const Oven = ({ x, y }: { x: number; y: number }) => (
  <At x={x} y={y}>
    <path d="M-7.6.6V-3q0-7.6 7.6-7.6T7.6-3V.6z" fill="#c9714a" />
    <path d="M2-10.4Q7.6-9.4 7.6-3V.6H3Q5-5 2-10.4z" fill="#99482c" />
    <path d="M-7.6.6V-3q0-7.6 7.6-7.6T7.6-3V.6z" fill="url(#t-bricks)" />
    <path d="M-3.9.6v-3.2a3.9 3.5 0 0 1 7.8 0V.6z" fill={C.stoneLight} />
    <path d="M-2.8.6v-3a2.8 2.6 0 0 1 5.6 0v3z" fill={C.ink} />
    <path d="M-2.4.6q-.4-2.4 1-3.2.1 1.1.8 1-.2-1.6.8-2.4.2 1.4 1 1.7Q2-1.2 1.9.6z" fill={C.orange} />
    <path d="M-1.2.6q-.2-1.4.7-1.8.5.9.9.7.7.3.6 1.1z" fill={C.yellowLight} />
    <g style={SNOW}>
      <path d="M-6.6-6.6Q-4-11.4 0-11.6q4 .3 6.4 4.6-1.4 1.5-2.6.2Q2.4-5.2 1.2-6.6-.2-5-1.6-6.4q-1.2 1.4-2.4.1-1.4.8-2.6-.3z" fill={C.paper} />
    </g>
  </At>
);

/** Feeds thirty, and wakes them. */
export const Bakery = ({ level }: WorksProps) => (
  <>
    <Shade w={16} h={26} />
    <Chimney x={11} y={-9} w={5} h={19} c="#b5603d" />
    {level >= 2 && <Chimney x={20} y={-5} w={4} h={14} c="#b5603d" />}
    <Wall x={-17} w={20} h={11.5} side={7} c="#fbeccb" />
    <Wall x={-17} w={20} h={2.6} side={7} c={C.stoneLight} d={C.stone} print="stones" />
    {level >= 3 && (
      <>
        <Wall x={-18} y={-11.4} w={21.8} h={8.6} side={7.4} c="#fbeccb" />
        <Line d="M-17.4-11.4v-8.2M-9.6-11.4v-8.2M-4-11.4v-8.2M3.4-11.4v-8.2M10.8-11.4v-8.2M-18-12h29" c={C.brown} w={0.95} />
        <Pane x={-15.4} y={-17.6} w={3.4} h={3.4} />
        <Pane x={-1.8} y={-17.6} w={3.4} h={3.4} />
        <path d="M-8.8-12.4v-5.6h4v5.6z" fill={C.woodDark} />
      </>
    )}
    <Line d="M-16.4-2.4v-8.8M-4.8-2.4v-8.8M2.6-2.4v-8.8M9.6-2.4v-8.8" c={C.brown} w={0.95} />
    <At x={0} y={level >= 3 ? -8.8 : 0}>
      <Roof l={-20.5} a={-12} b={5.6} r={14} e={-10.8} t={-24} c="#b9562f" />
      <path d="M-10.4-14.6v-4l3-3.4 3 3.4v4z" fill="#fbeccb" />
      <Gable l={-11.8} m={-7.4} r={-3} e={-18} t={-23.4} w={1.4} c="#8e3d1e" />
      <Pane x={-8.6} y={-17.8} w={2.4} h={2.4} />
    </At>
    {level >= 3 && <Line d="M-6.8-20.6v3.2M-6.8-17.4l-1 1.4" c={C.ironDark} w={0.7} />}
    {/* The counter, and what's left at this hour. */}
    <path d="M-14.6-4v-5.6h8.4V-4z" fill={C.brownDark} />
    <path d="M-14-4.6v-4.4h7.2v4.4z" fill={C.orange} fill-opacity="0.85" />
    <path d="M-15.6-4h10.4v1.6h-10.4z" fill={C.woodLight} />
    <path d="M-15.8-9.4-14.6-12h8.4l1.2 2.6z" fill={C.yellow} />
    <path d="M-15.8-9.4-14.6-12h1.8l-.8 2.6zM-11.4-9.4-11-12h1.7v2.6zM-6.9-9.4-8-12h1.8l1.2 2.6z" fill={C.paper} />
    <Line d="M-13.4-5q1.2-1.6 2.4 0zM-10.4-5q1.2-1.6 2.4 0zM-12-6.6q1.2-1.6 2.4 0z" c="#dd9a3f" w={1.5} />
    <Line d="M-12.8-5.6l.5.5M-9.8-5.6l.5.5M-11.4-7.2l.5.5" c={C.cream} w={0.45} />
    <Door x={-3.2} w={4.4} h={7.8} c={C.tealDark} />
    <Pane x={5} y={-8.4} w={2.8} h={3.2} c={C.yellowDark} />
    <Oven x={16} y={0.8} />
    {level >= 2 && <Oven x={24.6} y={5} />}
    {/* The sign, twisted by an expert. */}
    <Sign x={-17} y={-9.8} reach={-6}>
      <path d="M0 1q-3.2-1.8-3.6 1T-1 5.4L1.8 2.8M0 1q3.2-1.8 3.6 1T1 5.4L-1.8 2.8" fill="none" stroke="#9c5a22" stroke-width="1.6" stroke-linecap="round" />
      <path d="M0 1q-3.2-1.8-3.6 1T-1 5.4L1.8 2.8M0 1q3.2-1.8 3.6 1T1 5.4L-1.8 2.8" fill="none" stroke="#dd9a3f" stroke-width="0.9" stroke-linecap="round" />
    </Sign>
    <Sack x={-19.6} y={4} c={C.paper} />
    <Sack x={-15.6} y={5.4} s={0.92} c={C.paper} />
    <Line d="M-20.4 1.4h1.6M-20.4 2.3h1.2M-16.3 2.8h1.4" c={C.blueDark} w={0.5} />
    <Logs x={level >= 2 ? 8 : 9.6} y={7.6} n={4} r={1.5} />
    <Line d="M6.4 3.8 4.8-9.6" c={C.woodLight} w={0.9} />
    <path d="M3.4-13.8h2.4l.4 4.4H3.6z" fill={C.woodLight} />
    <path d="M-10.6 5.6q2-3 4.6-1l3.4-.6-1.4 2.2q-3 1.6-6.6-.6z" fill={C.creamDark} />
    <path d="M-2 3.2h4l.3 1.3h-4.6zM-2.4 5.4h5l.3 1.4h-5.6z" fill={C.stoneLight} />
  </>
);

// ---------------------------------------------------------------------------------------------
// The brewhouse
// ---------------------------------------------------------------------------------------------

/** A round kiln with a white hood that turns its back on the wind. */
const Kiln = ({ x, y, h = 17 }: { x: number; y: number; h?: number }) => (
  <At x={x} y={y}>
    <path d={`M-7.6.4v${-h}h15.2v${h}q-7.6 2.2-15.2 0z`} fill="#c46a45" />
    <path d={`M3 1.3V${0.4 - h}h4.6V.4Q5.6 1 3 1.3z`} fill="#8f4126" />
    <path d={`M-7.6.4v${-h}h15.2v${h}q-7.6 2.2-15.2 0z`} fill="url(#t-bricks)" />
    <Spire x={0} w={8.8} e={0.6 - h} t={-h - 15} c="#a5522f" />
    <path d={`M-2.2 ${-h - 12}q-.4-5.4 1-7.6 3.4-.4 4 2.4l-.8 5.6q-2 .8-4.2-.4z`} fill={C.paper} />
    <path d={`M.8 ${-h - 19.8}q1.9.4 2 2.6l-.8 5.6-1.6.4z`} fill={C.creamDark} />
    <path d={`M1 ${-h - 18.4}q1.4.6 1.2 3l-1.4.2z`} fill={C.ink} />
  </At>
);

/** Grain in at one end, singing out at the other. */
export const Brewhouse = ({ level }: WorksProps) => (
  <>
    <Shade w={18} h={28} />
    {level >= 2 && <Kiln x={21.5} y={-3} h={14} />}
    <Kiln x={12} y={0} />
    <Wall x={-21} w={21} h={12} side={5} c="#f3dfba" d={C.creamDeep} />
    <Wall x={-21} w={21} h={5} side={5} c={C.stoneLight} d={C.stoneDark} print="stones" />
    <Line d="M-20.4-5v-6.6M-13.6-5v-6.6M-7-5v-6.6M-.4-5v-6.6M4.4-5v-6.6M-21-8.4h2M-8.4-8.4h2.6" c={C.brown} w={0.95} />
    <Roof l={-24} a={-16.5} b={0} r={7.6} e={-11.4} t={-24} c="#7a5b3c" print="tiles" />
    <path d="M-11.8-13.6v-5l3.2-3.4 3.2 3.4v5z" fill="#f3dfba" />
    <path d="M-10.2-13.6v-4.2h3.2v4.2z" fill={C.ink} />
    <Gable l={-13.2} m={-8.6} r={-4} e={-17.8} t={-23.6} w={1.5} c="#5b412a" />
    <Line d="M-8.6-21v-1.6M-8.6-17.8v2" c={C.creamDark} w={0.6} />
    <Sack x={-8.6} y={-11.4} s={0.55} />
    <BarnDoor x={-19} w={6.6} h={7.4} c={C.greenDark} />
    <Pane x={-5.6} y={-8.6} w={3.8} h={3} c={C.orange} />
    {/* The copper, and the smell of Tuesday. */}
    <At x={-5} y={5.4}>
      <path d="M-5.6.4v-2.4h11.2V.4z" fill={C.stoneDark} />
      <path d="M-5.6.4v-2.4h11.2V.4z" fill="url(#t-bricks)" />
      <path d="M-2.2.4v-1.6h4.4V.4z" fill={C.orange} />
      <path d="M-5.4-2q-1-4.6.4-6.2H5q1.4 1.6.4 6.2z" fill="#c9773c" />
      <path d="M2-2q1.6-3.2.8-6.2H5q1.4 1.6.4 6.2z" fill="#93491f" />
      <ellipse cy="-8.2" rx="5" ry="1.4" fill="#e6a56c" />
      <ellipse cy="-8.2" rx="4" ry="1" fill={C.yellowLight} />
      <path d={scallop(-0.4, -8.7, 2.8, 0.9, 7)} fill={C.paper} />
      <Line d="M-4.4-3.4q-.4-2.4.2-4" c="#f3c39a" w={0.7} />
    </At>
    <Barrel x={4} y={5.8} s={1} />
    <Barrel x={10.8} y={6} s={1} />
    <Barrel x={7.4} y={8.6} s={1} />
    {level >= 2 && (
      <>
        <Cask x={-24.4} y={3.4} r={3} />
        <Cask x={-18.2} y={3.8} r={3} />
        <Cask x={-21.3} y={-1.6} r={3} />
      </>
    )}
    {level >= 3 && (
      <Cart x={-19} y={10} s={0.85}>
        <Barrel x={-4.4} y={-8} s={0.8} />
        <Barrel x={0.6} y={-8} s={0.8} />
        <Barrel x={5} y={-8} s={0.8} />
      </Cart>
    )}
    {level < 2 && <Crate x={-24} y={4.6} w={5.6} h={4.4} />}
    <Lantern x={-11} y={-8.6} />
    {/* Hops, or somebody's idea of them. */}
    <Line d="M18.6 6v-11M18.6-5" c={C.woodDark} w={0.9} />
    <path d={`${scallop(18.6, -4, 2.2, 2, 7)}${scallop(18.2, 0, 2, 2, 7)}${scallop(19, 3.4, 1.8, 1.6, 7)}`} fill={C.leaf} />
    <Line d={flecks(18.6, -0.6, 1.8, 4.6, 9, 'h.01')} c={C.leafLight} w={1.2} />
  </>
);
