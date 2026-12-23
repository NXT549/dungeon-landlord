/**
 * What was here before you: trees, high ground, reeds, and the wildlife. Each is drawn once, around its own foot at 0,0,
 * and stamped wherever it's needed with <Piece>. A stamp can change its colours through the CSS variables --l, --m and
 * --d (light, middle, dark). The season decides what's in leaf and what's under snow, also through variables, because
 * those are the only thing that gets through a <use>.
 */
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { flecks, scallop } from '../art/strokes';

/**
 * No outlines on anything: light comes from the left, the right side is a darker plane, and a shadow lies
 * across the board behind. `w` is half the width of the thing casting it, `h` its height.
 */
export const Shade = ({ w, h }: { w: number; h: number }) => (
  <path d={`M${-w} 0H${w}l${h * 0.55} ${-h * 0.26}H${-w + h * 0.55}z`} fill="url(#t-shade)" />
);

const SNOW = 'visibility:var(--snow,hidden)';
const BARE = 'visibility:var(--bare,hidden)';
const LEAF = 'visibility:var(--leaves,visible)';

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

/** What's left in winter, with some of the winter on it. */
const Twigs = ({ d, snow }: { d: string; snow: string }) => (
  <g style={BARE}>
    <Line d={d} c={C.brown} w={0.85} />
    <Line d={snow} c={C.paper} w={0.75} />
  </g>
);

const Oak = () => (
  <>
    <Shade w={3} h={21} />
    <Trunk />
    <Twigs
      d="M0-7v-13M-.2-9.5l-5-4.5M-2.6-11.7l-3.8-.6M-3.4-12.4l-.6-3.8M.2-9.4l5-4.6M2.8-11.8l3.9-.4M3.6-12.6l.8-3.8M0-13l-3.2-4.4M0-14l3-4.4M0-17l-1.6-3.4M0-17l1.5-3.2M-1.8-15.4l-2.4-.6M1.8-16.6l2.3-.2"
      snow="M-5.4-14.6l2.4 2M-6.4-12.9h1.6M.6-20.2v1.8M5.4-14.6 3-12.6M3.2-19l-1.4 2M-3.4-18l1.4 1.8"
    />
    <g style={LEAF}>
      <Leaves y={-14.5} r={7.8} />
      <Line d="M0-7.5v-6M0-10.5l-2.5-2.5M0-9.5l2.7-2.7" c={C.brownDark} w={0.6} />
      <Line d="M-4.5.6l-.6-1.6M-3.6.6v-1.8M3.7.6v-1.7M4.6.6l.7-1.5" c="var(--d,#22604a)" w={0.6} />
    </g>
  </>
);

/** Blossom in spring, fruit from summer, and nothing at all in winter, like most tenants. */
const Apple = () => (
  <>
    <Shade w={3} h={19} />
    <Trunk />
    <Twigs
      d="M0-7v-10M-.2-9l-4.6-3.6M-2.4-10.8l-3.6.2M-3.2-11.6l-.8-3.2M.2-9l4.6-3.8M2.6-11l3.6.4M3.2-11.6l1-3.4M0-12l-2.8-4M0-12.6l2.8-3.8"
      snow="M-5-13.2l2 1.6M-5.8-11.2h1.6M5-13.4l-2 1.6M.4-17.4v1.6M3-17l-1.2 1.6"
    />
    <g style={LEAF}>
      <Leaves y={-13} r={7.6} seed={0.4} />
      <g style="visibility:var(--summer,visible)">
        <Line d="M-4.5-14.5h.01M-1-17.3h.01M2.8-15h.01M-2.3-11h.01M1.8-10.3h.01M5-12h.01M-6-10.8h.01" c={C.red} w={2.2} />
        <Line d="M-4.9-14.9h.1M-1.4-17.7h.1M2.4-15.4h.1M-2.7-11.4h.1M1.4-10.7h.1" c={C.paper} w={0.6} />
      </g>
      <g style="visibility:var(--autumn,hidden)">
        <Line d="M-4.5-14.5h.01M-1-17.3h.01M2.8-15h.01M-2.3-11h.01M5-12h.01M-4 .2h.01M4.4.6h.01M6.6-.2h.01" c={C.red} w={2.2} />
      </g>
      <g style="visibility:var(--spring,hidden)">
        <Line d={flecks(-0.4, -13, 6.6, 6, 24, 'h.01')} c="#f8c6d3" w={1.9} />
        <Line d={flecks(-0.8, -13.4, 6, 5.4, 15, 'h.01', () => true, 1)} c={C.paper} w={1.2} />
      </g>
    </g>
  </>
);

