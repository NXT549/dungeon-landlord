/** What each charter has in mind for the island, drawn by the Crown's artist, who has never been. */
import type { ComponentChildren } from 'preact';
import { Line } from './art/Line';
import { C } from './art/palette';
import { flecks, scallop } from './art/strokes';
import { Works } from './board/buildings';
import { Barrel, Crate, Fence, Pawn, SNOW, Sack, Sheep, Teeth } from './board/parts';
import { Piece } from './board/pieces';
import { Mule, Wagon } from './board/trades';
import { Birds, Bunting, Cloud, Tower, at } from './scenes';
import { still } from './still';
import { Sky, Vignette } from './vignette';

const Ground = ({ d, c, print }: { d: string; c: string; print: string }) => (
  <>
    <path d={d} fill={c} />
    <path d={d} fill={`url(#t-${print})`} />
  </>
);

const Body = ({ x, y, k = 0.62, c, hat = 'none', children }: { x: number; y: number; k?: number; c: string; hat?: 'none' | 'straw' | 'hood' | 'cap' | 'helm'; children?: ComponentChildren }) => (
  <g transform={at(x, y, k)}>
    <Pawn c={c} hat={hat} />
    {children}
  </g>
);

const Tufts = ({ x, y, rx, ry, n }: { x: number; y: number; rx: number; ry: number; n: number }) => (
  <Line d={flecks(x, y, rx, ry, n, 'l.6-1.7.7 1.7')} c="var(--meadow-1)" w={0.6} />
);

/** A tent, a fire, and the sign that was here first. */
const Tenant = () => (
  <>
    <Sky x={26} y={40} />
    <Cloud x={34} y={12} k={0.6} />
    <Cloud x={92} y={9} k={0.5} />
    <Birds x={66} y={14} k={0.6} w={1.3} />
    <Ground d="M0 38q60-1.6 120 0v12H0z" c="var(--mere)" print="ripple" />
    <Ground d="M64 38.6q14-6.6 30-5.6t26 5.6v1.6H64z" c="var(--forest-1)" print="hatch" />
    <Ground d="M0 47q28-5.4 62-3.6T120 45v27H0z" c="var(--meadow)" print="dots" />
    <Line d="M0 47q28-5.4 62-3.6T120 45" c="var(--shore)" w={1.4} />
    <Piece id="fir" x={8} y={50} size={0.95} />
    <Piece id="pine" x={19} y={49} size={0.78} />
    <Piece id="oak" x={109} y={50} size={0.9} />
    <Piece id="fir" x={98} y={48} size={0.7} />
    <path d="M52 72q-1-9 8-13t26-4.6l3 1.6q-15 2-18 6t2 10z" fill="var(--track)" />
    <Line d="M52 72q-1-9 8-13t26-4.6M73 72q-5-6-2-10t18-6" c="var(--track-edge)" w={0.7} />
    {/* Home, for now. */}
    <path d="M27 60.4h33l7-4.4H40z" fill={C.ink} fill-opacity="0.16" />
    <path d="M42 34.6 27 60h30z" fill={C.cream} />
    <path d="M42 34.6 57 60h7.6L51 36.4z" fill={C.creamDark} />
    <path d="M42 34.6 38 41.4h8.1zM35 46.5 32 51.6h20l-3-5.1zM29.6 55.6 27 60h30l-2.6-4.4z" fill={C.red} />
    <path d="M46.6 42.2 51 36.4l3 5.2-4.6 5.6zM52 51.6l5.6-3.6 3.2 5.4-6 2.6z" fill={C.redDark} fill-opacity="0.85" />
    <path d="M42 41.6 35.8 60h12.4z" fill={C.brownDark} />
    <path d="M42 41.6 35.8 60h3.4zM42 41.6 48.2 60h-2.6z" fill={C.creamDark} />
    <Line d="M42 34.6V29M27 60l-4 1.6M64.6 60l3.6 1.2M42 34.6l-19 27M51 36.4l17.2 24.8" c={C.woodDark} w={0.7} />
    <path d="M42.3 29h7l-1.8 2 1.8 2h-7z" fill={C.teal} />
    <g transform={at(76, 62, 1)}>
      <Line d="M-5 .6 5-1.6M-5-1.6 5 .6" c={C.brown} w={2} />
      <path d="M-3.4-1Q-5-5-1.8-8q.4 2 1.6 2.4Q-.6-9 2-11.4 1.6-7.6 3.4-5.8 4.6-3 2.8-1z" fill={C.orange} />
      <path d="M-1.6-1q-.8-2.6 1-4.4.4 1.4 1.2 1.6.2-1.4 1-2.2 0 2 .8 2.8.4 1.4-.6 2.2z" fill={C.yellowLight} />
      <path d={`${scallop(3, -15, 1.8, 1.4, 7)}${scallop(5.6, -19, 2.4, 1.9, 7)}`} fill={C.paper} fill-opacity="0.8" />
    </g>
    <Barrel x={62} y={61} s={0.72} />
    <Crate x={20} y={62} w={5} h={4.2} />
    <Sack x={17} y={62.4} s={0.7} />
    <Body x={86} y={64} c={C.leafDark} hat="straw" />
    {/* Let. */}
    <g transform="translate(103 66) scale(0.72)">
      <path d="M-1.5 0h12l5-3H1.5z" fill="url(#t-shade)" />
      <path d="M-1.5 0v-28h3V0z" fill={C.wood} />
      <path d="M-14-27h28v13h-28z" fill={C.paper} />
      <path d="M-12.6-25.6h25.2v10.2h-25.2z" fill="none" stroke={C.ink} stroke-width="0.7" />
      <text y="-18.2" font-size="6.4" font-weight="800" text-anchor="middle" fill={C.ink}>
        TO LET
      </text>
      <path d="M-15-19.4 14-26l.8 3.6-29 6.6z" fill={C.red} />
      <text transform="translate(0.4 -19.9) rotate(-12.8)" font-size="3.2" font-weight="800" text-anchor="middle" fill={C.paper} letter-spacing="0.8">
        LET
      </text>
    </g>
    <Tufts x={24} y={67} rx={20} ry={3} n={11} />
  </>
);

