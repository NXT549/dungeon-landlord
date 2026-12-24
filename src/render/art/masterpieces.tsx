/**
 * What the first of your people to master each trade makes to prove it, 48 x 48. They're on show in the Hall, and nowhere else, so
 * nobody's in a hurry past them.
 */
import type { ComponentChildren } from 'preact';
import { BUILDINGS, type BuildingId } from '../../data';
import { still } from '../still';
import { Line } from './Line';
import { C } from './palette';
import { scallop } from './strokes';

/** The end wall of the Hall, with the light coming in from the left. */
const Wall = () => (
  <>
    <path d="M0 0h48v48H0z" fill="#a8c8c2" />
    <path d="M7 0h15L4 48H0V18z" fill="#bcd7d1" />
    <path d="M28 0h5L15 48h-5z" fill="#bcd7d1" />
    <path d="M0 44h48v4H0z" fill="#86a9a4" />
  </>
);

/** What it stands on: a board on two trestles, borrowed from the kitchen. */
const Stand = ({ w = 40 }: { w?: number }) => (
  <>
    <path d={`M${24 - w / 2} 42l3-3h${w - 2}l-3 3z`} fill={C.woodLight} />
    <path d={`M${24 - w / 2} 42h${w - 2}v2.4h-${w - 2}z`} fill={C.wood} />
    <path d={`M${22 + w / 2} 42l3-3v2.4l-3 3z`} fill={C.woodDark} />
    <path d={`M${28 - w / 2} 44.4h2.4v3h-2.4zM${16 + w / 2} 44.4h2.4v3h-2.4z`} fill={C.woodDark} />
  </>
);

