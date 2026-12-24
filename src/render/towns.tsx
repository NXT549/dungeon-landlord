/** The other towns, as they look from a cart coming up the road, and the road. */
import type { ComponentChildren } from 'preact';
import type { TownId } from '../data';
import { Line } from './art/Line';
import { C } from './art/palette';
import { flecks, grid, scallop } from './art/strokes';
import { Works } from './board/buildings';
import { Barrel, Crate, Door, Fence, Gable, Haystack, Pane, Pawn, SNOW, Sack, Sheep } from './board/parts';
import { Piece } from './board/pieces';
import { Mule, Wagon } from './board/trades';
import { Print } from './Print';
import { Birds, Cloud, Tower, at, beams } from './scenes';
import { still } from './still';
import { Sky, Vignette } from './vignette';

const STRIPS = 'M0 47.5l33-3.6h21L15 52.5H0zM63 44.2h21l36 5.4v4.2z';
const DITCH = 'M0 57.5q22-4.4 44-3.4T80 50.4t40-.8v3.6q-24 .3-39 3.4T44 61.4 0 65z';

/** Flat, wet and full of barley. The chapel was straight when they built it. */
const Ashby = () => (
  <>
    <Sky x={88} y={42} />
    <Cloud x={24} y={14} k={0.62} />
    <Cloud x={104} y={9} k={0.5} />
    <Birds x={58} y={12} k={0.6} w={1.3} />
    <path d="M0 40.5q26-2.6 52-1.2t68-.8V72H0z" fill="var(--forest-1)" />
    <path d="M0 40.5q26-2.6 52-1.2t68-.8V72H0z" fill="url(#t-hatch)" />
    <path d="M0 43.8q46-1.8 120 0V72H0z" fill="var(--meadow)" />
    <path d={STRIPS} fill="#ecc257" />
    <path d={STRIPS} fill="url(#t-thatch)" />
    <Line d="M4 48.7l33-3.4M8 50.2l33-3.8M12 51.6l36-5M70 45.4l44 6.6M78 45.2l40 6" c={C.woodDark} w={0.5} o={0.45} />
    <path d={DITCH} fill="var(--mere)" />
    <path d={DITCH} fill="url(#t-ripple)" />
    <Line d="M0 57.5q22-4.4 44-3.4T80 50.4t40-.8" c="var(--shore)" w={1.1} />
    <Piece id="poplar" x={6} y={45} size={0.62} />
    <Piece id="poplar" x={13} y={45} size={0.5} />
    <g transform={at(31, 50, 0.68)}>
      <Works what="mill" level={2} sails />
    </g>
    <g transform={at(56, 48.4, 0.5)}>
      <Works what="cottage" level={1} variant={3} />
    </g>
    <g transform="translate(80 49.6) rotate(5) scale(0.62)">
      <Works what="chapel" level={1} />
    </g>
    <Piece id="oak" x={97} y={47.6} size={0.55} />
    <Haystack x={104} y={51} s={0.62} />
    <Haystack x={112} y={52.6} s={0.72} />
    {/* A causeway, for as long as it lasts. */}
    <path d="M46 72q4-9 12-14t26-6.6l5 .6Q72 55 65 60t-6 12z" fill="var(--track)" />
    <Line d="M46 72q4-9 12-14t26-6.6M59 72q-1-7 6-12t24-7.4" c="var(--track-edge)" w={0.7} />
    <Line d="M50 65v-3M54 60.6v-3M60 57v-2.8M67 54.6v-2.4M62.6 63v-3M68 58.4v-2.8M75 55.4v-2.4" c={C.wood} w={0.9} />
    <Piece id="reeds" x={14} y={64.5} size={0.85} />
    <Piece id="reeds" x={98} y={61} size={0.8} />
    <Piece id="reeds" x={36} y={68} size={0.75} flip />
    <Piece id="heron" x={24} y={61.5} size={0.8} />
    <Piece id="lilies" x={84} y={66} size={0.7} />
    <Line d={flecks(100, 66, 18, 5, 14, 'l.6-1.8.7 1.8')} c="var(--meadow-1)" w={0.6} />
    <g transform={at(52, 69, 0.62)}>
      <Pawn c={C.leafDark} hat="straw" />
    </g>
  </>
);