/** Three roofs, a well and a duck. It's a village if there's a duck. */
const Village = () => (
  <>
    <Sky x={92} y={38} />
    <Cloud x={20} y={12} k={0.6} />
    <Cloud x={72} y={8} k={0.5} />
    <Birds x={46} y={14} k={0.55} w={1.3} />
    <Ground d="M0 42q20-14 46-9t38-3 36 8v34H0z" c="var(--forest-1)" print="hatch" />
    <Ground d="M0 45q40-7 72-3t48-2v32H0z" c="var(--meadow)" print="dots" />
    <Piece id="poplar" x={8} y={46} size={0.72} />
    <Piece id="poplar" x={15} y={46.4} size={0.6} />
    <Piece id="oak" x={62} y={45} size={0.7} />
    <Piece id="fir" x={112} y={45} size={0.8} />
    <path d="M42 72q-2-8 6-13t32-6l22 .4v3q-26-1-35 3t-5 12.6z" fill="var(--track)" />
    <Line d="M42 72q-2-8 6-13t32-6l22 .4M62 72q-4-8.6 5-12.6t35-3" c="var(--track-edge)" w={0.7} />
    <g transform={at(32, 56, 0.86)}>
      <Works what="cottage" level={1} variant={1} />
    </g>
    <g transform={at(76, 52, 0.7)}>
      <Works what="cottage" level={1} variant={3} />
    </g>
    <g transform={at(103, 56, 0.86)}>
      <Works what="cottage" level={1} variant={0} />
    </g>
    <g transform={at(57, 58.5, 0.5)}>
      <Works what="well" level={1} />
    </g>
    <path d="M6 66q2-5 13-5t14 4.4Q32 70 20 70T6 66z" fill="var(--mere)" />
    <path d="M6 66q2-5 13-5t14 4.4Q32 70 20 70T6 66z" fill="url(#t-ripple)" />
    <Line d="M6 66q2-5 13-5t14 4.4" c="var(--shore)" w={0.9} />
    <Piece id="duck" x={17} y={66} size={0.72} />
    <Piece id="duck" x={25} y={68} size={0.6} flip />
    <Piece id="reeds" x={6} y={69} size={0.62} />
    <Fence x={84} y={66} n={6} dx={5.6} h={3.4} />
    <Sheep x={92} y={70} s={0.92} />
    <Sheep x={104} y={69.4} s={0.84} flip />
    <Body x={69} y={66} c={C.red} />
    <Body x={75.4} y={67} c={C.teal} hat="straw" />
  </>
);

