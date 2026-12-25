/** Pictures with a view in them: the lid of the box, and the heading of every page. They're made of what's on the board. */
import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { portraitUrl, sitFor, usePortrait } from './art';
import { settlerArt } from './art/cast';
import { Line } from './art/Line';
import { C } from './art/palette';
import type { PersonArt } from './art/people';
import { flecks, scallop, strew } from './art/strokes';
import { Works } from './board/buildings';
import { Fence, Pawn, Sheep } from './board/parts';
import { Piece } from './board/pieces';
import { Mule, Wagon } from './board/trades';
import { Print } from './Print';
import { still } from './still';

export const at = (x: number, y: number, k = 1): string => `translate(${x} ${y}) scale(${k})`;

const AUTUMN = '--l:#fbd97e;--m:#e9a93a;--d:#c27f17';
const RUST = '--l:#f4a07c;--m:#d8603a;--d:#a5401f';

/** Sunbeams, or whatever it is posters have. */
export const beams = (cx: number, cy: number, n: number, r: number): string =>
  Array.from({ length: n }, (_, i) => {
    const end = (k: number): string => {
      const a = (k / n) * Math.PI * 2;
      return `${Math.round(cx + Math.cos(a) * r)} ${Math.round(cy + Math.sin(a) * r)}`;
    };
    return `M${cx} ${cy}L${end(i)}L${end(i + 0.5)}z`;
  }).join('');

export const Cloud = ({ x, y, k = 1, c = C.paper, ink = C.ink }: { x: number; y: number; k?: number; c?: string; ink?: string }) => (
  <g transform={at(x, y, k)}>
    <path d={`${scallop(-9, 0, 8, 4, 7)}${scallop(1, -4, 10, 6.5, 8)}${scallop(12, 0, 8, 4, 7)}M-15 0h34v4.5h-34z`} fill={c} />
    <Line d="M-3-6q1.5-3 4.5-2.5M8-3q2-1.5 4 0M-12 1q1.5-1.5 3.5-.5" c={ink} w={0.6} o={0.3} />
  </g>
);

export const Birds = ({ x, y, c = C.ink, w = 1, k = 1 }: { x: number; y: number; c?: string; w?: number; k?: number }) => (
  <g transform={at(x, y, k)}>
    <Line d="M0 0q2.5-3 5 0 2.5-3 5 0M14 6q2-2.5 4 0 2-2.5 4 0M17-5q1.5-2 3 0 1.5-2 3 0" c={c} w={w} />
  </g>
);

const Coins = ({ x, y, n, k = 1 }: { x: number; y: number; n: number; k?: number }) => (
  <g transform={at(x, y, k)}>
    {Array.from({ length: n }, (_, i) => (
      <g key={i} transform={`translate(${((i * 2) % 3) - 1} ${-i * 3})`}>
        <path d="M-8 0v-2.5H8V0a8 3 0 0 1-16 0z" fill={C.yellowDark} />
        <Line d="M-6 1.3V-1M-3 2.3V0M0 2.6V.4M3 2.3V0M6 1.3V-1" c={C.woodDark} w={0.5} o={0.6} />
        <ellipse cy="-2.5" rx="8" ry="3" fill={C.yellow} />
        <ellipse cy="-2.5" rx="5.4" ry="1.8" fill="none" stroke={C.woodDark} stroke-width="0.6" stroke-opacity="0.6" />
      </g>
    ))}
  </g>
);

/** Bunting, so it looks like an occasion. */
export const Bunting = ({ x, y, w, dip = 9 }: { x: number; y: number; w: number; dip?: number }) => {
  const n = Math.round(w / 9);
  return (
    <>
      <Line d={`M${x} ${y}Q${x + w / 2} ${y + dip * 2} ${x + w} ${y}`} w={0.8} />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n;
        return <path key={i} d={`M${x + t * w - 3} ${y + 4 * dip * t * (1 - t)}h6l-3 6.5z`} fill={[C.red, C.yellow, C.teal, C.paper][i % 4]} />;
      })}
    </>
  );
};

// ---------------------------------------------------------------------------------------------
// The lid of the box
// ---------------------------------------------------------------------------------------------

