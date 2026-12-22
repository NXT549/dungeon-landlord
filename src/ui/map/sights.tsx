/**
 * One sight per region, worth the walk or at least on the way. Keyed by region id; where each one stands and
 * what the guidebook says about it are in src/data/regions.ts. Drawn around its own foot at 0,0.
 */
import type { JSX } from 'preact';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { flecks, scallop } from '../art/strokes';
import { Piece, Shade } from './pieces';

/** The Duck Parliament. */
const Ducks = () => (
  <>
    <path d="M-21 .5Q-22-6-8-7q16-1.2 25 1.5 7 2.5 3 7.5Q16 6-1 6T-21 .5z" fill="#cfd59a" />
    <path d="M-19 .4Q-19-4.8-7-5.5q14-1 22 1.3 5.5 2 2.5 5.8Q13.5 4.5-1 4.5T-19 .4z" fill={C.river} />
    <path d="M-19 .4Q-19-4.8-7-5.5q14-1 22 1.3 5.5 2 2.5 5.8Q13.5 4.5-1 4.5T-19 .4z" fill="url(#t-ripple)" />
    <path d="M-4.5-3v-5h6.5v5q-3.2 1-6.5 0z" fill={C.wood} />
    <path d="M-5.5-9h8.5v1.5h-8.5z" fill={C.woodDark} />
    <path d="M-3.2-6.7h4v2h-4z" fill={C.yellow} />
    <Piece id="duck" x={-1} y={-9.5} size={0.95} />
    <path d="M-1.7-15.6h4l-.5-1h-.6l-.3-2.3H-.3l-.3 2.3h-.7z" fill={C.ink} />
    <Piece id="duck" x={-13.5} y={-1.3} size={0.62} />
    <Piece id="duck" x={-9} y={2} size={0.7} />
    <Piece id="duck" x={0} y={3} size={0.7} />
    <Piece id="duck" x={8} y={1.7} size={0.7} flip />
    <Piece id="duck" x={13} y={-1.5} size={0.62} flip colors="--m:#8b7d78;--d:#5f5350" />
    <Line d="M-20-3V-12M-18-3.5v-11.5M18.5-4v-9.5" c={C.greenDark} w={0.8} />
    <Line d="M-20-11v-2.5M-18-14v-2.7M18.5-12.5v-2.5" c={C.wood} w={1.7} />
  </>
);

/** The churn, with a sample. */
const Churn = () => (
  <>
    <Shade w={9} h={24} />
    <path d="M-9 1-6.5-20h13L9 1Q0 4-9 1z" fill={C.woodLight} />
    <path d="M2.5 3 2.3-20h4.2L9 1Q6 2.5 2.5 3z" fill={C.wood} />
    <path d="M-9 1-6.5-20h13L9 1Q0 4-9 1z" fill="url(#t-planks)" />
    <Line d="M-8.7-2.5Q0 .5 8.7-2.5M-7.9-9Q0-6.5 7.9-9M-7-16.5q7 2 14 0" c={C.iron} w={1.3} />
    <path d="M-7.5-20.5a7.5 2.2 0 0 1 15 0v1.5a7.5 2.2 0 0 1-15 0z" fill={C.wood} />
    <ellipse cy="-20.7" rx="7.5" ry="2.2" fill={C.woodLight} />
    <path d="M-.9-21v-11H.9v11z" fill={C.woodDark} />
    <path d="M-4-32.5h8v1.7h-8z" fill={C.woodDark} />
    <path d="M10.5 3.5Q10.5 1.5 18 1.5t7.5 2-7.5 2-7.5-2z" fill={C.paper} />
    <path d="M13 3v-4.5l2-2h8v4.5l-2 2z" fill={C.yellowLight} />
    <path d="M13-1.5l2-2h8l-2 2z" fill={C.paper} />
    <path d="M21-1.5l2-2v4.5l-2 2z" fill={C.yellow} />
    <Line d="M16-1.3v4M18.5-1.3v4" c={C.yellowDark} w={0.4} />
    <Piece id="cow" x={-17} y={1} />
  </>
);

/** The salt heap. */
const Salt = () => (
  <>
    <Shade w={15} h={13} />
    <path d="M1 1.5Q6-8 10-13q4 5 10 14.5z" fill={C.paper} />
    <path d="M10-13q4 5 10 14.5h-7Q13-7 10-13z" fill="#cfd8d6" />
    <path d="M-20 1.5Q-13-13-7-19.5-1-12 6 1.5z" fill={C.paper} />
    <path d="M-7-19.5Q-1-12 6 1.5h-8.5Q-3-11-7-19.5z" fill="#cfd8d6" />
    <Line d={`${flecks(-9, -6, 7, 6, 14, 'h.01')}${flecks(9, -3, 5, 4, 8, 'h.01')}`} c="#a9b9b8" w={0.8} />
    <Line d="M-3-17.5 1.5-25" c={C.wood} w={0.9} />
    <path d="M-5.5-14l1-4.5 3 1.7-1.5 4q-2 .5-2.5-1.2z" fill={C.iron} />
    <path d="M-15 3h7.5l2-4.2h-11z" fill={C.red} />
    <path d="M-9.5 3h2l2-4.2h-3z" fill={C.redDark} />
    <path d="M-16-1.2q1.5-2.8 5-2.8t5 2.8z" fill={C.paper} />
    <Line d="M-16.5-1.2-21-2.7M-8 3v1.5" w={0.7} />
    <circle cx="-14.5" cy="3.8" r="1.6" fill={C.ink} />
    <circle cx="-14.5" cy="3.8" r=".5" fill={C.yellow} />
    <Piece id="cow" x={27} y={2} />
    <path d="M10 4.5q-.8-4 .8-5.2l1.5-.8 1.5.8q1.5 1.2.7 5.2z" fill={C.creamDark} />
    <Line d="M11-.5h2.7" c={C.brown} w={0.6} />
  </>
);

