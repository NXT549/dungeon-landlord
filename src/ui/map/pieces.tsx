/**
 * The board's wooden pieces: trees, hills, crops, cottages and livestock. Each is drawn once, around its own
 * foot at 0,0, and stamped wherever it's needed with <Piece>. A stamp can change its colours through the
 * CSS variables --l, --m, --d (light, middle, dark) and --roof.
 */
import type { JSX } from 'preact';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { flecks, grid, scallop } from '../art/strokes';

/**
 * No outlines on anything: light comes from the left, the right side is a darker plane, and a shadow lies
 * across the board behind. `w` is half the width of the thing casting it, `h` its height.
 */
export const Shade = ({ w, h }: { w: number; h: number }) => (
  <path d={`M${-w} 0H${w}l${h * 0.55} ${-h * 0.26}H${-w + h * 0.55}z`} fill="url(#t-shade)" />
);

// ---------------------------------------------------------------------------------------------
// Trees
// ---------------------------------------------------------------------------------------------

const Trunk = () => (
  <>
    <path d="M-2.4.2Q-1-1-1.2-4l-.1-3.5-2.7-2.7.8-.8 3 2.3 2.9-2.7.7.8-2.5 3L.9-4Q.9-1 2.5.2z" fill={C.brown} />
    <path d="M.1.2.2-8.5l.7.9V-4Q.9-1 2.5.2z" fill={C.brownDark} />
  </>
);

/** Leaves in three tones: the shaded mass, the lit side, and a few hundred strokes of effort. */
const Leaves = ({ y, r, seed = 0 }: { y: number; r: number; seed?: number }) => (
  <>
    <path d={scallop(0, y, r, r * 0.94, 11, seed)} fill="var(--d,#22604a)" />
    <path d={scallop(-r * 0.2, y - r * 0.12, r * 0.76, r * 0.74, 9, seed)} fill="var(--m,#2f7d5b)" />
    <Line d={flecks(-r * 0.26, y - r * 0.12, r * 0.64, r * 0.62, 17, 'q.7-1 1.4 0', () => true, seed)} c="var(--l,#6cb287)" w={0.55} />
    <Line d={flecks(-0.5, y + 0.4, r * 0.84, r * 0.8, 34, 'q.7 1 1.4 0', (x, yy) => x + yy * 0.6 > 0.5, seed)} w={0.5} o={0.4} />
  </>
);

const Oak = () => (
  <>
    <Shade w={3} h={21} />
    <Trunk />
    <Leaves y={-14.5} r={7.8} />
    <Line d="M0-7.5v-6M0-10.5l-2.5-2.5M0-9.5l2.7-2.7" c={C.brownDark} w={0.6} />
    <Line d="M-4.5.6l-.6-1.6M-3.6.6v-1.8M3.7.6v-1.7M4.6.6l.7-1.5" c="var(--d,#22604a)" w={0.6} />
  </>
);

const Apple = () => (
  <>
    <Shade w={3} h={19} />
    <Trunk />
    <Leaves y={-13} r={7.6} seed={0.4} />
    {[[-4.5, -14.5], [-1, -17.3], [2.8, -15], [-2.3, -11], [1.8, -10.3], [5, -12], [-6, -10.8]].map(([x, y]) => (
      <circle key={x} cx={x} cy={y} r="1.15" fill={C.red} />
    ))}
    <Line d="M-4.9-14.9h.1M-1.4-17.7h.1M2.4-15.4h.1M-2.7-11.4h.1M1.4-10.7h.1" c={C.paper} w={0.6} />
    <path d="M4.5.4 5.1-2.2h4L9.8.4z" fill={C.wood} />
    <circle cx="6" cy="-2.5" r="1" fill={C.red} />
    <circle cx="8" cy="-2.6" r="1" fill={C.redDark} />
    <circle cx="7" cy="-3.2" r="1" fill={C.red} />
    <Line d="M4.9-1h4.5" w={0.4} o={0.5} />
  </>
);

/** A poplar, drawn as one big leaf. */
const Poplar = () => (
  <>
    <Shade w={2.4} h={26} />
    <path d="M-.9.2v-8H.9v8z" fill={C.brown} />
    <path d="M0-29C5.4-22 6.2-12 0-4-6.2-12-5.4-22 0-29z" fill="var(--m,#2f7d5b)" />
    <path d="M0-29C5.4-22 6.2-12 0-4z" fill="var(--d,#22604a)" />
    <Line d="M0-27V.2M0-8l-2.8-2.6M0-11l-3.8-3.3M0-14.3l-4-3.4M0-17.6l-3.6-3.1M0-20.8l-2.7-2.5" c="var(--l,#6cb287)" w={0.55} />
    <Line d="M0-8l2.8-2.6M0-11l3.8-3.3M0-14.3l4-3.4M0-17.6l3.6-3.1M0-20.8l2.7-2.5" c="var(--l,#6cb287)" w={0.45} o={0.55} />
  </>
);

/** Hangs over ponds and thinks. */
const Willow = () => (
  <>
    <Shade w={4} h={20} />
    <path d="M-2.6.2Q-1.2-2-1.7-6L-3-11h5L1.3-6Q1.2-2 2.8.2z" fill={C.brown} />
    <path d="M.2.2V-11H2L1.3-6Q1.2-2 2.8.2z" fill={C.brownDark} />
    <path d="M-10.5-3.5Q-12-15-6-19.5-1-23 4.5-20q7.5 4 6.5 16l-2.2-3-1.6 4.5L5.4-7 3.8-3 2-7.5-.2-4-2-7.5-3.9-3-5.5-7-7-2.5-8.7-6.5z" fill={C.leaf} />
    <path d="M4.5-20q7.5 4 6.5 16l-2.2-3-1.6 4.5L5.4-7 3.8-3 2-7.5Q4.5-14 1-21.3q2 .2 3.5 1.3z" fill={C.leafDark} />
    <Line d="M-3-19.5Q-9-16-9.3-7M-1-20Q-6.5-15-6.8-6M0-20.5Q-3-14-3.7-6.5M1-20.5Q.6-13 0-7M2.5-20Q4.5-14 3.9-7M4-19.5Q8-15 7.2-6.5" c={C.leafLight} w={0.5} o={0.8} />
  </>
);