/** Thursday. */
const MarketTown = () => (
  <>
    <Sky x={30} y={34} />
    <Cloud x={62} y={9} k={0.55} />
    <Birds x={92} y={12} k={0.55} w={1.3} />
    <Ground d="M0 40q30-10 60-6t60-3v41H0z" c="var(--forest-1)" print="hatch" />
    <Ground d="M0 46q60-5 120-1v27H0z" c="var(--meadow)" print="dots" />
    <g transform={at(22, 49, 0.72)}>
      <Works what="chapel" level={1} />
    </g>
    <Piece id="poplar" x={43} y={48} size={0.66} />
    <g transform={at(56, 49, 0.66)}>
      <Works what="cottage" level={1} variant={2} />
    </g>
    <g transform={at(82, 50, 0.78)}>
      <Works what="townhouse" level={1} variant={2} />
    </g>
    <g transform={at(105, 50.6, 0.8)}>
      <Works what="townhouse" level={1} variant={3} />
    </g>
    <Ground d="M0 55q60-6 120-2v19H0z" c="var(--track)" print="stones" />
    <Line d="M0 55q60-6 120-2" c="var(--track-edge)" w={0.8} />
    <Bunting x={64} y={22} w={34} />
    <g transform={at(42, 66, 0.84)}>
      <Works what="market" level={2} />
    </g>
    <Wagon x={80} y={66} s={0.84} stripe={C.lilac} />
    <Mule x={98} y={66.4} s={0.84} />
    <Body x={13} y={64} c={C.yellowDark} hat="hood" />
    <Body x={66} y={68} c={C.red} />
    <Body x={108} y={68} c={C.teal} hat="cap" />
    <Body x={114} y={65} c={C.lilac} hat="hood" />
  </>
);

/** A wall, and a gate in it, and somebody to hold the key. */
const Borough = () => (
  <>
    <Sky x={60} y={36} />
    <Cloud x={17} y={11} k={0.55} />
    <Cloud x={104} y={10} k={0.55} />
    <Ground d="M0 36q30-9 60-6t60-2v44H0z" c="var(--hills)" print="dots" />
    <g transform={at(26, 47, 0.78)}>
      <Works what="townhouse" level={2} variant={1} />
    </g>
    <g transform={at(94, 47, 0.78)}>
      <Works what="townhouse" level={2} variant={4} />
    </g>
    <g transform={at(75, 46, 0.72)}>
      <Works what="chapel" level={1} />
    </g>
    <g transform={at(46, 47, 0.8)}>
      <Works what="counting" level={1} />
    </g>
    {/* The wall. */}
    <path d="M0 61V46h120v15z" fill={C.stoneLight} />
    <path d="M0 61V46h120v15z" fill="url(#t-stones)" />
    <path d="M0 48.6h120V50H0z" fill={C.stone} />
    <Teeth x={0} y={46.2} w={38} n={7} d={C.stoneLight} />
    <Teeth x={82} y={46.2} w={38} n={7} d={C.stoneLight} />
    <g transform="translate(46 61) scale(0.72)">
      <Tower x={0} w={7} h={26} roof={C.red} flag={C.yellow} />
    </g>
    <g transform="translate(74 61) scale(0.72)">
      <Tower x={0} w={7} h={26} roof={C.teal} flag={C.red} />
    </g>
    <path d="M50 61V43h20v18z" fill={C.stoneLight} />
    <path d="M64 61V43h6v18z" fill={C.stone} />
    <path d="M50 61V43h20v18z" fill="url(#t-stones)" />
    <Teeth x={50} y={43.2} w={20} n={4} />
    <path d="M54 61v-9a6 6 0 0 1 12 0v9z" fill={C.brownDark} />
    <path d="M55.4 61v-9a4.6 4.6 0 0 1 9.2 0v9z" fill={C.ink} />
    <Line d="M57.6 61V47.8M60 61V47.4M62.4 61V47.8M55.4 52.4h9.2M55.4 56.2h9.2" c={C.woodLight} w={0.7} />
    {[12, 26, 94, 108].map((x) => (
      <g key={x} transform={`translate(${x} 50.6)`}>
        <path d="M-2.4 0h4.8v7L0 5.4-2.4 7z" fill={x % 4 ? C.lilac : C.red} />
        <Line d="M-3 0h6" c={C.woodDark} w={0.8} />
        <path d="M-1.3 3.4-1.7 1.3l1 .7.7-1.1.7 1.1 1-.7-.4 2.1z" fill={C.yellow} />
      </g>
    ))}
    <Ground d="M0 60.6h120V72H0z" c="var(--meadow)" print="dots" />
    <path d="M52 60.8h16l12 11.4H40z" fill="var(--track)" />
    <Line d="M52 60.8 40 72M68 60.8 80 72" c="var(--track-edge)" w={0.8} />
    <Piece id="oak" x={10} y={67} size={0.72} />
    <Piece id="poplar" x={112} y={67} size={0.72} />
    <Piece id="bush" x={30} y={67} size={0.7} />
    <Piece id="flowers" x={92} y={68} size={0.7} />
    {/* The mayor, with the key. It doesn't open anything. */}
    <g transform={at(60, 70, 0.86)}>
      <Pawn c={C.redDark} hat="cap" />
      <path d="M-3.2-6.6q3.2 2.4 6.4 0" fill="none" stroke={C.yellow} stroke-width="1.1" />
      <Line d="M5.4-2.4V-9.4M5.4-3.4h2M5.4-5h1.6" c={C.yellow} w={1.2} />
      <circle cx="5.4" cy="-11" r="1.7" fill="none" stroke={C.yellow} stroke-width="1.2" />
    </g>
    <Body x={48.6} y={70} k={0.6} c={C.teal} hat="helm" />
    <Body x={71.4} y={70} k={0.6} c={C.teal} hat="helm" />
    <g style={SNOW}>
      <Line d="M50 42.2h20M2 47.6h34M84 47.6h34" c={C.paper} w={0.9} />
    </g>
  </>
);

