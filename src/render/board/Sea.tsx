/** Everything wet, and the furniture of a printed map: a compass, sea names, and things to be afraid of. */
import type { TerrainId } from '../../data/types';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { noise, scallop } from '../art/strokes';
import { still } from '../still';
import { BOARD, centre, outline, seaOf, type P, type Road } from './geometry';

/** Terrain as one letter a hex, so a whole island is one string that's easy to compare. */
const LETTERS: Record<TerrainId, string> = { meadow: 'm', soil: 's', forest: 'f', hills: 'h', mountain: 'p', water: 'w' };
const TERRAIN = Object.fromEntries(Object.entries(LETTERS).map(([t, letter]) => [letter, t])) as Record<string, TerrainId>;

export const lettersOf = (land: readonly { t: TerrainId }[]): string => land.map((l) => LETTERS[l.t]).join('');

export interface Chart {
  terrain: TerrainId[];
  /** Whether each hex is open sea, rather than land or a mere. */
  sea: boolean[];
  coast: string;
  /** Good empty places out at sea, best first. */
  room: P[];
}

let last: { letters: string; chart: Chart } | undefined;
/** Closer than this to the middle of a hex, squared, and a ship's in a field. */
const TOO_NEAR = 50 ** 2;

/** What the sea and the land both need to know about an island. Worked out once for each. */
export function chartOf(letters: string): Chart {
  if (last?.letters === letters) return last.chart;
  const terrain = [...letters].map((l) => TERRAIN[l]!);
  const sea = seaOf(terrain.map((t) => ({ t, own: false })));
  const dry = sea.flatMap((wet, at) => (wet ? [] : [centre(at)]));
  // Every so often across the board, how far it is to anything. It's a lot of sums, and the lid of the box waits for them, so they're
  // plain ones, and they stop as soon as there's no room for a ship.
  const berths: { x: number; y: number; clear: number }[] = [];
  for (let x = 30; x <= BOARD.w - 30; x += 12)
    for (let y = 34; y <= BOARD.h - 30; y += 12) {
      let near = Infinity;
      for (const c of dry) {
        const [dx, dy] = [c[0] - x, c[1] - y];
        near = Math.min(near, dx * dx + dy * dy);
        if (near < TOO_NEAR) break;
      }
      if (near >= TOO_NEAR) berths.push({ x, y, clear: Math.min(Math.sqrt(near) - 36, Math.min(x, y, BOARD.w - x, BOARD.h - y) + 12) });
    }
  const room: P[] = [];
  for (let n = 0; n < 6 && berths.length > 0; n++) {
    let best = berths[0]!;
    for (const b of berths) if (b.clear > best.clear) best = b;
    room.push([best.x, best.y]);
    // Nobody anchors on top of anybody else.
    for (const b of berths) {
      const [dx, dy] = [best.x - b.x, best.y - b.y];
      b.clear = Math.min(b.clear, Math.sqrt(dx * dx + dy * dy) * 0.42);
    }
  }
  const chart = { terrain, sea, coast: outline((at) => !sea[at]), room };
  last = { letters, chart };
  return chart;
}

// ---------------------------------------------------------------------------------------------
// Water
// ---------------------------------------------------------------------------------------------

const Foam = ({ c = C.paper, w = 0.6, ...rest }: { d: string; c?: string; w?: number; o?: number }) => <Line c={c} w={w} {...rest} />;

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

/** Which way is up, for settlers who ask. */
const Compass = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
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
  </g>
);

const SeaName = ({ x, y, children }: { x: number; y: number; children: string }) => (
  <text transform={`translate(${x} ${y})`} text-anchor="middle" font-size="8.5" font-style="italic" font-weight="500" letter-spacing="1.5" fill="#cfeae6">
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
    <Foam d="M-28 5q2.5-1.7 5 0t5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0" w={1.1} />
    <path d="M-34 2q-1-5-5-5 1.5-2 4.5-1.2Q-34-7-31.5-8q.5 5-1 10z" fill={C.green} />
  </g>
);

const Islet = () => (
  <g>
    <ellipse cy="2" rx="17" ry="4.5" fill="#5fb0ad" />
    <path d="M-13 1.5Q-7-3.5 0-3.5T13 1.5Q0 5-13 1.5z" fill="#f1d391" />
    <path d="M2-3.4Q8-3 13 1.5 8 3.5 3 3.5q2-3.5-1-6.9z" fill="#dcb768" />
    <path d="M-9 0-6.6-8.4l3.2-3 3 2L1.4 0z" fill={C.stone} />
    <path d="M-3.4-11.4l3 2L1.4 0h-3z" fill={C.stoneDark} />
    <Foam d="M-7-4l1.6-1M-5.6-7.4l1.4-1" c={C.ink} w={0.5} o={0.4} />
    <path d="M4.5 1v-8h1v8z" fill={C.woodDark} />
    <path d="M-.5-11.5h11v5h-11z" fill={C.cream} />
    <text x="5" y="-7.7" text-anchor="middle" font-size="3.8" font-weight="800" fill={C.redDark}>
      SOLD
    </text>
    <path d="M-7.6-8.8q-1.8-.8-1.6-2.6l1.4.8q1.4-1.6 3-.6l1.2-.4-.6 1q0 1.8-1.6 1.8z" fill={C.paper} />
    <Foam d="M-4.6-11h.01" c={C.ink} w={0.5} />
  </g>
);