/** A coast pine: all its leaves on the top floor, for the view. */
const Umbrella = () => (
  <>
    <Shade w={3} h={20} />
    <path d="M-1.8.2Q-.6-7-1.6-13H1Q.5-6 1.9.2z" fill={C.brown} />
    <Line d="M-.3-9l-4.8-4M0-9.5l5-3.8" c={C.brown} w={0.9} />
    <path d={scallop(0.5, -15.5, 9.5, 3.9, 12)} fill="var(--d,#22604a)" />
    <path d={scallop(-1.5, -16.3, 7.2, 2.9, 10)} fill="var(--m,#2f7d5b)" />
    <Line d={flecks(-1.8, -16.3, 6.5, 2.2, 14, 'l.9-.7')} c="var(--l,#6cb287)" w={0.5} />
  </>
);

const Bush = () => (
  <>
    <Shade w={4} h={6} />
    <path d={`${scallop(0, -2.7, 5, 3, 9)}M-4-1.5H4.5V.2H-4z`} fill="var(--d,#22604a)" />
    <path d={scallop(-1, -3.2, 3.6, 2.2, 8)} fill="var(--m,#2f7d5b)" />
    <Line d={flecks(-0.5, -2.8, 4, 2.3, 9, 'h.01')} c="var(--b,#ee8aa0)" w={1.1} />
  </>
);

/** Rows of boughs. The left of each is lit and the right isn't. */
function boughs(tiers: number, top: number, w: number, side: 1 | -1): string {
  let d = `M0${-top}`;
  for (let i = 1; i <= tiers; i++) {
    const y = -top + ((top - 3) * i) / tiers;
    const x = side * (w * (0.42 + (0.58 * i) / tiers));
    d += `L${x.toFixed(2)} ${y.toFixed(2)}`;
    if (i < tiers) d += `l${(-side * w * 0.36).toFixed(2)}-.3`;
    else d += `L${(side * w * 0.45).toFixed(2)} ${(y - 0.7).toFixed(2)}L0 ${(y + 0.5).toFixed(2)}z`;
  }
  return d;
}

const Pine = () => (
  <>
    <Shade w={4} h={23} />
    <path d="M-1.1.2V-4h2.2V.2z" fill={C.brownDark} />
    <path d={boughs(5, 25, 7, -1)} fill="var(--m,#1f6a5c)" />
    <path d={boughs(5, 25, 7, 1)} fill="var(--d,#154c47)" />
    <Line d="M-.7-21.5l-1.5 2.3M-1-17.5l-2.3 2.8M-1.2-13l-3 3.2M-1.4-8.6l-3.5 3.4M-.4-10l-1.3 1.7M-.4-5.5-2-3.7" c="var(--l,#4f9c86)" w={0.55} />
    <Line d="M.9-18l1.7 2.4M1-13.5l2.4 2.8M1.2-9l2.8 2.9" w={0.45} o={0.4} />
  </>
);

const SnowPine = () => (
  <>
    <Pine />
    <path d="M0-25.4l3.1 5.2-1.2-.3-.9 1.3-1-1.5-1.2 1.4-.8-1.3-1.1.4zM-3.9-16.5l-1.3 1.7 1.2 0 .9 1 .9-1.2 1 .6-.5-2.1zM3.1-16.2l1.9 1.7-1.4.3-1 .9-.8-1.5zM-5.2-7.6-7-3.2l1.7-.7 1.1.8 1.2-1.6.8.6-.8-3zM4-7.4l3 4.2-1.9-.6-1.3.8-.9-1.9z" fill={C.paper} />
  </>
);

/** A fir as a fishbone: the engraver's favourite, being nearly free. */
const Fir = () => (
  <>
    <Shade w={2.5} h={19} />
    <path d="M0-21.5 5.2-1.5H-5.2z" fill="var(--m,#1f6a5c)" fill-opacity="0.55" />
    <Line d="M0-21.5V.2M0-18.5l-1.5 1.8M0-18.5l1.5 1.8M0-15.8l-2.4 2.6M0-15.8l2.4 2.6M0-13l-3.2 3.3M0-13l3.2 3.3M0-10l-4 4M0-10l4 4M0-7l-4.7 4.6M0-7l4.7 4.6M0-4l-2.6 2.6M0-4l2.6 2.6" c="var(--d,#154c47)" w={0.9} />
  </>
);

const Stump = () => (
  <>
    <Shade w={3.5} h={5} />
    <path d="M-4.2.4Q-3-.6-3-4.6h6.2q0 4 1.5 5-4.4 1-8.9 0z" fill={C.brown} />
    <path d="M1-4.6h2.2q0 4 1.5 5l-3.3.5z" fill={C.brownDark} />
    <ellipse cx=".1" cy="-4.6" rx="3.1" ry="1.2" fill={C.woodLight} />
    <Line d="M-1.5-4.6a1.6.6 0 0 1 3.2 0M-.6-4.5h1.4" c={C.wood} w={0.4} />
    <path d="M3-9.5l2.8 1.3-.8 2.2-3-.9zM2.9-6.8-.4-3.9l-.5-.6 3-3.2z" fill={C.ironLight} />
    <path d="M7 .6V-1.4h5.5V.6z" fill={C.wood} />
    <circle cx="7" cy="-.4" r="1.1" fill={C.woodLight} />
    <path d="M8-1.2v-1.9h5v1.9z" fill={C.woodDark} />
    <circle cx="8" cy="-2.2" r="1" fill={C.woodLight} />
    <Line d="M9-.4h3M10-2.2h2.3" w={0.35} o={0.4} />
  </>
);