/** A poplar, drawn as one big leaf. */
const Poplar = () => (
  <>
    <Shade w={2.4} h={26} />
    <path d="M-.9.2v-8H.9v8z" fill={C.brown} />
    <Twigs
      d="M0-8v-20M0-9l-2.6-5.4M0-9l2.6-5.4M0-12.6l-2.8-6M0-12.6l2.8-6M0-17l-2.2-5.4M0-17l2.2-5.4M0-21l-1.4-4M0-21l1.4-4"
      snow="M-2.8-19l1.2 2.4M2.8-19l-1.2 2.4M.4-28.4v2M-2.4-22.6l1 2.2"
    />
    <g style={LEAF}>
      <path d="M0-29C5.4-22 6.2-12 0-4-6.2-12-5.4-22 0-29z" fill="var(--m,#2f7d5b)" />
      <path d="M0-29C5.4-22 6.2-12 0-4z" fill="var(--d,#22604a)" />
      <Line d="M0-27V.2M0-8l-2.8-2.6M0-11l-3.8-3.3M0-14.3l-4-3.4M0-17.6l-3.6-3.1M0-20.8l-2.7-2.5" c="var(--l,#6cb287)" w={0.55} />
      <Line d="M0-8l2.8-2.6M0-11l3.8-3.3M0-14.3l4-3.4M0-17.6l3.6-3.1M0-20.8l2.7-2.5" c="var(--l,#6cb287)" w={0.45} o={0.55} />
    </g>
  </>
);

/** Hangs over water and thinks. */
const Willow = () => (
  <>
    <Shade w={4} h={20} />
    <path d="M-2.6.2Q-1.2-2-1.7-6L-3-11h5L1.3-6Q1.2-2 2.8.2z" fill={C.brown} />
    <path d="M.2.2V-11H2L1.3-6Q1.2-2 2.8.2z" fill={C.brownDark} />
    <Twigs
      d="M-2-10.6Q-4-18-8.6-14T-10-5M-1-11Q-2-19.4-5.6-16.4T-6.4-5M0-11Q0-20 2.6-17.4T2.6-6M1-11Q3-19 6.6-15.6T7-5M1.4-10.6Q5-16.4 9-12.4T9.8-6"
      snow="M-8.8-14.6q1.6-1.4 3.2-.6M-5-17.6q1.4-1.2 3 .4M2.2-18.4q1.6.2 2 2M6.4-16.4q1.4.2 2.2 2"
    />
    <g style={LEAF}>
      <path d="M-10.5-3.5Q-12-15-6-19.5-1-23 4.5-20q7.5 4 6.5 16l-2.2-3-1.6 4.5L5.4-7 3.8-3 2-7.5-.2-4-2-7.5-3.9-3-5.5-7-7-2.5-8.7-6.5z" fill="var(--m,#8fae4c)" />
      <path d="M4.5-20q7.5 4 6.5 16l-2.2-3-1.6 4.5L5.4-7 3.8-3 2-7.5Q4.5-14 1-21.3q2 .2 3.5 1.3z" fill="var(--d,#70903a)" />
      <Line d="M-3-19.5Q-9-16-9.3-7M-1-20Q-6.5-15-6.8-6M0-20.5Q-3-14-3.7-6.5M1-20.5Q.6-13 0-7M2.5-20Q4.5-14 3.9-7M4-19.5Q8-15 7.2-6.5" c="var(--l,#c3d982)" w={0.5} o={0.8} />
    </g>
  </>
);