/** The Hen. */
const Hen = () => (
  <>
    <Shade w={14} h={22} />
    <path d="M-17 2Q-16-6-9-6.5H12Q18-5 18.5 2q-17 4-35.5 0z" fill="#e9a93a" />
    <Line d="M-15 1l4-5M-12 2.5l5-6M-8 1l-3.5-5M-4 3l4-5.5M1 2l-4-5M5 3l4-6M9 2 5-3M13 2.5l2.5-5M16 1.5 11-3.5" c={C.wood} w={0.6} />
    <path d="M-12.5-7.5Q-13.5-15-8-18-9-27-2.5-27.5 3.5-27 3-19.5q4 3 9.5-1.5 1 1.5.3 3 2 .2 1.7 2-.2 1.5-1 2.2 1 1.5-.5 3Q8-2-1-2T-12.5-7.5z" fill={C.paper} />
    <path d="M3-19.5q4 3 9.5-1.5 1 1.5.3 3 2 .2 1.7 2-.2 1.5-1 2.2 1 1.5-.5 3Q8-2-1-2 8.5-7 3-19.5z" fill={C.creamDark} />
    <path d="M-7-12q3 2 6 1t6.5-3q1.5 7-3.5 8.5-7 1.5-9-6.5z" fill={C.yellow} />
    <Line d="M-4.5-9.5q1.5 1.5 3 0 1.5 1.2 3-.7 1.4.8 2.5-1M-3-7q1.5 1.3 3 0 1.5 1 3-.8" c={C.wood} w={0.6} />
    <path d="M-7-26.5q-1-4 1.7-3.8.3-3 2.7-2.3 2-2.2 3.3.5Q3.5-31.5 1-26.5q-4-2-8 0z" fill={C.red} />
    <path d="M-8.2-23.5l-5 2 5 1.3z" fill={C.orange} />
    <path d="M-9-20q-1.7 3 .3 4 1.8-.7 1-3.8z" fill={C.red} />
    <circle cx="-4.5" cy="-23.5" r="1.2" fill={C.ink} />
    <circle cx="-4.9" cy="-23.9" r=".4" fill={C.paper} />
    <Line d={flecks(-4, -14.5, 3.5, 1.8, 6, 'q.6.9 1.2 0')} c={C.creamDeep} w={0.5} />
    <path d="M14 3a2.6 3.3 0 0 1 5.2 0q-2.6 1.5-5.2 0zM19.5 4a2.3 2.9 0 0 1 4.6 0q-2.3 1.3-4.6 0z" fill={C.cream} />
    <path d="M-21 4.5a2.2 2 0 1 1 4 0z" fill={C.yellow} />
    <circle cx="-20" cy="1.5" r="1.3" fill={C.yellow} />
    <Line d="M-20.4 1.3h.01M-21.3 1.7l-1 .3M-19.7 4.5v1M-18.3 4.5v1" c={C.ink} w={0.5} />
  </>
);

/** The Baron's maze. Drawn flat, then laid down. */
const MAZE = 'M-15-17H15V0H3M-3 0H-15V-17M-11.5-13.5H-2M2-17v7H-6M-11.5-13.5V-3.5H-7M-7-9.5V-6.5M11.5-13.5H6v5.5h5.5V-3.5H2.5V-6.5H-3M-3-3.5V-6.5';
const Maze = () => (
  <>
    <g transform="matrix(1 0 -.5 .85 0 0)">
      <path d="M-17 2h34v-21h-34z" fill={C.leafLight} />
      <path d="M-15.5.5h31v-18h-31z" fill="#eadcae" />
      <path d={MAZE} transform="translate(2 -.6)" fill="none" stroke={C.ink} stroke-width="2" stroke-opacity="0.18" />
      <path d={MAZE} fill="none" stroke={C.greenDark} stroke-width="2.5" stroke-linejoin="round" />
      <path d={MAZE} transform="translate(.8 -1.9)" fill="none" stroke={C.green} stroke-width="2.2" stroke-linejoin="round" />
      <path d={MAZE} transform="translate(.8 -1.9)" fill="none" stroke={C.greenLight} stroke-width=".7" stroke-dasharray=".1 1.5" stroke-linecap="round" />
    </g>
    <path d="M3.5-8.5v-8.5h.9v8.5z" fill={C.ink} />
    <path d="M4.4-17l5 1.7-5 1.7z" fill="var(--c,#a58ddb)" />
    <path d="M-8-4.5q.2-1.4 1.2-2.3l.4-2h1l.4 2q1 .9 1.2 2.3z" fill={C.red} />
    <circle cx="-5.9" cy="-9.6" r="1.4" fill={C.red} />
    <Line d="M-5.7-13.7q1.3-1.2 1.4.1-.1.7-1.1 1M-5.4-11.4h.01" w={0.55} />
  </>
);

/** The big penny. */
const Penny = () => (
  <>
    <Shade w={11} h={22} />
    <path d="M3.5-26a13 13 0 0 1 0 26z" fill={C.woodDark} />
    <circle cy="-13" r="13" fill="#c9773c" />
    <path d="M2-25.8A13 13 0 0 1 2-.2q6.5-12.8 0-25.6z" fill="#a4582a" />
    <circle cy="-13" r="10.5" fill="none" stroke="#f0b27a" stroke-width=".7" />
    <circle cy="-13" r="11.7" fill="none" stroke="#8a4a22" stroke-width=".9" stroke-dasharray=".1 1.85" stroke-linecap="round" />
    <path d="M-4.5-5q0-3.5 1.5-4.5-2-.3-1.8-2l-1.5-.5 1.5-2.5q-.8-4.5 3.3-5.5 5-.7 5.5 4 .3 3-1.5 5 1 2.5 3.5 3.5-1.5 3.5-5.5 4z" fill="#8a4a22" />
    <path d="M-5-17.5l-.7-3.8 2.2 1.3 1.3-2.2 1.5 2 2.2-1.5.2 3.2z" fill="#f0b27a" />
    <Line d="M-1.5-14.5h.01" c="#f0b27a" w={0.9} />
    <path d="M-17 2q4-5.5 9-4.5t9 .5 9-2.5 9 6.5z" fill={C.leaf} />
    <path d="M6-1.5q2.5-.7 4-1.5 5 .8 8 5H9q-.5-2-3-3.5z" fill={C.leafDark} />
    <Line d="M-13 1l-.7-1.8M-12 1l.3-1.8M-5 1l-.6-1.6M-4 1l.4-1.6M5 1l-.5-1.7M6 1l.5-1.7M13 1l-.6-1.5" c={C.leafLight} w={0.55} />
    <Line d="M12 1.5l-3.5-22M16 1.5l-4-22.5M11.7-1h3.7M11.2-4.5h3.7M10.6-8h3.7M10-11.5h3.7M9.5-15h3.6M9-18.5h3.5" c={C.woodLight} w={0.75} />
  </>
);