const Toadstools = () => (
  <>
    <Shade w={4} h={6} />
    <path d="M-1-.2q.5-2.6 0-5h2.2q-.4 2.4.2 5zM-5.6.2q.3-1.6 0-3h1.5q-.2 1.5.1 3zM3.9.4q.3-1.4 0-2.4h1.3q-.1 1.2.1 2.4z" fill={C.cream} />
    <path d="M-4.4-4.7Q-3.7-9 .1-9q3.9 0 4.7 4.3-4.7 1.3-9.2 0zM-7.8-2.6q.5-2.5 3-2.5t2.9 2.5q-3 .8-5.9 0zM2.3-1.8q.4-2 2.3-2t2.4 2q-2.3.7-4.7 0z" fill={C.red} />
    <path d="M1.3-8.9q2.7.6 3.5 4.2l-3.3.8q.7-2.6-.2-5z" fill={C.redDark} />
    <Line d="M-2.3-6.2h.01M-.3-7.5h.01M.6-5.4h.01M2.6-6h.01M-5.7-3.5h.01M-4.2-3.9h.01M4.4-2.6h.01" c={C.paper} w={1.1} />
  </>
);

const Tent = () => (
  <>
    <Shade w={8} h={9} />
    <path d="M-8.5.2-1-11 9.5.2z" fill="var(--roof,#f2b632)" />
    <path d="M-1-11 9.5.2H2.7z" fill={C.ink} fill-opacity="0.28" />
    <path d="M-4.2.2-1-8 1 .2z" fill={C.ink} />
    <path d="M-4.2.2-1-8l-.4 5.5q-1 1.7-2.8 2.7z" fill={C.cream} />
    <Line d="M-1-11v-2.5M-8.5.2l-2 1M9.5.2l2 1M-6.2-3.3l2.5-3.8" c={C.ink} w={0.5} />
    <path d="M-1-13.5l3.4 1-3.4 1z" fill={C.red} />
  </>
);

// ---------------------------------------------------------------------------------------------
// High ground
// ---------------------------------------------------------------------------------------------

/** A mountain with some faces to it. */
const Peak = ({ snow = false }: { snow?: boolean }) => {
  const [lit, mid, dark] = snow ? ['#b5d0da', '#93b5c3', '#6f98a9'] : ['#b8927c', '#9c7663', '#775749'];
  return (
    <>
      <Shade w={18} h={24} />
      <path d="M-21 .4-14.5-10-11.5-9.2-4.6-22.6-.4-30 3.6-24.2 8.2-16 10.3-17 21.5.4z" fill={lit} />
      <path d="M-4.6-22.6-.4-30l.6 5.8-3.4 6.4 1.7 6.8-5 11.4h-7l4.7-9.6-2.7-0z" fill={mid} />
      <path d="M-.4-30 3.6-24.2 8.2-16 10.3-17 21.5.4H4.8L1.6-6.8 4.4-13.2.9-18.8z" fill={dark} />
      <path d="M-.4-30 3.6-24.2 8.2-16 10.3-17 21.5.4H4.8L1.6-6.8 4.4-13.2.9-18.8z" fill="url(#t-hatch)" />
      <path d="M-.4-30-7.4-17.2l2.7-1.3 1.3 3 2.8-3.8 1.5 3.3 1.5-3 2.3 2.2 1.2-3 2.4.8z" fill={C.paper} />
      <path d="M-.4-30l1 9.2.3 4.8 1.5-3 2.3 2.2 1.2-3 2.4.8z" fill={snow ? '#d5e5ea' : '#dfe3e0'} />
      <Line d="M-15.5-6.8l-3 5M-12.5-6.5l-1.5 3M9.5-13l2.7 4.8M12.5-9.5l2.7 4.5M6.8-9.5 9-5M-8.5-7l-2 4.3" w={0.5} o={0.42} />
      <path d="M-18.5.8l1.3-2.3 2.4-.2 1.2 2.5zM14.5 1l1-1.9 2-.1 1 2z" fill={mid} />
      <path d="M-6 .9l.8-1.5 1.7.1.8 1.4z" fill={dark} />
    </>
  );
};

/** Two summits and a path that looks shorter on paper. */
const Range = ({ snow = false }: { snow?: boolean }) => {
  const [lit, dark, cap] = snow ? ['#a9c6d2', '#6f98a9', '#d5e5ea'] : ['#a98370', '#6d4f43', '#dfe3e0'];
  return (
    <>
      <Shade w={16} h={18} />
      <path d="M-4 .4 5.5-17.5 9-21 12.5-16 20.5.4z" fill={lit} />
      <path d="M9-21 12.5-16 20.5.4H9.5l2.3-8-2.8-5z" fill={dark} />
      <path d="M9-21 5.6-17.6l1.7.4 1.3 1.7 1.5-1.8 1.7 1.2.7.1z" fill={C.paper} />
      <path d="M-20.5.4-10-19-6.5-25-2.4-17.7 1-13.8 9.5.4z" fill={lit} />
      <path d="M-6.5-25-2.4-17.7 1-13.8 9.5.4H-2.5l1.7-6.5-3.9-7.1 1-5z" fill={dark} />
      <path d="M-6.5-25-2.4-17.7 1-13.8 9.5.4H-2.5l1.7-6.5-3.9-7.1 1-5z" fill="url(#t-hatch)" />
      <path d="M-6.5-25-10-18.8l2-.7 1.2 2.5 1.9-2.3 1.3 1.7 1.4-.3z" fill={C.paper} />
      <path d="M-6.5-25l1.6 5.7 1.3 1.7 1.4-.3z" fill={cap} />
      <Line d="M-12-11l-3 6.5M-9.5-9.5l-1.5 4M-7.3-11.5l-1 3.5" w={0.5} o={0.42} />
      <Line d="M-13.5.3q2-3 4.7-2.7t2.6-2.8-3.5-3.2" c={C.creamDark} w={0.8} />
    </>
  );
};

