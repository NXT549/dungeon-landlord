/** The lid of the box: the inn at sunset and the staff out in front, told to look busy. */
import { useEffect, useState } from 'preact/hooks';
import type { CreatureArt } from '../../data/types';
import { portraitUrl, sitFor } from '../../render/art';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { flecks, scallop } from '../art/strokes';
import { still } from '../still';
import { Hen, homeNow } from './Home';
import { Inn } from './Inn';
import { Piece } from './pieces';

const AUTUMN = '--l:#fbd97e;--m:#e9a93a;--d:#c27f17';
const RUST = '--l:#f4a07c;--m:#d8603a;--d:#a5401f';

const ring = (n: number, r: (i: number) => number, cx = 0, cy = 0): string =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return `${i === 0 ? 'M' : 'L'}${(cx + Math.cos(a) * r(i)).toFixed(1)} ${(cy + Math.sin(a) * r(i)).toFixed(1)}`;
  }).join('') + 'z';

const SUN = -160;
const RAYS = Array.from({ length: 20 }, (_, i) => {
  const end = (n: number): string => {
    const a = (n / 20) * Math.PI * 2;
    return `${Math.round(Math.cos(a) * 1000)} ${Math.round(SUN + Math.sin(a) * 1000)}`;
  };
  return `M0 ${SUN}L${end(i)}L${end(i + 0.5)}z`;
}).join('');

const Cloud = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d={`${scallop(-9, 0, 8, 4, 7)}${scallop(1, -4, 10, 6.5, 8)}${scallop(12, 0, 8, 4, 7)}M-15 0h34v4.5h-34z`} fill={C.cream} />
    <Line d="M-3-6q1.5-3 4.5-2.5M8-3q2-1.5 4 0M-12 1q1.5-1.5 3.5-.5" c={C.redDark} w={0.6} o={0.5} />
  </g>
);

/** Every box has one of these. */
const Sticker = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y}) rotate(12)`} fill={C.paper} text-anchor="middle" font-weight="800">
    <path d={ring(44, (i) => (i % 2 ? 37 : 43), 3, -3)} fill={C.redDeep} fill-opacity="0.5" />
    <path d={ring(44, (i) => (i % 2 ? 37 : 43))} fill={C.tealDark} />
    <circle r="33" fill="none" stroke={C.yellow} stroke-width="1.2" />
    <text y="-8" font-size="9.5" letter-spacing="1">
      CONTAINS
    </text>
    <text y="8" font-size="19">
      small
    </text>
    <text y="21" font-size="13" letter-spacing="1.5">
      PRINT
    </text>
  </g>
);

const Coins = ({ x, y, n }: { x: number; y: number; n: number }) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${(i % 3) - 1} ${-i * 3})`}>
        <path d="M-8 0v-2.5H8V0a8 3 0 0 1-16 0z" fill={C.yellowDark} />
        <ellipse cy="-2.5" rx="8" ry="3" fill={C.yellow} />
        <ellipse cy="-2.5" rx="5" ry="1.7" fill="none" stroke={C.woodDark} stroke-width="0.7" stroke-opacity="0.6" />
      </g>
    ))}
  </g>
);