/** Gloomwood's best address. */
const Haunted = () => (
  <>
    <Shade w={12} h={28} />
    <circle cx="5" cy="-29" r="8" fill="#f8e7ad" />
    <path d="M-12 1V-15H9V1z" fill="#454064" />
    <path d="M3 1V-15h6V1z" fill="#322e4c" />
    <path d="M-14.5-14 -9-24.5H6L11.5-14z" fill="#2b2740" />
    <path d="M-14.5-14 -9-24.5H6L11.5-14z" fill="url(#t-tiles)" />
    <path d="M-7-15v-16.5H2V-15z" fill="#544e78" />
    <path d="M-1.5-15v-16.5H2V-15z" fill="#3b3658" />
    <path d="M-9-31-2.5-43 4-31z" fill="#2b2740" />
    <path d="M-2.5-43 4-31H-1z" fill="#1d1a2d" />
    <Line d="M-2.5-43v-3M-3.8-44.5h2.6" w={0.7} />
    <path d="M-4.5-24.5v-3a2 2 0 0 1 4 0v3z" fill={C.yellow} />
    <path d="M-10-7v-4h3.5v4zM-1-7l.5-4 3.3.3-.3 3.7zM5-7v-4h2.7v4z" fill={C.yellow} />
    <Line d="M-2.5-24.5v-5M-8.25-7v-4M-10-9h3.5M.9-7l.3-4M6.3-7v-4M-10.7-13h4M4.5-13l3 .7" c="#2b2740" w={0.6} />
    <path d="M-5.5 1v-6.5a2.2 2.2 0 0 1 4.4 0V1z" fill={C.ink} />
    <path d="M12 0q-.5-7 0-7.5 1-2.5 3-2.5t2.9 2.7Q18.5-5 17.5 0l-1.4-1-1.3 1.2L13.5-1z" fill={C.paper} fill-opacity="0.92" />
    <Line d="M14.2-6.5h.01M16-6.5h.01M15.1-4.8h.01" w={0.95} />
    <path d="M-19-14.5q-.4-5 0-5.5.8-1.8 2.2-1.8t2.1 2q.4 1.8-.3 5.3l-1-.7-1 .9-1-.9z" fill={C.paper} fill-opacity="0.85" />
    <Line d="M-17.5-18.9h.01M-16.1-18.9h.01" w={0.8} />
    <path d="M10-35q1.5-1.7 3-.3l.6-.8.6.8q1.5-1.4 3 .3-1.7-.4-2.3.7l-1.3.9-1.3-.9q-.6-1.1-2.3-.7zM-15-32q1.2-1.3 2.4-.2l.5-.6.5.6q1.2-1.1 2.4.2-1.4-.3-1.9.6l-1 .7-1-.7q-.5-.9-1.9-.6z" fill={C.ink} />
    <Line d="M-17.5 1.5v-5M-15.3 1.5v-5M-13 1.5v-5M11.5 1.5v-5M13.7 1.5v-5M15.9 1.5v-5M18.1 1.5v-5M-18.5-2h6.5M10.5-2h8.7" w={0.6} />
  </>
);

/** Tollbridge's toll bridge, with the troll on duty. */
const Bridge = () => (
  <>
    <path d="M-20 5.5q20 5 40 0V9q-20 4-40 0z" fill={C.ink} fill-opacity="0.18" />
    <path d="M-23-1.5Q-10-9 0-9T23-1.5V7h-6.5q0-6.5-5.5-6.5T5.5 7h-3q.5-9-2.5-9t-3 9h-2.5q0-6.5-5.5-6.5T-16.5 7H-23z" fill={C.stoneLight} />
    <path d="M9-7.7Q17-5 23-1.5V7h-6.5q0-6.5-5.5-6.5T5.5 7h-3q.5-7-1.2-8.7Q6-4 9-7.7z" fill={C.stone} fill-opacity="0.75" />
    <path d="M-23-1.5Q-10-9 0-9T23-1.5V7h-6.5q0-6.5-5.5-6.5T5.5 7h-3q.5-9-2.5-9t-3 9h-2.5q0-6.5-5.5-6.5T-16.5 7H-23z" fill="url(#t-stones)" />
    <path d="M-24-3Q-10-10.8 0-10.8T24-3v2.2Q10-8.6 0-8.6T-24-.8z" fill={C.stoneDark} />
    {/* The help. */}
    <path d="M6.5 7q0-5.5 4.5-5.5T15.5 7z" fill={C.leafDark} />
    <circle cx="9.5" cy="4.2" r="1" fill={C.yellow} />
    <circle cx="12.5" cy="4.2" r="1" fill={C.yellow} />
    <Line d="M9.5 4.2h.01M12.5 4.2h.01M9 6.3q2 1 4 0" w={0.6} />
    {/* The booth and its pole. */}
    <path d="M-17-6.5v-14h9v12.3z" fill={C.cream} />
    <path d="M-10.7-9v-11.5H-8v12.3z" fill={C.creamDark} />
    <path d="M-18.8-19.5l5.5-7 1.7 0 5.4 7z" fill="var(--c,#a58ddb)" />
    <path d="M-11.6-26.5l5.4 7h-4.8z" fill={C.lilacDark} />
    <path d="M-15-12v-4.5h4V-12z" fill={C.ink} />
    <path d="M-15.7-12.3h5.4v1.2h-5.4z" fill={C.wood} />
    <circle cx="-13" cy="-13.8" r="1.2" fill={C.woodLight} />
    <path d="M-6.5-9.5v-6h1.7v6z" fill={C.ink} />
    <path d="M-6-14.5 13-21l.6 1.6L-5.5-12.8z" fill={C.paper} />
    <path d="M-2.5-15.7l3-1 .6 1.6-3 1zM4-17.9l3-1 .6 1.6-3 1zM10.3-20.1l2.7-.9.6 1.6-2.7.9z" fill={C.red} />
    <Line d="M-20-5.5v-3M20-5.5v-3M12-8.5v-3" c={C.stoneDark} w={1.1} />
  </>
);

/** The anvil. */
const Anvil = () => (
  <>
    <Shade w={14} h={20} />
    <path d="M-17 2l3-6.5 7-1.5h15l7 2 3.5 6z" fill={C.stoneLight} />
    <path d="M7-6h1l7 2L18.5 2H9z" fill={C.stoneDark} />
    <path d="M-17 2l3-6.5 7-1.5h15l7 2 3.5 6z" fill="url(#t-stones)" />
    <path d="M-20-19.5H-9v-2.5H16v4.5q-8 .5-9 6-.2 2.5 3 4.5v2H-7v-2q3-2 3-4.5-.5-4-6.5-4.5-7-.5-9.5-3.5z" fill={C.iron} />
    <path d="M7-22h9v4.5q-8 .5-9 6-.2 2.5 3 4.5v2H3q1.5-3 .7-8Q4-18 7-22z" fill={C.ironDark} />
    <Line d="M-18.5-18.8H-8.5v-2.3H14.5" c={C.ironLight} w={0.8} />
    <Line d="M-2-7.5q1.5-2 1.2-4.5" c={C.ironLight} w={0.6} />
    <path d="M9-22.5l-.4-1.5L20-31l1 1.7z" fill={C.woodLight} />
    <path d="M4-20.5l-3-5.5 5.5-3.2 3 5.3z" fill={C.ironLight} />
    <path d="M6.5-29.2l3 5.3-1.6 1-3.1-5.3z" fill={C.ironDark} />
    <path d="M-6-25l-1-3.5 2.5 2 .5-4 1.5 3.5 2.5-2-1 3z" fill={C.yellow} />
    <Line d="M-9-26l-2-1.5M-7-30l-.8-2M-1.5-31.5l.5-2.2" c={C.orange} w={0.8} />
    <path d="M14.5 3.5q.1-1.4.9-2.2l.3-1.6h.8l.3 1.6q.8.8.9 2.2z" fill={C.red} />
    <circle cx="16.1" cy="-1" r="1.1" fill={C.red} />
  </>
);

