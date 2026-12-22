/** Everything wet, and the furniture of a printed map: compass, sea names, and a title nobody asked for. */
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { scallop } from '../art/strokes';
import { COAST_PATH } from './geometry';

const Foam = ({ c = C.paper, w = 0.6, ...rest }: { d: string; c?: string; w?: number; o?: number }) => <Line c={c} w={w} {...rest} />;

const ROSE: [number, number] = [905, 676];

/** The bearing lines sailors used to steer by, before they all worked for a bank. */
const RHUMBS = Array.from({ length: 32 }, (_, i) => {
  const a = (i / 32) * Math.PI * 2;
  return `M${ROSE[0]} ${ROSE[1]}l${(Math.cos(a) * 1800).toFixed(0)} ${(Math.sin(a) * 1800).toFixed(0)}`;
}).join('');

export const SeaDefs = () => (
  <pattern id="waves" width="40" height="40" patternUnits="userSpaceOnUse">
    <path
      d="M0 20a20 20 0 0 1 40 0M5 20a15 15 0 0 1 30 0M10 20a10 10 0 0 1 20 0M15 20a5 5 0 0 1 10 0M-20 40a20 20 0 0 1 40 0M-15 40a15 15 0 0 1 30 0M-10 40a10 10 0 0 1 20 0M-5 40a5 5 0 0 1 10 0M20 40a20 20 0 0 1 40 0M25 40a15 15 0 0 1 30 0M30 40a10 10 0 0 1 20 0M35 40a5 5 0 0 1 10 0"
      fill="none"
      stroke="#7fc0bd"
      stroke-opacity="0.2"
      stroke-width="1.1"
    />
  </pattern>
);

/** Lines round the coast, widest first, getting paler as the water gets cheaper. */
const SHALLOWS: [string, number][] = [
  ['#69b3b0', 66], [C.sea, 64.4], ['#69b3b0', 55], [C.sea, 53], ['#69b3b0', 45], ['#2c8286', 42.4],
  ['#69b3b0', 36], ['#3f9798', 33], ['#8fd0ca', 27], ['#5fb0ad', 24],
];

/** Water, bearings, and the ripples that old maps draw round a coast. */
export const Water = () => (
  <>
    <rect x="-1500" y="-1500" width="4000" height="3700" fill={C.sea} />
    <rect x="-1500" y="-1500" width="4000" height="3700" fill="url(#waves)" />
    <Foam d={RHUMBS} w={0.6} o={0.16} />
    {SHALLOWS.map(([color, width], i) => (
      <path key={i} d={COAST_PATH} fill="none" stroke={color} stroke-width={width} stroke-linejoin="round" />
    ))}
  </>
);

/** Which way is up, for landlords who ask. */
const Compass = () => (
  <g transform={`translate(${ROSE[0]} ${ROSE[1]})`}>
    <circle r="31" fill={C.sea} />
    <circle r="29" fill="none" stroke={C.paper} stroke-width="0.7" />
    <circle r="25.5" fill="none" stroke={C.paper} stroke-width="3" stroke-dasharray="1.112 1.112" stroke-opacity="0.75" />
    <circle r="22" fill={C.tealDark} stroke={C.paper} stroke-width="0.7" />
    <path d="M0-18 2.7-2.7 18 0 2.7 2.7 0 18-2.7 2.7-18 0-2.7-2.7z" transform="rotate(45) scale(.82)" fill={C.tealLight} />
    <path d="M0-18 2.7-2.7 0 0zM18 0 2.7 2.7 0 0zM0 18-2.7 2.7 0 0zM-18 0-2.7-2.7 0 0z" transform="rotate(45) scale(.82)" fill={C.sea} />
    <path d="M0-27 4.5-4.5 27 0 4.5 4.5 0 27-4.5 4.5-27 0-4.5-4.5z" fill={C.paper} />
    <path d="M0-27 4.5-4.5 0 0zM27 0 4.5 4.5 0 0zM0 27-4.5 4.5 0 0zM-27 0-4.5-4.5 0 0z" fill={C.yellow} />
    <path d="M0-27 4.5-4.5H-4.5z" fill={C.red} />
    <path d="M0-27 4.5-4.5H0z" fill={C.redDark} />
    <circle r="3.6" fill={C.ink} />
    <circle r="1.5" fill={C.yellow} />
    <g font-size="9.5" font-weight="700" fill={C.paper} text-anchor="middle">
      <text y="-33">N</text>
      <text x="36.5" y="3.3">E</text>
      <text x="-37" y="3.3">W</text>
    </g>
  </g>
);

const SeaName = ({ x, y, children, turn = 0, size = 8.5 }: { x: number; y: number; children: string; turn?: number; size?: number }) => (
  <text
    transform={`translate(${x} ${y}) rotate(${turn})`}
    text-anchor="middle"
    font-size={size}
    font-style="italic"
    font-weight="500"
    letter-spacing="1.5"
    fill="#cfeae6"
  >
    {children}
  </text>
);