/** Somebody small, looking up at it. */
const Looker = ({ x, y, c, d }: { x: number; y: number; c: string; d: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-2.6 0q0-6.5 2.6-6.5T2.6 0z" fill={c} />
    <path d="M.2-6.5Q2.6-6.3 2.6 0H1Q1.4-4.6.2-6.5z" fill={d} />
    <circle cx="0" cy="-8" r="2.1" fill="#f0c49a" />
    <path d="M-2.2-8.2q.2-2.4 2.3-2.4 2.2 0 2.1 2.6-1-1.2-2.2-1.3-1.2-.1-2.2 1.1z" fill={C.brownDark} />
  </g>
);

const ART: Partial<Record<BuildingId, ComponentChildren>> = {
  woodcutter: (
    <>
      <path d="M8 45h31l6-5H15z" fill={C.ink} fill-opacity="0.14" />
      <path d="M33.4 21h2.6v18.4h-2.6zM15.6 21h2v17h-2z" fill={C.woodDark} />
      <path d="M15 4.6q.2-2.6 1.5-2.6t1.5 2.6h15.4Q33.6 2 34.9 2t1.5 2.6V24H15z" fill={C.wood} />
      <path d="M33.4 4.6Q33.6 2 34.9 2t1.5 2.6V24h-3z" fill={C.woodDark} />
      <path d="M18.6 9.4Q25.7 2.6 32.8 9.4V21H18.6z" fill={C.brownDark} />
      <path d="M24.7 21v-8h2v8z" fill={C.woodLight} />
      <path d={`${scallop(25.7, 11.2, 5, 3.8, 9)}`} fill={C.woodLight} />
      <path d="M27 7.6q4 1 3.6 4-.4 3.2-4 3.2 3.2-3.4.4-7.2z" fill={C.wood} />
      <Line d="M22.6 10.6l1.4 1M25 9l.4 1.6M24.2 13.4l1.6-.8M20.4 21v-3M22 21v-2M29.6 21v-2.4M31.2 21v-3.4" c={C.woodDark} w={0.8} />
      <path d="M8.6 28.6 15 23h21.4l-5.6 5.6z" fill={C.woodLight} />
      <path d="M8.6 28.6h22.2v3.4H8.6z" fill={C.wood} />
      <path d="m30.8 28.6 5.6-5.6v3.4L30.8 32z" fill={C.woodDark} />
      <Line d="M10.6 30.4q1.6-1.6 3.2 0t3.2 0 3.2 0 3.2 0 3.2 0" c={C.woodLight} w={0.9} />
      <path d="M9.4 32h2.8l-.4 12.6H9.6zM27 32h2.8l-.2 12.6h-2.2z" fill={C.wood} />
      <path d="M11.2 32h1l-.4 12.6h-1zM28.8 32h1l-.2 12.6h-1z" fill={C.woodDark} />
      <path d="M11.8 38h15.4v1.6H11.8z" fill={C.woodDark} />
      <Line d="M12 25.4q9.4 7.4 23-2.8" c={C.redDark} w={2.4} />
      <Line d="M12 24.8q9.4 7.4 23-2.8" c={C.red} w={1.8} />
      <path d="M21 28.6l-3.6-2.4-.4 4.4zM22.4 28.4l3.8-2.8.4 4.6zM21.2 28.8l-1.8 6 2.3-1.2 2 1.4-1.2-6.2z" fill={C.red} />
      <circle cx="21.8" cy="28.5" r="1.3" fill={C.redDark} />
    </>
  ),
  fishery: (
    <>
      <path d="M4 7.6h40v2.6H4z" fill={C.wood} />
      <path d="M4 7.6h40l1.6-1.6h-40z" fill={C.woodLight} />
      <path d="M22.8 4h2.6v6.4h-2.6z" fill={C.ironDark} />
      <path d="M24 9Q14 20 6 38q18 7 36 0Q34 20 24 9z" fill={C.tealLight} fill-opacity="0.5" />
      <path d="M24 9Q34 20 42 38q-5.6 2.2-11 3Q30.6 24 24 9z" fill={C.tealDark} fill-opacity="0.22" />
      <Line
        d="M24 9Q17.6 22 14.6 40.6M24 9q-2.6 13-3 32.4M24 9q2.6 13 3 32.4M24 9q6.4 13 9.4 31.6M20.4 13.4q3.6 1.6 7.2 0M17.4 17.4q6.6 2.4 13.2 0M14.6 21.8q9.4 3.2 18.8 0M12 26.4q12 4 24 0M9.6 31q14.4 4.6 28.8 0M7.6 35q16.4 5 32.8 0"
        c={C.paper}
        w={0.8}
        o={0.95}
      />
      <Line d="M24 9Q14 20 6 38q18 7 36 0Q34 20 24 9z" c={C.creamDeep} w={1.2} />
      <Line d="M20.6 6.4q3.4 4.6 6.8 0" c={C.creamDeep} w={1.6} />
      {[6, 11.8, 18, 24, 30, 36.2, 42].map((x, i) => (
        <g key={x} transform={`translate(${x} ${[38, 39.8, 40.9, 41.3, 40.9, 39.8, 38][i]})`}>
          <circle r="2.2" fill={i % 2 ? C.orange : C.red} />
          <path d="M.6-2.1a2.2 2.2 0 0 1 0 4.2Q1.4 0 .6-2.1z" fill={i % 2 ? C.orangeDark : C.redDark} />
        </g>
      ))}
      <Line d="M17.4 31.4q-2-2 0-4t0-4M24 34q-2-2 0-4t0-4M30.6 31.4q-2-2 0-4t0-4" c={C.leaf} w={1.7} />
      <Line d="M17.4 31.4q-2-2 0-4t0-4M24 34q-2-2 0-4t0-4M30.6 31.4q-2-2 0-4t0-4" c={C.leafLight} w={0.7} />
    </>
  ),
  farm: (
    <>
      <path d="M5 45.4h36l5-4.4H12z" fill={C.ink} fill-opacity="0.14" />
      <path d={`${scallop(17.4, 8, 5.6, 6.4, 9, 0.3)}`} fill={C.green} />
      <path d={`${scallop(30.6, 7.6, 5.4, 6, 9, 0.8)}`} fill={C.greenDark} />
      <path d={`${scallop(24, 6.6, 5, 6.2, 9, 0.1)}`} fill={C.greenLight} />
      <Line d="M24 18 16.6 6.4M24 18V4.6M24 18l7.4-11.6M20.4 11.6l-3.4.2M20.8 12.4l.2-3.4M24 10.4l2-2.4M24 12l-2-2.4M28 11.4l3 .8M27.6 12l.2-3.2" c={C.leafLight} w={0.9} />
      <path d="M24 15.6q17-2.6 17 11.8 0 10.4-13.2 14.2-2 1-3.8 4.4-1.8-3.4-3.8-4.4Q7 37.8 7 27.4 7 13 24 15.6z" fill={C.paper} />
      <path d="M24 15.6q17-2.6 17 11.8 0 10.4-13.2 14.2-2 1-3.8 4.4Q40.4 32.6 31 15.4z" fill={C.creamDark} />
      <path d="M24 15.6q17-2.6 17 9.8-6 3.4-10 1-3.6-2-7 .6-4 2.6-8.4-.2-3.8-2.2-8.6-.8Q7 13 24 15.6z" fill={C.pinkDark} />
      <path d="M31 15.4q10 .6 10 10-4 2.2-7.4 1.8Q34.6 20.6 31 15.4z" fill="#97475f" />
      <Line d="M12 21.4q1.4-3.6 5.4-4.2" c={C.pink} w={1.8} />
      <Line d="M11.4 31.6q1.4 3.4 4.6 5.4M14 30q4 1 7 0M27 33q4 .4 8-2M22 37.6q3 .6 6-.8" c={C.creamDeep} w={0.8} />
      <Looker x={6.2} y={45.6} c={C.blue} d={C.blueDark} />
      <Looker x={42} y={45.8} c={C.yellow} d={C.yellowDark} />
    </>
  ),
  sheepfold: (
    <>
      <Stand w={34} />
      <path d="M15 40q-4-1-3.6-5 .6-4 4-4l2 9z" fill={C.ink} />
      <path d={scallop(25, 29.4, 11.6, 10.6, 13, 0.2)} fill={C.cream} />
      <path d={scallop(22.4, 27, 8, 7.2, 10, 0.2)} fill={C.paper} />
      <path d="M31 20.4q7 4 6 11.8-1 6-7.4 7.4 5.4-8 1.4-19.2z" fill={C.creamDark} />
      <Line d="M18 26q1.4-1.6 2.8 0M24 29q1.4-1.6 2.8 0M19.6 32q1.4-1.6 2.8 0M27.4 34q1.4-1.6 2.8 0M29 27q1.4-1.6 2.8 0M23.4 23.4q1.4-1.6 2.8 0" c={C.creamDeep} w={0.8} />
      <path d="M20.6 41.6v-6h3v6zM27 41.6v-6h3v6z" fill={C.ink} />
      <path d="M10.6 13.6q6.4-5 11.4 0 1.2 9-3.4 12.4-2.2 1.2-4.6 0-4.4-3.4-3.4-12.4z" fill={C.ink} />
      <path d="M10.8 14.4l-5.4 1q.6 3.4 5.4 2.6zM21.8 14.4l5.4 1q-.6 3.4-5.4 2.6z" fill={C.ink} />
      <path d="M7 15.8l3.6-.4v1.6q-2.6.4-3.6-1.2zM25.6 15.8l-3.6-.4v1.6q2.6.4 3.6-1.2z" fill={C.pinkDark} />
      <path d={scallop(16.3, 11.4, 5.4, 3.4, 8, 0.4)} fill={C.paper} />
      <circle cx="13.6" cy="17" r="1.5" fill={C.paper} />
      <circle cx="19" cy="17" r="1.5" fill={C.paper} />
      <circle cx="13.9" cy="16.7" r=".8" fill={C.ink} />
      <circle cx="19.3" cy="16.7" r=".8" fill={C.ink} />
      <Line d="M14.8 23q1.5 1.2 3 0M16.3 22v1.4" c={C.pink} w={0.9} />
      <path d="M11.8 25q4.6 3.4 9.4 0l1 2.4q-5.4 3.6-11.2.2z" fill={C.red} />
      <circle cx="16.4" cy="29.4" r="2.2" fill={C.yellow} />
      <path d="M16.8 27.2a2.2 2.2 0 0 1 0 4.4q1-2.2 0-4.4z" fill={C.yellowDark} />
      <Line d="M15.4 30h2" c={C.brownDark} w={0.7} />
      <path d="M35 41.6q-.4-5 1.6-6.2 2 1.2 1.6 6.2z" fill={C.blue} />
      <circle cx="36.6" cy="35" r="2.8" fill={C.blue} />
      <circle cx="36.6" cy="35" r="1.5" fill={C.paper} />
    </>
  ),
  quarry: (
    <>
      <path d="M8 3h32l-5 41H13z" fill={C.stone} />
      <path d="M8 3h8l2.6 41H13z" fill={C.stoneLight} />
      <path d="M33 3h7l-5 41h-5z" fill={C.stoneDark} />
      <path d="M12.6 9.6Q24 2.6 35.4 9.6l-1.6 5H14.2z" fill={C.stoneDark} />
      <path d="M13 8.4q11-6.8 22 0l-1.2 4.4q-9.8-4-19.6 0z" fill={C.stoneLight} />
      <Line d="M16.6 8.6l1 2.4M20 7.2l.6 2.6M24 6.6v2.8M28 7.2l-.6 2.6M31.4 8.6l-1 2.4" c={C.stoneDeep} w={0.8} />
      <path d="M15 14q9-3 18 0 1.6 10-1.6 16-3 5.4-7.4 5.4T16.6 30Q13.4 24 15 14z" fill={C.stoneLight} />
      <path d="M27 13.2q3 0 6 .8 1.6 10-1.6 16-3 5.4-7.4 5.4 7-9.4 3-22.2z" fill={C.stone} />
      <path d="M22.6 17.4h2.8l1.8 7.6q-3.2 2-6.4 0z" fill={C.stone} />
      <path d="M24.6 17.4h.8l1.8 7.6q-1 .8-2.4 1 .8-4.2-.2-8.6z" fill={C.stoneDark} />
      <path d="M16.6 18.6q2.4-1.6 5 0-.6 2.4-2.6 2.4t-2.4-2.4zM26.6 18.6q2.6-1.6 5 0-.4 2.4-2.4 2.4t-2.6-2.4z" fill={C.paper} />
      <path d="M18.2 18.2h2v2.4h-2zM28 18.2h2v2.4h-2z" fill={C.stoneDeep} />
      <Line d="M16 17q2.6-2.8 5.8-.6M32 17q-2.6-2.8-5.8-.6" c={C.stoneDeep} w={1.3} />
      <path d="M24 26q3.6-1.8 6.4.4 2 1.4 3.6.2-.4 4.4-4.6 4.2-3.4-.2-5.4-2.6-2 2.4-5.4 2.6-4.2.2-4.6-4.2 1.6 1.2 3.6-.2 2.8-2.2 6.4-.4z" fill={C.stoneDeep} />
      <Line d="M21.8 32.4q2.2.9 4.4 0" c={C.stoneDeep} w={1} />
      <Line d="M15.6 33.8q8.4 8 16.8 0" c={C.stoneDeep} w={2.4} />
      <Line d="M15.6 33.4q8.4 8 16.8 0" c={C.stoneLight} w={1.3} dash="1.8 1" />
      <circle cx="24" cy="39.6" r="2.8" fill={C.stoneDeep} />
      <circle cx="23.7" cy="39.2" r="2" fill={C.stoneLight} />
      <Line d="M10 7l2 .6M11.4 24.6l2 .4M35.4 27l-1.6 1M36.6 13.6l-1.2 1.4" c={C.stoneDeep} w={0.7} />
    </>
  ),
  mine: (
    <>
      <path d="M3 41q-1.4-6 4-7.4Q24 29 41 33.6q5.4 1.4 4 7.4-1 4.6-6 4.6H9q-5 0-6-4.6z" fill={C.red} />
      <path d="M41 33.6q5.4 1.4 4 7.4-1 4.6-6 4.6h-9q10-3 11-12z" fill={C.redDark} />
      <Line d="M5.4 38.4q18.6-4.8 37.2 0" c={C.yellow} w={0.9} dash="1.6 1.4" />
      <path d="M4 45.6l-2.6 1.4 1-3.4zM44 45.6l2.6 1.4-1-3.4z" fill={C.yellow} />
      <path d="M8 34.6 5.6 24l5.8-11.4L22 5.4l12.4 2.4L43 19l-1.4 12.6L33 38 15 38.6z" fill={C.iron} />
      <path d="M5.6 24l5.8-11.4L22 5.4l-1.6 9.8-7 8.4z" fill={C.ironLight} />
      <path d="M22 5.4l12.4 2.4-3.4 9.4-10.6-2z" fill={C.stoneLight} />
      <path d="M34.4 7.8 43 19l-1.4 12.6-8.2-6-2.4-8.4z" fill={C.ironDark} />
      <path d="M33.4 25.6l8.2 6L33 38l-6-4z" fill={C.ink} fill-opacity="0.55" />
      <path d="M13.4 23.6l7-8.4 10.6 2 2.4 8.4L27 34l-9.4-1z" fill={C.iron} />
      <path d="M17 19.4l3.6-4 4.4.8-2.4 4.8-4 .8zM27 24l5.4-2 .8 3.6-4.4 5.4-2.6-3zM8.4 26l4.2-1.4 1.4 5-3.6 1.6zM26.6 8.6l4 .8-1 4.4-3.8-1.6z" fill={C.orange} />
      <path d="M22.6 21l2.4-4.8 1.4.4-2 5.4zM29.6 30.4l3.6-4.8-.4-1.2-4.4 5z" fill={C.orangeDark} />
      <Line d="M14.8 11.4l3.4-2.2M9.2 20.6l2-3.8" c={C.paper} w={1.1} />
      <circle cx="17.4" cy="26.4" r="1" fill={C.yellowLight} />
      <circle cx="36.6" cy="19.4" r="1" fill={C.yellowLight} />
      <Line d="M31.6 32.8q3.4 1.4 5.4-.6" c={C.creamDeep} w={1} />
      <path d="M36 30.4l8.4 1.6-1 6.6-8.4-1.6z" fill={C.paper} />
      <Line d="M37.8 33.4q1-1.4 1.8 0t1.8.2 1.4 0M37.4 35.6l4 .8" c={C.ink} w={0.8} />
      <circle cx="36.8" cy="32.2" r=".7" fill={C.creamDeep} />
    </>
  ),
  mill: (
    <>
      <Line d="M24 1.6v5M10.4 5.4l3 4.2M37.6 5.4l-3 4.2M2.8 16l5 1.6M45.2 16l-5 1.6M2.4 28.6l4.6-.8M45.6 28.6l-4.6-.8" c={C.yellow} w={2} />
      <Stand w={36} />
      <path d="M12.6 41Q7.6 31 12 21.4L17.6 14h13.2L36.4 21.4Q40.8 31 35.8 41q-11.6 2-23.2 0z" fill={C.paper} />
      <path d="M27.4 14h3.4L36.4 21.4Q40.8 31 35.8 41q-4 .7-8 .9 5-14-.4-27.9z" fill={C.creamDark} />
      <path d="M16.6 14.6q-4-6.4 1.6-9.6 3 2.2 6 .4 3 1.8 6-.4 5.6 3.2 1.6 9.6z" fill={C.cream} />
      <path d="M27 5.8q1.4.2 3.2-.8 5.6 3.2 1.6 9.6h-5q2-4.6.2-8.8z" fill={C.creamDeep} />
      <Line d="M16 14.4h16.4" c={C.teal} w={2.6} />
      <path d="M24.2 14.6l-5-3.2-.4 6.4zM24.2 14.6l5-3.2.4 6.4zM23.6 15l-2.8 7.4 2.8-1.2zM24.8 15l2.8 7.4-2.8-1.2z" fill={C.teal} />
      <path d="M24.2 14.6l5-3.2.4 6.4zM24.8 15l2.8 7.4-2.8-1.2z" fill={C.tealDark} />
      <circle cx="24.2" cy="14.6" r="1.6" fill={C.tealLight} />
      <path d="M16.6 25.4h13.2v11H16.6z" fill={C.cream} />
      <path d="M23.2 26.6l1.5 3 3.4.4-2.5 2.3.7 3.3-3.1-1.7-3.1 1.7.7-3.3-2.5-2.3 3.4-.4z" fill={C.yellow} />
      <path d="M23.2 26.6l1.5 3 3.4.4-2.5 2.3.7 3.3-3.1-1.7z" fill={C.yellowDark} />
      <Line d="M13 26q-1.2 6 1 12M33.6 22q2.4 5 1.6 11" c={C.creamDeep} w={0.8} />
      <Line d="M13.6 22l2.2-3" c="#ffffff" w={1.8} />
    </>
  ),
  bakery: (
    <>
      <path d="M2 41.6l4-3.6h40l-4 3.6z" fill={C.woodLight} />
      <path d="M2 41.6h40v3H2z" fill={C.wood} />
      <path d="M42 41.6l4-3.6v3l-4 3.6z" fill={C.woodDark} />
      <path d="M8 24h26v16.6H8z" fill="#d98236" />
      <path d="M34 24l5.4-3v16.4L34 40.6z" fill={C.orangeDark} />
      <path d="M5.8 25Q6 14.6 14 13h17.4q7.4 1.6 5 12z" fill="#c26d28" />
      <path d="M31 13h.4q9.4 1 9.2 8.6L36.4 25q1.8-8.8-5.4-12z" fill={C.orangeDark} />
      <path d="M8.8 21.4Q10 16 15 15.4h4" fill="none" stroke="#f2b36e" stroke-width="1.8" stroke-linecap="round" />
      <Line d="M12.4 24l2.2-6.6M18.6 24l1.6-7M25 24l.6-7M31 24l-.4-6.6" c="#fbe3b8" w={1.8} />
      <path d="M22 14V6.6q0-3.2 3.4-3.2t3.4 3.2V14z" fill="#d98236" />
      <path d="M26 3.4q2.8.2 2.8 3.2V14h-2.4q1-5.4-.4-10.6z" fill={C.orangeDark} />
      <Line d="M23.6 7.4l3.6-1.6M23.6 10.6l3.6-1.6" c="#fbe3b8" w={1.1} />
      <path d="M11 28.4h5v5.4h-5zM26.4 28.4h5v5.4h-5z" fill="#8a4514" />
      <Line d="M13.5 28.4v5.4M11 31h5M28.9 28.4v5.4M26.4 31h5" c="#f2b36e" w={0.9} />
      <path d="M17.6 40.6v-8.2q0-3.8 3.6-3.8t3.6 3.8v8.2z" fill="#8a4514" />
      <circle cx="21.2" cy="33" r="1.8" fill="#f2b36e" />
      <path d="M18.8 40.6q-.2-5.6 2.4-5.6t2.4 5.6z" fill="#f2b36e" />
      <Line d="M20.6 32.8h.01M21.9 32.8h.01M21.2 37h.01M21.2 38.8h.01" c="#5a2a0c" w={0.9} />
      <Line d="M4.4 40h.01M36.4 39.6h.01M40.4 38.6h.01M6.4 39.2h.01" c="#d98236" w={1.5} />
      <Line d="M12.6 9.6q-1.6-1.8 0-3.4t0-3.4M35 9.6q-1.6-1.8 0-3.4t0-3.4" c={C.stoneLight} w={1.1} />
    </>
  ),
  brewhouse: (
    <>
      <path d="M5 40l4-2.6h32l-4 2.6z" fill={C.wood} />
      <path d="M7.4 40h3.2l-1.6 6.6H6zM33 40h3.2l1.4 6.6h-3zM5 40h32v1.8H5z" fill={C.woodDark} />
      <path d="M9 12h25q3.4 13 0 26.4H9Q5.6 25 9 12z" fill={C.woodDark} />
      <path d="M9 12h18q3.4 13 0 26.4H9Q5.6 25 9 12z" fill={C.wood} />
      <path d="M9 12h6q-3 13 0 26.4H9Q5.6 25 9 12z" fill={C.woodLight} />
      <Line d="M7.2 19.4h28.2M7.2 31h28.2" c={C.ironDark} w={2.4} />
      <Line d="M7.4 18.6h14M7.4 30.2h14" c={C.ironLight} w={0.8} />
      <Line d="M15.6 12.4q-2 12.6 0 25.6M22.4 12.4v25.6M28.8 12.4q2 12.6 0 25.6" c={C.brownDark} w={0.7} o={0.7} />
      <path d="M9 12q12.6-3.6 25 0-12.4 2.6-25 0z" fill="#dfb27f" />
      <path d="M13 11.8q8.6-1.6 17 0-8.4 1.2-17 0z" fill={C.brownDark} />
      <path d="M15.2 28.6l-1-6 3.6 2.6 3.6-4.2 3.6 4.2 3.6-2.6-1 6z" fill={C.yellow} />
      <path d="M21.4 21l3.6 4.2 3.6-2.6-1 6h-6.2z" fill={C.yellowDark} />
      <circle cx="21.4" cy="20.8" r="1.1" fill={C.red} />
      <path d="M19.6 34h3.4v4.6h-3.4z" fill={C.ironDark} />
      <path d="M17.8 33.2h7v1.8h-7z" fill={C.iron} />
      <Line d="M21.3 39.4v1.2" c="#6b3a1a" w={1.4} />
      {[[40.6, 46.4], [35.4, 47]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M3-6h1.6q1.4 0 1.4 1.4v1.8q0 1.4-1.4 1.4H3z" fill={C.woodDark} />
          <path d="M-3-7.4h6V0h-6z" fill={C.woodLight} />
          <path d="M.8-7.4H3V0H.8z" fill={C.wood} />
          <path d={scallop(0, -7.6, 3, 1.5, 6)} fill={C.paper} />
        </g>
      ))}
    </>
  ),
  weaver: (
    <>
      <path d="M3 5.2h42v2.8H3z" fill={C.wood} />
      <path d="M3 5.2h42l1-1.2H4z" fill={C.woodLight} />
      <circle cx="3" cy="6.4" r="2.2" fill={C.yellow} />
      <circle cx="45" cy="6.4" r="2.2" fill={C.yellowDark} />
      <path d="M9 8v2.4M16.5 8v2.4M24 8v2.4M31.5 8v2.4M39 8v2.4" fill="none" stroke={C.redDark} stroke-width="2" />
      <path d="M6 10h36v29H6z" fill={C.redDark} />
      <path d="M36.6 10H42v29h-5.4z" fill={C.redDeep} />
      <Line d="M7.8 12h32.4M7.8 37h32.4" c={C.yellow} w={1.6} dash="1.6 1.6" />
      <Line d="M8 13.8v21.6M40 13.8v21.6" c={C.yellow} w={1.6} dash="1.6 1.6" />
      <path d="M10 14h28v21H10z" fill={C.tealLight} />
      <path d="M10 25h28v10H10z" fill={C.teal} />
      <circle cx="33.4" cy="18" r="2.6" fill={C.yellow} />
      <Line d="M33.4 14.4v-.2M37 18h.2M36 15.4l.2-.2M30.8 15.4l-.2-.2M29.8 18h-.2" c={C.yellow} w={1.1} />
      <path d="M12 30l2-6 4-2.6 3-4.4 4 3.4 3 2.6 5 1.4 2.4 5.6-5 2.4H16z" fill={C.leaf} />
      <path d="M25 20.4l3 2.6 5 1.4 2.4 5.6-5 2.4h-4.4q3-6-1-12z" fill={C.leafDark} />
      <path d="M17.6 21.6l3.4-4.6 3.6 3.2-1.6 2.6z" fill={C.stoneLight} />
      <path d="M21 17l3.6 3.2-1.6 2.6-1.6-2z" fill={C.stoneDark} />
      <path d="M15 28.2v-2.6l1.8-1.6 1.8 1.6v2.6zM26 29.6V27l1.8-1.6 1.8 1.6v2.6z" fill={C.paper} />
      <path d="M14.4 25.8l2.4-2.2 2.4 2.2zM25.4 27.2l2.4-2.2 2.4 2.2z" fill={C.red} />
      <path d="M21 30l1.6-4.4 1.6 4.4z" fill={C.greenDark} />
      <Line d="M11.4 32.8q1-1 2 0t2 0M31 33.4q1-1 2 0t2 0M12.8 16.4q1.6-1.6 3 0" c={C.paper} w={0.8} />
      <path d="M33.4 30.8l3-.2-.8 1.6h-1.6zM34.8 30.4v-3l1.8 2.6z" fill={C.paper} />
      <Line d="M7 39.4v4.6M10 39.4v3.8M13 39.4v4.6M16 39.4v3.8M19 39.4v4.6M22 39.4v3.8M25 39.4v4.6M28 39.4v3.8M31 39.4v4.6M34 39.4v3.8M37 39.4v4.6M40 39.4v3.8" c={C.yellow} w={1.2} />
    </>
  ),
  smithy: (
    <>
      <path d="M6 45h34l5-4H11z" fill={C.ink} fill-opacity="0.14" />
      <path d="M12.6 22V13.4Q12.6 2.4 24 2.4t11.4 11V22h-5V13.6Q30.4 7.4 24 7.4t-6.4 6.2V22z" fill={C.iron} />
      <path d="M24 2.4q11.4 0 11.4 11V22h-2.6V13.4q0-8.4-8.8-11z" fill={C.ironDark} />
      <Line d="M14.4 21v-7.4Q14.4 6 20.6 4.6" c={C.paper} w={0.9} />
      <path d="M8 20h28.4v22H8z" fill={C.yellow} />
      <path d="M8 20l3-2.4h28.4l-3 2.4z" fill={C.yellowLight} />
      <path d="M36.4 20l3-2.4v22l-3 2.4z" fill={C.yellowDark} />
      <Line d="M10 22h24.4v18H10z" c={C.yellowDark} w={1} />
      <Line d="M12.4 24.4q3 0 3 3M32 24.4q-3 0-3 3M12.4 37.6q3 0 3-3M32 37.6q-3 0-3-3M14.4 31q-1.8-1-1.8 0M30 31q1.8-1 1.8 0" c={C.brown} w={0.9} />
      <circle cx="22.2" cy="31" r="6" fill={C.yellowDark} />
      <circle cx="21.8" cy="30.6" r="5" fill={C.yellowLight} />
      <path d="M22.2 26.8a2.4 2.4 0 0 1 1.2 4.4l1 4.2h-4.4l1-4.2a2.4 2.4 0 0 1 1.2-4.4z" fill={C.ink} />
      {[[9.6, 23.6], [34.6, 23.6], [9.6, 38.4], [34.6, 38.4]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1" fill={C.brown} />
      ))}
      <Line d="M4 40.6l4.6 4.6M6.6 45.4l1.4-1.4" c={C.ironDark} w={1.6} />
      <circle cx="3.4" cy="40" r="1.8" fill="none" stroke={C.ironDark} stroke-width="1.4" />
      <Line d="M41.6 38l1.6 3-3 2M41.8 43.6l1.2 1.4" c={C.iron} w={1.6} />
      <circle cx="41.4" cy="36.2" r="1.8" fill="none" stroke={C.iron} stroke-width="1.4" />
      <Line d="M27.6 45.6h7l1.4-1.6M31.6 45.6v1.6" c={C.iron} w={1.5} />
      <circle cx="26" cy="45.6" r="1.7" fill="none" stroke={C.iron} stroke-width="1.3" />
    </>
  ),
};

/** What came of somebody mastering a trade, `size` pixels across. */
export const Masterpiece = still<{ of: BuildingId; size?: number }>(({ of, size = 48 }) => (
  <svg class="piece" viewBox="0 0 48 48" width={size} height={size} role="img" aria-label={BUILDINGS[of].masterpiece?.name} focusable="false">
    <Wall />
    {ART[of]}
  </svg>
));
