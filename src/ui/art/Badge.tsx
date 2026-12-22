/**
 * Small coloured pictures for tabs and notices, 32 x 32. Like the plain ones in Icon.tsx, they always stand
 * beside the word for what they are. They have to read on teal, cream and mustard, so no ink at the edges.
 */
import type { ComponentChildren } from 'preact';
import { still } from '../still';
import { Line } from './Line';
import { C } from './palette';
import { grid, scallop } from './strokes';

const BADGES = {
  inn: () => (
    <>
      <path d="M21 5.5h4V12h-4z" fill={C.stoneDark} />
      <path d="M4.5 13.5h23V29h-23z" fill={C.paper} />
      <path d="M22 13.5h5.5V29H22z" fill={C.creamDark} />
      <path d="M1.5 14.5 7.5 6h17l6 8.5z" fill={C.red} />
      <path d="M19.5 6h5l6 8.5h-7z" fill={C.redDark} />
      <Line d={grid(6.5, 9, 6, 1, 3.6, 0, 'q1 1.5 2 0')} c={C.redDeep} w={0.8} />
      <Line d="M4.5 21.5h7.5M20 21.5h7.5M12 14.5V29M20 14.5V29" c={C.brown} w={1.3} />
      <path d="M13 29v-6.5a3 3 0 0 1 6 0V29z" fill={C.brown} />
      <path d="M17.3 26h.01" stroke={C.yellow} stroke-width="1.5" stroke-linecap="round" />
      <path d="M6 16h4.2v4H6zM6 23.3h4.2v3.7H6zM21.7 16H26v4h-4.3zM21.7 23.3H26v3.7h-4.3zM14 16h4v3h-4z" fill={C.yellow} />
      <path d="M8.1 16v11M23.8 16v11" stroke={C.brown} stroke-width="0.6" />
    </>
  ),
  town: () => (
    <>
      <path d="M2.5 12h10.5v17H2.5z" fill={C.paper} />
      <path d="M1 12.5 7.7 3l6.8 9.5z" fill={C.teal} />
      <path d="M7.7 3l6.8 9.5h-4.5z" fill={C.tealDark} />
      <path d="M5 14.5h2.5v3.5H5zM9 14.5h2.5v3.5H9zM5 20h2.5v3.5H5zM9 20h2.5v9H9z" fill={C.blueDark} />
      <path d="M15 16h15v13H15z" fill={C.woodLight} />
      <path d="M25.5 16H30v13h-4.5z" fill={C.wood} />
      <path d="M17 21h6v5h-6zM25 21h3.5v8H25z" fill={C.yellow} />
      <path d="M14 12h17l1 6.5q-1.3 2-2.6 0-1.3 2-2.6 0-1.3 2-2.6 0-1.3 2-2.6 0-1.3 2-2.6 0-1.3 2-2.6 0-1.3 2-2.7 0z" fill={C.red} />
      <path d="M16.8 12h2.8l-.4 6.5q-1.3 2-2.6 0zM22.4 12h2.8l.3 6.5q-1.3 2-2.7 0zM28 12h3l1 6.5q-1.3 2-2.6 0z" fill={C.paper} />
      <path d="M17 7.5h11V11H17z" fill={C.greenDark} />
      <Line d="M19 9.3h7" c={C.yellow} w={1} />
    </>
  ),
  guild: () => (
    <>
      <Line d="M5 4l22 22M27 4L5 26" c={C.ironLight} w={3} />
      <Line d="M4.5 3.5l20 20M27.5 3.5l-20 20" c={C.stoneLight} w={1} />
      <Line d="M3.5 21l7 7M28.5 21l-7 7" c={C.yellowDark} w={2.4} />
      <path d="M2.5 29.5h.01M29.5 29.5h.01" stroke={C.yellow} stroke-width="3" stroke-linecap="round" />
      <path d="M16 5.5l9 2.7v7.3q0 8-9 12.5-9-4.5-9-12.5V8.2z" fill={C.yellow} />
      <path d="M16 7.8l7 2.1v5.6q0 6.3-7 10-7-3.7-7-10V9.9z" fill={C.red} />
      <path d="M16 7.8l7 2.1v5.6q0 6.3-7 10z" fill={C.redDark} />
      <path d="M14.5 11h3v3.5h3.5v3h-3.5V22h-3v-4.5H11v-3h3.5z" fill={C.paper} />
    </>
  ),
  dungeon: () => (
    <>
      <path d="M1.5 29.5 4 16l5.5-9L18 3.5l8.5 6 4 20z" fill={C.stone} />
      <path d="M18 3.5l8.5 6 4 20h-8L23 14z" fill={C.stoneDark} />
      <Line d="M5 20l3-2M10 8.5l2 2M27 15l-3 2M28.5 23l-3 1" c={C.stoneDeep} w={0.8} />
      <path d={scallop(9.5, 6.5, 4.5, 2, 7)} fill={C.leafDark} />
      <path d="M8 29.5V21a8 7 0 0 1 16 0v8.5z" fill={C.ink} />
      <path d="M8.5 18.5q1-3 3.5-4.2l1 3.7zM13.5 13.8q2.5-.7 5 0L16 18.5zM20 14.3q2.5 1.2 3.5 4.2L19 18z" fill={C.paper} />
      <path d="M9.5 29.5l1.8-4 1.8 4zM14.2 29.5l1.8-4 1.8 4zM19 29.5l1.8-4 1.8 4z" fill={C.paper} />
      <path d="M7 11.5l5 1.5q-1.5 2-3.5 1.5T7 11.5zM25 11.5L20 13q1.5 2 3.5 1.5T25 11.5z" fill={C.yellow} />
    </>
  ),
  rivals: () => (
    <>
      {([[8, 27.5, '#a58ddb', '#7f69b3'], [24, 27.5, '#3fb39d', '#2b8371'], [16, 30, C.yellow, C.yellowDark]] as const).map(([x, y, c, d]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M-6.5 0v-2.5q0-1.5 2-2l3-8h3l3 8q2 .5 2 2V0z" fill={c} />
          <path d="M.7-12.5h.8l3 8q2 .5 2 2V0H1.5q1.5-5-.8-12.5z" fill={d} />
          <circle cy="-15.5" r="4.7" fill={c} />
          <path d="M1-20.1a4.7 4.7 0 0 1 0 9.2q2.5-4.6 0-9.2z" fill={d} />
          <Line d="M-2.8-17q.7-1.5 2-1.9" c={C.paper} w={1} />
          <path d="M-3.7-11.8h7.4v1.4h-7.4z" fill={d} />
        </g>
      ))}
      <path d="M11.5 11l-1-6 3 2.2L16 3.5l2.5 3.7 3-2.2-1 6z" fill={C.red} />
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
  coin: () => (
    <>
      <circle cx="12.5" cy="18.5" r="10.5" fill={C.yellowDark} />
      <circle cx="12.5" cy="18.5" r="7.5" fill="none" stroke={C.woodDark} stroke-opacity="0.5" />
      <circle cx="20" cy="13" r="11" fill={C.paper} />
      <circle cx="20" cy="13" r="10" fill={C.yellow} />
      <path d="M22.5 3.3a10 10 0 0 1 0 19.4q4.5-9.7 0-19.4z" fill={C.yellowDark} />
      <circle cx="20" cy="13" r="7" fill="none" stroke={C.woodDark} stroke-opacity="0.6" />
      <path d="M18.5 8.5h3v9h-3z" fill={C.brownDark} />
      <Line d="M12.5 11q1-4 4-5.5" c={C.paper} w={1.3} />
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
      <path d="M5 14h22v15H5z" fill={C.green} />
      <path d="M20 14h7v15h-7z" fill={C.greenDark} />
      <path d="M2 15.5 16 3l14 12.5z" fill={C.greenLight} />
      <path d="M16 3l14 12.5H20z" fill={C.green} />
      <path d="M10 29v-8h5v8z" fill={C.greenDark} />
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