/** Ladleford's pot. */
const Pot = () => (
  <>
    <Shade w={14} h={17} />
    <path d="M-13 3l3-6h3l-2 6zM13 3l-3-6H7l2 6z" fill={C.ink} />
    <path d="M-8 3.5Q-6-1-4.5-1.5-4 1-2.5-1.5-1 .5 0-2.5 1.5.5 3-1.5 4 .5 5-1 6.5 1 8 3.5z" fill={C.orange} />
    <path d="M-4.5 3.5q1-2.5 2.5-3Q-1 2 .3 0 2 1.5 4 3.5z" fill={C.yellowLight} />
    <path d="M-14.5-17Q-17.5-1 0-1t14.5-16z" fill={C.iron} />
    <path d="M5-17h9.5Q17.5-1 0-1 7-4 5-17z" fill={C.ironDark} />
    <ellipse cy="-17" rx="15" ry="3.6" fill={C.ironLight} />
    <ellipse cy="-17" rx="13" ry="2.7" fill="#d9713a" />
    <path d="M-8-17.5a2.5 1 0 1 1 4 0zM-1-16a2.5 1 0 1 1 4 0zM4-18a2 .8 0 1 1 3.5 0z" fill={C.yellow} />
    <Line d="M-12.5-12.5q-.3 6 4 9" c={C.ironLight} w={0.8} />
    <path d="M6-17.5 17.5-34l1.8 1.2L9-16.8z" fill={C.woodLight} />
    <path d="M17-33.5q-.5-2.5 1.5-3t2.7 1-1.3 3.2z" fill={C.wood} />
    <Line d="M-7-21.5q-2-2.5 0-5t0-5M0-22q-2-2.5 0-5t0-5M-3.5-24q-1.5-2 0-4" c={C.paper} w={1.1} o={0.85} />
    <Line d="M-21 3.5l4.5-19M-17.5 3.5l4-18M-20.2 0h3.4M-19.5-3.5h3.3M-18.6-7h3.2M-17.7-10.5h3.1" c={C.woodLight} w={0.75} />
  </>
);

/** Cinder Deep: open all hours. */
const Mine = () => (
  <>
    <Shade w={18} h={20} />
    <path d="M-20 2-16.5-10-11-13.5-7-22l7-3.5 7.5 4L11-13l6 3 4 12z" fill="#7a5a4e" />
    <path d="M0-25.5l7.5 4L11-13l6 3 4 12H8.5L9-9 4-15z" fill="#553c34" />
    <path d="M0-25.5l7.5 4L11-13l6 3 4 12H8.5L9-9 4-15z" fill="url(#t-hatch)" />
    <Line d="M-13-9l-2.5 6M-9-15l-2 4M-16.5-4l1 4M13-6l2 5" w={0.6} o={0.4} />
    <Line d="M-15-1.5l3-3.5-1-2.5 2.5-3M14 .5l-1.5-3 1.7-2.7M4-19l-1.5 2 1 2" c={C.orange} w={0.9} />
    <path d="M-8.5 2v-11a7.5 7 0 0 1 15 0V2z" fill={C.ink} />
    <path d="M-6 2v-9.5a5 5 0 0 1 10 0V2z" fill={C.redDark} />
    <path d="M-4.5 2v-5a3.5 3.5 0 0 1 7 0v5z" fill={C.orange} />
    <path d="M-10 2.5v-13.5h2.7v13.5zM5.5 2.5v-13.5h2.7v13.5zM-12-10.5h22.5v-3H-12z" fill={C.wood} />
    <path d="M6.8 2.5v-10.5h1.4v10.5zM-12-10.5h22.5v-1H-12z" fill={C.woodDark} />
    <Line d="M-3-9.5v2.2" w={0.5} />
    <path d="M-4.2-7.3h2.4v2.7h-2.4z" fill={C.yellow} />
    <Line d="M-4 2.5-9 8M1.5 2.5 3 8M-5.2 4h7.5M-7 6h10" c={C.ironDark} w={0.8} />
    <path d="M9 3.5h10.5l-1.5 4.2h-7.5z" fill={C.iron} />
    <path d="M15.5 3.5h4l-1.5 4.2h-3z" fill={C.ironDark} />
    <path d="M9.5 3.5q1-3 3-2.5 1-2 3-1 2.5-.3 3 3.5z" fill={C.ink} />
    <Line d="M12.5 2h.01M15.5 1h.01M17 2.5h.01M14 2.8h.01" c={C.orange} w={1.1} />
    <circle cx="12" cy="8.3" r="1.4" fill={C.ink} />
    <circle cx="16.8" cy="8.3" r="1.4" fill={C.ink} />
  </>
);

/** The gate at Frostgate. There is no wall. */
const Gate = () => (
  <>
    <Shade w={14} h={26} />
    <path d="M-15 2V-16Q-15-31 0-31t15 15V2H8.5V-15q0-9-8.5-9t-8.5 9V2z" fill="#cfe3ea" />
    <path d="M0-31q15 0 15 15V2H8.5V-15q0-9-8.5-9z" fill="#93b5c3" />
    <path d="M-15 2V-16Q-15-31 0-31t15 15V2H8.5V-15q0-9-8.5-9t-8.5 9V2z" fill="url(#t-stones)" />
    <path d="M-8.5 2V-15q0-7.5 6-8.8V2z" fill="#6f98a9" />
    <path d="M-8.5 2V-15q0-7.5 6-8.8V2z" fill="url(#t-planks)" />
    <path d="M8.5 2V-15q0-4-2-6.3L5.5 3z" fill="#557d8e" />
    <circle cx="-3.7" cy="-8.5" r=".8" fill={C.yellow} />
    <path d="M-16.5-17q-1-7 4-11.5T0-33.5t12.5 5T16.5-17q-1.3 1-2.2-.5 0-3-1.8-5.5-1.3.8-2-.7-1.8-2.3-4-3-1 1.2-2.5 0-2-.7-4-.6-1.5 1.5-2.7.4-2.5.6-4.3 1.7-.3 1.5-2 1.3-3.7 4-3.8 8-1 1.3-1.7.4z" fill={C.paper} />
    <path d="M-9-24l.9 5 1-6zM-5-25.5l1 6.5 1-6.7zM0-26l.9 5 1-5zM5-25.5l.9 5.5 1-4.7zM12-22l.8 5 .8-4z" fill="#eaf4f6" />
    <path d="M-20 3q2-4 5-3t4-2 4 3q2 1.5 3 2zM6 3q1-3 3.5-3t4-2.5 4.5 3 4 2.5z" fill={C.paper} />
    <path d="M0-31l2.5 3.5L0-24l-2.5-3.5z" fill="var(--c,#ee8aa0)" />
    <Line d="M-18-6v-6M18-6v-6" c={C.ironDark} w={0.8} />
    <path d="M-19.2-14.5h2.4v3h-2.4zM16.8-14.5h2.4v3h-2.4z" fill={C.yellow} />
  </>
);