/** Drawn round the middle of the yard, which is always along the bottom of the lid however tall that is. It's tall enough for a tablet. */
const LID = '-240 -1460 480 1500';
const FRAME = { class: 'lid-art', viewBox: LID, preserveAspectRatio: 'xMidYMax slice', 'aria-hidden': true } as const;
/** The part of it that's left off a short one. */
const Scene = ({ name, children }: { name: string; children: ComponentChildren }) => (
  <Print name={name} class="lid-art lid-scene" viewBox={LID} fill={[0.5, 1]}>
    {children}
  </Print>
);
const SUN = -168;

const ring = (n: number, r: (i: number) => number, x = 0, y = 0): string =>
  Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    return `${i === 0 ? 'M' : 'L'}${(x + Math.cos(a) * r(i)).toFixed(1)} ${(y + Math.sin(a) * r(i)).toFixed(1)}`;
  }).join('') + 'z';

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

/** The Crown's agents have been. */
const ToLet = ({ x, y, k }: { x: number; y: number; k: number }) => (
  <g transform={at(x, y, k)}>
    <path d="M-1.5 0H14l6-3H1.5z" fill="url(#t-shade)" />
    <path d="M-1.5 0v-30h3V0z" fill={C.wood} />
    <path d="M.5 0v-30h1V0z" fill={C.woodDark} />
    <path d="M-15.5-29h31v14h-31z" fill={C.paper} />
    <path d="M10-29h5.5v14H10z" fill={C.creamDark} />
    <path d="M-14-27.5h28v11h-28z" fill="none" stroke={C.red} stroke-width="0.8" />
    <text y="-18.6" font-size="8.4" font-weight="800" text-anchor="middle" fill={C.ink}>
      TO LET
    </text>
    <path d="M-5-30.5-5.8-35l2.6 1.7L0-37l3.2 3.7L5.8-35 5-30.5z" fill={C.yellow} />
    <path d="M1-30.5 2-34l1.2.7L5.8-35 5-30.5z" fill={C.yellowDark} />
  </g>
);

const LID_HILLS = 'M-500-60q90-20 260-40 60-24 110-8t100 0 120-14 90 6 80 22 240 34V40H-500z';
const LID_FIELDS = 'M-500-50q160-10 260-22 70-16 130-4t110-6 130 6 110 4 260 22V40H-500z';

