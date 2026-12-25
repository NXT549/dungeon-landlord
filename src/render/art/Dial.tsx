/** The year, as a clock: a quarter for each season, a tick for each day, and a thin hand for the hour. */
import type { VNode } from 'preact';
import { useLayoutEffect, useRef } from 'preact/hooks';
import { still } from '../still';
import { Line } from './Line';
import { C } from './palette';

/** Spring starts at the top. */
const INKS = [
  ['#a5cf7a', '#7fae55'],
  ['#f6c945', '#dda424'],
  ['#e58a45', '#c1652a'],
  ['#d5e8ee', '#a9c8d4'],
] as const;

const on = (share: number, r: number): string => {
  const a = share * Math.PI * 2 - Math.PI / 2;
  return `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;
};
const quarter = (n: number, r: number): string => `M0 0L${on(n / 4, r)}A${r} ${r} 0 0 1 ${on((n + 1) / 4, r)}z`;

/** Something small in each quarter, so the colours aren't alone. A snowflake's the one thing that has to be darker than its own season. */
const SIGNS = (season: number): VNode[] => [
  // A flower.
  <g key="0">
    <path d="M0-3.2q1.6 1 .9 2.3 1.4-.3 2.3 1.2-1.2 1.3-2.5.8.4 1.5-.7 2.5-1.5-.6-1.4-2-1.2.9-2.5.1.1-1.7 1.5-2-1.2-.8-.7-2.2 1.5-.3 2.2.8z" fill={C.paper} />
    <circle r="1.1" cy=".5" fill={C.red} />
  </g>,
  // The sun.
  <g key="1">
    <Line d="M0-4.3v1.4M0 4.3V2.9M-4.3 0h1.4M4.3 0H2.9M-3-3l1 1M3 3l-1-1M-3 3l1-1M3-3l-1 1" c={C.paper} w={0.9} />
    <circle r="2.2" fill={C.paper} />
  </g>,
  // An ear of grain.
  <g key="2">
    <Line d="M0 4.3V-1" c={C.paper} w={0.9} />
    <path d="M0-4.5q1.4 1.5 0 3.2-1.4-1.7 0-3.2zM.3 1.2q.2-2 2.5-2.3-.1 2.3-2.5 2.3zM-.3 1.2q-.2-2-2.5-2.3.1 2.3 2.5 2.3zM.3 3.7q.2-2 2.5-2.3-.1 2.3-2.5 2.3zM-.3 3.7q-.2-2-2.5-2.3.1 2.3 2.5 2.3z" fill={C.paper} />
  </g>,
  // A snowflake.
  <Line key="3" d="M0-4.3v8.6M-3.7-2.1 3.7 2.1M-3.7 2.1 3.7-2.1M-1.2-3.5 0-2.5l1.2-1M-1.2 3.5 0 2.5l1.2 1" c={season === 3 ? '#5b8ea3' : C.paper} w={0.9} />,
];

const Face = still<{ season: number }>(({ season }) => (
  <>
    <circle r="29" fill={C.ink} />
    <circle r="27" fill={C.yellow} />
    <circle r="25.2" fill={C.ink} />
    {INKS.map(([light, dark], n) => (
      <g key={n}>
        <path d={quarter(n, 24)} fill={n === season ? light : dark} fill-opacity={n === season ? 1 : 0.62} />
        <g transform={`translate(${on((n + 0.5) / 4, 14.5)})`} opacity={n === season ? 1 : 0.7}>
          {SIGNS(season)[n]}
        </g>
      </g>
    ))}
    <Line d="M0-24V24M-24 0H24" w={1.2} />
    <Line d={Array.from({ length: 48 }, (_, d) => (d % 12 ? `M${on(d / 48, 24)}L${on(d / 48, d % 3 ? 22.3 : 20.8)}` : '')).join('')} w={0.7} />
  </>
));

const VIEW = '-30 -30 60 60';
/** Once round is a day, and a second of the animation is an hour. */
const ROUND_MS = 24_000;
/** How far out the hand can be before it's put right, in seconds of real time. */
const OUT = 0.15;

/**
 * The hour hand. The browser takes it round by itself, as many hours to the second as the clock's doing, and it's only put right if it's
 * out. That's smoother than moving it on whenever everything's drawn again, and it's no work at all.
 */
const Hand = still<{ hour: number; pace: number }>(({ hour, pace }) => {
  const hand = useRef<SVGSVGElement>(null);
  const round = useRef<Animation | null>(null);
  // It would go round for ever, with the whole of a screen that isn't there any more in tow.
  useLayoutEffect(() => () => round.current?.cancel(), []);
  useLayoutEffect(() => {
    const a = (round.current ??= hand.current!.animate({ transform: ['rotate(0)', 'rotate(1turn)'] }, { duration: ROUND_MS, iterations: Infinity }));
    const to = hour * 1000;
    const off = Math.abs(Number(a.currentTime) - to) % ROUND_MS;
    if (Math.min(off, ROUND_MS - off) > OUT * pace * 1000) a.currentTime = to;
    if (pace === 0) a.pause();
    else if (a.playState !== 'running' || a.playbackRate !== pace) {
      a.playbackRate = pace;
      a.play();
    }
  });
  return (
    <svg ref={hand} viewBox={VIEW}>
      <Line d="M0 0V-22.5" c={C.paper} w={1.1} />
      <circle cy="-22.5" r="1.9" fill={C.paper} stroke={C.ink} stroke-width=".7" />
    </svg>
  );
});

/** `day` of the year from 0, `hour` of the day, and how many hours go by in a second. Leave the hour out for anybody who'd rather it kept still. */
export const Dial = ({ day, hour, pace = 0 }: { day: number; hour?: number; pace?: number }) => (
  <span class="dial" aria-hidden="true">
    <svg viewBox={VIEW}>
      <Face season={Math.floor(day / 12) % 4} />
    </svg>
    {hour !== undefined && <Hand hour={hour} pace={pace} />}
    <svg viewBox={VIEW}>
      <g transform={`rotate(${(((day + 0.5) / 48) * 360).toFixed(1)})`}>
        <path d="M-2.6 3.5-1.3-13.5h-2.2L0-19.5l3.5 6H1.3L2.6 3.5z" fill={C.red} stroke={C.ink} stroke-width="1" stroke-linejoin="round" />
      </g>
      <circle r="3.4" fill={C.ink} />
      <circle r="1.5" fill={C.yellow} />
    </svg>
  </span>
);