/** Lanternmarsh's lanterns. */
const Lanterns = () => (
  <>
    <path d="M-20 2Q-21-3-9-4 4-5 14-3q9 1.8 6 5.5Q15 6 0 6T-20 2z" fill="#4d9c94" />
    <path d="M-20 2Q-21-3-9-4 4-5 14-3q9 1.8 6 5.5Q15 6 0 6T-20 2z" fill="url(#t-ripple)" />
    <path d="M-23 5.5 20-1.5l1 2L-22 7.8z" fill={C.woodLight} />
    <Line d="M-18.5 4.7l.7 2.3M-14 4l.7 2.3M-9.5 3.2l.7 2.4M-5 2.5l.7 2.3M-.5 1.7l.7 2.4M4 1l.7 2.4M8.5.3l.7 2.3M13-.5l.7 2.4M17-1.1l.7 2.2" c={C.woodDark} w={0.6} />
    {[[-13, 3, 23, -1], [2, 1, 30, 1], [14, -1, 21, 1]].map(([x, y, h, s]) => (
      <g key={x} transform={`translate(${x} ${y}) scale(${s} 1)`}>
        <Line d={`M0 2Q-1.5 ${-h! / 2} .5 ${-h!}q2.5-3.5 6-1`} c={C.brownDark} w={1.3} />
        <circle cx="6.5" cy={-h! + 4.5} r="6.5" fill="#fbe3a0" fill-opacity="0.38" />
        <Line d={`M6.5 ${-h! - 1}v2`} w={0.6} />
        <path d={`M4.2 ${-h! + 1.5}h4.6l.7 1.5v4.5l-.9 1h-4.2l-.9-1v-4.5z`} fill={C.ink} />
        <path d={`M4.6 ${-h! + 3.3}h3.8v3.7H4.6z`} fill={C.yellow} />
        <path d={`M6.5 ${-h! + 3.8}q1.2 1.2 0 2.7-1.2-1.5 0-2.7z`} fill={C.paper} />
      </g>
    ))}
    <Line d="M-6-15h.01M8-9h.01M-20-14h.01M21-19h.01M-3-26h.01" c={C.yellowLight} w={1.3} />
    <path d="M3.5 6a2.7 1.2 0 1 0 1-1.1zM-17 1a2 .9 0 1 0 .7-.8z" fill={C.greenLight} />
  </>
);

/** Duskport's night crane. */
const Crane = () => (
  <>
    <path d="M-23 6.5V2.5H19v4z" fill={C.woodDark} />
    <path d="M-23 6.5V2.5H19v4z" fill="url(#t-planks)" />
    <Line d="M-20 6.5V9M-10 6.5V9M0 6.5V9M10 6.5V9M17 6.5V9" c={C.brownDark} w={1.3} />
    <Shade w={8} h={24} />
    <path d="M-12 2.5-8-20h7L3 2.5H-1L-3-9h-3l-2 11.5z" fill={C.wood} />
    <Line d="M-10.5-4.5 1.5.5M1.5-4.5-10.5.5M-9-11.5l7.5 5M0-11.5l-7.5 5" c={C.woodDark} w={0.8} />
    <circle cx="-4.5" cy="-13" r="6.5" fill={C.woodLight} />
    <circle cx="-4.5" cy="-13" r="5" fill={C.wood} />
    <Line d="M-4.5-18v10M-9.5-13h10M-8-16.5l7 7M-1-16.5l-7 7" c={C.woodLight} w={0.8} />
    <circle cx="-4.5" cy="-13" r="1.2" fill={C.ink} />
    <path d="M-9-20 19-33l1 2L-3-18z" fill={C.brown} />
    <Line d="M-1-19.5l1 -6M6-23l1-4.3M13-26.5l.8-3.7" c={C.brown} w={0.9} />
    <Line d="M-4.5-19.5 19-32.2v13" w={0.6} />
    <path d="M14.5-19h9v7.5h-9z" fill={C.woodLight} />
    <path d="M20.5-19h3v7.5h-3z" fill={C.wood} />
    <Line d="M14.5-19l9 7.5M23.5-19l-9 7.5M14.5-19h9v7.5h-9z" c={C.woodDark} w={0.6} />
    <path d="M-22 2.5v-6h6.5v6zM-20-3.5v-5h5.5v5z" fill={C.woodLight} />
    <path d="M-17.5 2.5v-6h2v6zM-16.2-3.5v-5h1.7v5z" fill={C.wood} />
    <Line d="M-22-.5h6.5M-20-6h5.5" c={C.woodDark} w={0.6} />
    <path d="M6 2.5V-2.5q2.5-.8 5 0v5z" fill={C.teal} />
    <Line d="M6-1h5M6 1h5" w={0.5} />
    <path d="M-17.5-33.5a5.5 5.5 0 1 0 4.5 7.5 4.7 4.7 0 0 1-4.5-7.5z" fill={C.yellowLight} />
  </>
);

/** Murmurwood's standing stones. */
const Stones = () => (
  <>
    <ellipse cx="0" cy="1" rx="21" ry="6.5" fill={C.leafDark} fill-opacity="0.45" />
    <Shade w={16} h={18} />
    <path d="M-7.5-3-7-17h4l.5 14zM3-3l.5-14h4L8-3z" fill={C.stone} />
    <path d="M-4-17h1l.5 14h-2zM6.5-17h1L8-3H6z" fill={C.stoneDeep} />
    <path d="M-9-16.5l.7-4.7H8.5l1 4.7z" fill={C.stoneLight} />
    <path d="M5-16.5v-4.7h3.5l1 4.7z" fill={C.stoneDark} />
    <path d="M-20 3l1-15q2.5-3.5 5.5-1L-12 3z" fill={C.stoneLight} />
    <path d="M-15.5 3l.3-17 1.7 1L-12 3z" fill={C.stoneDark} />
    <path d="M12 3l1.5-17.5q3-3 5.5.5L20 3z" fill={C.stoneLight} />
    <path d="M17 3l-.2-18.5 2.2 1.5 1 17z" fill={C.stoneDark} />
    <path d="M-5 5.5l.5-9.5q2-2 4.5 0L.5 5.5z" fill={C.stoneLight} />
    <path d="M-2 5.5l.2-10.4L0-4 .5 5.5z" fill={C.stoneDark} />
    <Line d="M-18-7.5h.01M-15.8-7.5h.01M-18-4.5q1.3-1 2.6 0M14.7-9.5h.01M16.7-9.5h.01M14.9-6.5q1 1 2 0M-3.8-1.5h.01M-2-1.5h.01M-3.7.7h1.7" w={0.9} />
    <Line d="M-19.3-1l1.5-1M12.8-2l1.5-1.3M-5.5-19h2M1-19h2.5M-4.7 3.5l1.2-.7" w={0.5} o={0.45} />
    <path d="M-20 3.5q1-2.5 3-2t3 1.5zM12 3.5q1.5-2 3-1.5t3 2z" fill={C.leaf} />
    <path d="M-14-22.5h8q1.5 0 1.5 1.5v3.5q0 1.5-1.5 1.5h-5l-3 2.5.3-2.5q-1.8 0-1.8-1.5v-3.5q0-1.5 1.5-1.5z" transform="translate(0 -5)" fill={C.paper} />
    <Line d="M-13-24.7h6M-13-22.7h4" c={C.stoneDark} w={0.7} />
  </>
);