/** The Hall at sunset, swept for the occasion. */
export const Lid = still(() => (
  <>
    <svg {...FRAME}>
      <path d="M-500-1500H500V40H-500z" fill="#c93a22" />
      <path d={beams(0, SUN, 20, 1350)} fill="#d64c33" />
    </svg>
    <Scene name="lid">
      <circle cy={SUN} r="139" fill={C.yellow} />
      <circle cy={SUN} r="133" fill={C.yellowLight} />
      <circle cy={SUN} r="127" fill="none" stroke={C.yellowDark} stroke-width="4" stroke-dasharray="0.8 5.2" stroke-opacity="0.8" />
      <circle cy={SUN} r="121" fill="none" stroke={C.yellowDark} stroke-width="1.2" />
      <Cloud x={-172} y={-196} k={2.1} c={C.cream} ink={C.redDark} />
      <Cloud x={128} y={-136} k={1.6} c={C.cream} ink={C.redDark} />
      <Birds x={-206} y={-268} c={C.redDeep} k={2} />

      <path d={LID_HILLS} fill="#8f2a17" />
      <path d={LID_HILLS} fill="url(#t-hatch)" />
      <Piece id="range" x={-196} y={-86} size={1.7} />
      <Piece id="hill" x={212} y={-80} size={1.8} />
      <path d={LID_FIELDS} fill="#5f8f56" />
      <path d={LID_FIELDS} fill="url(#t-dots)" />

      <g transform={at(-150, -62, 1.75)}>
        <Works what="mill" level={2} sails />
      </g>
      <g transform={at(158, -60, 1.65)}>
        <Works what="chapel" level={2} />
      </g>
      <Piece id="poplar" x={-98} y={-62} size={2.1} colors={RUST} />
      <Piece id="poplar" x={108} y={-64} size={2.2} colors={AUTUMN} />
      <Piece id="poplar" x={-284} y={-40} size={2.2} colors={RUST} />
      <Piece id="fir" x={-262} y={-42} size={2.4} />
      <Piece id="fir" x={264} y={-42} size={2.5} />
      <Piece id="apple" x={288} y={-40} size={2.4} />
      <g transform={at(-172, -40, 1.6)}>
        <Works what="cottage" level={1} variant={2} />
      </g>
      <g transform={at(178, -38, 1.6)}>
        <Works what="cottage" level={1} variant={3} />
      </g>
      <Piece id="oak" x={-228} y={-38} size={2.5} colors={AUTUMN} />
      <Piece id="oak" x={231} y={-36} size={2.7} colors={RUST} />
      <Piece id="fir" x={-122} y={-42} size={2} />
      <Piece id="apple" x={122} y={-40} size={2.1} colors={AUTUMN} />
      <g transform={at(0, -46, 2.75)}>
        <Works what="hall" level={3} />
      </g>

      <path d="M-500-36q240-12 500-12t500 12V40H-500z" fill="#8fae4c" />
      <path d={flecks(0, -40, 240, 9, 90, 'l1-4 1.2 4')} fill="none" stroke={C.leafDark} stroke-width="0.9" stroke-linejoin="round" />
      <Piece id="bush" x={-88} y={-34} size={1.8} />
      <Piece id="bush" x={94} y={-35} size={1.6} />

      <path d="M-500-28q250-9 500-9t500 9V40H-500z" fill="#e3cfa6" />
      <g transform="scale(2.4)">
        <path d="M-200-11.7q100-3.7 200-3.7t200 3.7V17h-400z" fill="url(#t-stones)" />
      </g>
      <Line d="M-500-28q250-9 500-9t500 9" w={1.2} o={0.35} />
      <ToLet x={-203} y={20} k={1.85} />
      <Coins x={-20} y={29} n={4} />
      <Coins x={-4} y={33} n={2} />
      <Sticker x={187} y={-222} />
    </Scene>
  </>
));