const Whale = () => (
  <g>
    <path d="M-19 3Q-18-7-6-8.4 6-9.4 11-2.4q3 2 6-1.6l4.4-2q-.6 3 .8 5.4-3.4-.6-5 .8Q13 5 6 4.6-8 6-19 3z" fill={C.iron} />
    <path d="M-19 3q8 2 16 .4T12 0q2 .8 5-.6Q13 5 6 4.6-8 6-19 3z" fill={C.ironDark} />
    <path d="M-18.4 1.2q8 1.4 14 0-2 3-8 3.2-4 0-6.4-1.4z" fill={C.paper} />
    <Foam d="M-13.4-2.4h.01" c={C.paper} w={1.1} />
    <Foam d="M-6-9.4v-5M-6-14.4q-1-3-3.6-2.8M-6-14.4q1-3 3.6-2.8M-6-14.4v-3.4" w={0.9} />
    <Foam d="M-25 5q2.5-1.7 5 0t5 0 5 0 5 0 5 0 5 0 5 0 5 0 5 0" w={1.1} />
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

const NAMES = ['The Overdraft', 'Bay of Small Print', 'The Cold Shoulder', 'Arrears Sound', 'The Long Lease', 'Tenants’ Deep'];
const BEASTS = [Serpent, Islet, Whale, Wind];

/** The causeway: the last of the King's Road, on legs, at the King's expense. Nobody mentions it. */
const Causeway = ({ road }: { road: Road }) => {
  const [[x1, y1], [x2, y2]] = [road.gate, road.end];
  const piers = Math.max(2, Math.floor((y2 - y1) / 17));
  return (
    <>
      <path d={`M${x1 - 6} ${y1}L${x2 - 6} ${y2}h12L${x1 + 6} ${y1}z`} transform="translate(5 6)" fill={C.ink} fill-opacity="0.28" />
      {Array.from({ length: piers }, (_, i) => {
        const k = (i + 0.9) / piers;
        const x = x1 + (x2 - x1) * k;
        const y = y1 + (y2 - y1) * k;
        return (
          <g key={i}>
            <path d={`M${x - 10} ${y + 1}l3-3.4h14l3 3.4-3 4h-14z`} fill={C.stoneLight} />
            <path d={`M${x + 4} ${y - 2.4}h3l3 3.4-3 4h-3z`} fill={C.stoneDark} />
            <Foam d={`M${x - 14} ${y + 4}q2-1.4 4 0M${x + 9} ${y + 4}q2-1.4 4 0`} w={0.8} />
          </g>
        );
      })}
      <path d={`M${x1 - 6.4} ${y1}L${x2 - 6.4} ${y2}h12.8L${x1 + 6.4} ${y1}z`} fill={C.stone} />
      <path d={`M${x1 - 4.4} ${y1}L${x2 - 4.4} ${y2}h8.8L${x1 + 4.4} ${y1}z`} fill="#e3d6bb" />
      <path d={`M${x1 - 4.4} ${y1}L${x2 - 4.4} ${y2}h8.8L${x1 + 4.4} ${y1}z`} fill="url(#t-stones)" />
      <Foam d={`M${x1 - 5.4} ${y1}L${x2 - 5.4} ${y2}M${x1 + 5.4} ${y1}L${x2 + 5.4} ${y2}`} c={C.stoneLight} w={1.3} />
    </>
  );
};

/** Water, bearings, ripples round the coast, and whatever lives in the gaps. */
export const Sea = still<{ letters: string; road: string }>(({ letters, road }) => {
  const { coast, room } = chartOf(letters);
  const [rose = [90, 90]] = room;
  const rand = noise([...letters].reduce((n, l, i) => (n * 31 + l.charCodeAt(0) * (i + 1)) >>> 0, 7));
  const shift = Math.floor(rand() * 4);
  const rhumbs = Array.from({ length: 32 }, (_, i) => {
    const a = (i / 32) * Math.PI * 2;
    return `M${rose[0]} ${rose[1]}l${(Math.cos(a) * 1800).toFixed(0)} ${(Math.sin(a) * 1800).toFixed(0)}`;
  }).join('');
  return (
    <>
      <rect x="-1500" y="-1500" width="4000" height="3700" fill={C.sea} />
      <rect x="-1500" y="-1500" width="4000" height="3700" fill="url(#waves)" />
      <Foam d={rhumbs} w={0.6} o={0.16} />
      {SHALLOWS.map(([color, width], i) => (
        <path key={i} d={coast} fill="none" stroke={color} stroke-width={width} stroke-linejoin="round" />
      ))}
      <Causeway road={JSON.parse(road) as Road} />
      <Compass x={rose[0]} y={rose[1]} />
      {room.slice(1, 5).map(([x, y], i) => {
        const Beast = BEASTS[(i + shift) % 4]!;
        return (
          <g key={i}>
            <g transform={`translate(${x} ${y - 4})${x < BOARD.w / 2 && Beast === Wind ? ' scale(-1 1)' : ''}`}>
              <Beast />
            </g>
            {i < 3 && <SeaName x={Math.min(BOARD.w - 60, Math.max(60, x))} y={y + 21}>{NAMES[(i + shift * 2) % NAMES.length]!}</SeaName>}
          </g>
        );
      })}
    </>
  );
});