/** Drawn round the middle of the yard, which is always along the bottom of the lid however tall that is. */
const FRAME = { class: 'lid-art', viewBox: '-240 -960 480 1000', preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': true } as const;

/** The staff, who turn up one at a time, as soon as their portraits are dry. */
export function Cast({ cast }: { cast: CreatureArt[] }) {
  const [here, arrive] = useState<CreatureArt[]>([]);
  useEffect(() => {
    let watching = true;
    for (const art of cast) void sitFor(art).then(() => watching && arrive((all) => [...all, art]));
    return () => {
      watching = false;
    };
  }, []);
  return (
    <svg {...FRAME}>
      <g class="lid-scene">
        {cast.map((art, i) =>
          here.includes(art) ? (
            <g key={i} transform={`translate(${(i - (cast.length - 1) / 2) * 94} 0)`}>
              <path d="M-24 20h46l44-26H28z" fill="url(#t-shade)" />
              <image class="arrive" href={portraitUrl(art)} x="-52" y="-95" width="104" height="117" />
            </g>
          ) : null,
        )}
      </g>
    </svg>
  );
}

export const Lid = still(() => {
  const inn = homeNow(null);
  return (
    <svg {...FRAME}>
      <path d="M-500-1500H500V40H-500z" fill="#c93a22" />
      <path d={RAYS} fill="#d64c33" />
      <g class="lid-scene">
        <circle cy={SUN} r="139" fill={C.yellow} />
        <circle cy={SUN} r="133" fill={C.yellowLight} />
        <circle cy={SUN} r="127" fill="none" stroke={C.yellowDark} stroke-width="4" stroke-dasharray="0.8 5.2" stroke-opacity="0.8" />
        <circle cy={SUN} r="121" fill="none" stroke={C.yellowDark} stroke-width="1.2" />
        <Cloud x={-178} y={-182} k={2.1} />
        <Cloud x={118} y={-128} k={1.7} />
        <Line d="M-192-262q5-6 10 0 5-6 10 0M-168-248q4-5 8 0 4-5 8 0M-210-244q4-5 8 0 4-5 8 0" c={C.redDeep} w={2} />

        <path d="M-500-60q90-20 260-40 60-24 110-8t100 0 120-14 90 6 80 22 240 34V40H-500z" fill="#8f2a17" />
        <path d="M-500-60q90-20 260-40 60-24 110-8t100 0 120-14 90 6 80 22 240 34V40H-500z" fill="url(#t-hatch)" />
        <path d="M-500-50q160-10 260-22 70-16 130-4t110-6 130 6 110 4 260 22V40H-500z" fill="#5f8f56" />
        <path d="M-500-50q160-10 260-22 70-16 130-4t110-6 130 6 110 4 260 22V40H-500z" fill="url(#t-dots)" />
        <Piece id="mill" x={-150} y={-74} size={1.7} />
        <Piece id="hill" x={196} y={-70} size={1.8} />
        <Piece id="poplar" x={-112} y={-66} size={2.1} />
        <Piece id="poplar" x={112} y={-68} size={2.3} colors={AUTUMN} />
        <Piece id="townhouse" x={146} y={-50} size={2.1} />
        <Piece id="cottage" x={-186} y={-48} size={2} />
        <Piece id="oak" x={-226} y={-44} size={2.6} colors={AUTUMN} />
        <Piece id="fir" x={-134} y={-46} size={2.2} />
        <Piece id="apple" x={186} y={-44} size={2.5} />
        <Piece id="oak" x={228} y={-40} size={2.9} colors={RUST} />
        {/* The wings, for when the lid is wider than it's tall. */}
        <Piece id="fir" x={-262} y={-42} size={2.4} />
        <Piece id="poplar" x={-284} y={-40} size={2.2} colors={RUST} />
        <Piece id="fir" x={264} y={-42} size={2.5} />
        <Piece id="apple" x={288} y={-40} size={2.4} />
        <g transform="translate(0 -56) scale(1.9)">
          <Inn size={inn.size} lit={8} barrels={0} stage={false} stew />
        </g>
        <path d="M-500-38q240-12 500-12t500 12V40H-500z" fill="#8fae4c" />
        <path d={flecks(0, -42, 240, 9, 90, 'l1-4 1.2 4')} fill="none" stroke={C.leafDark} stroke-width="0.9" stroke-linejoin="round" />
        <Piece id="bush" x={-92} y={-36} size={1.9} />
        <Piece id="bush" x={98} y={-37} size={1.7} />

        {/* The yard, swept for the occasion. */}
        <path d="M-500-30q250-9 500-9t500 9V40H-500z" fill="#e3cfa6" />
        <g transform="scale(2.4)">
          <path d="M-200-12.5q100-3.7 200-3.7t200 3.7V17h-400z" fill="url(#t-stones)" />
        </g>
        <Line d="M-500-30q250-9 500-9t500 9" c={C.ink} w={1.2} o={0.35} />

        <Piece id="sign" x={-222} y={14} size={2.4} />
        <Coins x={-46} y={26} n={4} />
        <Coins x={-30} y={31} n={2} />
        <g transform="translate(136 32) scale(2.1)">
          <Hen x={0} y={0} />
          <Hen x={11} y={2} c={C.woodLight} flip />
        </g>
        <Sticker x={187} y={-198} />
      </g>
    </svg>
  );
});