/** Everybody who'll be writing to you. They turn up one at a time, as soon as their portraits are dry. */
export function Cast({ cast }: { cast: PersonArt[] }) {
  const [here, arrive] = useState<PersonArt[]>([]);
  useEffect(() => {
    let watching = true;
    for (const art of cast) void sitFor(art).then(() => watching && arrive((all) => [...all, art]));
    return () => {
      watching = false;
    };
  }, []);
  const middle = (cast.length - 1) / 2;
  const mark = (i: number): string => `translate(${24 + (i - middle) * 86} 0)`;
  const out = cast.flatMap((art, i) => (here.includes(art) ? [i] : []));
  return (
    <>
      <Scene name={`shade ${out.join(' ')}`}>
        {out.map((i) => (
          <path key={i} d="M-24 20h46l44-26H28z" fill="url(#t-shade)" transform={mark(i)} />
        ))}
      </Scene>
      <svg {...FRAME}>
        <g class="lid-scene">
          {out.map((i) => (
            <g key={i} transform={`${mark(i)}${i > middle ? ' scale(-1 1)' : ''}`}>
              <image class="arrive" href={portraitUrl(cast[i]!)} x="-52" y="-95" width="104" height="117" />
            </g>
          ))}
        </g>
      </svg>
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// Headings
// ---------------------------------------------------------------------------------------------

/** One of your own people, standing about. */
function Face({ look }: { look: number }) {
  const url = usePortrait(settlerArt(look));
  return url ? <image href={url} x="-20" y="-42" width="40" height="45" /> : null;
}

const TUFTS = strew(480, 18, 70, 7, ['l.8-2 .8 2', 'l1-2.5 1 2.5', 'h.01', 'h.01']);
const FAR = 'M0 66q45-26 95-12t90-10 85 6 80-14 75 12 55-6V112H0z';
const NEAR = 'M0 80q60-16 130-6t120-2 110-4 120 6V112H0z';

/** Sky, two ranges of hills, a field, and the road along the front of it. The inks are the season's. */
const Country = ({ children }: { children: ComponentChildren }) => (
  <>
    <path d="M0 0h480v112H0z" fill="var(--sky)" />
    <path d={beams(330, 84, 22, 420)} fill={C.paper} fill-opacity="0.38" />
    <path d={FAR} fill="var(--forest-1)" fill-opacity="0.75" />
    <path d={FAR} fill="url(#t-hatch)" fill-opacity="0.5" />
    <path d={NEAR} fill="var(--hills)" />
    <path d={NEAR} fill="url(#t-dots)" />
    <path d="M0 88q120-6 240-1t240-2V112H0z" fill="var(--meadow)" />
    <g transform="translate(0 92)">
      <Line d={TUFTS} w={0.8} o={0.3} />
    </g>
    <path d="M0 103q120-5 240 0t240-1v10H0z" fill="var(--track)" />
    <Line d="M0 103q120-5 240 0t240-1" c="var(--track-edge)" w={1.3} />
    <Line d="M12 108h4M66 107h6M150 109h3M214 108h7M290 107.5h4M352 109h6M431 107h5" c="var(--track-edge)" w={0.8} o={0.7} />
    {children}
  </>
);

const Worker = ({ x, y, c, hat = 'cap', flip = false, children }: { x: number; y: number; c: string; hat?: 'none' | 'straw' | 'hood' | 'cap' | 'helm'; flip?: boolean; children?: ComponentChildren }) => (
  <g transform={`translate(${x} ${y}) scale(${flip ? -1.45 : 1.45} 1.45)`}>
    <Pawn c={c} hat={hat} />
    {children}
  </g>
);

const Hammer = () => (
  <g transform="rotate(28 3 -6)">
    <path d="M3-12h1v8H3z" fill={C.woodLight} />
    <path d="M1.4-13.4h4.4v2.6H1.4z" fill={C.iron} />
  </g>
);

/** Planks, in a stack, with the ends showing. */
const Planks = ({ x, y }: { x: number; y: number }) => (
  <g transform={at(x, y)}>
    <path d="M-15 0H15l8-4h-30z" fill="url(#t-shade)" />
    {[0, -3.4, -6.8].map((row, i) => (
      <g key={row}>
        <path d={`M${-15 + i * 2} ${row}h${28 - i * 3}v-3h${-28 + i * 3}z`} fill={i % 2 ? C.woodLight : '#dba96f'} />
        <path d={`M${10 - i} ${row}h3v-3h-3z`} fill={C.woodDark} />
        <Line d={`M${-12 + i * 2} ${row - 1.4}h8M${2 - i} ${row - 1.8}h5`} c={C.woodDark} w={0.5} o={0.7} />
      </g>
    ))}
  </g>
);

/** Build: something going up, and somebody holding the other end of it. */
const Site = () => (
  <Country>
    <Cloud x={262} y={22} />
    <Cloud x={452} y={14} k={0.7} />
    <Cloud x={92} y={18} k={0.8} />
    <Birds x={318} y={14} />
    <Piece id="hill" x={170} y={84} size={0.9} />
    <Piece id="poplar" x={226} y={89} size={1} />
    <Piece id="fir" x={306} y={90} size={1} />
    <Piece id="poplar" x={474} y={91} size={1} />
    <g transform={at(262, 96, 1.05)}>
      <Works what="cottage" level={1} variant={3} />
    </g>
    <g transform={at(420, 97, 1.45)}>
      <Works what="townhouse" level={2} variant={1} busy />
    </g>
    <g transform={at(340, 98, 1.2)}>
      <Works what="cottage" level={0} stage={1} />
    </g>
    <Planks x={288} y={106} />
    <Worker x={312} y={108} c={C.teal}>
      <Hammer />
    </Worker>
    <Worker x={374} y={107} c={C.red} hat="straw">
      <path d="M-13-9.4h26v2h-26z" fill={C.woodLight} />
      <path d="M10-9.4h3v2h-3z" fill={C.woodDark} />
    </Worker>
    <Worker x={463} y={108} c={C.yellow} flip>
      <Hammer />
    </Worker>
  </Country>
);

/** Where people stand in the street, the first to come first. */
const KERB = [388, 290, 467, 219, 324].map((x, i) => `translate(${x} ${107 + (i % 2)})`);

/** People: a street, with the shadows of however many are out in it. */
const Street = ({ crowd }: { crowd: number }) => (
  <Country>
    <Cloud x={236} y={16} k={0.9} />
    <Cloud x={404} y={13} k={0.8} />
    <Birds x={336} y={12} />
    <Piece id="poplar" x={204} y={88} size={0.95} />
    <Piece id="oak" x={300} y={90} size={0.9} />
    <Piece id="apple" x={391} y={90} size={1} />
    {[[242, 1.2, 4], [346, 1.28, 2]].map(([x, k, v]) => (
      <g key={x} transform={at(x!, 94, k)}>
        <Works what="cottage" level={1} variant={v} />
      </g>
    ))}
    <g transform={at(441, 95, 1.42)}>
      <Works what="tavern" level={2} />
    </g>
    <Bunting x={254} y={42} w={82} />
    <Bunting x={358} y={42} w={66} />
    {KERB.slice(0, crowd).map((stand) => (
      <path key={stand} d="M-9 0H8L22-7H6z" fill="url(#t-shade)" transform={stand} />
    ))}
  </Country>
);

/** Trade: the square on a good day. */
const Fair = () => (
  <Country>
    <Cloud x={262} y={30} k={0.8} />
    <Cloud x={398} y={24} k={0.7} />
    <Birds x={318} y={24} />
    <Piece id="hill" x={196} y={84} size={0.9} />
    <Piece id="poplar" x={246} y={89} size={0.9} />
    <Piece id="fir" x={128} y={90} size={0.9} />
    <Piece id="oak" x={290} y={90} size={0.9} />
    <Piece id="poplar" x={376} y={90} size={0.95} />
    <Piece id="apple" x={391} y={91} size={0.8} />
    <Fence x={146} y={95} n={9} dx={9} h={5} />
    <Sheep x={160} y={99} s={1.2} />
    <Sheep x={184} y={101} s={1.25} flip />
    <Sheep x={210} y={99.5} s={1.2} />
    <g transform={at(330, 95, 1.15)}>
      <Works what="storehouse" level={2} />
    </g>
    <g transform={at(434, 98, 1.5)}>
      <Works what="market" level={1} />
    </g>
    <g transform="translate(0 107.5)">
      <Worker x={236} y={0} c={C.teal} hat="straw" />
      <Worker x={318} y={-1} c={C.red}>
        <path d="M-4-14.6h8v4h-8z" fill={C.woodLight} />
        <path d="M1.6-14.6H4v4H1.6z" fill={C.woodDark} />
      </Worker>
      <Wagon x={344} y={0} s={1.2} stripe={C.pinkDark} />
      <Mule x={371} y={0.5} s={1.2} />
      <Worker x={391} y={0.5} c={C.green} hat="hood" />
      <Worker x={404} y={1} c={C.lilac} flip />
      <Worker x={469} y={0} c={C.red} hat="hood" flip />
    </g>
    <Coins x={298} y={107} n={2} k={0.7} />
  </Country>
);

export const Tower = ({ x, y = 0, w, h, roof, flag }: { x: number; y?: number; w: number; h: number; roof: string; flag?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M${-w} 0v${-h}H${w}V0z`} fill={C.stoneLight} />
    <path d={`M${w * 0.35} 0v${-h}H${w}V0z`} fill={C.stone} />
    <path d={`M${-w} 0v${-h}H${w}V0z`} fill="url(#t-stones)" />
    <path d={`M${-w - 1.5} ${-h}v-4h${w * 2 + 3}v4z`} fill={C.stoneLight} />
    <path d={`M${w * 0.35} ${-h}v-4H${w + 1.5}v4z`} fill={C.stoneDark} />
    <path d={`M${-w - 3} ${-h - 4}L0 ${-h - 7 - w * 1.9}L${w + 3} ${-h - 4}z`} fill={roof} />
    <path d={`M${w * 0.3} ${-h - 4}L0 ${-h - 7 - w * 1.9}L${w + 3} ${-h - 4}z`} fill={C.ink} fill-opacity="0.25" />
    <path d={`M${-w - 3} ${-h - 4}L0 ${-h - 7 - w * 1.9}L${w + 3} ${-h - 4}z`} fill="url(#t-tiles)" />
    <path d={`M-1.6 ${-h + 5}h3.2v${Math.min(7, h - 6)}h-3.2z`} fill={C.ink} />
    <path d={`M-1.6 ${-h + 5}h1.4v${Math.min(7, h - 6)}h-1.4z`} fill={C.yellow} />
    {flag && (
      <>
        <Line d={`M0 ${-h - 7 - w * 1.9}v-11`} w={0.9} />
        <path d={`M.4 ${-h - 17.6 - w * 1.9}h11l-3 3 3 3H.4z`} fill={flag} />
      </>
    )}
  </g>
);

const notches = (x: number, y: number, n: number, step: number): string =>
  Array.from({ length: n }, (_, i) => `M${x + i * step} ${y}v-4h${step * 0.55}v4z`).join('');

/** Crown: where the letters come from. It has a very good view of everybody's roofs. */
const Castle = () => (
  <>
    <path d="M0 0h480v112H0z" fill="#d5cdec" />
    <path d={beams(388, 60, 26, 460)} fill={C.paper} fill-opacity="0.42" />
    <path d={FAR} fill="#a596cf" />
    <path d={FAR} fill="url(#t-hatch)" fill-opacity="0.5" />
    <Cloud x={244} y={20} k={0.9} />
    <Cloud x={462} y={30} k={0.8} />
    <Birds x={286} y={22} />
    <Piece id="range" x={226} y={86} size={0.95} />
    <path d="M190 112q60-30 130-36 60-8 120 0 30 5 50 12v24z" fill="var(--hills)" />
    <path d="M190 112q60-30 130-36 60-8 120 0 30 5 50 12v24z" fill="url(#t-dots)" />
    <g transform="translate(386 82)">
      <Tower x={-22} y={-14} w={8.5} h={40} roof={C.lilac} flag={C.red} />
      <path d="M-15-12v-34h38v34z" fill={C.stoneLight} />
      <path d="M9-12v-34h14v34z" fill={C.stone} />
      <path d={notches(-15, -46, 7, 5.6)} fill={C.stoneLight} />
      <path d="M-15-12v-34h38v34z" fill="url(#t-stones)" />
      <path d="M-9-30a3 3.4 0 0 1 6 0v6h-6zM1-30a3 3.4 0 0 1 6 0v6H1zM12-30a3 3.4 0 0 1 6 0v6h-6z" fill={C.yellow} stroke={C.stoneDeep} stroke-width="0.9" />
      <Tower x={27} y={-13} w={7} h={48} roof={C.red} flag={C.yellow} />
      <path d="M-56 0v-24H56V0z" fill={C.stoneLight} />
      <path d="M30 0v-24h26V0z" fill={C.stone} />
      <path d={notches(-56, -24, 20, 5.6)} fill={C.stoneLight} />
      <path d="M-56 0v-24H56V0z" fill="url(#t-stones)" />
      <Tower x={-56} w={8} h={31} roof={C.red} />
      <Tower x={57} w={8} h={31} roof={C.lilac} flag={C.red} />
      <path d="M-12 0v-29H12V0z" fill={C.stone} />
      <path d={notches(-12, -29, 5, 5)} fill={C.stone} />
      <path d="M-7.5 0v-13a7.5 8 0 0 1 15 0V0z" fill={C.ink} />
      <Line d="M-4-20V0M0-21V0M4-20V0M-7.5-14h15M-7.5-8h15" c={C.woodLight} w={0.8} />
      {[-29, 29].map((x) => (
        <g key={x} transform={`translate(${x} -21)`}>
          <path d="M-5 0H5v15L0 12l-5 3z" fill={C.red} />
          <path d="M1.5 0H5v15L1.5 12.6z" fill={C.redDark} />
          <path d="M-2.8 6-3.3 3l1.7 1L0 2l1.6 2 1.7-1-.5 3z" fill={C.yellow} />
        </g>
      ))}
    </g>
    <path d="M378 82h16q6 14 30 30h-64q18-14 18-30z" fill="var(--track)" />
    <Line d="M378 82q0 16-18 30M394 82q6 14 30 30" c="var(--track-edge)" w={1.2} />
    {([[300, 92, 'pine', 0.9], [318, 90, 'fir', 0.9], [448, 96, 'fir', 1], [468, 100, 'pine', 1], [262, 104, 'oak', 0.9], [346, 100, 'bush', 0.9], [440, 108, 'bush', 1]] as const).map(([x, y, id, k]) => (
      <Piece key={x} id={id} x={x} y={y} size={k} />
    ))}
    {/* Somebody with a letter. */}
    <g transform="translate(402 107)">
      <Worker x={0} y={0} c={C.lilacDark} hat="hood" flip>
        <path d="M3-9h7v5H3z" fill={C.paper} />
        <Line d="M3-9l3.5 2.6L10-9" w={0.5} />
      </Worker>
    </g>
  </>
);

/** Accounts: the back room, where the money sleeps. */
const Counter = () => (
  <>
    <path d="M0 0h480v112H0z" fill="#9a5f39" />
    <g transform="scale(2.2)">
      <path d="M0 0h220v51H0z" fill="url(#t-planks)" />
    </g>
    <path d="M0 0h480v8H0z" fill={C.brownDark} fill-opacity="0.45" />
    {/* A window, with the weather in it. */}
    <path d="M214 14h50v44h-50z" fill={C.brownDark} />
    <path d="M218 18h42v36h-42z" fill="var(--sky)" />
    <path d="M218 44q12-8 22-3t20-3v16h-42z" fill="var(--hills)" />
    <Piece id="poplar" x={250} y={52} size={0.8} />
    <Line d="M239 18v36M218 36h42" c={C.brownDark} w={2} />
    <path d="M210 57h58v4h-58z" fill={C.woodLight} />
    {/* Charters, rolled, and the books for years nobody asks about. */}
    <path d="M284 46h112v4.5H284z" fill={C.brownDark} />
    <path d="M284 44h112v3H284z" fill={C.woodLight} />
    {[288, 297, 306, 315, 325, 334].map((x, i) => (
      <g key={x}>
        <path d={`M${x} 44V${22 - (i % 3) * 3}h8V44z`} fill={[C.red, C.tealDark, C.yellowDark, C.lilacDark, C.green, C.redDark][i]} />
        <path d={`M${x + 5.5} 44V${22 - (i % 3) * 3}h2.5V44z`} fill={C.ink} fill-opacity="0.25" />
        <Line d={`M${x + 1.5} ${27 - (i % 3) * 3}h5M${x + 1.5} ${30 - (i % 3) * 3}h5M${x + 1.5} 40h5`} c={C.yellowLight} w={0.9} />
      </g>
    ))}
    {[[352, 41], [361, 41], [370, 41], [356.5, 34], [365.5, 34], [361, 27]].map(([x, y]) => (
      <g key={`${x}${y}`}>
        <circle cx={x} cy={y} r="4.3" fill={C.creamDark} />
        <Line d={`M${x! - 1.6} ${y}a1.6 1.6 0 1 1 1.6 1.6`} c={C.wood} w={0.7} />
      </g>
    ))}
    <path d="M382 44v-9q4-4 8 0v9z" fill={C.teal} />
    <path d="M384.5 33v-3h3v3z" fill={C.woodLight} />
    {/* The counter, in green. */}
    <path d="M0 90h480v22H0z" fill={C.green} />
    <path d="M0 90h480v22H0z" fill="url(#t-dots)" />
    <path d="M0 87h480v5H0z" fill={C.woodLight} />
    <path d="M0 91h480v2.5H0z" fill={C.brownDark} />
    {/* The ledger. */}
    <g transform="translate(330 94)">
      <path d="M-37 6 0 8l37-2V-13L0-10l-37-3z" fill={C.redDark} />
      <path d="M-34 3.5Q-16-1 0 4.5V-14q-16-6-34-1.5z" fill={C.paper} />
      <path d="M34 3.5Q16-1 0 4.5V-14q16-6 34-1.5z" fill={C.cream} />
      <Line d="M-30-12q14-3 26 .5M-30-8.5q14-3 26 .5M-30-5q14-3 26 .5M-30-1.5q14-3 26 .5M4-11.5q12-3.5 26-.5M4-8q12-3.5 26-.5M4-4.5q12-3.5 26-.5" w={0.8} o={0.6} />
      <Line d="M4-1q12-3.5 26-.5M-12-15v16.5M24-15.5V1" c={C.red} w={0.8} />
      <g transform="rotate(24 30 -8)">
        <path d="M29 4 31-26q7 6 5 14-1 6-5 9z" fill={C.paper} />
        <path d="M31.5-24q5 6 3.4 12-1 5-4 8z" fill={C.creamDark} />
        <Line d="M29.6 6 31.6-22" w={0.8} />
      </g>
    </g>
    {/* Scales, which are honest, within reason. */}
    <g transform="translate(418 93)">
      <path d="M-10 0h20v-3h-6l-2-3h-4l-2 3h-6z" fill={C.yellowDark} />
      <path d="M-1.3-5v-40h2.6v40z" fill={C.yellow} />
      <Line d="M-23-38 23-44M-23-38l-7 18M-23-38l7 18M23-44l-7 18M23-44l7 18" c={C.yellowLight} w={1} />
      <path d="M-32-20h18q-2 6-9 6t-9-6zM14-26h18q-2 6-9 6t-9-6z" fill={C.yellow} />
      <path d="M-20-14.6q4-1.4 6-5.4h-6zM26-20.6q4-1.4 6-5.4h-6z" fill={C.yellowDark} />
      <circle cy="-46" r="2.6" fill={C.yellowLight} />
      <Coins x={-23} y={-21} n={3} k={0.55} />
    </g>
    <Coins x={262} y={101} n={6} />
    <Coins x={280} y={105} n={4} />
    <Coins x={244} y={105} n={3} />
    <Coins x={452} y={103} n={8} />
    <Coins x={470} y={107} n={5} />
    {/* A candle, for the late entries. */}
    <g transform="translate(384 92)">
      <circle cy="-24" r="15" fill={C.yellowLight} fill-opacity="0.22" />
      <path d="M-7 0h14l-2-3H-5z" fill={C.iron} />
      <path d="M-2.6-3v-14h5.2v14z" fill={C.paper} />
      <path d="M.8-3v-14h1.8v14z" fill={C.creamDark} />
      <path d="M0-26q4 4.5 0 8.5-4-4 0-8.5z" fill={C.orange} />
      <path d="M0-23q2 2.6 0 5-2-2.4 0-5z" fill={C.yellowLight} />
    </g>
  </>
);

export type View = 'build' | 'people' | 'trade' | 'crown' | 'accounts';
const VIEW = '104 12 376 100';

/**
 * The picture at the head of a page. Wider than it needs to be: a narrow screen loses some of the end its name covers,
 * so whatever it's about stands at the right. `looks` are the faces of whoever's in it, by number.
 */
export const Heading = still<{ page: View; looks?: string }>(({ page, looks = '' }) => {
  const crowd = looks.split(' ').filter(Boolean);
  return (
    <div class="scene">
      <Print name={`heading ${page} ${crowd.length}`} class="view" viewBox={VIEW} fill={[1, 1]}>
        {page === 'build' && <Site />}
        {page === 'people' && <Street crowd={crowd.length} />}
        {page === 'trade' && <Fair />}
        {page === 'crown' && <Castle />}
        {page === 'accounts' && <Counter />}
      </Print>
      {crowd.length > 0 && (
        <svg viewBox={VIEW} preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
          {crowd.map((look, i) => (
            <g key={i} transform={`${KERB[i]}${i % 2 ? '' : ' scale(-1 1)'}`}>
              <Face look={Number(look)} />
            </g>
          ))}
        </svg>
      )}
    </div>
  );
});