/** Yours. The Crown's artist has been told to lay it on. */
const Freehold = () => (
  <>
    <Sky x={60} y={40} c="#f7d583" />
    <circle cx="60" cy="38" r="27" fill={C.yellow} />
    <circle cx="60" cy="38" r="24.6" fill={C.yellowLight} />
    <circle cx="60" cy="38" r="22.6" fill="none" stroke={C.yellowDark} stroke-width="1.1" stroke-dasharray="0.6 2.2" />
    <Cloud x={16} y={15} k={0.55} c={C.cream} ink={C.wood} />
    <Cloud x={105} y={12} k={0.5} c={C.cream} ink={C.wood} />
    <Ground d="M0 47q22-9 60-8t60 6v27H0z" c="var(--forest-1)" print="hatch" />
    <Ground d="M0 53q60-8 120-1v20H0z" c="var(--meadow)" print="dots" />
    <Piece id="poplar" x={20} y={54} size={0.85} />
    <Piece id="poplar" x={100} y={54} size={0.85} />
    <Piece id="oak" x={9} y={56} size={0.85} />
    <Piece id="apple" x={111} y={56} size={0.85} />
    <g transform={at(60, 58, 0.94)}>
      <Works what="hall" level={3} />
    </g>
    <Bunting x={4} y={36} w={30} />
    <Bunting x={86} y={36} w={30} />
    <path d="M44 72q3-9 10-14h12q7 5 10 14z" fill="var(--track)" />
    <Line d="M44 72q3-9 10-14M76 72q-3-9-10-14" c="var(--track-edge)" w={0.8} />
    {/* It's bigger than that in real life. */}
    <g transform="translate(60 10.6) scale(0.72)">
      <path d="M-10 6-12.4-5.6-6-1 0-9.4 6-1l6.4-4.6L10 6z" fill={C.yellow} />
      <path d="M0-9.4 6-1l6.4-4.6L10 6H2.4Q5-2 0-9.4z" fill={C.yellowDark} />
      <path d="M-10.4 3.4h20.8L10 7.4h-20z" fill={C.red} />
      <path d="M2.6 3.4h7.8L10 7.4H2.4z" fill={C.redDark} />
      <Line d="M-12.4-6.2h.01M0-10h.01M12.4-6.2h.01" c={C.red} w={3} />
      <Line d="M-6 5.4h.01M0 5.4h.01M6 5.4h.01" c={C.yellowLight} w={1.7} />
    </g>
    {([[16, 67, C.red, 'none'], [23, 69, C.teal, 'straw'], [30, 66.6, C.lilac, 'hood'], [36.6, 69.4, C.leafDark, 'none'], [84, 69.4, C.yellowDark, 'cap'], [90, 66.6, C.teal, 'hood'], [97, 69, C.red, 'straw'], [104, 67, C.leafDark, 'none']] as const).map(([x, y, c, hat]) => (
      <Body key={x} x={x} y={y} c={c} hat={hat} />
    ))}
  </>
);

const PICTURES = [Tenant, Village, MarketTown, Borough, Freehold];

export const CharterPicture = still<{ rank: number }>(({ rank }) => {
  const Picture = PICTURES[rank] ?? Tenant;
  return (
    <Vignette name={`charter ${rank}`}>
      <Picture />
    </Vignette>
  );
});