/** A serpent: three coils, one opinion. */
const Serpent = () => (
  <g>
    <path d="M-23 4v-3q0-7 6-7t6 7v3h-3.5V1.5q0-3.5-2.5-3.5t-2.5 3.5V4zM-6 4V-1q0-8 6.5-8T7-1v5H3.5V-1q0-4-3-4t-3 4v5z" fill={C.green} />
    <path d="M-17-6q6 0 6 7v3h-3.5V1.5Q-14.5-4-17-6zM.5-9Q7-9 7-1v5H3.5V-1Q3.5-7 .5-9z" fill={C.greenDark} />
    <path d="M12 4v-13q0-9 8-9.5 6-.2 8.5 3 1 1.7-1 2l-6 1.2q-4.5.8-4.5 5V4z" fill={C.green} />
    <path d="M21-18.5q5 .2 7.5 3 1 1.7-1 2l-4 .8q0-3.7-2.5-5.8z" fill={C.greenDark} />
    <path d="M13-15.5l-3.5-3 4.5.5-1.5-4 4.5 2.5.5-3.5 2.5 4z" fill={C.red} />
    <circle cx="21" cy="-15.3" r="1.3" fill={C.yellow} />
    <Foam d="M21-15.3h.01M24-12.7l5-1M28.5-13.7l2.5 1M28.5-13.7l3-.7" c={C.ink} w={0.7} />
    <Foam d="M13.5-9.5h3M13.5-6.5h2.7M13.5-3.5h2.7M-21-1.5l2 1M-15-4l.5 1.5M-3.5-3l2.5.7M3-7l0 1.7" c={C.yellow} w={0.9} />
    <Foam d="M-28 5q2.5-1.7 5 0t5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0" w={1.1} />
    <path d="M-34 2q-1-5-5-5 1.5-2 4.5-1.2Q-34-7-31.5-8q.5 5-1 10z" fill={C.green} />
  </g>
);

const Islet = () => (
  <g>
    <ellipse cy="2" rx="17" ry="4.5" fill="#5fb0ad" />
    <path d="M-13 1.5Q-7-3.5 0-3.5T13 1.5Q0 5-13 1.5z" fill="#f1d391" />
    <path d="M2-3.4Q8-3 13 1.5 8 3.5 3 3.5q2-3.5-1-6.9z" fill="#dcb768" />
    <path d="M-6.5-1Q-6-10-3-15.5l1.3.5Q-4.5-9.5-4.5-1z" fill={C.wood} />
    <path d="M-2.5-15.5q-6-3.5-9.5 1.5 4-1.5 6.5 0-4 1-4 5 3-3.5 7-4 .5 4 3.5 6.5.5-5-2-7 4-1 7 2-.5-6-6.5-5.5 3-2.5 6-1-3-4.5-8 .5z" fill={C.green} />
    <path d="M4.5 1v-8h1v8z" fill={C.woodDark} />
    <path d="M-.5-11.5h11v5h-11z" fill={C.cream} />
    <text x="5" y="-7.7" text-anchor="middle" font-size="3.8" font-weight="800" fill={C.redDark}>
      SOLD
    </text>
  </g>
);

/** The north wind, at work. */
const Wind = () => (
  <g>
    <path d={scallop(6, 0, 19, 12, 11)} fill={C.paper} />
    <path d={scallop(12, 3, 13, 9, 9)} fill="#cfe3e0" />
    <path d={scallop(4, -1, 14, 9, 9)} fill={C.paper} />
    <path d="M-12 3q-1.5-2.5.5-4l4 2-4 3.5z" fill={C.pink} />
    <circle cx="-4" cy="3.5" r="2.5" fill={C.pink} fill-opacity="0.55" />
    <Foam d="M-6-3.5q1.7-1.5 3.4 0M2-4q1.7-1.5 3.4 0M-1.5-1q-1.5 2.5.5 3" c={C.ink} w={0.8} />
    <Foam d="M-17 1.5q-8-2.5-14 .5t-14-1M-17 4q-7-.5-12 2.5t-12 .5M-16.5 6.5q-5 .5-8 3.5" w={0.9} o={0.8} />
  </g>
);

/** The title block, bottom left. Every map had one. Ours is accurate. */
const Cartouche = () => (
  <g class="cartouche" transform="translate(35 670) scale(.93)">
    <path d="M5 3H171V50H5z" fill={C.ink} fill-opacity="0.35" transform="translate(4 -1)" />
    <path d="M7 0H164l7 7v33l-7 7H7L0 40V7z" fill={C.cream} />
    <path d="M8.5 3H162.5l5.5 5.5v30l-5.5 5.5h-154L3 38.5v-30z" fill="none" stroke={C.ink} stroke-width="0.8" />
    <path d="M10 5H161l5 4.7v27.6l-5 4.7H10l-5-4.7V9.7z" fill="none" stroke={C.red} stroke-width="0.5" />
    <g transform="translate(20 23.5)">
      <circle r="11.5" fill={C.red} />
      <circle r="9.7" fill="none" stroke={C.cream} stroke-width="0.6" />
      <path d="M-5.5 6V-2L0-7l5.5 5v8H2V1h-4v5z" fill={C.cream} />
      <path d="M0-7l5.5 5v8H2V1H0z" fill={C.creamDark} />
    </g>
    <text x="37" y="16.5" font-size="11.5" font-weight="800" letter-spacing=".3" fill={C.ink}>
      The Kingdom
    </text>
    <text x="37" y="26.5" font-size="7" font-weight="500" fill={C.ink}>
      surveyed for purposes of acquisition
    </text>
    <path d="M37 32h30v3H37zM82 32h15v3H82zM112 32h30v3h-30z" fill={C.ink} />
    <path d="M37 32h105v3H37z" fill="none" stroke={C.ink} stroke-width="0.6" />
    <text x="146" y="35.5" font-size="5.5" font-weight="600" fill={C.ink}>
      far
    </text>
  </g>
);

/** The still half of the sea's population. The boats are with the things that move. */
export const SeaLife = () => (
  <>
    <Compass />
    <Cartouche />
    <SeaName x={300} y={48}>Bay of Small Print</SeaName>
    <SeaName x={615} y={44}>The Cold Shoulder</SeaName>
    <SeaName x={476} y={722}>The Overdraft</SeaName>
    <g transform="translate(62 70)">
      <Serpent />
    </g>
    <g transform="translate(566 694)">
      <Islet />
    </g>
    <g transform="translate(938 66)">
      <Wind />
    </g>
  </>
);
