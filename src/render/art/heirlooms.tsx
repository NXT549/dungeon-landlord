/** What you can take from one island to the next, 48 x 48: on the quay, waiting for the boat. */
import type { ComponentChildren } from 'preact';
import type { HeirloomId } from '../../data';
import { still } from '../still';
import { Line } from './Line';
import { C } from './palette';
import { scallop } from './strokes';

/** The quay on the morning you leave, with somewhere else on the horizon. */
const Quay = () => (
  <>
    <path d="M0 0h48v48H0z" fill="#b9dcd9" />
    <path d="M0 0h9L1 27H0zM17 0h8l-9 27H9zM34 0h9L31 27h-7z" fill="#cbe7e3" />
    <path d="M28 25.4q2.6-4.6 6-3.4 2.4-4 6-1.2 3.6-.4 8 2.6v3.2H28z" fill="#8fbf9d" />
    <path d="M40 20.8q3.6-.4 8 2.6v3.2h-6q1.4-3.6-2-5.8z" fill="#7aad8a" />
    <path d="M35.4 22.6v-3l1.6-1.4 1.6 1.4v3z" fill={C.paper} />
    <path d="m35 19.8 2-1.8 2 1.8z" fill={C.red} />
    <path d="M0 26h48v13H0z" fill={C.sea} />
    <Line d="M2 29.6q1.5-1.3 3 0t3 0M39 29q1.5-1.3 3 0t3 0M1 34.4q1.5-1.3 3 0t3 0M40 34.6q1.5-1.3 3 0t3 0" c={C.tealLight} w={0.8} />
    <path d="M0 38.6h48V48H0z" fill="#c49062" />
    <path d="M0 38.6h48v1H0z" fill="#dcae80" />
    <Line d="M0 42.2h48M0 45.4h48M8 39.6v2.6M31 39.6v2.6M18 42.2v3.2M41 42.2v3.2M5 45.4V48M27 45.4V48" c={C.wood} w={0.7} />
  </>
);

/** The shadow of whatever's standing there. */
const Shade = ({ d }: { d: string }) => <path d={d} fill={C.ink} fill-opacity="0.2" />;