const Bush = () => (
  <>
    <Shade w={4} h={6} />
    <Twigs d="M0 0v-4.6M0-1l-3.6-3M0-1l3.6-3M-1.8-2.6l-.2-2.4M1.8-2.6l.4-2.4M0-2.4l-1.4-2.6M0-2.4l1.4-2.6" snow="M-3.8-4.6l1.2 1M3.8-4.6l-1.2 1M-.4-5.2h.9" />
    <g style={LEAF}>
      <path d={`${scallop(0, -2.7, 5, 3, 9)}M-4-1.5H4.5V.2H-4z`} fill="var(--d,#22604a)" />
      <path d={scallop(-1, -3.2, 3.6, 2.2, 8)} fill="var(--m,#2f7d5b)" />
      <Line d={flecks(-0.5, -2.8, 4, 2.3, 9, 'h.01')} c="var(--b,#ee8aa0)" w={1.1} />
    </g>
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
    <path
      style={SNOW}
      d="M0-25.4l3.1 5.2-1.2-.3-.9 1.3-1-1.5-1.2 1.4-.8-1.3-1.1.4zM-3.9-16.5l-1.3 1.7 1.2 0 .9 1 .9-1.2 1 .6-.5-2.1zM3.1-16.2l1.9 1.7-1.4.3-1 .9-.8-1.5zM-5.2-7.6-7-3.2l1.7-.7 1.1.8 1.2-1.6.8.6-.8-3zM4-7.4l3 4.2-1.9-.6-1.3.8-.9-1.9z"
      fill={C.paper}
    />
  </>
);

/** A fir as a fishbone: the engraver's favourite, being nearly free. */
const Fir = () => (
  <>
    <Shade w={2.5} h={19} />
    <path d="M0-21.5 5.2-1.5H-5.2z" fill="var(--m,#1f6a5c)" fill-opacity="0.55" />
    <Line d="M0-21.5V.2M0-18.5l-1.5 1.8M0-18.5l1.5 1.8M0-15.8l-2.4 2.6M0-15.8l2.4 2.6M0-13l-3.2 3.3M0-13l3.2 3.3M0-10l-4 4M0-10l4 4M0-7l-4.7 4.6M0-7l4.7 4.6M0-4l-2.6 2.6M0-4l2.6 2.6" c="var(--d,#154c47)" w={0.9} />
    <g style={SNOW}>
      <Line d="M0-21.8v1.6M-1.4-17.2l1.2-1.4M1.4-17.2.2-18.6M-3-10.2l2.6-2.6M3-10.2.4-12.8M-4.4-2.8l3.8-3.8M4.4-2.8.6-6.6" c={C.paper} w={0.8} />
    </g>
  </>
);