/** Sable Hollow's hollow tree. */
const Hollow = () => (
  <>
    <Shade w={9} h={26} />
    <path d="M-14 3Q-8 0-7.5-8L-9-19-17-26l.8-1.2L-8-22.5l-2-8 1.3-.6L-5-22.5-2.5-36h1.5L-.7-23 5-31l1.2.7L2.5-20 14-27l.8 1.2L5-15.5 7-7q1.5 7 8 10z" fill={C.brown} />
    <path d="M-.7-23 5-31l1.2.7L2.5-20 14-27l.8 1.2L5-15.5 7-7q1.5 7 8 10H4Q4-9 1-16z" fill={C.brownDark} />
    <Line d="M-6-3q.5-6-.7-11M-4.5-16l-1-4.5M5.5-3q-1-3.5-1.2-6.5M-9 1.5q1.5-1.5 2-3" w={0.6} o={0.45} />
    <path d="M-4.5 2.5v-9q0-4.5 4-4.5t4 4.5v9z" fill={C.ink} />
    <path d="M-4.5 2.5v-9q0-4.5 4-4.5l-1 13.5z" fill={C.red} />
    <circle cx="-2.5" cy="-3.5" r=".5" fill={C.yellow} />
    <circle cx=".6" cy="-6.5" r=".7" fill={C.yellow} />
    <circle cx="2.5" cy="-6.5" r=".7" fill={C.yellow} />
    <path d="M9.5-24.5q-.8-5.5 2-6.5 3.3-.2 3.2 3.5.2 2.5-1.8 3.7z" fill={C.woodLight} />
    <path d="M12-31q3.3-.2 3 3.5.2 2.5-2 3.7-.2-4.5-1-7.2z" fill={C.wood} />
    <circle cx="11.3" cy="-28.5" r="1.1" fill={C.paper} />
    <circle cx="13.5" cy="-28.5" r="1.1" fill={C.paper} />
    <Line d="M11.3-28.5h.01M13.5-28.5h.01" w={0.8} />
    <path d="M12.4-28l.5 1.2h-1z" fill={C.orange} />
    <path d="M-17.5-27.5q-1.5-2.5.7-3.2l1.2-.7.8 1.2 1.7.3-1 1q-.5 1.7-3.4 1.4z" fill={C.ink} />
    <Piece id="toadstools" x={-13} y={4} size={0.75} />
  </>
);

/** The eel, and what's left of the harbour. */
const Eel = () => (
  <>
    <path d="M-24 1Q-15-5 2-5t23 5q-3 8-24 8T-24 1z" fill={C.sea} />
    <path d="M-24 1Q-15-5 2-5t23 5q-3 8-24 8T-24 1z" fill="url(#t-ripple)" />
    <path d="M3 3V-7.5q0-6.5 6-6.5t6 6.5V3h-4V-7.5q0-2.5-2-2.5t-2 2.5V3z" fill="#4a7f6c" />
    <path d="M9-14q6 0 6 6.5V3h-2.5V-7.5Q12.5-11.5 9-14z" fill="#2f5c50" />
    <path d="M-10 4v-7q0-5 4.7-5T-.5-3v7h-3.4v-7q0-1.7-1.4-1.7T-6.7-3v7z" fill="#4a7f6c" />
    <path d="M-5.3-8q4.8 0 4.8 5v7h-2v-7Q-2.5-6-5.3-8z" fill="#2f5c50" />
    <path d="M-19 5v-17q0-7 6-7.5 5.5 0 7.5 2.7.8 1.2-.8 1.5l-5.2 1.3q-3 .5-3 3.5V5z" fill="#4a7f6c" />
    <path d="M-19 5v-4h4.5v4z" fill="#2f5c50" />
    <path d="M-12.5-19.5q5 0 7 2.7.8 1.2-.8 1.5l-3.2.8q-.5-3-3-5z" fill="#2f5c50" />
    <path d="M-17.5-17.5q-2-3 .5-5.5l4 3.7z" fill={C.yellow} />
    <circle cx="-12.3" cy="-17" r="1.2" fill={C.yellow} />
    <Line d="M-12.3-17h.01M-10-14.8l4.2-1" w={0.65} />
    <Line d="M-17.8-9h2.5M-17.8-6h2.5M-17.8-3h2.5M-17.8 0h2.5M4.2-6h2M4.2-3h2M4.2 0h2M-9-1.5h1.5M-9 1h1.5" c={C.yellow} w={0.9} />
    <Line d="M-22 5.5q2-1.2 4 0t4 0M-12 4.7q2-1.2 4 0t4 0M0 3.7q2-1.2 4 0t4 0M9 3.7q2-1.2 4 0t4 0" c={C.paper} w={0.8} />
    <path d="M12 8.5 27 3l1.5 1.5L14 10.5z" fill={C.woodLight} />
    <Line d="M14 10.5V13M19 8.5V11M24 6.5V9M15.5 7.4l1.5 1.8M19 6.1l1.5 1.8M22.5 4.8l1.5 1.8" c={C.woodDark} w={0.8} />
  </>
);

/** Banner Downs' banners. */
const BANNERS: [number, number, number, string, string][] = [
  [-16, 0, 20, C.red, C.cream], [-10, -3, 23, C.teal, C.yellow], [-4, -5, 25, C.yellow, C.redDark], [2.5, -6, 27, C.lilac, C.cream],
  [9, -4.5, 24, C.cream, C.red], [15, -1.5, 21, C.green, C.yellow],
];
const Banners = () => (
  <>
    <path d="M-23 2Q-14-8 1-8t23 10z" fill={C.leaf} />
    <path d="M1-8q15 0 23 10H9Q9-5 1-8z" fill={C.leafDark} />
    <Line d="M-17-.5q8-4.5 16-4.5M-12 .8q7-3 14-3" c={C.leafLight} w={0.6} />
    {BANNERS.map(([x, y, h, a, b], i) => (
      <g key={x} transform={`translate(${x} ${y})`}>
        <path d={`M-.4 1V${-h}h.8V1z`} fill={C.ink} />
        <path d={`M-1 ${-h + 1}h6v11l-3-2.5-3 2.5z`} fill={a} />
        <path d={`M2 ${-h + 1}h3v11l-3-2.5z`} fill={C.ink} fill-opacity="0.2" />
        {i % 3 === 0 && <path d={`M-1 ${-h + 4}h6v2h-6z`} fill={b} />}
        {i % 3 === 1 && <circle cx="2" cy={-h + 5} r="1.7" fill={b} />}
        {i % 3 === 2 && <path d={`M2 ${-h + 2.5}l1.8 2.5L2 ${-h + 7.5}.2 ${-h + 5}z`} fill={b} />}
        <circle cy={-h - 0.5} r=".9" fill={C.yellow} />
      </g>
    ))}
    <Piece id="tent" x={-8} y={5} size={0.6} colors="--roof:#5b9bd8" />
  </>
);