const Sheep = ({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) => (
  <g transform={`translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}`}>
    <Line d="M-1.3-.3v1.5M1.3-.3v1.5" w={0.6} />
    <path d={scallop(0, -1.2, 2.5, 1.7, 9)} fill={C.paper} />
    <path d="M1.8-2.8q1.9-.3 2.1 1-.1 1-1.5.9-1-.5-.6-1.9z" fill={C.ink} />
  </g>
);

const Hill = () => (
  <>
    <path d="M-19 .4Q-14-13 0-13.5 14-13 19 .4z" fill={C.leaf} />
    <path d="M0-13.5Q14-13 19 .4H6.5q2-8-6.5-13.9z" fill={C.leafDark} />
    <Line d="M-15.5-3.4Q-8-9.5 4-9.2M-17-.8Q-7-6.2 7-5M-8-1.2q7-2.2 14.5-1.4" c={C.leafLight} w={0.55} />
    <Line d="M9-7.5l1.3-1.5M11.5-5l1.3-1.5M10-3l1.3-1.5M14-2l1.3-1.5M7-10.2l1.3-1.5" w={0.45} o={0.4} />
    <Sheep x={-6} y={-8} />
    <Sheep x={1.5} y={-2.5} flip />
  </>
);

/** Terraced, for wine nobody has complimented. */
const Vines = () => (
  <>
    <path d="M-20 .4Q-13-11-2-11.5 12-12 20 .4z" fill={C.leafLight} />
    <path d="M-2-11.5Q12-12 20 .4H8.5Q7-7-2-11.5z" fill={C.leaf} />
    <Line d="M-15-2.5Q-9-8.7-1.5-9M-13.5-.3Q-6-6.6 2-7M-8.5-.2Q-2-4.5 5.5-4.5M-3-.2Q2-2.5 8-2" c={C.wood} w={0.45} />
    <Line d="M-14.5-3.3q6-5.7 13-6.5M-12.5-1.4q7-5.8 14.5-6.2M-7.5-1q6-4 13-4.2M-2-1q5-1.9 10-1.6" c={C.green} w={1.7} />
    <Line d="M-13-4h.01M-10-6.2h.01M-6.5-8h.01M-9-3.8h.01M-5.5-5.6h.01M-1.5-6.7h.01M-4-2.6h.01M0-3.9h.01M3.5-4.5h.01M1.5-1.5h.01" c={C.lilacDark} w={1.1} />
  </>
);

const Rocks = () => (
  <>
    <Shade w={6} h={5} />
    <path d="M-7 .3-5.8-4l3-1.9L.4-4.2 1 .3z" fill={C.stoneLight} />
    <path d="M-2.8-5.9.4-4.2 1 .3h-3.2l-1-3z" fill={C.stoneDark} />
    <path d="M1.5.4 2.6-2.8l2.7-.7L7.5.4z" fill={C.stone} />
    <path d="M5.3-3.5 7.5.4H4.9z" fill={C.stoneDeep} />
    <Line d="M-5-2.5l1.3-1M-4.5-1l1-.6" w={0.45} o={0.45} />
    <Line d="M-7.6.6l-.5-1.7M-6.9.6l.2-1.4M8 .7l.4-1.6M8.8.7l.8-1.2" c={C.leafDark} w={0.55} />
  </>
);

// ---------------------------------------------------------------------------------------------
// Farmland
// ---------------------------------------------------------------------------------------------

const PLOT = 'M-17 1-9-11.5 17.5-8.5 10 4.5z';

/** A field seen at an angle: soil, a crop printed over it, and a fence along the near side. */
const Field = ({ soil, crop, edge = C.wood }: { soil: string; crop: JSX.Element; edge?: string }) => (
  <>
    <path d={PLOT} fill={soil} />
    {crop}
    <path d="M10 4.5 17.5-8.5 18.3-7.6 10.6 5.6-17 2.1V1z" fill={C.ink} fill-opacity="0.22" />
    <Line d="M-17 1v-2.2M-11.6 1.7v-2.2M-6.2 2.4V.2M-.8 3.1V.9M4.6 3.8V1.6M10 4.5V2.3M13.7-2v-2.2M17.5-8.5v-2.2M-17-.2 10 3.3 17.5-9.7" c={edge} w={0.6} />
  </>
);

const Wheat = () => (
  <Field
    soil="#e9a93a"
    crop={<Line d={grid(-15.2, 0.3, 11, 8, 2.5, -1.6, 'v-1.7m0 .8l-.8-.8m.8.8l.8-.8', 1)} c="#fbe09a" w={0.45} />}
  />
);

const Cabbages = () => (
  <Field
    soil="#9a6a45"
    crop={
      <>
        <Line d="M-15.5-.5 11 2.9M-13.9-3 12.5.4M-12.3-5.5 14-2.1M-10.7-8 15.5-4.6M-9.1-10.5 17-7.2" c={C.brown} w={0.7} />
        <Line d={grid(-13.5, -0.9, 7, 5, 3.6, -2.3, 'h.01', 1.5)} c={C.greenDark} w={2.3} />
        <Line d={grid(-13.9, -1.2, 7, 5, 3.6, -2.3, 'h.01', 1.5)} c={C.greenLight} w={1.3} />
      </>
    }
  />
);

const Furrows = () => (
  <Field
    soil="#c58a57"
    crop={
      <Line
        d="M-15.9-.6q6.5 1.5 13 1.6t13.5 1.9M-14.7-2.6q6.5 1.5 13 1.6t13.5 1.9M-13.5-4.6q6.5 1.5 13 1.6T13-1.1M-12.3-6.6q6.5 1.5 13 1.6t13.5 1.9M-11.1-8.6q6.5 1.5 13 1.6t13.5 1.9M-9.9-10.5q6.5 1.3 13 1.5t13.4 1.8"
        c={C.woodDark}
        w={0.6}
      />
    }
  />
);

const Lavender = () => (
  <Field
    soil="#b9c98a"
    crop={
      <>
        <Line d="M-15.5-.5 11 2.9M-13.9-3 12.5.4M-12.3-5.5 14-2.1M-10.7-8 15.5-4.6M-9.3-10.2 16.8-7" c={C.lilacDark} w={1.7} o={0.55} />
        <Line d="M-15.3-1 11 2.4M-13.7-3.5 12.5-.1M-12.1-6 14-2.6M-10.5-8.5 15.5-5.1M-9.1-10.7 16.8-7.5" c={C.lilac} w={1.3} />
      </>
    }
  />
);

const Haystacks = () => (
  <>
    <Shade w={9} h={8} />
    <path d="M2.5-.4Q2.3-7.5 7-9.8q4.8 2.2 4.7 9.4z" fill="#e9a93a" />
    <path d="M7-9.8q4.8 2.2 4.7 9.4H8.2q1-5-1.2-9.4z" fill={C.yellowDark} />
    <path d="M-10.5.6Q-10.8-8-5-11.5 1-8.5.8.6z" fill="#f4c65c" />
    <path d="M-5-11.5Q1-8.5.8.6h-4.3Q-2-6-5-11.5z" fill={C.yellowDark} />
    <Line d="M-5-9.5l-.8 2.2M-6.5-7l-.8 2.2M-8.5-3l-.6 2M-6.5-3.5l-.5 2M-3.5-6l.3 2.2M-1.5-3l.3 2M-4.7-4.5v2M7-7.5l-.6 2M5-4l-.5 2M8.8-4l.3 2" w={0.45} o={0.5} />
    <Line d="M-9.8-4.2q4.8 1.7 9.8 0" c={C.wood} w={0.6} />
    <Line d="M13.5.8l-1.5-9M10.6-10.2l.4 2.3 2-.3-.2-2.3M11.9-8.1l-.4-2.9" c={C.brown} w={0.6} />
  </>
);

/** Works for straw. The crows have made him an offer. */
const Scarecrow = () => (
  <>
    <Shade w={1.5} h={12} />
    <Line d="M0 .4V-9M-6.5-8.3 6.5-7.7" c={C.woodDark} w={0.9} />
    <path d="M-5.5-9.5 5.5-9l.3 2.2-3-.1.4 5.2H-3l.3-5.3-3-.1z" fill={C.blueDark} />
    <path d="M.4-9.2 5.5-9l.3 2.2-3-.1.4 5.2H1z" fill={C.ink} fill-opacity="0.3" />
    <path d="M-1.5-6.3h1.7v1.7h-1.7z" fill={C.red} />
    <circle cy="-11.2" r="2.1" fill={C.creamDark} />
    <path d="M-3.7-12.2h7.4l-.8-.9H1.7l-.6-2.7h-2.7l-.5 2.7h-1.3z" fill={C.woodDark} />
    <Line d="M-.8-11.3h.01M.8-11.3h.01M-.7-10h1.4M-6-9.5l-1.3-.9M-6-8.5h-1.5M-5.9-7.5l-1.3.8M6-9l1.3-.8M6-8h1.5M6-7l1.2.9" w={0.45} />
    <path d="M4.2-9.9q.2-1.8 1.8-1.9l1.3.7-1 .4q.1 1.2-1.3 1.3z" fill={C.ink} />
  </>
);

const Cow = () => (
  <>
    <Shade w={4.5} h={6} />
    <Line d="M-3.5-2v2.3M-2-2v2.2M2.4-2v2.3M3.9-2v2.2" c={C.ink} w={0.9} />
    <path d="M-4.6-5.8Q0-7 4.5-5.9 5.6-4 4.7-1.6H-4.3Q-5.2-3.5-4.6-5.8z" fill={C.paper} />
    <path d="M-2.8-6.3q2.8-.5 2.9 1.3t-2 1.7-1.7-1.3zM2-6.3l2.5.4.5 2.1q-1.9.7-2.8-.4z" fill={C.ink} />
    <path d="M1-1.7q1-.5 1.9 0L2.6-.7H1.3z" fill={C.pink} />
    <path d="M-7.8-5.2q.4-1.7 2.1-1.8 1.7.4 1.5 2.1L-5-3.2h-2z" fill={C.paper} />
    <path d="M-7.3-4.2h2.6l-.3 1.1h-2z" fill={C.pink} />
    <Line d="M-7.3-7l-.5-.9M-4.7-7l.5-.9M-6.8-5.1h.01M-5.2-5.1h.01M4.9-5.2q1.3 1.3.7 3.5" w={0.55} />
  </>
);

const Barn = () => (
  <>
    <Shade w={11} h={17} />
    <path d="M1.5.3V-9.5h11V.3z" fill={C.redDark} />
    <path d="M1.5.3V-9.5h11V.3z" fill="url(#t-planks)" />
    <path d="M-11 .3V-9.5l2-4.5 4.7-3 4.7 3 2 4.5V.3z" fill={C.red} />
    <path d="M-11 .3V-9.5l2-4.5 4.7-3 4.7 3 2 4.5V.3z" fill="url(#t-planks)" />
    <path d="M-12.2-9l2.4-5.5 5.5-3.7L8-18.7l4 4.5 2 5.2H2.2L.2-13.3l-4.5-2.9-4.5 2.9-2 4.7z" fill={C.ironLight} />
    <path d="M-4.3-18.2 8-18.7l4 4.5 2 5.2H2.2L.2-13.3z" fill={C.iron} />
    <path d="M-4.3-18.2 8-18.7l4 4.5 2 5.2H2.2L.2-13.3z" fill="url(#t-planks)" />
    <path d="M-8 .3v-7h7.5v7z" fill={C.ink} fill-opacity="0.35" />
    <Line d="M-8 .3v-7h7.5v7M-4.25.3v-7M-8 .3l3.7-7M-.5.3l-3.7-7M-8-6.7l3.7 7M-.5-6.7l-3.7 7" c={C.cream} w={0.65} />
    <path d="M-6-9.5a1.7 1.7 0 0 1 3.5 0v1.4H-6z" fill={C.ink} />
    <path d="M-5.5-8.1l1.3-1.5 1.3 1.5z" fill={C.yellow} />
  </>
);

/** Just the tower. The sails are drawn with the things that move. */
const Mill = () => (
  <>
    <Shade w={7} h={24} />
    <path d="M-7 .4-4.5-20h9L7 .4z" fill={C.cream} />
    <path d="M1.5.4 1.8-20h2.7L7 .4z" fill={C.creamDark} />
    <path d="M-7 .4-4.5-20h9L7 .4z" fill="url(#t-bricks)" fill-opacity="0.7" />
    <path d="M-5.5-19.5Q-5-26 0-26t5.5 6.5z" fill="var(--roof,#d8432b)" />
    <path d="M0-26q5 0 5.5 6.5H1.5Q2-23.5 0-26z" fill={C.ink} fill-opacity="0.28" />
    <path d="M-7.6-8.2H7.6v1.2H-7.6z" fill={C.wood} />
    <Line d="M-7.4-7.2v-2.5M-4.5-7.2v-2.5M4.5-7.2v-2.5M7.4-7.2v-2.5M-7.6-9.7H7.6" c={C.wood} w={0.5} />
    <path d="M-2.3.4v-4.6a2 2 0 0 1 4 0V.4z" fill={C.ink} />
    <path d="M-1.8-15.5v-2a1.3 1.3 0 0 1 2.6 0v2zM-4-11.5v-1.8h1.8v1.8z" fill={C.teal} />
  </>
);

// ---------------------------------------------------------------------------------------------
// Water's edge
// ---------------------------------------------------------------------------------------------

const Pond = () => (
  <>
    <path d="M-13 .6Q-13.5-3.8-6-4.6q9-1 15.5.8 5 1.9 3 4.8-3 3.4-13 3.3T-13 .6z" fill="#cfd59a" />
    <path d="M-11.5.5q0-3.2 6-3.8Q3-4 8.7-2.5q3.6 1.3 2.5 3.2Q9 3 0 3T-11.5.5z" fill={C.river} />
    <path d="M-11.5.5q0-3.2 6-3.8Q3-4 8.7-2.5q3.6 1.3 2.5 3.2Q9 3 0 3T-11.5.5z" fill="url(#t-ripple)" fill-opacity="0.7" />
    <path d="M3 .5a2.7 1.2 0 1 0 1-1.1L3-.1zM-2.4 1.9a2 .9 0 1 0 .7-.8z" fill={C.greenLight} />
    <path d="M4.7-.4q-1-.8-.5-1.9l.9.8.6-1.2.6 1.2.9-.8q.5 1.2-.6 1.9z" fill={C.pink} />
    <Line d="M-8 .7V-9M-6 1.2V-13M-4 .7V-8.5M-9.8.3Q-9.5-4-11-6.5M-3 .7Q-2.6-4-.8-6M-7 1Q-6.7-5-8.7-9.5" c={C.greenDark} w={0.75} />
    <Line d="M-8-8v-2.7M-6-11.8v-3M-4-7.5v-2.7" c={C.wood} w={1.7} />
    <Line d="M-8-11v-1.2M-6-15.2v-1.2M-4-10.6v-1.2" c={C.greenDark} w={0.5} />
  </>
);

const Duck = () => (
  <>
    <Line d="M-6 1.2q3-.9 6 0t6 0" c={C.paper} w={0.5} />
    <path d="M-5.2-2.6q2 .9 3.8.3L-.3-3.5Q-1.3-6 .8-6.5q2.2 0 2 2.1L2.3-2.2Q3 .8-.7.9-4.8.9-5.2-2.6z" fill="var(--m,#fffaf0)" />
    <path d="M-3.3-1.4q2 .6 3.8-.5-.3 2-2.2 1.9-1.3-.2-1.6-1.4z" fill="var(--d,#dfcaa8)" />
    <path d="M2.7-5.4l2.3.5-2.3.8z" fill={C.orange} />
    <circle cx="1.5" cy="-5.3" r=".4" fill={C.ink} />
  </>
);

const Heron = () => (
  <>
    <Line d="M-.8 1V-5M.9 1V-5" c={C.orangeDark} w={0.5} />
    <path d="M-5-4.5Q-1.5-9 2-7.6 2.6-5 .5-4-2.5-3-5-4.5z" fill={C.ironLight} />
    <path d="M-5-4.5q3-.2 5-2 .5 2.3-1.5 2.8t-3.5-.8z" fill={C.iron} />
    <Line d="M1.5-7Q4-8.5 2.5-10.5t.2-3.5" c={C.paper} w={1.1} />
    <path d="M2-15.2q1.3-.9 2.2.1l3.6.9-3.7.5q-1.7.6-2.1-1.5z" fill={C.paper} />
    <path d="M4.1-15l3.7.8-3.7.5z" fill={C.yellow} />
    <Line d="M3.4-14.6h.01M2.2-15.2l-1.9-.4" w={0.55} />
  </>
);

const Dune = () => (
  <>
    <path d="M-15 .5Q-8-6 0-5.2 6-8 14 .5z" fill="#f1d391" />
    <path d="M0-5.2Q6-8 14 .5H4Q5-3.5 0-5.2z" fill="#dcb768" />
    <Line d="M-10-1q5-2.5 9-2.2M-6 .2q4-1.7 8-1.4M7-3l3 2" c="#c99d4e" w={0.45} />
    <Line d="M-4-5q-1.3-2-2.8-2.6M-3.5-5.2q-.4-2.6-1.3-4M-3-5.3q0-2.5.7-4.2M-2.6-5.2q.9-2 2.3-2.6M6-5q-1-2-2-2.5M6.5-5q0-2 .5-3.5M7-4.7q1-1.5 2.2-1.7" c={C.leafDark} w={0.6} />
    <path d="M9.5.4a1.5 1.2 0 0 1 3 0z" fill={C.pink} />
    <Line d="M10.5.2l.3-.7M11.5.2l-.1-.8" c={C.paper} w={0.35} />
  </>
);

/** Changing hut, or a very small hotel. */
const Hut = () => (
  <>
    <Shade w={6} h={10} />
    <path d="M-6 .3v-7h8.5v7z" fill={C.cream} />
    <path d="M-6 .3v-7h1.7v7zM-2.6.3v-7h1.7v7zM.8.3v-7h1.7v7z" fill="var(--roof,#2a7f8c)" />
    <path d="M2.5.3v-7H7v7z" fill={C.creamDark} />
    <path d="M2.5.3v-7H7v7z" fill="url(#t-boards)" />
    <path d="M-7.2-6.3-1.8-11.5H3L8-6.3z" fill="var(--roof,#2a7f8c)" />
    <path d="M-1.8-11.5H3L8-6.3H3.5z" fill={C.ink} fill-opacity="0.28" />
    <path d="M-3.3.3v-4.8h2.7V.3z" fill={C.ink} />
    <Line d="M-1.8-11.5v-2.2" w={0.45} />
    <path d="M-1.8-13.7l2.7.8-2.7.8z" fill={C.red} />
  </>
);

const FishRack = () => (
  <>
    <Shade w={8} h={7} />
    <Line d="M-8 .4l1.5-9M-5 .4l-1.5-9M5 .4l1.5-9M8 .4l-1.5-9M-7-7.7H7" c={C.woodDark} w={0.75} />
    <path d="M-4.7-7.3q1.2 1.5 0 4.2q-1.2-2.7 0-4.2zM-1.7-7.3q1.2 1.5 0 4.2q-1.2-2.7 0-4.2zM1.3-7.3q1.2 1.5 0 4.2q-1.2-2.7 0-4.2zM4.3-7.3q1.2 1.5 0 4.2q-1.2-2.7 0-4.2z" fill={C.ironLight} />
    <Line d="M-5.5-2.3l.8-.9.8.9M-2.5-2.3l.8-.9.8.9M.5-2.3l.8-.9.8.9M3.5-2.3l.8-.9.8.9" c={C.iron} w={0.6} />
  </>
);

// ---------------------------------------------------------------------------------------------
// Housing stock
// ---------------------------------------------------------------------------------------------

const Pane = ({ x, y, w = 2.6, h = 2.8, c = C.yellow }: { x: number; y: number; w?: number; h?: number; c?: string }) => (
  <>
    <path d={`M${x - 0.5} ${y - 0.5}h${w + 1}v${h + 1.3}h${-w - 1}z`} fill={C.brown} />
    <path d={`M${x} ${y}h${w}v${h}h${-w}z`} fill={c} />
    <Line d={`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`} c={C.brown} w={0.4} />
  </>
);

const Cottage = () => (
  <>
    <Shade w={9} h={15} />
    <path d="M4.5-13.5v-5h2.8v6z" fill={C.brown} />
    <path d="M4.5-13.5v-5h2.8v6z" fill="url(#t-bricks)" />
    <path d="M4-18.5h3.8v1.1H4z" fill={C.brownDark} />
    <path d="M-9 .3v-8.5H4V.3z" fill={C.cream} />
    <path d="M4 .3v-8.5h6V.3z" fill={C.creamDark} />
    <Line d="M-8.6.3v-8.3M-2.2.3v-8M3.7.3v-8.3M-8.6-4h3M9.7.3v-8" c={C.brown} w={0.8} />
    <path d="M-10.8-7.5-4-16.5H6l6 9z" fill="var(--roof,#d8432b)" />
    <path d="M6-16.5l6 9H4.6L1.5-16.5z" fill={C.ink} fill-opacity="0.26" />
    <path d="M-10.8-7.5-4-16.5H6l6 9z" fill="url(#t-tiles)" />
    <path d="M-1.2.3v-5.4a1.7 1.7 0 0 1 3.4 0V.3z" fill={C.ink} />
    <path d="M-.7.3v-5.3a1.2 1.2 0 0 1 2.4 0V.3z" fill={C.woodDark} />
    <Pane x={-6.5} y={-5.3} />
    <Pane x={5.9} y={-5.3} w={2} c={C.yellowDark} />
    <path d="M-7.2-1.9h4v1h-4z" fill={C.wood} />
    <Line d="M-6.5-2.2h.01M-5.3-2.4h.01M-4.1-2.2h.01" c={C.red} w={1} />
    <path d={`${scallop(8.5, -0.7, 2.6, 1.3, 7)}`} fill={C.green} />
    <path d="M-1.6.3h4.2v.9h-4.6z" fill={C.stoneLight} />
  </>
);

/** Tall, narrow and overlooking something. */
const Townhouse = () => (
  <>
    <Shade w={6.5} h={20} />
    <path d="M-6 .3v-15h9v15z" fill="var(--wall,#fff6e3)" />
    <path d="M3 .3v-15h4.5v15z" fill={C.creamDark} />
    <path d="M-7-14.5l1-0V-17h1.5v-2H-3v-2h3v2h1.5v2H3v2.5h1z" fill="var(--roof,#d8432b)" />
    <path d="M0-21h4l4.7 6.5H3V-17H1.5v-2H0z" fill="var(--roof,#d8432b)" />
    <path d="M0-21h4l4.7 6.5H3V-17H1.5v-2H0z" fill={C.ink} fill-opacity="0.32" />
    <path d="M0-21h4l4.7 6.5H3V-17H1.5v-2H0z" fill="url(#t-tiles)" />
    <Line d="M-6-9.7h13.5M-6-5h13.5" c={C.brown} w={0.7} />
    <Pane x={-4.9} y={-13.3} w={2.2} h={2.4} />
    <Pane x={-0.9} y={-13.3} w={2.2} h={2.4} c={C.teal} />
    <Pane x={-4.9} y={-8.7} w={2.2} h={2.4} />
    <Pane x={-0.9} y={-8.7} w={2.2} h={2.4} />
    <circle cx="-1.5" cy="-17.2" r="1" fill={C.ink} />
    <path d="M-5 .3v-4h3v4z" fill={C.woodDark} />
    <path d="M-1-4h3.3v2.7H-1z" fill={C.ink} />
    <path d="M-1.5-4.7h4.3l.5 1.4h-5.3z" fill={C.yellow} />
  </>
);

const Cabin = () => (
  <>
    <Shade w={9} h={12} />
    <path d="M4-11v-5h3v6z" fill={C.stone} />
    <path d="M4-11v-5h3v6z" fill="url(#t-stones)" />
    <path d="M-8.5.3v-7H4v7z" fill={C.wood} />
    <path d="M4 .3v-7h6v7z" fill={C.woodDark} />
    <path d="M-8.5.3v-7H10v7z" fill="url(#t-boards)" />
    <Line d="M-9.3-.7h1.5M-9.3-3h1.5M-9.3-5.3h1.5" c={C.woodLight} w={1.2} />
    <path d="M-11-5.5q-.5-1.5 1-2.5L-4-14.5H7l5.7 7q1 1.5-.3 2.2-1 .6-1.7-.5-1 1.3-2.3.2-1 1.2-2.2 0-1.2 1.3-2.5 0-1.3 1.2-2.5-.1-1.3 1.3-2.7.1-1.3 1-2.4 0-1.2 1.2-2.5.1-1.3 1.1-2.6 0-.9.8-2-.6z" fill={C.paper} />
    <path d="M7-14.5l5.7 7q1 1.5-.3 2.2-1 .6-1.7-.5-1 1.3-2.3.2-1 1.2-2.2 0L3-14.5z" fill="#d5e5ea" />
    <Line d="M-7-8.5q2-2.5 3.5-4M-3-8.7q1.5-2 2.5-3.3" c="#c2d8df" w={0.5} />
    <path d="M-1.5.3v-5h3.3v5z" fill={C.ink} />
    <Pane x={-5.9} y={-4.3} />
  </>
);

/** Appointed for the winter. */
const Snowman = () => (
  <>
    <Shade w={3} h={9} />
    <circle cy="-2.6" r="3.3" fill={C.paper} />
    <circle cy="-7" r="2.3" fill={C.paper} />
    <path d="M.6-5.8A3.3 3.3 0 0 1 1 .6q2.3-.7 2.3-3.2T.6-5.8zM.4-9.2a2.3 2.3 0 0 1 .3 4.5 2.3 2.3 0 0 0-.3-4.5z" fill="#c2d8df" />
    <path d="M-3-9h6v-.8H1.6v-2.9h-3.2v2.9H-3z" fill={C.ink} />
    <path d="M0-7l3 .5-3 .4z" fill={C.orange} />
    <Line d="M-.9-7.7h.01M.8-7.7h.01M0-4h.01M0-2.5h.01M-3-3.5l-2.8-2M-5-4.9l-.2-1.3M3-3.5l2.8-1.7" w={0.6} />
    <path d="M-2-5.6q2 1 4.1 0l.1 1-1.2.3.6 2-1.2.2-.5-2q-1-.1-2-.5z" fill={C.red} />
  </>
);

/** Points somewhere else, encouragingly. */
const Sign = () => (
  <>
    <Shade w={1} h={11} />
    <path d="M-.7.4v-12.8h1.4V.4z" fill={C.woodDark} />
    <path d="M-5.5-11.5H3.5l1.8 1.4-1.8 1.4h-9z" fill={C.woodLight} />
    <path d="M5-7.7H-3l-1.8 1.3L-3-5.1h8z" fill={C.cream} />
    <Line d="M-3.5-10.1h5.5M-2-6.4h5" c={C.brown} w={0.5} />
  </>
);

const Well = () => (
  <>
    <Shade w={5} h={9} />
    <path d="M-4.5-.2v-3.5H4.5v3.5Q0 1.7-4.5-.2z" fill={C.stone} />
    <path d="M-4.5-.2v-3.5H4.5v3.5Q0 1.7-4.5-.2z" fill="url(#t-stones)" />
    <ellipse cy="-3.7" rx="4.5" ry="1.3" fill={C.ink} />
    <Line d="M-3.9-3.7v-6M3.9-3.7v-6M-3.9-7.5h7.8M0-7.5v3" c={C.woodDark} w={0.8} />
    <path d="M-6-8.7 0-12.7l6 4z" fill={C.red} />
    <path d="M0-12.7l6 4H1.8z" fill={C.redDark} />
    <path d="M-1.1-5.5h2.2l-.3 1.7h-1.6z" fill={C.wood} />
  </>
);

/** Everything that can be stamped on the map. */
const PIECES = {
  oak: <Oak />,
  apple: <Apple />,
  poplar: <Poplar />,
  willow: <Willow />,
  umbrella: <Umbrella />,
  bush: <Bush />,
  pine: <Pine />,
  snowpine: <SnowPine />,
  fir: <Fir />,
  stump: <Stump />,
  toadstools: <Toadstools />,
  tent: <Tent />,
  peak: <Peak />,
  range: <Range />,
  snowpeak: <Peak snow />,
  snowrange: <Range snow />,
  hill: <Hill />,
  vines: <Vines />,
  rocks: <Rocks />,
  wheat: <Wheat />,
  cabbages: <Cabbages />,
  furrows: <Furrows />,
  lavender: <Lavender />,
  haystacks: <Haystacks />,
  scarecrow: <Scarecrow />,
  cow: <Cow />,
  barn: <Barn />,
  mill: <Mill />,
  pond: <Pond />,
  duck: <Duck />,
  heron: <Heron />,
  dune: <Dune />,
  hut: <Hut />,
  fishrack: <FishRack />,
  cottage: <Cottage />,
  townhouse: <Townhouse />,
  cabin: <Cabin />,
  snowman: <Snowman />,
  sign: <Sign />,
  well: <Well />,
};

export type PieceId = keyof typeof PIECES;

/** The master copies. Textures.tsx mounts them, once. */
export const PieceDefs = () => (
  <defs>
    {Object.entries(PIECES).map(([id, art]) => (
      <g key={id} id={`p-${id}`}>
        {art}
      </g>
    ))}
  </defs>
);

interface PieceProps {
  id: PieceId;
  x?: number;
  y?: number;
  size?: number;
  flip?: boolean;
  colors?: string;
}

/** One stamp of a piece. */
export const Piece = ({ id, x = 0, y = 0, size = 1, flip = false, colors }: PieceProps) => {
  const place = `translate(${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10})`;
  const scale = size !== 1 || flip ? ` scale(${flip ? -size : size} ${size})` : '';
  return <use href={`#p-${id}`} transform={place + scale} style={colors} />;
};