const Stump = () => (
  <>
    <Shade w={3.5} h={5} />
    <path d="M-4.2.4Q-3-.6-3-4.6h6.2q0 4 1.5 5-4.4 1-8.9 0z" fill={C.brown} />
    <path d="M1-4.6h2.2q0 4 1.5 5l-3.3.5z" fill={C.brownDark} />
    <ellipse cx=".1" cy="-4.6" rx="3.1" ry="1.2" fill={C.woodLight} />
    <Line d="M-1.5-4.6a1.6.6 0 0 1 3.2 0M-.6-4.5h1.4" c={C.wood} w={0.4} />
    <path d="M-3.4-2.4q-2-.4-2-1.4t2.2-.6zM3.2-1.6q2.2-.2 2.2-1.2T3.2-3.4z" fill={C.creamDark} />
    <Line d="M-4.8.8l-1-.8M4.8 1l1.2-1M-1 1v-1.6" c={C.leafDark} w={0.6} />
    <g style={SNOW}>
      <ellipse cx=".1" cy="-4.9" rx="2.9" ry="1" fill={C.paper} />
    </g>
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

/** A tree that has retired. */
const Log = () => (
  <>
    <Shade w={8} h={4} />
    <path d="M-8.5.4Q-9.4-3.4-7-4H6.4q2 .8 2 2.4T6.6.4z" fill={C.brown} />
    <path d="M-7.6-1Q0-.2 8.2-1.2 8 .4 6.6.4H-8.5z" fill={C.brownDark} />
    <ellipse cx="7" cy="-1.8" rx="1.5" ry="2.2" fill={C.woodLight} />
    <ellipse cx="7" cy="-1.8" rx=".7" ry="1.1" fill={C.wood} />
    <Line d="M-3.6-3.8-4.8-7M-3.6-3.8" c={C.brown} w={1.1} />
    <path d={`${scallop(-1.6, -4, 2.8, 0.9, 7)}${scallop(3.4, -4, 1.7, 0.7, 6)}`} fill={C.leaf} />
    <g style={SNOW}>
      <Line d="M-6.6-4.4H5.8" c={C.paper} w={1.3} />
    </g>
  </>
);

/** Bracken, and whatever is behind it. */
const Fern = () => (
  <g style={LEAF}>
    <Line d="M0 0Q-1-4-5-5.4M0 0Q-.6-5-2.4-7.4M0 0Q.4-5 2-7.6M0 0Q1-4 5-5.6M0 0Q-2-2-5.6-1.8M0 0Q2-2 5.6-2" c="var(--m,#2f7d5b)" w={0.9} />
    <Line d="M-3.6-4.8l-.6-1M-2.2-3.8l-1.4-.2M-1.8-6l-1.2 0M-1-4l-1.2-.4M1.4-6l1.2-.2M.8-4l1.2-.4M3.4-4.8l.8-1M2-3.6l1.4.2" c="var(--l,#6cb287)" w={0.6} />
  </g>
);

// ---------------------------------------------------------------------------------------------
// High ground
// ---------------------------------------------------------------------------------------------

const LIT = 'var(--rock-l,#b8927c)';
const MID = 'var(--rock-m,#9c7663)';
const DARK = 'var(--rock-d,#775749)';

/** A mountain with some faces to it. */
const Peak = () => (
  <>
    <Shade w={18} h={24} />
    <path d="M-21 .4-14.5-10-11.5-9.2-4.6-22.6-.4-30 3.6-24.2 8.2-16 10.3-17 21.5.4z" fill={LIT} />
    <path d="M-4.6-22.6-.4-30l.6 5.8-3.4 6.4 1.7 6.8-5 11.4h-7l4.7-9.6-2.7-0z" fill={MID} />
    <path d="M-.4-30 3.6-24.2 8.2-16 10.3-17 21.5.4H4.8L1.6-6.8 4.4-13.2.9-18.8z" fill={DARK} />
    <path d="M-.4-30 3.6-24.2 8.2-16 10.3-17 21.5.4H4.8L1.6-6.8 4.4-13.2.9-18.8z" fill="url(#t-hatch)" />
    <path d="M-.4-30-7.4-17.2l2.7-1.3 1.3 3 2.8-3.8 1.5 3.3 1.5-3 2.3 2.2 1.2-3 2.4.8z" fill={C.paper} />
    <path d="M-.4-30l1 9.2.3 4.8 1.5-3 2.3 2.2 1.2-3 2.4.8z" fill="#d5e0e2" />
    <Line d="M-15.5-6.8l-3 5M-12.5-6.5l-1.5 3M9.5-13l2.7 4.8M12.5-9.5l2.7 4.5M6.8-9.5 9-5M-8.5-7l-2 4.3" w={0.5} o={0.42} />
    <path d="M-18.5.8l1.3-2.3 2.4-.2 1.2 2.5zM14.5 1l1-1.9 2-.1 1 2z" fill={MID} />
    <path d="M-6 .9l.8-1.5 1.7.1.8 1.4z" fill={DARK} />
  </>
);

/** Two summits and a path that looks shorter on paper. */
const Range = () => (
  <>
    <Shade w={16} h={18} />
    <path d="M-4 .4 5.5-17.5 9-21 12.5-16 20.5.4z" fill={LIT} />
    <path d="M9-21 12.5-16 20.5.4H9.5l2.3-8-2.8-5z" fill={DARK} />
    <path d="M9-21 5.6-17.6l1.7.4 1.3 1.7 1.5-1.8 1.7 1.2.7.1z" fill={C.paper} />
    <path d="M-20.5.4-10-19-6.5-25-2.4-17.7 1-13.8 9.5.4z" fill={LIT} />
    <path d="M-6.5-25-2.4-17.7 1-13.8 9.5.4H-2.5l1.7-6.5-3.9-7.1 1-5z" fill={DARK} />
    <path d="M-6.5-25-2.4-17.7 1-13.8 9.5.4H-2.5l1.7-6.5-3.9-7.1 1-5z" fill="url(#t-hatch)" />
    <path d="M-6.5-25-10-18.8l2-.7 1.2 2.5 1.9-2.3 1.3 1.7 1.4-.3z" fill={C.paper} />
    <path d="M-6.5-25l1.6 5.7 1.3 1.7 1.4-.3z" fill="#d5e0e2" />
    <Line d="M-12-11l-3 6.5M-9.5-9.5l-1.5 4M-7.3-11.5l-1 3.5" w={0.5} o={0.42} />
    <Line d="M-13.5.3q2-3 4.7-2.7t2.6-2.8-3.5-3.2" c={C.creamDark} w={0.8} />
  </>
);

const Hill = () => (
  <>
    <path d="M-19 .4Q-14-13 0-13.5 14-13 19 .4z" fill="var(--hill-l,#b6c667)" />
    <path d="M0-13.5Q14-13 19 .4H6.5q2-8-6.5-13.9z" fill="var(--hill-d,#93a84c)" />
    <Line d="M-15.5-3.4Q-8-9.5 4-9.2M-17-.8Q-7-6.2 7-5M-8-1.2q7-2.2 14.5-1.4M-11.4-7.6q5-3.2 10-3.4" c="var(--hill-c,#dbe69c)" w={0.55} />
    <Line d="M9-7.5l1.3-1.5M11.5-5l1.3-1.5M10-3l1.3-1.5M14-2l1.3-1.5M7-10.2l1.3-1.5M12.4-7.6l1.2-1.4" w={0.45} o={0.4} />
    <Line d="M-9-5.4l-.5-1.6m1.1 1.6l.4-2M-2-7.4l-.5-1.6m1.1 1.6l.4-2M-13-1.6l-.5-1.5m1 1.5l.4-1.8M3.4-2.6l-.5-1.6m1.1 1.6l.4-2" c={C.leafDark} w={0.5} />
    <g style={SNOW}>
      <path d="M-13-8Q-8-13.6 0-13.9T13-8q-2 1.4-3.6.2-2 1.8-4 .2-2 1.8-4.2 0-2.2 1.8-4.2 0-2 1.8-4 .2-1.8 1.4-6-.6z" fill={C.paper} />
      <path d="M2-13.8Q9.6-12.8 13-8q-2 1.4-3.6.2-2 1.8-4 .2Q5.6-11.4 2-13.8z" fill="#cfe0e8" />
    </g>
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
    <g style={SNOW}>
      <path d="M-5.9-4.2l3.1-2.1L.3-4.5q-1.4 1-2.6.2-1.8 1.2-3.6.1z" fill={C.paper} />
    </g>
  </>
);

// ---------------------------------------------------------------------------------------------
// Low ground, and whoever lives on it
// ---------------------------------------------------------------------------------------------

/** Whatever's in flower. In winter, nothing is. */
const Flowers = () => (
  <g style={LEAF}>
    <Line d="M-6 .4l-.4-3M-2.6 1l.3-3.6M.8.2l-.3-3M4 1l.4-3.4M7 .2l-.2-2.6" c={C.leafDark} w={0.55} />
    <Line d="M-6.4-2.8h.01M.5-3h.01M6.8-2.6h.01" c="var(--b,#d8432b)" w={2.1} />
    <Line d="M-2.3-3h.01M4.4-2.8h.01" c={C.paper} w={2} />
    <Line d="M-2.3-3h.01M4.4-2.8h.01M-6.4-2.8h.01M.5-3h.01M6.8-2.6h.01" c={C.yellow} w={0.8} />
  </g>
);

/** Turned earth, stones picked out and stacked at the edge. Somebody has farmed here before. */
const Loam = () => (
  <>
    <path d="M-15 1.4-9-7.6 14-5.8 9 4.6z" fill="var(--loam,#a8703f)" />
    <Line d="M-13.6 0q6 1 11.6.8T9.6 3M-11.8-2.4q6 1 11.6.8T11-.2M-10.2-4.8q6 1 11.6.8t11 1.4" c={C.brown} w={0.6} o={0.7} />
    <Line d="M-12-.8l-.4-1.3m.9 1.3l.3-1.5M-2-1.4l-.4-1.3m.9 1.3l.3-1.5M7 .4L6.6-.9m.9 1.3l.3-1.5M2-4.2l-.4-1.3m.9 1.3l.3-1.5" c={C.leaf} w={0.55} />
    <g style={SNOW}>
      <path d="M-15 1.4-9-7.6 14-5.8 9 4.6z" fill={C.paper} fill-opacity="0.6" />
    </g>
  </>
);

const Reeds = () => (
  <>
    <Line d="M-4 .7V-8M-2 1.2V-11.6M0 .7V-7.6M-5.8.3Q-5.5-4-7-6M1 .7Q1.4-4 3.2-6M-3 1Q-2.7-5-4.7-8.6M2.4 1V-9.6M3.6.8Q4-3 5.6-4.6" c="var(--reed,#22604a)" w={0.75} />
    <Line d="M-4-7.2v-2.6M-2-10.6v-3M0-6.8v-2.7M2.4-8.8v-2.8" c={C.wood} w={1.7} />
    <Line d="M-4-10v-1.2M-2-14v-1.2M0-9.6v-1.2M2.4-11.8v-1.2" c="var(--reed,#22604a)" w={0.5} />
  </>
);

const Lilies = () => (
  <g style={LEAF}>
    <path d="M1 0a3.2 1.4 0 1 0 1.2-1.3L1-.2zM-5.4 1.9a2.4 1 0 1 0 .8-.9zM5.6 2.4a2 .9 0 1 0 .7-.8z" fill={C.greenLight} />
    <path d="M2.6-.8q-1.1-.9-.5-2.1l1 .9.6-1.3.6 1.3 1-.9q.6 1.3-.6 2.1z" fill={C.pink} />
    <Line d="M3.6-1.4h.01" c={C.yellow} w={0.8} />
  </g>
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

/** Royal property, strictly speaking. Looks it. */
const Deer = () => (
  <>
    <Shade w={4} h={8} />
    <Line d="M-3.6-3.6V.2M-2.4-3.6V.2M2-3.6V.2M3.2-3.6V.2" c={C.brownDark} w={0.75} />
    <path d="M-4.6-7.2Q0-8.4 3.8-7.4q1.2 2 .2 4.2h-8q-1.4-2-.6-4z" fill="#b5713d" />
    <path d="M.8-7.9q1.6 0 3 .5 1.2 2 .2 4.2H.6q1.6-2.4.2-4.7z" fill="#8f5429" />
    <path d="M2.6-7 4.4-11.6l2-.6 2.4 1.6-.6 1.2-2-.2L4.8-6z" fill="#b5713d" />
    <Line d="M-2.6-6.4h.01M-1-6.8h.01M-1.6-5.4h.01M.2-5.8h.01" c={C.cream} w={0.7} />
    <Line d="M4.8-12l-1.4-3M4-13.8l-1.6-.4M4-13.8l.2-2.2M6-12.2l1-3.2M6.6-14l1.7-.6M6.6-14l-.6-2" c={C.creamDeep} w={0.65} />
    <Line d="M6.6-11h.01" c={C.ink} w={0.7} />
    <path d="M-4.8-7.2l-1-.2.4 1.8z" fill={C.paper} />
  </>
);

const Rabbit = () => (
  <>
    <path d="M-3.2.4h5.4l1.4-.7h-5.4z" fill={C.ink} fill-opacity="0.2" />
    <path d="M-3 .2Q-3.6-3-.8-3.2 1-3 1.2-1.4L1.6.2z" fill="#a98a6b" />
    <circle cx="1.4" cy="-2.6" r="1.3" fill="#a98a6b" />
    <path d="M.8-3.6.2-6.4q1-.2 1.3 2.6zM1.8-3.7l.6-2.6q.9.3.2 2.8z" fill="#876a4e" />
    <circle cx="-3" cy="-.8" r="0.9" fill={C.paper} />
    <Line d="M1.9-2.8h.01" c={C.ink} w={0.6} />
  </>
);

/** Up there for the peace and quiet. */
const Goat = () => (
  <>
    <Line d="M-2.6-2.4V.2M-1.6-2.4V.2M1.4-2.4V.2M2.3-2.4V.2" c={C.ink} w={0.65} />
    <path d="M-3.4-5Q0-5.8 2.8-5.1 3.4-3.6 2.7-2h-5.8q-.8-1.4-.3-3z" fill={C.paper} />
    <path d="M1.6-4.8 3-7.6l1.9.3 1 1.4-1.7.6-.6 1.6z" fill={C.paper} />
    <Line d="M3.2-7.6Q2.6-9.8 1-9.6M4.2-7.5q-.2-2-1.6-2.8" c={C.stoneDeep} w={0.65} />
    <Line d="M4.4-5.2l-.1 1.3M4.2-6.4h.01" c={C.ink} w={0.5} />
    <path d="M.6-5.4q1.2 0 2.2.3.6 1.5-.1 3.1H.8q.8-1.8-.2-3.4z" fill={C.ink} fill-opacity="0.16" />
  </>
);

/** Appointed for the winter. */
const Snowman = () => (
  <g style={SNOW}>
    <circle cy="-2.6" r="3.3" fill={C.paper} />
    <circle cy="-7" r="2.3" fill={C.paper} />
    <path d="M.6-5.8A3.3 3.3 0 0 1 1 .6q2.3-.7 2.3-3.2T.6-5.8zM.4-9.2a2.3 2.3 0 0 1 .3 4.5 2.3 2.3 0 0 0-.3-4.5z" fill="#c2d8df" />
    <path d="M-3-9h6v-.8H1.6v-2.9h-3.2v2.9H-3z" fill={C.ink} />
    <path d="M0-7l3 .5-3 .4z" fill={C.orange} />
    <Line d="M-.9-7.7h.01M.8-7.7h.01M0-4h.01M0-2.5h.01M-3-3.5l-2.8-2M-5-4.9l-.2-1.3M3-3.5l2.8-1.7" w={0.6} />
    <path d="M-2-5.6q2 1 4.1 0l.1 1-1.2.3.6 2-1.2.2-.5-2q-1-.1-2-.5z" fill={C.red} />
  </g>
);

/** Everything that can be stamped on the board. */
const PIECES = {
  oak: <Oak />,
  apple: <Apple />,
  poplar: <Poplar />,
  willow: <Willow />,
  bush: <Bush />,
  pine: <Pine />,
  fir: <Fir />,
  stump: <Stump />,
  toadstools: <Toadstools />,
  log: <Log />,
  fern: <Fern />,
  peak: <Peak />,
  range: <Range />,
  hill: <Hill />,
  rocks: <Rocks />,
  flowers: <Flowers />,
  loam: <Loam />,
  reeds: <Reeds />,
  lilies: <Lilies />,
  duck: <Duck />,
  heron: <Heron />,
  deer: <Deer />,
  rabbit: <Rabbit />,
  goat: <Goat />,
  snowman: <Snowman />,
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