/** Statue of Kevin, by Kevin. */
const Kevin = () => (
  <>
    <Shade w={9} h={28} />
    <path d="M-12 2.5h24V0h-24zM-10 0H10v-2.5h-20z" fill={C.stoneLight} />
    <path d="M5 2.5h7V0H5zM4 0h6v-2.5H4z" fill={C.stoneDark} />
    <path d="M-8-2.5v-9.5H8v9.5z" fill={C.stoneLight} />
    <path d="M3.5-2.5v-9.5H8v9.5z" fill={C.stoneDark} />
    <path d="M-9-12h18v-1.7H-9z" fill={C.stone} />
    <path d="M-5.5-9.5h8.5v4.5h-8.5z" fill={C.yellow} />
    <Line d="M-4-8.2h5.5M-4-6.5h3.5" c={C.brown} w={0.6} />
    {/* The man himself. */}
    <path d="M1-28q6 3 6.5 14.3H2z" fill={C.blueDark} />
    <path d="M-4.5-13.7l.7-7h7l.8 7H1.3L-.3-19l-1.6 5.3z" fill={C.ironLight} />
    <path d="M.5-20.7h2.7l.8 7H1.3L-.3-19z" fill={C.iron} />
    <path d="M-4.7-20l-.3-8.5H3.5l.2 8.5z" fill={C.ironLight} />
    <path d="M0-28.5h3.5l.2 8.5H.5z" fill={C.iron} />
    <path d="M-4.5-28.5l-4-7 1.7-1.2 5.2 7.5z" fill={C.ironLight} />
    <path d="M-8.7-35.5l-4-9 .3-2.5 2 1.5 3.5 9z" fill={C.paper} />
    <path d="M-10.5-35.5l5-2.3.5 1.2-5 2.3z" fill={C.yellow} />
    <path d="M3-28l4 4-3.3 3.5-1-1.2 2-2.3L1.7-26z" fill={C.iron} />
    <circle cx="-.6" cy="-31.3" r="3.2" fill={C.ironLight} />
    <path d="M-.6-34.5a3.2 3.2 0 0 1 0 6.4q1.7-3.2 0-6.4z" fill={C.iron} />
    <path d="M-3.8-31.7q.4-3.8 4.2-3.8 3.3.5 2.7 4.3-1.5-2.3-4-2-1.5.3-2.9 1.5z" fill={C.yellow} />
    <Line d="M-2-31h.01M0-31h.01M-1.7-29.5q.9.5 1.7 0" w={0.65} />
    <path d="M4-35.5q-.3-1.5 1-1.7l1 .5-.7.5q.1 1.2-1.3.7z" fill={C.paper} />
    <path d="M12.5 2q-2-4.5 1.5-6.5 1 2.5 3 2.7t.5 4z" fill={C.green} />
    <Line d="M13.5 1l1-3.5M15 1.3l1.2-2" c={C.pink} w={0.9} />
  </>
);

/** Highkeep's stairs, and presumably Highkeep. */
const Stairs = () => (
  <>
    <Shade w={13} h={32} />
    <path d="M-15 3-9-12-7.5-26-5-31H5l3 6L9.5-12 16 3z" fill="#a98370" />
    <path d="M1-31h4l3 6L9.5-12 16 3H5l1-12-4-10z" fill="#6d4f43" />
    <path d="M1-31h4l3 6L9.5-12 16 3H5l1-12-4-10z" fill="url(#t-hatch)" />
    <path d="M-5.5-31v-10h1.7v-2h2v2h3.3v-2h2v2H5.5v10z" fill={C.cream} />
    <path d="M1.5-31v-12h2v2h2v10z" fill={C.creamDark} />
    <path d="M-1.5-33.5v-3.3a1.2 1.2 0 0 1 2.5 0v3.3z" fill={C.ink} />
    <path d="M-.4-43v-7H.4v7z" fill={C.ink} />
    <path d="M.4-50l6 1.7-6 2z" fill="var(--c,#5b9bd8)" />
    <Line d="M-12 1.5 8-5-6.5-11.5 6.5-17-5-22 5-26.5-2-30.5" c={C.ink} w={2.4} o={0.35} />
    <Line d="M-12 .8 8-5.7-6.5-12.2 6.5-17.7-5-22.7 5-27.2-2-31" c={C.cream} w={1.7} />
    <Line d="M-12 .8 8-5.7-6.5-12.2 6.5-17.7-5-22.7 5-27.2-2-31" c={C.woodDark} w={1.7} o={0.4} />
    <path d="M-12 .8 8-5.7-6.5-12.2 6.5-17.7-5-22.7 5-27.2-2-31" fill="none" stroke={C.cream} stroke-width="1.7" stroke-dasharray=".9 .6" />
    <path d={`${scallop(-10, -20, 6, 2.2, 8)}${scallop(12, -27, 5.5, 2, 8)}`} fill={C.paper} />
    <path d="M-15 4v-4h5v4z" fill={C.woodLight} />
    <path d="M-12 0h2v4h-2z" fill={C.wood} />
    <Line d="M-15 2h5M-12.5 0v4" c={C.woodDark} w={0.5} />
  </>
);