/** One more house, wherever it would go. */
const Perched = ({ x, y, w = 9, h = 7, c = C.cream, roof = C.red }: { x: number; y: number; w?: number; h?: number; c?: string; roof?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M0 0v${-h}h${w}V0z`} fill={c} />
    <path d={`M${w * 0.72} 0v${-h}H${w}V0z`} fill={C.ink} fill-opacity="0.18" />
    <path d={`M0 ${-h}L${w / 2} ${-h - w * 0.62}L${w} ${-h}z`} fill={c} />
    <Gable l={-1} m={w / 2} r={w + 1} e={-h + 0.4} t={-h - w * 0.72} w={1.7} c={roof} />
    <Pane x={w * 0.16} y={-h + 1.6} w={1.9} h={2} />
    <Door x={w * 0.66} w={2.1} h={4.2} y={0} step={false} />
  </g>
);

const CLIFF = 'M30 72l3-13 7-4 3-14 9-5 4-13 11-5 6-9 13-3 9 4 8-1 9 7 1 9 7 5v42z';

/** Cut out of the rock, a room at a time. Rich in iron, short of supper. */
const Cragfast = () => (
  <>
    <Sky x={18} y={40} />
    <Cloud x={20} y={12} k={0.55} />
    <Cloud x={50} y={18} k={0.42} />
    <Birds x={28} y={24} k={0.6} w={1.3} />
    <Piece id="range" x={18} y={58} size={0.9} />
    <path d="M0 58q22-5 60-1t60 2v13H0z" fill="var(--hills)" />
    <path d="M0 58q22-5 60-1t60 2v13H0z" fill="url(#t-dots)" />
    <path d={CLIFF} fill="var(--rock-m)" />
    <path d="M30 72l3-13 7-4 3-14 9-5 4-13 11-5 6-9 5-1-4 12-9 6-2 13-10 6-2 14-9 6-3 7z" fill="var(--rock-l)" />
    <path d="M95 7l8-1 9 7 1 9 7 5v42h-12l3-17-6-9 2-13-8-8z" fill="var(--rock-d)" />
    <path d={CLIFF} fill="url(#t-hatch)" fill-opacity="0.5" />
    <Line d="M46 44l12-4 9 2M52 33l10-3M62 21l12-3 8 2M72 12l14-2 9 2M36 62l12-3 8 1M96 18l10 2M100 30l14 3M98 47l17 4M103 60l15 3" c="var(--rock-d)" w={0.8} o={0.8} />
    {/* Three streets, one above the other, and the way up. */}
    <path d="M40 57.5h76v2.4H40zM50 41.5h60v2.2H50zM64 25.5h38v2H64z" fill={C.stoneLight} />
    <path d="M40 59.4h76v1.6H40zM50 43.2h60v1.4H50zM64 27.1h38v1.3H64z" fill={C.ink} fill-opacity="0.4" />
    <Line d="M46 57.5l6-13.6M49 57.5l6-13.6M60 41.5l6-13.8M63 41.5l6-13.8" c={C.stoneDeep} w={0.8} />
    <Line d="M46.8 55.6h3M47.6 53.8h3M48.4 52h3M49.2 50.2h3M50 48.4h3M50.8 46.6h3M60.8 39.6h3M61.6 37.8h3M62.4 36h3M63.2 34.2h3M64 32.4h3M64.8 30.6h3" c={C.creamDark} w={0.9} />
    <Tower x={87} y={25.5} w={3.9} h={8.4} roof={C.red} />
    <Perched x={71} y={25.5} w={8} h={6} c={C.creamDark} roof={C.lilac} />
    <Perched x={95} y={25.5} w={6.5} h={5} roof={C.tealDark} />
    <Perched x={71} y={41.5} w={9} h={7} />
    <Perched x={83} y={41.5} w={8} h={8} c={C.creamDark} roof={C.tealDark} />
    <Perched x={94} y={41.5} w={9.5} h={6.6} c="#e6c49a" />
    <Perched x={56} y={57.5} w={9} h={7.4} c="#e6c49a" roof={C.lilac} />
    <Perched x={68} y={57.5} w={10} h={8} />
    {/* The way in to the mine. */}
    <path d="M84 57.5v-8q4.5-4.6 9 0v8z" fill={C.ink} />
    <Line d="M84 57.5v-8.4M93 57.5v-8.4M82.6 49.2h11.8" c={C.woodLight} w={1.5} />
    <Line d="M85.6 57h16M85.6 55.8h16" c={C.ironDark} w={0.6} />
    <path d="M98 56.4l-1.2-4h8.4l-1.2 4z" fill={C.iron} />
    <path d={`${scallop(99.4, 52.2, 1.8, 1.4, 6)}${scallop(102.6, 52, 1.9, 1.6, 6)}`} fill={C.redDark} />
    <circle cx="99.4" cy="57" r="1.1" fill={C.ink} />
    <circle cx="102.8" cy="57" r="1.1" fill={C.ink} />
    <Perched x={107} y={57.5} w={8} h={7} c={C.creamDark} />
    {/* Smoke: somebody's working. */}
    <path d={`${scallop(75, 28.4, 2, 1.6, 7)}${scallop(77.6, 25.4, 2.6, 2, 7)}`} fill={C.paper} fill-opacity="0.85" />
    <path d="M0 65q40-4 120 1v6H0z" fill="var(--track)" />
    <Line d="M0 65q40-4 120 1" c="var(--track-edge)" w={0.8} />
    <Piece id="fir" x={8} y={65} size={0.75} />
    <Piece id="pine" x={20} y={64} size={0.6} />
    <Piece id="goat" x={49} y={41.4} size={0.62} />
    <Piece id="rocks" x={34} y={67} size={0.6} />
    <g style={SNOW}>
      <Line d="M64 25h38M50 41h60M40 57h76M74 8.4l13-3.6 9 4M56 22.4l11-5" c={C.paper} w={1.3} />
    </g>
  </>
);

/** The sheep on the hill, in chalk. Nobody admits to starting it. */
const Chalk = () => (
  <g transform="translate(33 30) rotate(-7) scale(1.55)" fill={C.paper}>
    <path d={scallop(0, 0, 6, 3.6, 11)} />
    <path d="M5.4-3.4q3.6-1.6 4.8.6.4 2.2-1.6 2.6-2.4.4-3.4-1.6zM-4 2.6l-.7 4h1.5l.7-3.4zM-1.4 3.2l-.4 3.6h1.5l.4-3.4zM1.8 3.2l.7 3.6H4l-.9-3.8zM4.2 2.6l1 4h1.5l-1.1-4.4z" />
    <path d="M8.2-2.2h.8v.8h-.8z" fill="var(--hills-1)" />
  </g>
);

const FLOCK: [x: number, y: number, s: number, flip?: boolean, black?: boolean][] = [
  [60, 44, 0.75], [70, 46.5, 0.8, true], [16, 53, 0.9], [27, 51, 0.85, true], [39, 57, 1.05], [52, 60.5, 1.15, true], [30, 65, 1.25, false, true], [84, 62.5, 1.2], [72, 67, 1.35, true],
];

/** Nine sheep to a person, and here they all are. */
const Wether = () => (
  <>
    <Sky x={96} y={34} />
    <Cloud x={18} y={12} k={0.6} />
    <Cloud x={76} y={9} k={0.7} />
    <Birds x={96} y={16} k={0.55} w={1.3} />
    <path d="M0 40q18-18 40-18t38 14 42-6v42H0z" fill="var(--hills)" />
    <path d="M0 40q18-18 40-18t38 14 42-6v42H0z" fill="url(#t-dots)" />
    <Chalk />
    <path d="M62 41q30-20 58-12v43H50z" fill="var(--hills-1)" />
    <path d="M62 41q30-20 58-12v43H50z" fill="url(#t-dots)" />
    <Piece id="oak" x={92} y={34} size={0.5} />
    <Piece id="oak" x={99} y={33.4} size={0.6} />
    <Piece id="bush" x={108} y={33} size={0.6} />
    <path d="M0 50q40-14 78-4t42-2v28H0z" fill="var(--meadow)" />
    <Line d={grid(4, 53, 13, 4, 9, 5.4, 'l.8-2 .8 2', 3)} c="var(--meadow-1)" w={0.6} />
    <g transform={at(103, 52.5, 0.72)}>
      <Works what="cottage" level={1} variant={2} />
    </g>
    <Piece id="apple" x={118} y={54} size={0.62} />
    <Fence x={44} y={49} n={9} dx={4.6} dy={-0.35} h={3.4} />
    <path d="M120 60q-24-3-42 4T44 72h28q14-6 48-6z" fill="var(--track)" />
    <Line d="M120 60q-24-3-42 4T44 72M120 66q-34 0-48 6" c="var(--track-edge)" w={0.7} />
    {FLOCK.map(([x, y, s, flip, black]) => (
      <Sheep key={x} x={x} y={y} s={s} flip={flip} black={black} />
    ))}
    {/* The person. */}
    <g transform={at(96, 63, 0.92)}>
      <Pawn c={C.green} hat="hood" />
      <Line d="M5.6 0V-13q0-2.6 2-2.6t1.8 2-1.6 1.7" c={C.woodDark} w={0.9} />
    </g>
  </>
);

const SEA = 'M0 41q30-1.6 60-.8t60-.4V72H0z';

/** A ship with everything up, and the wind in it. The origin is at the water, under the mainmast. */
const Ship = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={at(x, y, k)}>
    <Line d="M0-2v-40M-13-3v-30M12.5-4v-31M17-9l12-7" c={C.brownDark} w={1.2} />
    <Line d="M0-42-19-10M0-42 20-10M-13-33l-7 24M-13-33 0-10M12.5-35 28-15.6M12.5-35 1-10" c={C.ink} w={0.35} o={0.7} />
    <path d="M-7.5-38.5h14q2.8 5.8.4 12h-15q2-6 .6-12zM-8.8-24h17q3 6.4.4 13h-18q2.6-6.4.6-13z" fill={C.cream} />
    <path d="M2.6-38.5h3.9q2.8 5.8.4 12H3q2-6-.4-12zM4-24h4.2q3 6.4.4 13H4.4q2-6.4-.4-13z" fill={C.creamDark} />
    <path d="M-1.2-38.5h2.2q1.6 5.8.4 12h-2.4q1-6-.2-12zM-7.9-33.4H7.6l.4 2.2H-7.8zM-1.6-24H1q1.6 6.4.4 13h-2.8q1.2-6.4-.2-13zM-8.6-18.6H9.4l.3 2.4H-8.5z" fill={C.red} />
    <path d="M-18.6-28h9.8q2 5 .2 10.6h-10.4q1.4-5.2.4-10.6zM8.4-30h8.8q1.8 5.4.2 11H8q1.6-5.4.4-11z" fill={C.cream} />
    <path d="M-11.4-28h2.6q2 5 .2 10.6h-2.6q1.6-5.4-.2-10.6zM14.6-30h2.6q1.8 5.4.2 11h-2.6q1.6-5.6-.2-11z" fill={C.creamDark} />
    <Line d="M-8.4-38.6H7.4M-9.6-24.1H9.2M-19.4-28.1h11.2M7.6-30.1h10.4M-5-36v7M-6-21.4v8M5.6-21.6v8M-16-26v6.4M11-28v7" c={C.wood} w={0.7} />
    <path d="M-24-11h9.6l2.4 4.4h20L12-10.4h12l-4.6 9.8Q17.6 2 14 2h-28q-4.4 0-5.8-3.4z" fill={C.wood} />
    <path d="M12-10.4h12l-4.6 9.8Q17.6 2 14 2H4q5.6-5 8-12.4z" fill={C.woodDark} />
    <path d="M-24-11h9.6l2.4 4.4h20L12-10.4h12l-4.6 9.8Q17.6 2 14 2h-28q-4.4 0-5.8-3.4z" fill="url(#t-boards)" />
    <path d="M-22.6-7.6l10.4 3H9.4l13-4.4-.9 2L9.8-2.6h-22L-22-5.6z" fill={C.yellow} />
    <path d="M-19-9.4h2v2h-2zM16.4-8.8h2v2h-2z" fill={C.yellow} />
    <Line d="M-9-1.4h.01M-3-1h.01M3-1h.01M9-1.4h.01" c={C.ink} w={1.6} />
    <path d="M0-42l9 2-9 2zM12.5-35l6.4 1.4-6.4 1.4zM-13-33l6.4 1.4L-13-30.2z" fill={C.red} />
    <Line d="M-20 2.6q3-1.6 6 0t6 0 6 0 6 0 6 0 6 0 6 0" c={C.paper} w={1} />
  </g>
);

/** The port. The ships are leaving for somewhere dearer. */
const Merrowport = () => (
  <>
    <Sky x={56} y={40} />
    <Cloud x={34} y={9} k={0.5} />
    <Cloud x={98} y={13} k={0.55} />
    <path d="M0 41q6-7 17-7t18 7z" fill="var(--hills-1)" />
    <path d="M0 41q6-7 17-7t18 7z" fill="url(#t-dots)" />
    {/* The light. */}
    <g transform="translate(14 35)">
      <path d="M-3.4 0-2.2-17h4.4L3.4 0z" fill={C.paper} />
      <path d="M-3.2-3-2.9-7.4h5.8L3.2-3zM-2.6-11.6l.2-3h4.8l.2 3z" fill={C.red} />
      <path d="M.8 0 1-17h1.2L3.4 0z" fill={C.ink} fill-opacity="0.22" />
      <path d="M-3.2-17h6.4v1.2h-6.4z" fill={C.ink} />
      <path d="M-1.8-21h3.6v4h-3.6z" fill={C.yellow} />
      <path d="M-2.6-21 0-24l2.6 3z" fill={C.redDark} />
      <path d="M2-19.6 22-24v7z" fill={C.yellowLight} fill-opacity="0.6" />
    </g>
    <path d={SEA} fill="var(--mere)" />
    <path d={SEA} fill="url(#t-ripple)" />
    <Line d="M0 41q30-1.6 60-.8" c={C.paper} w={0.8} o={0.8} />
    <Ship x={29} y={46} k={0.42} />
    <Ship x={57} y={60} k={0.94} />
    {/* The quay, and what's waiting on it. */}
    <path d="M84 72V52.4h36V72z" fill={C.stoneLight} />
    <path d="M84 72V52.4h36V72z" fill="url(#t-stones)" />
    <path d="M82.6 50.4H120v3H82.6z" fill={C.stone} />
    <Line d="M84 53.6h36M88 56v3.4M98 56v3.4M110 56v3.4" c={C.stoneDeep} w={0.8} />
    <path d="M84 66q9-1.6 18 0t18 0v6H84z" fill="var(--reed)" fill-opacity="0.5" />
    <g transform={at(99, 50.6, 0.6)}>
      <Works what="townhouse" level={1} variant={2} />
    </g>
    <g transform={at(114, 50.6, 0.66)}>
      <Works what="townhouse" level={1} variant={4} />
    </g>
    <Line d="M88 50.4V34l9-6M88 38l5-6.6M97 28v8" c={C.woodDark} w={1.2} />
    <path d="M94.8 36h4.4v3.4h-4.4z" fill={C.woodLight} />
    <Line d="M94.8 36h4.4v3.4h-4.4zM97 36v3.4" c={C.brownDark} w={0.5} />
    <Barrel x={86} y={50.6} s={0.7} />
    <Crate x={104.4} y={50.6} w={4.4} h={3.6} />
    <Sack x={92} y={50.8} s={0.62} />
    <path d="M17 60.6h13q-1.4 3.6-4.6 3.6h-4.8q-2.8 0-3.6-3.6z" fill={C.redDark} />
    <Line d="M17 60.6h13M21 62.6l-5 3" c={C.cream} w={0.8} />
    <g transform={at(24, 61, 0.55)}>
      <Pawn c={C.yellow} hat="straw" />
    </g>
    <Line d="M13 65q2.4-1.2 4.8 0t4.8 0 4.8 0 4.8 0" c={C.paper} w={0.8} />
    <Birds x={36} y={24} k={0.7} w={1.3} />
    <Birds x={80} y={22} k={0.6} w={1.3} />
  </>
);

const LANE = 'M0 47q50-7 104-2t106-2 100 3 90-4v6q-44 4-92 4t-100-3-108 3-100-1z';

/** The way there. Home is at the left hand end of it, and the town just off the other. */
export const Road = still(() => (
  <Print name="road" class="road" viewBox="0 -21 400 77" fill={[0, 1]}>
    <path d="M0-21h400v77H0z" fill="var(--sky)" />
    <path d={beams(250, 40, 24, 420)} fill={C.paper} fill-opacity="0.38" />
    <Cloud x={118} y={3} k={0.8} />
    <Cloud x={262} y={-4} k={0.65} />
    <Birds x={196} y={4} k={0.7} w={1.2} />
    <path d="M0 34q40-12 88-6t84-6 92 6 80-8 56 6v30H0z" fill="var(--forest-1)" fill-opacity="0.75" />
    <path d="M0 34q40-12 88-6t84-6 92 6 80-8 56 6v30H0z" fill="url(#t-hatch)" fill-opacity="0.5" />
    <path d="M0 40q60-9 130-3t140-2 130 0v21H0z" fill="var(--meadow)" />
    <path d={LANE} fill="var(--track)" />
    <Line d="M0 47q50-7 104-2t106-2 100 3 90-4" c="var(--track-edge)" w={1} />
    <Piece id="range" x={330} y={33} size={0.62} />
    <Piece id="hill" x={226} y={35} size={0.55} />
    <g transform={at(30, 44, 0.8)}>
      <Works what="hall" level={2} />
    </g>
    <Piece id="poplar" x={66} y={41} size={0.62} />
    <Piece id="oak" x={96} y={41} size={0.6} />
    <Piece id="fir" x={150} y={40} size={0.62} />
    <Piece id="pine" x={162} y={41} size={0.55} />
    <Piece id="apple" x={214} y={41} size={0.55} />
    <Piece id="fir" x={282} y={41} size={0.62} />
    <Piece id="oak" x={306} y={40.6} size={0.6} />
    <Piece id="poplar" x={372} y={40} size={0.7} />
    <Piece id="poplar" x={384} y={40} size={0.6} />
    {/* A milestone. It has stopped being legible, but it means well. */}
    <path d="M186 43v-5q2.4-2.4 4.8 0v5z" fill={C.stoneLight} />
    <Line d="M187.4 39.6h2M187.4 41.2h2" c={C.stoneDeep} w={0.5} />
    <Line d={flecks(200, 52, 190, 3, 46, 'l.7-2 .8 2')} c="var(--meadow-1)" w={0.6} />
  </Print>
));

/** Two of yours and a mule. They face right on the way out. */
export const Carts = still<{ home: boolean }>(({ home }) => (
  <svg viewBox="-30 -24 60 26" width="66" height="28.6" aria-hidden="true">
    <g transform={home ? 'scale(-1 1)' : undefined}>
      <Wagon x={-13} y={0} s={1} stripe={C.teal} />
      <Mule x={13} y={0.4} s={1} />
    </g>
  </svg>
));

const PLACES: Record<TownId, () => ComponentChildren> = { ashby: Ashby, cragfast: Cragfast, wether: Wether, merrowport: Merrowport };

export const TownPicture = still<{ id: TownId }>(({ id }) => <Vignette name={id}>{PLACES[id]()}</Vignette>);
