/**
 * Small coloured pictures for tabs, notices and headings, 32 x 32. Like the plain ones in src/ui/Icon.tsx, they always
 * stand beside the word for what they are. They have to read on teal, cream and mustard, so no ink at the edges.
 */
import type { ComponentChildren } from 'preact';
import { still } from '../still';
import { Line } from './Line';
import { C } from './palette';
import { flecks, grid, scallop } from './strokes';

const Coin = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 10})`}>
    <circle r="11" fill={C.paper} />
    <circle r="10" fill={C.yellow} />
    <path d="M2.5-9.7a10 10 0 0 1 0 19.4q4.5-9.7 0-19.4z" fill={C.yellowDark} />
    <circle r="7" fill="none" stroke={C.woodDark} stroke-opacity="0.6" stroke-width="1.1" />
    <path d="M-1.5-4.5h3v9h-3z" fill={C.brownDark} />
    <Line d="M-7.5-2q1-4 4-5.5" c={C.paper} w={1.4} />
  </g>
);

const BADGES = {
  build: () => (
    <>
      <path d="M3 17.5h20V30H3z" fill={C.paper} />
      <path d="M18 17.5h5V30h-5z" fill={C.creamDark} />
      <path d="M.8 18.6 7.4 9.8h11.4l6.4 8.8z" fill={C.red} />
      <path d="M14.6 9.8h4.2l6.4 8.8H19z" fill={C.redDark} />
      <Line d={grid(5.4, 12.6, 5, 1, 3, 0, 'q.9 1.3 1.8 0')} c={C.redDeep} w={0.8} />
      <path d="M8.4 30v-6.6a2.6 2.6 0 0 1 5.2 0V30z" fill={C.brown} />
      <path d="M15.4 21h3.4v3.6h-3.4zM4.4 21h2.8v3.6H4.4z" fill={C.yellow} />
      <Line d="M30 29.4 19.4 6" c={C.woodLight} w={3} />
      <Line d="M30.6 28.6 20.4 6" c={C.wood} w={1} />
      <path d="M12.6 7.6 22.4 1.4l3.2 1 1.4 3-1.6 2.8-3.4-.6-6.8 4.4z" fill={C.ironLight} />
      <path d="M14.4 10.4l1-1.2 6.4-3.6 4.4.4.8-.6-1.6 2.8-3.4-.6-6.8 4.4z" fill={C.iron} />
    </>
  ),
  people: () => (
    <>
      {([[8.4, 26.6, '#e2a33c', '#b97a1d'], [23.6, 26.6, '#6fb0a6', '#4b8c83'], [16, 29.6, C.red, C.redDark]] as const).map(([x, y, c, d]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M-6.5 0v-2.2q0-1.6 2-2.1l2.8-7.6h3.4l2.8 7.6q2 .5 2 2.1V0z" fill={c} />
          <path d="M.7-11.9h1l2.8 7.6q2 .5 2 2.1V0H1.5q1.5-5-.8-11.9z" fill={d} />
          <circle cy="-15.5" r="4.7" fill={c} />
          <path d="M1-20.1a4.7 4.7 0 0 1 0 9.2q2.5-4.6 0-9.2z" fill={d} />
          <Line d="M-2.8-17q.7-1.5 2-1.9" c={C.paper} w={1} />
          <path d="M-3.7-11.8h7.4v1.4h-7.4z" fill={d} />
        </g>
      ))}
      <path d="M9.8 12.2q6.2-2.7 12.4 0-6.2 2.4-12.4 0z" fill={C.yellowDark} />
      <path d="M12.8 11.7q.4-4.9 3.2-4.9t3.2 4.9q-3.2 1.2-6.4 0z" fill={C.yellow} />
      <path d="M12.7 10.5q3.3 1.1 6.6 0v1.3q-3.3 1.1-6.6 0z" fill={C.redDeep} />
    </>
  ),
  trade: () => (
    <>
      <Line d="M4 30V13M28 30V13" c={C.woodDark} w={2.2} />
      <path d="M5.5 14h21v8h-21z" fill={C.brownDark} fill-opacity="0.75" />
      <path d="M2.5 21.5h27V30h-27z" fill={C.woodLight} />
      <path d="M22 21.5h7.5V30H22z" fill={C.wood} />
      <Line d="M2.5 25.7h27M9.5 21.5V30M16.5 21.5V30M23.5 21.5V30" c={C.woodDark} w={0.7} />
      <circle cx="8.5" cy="19.8" r="2.5" fill={C.red} />
      <circle cx="12.6" cy="19.8" r="2.5" fill={C.leaf} />
      <path d="M16.5 21.5v-4.6h4.4v4.6zM22 21.5q-.4-4.8 2.4-4.8t2.4 4.8z" fill={C.creamDark} />
      <path d="M1.5 12 4.6 3.5h22.8L30.5 12z" fill={C.paper} />
      <path d="M1.5 12 4.6 3.5h4.5L7.3 12zM13.1 12l.5-8.5h4.8l.5 8.5zM24.7 12l-1.8-8.5h4.5L30.5 12z" fill={C.red} />
      <path d="M1.5 11.8h5.8q0 3.4-2.9 3.4t-2.9-3.4zM13.1 11.8h5.8q0 3.4-2.9 3.4t-2.9-3.4zM24.7 11.8h5.8q0 3.4-2.9 3.4t-2.9-3.4z" fill={C.red} />
      <path d="M7.3 11.8h5.8q0 3.4-2.9 3.4t-2.9-3.4zM18.9 11.8h5.8q0 3.4-2.9 3.4t-2.9-3.4z" fill={C.paper} />
      <path d="M27.4 3.5 30.5 12h-3l-2.2-8.5z" fill={C.ink} fill-opacity="0.2" />
    </>
  ),
  crown: () => (
    <>
      <path d="M4.5 27 2 10l7.7 6L16 4.5 22.3 16l7.7-6-2.5 17z" fill={C.yellow} />
      <path d="M16 4.5 22.3 16l7.7-6-2.5 17H18q4.5-9-2-22.5z" fill={C.yellowDark} />
      <path d="M3.9 23h24.2l-.6 5h-23z" fill={C.red} />
      <path d="M20 23h8.1l-.6 5h-8.3z" fill={C.redDark} />
      <path d="M9 25.5h.01M16 25.5h.01M23 25.5h.01" stroke={C.yellowLight} stroke-width="2.4" stroke-linecap="round" />
      <path d="M2.2 9h.01M16 4h.01M29.8 9h.01" stroke={C.paper} stroke-width="4.2" stroke-linecap="round" />
      <path d="M16 13.5l2.2 3.5-2.2 3.5-2.2-3.5z" fill={C.teal} />
    </>
  ),
  accounts: () => (
    <>
      <path d="M3 5.5 15.5 4v24.5L3 27z" fill={C.redDark} />
      <path d="M29 5.5 16.5 4v24.5L29 27z" fill={C.redDark} />
      <path d="M4.5 4.5q6-1.4 11.5 1.3V27Q10.5 24.5 4.5 25.6z" fill={C.paper} />
      <path d="M27.5 4.5q-6-1.4-11.5 1.3V27q5.5-2.5 11.5-1.4z" fill={C.cream} />
      <path d="M16 5.8q2-1 4-1.5v21.1Q18 26 16 27z" fill={C.creamDark} />
      <Line d="M6.6 8.8q3.7-.5 7 .7M6.6 12.2q3.7-.5 7 .7M6.6 15.6q3.7-.5 7 .7M6.6 19q3.7-.5 7 .7" c={C.stone} w={1} />
      <Line d="M21 8.7q2.2-.5 4.5-.3M21 12.1q2.2-.5 4.5-.3M21 15.5q2.2-.5 4.5-.3" c={C.stone} w={1} />
      <Line d="M20.8 20.3q2.3-.6 4.9-.3M20.8 22.2q2.3-.6 4.9-.3" c={C.red} w={1} />
      <Line d="M30.5 1.5 22 16.5" c={C.paper} w={2.6} />
      <Line d="M30.5 1.5 24.8 11.5" c={C.creamDeep} w={0.8} />
      <path d="M23.2 13.6 21.3 18l3.6-3.2z" fill={C.ink} />
    </>
  ),
  map: () => (
    <>
      <path d="M2.5 7l9-3v22l-9 3z" fill={C.leafLight} />
      <path d="M11.5 4l9 3v22l-9-3z" fill={C.leaf} />
      <path d="M20.5 7l9-3v22l-9 3z" fill={C.leafLight} />
      <path d="M2.5 20q5-3 9-1t9 0 9-3V26l-9 3-9-3-9 3z" fill={C.river} />
      <path d="M11.5 19.3q4.5 2 9-.3V29l-9-3z" fill={C.tealDark} />
      <path d="M5 11.5l2.5-4 2.5 3.5z" fill={C.greenDark} />
      <Line d="M5.5 16.5l2-.8M9.5 15l2.3-1M13.8 13.7l2.2.8M18 15l2.2.3" c={C.red} w={1.5} />
      <path d="M24 17q-4.5-5-4.5-8a4.5 4.5 0 0 1 9 0q0 3-4.5 8z" fill={C.red} />
      <circle cx="24" cy="9" r="1.7" fill={C.paper} />
    </>
  ),
  coin: () => (
    <>
      <circle cx="12.5" cy="18.5" r="10.5" fill={C.yellowDark} />
      <circle cx="12.5" cy="18.5" r="7.5" fill="none" stroke={C.woodDark} stroke-opacity="0.5" />
      <Coin x={20} y={13} r={10} />
    </>
  ),
  food: () => (
    <>
      <ellipse cx="16" cy="25" rx="14.5" ry="4.6" fill={C.stoneLight} />
      <ellipse cx="16" cy="24" rx="14.5" ry="4.6" fill={C.paper} />
      <ellipse cx="16" cy="24" rx="10.5" ry="3" fill={C.creamDark} />
      <path d="M4.5 20.5q-1.5-8 5-11 7-3 14-.5 6 2.5 4.5 11.5-11.5 3.7-23.5 0z" fill="#d98f3f" />
      <path d="M18 8.2q3.2 0 5.5.8 6 2.5 4.5 11.5-4 1.3-8 1.7Q24 15 18 8.2z" fill="#a9622a" />
      <Line d="M9 11.5q2.5 1.5 2.5 5.5M14 9.8q2.5 1.7 2.5 6M19 9.8q2.3 1.7 2.3 5.5" c={C.yellowLight} w={1.9} />
      <Line d="M10 7q-1.8-1.7 0-3.3T10 .8M16 6q-1.8-1.7 0-3.2M22 7q-1.8-1.7 0-3.3T22 .8" c={C.paper} w={1.3} o={0.85} />
    </>
  ),
  fuel: () => (
    <>
      <path d="M3 22.5 25.5 28l1.5-4.5L4.5 18z" fill={C.wood} />
      <path d="M29 22.5 6.5 28 5 23.5 27.5 18z" fill={C.woodLight} />
      <ellipse cx="5.7" cy="25.8" rx="1.9" ry="2.6" transform="rotate(14 5.7 25.8)" fill={C.creamDark} />
      <ellipse cx="26.3" cy="25.8" rx="1.9" ry="2.6" transform="rotate(-14 26.3 25.8)" fill={C.creamDark} />
      <path d="M16 23.5q-8.5-.5-8.5-8 0-4.5 4-7.5 0 2.7 1.8 3.5-.4-6.5 5-10-.4 4.2 2.8 6.9 3.7 3.2 3.4 7.6-.6 7-8.5 7.5z" fill={C.red} />
      <path d="M16 23.5q-5-.4-5-5 0-2.9 2.4-4.8.3 1.9 1.6 2.2-.2-3.8 3-6 0 2.7 1.7 4.3 1.9 1.9 1.7 4.5-.4 4.5-5.4 4.8z" fill={C.yellow} />
      <path d="M16.2 23.5q-2.5-.3-2.5-2.5 0-1.9 1.8-3.2.4 1.1 1.3 1 1.5 1 1.4 2.4-.3 2.1-2 2.3z" fill={C.paper} />
    </>
  ),
  bed: () => (
    <>
      <path d="M2.5 6h3v23h-3zM26.5 11h3v18h-3z" fill={C.woodDark} />
      <path d="M4 8.5h4.5V22H4z" fill={C.wood} />
      <path d="M5 17.5h22v7H5z" fill={C.paper} />
      <path d="M6.5 13.5q0-1.5 1.5-1.5h5q1.5 0 1.5 1.5v4.5h-8z" fill={C.cream} />
      <path d="M12.5 18.5q0-3.5 3.5-3.5h10.5v10h-14z" fill={C.red} />
      <path d="M12.5 18.5q0-3.5 3.5-3.5 1.5 1.5 1 3.5l-.5 6.5h-4z" fill={C.redDark} />
      <Line d="M19.5 15v10M23 15v10M17 18.5h9.5M16.8 21.7h9.7" c={C.yellow} w={0.9} />
      <path d="M2.5 24.5h27v2.2h-27z" fill={C.woodDark} />
      <circle cx="4" cy="5.5" r="1.9" fill={C.yellow} />
      <circle cx="28" cy="10.5" r="1.9" fill={C.yellow} />
    </>
  ),
  mood: () => (
    <>
      <circle cx="16" cy="16.5" r="13" fill={C.yellow} />
      <path d="M19.5 4a13 13 0 0 1 0 25q6-12.5 0-25z" fill={C.yellowDark} />
      <Line d="M11 13v2.2M20.5 13v2.2" w={3} />
      <Line d="M9 19.5q7 7.5 13.8 0" w={2.3} />
      <path d="M8.3 18.3l1.6 2M23.6 18.3l-1.6 2" stroke={C.ink} stroke-width="1.6" stroke-linecap="round" />
      <Line d="M6 11.5q1.5-3.7 5-5.2" c={C.paper} w={1.5} />
    </>
  ),
  medal: () => (
    <>
      <path d="M8 1.5h6.5l3 11-5 2z" fill={C.red} />
      <path d="M24 1.5h-6.5l-3 11 5 2z" fill={C.redDark} />
      <circle cx="16" cy="20.5" r="10" fill={C.yellow} />
      <path d="M18.5 10.8a10 10 0 0 1 0 19.4q4.5-9.7 0-19.4z" fill={C.yellowDark} />
      <path d="M16 13.5l2.1 4.6 5 .5-3.7 3.4 1 5-4.4-2.5-4.4 2.5 1-5-3.7-3.4 5-.5z" fill={C.paper} />
    </>
  ),
  goal: () => (
    <>
      <path d="M5 3h22v26l-3-2-3 2-2.5-2-2.5 2-2.5-2-2.5 2-3-2-3 2z" fill={C.paper} />
      <path d="M22 3h5v26l-3-2-2 1.4z" fill={C.creamDark} />
      <Line d="M14.5 9h7M14.5 15.5h7M14.5 22h5" c={C.stoneDark} w={1.5} />
      <Line d="M8 8.5l1.6 1.8L12.5 7M8 15l1.6 1.8 2.9-3.3M8 21.5l1.6 1.8 2.9-3.3" c={C.green} w={1.8} />
    </>
  ),
  house: () => (
    <>
      <path d="M21 5h3.5v6H21z" fill={C.brown} />
      <path d="M5 14.5h22V29H5z" fill={C.paper} />
      <path d="M20.5 14.5H27V29h-6.5z" fill={C.creamDark} />
      <Line d="M5.5 21.5h21M12 15v14M20.5 15v14M5.5 15v14M26.5 15v14" c={C.brown} w={1.3} />
      <path d="M2 16 16 3.5 30 16z" fill={C.teal} />
      <path d="M16 3.5 30 16H20z" fill={C.tealDark} />
      <Line d={grid(9.5, 11.5, 3, 1, 4, 0, 'q1 1.3 2 0') + grid(12.5, 8.7, 2, 1, 3.5, 0, 'q1 1.3 2 0')} c={C.ink} w={0.7} o={0.5} />
      <path d="M13.5 29v-6h5v6z" fill={C.redDark} />
      <path d="M7.3 17h3v3h-3zM22 17h3v3h-3z" fill={C.yellow} />
    </>
  ),
  key: () => (
    <>
      <circle cx="10" cy="12" r="6.5" fill="none" stroke={C.yellow} stroke-width="4" />
      <path d="M14.5 16.5l13 11.5-2.5 2.7-3-2.7 1-1.3-2-1.7-1.7 1.7L12 19.5z" fill={C.yellow} />
      <path d="M6 7.5a6.5 6.5 0 0 0-2 5" fill="none" stroke={C.yellowLight} stroke-width="1.5" />
    </>
  ),
  letter: () => (
    <>
      <path d="M3 7h26v18H3z" fill={C.paper} />
      <path d="M3 25l10-9.5h6L29 25z" fill={C.creamDark} />
      <path d="M3 7l13 11L29 7z" fill={C.cream} />
      <Line d="M3 7l13 11L29 7" c={C.creamDeep} w={1.2} />
      <circle cx="16" cy="17.5" r="3.8" fill={C.red} />
      <path d="M16 13.7a3.8 3.8 0 0 1 0 7.6q1.8-3.8 0-7.6z" fill={C.redDark} />
    </>
  ),
  trouble: () => (
    <>
      <path d="M16 3l14 25H2z" fill={C.yellow} />
      <path d="M16 3l14 25H20z" fill={C.yellowDark} />
      <Line d="M16 12v8M16 24.3h.01" c={C.ink} w={3.2} />
    </>
  ),
  /** A caravan, on its way to somewhere it can overcharge. */
  wagon: () => (
    <>
      <path d="M3 13.5h22L23 23H5z" fill={C.wood} />
      <path d="M18 13.5h7L23 23h-5z" fill={C.woodDark} />
      <path d="M2.2 13.8Q1.5 5 5.5 3h16.5q4.5 2 3.7 10.8z" fill={C.cream} />
      <path d="M18.5 3h3.5q4.5 2 3.7 10.8h-5Q21.5 6.5 18.5 3z" fill={C.creamDark} />
      <path d="M7 13.8q-.7-8 1-10.8h3.5q-1.3 4-1 10.8zM14.7 13.8q-.2-7.5.4-10.8h3q.8 4 .6 10.8z" fill={C.teal} />
      <Line d="M1.7 13.9h24.6" c={C.brownDark} w={1.4} />
      <Line d="M24.5 20l6 1.5" c={C.woodDark} w={1.6} />
      {[8.5, 20.5].map((x) => (
        <g key={x}>
          <circle cx={x} cy="23.5" r="5.5" fill={C.brownDark} />
          <circle cx={x} cy="23.5" r="3.8" fill={C.woodLight} />
          <Line d={`M${x} 19.7v7.6M${x - 3.8} 23.5h7.6M${x - 2.7} 20.8l5.4 5.4M${x + 2.7} 20.8l-5.4 5.4`} c={C.brownDark} w={0.9} />
          <circle cx={x} cy="23.5" r="1.4" fill={C.ironDark} />
        </g>
      ))}
    </>
  ),
  tools: () => (
    <>
      <Line d="M7 28 22.5 8.5" c={C.woodLight} w={3.2} />
      <Line d="M7.8 28.2 23 9.2" c={C.wood} w={1.1} />
      <path d="M14.5 5.5 19 2l9.5 7.5-1.8 5-4-.8-1.6-2.3-4.3-1.7z" fill={C.ironLight} />
      <path d="M17 9.7l1.7-2.4 8.9 5-.9 2.2-4-.8-1.6-2.3z" fill={C.iron} />
      <Line d="M25 28 9.5 8.5" c={C.woodLight} w={3.2} />
      <Line d="M25.7 27.3 10.4 8" c={C.wood} w={1.1} />
      <path d="M2 14.5Q3 6.5 10 3.5q4-1.5 8 0-5 1-7 4l1.5 2-3 3-2-1.2Q4 11.5 2 14.5z" fill={C.ironLight} />
      <path d="M2 14.5q2-4 6-6.5l1.5.6 1.5-1 1.5 1.9-3 3-2-1.2Q4 11.5 2 14.5z" fill={C.iron} />
    </>
  ),
  fire: () => (
    <>
      <path d="M4 29.5V17l12-8.5L28 17v12.5z" fill={C.ink} fill-opacity="0.85" />
      <Line d="M4.5 29V17.5L16 9.5M27.5 29V17.5L16 9.5M9 29V15M23 29V15M5 22h22" c={C.brown} w={1.7} />
      <path d="M16 29.5q-8.5-.5-8.5-8 0-4.5 4-7.5 0 2.7 1.8 3.5-.6-9 4.5-14.5 0 5.5 3 8.9 4.1 4.5 3.7 9.6-.6 7.5-8.5 8z" fill={C.red} />
      <path d="M16 29.5q-5-.4-5-5 0-2.9 2.4-4.8.3 1.9 1.6 2.2-.2-3.8 3-6 0 2.7 1.7 4.3 1.9 1.9 1.7 4.5-.4 4.5-5.4 4.8z" fill={C.yellow} />
    </>
  ),
  ill: () => (
    <>
      <path d="M7 12.5h18V26q0 4-4 4H11q-4 0-4-4z" fill={C.green} />
      <path d="M19.5 12.5H25V26q0 4-4 4h-2.5q3-7 1-17.5z" fill={C.greenDark} />
      <path d="M10 6.5h12v6H10z" fill={C.greenLight} />
      <path d="M9 2h14v5H9z" fill={C.woodLight} />
      <path d="M18.5 2H23v5h-4.5z" fill={C.wood} />
      <path d="M9.5 16h13v10h-13z" fill={C.paper} />
      <path d="M14.5 17.3h3v2.3h2.3v3h-2.3v2.3h-3v-2.3h-2.3v-3h2.3z" fill={C.red} />
      <Line d="M9 14.3v3" c={C.greenLight} w={1.3} />
    </>
  ),
  /** Good news about the weather, or bad. */
  sun: () => (
    <>
      <path d={Array.from({ length: 12 }, (_, i) => `M16 16 ${(16 + Math.cos((i * Math.PI) / 6 - 0.13) * 15).toFixed(1)} ${(16 + Math.sin((i * Math.PI) / 6 - 0.13) * 15).toFixed(1)}L${(16 + Math.cos((i * Math.PI) / 6 + 0.13) * 15).toFixed(1)} ${(16 + Math.sin((i * Math.PI) / 6 + 0.13) * 15).toFixed(1)}z`).join('')} fill={C.orange} />
      <circle cx="16" cy="16" r="8.5" fill={C.yellow} />
      <path d="M18 7.7a8.5 8.5 0 0 1 0 16.6q4-8.3 0-16.6z" fill={C.yellowDark} />
      <Line d="M13 14.7v1.2M18.5 14.7v1.2M12.5 18.5q3.3 3 6.5 0" w={1.5} />
    </>
  ),
  frost: () => (
    <>
      <circle cx="16" cy="16" r="14" fill={C.blue} />
      <path d="M19.5 2.5a14 14 0 0 1 0 27q6-13.5 0-27z" fill={C.blueDark} />
      <g fill="none" stroke={C.paper} stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        {[0, 60, 120].map((a) => (
          <path key={a} d="M0-10.5v21M-3-9l3 3 3-3M-3 9l3-3 3 3" transform={`translate(16 16) rotate(${a})`} />
        ))}
      </g>
    </>
  ),
  harvest: () => (
    <>
      <Line d="M9 29q2-10 7-10t7 10M16 29V12" c={C.yellowDark} w={1.8} />
      {[[16, 12, 0], [9.5, 16, -24], [22.5, 16, 24]].map(([x, y, a]) => (
        <g key={a} transform={`translate(${x} ${y}) rotate(${a})`}>
          <path d="M0-12q2.6 2.5 0 5-2.6-2.5 0-5zM-3.6-7.5q3.5.6 3.3 4-3.5-.4-3.3-4zM3.6-7.5q-3.5.6-3.3 4 3.5-.4 3.3-4zM-3.6-3.5Q-.1-2.9-.3.5q-3.5-.4-3.3-4zM3.6-3.5Q.1-2.9.3.5q3.5-.4 3.3-4z" fill={C.yellow} />
          <path d="M0-12q2.6 2.5 0 5zM3.6-7.5q-3.5.6-3.3 4 3.5-.4 3.3-4zM3.6-3.5Q.1-2.9.3.5q3.5-.4 3.3-4z" fill={C.yellowDark} />
        </g>
      ))}
      <path d="M10 22.5q6 2.7 12 0l.6 3.3q-6.6 3-13.2 0z" fill={C.red} />
      <path d="M18.5 23.5q1.9-.3 3.5-1l.6 3.3q-1.8.8-3.7 1.2z" fill={C.redDark} />
    </>
  ),
  bandit: () => (
    <>
      <circle cx="16" cy="15" r="10.5" fill="#e9b98a" />
      <path d="M4.5 13.5Q5 2.5 16 2.5t11.5 11q-11.5-4-23 0z" fill={C.greenDark} />
      <path d="M18 2.6q9 1.2 9.5 10.9-3.5-1.3-7-1.8.5-5-2.5-9.1z" fill={C.ink} fill-opacity="0.3" />
      <path d="M5.3 13q10.7-3 21.4 0v5q-10.7 3-21.4 0z" fill={C.ink} />
      <path d="M8.5 15.5q2.5-2 5 0-2.5 2-5 0zM18.5 15.5q2.5-2 5 0-2.5 2-5 0z" fill={C.paper} />
      <circle cx="11.5" cy="15.5" r="1.1" fill={C.ink} />
      <circle cx="21.5" cy="15.5" r="1.1" fill={C.ink} />
      <path d="M27 14l4-1.5-1.5 3L31 18l-4-1z" fill={C.ink} />
      <Line d="M12.5 21.5q4 1.7 7-.7" c={C.brown} w={1.5} />
      <path d="M6 30q1.5-5 10-5t10 5z" fill={C.greenDark} />
    </>
  ),
  ring: () => (
    <>
      <circle cx="16" cy="20" r="9" fill="none" stroke={C.yellow} stroke-width="3.6" />
      <path d="M21 12.7a9 9 0 0 1 0 14.6" fill="none" stroke={C.yellowDark} stroke-width="3.6" />
      <path d="M9.5 4.5h13l3.5 4.5-10 9L6 9z" fill={C.sky} />
      <path d="M16 18 26 9h-5.5zM22.5 4.5 26 9h-5.5z" fill={C.blue} />
      <path d="M11.5 9 16 18l4.5-9z" fill={C.paper} />
      <Line d="M6 9h20M9.5 4.5l2 4.5M22.5 4.5l-2 4.5" c={C.blueDark} w={0.8} />
    </>
  ),
  /** A flag, for anything the King has started. */
  war: () => (
    <>
      <Line d="M9 3v27" c={C.brown} w={2.4} />
      <path d="M10 4q5-2.5 9.5 0t9.5 0l-3 6 3 6q-5 2.5-9.5 0T10 16z" fill={C.red} />
      <path d="M19.5 4q4.5 2.5 9.5 0l-3 6 3 6q-5 2.5-9.5 0z" fill={C.redDark} />
      <Line d="M14 6.5l7 7M21 6.5l-7 7" c={C.paper} w={1.7} />
      <circle cx="9" cy="3" r="2" fill={C.yellow} />
      <path d="M3 30q0-5 6-5t6 5z" fill={C.stoneDark} />
    </>
  ),
  gate: () => (
    <>
      <path d="M2.5 30V9h27v21z" fill={C.stone} />
      <path d="M22 30V9h7.5v21z" fill={C.stoneDark} />
      <path d="M2.5 9V4h4.5v2.5h4.5V4h4.5v2.5h4.5V4h4.5v2.5h4.5V9z" fill={C.stoneLight} />
      <path d="M8.5 30V18.5a7.5 7 0 0 1 15 0V30z" fill={C.ink} />
      <Line d="M11.5 30V13.5M16 30V12M20.5 30V13.5M8.5 18.5h15M8.5 23.5h15" c={C.woodLight} w={1.5} />
      <Line d={flecks(5.2, 20, 1.7, 9, 7, 'h1.5') + flecks(26.8, 20, 1.7, 9, 7, 'h1.5')} c={C.stoneDeep} w={0.7} />
    </>
  ),
  /** Sheep, unwell. */
  sheep: () => (
    <>
      <Line d="M10 24v6M14 25v5M20 25v5M24 24v6" c={C.ink} w={2.2} />
      <path d={scallop(17, 17.5, 12, 8.5, 12)} fill={C.paper} />
      <path d={scallop(20, 20, 8.5, 5.5, 9)} fill={C.creamDark} />
      <Line d="M12 15q1.5-1.7 3 0M17 13q1.5-1.7 3 0M20 18q1.5-1.7 3 0M14 20q1.5-1.7 3 0" c={C.creamDeep} w={1} />
      <path d="M1.5 13.5q0-6 6-6t5.5 6q-.5 7-5.5 7t-6-7z" fill={C.ink} />
      <path d="M2.5 9.5-.5 8l1 4zM12 9.5l3-1.5-1 4z" fill={C.ink} />
      <Line d="M4.5 13.5l1.8 1M9.8 13.5 8 14.5" c={C.paper} w={1.2} />
    </>
  ),
  tent: () => (
    <>
      <path d="M2 28 16 8l14 20z" fill={C.paper} />
      <path d="M2 28 16 8l-3.5 20zM19.5 28 16 8l7.5 20z" fill={C.red} />
      <path d="M16 8l14 20h-6.5z" fill={C.redDark} />
      <path d="M12.5 28 16 14l3.5 14z" fill={C.ink} />
      <Line d="M16 8V2" c={C.brown} w={1.6} />
      <path d="M16 2l7 2.2L16 6.5z" fill={C.yellow} />
    </>
  ),
} satisfies Record<string, () => ComponentChildren>;

export type BadgeName = keyof typeof BADGES;

export const Badge = still<{ name: BadgeName; size?: number }>(({ name, size = 26 }) => {
  const Picture = BADGES[name];
  return (
    <svg class="badge" viewBox="0 0 32 32" width={size} height={size} aria-hidden="true" focusable="false">
      <Picture />
    </svg>
  );
});