/** Glory Coast's lighthouse. */
const Lighthouse = () => (
  <>
    <path d="M-2-32.5-21-39.5q-1.5 6 0 13zM3-32.5 22-38.5q1.5 5 0 11z" fill="#fffaf0" fill-opacity="0.45" />
    <Shade w={8} h={32} />
    <path d="M-17 4l4-6 6-2h13l7 2.5L17.5 4Q0 7.5-17 4z" fill={C.stoneLight} />
    <path d="M5-4h1l7 2.5L17.5 4q-4 1-8.5 1.5z" fill={C.stoneDark} />
    <path d="M-6.5-3.5-4.3-29h9L7-3.5q-6.7 2-13.5 0z" fill={C.paper} />
    <path d="M-6.1-8h12.7l.4 4.5q-6.7 2-13.5 0zM-5.2-18.5l.5-5.5h9.5l.5 5.5zM-5.6-13.2l-.5 5.2h12.7l-.4-5.2z" fill={C.red} />
    <path d="M-5.6-13.2l-.5 5.2h12.7l-.4-5.2z" fill={C.paper} />
    <path d="M2.3-29h2.4L7-3.5q-2 .6-4 .9z" fill={C.ink} fill-opacity="0.24" />
    <path d="M-6-29H6.5v1.7H-6zM-5.5-29v-2.5M6-29v-2.5" fill={C.ink} />
    <Line d="M-5.7-29v-2.7M-2-29v-2.7M2.5-29v-2.7M6.2-29v-2.7M-6-31.5H6.5" w={0.5} />
    <path d="M-3.5-29v-6.5h7.5v6.5z" fill={C.yellow} />
    <path d="M-1.5-32.3a1.7 1.7 0 1 1 3.5 0 1.7 1.7 0 1 1-3.5 0z" fill={C.paper} />
    <Line d="M-1-29v-6.5M1.5-29v-6.5" w={0.45} />
    <path d="M-5-35.3Q-3-40 .2-40.5 3.5-40 5.5-35.3z" fill={C.redDark} />
    <circle cx=".2" cy="-41.2" r="1" fill={C.yellow} />
    <path d="M-1.7-2.7V-7a1.9 1.9 0 0 1 3.8 0v4.3z" fill={C.ink} />
    <path d="M-1-15v-2.5a1.2 1.2 0 0 1 2.4 0v2.5zM-.9-23v-2a1.1 1.1 0 0 1 2.2 0v2z" fill={C.teal} />
    <Line d="M-18 6q2.3-1.5 4.6 0t4.6 0 4.6 0 4.6 0 4.6 0 4.6 0 4.6 0" c={C.paper} w={0.9} />
    <Line d="M-15-12q1.5-1.5 2.7 0 1.2-1.5 2.7 0M13-19q1.3-1.3 2.3 0 1-1.3 2.3 0M-14-22q1.3-1.3 2.3 0 1-1.3 2.3 0" w={0.65} />
  </>
);

/** Whitefell's oldest resident. */
const Frozen = () => (
  <>
    <Shade w={16} h={20} />
    <path d="M-18 3l1.5-20L-9-25.5 8.5-26l8 6.5L18.5 3q-18 2-36.5 0z" fill="#bcd9e4" />
    <path d="M8.5-26l8 6.5L18.5 3l-8 .7L9.5-18z" fill="#86afc0" />
    <path d="M-9-25.5 8.5-26l1 8-15.5.7z" fill="#e4f1f5" />
    {/* It isn't moving. That's the main thing. */}
    <path d="M-12 1.5V-7q-2 1-2.3 4.5l-1.2-.2Q-15.5-10-11-12.5-9.5-17-4.5-16.5q8-1.5 10.5 2.5Q8-11 7.5 1.5h-4V-3.5q-3.5 1-7-.2V1.5z" fill="#4c7688" />
    <path d="M-12-7.5q-3 5.5-5.5 4.5l.2 1.3q4.7.5 7.3-4.8z" fill={C.paper} />
    <Line d="M-9.5-11.5h.01" c={C.paper} w={1.2} />
    <Line d="M-3-14.5l-.7 3M0-15l-.5 3M3-14.5l-.2 3M5.5-12.5l.2 3M-1.5-9l-.4 2.7M2-9l0 2.7M4.5-8l.2 2.7" c="#86afc0" w={0.6} />
    <Line d="M-15.5-14l3-7M-13.5-12l1.5-3.5M-3-21.5l4-3M13-14l2 9M12.5-8l1.3 6" c={C.paper} w={0.8} />
    <path d="M-21 4q2-3.5 5-2.5t4 .5 4 2q-7 1.5-13 0zM8 4q2-3 4.5-2t5-2.5 5 4.5q-7 1.5-14.5 0z" fill={C.paper} />
    <Line d="M19.5 3l-2.5-13" c={C.wood} w={0.9} />
    <path d="M12.5-9.5q4-3.2 9.3-1.7l-.2 1.2q-4.5-.8-8.4 1.3z" fill={C.iron} />
  </>
);

/** The old crown, half buried, still over budget. */
const OldCrown = () => (
  <>
    <Shade w={16} h={18} />
    <path d="M-16 1-18-15l5.5 5L-10-22l4.5 11L0-24.5l5 13.5 3.5-6 2 6.5 6.5-4L15.5 1z" fill={C.yellow} />
    <path d="M0-24.5l5 13.5 3.5-6 2 6.5 6.5-4L15.5 1H6.5z" fill={C.yellowDark} />
    <path d="M-16.5-3.5q16.5 3.5 32.5 0V1q-16 3-32 0z" fill={C.woodLight} />
    <path d="M7-2.2q5-.3 9-1.3V1q-4 .9-8.5 1.3z" fill={C.wood} />
    <circle cx="-18" cy="-15.5" r="1.5" fill={C.red} />
    <circle cx="-10" cy="-22.5" r="1.5" fill={C.teal} />
    <circle cy="-25" r="1.7" fill={C.red} />
    <circle cx="17" cy="-14.5" r="1.5" fill={C.teal} />
    <path d="M-1.7-.3L0-2.5 1.7-.3 0 1.8z" fill={C.red} />
    <path d="M-10.5-1l1.6-1.8L-7.2-.7l-1.7 2zM7.5-.8l1.5-1.9 1.6 1.8-1.5 2z" fill={C.teal} />
    <Line d="M-12.5-9l1.5 3-1 2.5M8.5-16.5l-1 4 1.5 2M-4-9l1.5 3.5M3-12l-1.5 4" c={C.woodDark} w={0.6} />
    <path d="M-22 4q3-5 8-3.5t10 1 9-1.5 8 1 9 3z" fill={C.leaf} />
    <path d="M9 1q3-1.5 5 0t8 3H10.5Q11 2 9 1z" fill={C.leafDark} />
    <Line d="M-15.5 0q-2-4-.5-7t-1-5M-14.5-1q2-3 1-6" c={C.green} w={0.8} />
    <Line d="M-16.3-3h.01M-16-6.5h.01M-17-9.5h.01M-13.8-5h.01M-14.7-3h.01M-16.9-12h.01" c={C.green} w={1.7} />
    <Line d="M-18 3l-.6-1.7M-17 3l.3-1.7M-6 3l-.6-1.6M-5 3l.4-1.6M4 3l-.5-1.7M5 3l.5-1.6M16 3l-.5-1.6" c={C.leafLight} w={0.55} />
  </>
);

const SIGHTS: Record<string, () => JSX.Element> = {
  pondside: Ducks,
  butterby: Churn,
  saltlick: Salt,
  henfield: Hen,
  oddwick: Maze,
  pennyworth: Penny,
  gloomwood: Haunted,
  tollbridge: Bridge,
  anvil: Anvil,
  ladleford: Pot,
  cinder: Mine,
  frostgate: Gate,
  lantern: Lanterns,
  duskport: Crane,
  murmur: Stones,
  sable: Hollow,
  eel: Eel,
  banner: Banners,
  valour: Kevin,
  highkeep: Stairs,
  glory: Lighthouse,
  whitefell: Frozen,
  crown: OldCrown,
};

/** The sight at a region, if it has one. */
export function Sight({ region }: { region: string }) {
  const Art = SIGHTS[region];
  return Art ? <Art /> : null;
}