const ART: Record<HeirloomId, ComponentChildren> = {
  mule: (
    <>
      <Shade d="M22 46h22l4-5v-1H27z" />
      {/* Its neck and chest, with a blanket over the back. */}
      <path d="M24 48q-1.4-9 1-17l9-9q9 1 12 9.6 1.6 7 1 16.4z" fill="#8d6447" />
      <path d="M38 23.4q6 2.2 8 8.2 1.6 7 1 16.4h-6q2-14.4-3-24.6z" fill="#6f4c35" />
      <path d="M33.6 27.4q7-1.4 14.4 2.6v13q-8-2-13-1.4-2.6-7-1.4-14.2z" fill={C.red} />
      <path d="M42 28q3 .4 6 2v13q-3-.8-5.4-1.2.8-7-.6-13.8z" fill={C.redDark} />
      <Line d="M34.2 30.6q6.8-1.2 13.8 2.4M34.6 38.4q6.6-.8 13.4 1.6" c={C.yellow} w={1.3} dash="1.7 1.3" />
      {/* Both ears, one of them listening to something else. */}
      <path d="M17.4 15.6Q12 9 13.4 1.4q6 3.4 8.4 12.2z" fill="#8d6447" />
      <path d="M17.8 13.4Q14.4 8.6 14.8 4.4q3.4 3 4.8 8.2z" fill="#d9a58e" />
      <path d="M24.4 13.8Q29 6.6 37.6 6.4 35.8 13.4 28.2 17.6z" fill="#6f4c35" />
      <path d="M27 14q3.4-4.4 7.6-5.6-1.6 4.4-6.4 7z" fill="#c08a75" />
      {/* The face, which is long, and has been. */}
      <path d="M16 15q5.6-4.4 12 0 3.6 4.6 2.6 10.4L26.6 38q-1 4.4-6.2 4.4T13.8 38l-1.6-11.6Q12 19 16 15z" fill="#a0745a" />
      <path d="M25 13.4q1.6.6 3 1.6 3.6 4.6 2.6 10.4L26.6 38q-1 4.4-6.2 4.4 4.6-5 4.6-14.4 1-8 0-14.6z" fill="#84593f" />
      <path d="M17.6 14.6q3-3.6 7.6-.6l-2 7.4-1.6-3.4-1.8 3.6z" fill={C.brownDark} />
      <path d="M13.4 33.4q6.4-2.8 13.8 0 1 9.4-6.8 9.4t-7-9.4z" fill="#e6cbb2" />
      <path d="M22.6 32.2q2.4.2 4.6 1.2 1 9.4-6.8 9.4 4-3.4 2.2-10.6z" fill="#c9a88a" />
      <path d="M16.6 36.4q1-.9 1.6.4t-.7 1.5q-1.2-.4-.9-1.9zM23.6 36.6q1.2-.9 1.7.3t-.8 1.6q-1.1-.5-.9-1.9z" fill={C.brownDark} />
      <Line d="M17.8 40.6q2.8 1.2 5.4-.2" c={C.brown} w={0.9} />
      <circle cx="16.2" cy="24" r="2" fill={C.paper} />
      <circle cx="26" cy="24.2" r="2" fill={C.paper} />
      <circle cx="16.7" cy="24.6" r="1.2" fill={C.ink} />
      <circle cx="26.5" cy="24.8" r="1.2" fill={C.ink} />
      <Line d="M13.8 22.6q2.4-1.4 4.6.2M23.8 22.8q2.2-1.6 4.8-.2" c={C.brownDark} w={1.3} />
      <Line d="M12.8 30.6q7.6-2.4 15.6.2M13 22.4l1 8.2M29.6 22.8l-1.6 8" c={C.teal} w={1.3} />
      <circle cx="28.2" cy="30.8" r="1.4" fill="none" stroke={C.yellow} stroke-width="1" />
      <Line d="M28.8 31.8q3.4 9 10.6 12.6" c={C.creamDeep} w={1.2} />
    </>
  ),
  bell: (
    <>
      <Shade d="M11 45h27l6-5v-1H18z" />
      <path d="M21.4 3.6q2.8-2 5.4 0l.8 11.2h-7z" fill={C.woodLight} />
      <path d="M24.6 2.7q1.2.1 2.2.9l.8 11.2h-2.8z" fill={C.woodDark} />
      <path d="M20.4 6.8h7.4v1.8h-7.4zM20 11h8v1.6h-8z" fill={C.redDark} />
      <path d="M24.4 6.8h3.4v1.8h-3.4zM24.6 11h3.4v1.6h-3.4z" fill={C.redDeep} />
      <path d="M18.4 16.6q5.8-4 11.6 0l.6 2.4H17.8z" fill={C.yellowDark} />
      <path d="M15.6 21q1.4-4.4 8.6-4.4t8.6 4.4l2.4 12.6q.6 3.4 5.2 6.2l-1 3.4q-15 3-30.4 0l-1-3.4q4.6-2.8 5.2-6.2z" fill={C.yellow} />
      <path d="M27 16.8q4.8.6 5.8 4.2l2.4 12.6q.6 3.4 5.2 6.2l-1 3.4q-5 1-10 1.4 4-14-2.4-27.8z" fill={C.yellowDark} />
      <path d="M18.8 19.6q1.4-1.4 3.4-1.6-2.8 7.4-3.4 18.6l-3.4.4q1.2-1.4 1.4-3.4z" fill={C.yellowLight} />
      <Line d="M15 26.4q9 2 18.8 0M14 32.4q10 2.4 20.8 0" c={C.yellowDark} w={1.1} />
      <Line d="M8.6 40.4q15.6 3 31.2 0" c={C.brown} w={1} />
      {/* The crack, which has been spoken to and hasn't closed. */}
      <Line d="M27.4 43.8l-1.8-4 2-3-2.4-3.6 1.6-2.8-1.4-3" c={C.ink} w={1.3} />
      <path d="M22 44.2q2.4 3.4 4.8 0z" fill={C.ironDark} />
      <Line d="M7.4 26.6q-2.4 3-2 6.6M10.4 28q-1.6 2-1.4 4.4M40.8 26.6q2.4 3 2 6.6M37.8 28q1.6 2 1.4 4.4" c={C.paper} w={1.3} />
    </>
  ),
  seeds: (
    <>
      <Shade d="M6 46h32l7-6H13z" />
      <path d="M5 21l5-4.6h32L37 21z" fill={C.woodLight} />
      <path d="M5 21h32v25H5z" fill={C.wood} />
      <path d="M37 21l5-4.6V41l-5 5z" fill={C.woodDark} />
      {/* The one that's open, and what's come up in it. */}
      <path d="M6.6 22.8h13v6h-13z" fill={C.brownDark} />
      <path d="M4 26.4h13.6l2-3v1.2l-2 3z" fill={C.brownDark} />
      <path d="M4 26.8h13.8v5.4H4z" fill="#dcae80" />
      <path d="M17.8 26.8l1.8-2v5.2l-1.8 2.2z" fill={C.woodDark} />
      <path d="M5.4 27.2q1-2.4 2.6-1 1-2 2.6-.4 1.4-1.6 2.8.2 1.8-1 2.8 1.2z" fill="#8a5a34" />
      <Line d="M7.6 26v-4.6M10.8 25.6v-6.4M14 25.8v-3.6" c={C.greenLight} w={1.1} />
      <path d="M7.6 22q-3-.2-3.2-2.8 3 0 3.2 2.8zM7.8 21.6q.2-2.6 2.6-2.8.2 2.6-2.6 2.8zM10.8 19.8Q7.4 19 7.6 15.8q3.2.8 3.2 4zM10.9 19.6q.3-3.4 3.6-3.6 0 3.2-3.6 3.6zM14 22.8q-2.4-.6-2.2-2.8 2.2.4 2.2 2.8zM14.1 22.6q.5-2.6 2.9-2.4-.1 2.2-2.9 2.4z" fill={C.leaf} />
      {[[21.6, 22.8], [6.6, 34], [21.6, 30.4], [21.6, 38], [6.6, 39.8]].map(([x, y], i) => (
        <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
          <path d={i === 1 || i === 4 ? 'M0 0h13v4.8H0z' : 'M0 0h13.8v6.4H0z'} fill="#dcae80" />
          <path d={i === 1 || i === 4 ? 'M11.8 0H13v4.8H0V4h11.8z' : 'M12.6 0h1.2v6.4H0v-.9h12.6z'} fill={C.woodDark} />
          <path d={i === 1 || i === 4 ? 'M3.4.9h6v1.7h-6z' : 'M3.6 1h6.4v2.2H3.6z'} fill={C.paper} />
          <Line d={i === 1 || i === 4 ? 'M4.4 1.8h3.8' : 'M4.8 2.1h3.8'} c={i === 3 ? C.red : C.ink} w={0.7} />
          <circle cx={i === 1 || i === 4 ? 6.4 : 6.8} cy={i === 1 || i === 4 ? 3.5 : 4.5} r=".8" fill={C.yellow} />
        </g>
      ))}
      <path d="M26 16.4q-.4-6 2.6-8 3 2 2.6 8zM33 16.4q-.2-4.4 2-6 2.2 1.6 2 6z" fill={C.creamDark} />
      <path d="M28.8 8.6q2.8 2.2 2.4 7.8h-2q1-4-.4-7.8zM35.2 10.6q2 1.8 1.8 5.8h-1.6q.8-3-.2-5.8z" fill={C.creamDeep} />
      <path d="M26.6 10q2-1 4 0l.6-2.6q-2.6-1.2-5.2 0zM33.4 12q1.6-.8 3.2 0l.4-2q-2-1-4 0z" fill={C.red} />
      <Line d="M27.4 13.4h2.4" c={C.brown} w={0.8} />
      <Line d="M4 46.6h.01M41.4 45.6h.01M43 46.8h.01M40 47h.01" c="#8a5a34" w={1.4} />
    </>
  ),
  toolbox: (
    <>
      <Shade d="M4 46h36l6-5v-1H10z" />
      {/* What's sticking out of it. */}
      <path d="M9 30 6.6 13.8q-.4-2.4 1.6-2.8t2.6 2l2.4 16.4z" fill={C.wood} />
      <path d="M3.4 14.6q-.6-5 3.6-6.6l8-2.4q1.8 2.6 1 5.2l-4.6 1.4-.6 2-6 1.6z" fill={C.iron} />
      <path d="M3.4 14.6q-.6-5 3.6-6.6l8-2.4.6 1.4-7.8 2.6q-2.6 1-2.6 5z" fill={C.ironLight} />
      <path d="M17.6 31V15.4l5-.2V31z" fill={C.ironLight} />
      <path d="M20.6 15.3l2-.1V31h-2z" fill={C.iron} />
      <path d="M17 15.6 17.6 5q2.6-2 5 0l.6 10.6z" fill={C.yellow} />
      <path d="M20.8 4q1 .2 1.8 1l.6 10.6h-2.4z" fill={C.yellowDark} />
      <path d="M17 13.6h6v2.2h-6z" fill={C.ironDark} />
      <path d="M27 31 36.4 8.6l7.4 5.2L38 31z" fill={C.stoneLight} />
      <path d="M36.4 8.6l7.4 5.2L38 31h-3.4l5-15.6z" fill={C.stone} />
      <Line d="M27.4 30.2l1.8-1.6-.6-2.2 2-1.4-.8-2.2 2-1.2-.6-2.4 2-1.2-.6-2.4 2-1.2-.4-2.2 1.8-1.4" c={C.stoneDeep} w={0.9} />
      <path d="M34.6 9.6 38.4 2q5 0 7.6 5.4l-2.6 7q-1.8-3.8-3.6-3.2t-5.2-1.6z" fill={C.red} />
      <path d="M38.4 2q5 0 7.6 5.4l-2.6 7q-.8-1.6-1.6-2.4 1.6-5.4-3.4-10z" fill={C.redDark} />
      <circle cx="40.4" cy="7.2" r="1.3" fill={C.yellowLight} />
      {/* The box, and everybody who's sorry. */}
      <path d="M4 29.4h35V46H4z" fill={C.wood} />
      <path d="M4 29.4h35v2.4H4z" fill={C.woodLight} />
      <path d="M39 29.4l5-4.4v16.4L39 46z" fill={C.woodDark} />
      <Line d="M4 37.6h35" c={C.woodDark} w={0.9} />
      <path d="M6.6 29.4h2.2V46H6.6zM34.2 29.4h2.2V46h-2.2z" fill={C.ironDark} />
      <path d="M6.6 29.4h.8V46h-.8zM34.2 29.4h.8V46h-.8z" fill={C.ironLight} />
      <circle cx="7.7" cy="34.4" r=".7" fill={C.yellow} />
      <circle cx="35.3" cy="34.4" r=".7" fill={C.yellow} />
      <circle cx="7.7" cy="42" r=".7" fill={C.yellow} />
      <circle cx="35.3" cy="42" r=".7" fill={C.yellow} />
      <Line d="M12 35.4q1.2-2 2 0t2-.4 1.6.6 2-.6M22.6 35.2q1.4-2.2 2.2-.2t2.2-.4 2 .6M12.4 42.6q1-2.4 2.2-.2t2 0 2.2-.6M24 42.8q1.4-2 2.4-.2t2.2-.6 1.8.6" c={C.cream} w={0.9} />
    </>
  ),
  letter: (
    <>
      <Shade d="M7 45.6h33l5-4.6H14z" />
      <path d="M11 4.6 39 8l-3.6 29.4-28-3.4z" fill={C.creamDark} />
      <path d="M9.6 5.6l28-1.4 1.6 32-28 1.4z" fill={C.paper} />
      <path d="M31.4 4.5l6.2-.3 1.6 32-6.2.3q2.6-16-1.6-32z" fill={C.cream} />
      <path d="M14.6 9.6l3-.2.2 4-3 .2z" fill={C.red} />
      <Line d="M19.4 10.4l13.4-.6M19.6 13l11-.5M15 17l18.2-.9M15.2 20l17-.8M15.3 23l18.2-.9M15.5 26l12-.6" c={C.ink} w={0.9} dash="4.2 1 2.6 1" />
      <Line d="M28 31.6q1.2-3.6 2.2-.6t2-.8 1.6 1.2 2.4-1.6" c={C.blueDark} w={1.1} />
      <path d="M15.4 35.2 12.6 46.4l4.4-2.4 2.4 3.6 1.2-12z" fill={C.red} />
      <path d="M20.6 35.6l3.4 11.2 1.8-3.8 4.2 1.4-4.6-9.6z" fill={C.redDark} />
      <path d={scallop(20.4, 34.4, 6.4, 6.4, 11, 0.2)} fill={C.redDark} />
      <path d={scallop(20, 34, 5.8, 5.8, 11, 0.2)} fill={C.red} />
      <circle cx="20" cy="34" r="4" fill={C.redDark} />
      <path d="M16.9 35.8l-.5-4 2 1.5 1.6-2.5 1.6 2.5 2-1.5-.5 4z" fill={C.yellow} />
      <path d="M20 30.8l1.6 2.5 2-1.5-.5 4H20z" fill={C.yellowDark} />
      {/* The quill he put down to think of a way out of it. */}
      <path d="M31 43.4Q33 27 45.8 12.6q2 14.6-6.6 24.8-3.6 3.8-7 5.2z" fill="#cbe0ea" />
      <path d="M45.8 12.6q2 14.6-6.6 24.8-3.6 3.8-7 5.2Q40.6 29 45.8 12.6z" fill={C.blue} />
      <Line d="M29.6 46.4Q35 30 45.4 13.4" c={C.paper} w={1} />
      <Line d="M36.4 28.6l-1.6-2M40.4 21.6l-1-2M41.6 30.6l1.6-.4M37.4 35.8l2-.2" c={C.blueDark} w={0.7} />
      <path d="M28.8 47.4l1.2-3 1 .6z" fill={C.ink} />
    </>
  ),
  purse: (
    <>
      <Shade d="M8 46h30l6-5v-1H16z" />
      <path d="M17.4 14.6q-5.4-5-8-10.2 5 .4 7.6 2.6Q18 4 21 2.6q2.6 1 3.6 3.8 3-3 7.6-3-1.4 6.4-6.8 11.2z" fill="#b2683a" />
      <path d="M24.6 6.4q3-3 7.6-3-1.4 6.4-6.8 11.2h-3.2q3-3.4 2.4-8.2z" fill="#8a4a26" />
      <path d="M17 16.4q4.4-1.8 9 0 13 7 12.6 19.6-.4 10-17.4 10T4 36Q4 23.4 17 16.4z" fill="#c9793f" />
      <path d="M26 16.4q13 7 12.6 19.6-.4 10-17.4 10-1.6 0-3-.1Q36 40 26 16.4z" fill="#94522b" />
      <path d="M11.4 24.6q2.2-3.8 5.6-5.4-1.8 4.4-2 9-2.8 1.6-3.6-3.6z" fill="#e6a267" />
      <Line d="M9 37.4q1.6 4 6.4 5M20 21v5M23.6 21.4l1.4 4.8M31 34q-.6 4.6-4 7" c="#6f3a1c" w={0.9} />
      <path d="M15 14h12.8v3.2H15z" fill={C.yellow} />
      <path d="M23 14h4.8v3.2H23z" fill={C.yellowDark} />
      <Line d="M26.6 16.6q6 .4 7.6 5.2M27 17.2q3 2.6 2.4 7.4" c={C.yellowDark} w={1.2} />
      <circle cx="34.4" cy="22.4" r="1.3" fill={C.yellow} />
      <circle cx="29.4" cy="25.2" r="1.3" fill={C.yellow} />
      {/* The patch, from the other coat. */}
      <path d="M13.6 30.4l7-1.2 1.2 7-7 1.2z" fill={C.teal} />
      <Line d="M13.6 30.4l7-1.2 1.2 7-7 1.2z" c={C.cream} w={0.8} dash="1.2 1" />
      {[[34, 45], [39.6, 45.8], [36.6, 42.2], [6.6, 46.4]].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <ellipse cx=".3" cy=".9" rx="3.4" ry="1.7" fill={C.yellowDark} />
          <ellipse rx="3.4" ry="1.7" fill={i === 2 ? C.stoneLight : C.yellow} />
          <ellipse rx="2" ry=".9" fill="none" stroke={i === 2 ? C.stoneDark : C.yellowDark} stroke-width=".6" />
        </g>
      ))}
    </>
  ),
  starter: (
    <>
      <Shade d="M10 46h27l7-5v-1H18z" />
      <path d="M12.6 17.6h23q3.4 9 1.6 20-1 6.6-4 8.4H15q-3-1.8-4-8.4-1.8-11 1.6-20z" fill="#d8c3a2" />
      <path d="M28.6 17.6h7q3.4 9 1.6 20-1 6.6-4 8.4h-6q5-12.4 1.4-28.4z" fill="#b1946b" />
      <path d="M11 24.4h26.4q.6 3 .5 6H10.5q-.1-3 .5-6z" fill={C.blue} />
      <path d="M29.6 24.4h7.8q.6 3 .5 6h-7.8q.1-3-.5-6z" fill={C.blueDark} />
      <Line d="M12 27.4q1.6-2 3.2 0t3.2 0 3.2 0 3.2 0 3.2 0 3.2 0 3.2 0" c={C.paper} w={1} />
      <path d="M15.4 20q-1.4 9-.4 18l-2 .4q-2-9 .4-18.4z" fill="#f2e6cf" />
      {/* It's got out, and it's got ideas. */}
      <path d="M10.6 17.6q-3-1.6-1.6-4.4 1.2-2 3.6-1.6.4-4 4.4-4 1.6-3.6 5.6-2.8 2.6-3 6-.4 4.2-.4 4.6 3.6 4 .4 4 4 2.8 2 .8 4.6-2.4 1.8-5 .8l-.4 4.6q-1.2 2.4-2.6 0l-.4-3.6q-4 1.6-8.6.4l-.6 6.6q-1.4 2.8-3 0l-.4-6q-3.6.4-6.4-1.8z" fill="#fbeed2" />
      <path d="M33.2 8q4 .4 4 4 2.8 2 .8 4.6-2.4 1.8-5 .8l-.4 4.6q-1.2 2.4-2.6 0l-.4-3.6q5.4-4 3.6-10.4z" fill="#e2cb9f" />
      <Line d="M14.6 13.6q1.6-2.4 4.2-1.2M22.6 9.6q2.4-1.8 4.6 0" c="#e2cb9f" w={1.2} />
      <circle cx="19.6" cy="16" r="1.2" fill="#e2cb9f" />
      <circle cx="27.4" cy="14" r="1.5" fill="#e2cb9f" />
      <circle cx="23.6" cy="13" r=".8" fill="#e2cb9f" />
      <circle cx="30.8" cy="17.2" r=".9" fill="#cfb583" />
      <circle cx="19.3" cy="15.7" r=".5" fill={C.paper} />
      <circle cx="27" cy="13.6" r=".6" fill={C.paper} />
      {/* Its name, on a label. */}
      <path d="M17 33h12.6v8.6H17z" fill={C.paper} />
      <path d="M17 33h12.6v8.6H17z" fill="none" stroke={C.red} stroke-width=".9" />
      <Line d="M19.4 38.6v-3.2l1.6 2 1.6-2v3.2M24.4 38.6v-3.2h2.6M24.4 37h2M24.4 38.6h2.8" c={C.ink} w={0.9} />
      <path d="M39 46q-.6-3.4 1.2-3.8h3.6q1.8.4 1.2 3.8z" fill={C.creamDark} />
      <Line d="M42.6 42.4l2.4-9" c={C.wood} w={1.5} />
    </>
  ),
  boots: (
    <>
      <Shade d="M4 46h36l6-5v-1H12z" />
      <path d="M21.6 9.4h13.2q-.2 10 .6 19 4 3.6 9 5.2 3 1.2 2.6 5.4l-.4 3.6H22.4q-1.6-8 .2-16z" fill={C.brown} />
      <path d="M30.6 9.4h4.2q-.2 10 .6 19 4 3.6 9 5.2 3 1.2 2.6 5.4l-.4 3.6h-7q1-6-6.4-10-3.4-10-2.6-23.2z" fill={C.brownDark} />
      <path d="M22 42.6h24.8v3.4h-13v-1.6h-3.6V46H22z" fill={C.ink} />
      <path d="M3 5.6h14.4q-.4 10.4.4 20.4 4.4 4 9.8 5.8 3.4 1.4 3 6l-.4 4H3.6Q1.8 33 4 24z" fill="#8a5a40" />
      <path d="M13 5.6h4.4q-.4 10.4.4 20.4 4.4 4 9.8 5.8 3.4 1.4 3 6l-.4 4h-7.8q1.6-7-6.2-11.4-4-10.4-3.2-24.8z" fill={C.brown} />
      <path d="M5 7.6h2.6q-.8 11 .2 18l-2.6 1.8Q6 17 5 7.6z" fill="#b5835f" />
      <path d="M3.2 41.8h27v3.8H16v-1.8h-4v1.8H3.2z" fill={C.ink} />
      <path d="M2.2 3.6h16v4.8h-16zM21 7.6h14.6v4.4H21z" fill={C.creamDark} />
      <path d="M13.4 3.6h4.8v4.8h-4.8zM31 7.6h4.6v4.4H31z" fill={C.creamDeep} />
      <path d="M2.6 24.6q7.6 2.2 15.2 0l.4 3.2q-8 2.4-15.8.2z" fill={C.ironDark} />
      <path d="M8 24.4h4.6v4.8H8z" fill={C.yellow} />
      <path d="M9.4 25.8h1.8v2H9.4z" fill={C.ironDark} />
      <path d="M22 27.6q6.6 2 13.4.4l.8 3q-7 1.8-14.4-.2z" fill={C.ironDark} />
      <path d="M26.4 27.8h4.2v4.2h-4.2z" fill={C.yellowDark} />
      {/* Some of the last island's come too. */}
      <path d="M3.2 38.6q2 1.6 4 .4t4.4.8 4.8-.6 4.6 1 4.6-.6 5 .8l-.4 1.4H3.4z" fill="#b48d5a" />
      <path d="M22.2 40q3 1.2 6 .2t5.6.6 5.4-.6 7.6.6l-.2 1.8H22.4z" fill="#94703f" />
      <Line d="M6 35.6h.01M21 36h.01M25.4 34.8h.01M34 37h.01M41 37h.01" c="#b48d5a" w={1.4} />
      <path d="M27.2 31.8q-1-3.4 1.6-5-.4 3.8-1.6 5z" fill={C.leaf} />
    </>
  ),
  ledger: (
    <>
      <Shade d="M5 46h33l7-5.4V39H13z" />
      <path d="M8 6.6q0-3 3-3h27.4l3.2 2.8v33l-5 4.6H11q-3 0-3-3z" fill={C.redDeep} />
      <path d="M11.6 40.6h25v3.4H11.6q-1.8-1.6 0-3.4z" fill={C.paper} />
      <path d="M36.6 40.6l5-4.4v3.2l-5 4.6z" fill={C.creamDark} />
      <Line d="M12 41.8h24.6M12 43h24.6" c={C.creamDeep} w={0.6} />
      <path d="M8 6.6q0-3 3-3h25.6v37H11q-3 0-3 3z" fill={C.redDark} />
      <path d="M36.6 3.6l5 2.8v29.8l-5 4.4z" fill={C.redDeep} />
      <path d="M8 6.6q0-3 3-3h2.2v37H11q-3 0-3 3z" fill={C.red} />
      <Line d="M13.2 3.6v37" c={C.redDeep} w={0.9} />
      <path d="M8 10h5.2v3H8zM8 30.6h5.2v3H8z" fill={C.yellow} />
      <path d="M31 3.6h5.6v5.8zM31 40.6h5.6v-5.8z" fill={C.yellow} />
      <path d="M34 3.6h2.6v3zM34 40.6h2.6v-3z" fill={C.yellowDark} />
      <path d="M17.6 10.6h13.8v11.4H17.6z" fill={C.cream} />
      <path d="M17.6 10.6h13.8v11.4H17.6z" fill="none" stroke={C.yellow} stroke-width="1" />
      <Line d="M19.8 13.6h9.4M19.8 16.2h9.4M19.8 18.8h5.6" c={C.ink} w={0.9} />
      <Line d="M19.4 17.2l10-2.2" c={C.red} w={0.9} />
      <circle cx="24.6" cy="30.8" r="3.8" fill={C.yellow} />
      <path d="M25 27a3.8 3.8 0 0 1 0 7.6q1.6-3.8 0-7.6z" fill={C.yellowDark} />
      <Line d="M24.6 28.8v4M23 30.2q1.6-1.4 3.2 0" c={C.brown} w={0.9} />
      <path d="M35 20.6h9q2 0 2 2v3.2q0 2-2 2h-9z" fill={C.wood} />
      <path d="M41 20.6h3q2 0 2 2v3.2q0 2-2 2h-3z" fill={C.woodDark} />
      <circle cx="38.4" cy="24.2" r="1.2" fill={C.yellow} />
      <path d="M20 40.6h2.6v7l-1.3-1.2L20 47.6zM27 40.6h2.6v5.8l-1.3-1.2-1.3 1.2z" fill={C.teal} />
      <path d="M27 40.6h2.6v5.8l-1.3-1.2-1.3 1.2z" fill={C.blue} />
    </>
  ),
  survey: (
    <>
      <Shade d="M4 45.6h36l6-5v-1H10z" />
      <path d="M5 9.6q19-4 37 0v29.6q-18-4-37 0z" fill="#f3e3bf" />
      <path d="M32 8q5 .4 10 1.6v29.6q-5-1.2-10-1.6z" fill="#e2cc9d" />
      <path d="M2.6 8.6q0-2.6 2.4-2.6t2.4 2.6v31.2q0 2.6-2.4 2.6t-2.4-2.6z" fill={C.creamDark} />
      <path d="M5.6 6q1.8.4 1.8 2.6v31.2q0 2.2-1.8 2.6z" fill={C.creamDeep} />
      <path d="M39.6 8.6Q39.6 6 42 6t2.4 2.6v31.2q0 2.6-2.4 2.6t-2.4-2.6z" fill={C.creamDark} />
      <path d="M42.6 6q1.8.4 1.8 2.6v31.2q0 2.2-1.8 2.6z" fill={C.creamDeep} />
      <path d="M12 24q-1.6-8 5.6-9.4 4-3.2 8-.6 6.8-1 8.8 5 3 6-2.4 9.8-2.6 5-8.8 3.6-9 1.4-11.2-8.4z" fill={C.tealLight} fill-opacity="0.7" />
      <path d="M14 23.6q-1-6.2 4.6-7.2 3.4-2.6 6.6-.4 5.4-.8 7 3.8 2.2 4.8-2.2 7.6-2 4-7 2.8-7.2 1-9-6.6z" fill={C.leafLight} />
      <path d="M26 15.9q4.8-.2 6.2 3.9 2.2 4.8-2.2 7.6-2 4-7 2.8 6.4-4.6 3-14.3z" fill={C.leaf} />
      <path d="M19.4 22.6l3-5 3 5zM23.6 23.6l2.6-4.2 2.6 4.2z" fill={C.stoneDark} />
      <path d="M21.2 19.6l1.2-2 1.2 2zM25.2 21l1-1.6 1 1.6z" fill={C.paper} />
      <Line d="M17 25.6h.01M18.6 27.2h.01M16.8 27.6h.01" c={C.greenDark} w={1.7} />
      <path d="M23.4 28.2v-2l1.4-1.2 1.4 1.2v2z" fill={C.paper} />
      <path d="M23 26.4l1.8-1.6 1.8 1.6z" fill={C.red} />
      {/* The line round it, which wanders. */}
      <Line d="M11 26.6q2 9 13.6 8 9-.6 11-9.4 1.4-8-4.6-12.2" c={C.red} w={1.3} dash="2.2 1.5" />
      <path d="M31.4 10.4l-1.6 3.4 3.4-.4z" fill={C.red} />
      <Line d="M10 12.6h4M12 10.8v3.6" c={C.ink} w={0.8} />
      <path d="M12 9.8l-1 1.6h2z" fill={C.ink} />
      {/* What he'd had with it. */}
      <path d={scallop(35.4, 33, 3.2, 2.9, 8, 0.4)} fill="none" stroke="#b46a7e" stroke-width="1" />
      <path d="M36 47.4l1.6-13.4M44.6 47l-7-13" fill="none" stroke={C.iron} stroke-width="1.7" stroke-linecap="round" />
      <path d="M37.6 34l.9-.6 7 13-.9.6z" fill={C.ironDark} />
      <circle cx="37.8" cy="33" r="1.9" fill={C.yellow} />
      <path d="M38 31.1a1.9 1.9 0 0 1 0 3.8q.8-1.9 0-3.8z" fill={C.yellowDark} />
    </>
  ),
  chair: (
    <>
      <Shade d="M10 46h26l7-5.4V39H18z" />
      {/* The back, which is taller than anybody who's sat in it. */}
      <path d="M12 6h4.4v36H12zM30.6 6H35v36h-4.4z" fill={C.wood} />
      <path d="M14.8 6h1.6v36h-1.6zM33.4 6H35v36h-1.6z" fill={C.woodDark} />
      <circle cx="14.2" cy="4.6" r="2.6" fill={C.yellow} />
      <circle cx="32.8" cy="4.6" r="2.6" fill={C.yellow} />
      <path d="M14.5 2a2.6 2.6 0 0 1 0 5.2q1.2-2.6 0-5.2zM33.1 2a2.6 2.6 0 0 1 0 5.2q1.2-2.6 0-5.2z" fill={C.yellowDark} />
      <path d="M16.4 8.6q7-6 14.2 0v4H16.4z" fill={C.woodLight} />
      <path d="M23.5 5.6l1 2 2.2.3-1.6 1.6.4 2.2-2-1-2 1 .4-2.2-1.6-1.6 2.2-.3z" fill={C.yellow} />
      <path d="M16.4 12.6h14.2v14.8H16.4z" fill={C.red} />
      <path d="M27.2 12.6h3.4v14.8h-3.4z" fill={C.redDark} />
      <Line d="M17.2 13.6h12.6v12.8H17.2z" c={C.yellow} w={0.9} dash=".1 2" />
      <Line d="M20.6 17h.01M26.4 17h.01M23.5 20h.01M20.6 23h.01M26.4 23h.01" c={C.redDeep} w={1.5} />
      {/* The seat, and a cushion that nobody owns up to. */}
      <path d="M8.6 33.6l4-4.2h21.8l4 4.2z" fill={C.woodLight} />
      <path d="M8.6 33.6h29.8v3H8.6z" fill={C.wood} />
      <path d="M33 33.6h5.4v3H33z" fill={C.woodDark} />
      <path d="M10.6 33q-1-3.6 2.6-4.2 10-1.4 20.6 0 3.6.6 2.6 4.2-12.8 1.8-25.8 0z" fill={C.teal} />
      <path d="M28 28.2q3 .1 5.8.6 3.6.6 2.6 4.2-4.4.7-8.6.9 2.6-3 .2-5.7z" fill={C.tealDark} />
      <Line d="M13.2 30.6q9.6-1.4 20.2 0" c={C.tealLight} w={0.9} />
      <path d="M9.4 36.6h3.2L12 46.4H9.8zM34.6 36.6h3.2l-.4 9.8h-2.2z" fill={C.wood} />
      <path d="M11.4 36.6h1.2L12 46.4h-1.2zM36.6 36.6h1.2l-.4 9.8h-1.2z" fill={C.woodDark} />
      <path d="M15.2 36.6h2V43h-2zM30 36.6h2V43h-2z" fill={C.woodDark} />
      <Line d="M11.4 41.6h24.4" c={C.woodDark} w={1.3} />
      {/* The arms, worn where people have held on. */}
      <path d="M7.6 21.6h6.8v2.8H7.6zM32.6 21.6h6.8v2.8h-6.8z" fill={C.woodLight} />
      <path d="M8.6 24.4h2.2v9.2H8.6zM36.4 24.4h2.2v9.2h-2.2z" fill={C.wood} />
      <path d="M36.8 21.6h2.6v2.8h-2.6z" fill={C.wood} />
    </>
  ),
  lantern: (
    <>
      <path d="M23 27m-21 0a21 20 0 1 0 42 0a21 20 0 1 0-42 0z" fill={C.yellowLight} fill-opacity="0.34" />
      <path d="M23 27m-15 0a15 15 0 1 0 30 0a15 15 0 1 0-30 0z" fill={C.yellowLight} fill-opacity="0.44" />
      <Shade d="M13 46h20l8-6H20z" />
      <path d="M14.6 13.6Q13.6 2.6 23 2.6t8.4 11" fill="none" stroke={C.ironDark} stroke-width="1.7" />
      <path d="M19.6 1.6h6.8v2.4h-6.8z" fill={C.wood} />
      <path d="M23 6.8l-2.6 3h5.2z" fill={C.iron} />
      <path d="M14 15.4q1.6-5.6 9-5.6t9 5.6z" fill={C.iron} />
      <path d="M25 9.9q5.6.7 7 5.5h-4.6Q27.6 12 25 9.9z" fill={C.ironDark} />
      <path d="M12.4 15h21.2v2.6H12.4z" fill={C.ironDark} />
      <path d="M12.4 15h14v1H12.4z" fill={C.ironLight} />
      <path d="M14.2 17.6h17.6v22H14.2z" fill="#fff1bd" />
      <path d="M26.6 17.6h5.2v22h-5.2z" fill={C.yellowLight} />
      <path d="M19.8 39.6v-8.4q3.2-1.2 6.4 0v8.4z" fill={C.paper} />
      <path d="M23.6 30.8q1.4.1 2.6.4v8.4h-2.6z" fill={C.creamDark} />
      <Line d="M19.8 33.4q-.8.6-.8 2.2" c={C.paper} w={1.3} />
      <path d="M23 18.6q5 5.8 3.4 9.6-1 2.6-3.4 2.6t-3.4-2.6q-1.6-3.8 3.4-9.6z" fill={C.orange} />
      <path d="M23 22.6q2.8 3.6 1.8 6-.6 1.6-1.8 1.6t-1.8-1.6q-1-2.4 1.8-6z" fill={C.yellowLight} />
      <Line d="M23 29v2.6" c={C.ink} w={0.9} />
      <path d="M13.4 17.6h2v22h-2zM30.6 17.6h2v22h-2z" fill={C.iron} />
      <path d="M31.8 17.6h.8v22h-.8zM14.8 17.6h.6v22h-.6z" fill={C.ironDark} />
      <Line d="M15.4 24.6h15.2M15.4 33h15.2" c={C.iron} w={0.9} />
      <path d="M11.6 39.6h22.8l1.6 4H10z" fill={C.iron} />
      <path d="M28.4 39.6h6l1.6 4h-6.4z" fill={C.ironDark} />
      <path d="M10 43.6h26V46H10z" fill={C.ironDark} />
      <Line d="M16.8 20q-.6 6 .2 11" c={C.paper} w={1.2} />
      {/* It's drawn a crowd. */}
      <g transform="translate(39.6 17.6)">
        <path d="M0 0Q-3.4-3-3.6-.6T0 .8zM0 0q3.4-3 3.6-.6T0 .8z" fill={C.creamDark} />
        <Line d="M0-1v2.6" c={C.brownDark} w={0.9} />
      </g>
      <g transform="translate(7.4 24) rotate(24)">
        <path d="M0 0Q-2.8-2.6-3-.6T0 .7zM0 0q2.8-2.6 3-.6T0 .7z" fill={C.paper} />
        <Line d="M0-.9v2.2" c={C.brownDark} w={0.8} />
      </g>
    </>
  ),
};

/** Something you've brought with you, `size` pixels across. */
export const Heirloom = still<{ id: HeirloomId; size?: number }>(({ id, size = 48 }) => (
  <svg class="piece" viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" focusable="false">
    <Quay />
    {ART[id]}
  </svg>
));
