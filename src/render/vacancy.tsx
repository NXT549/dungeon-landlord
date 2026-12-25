/** The inside of the Hall, before anybody's been given a seat in it. */
import { Line } from './art/Line';
import { C } from './art/palette';
import { Pawn } from './board/parts';
import { Piece } from './board/pieces';
import { at } from './scenes';
import { still } from './still';
import { Vignette } from './vignette';

const PLASTER = '#ead6b2';
const FLOOR = '#b97a4c';

/** So many sheets of paper, none of them quite on top of the last. */
const Pile = ({ x, y, w, n }: { x: number; y: number; w: number; n: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const [dx, dw] = [((i * 7) % 5) * 0.42 - 0.8, ((i * 3) % 4) * 0.4];
      return (
        <g key={i} transform={`translate(${(x + dx).toFixed(2)} ${(y - (i + 1) * 1.7).toFixed(2)})`}>
          <path d={`M0 0h${(w + dw).toFixed(2)}v1.7H0z`} fill={i % 3 ? C.paper : C.cream} />
          <path d={`M${(w * 0.74).toFixed(2)} 0h${(w * 0.26 + dw).toFixed(2)}v1.7h${(-w * 0.26 - dw).toFixed(2)}zM0 1.3h${(w + dw).toFixed(2)}v.4H0z`} fill={C.creamDark} />
          {i % 4 === 1 && <path d="M1.4.2h2v2.6l-1-.8-1 .8z" fill={i % 8 === 1 ? C.red : C.teal} />}
        </g>
      );
    })}
  </>
);

/** Whoever they left the running of the place to. */
const Desk = () => (
  <>
    <path d="M5 64h33l8-5V48H12z" fill={C.ink} fill-opacity="0.16" />
    <g transform={at(24.6, 50.6, 1.08)}>
      <Pawn c={C.lilac} />
      {/* He's had the same spectacles since the last lease but two. */}
      <path d="M-2.8-10.2q-.5-2.6 2.6-2.9 3.2.1 2.9 2.8-1.4-1.2-2.8-1.2t-2.7 1.3z" fill={C.stoneLight} />
      <circle cx="-1.2" cy="-9.3" r="1" fill={C.paper} stroke={C.ink} stroke-width="0.4" />
      <circle cx="1.3" cy="-9.3" r="1" fill={C.paper} stroke={C.ink} stroke-width="0.4" />
      <Line d="M-1-9h.01M1.1-9h.01M-.3-9.4h.6" w={0.45} />
    </g>
    <path d="M4 47h36v3H4z" fill={C.woodLight} />
    <path d="M33 47h7v3h-7z" fill={C.wood} />
    <path d="M6 50h32v14H6z" fill={C.wood} />
    <path d="M6 50h32v14H6z" fill="url(#t-planks)" />
    <path d="M31.4 50H38v14h-6.6zM6 50h32v1.1H6z" fill={C.woodDark} />
    <path d="M9.4 53h9v5h-9zM20.6 53h9v5h-9z" fill={C.woodDark} />
    <path d="M10 53.5h7.8v4H10zM21.2 53.5H29v4h-7.8z" fill={C.woodLight} />
    <Line d="M13.2 55.5h1.4M24.4 55.5h1.4" c={C.yellow} w={1.1} />
    <path d="M22.4 57.5 26.6 61l1.8-3.5zM21.6 57.5h2.8v2.6z" fill={C.paper} />
    <Pile x={7} y={47} w={9.4} n={14} />
    <Pile x={31} y={47} w={7} n={4} />
    <path d="M19.4 45Q17 39.6 19 35.4q2.6 3.4 1.2 9.6z" fill={C.paper} />
    <path d="M19 35.4q2.6 3.4 1.2 9.6h-.4q.8-5-.8-9.6z" fill={C.creamDeep} />
    <path d="M18.2 47v-2.4h3.2V47z" fill={C.ironDark} />
    <path d="M18.2 44.6h3.2v.6h-3.2z" fill={C.ironLight} />
    {/* Nobody else has anywhere to put a candle either. */}
    <path d="M32.6 40.2h4.4l-.8-1H33.4z" fill={C.iron} />
    <path d="M33.9 39.2v-4.6h1.8v4.6z" fill={C.paper} />
    <circle cx="34.8" cy="32.6" r="5" fill={C.yellowLight} fill-opacity="0.3" />
    <path d="M34.8 30.4q2 2.2 0 4.2-2-2 0-4.2z" fill={C.orange} />
    <path d="M34.8 32q1 1.2 0 2.4-1-1.2 0-2.4z" fill={C.yellowLight} />
  </>
);

/** The seat, and what's in it. */
const Chair = () => (
  <>
    {/* The step up to it, for the look of the thing. */}
    <path d="M43 65.4h35l10-6H54z" fill={C.ink} fill-opacity="0.16" />
    <path d="M41 61.4h38v4H41z" fill={C.stoneLight} />
    <path d="M71 61.4h8v4h-8z" fill={C.stone} />
    <path d="M44 59h32l3 2.4H41z" fill={C.paper} />
    <Line d="M51 61.6v3.6M60 61.6v3.6M69.4 61.6v3.6" c={C.stoneDark} w={0.4} />
    <path d="M48 60h23l11-7V30l-9 2z" fill={C.ink} fill-opacity="0.2" />
    {/* The back. */}
    <path d="M49.6 60V23.4Q60 16 70.4 23.4V60h-3.6V50H53.2v10z" fill={C.brown} />
    <path d="M65.8 20.8q2.4.9 4.6 2.6V60h-3.6V50h-1z" fill={C.brownDark} />
    <path d="M52.4 45V25.2q7.6-5.2 15.2 0V45z" fill={C.red} />
    <path d="M52.4 45V25.2q7.6-5.2 15.2 0V45z" fill="url(#t-check)" />
    <path d="M64 22.8q1.9.9 3.6 2.4V45H64z" fill={C.redDark} fill-opacity="0.7" />
    <Line d="M53.2 45V25.7q6.8-4.6 13.6 0V45" c={C.yellow} w={0.7} dash="0.01 1.5" />
    <path d="m57 18.9.2-4 1.8 1.7 1-3 1 3 1.8-1.7.2 4z" fill={C.yellow} />
    <path d="m60 13.6 1 3 1.8-1.7.2 4h-3z" fill={C.yellowDark} />
    <circle cx="49.9" cy="22" r="1.8" fill={C.yellow} />
    <circle cx="70.1" cy="22" r="1.8" fill={C.yellowDark} />
    {/* To whom it may concern. */}
    <Line d="M52.4 27.4 60 23.4l7.6 4" c={C.creamDeep} w={0.5} />
    <path d="M52 27.4h16.4V34H52z" fill={C.ink} fill-opacity="0.25" />
    <path d="M51.6 27h16.4v6.4H51.6z" fill={C.paper} />
    <path d="M51.6 32.6h16.4v.8H51.6z" fill={C.creamDark} />
    <text x="59.8" y="31.4" font-size="3.5" font-weight="700" letter-spacing="0.3" text-anchor="middle" fill={C.ink}>
      VACANT
    </text>
    {/* The seat, and its arms. */}
    <path d="M48.6 47.4h22.8v3.2H48.6z" fill={C.brown} />
    <path d="M66.4 47.4h5v3.2h-5z" fill={C.brownDark} />
    <path d="M50 43.6h20q1.2 2 0 4H50q-1.2-2 0-4z" fill={C.red} />
    <path d="M65.6 43.6H70q1.2 2 0 4h-4.4z" fill={C.redDark} />
    <Line d="M50.4 44.5h15" c={C.pink} w={0.5} o={0.8} />
    {/* Not everybody can read. */}
    <path d="M52.8 44.4q-1.8-6 5-7.2 8.6-1.2 9.6 4 .4 3.2-2.4 3.6z" fill={C.orange} />
    <path d="M61.8 37.1q5 .3 5.6 4.1.4 3.2-2.4 3.6h-3.6q2.6-3.6.4-7.7z" fill={C.orangeDark} />
    <Line d="M58.6 37.4q.9 1.4.5 2.8M61.4 37.2q1 1.5.6 3M64.2 38.2q.8 1.3.3 2.6" c={C.orangeDark} w={0.8} />
    <path d="M51.2 37.2 51 34.2l2.2 1.4h2.2l2.2-1.4-.2 3q1.4 5-3.1 5.2-4.6-.2-3.1-5.2z" fill={C.orange} />
    <path d="M55.4 35.6 57.6 34.2l-.2 3q1.4 5-3.1 5.2 2.2-2.6 1.1-6.8z" fill={C.orangeDark} fill-opacity="0.75" />
    <path d="M52.6 39.8q1.7-1 3.4 0 .4 2.4-1.7 2.5t-1.7-2.5z" fill={C.paper} />
    <path d="M53.8 39.8h1l-.5.7z" fill={C.pinkDark} />
    <Line d="M51.8 38.4q.7.7 1.4 0M55.4 38.4q.7.7 1.4 0" w={0.45} />
    <Line d="M51.4 40.6 49.4 40.2M51.4 41.2l-1.9.4M57.2 40.6l2-.4M57.2 41.2l1.9.4" c={C.paper} w={0.3} />
    <path d="M66.6 42.4q3.4 2.6.2 4.2-4.4 1.6-9.4.2-1.4-1.6.4-1.8 4.6 1 7.4-.2 1.4-.8 1.4-2.4z" fill={C.orange} />
    <path d="M59.6 47.2q-1.2.1-2.2-.4-1.4-1.6.4-1.8l1.8.3z" fill={C.paper} />
    <path d="M46.8 39.4h4.8v2.2h-1.2v6h-2.4v-6h-1.2z" fill={C.wood} />
    <path d="M68.4 39.4h4.8v2.2H72v6h-2.4v-6h-1.2z" fill={C.brown} />
    <Line d="M46.8 39.4h4.8M68.4 39.4h4.8" c={C.woodLight} w={0.8} />
  </>
);

const Fire = () => (
  <>
    <path d="M90 24V0h24v24z" fill={C.stoneLight} />
    <path d="M90 24V0h24v24z" fill="url(#t-stones)" />
    <path d="M108 24V0h6v24z" fill={C.stone} />
    {/* The King, who has slipped. */}
    <g transform="translate(102 13) rotate(-5)">
      <path d="M-5.4-6.8H7v14H-5.4z" fill={C.ink} fill-opacity="0.25" />
      <path d="M-6.4-7.4H6V6.6H-6.4z" fill={C.yellowDark} />
      <path d="M-5.2-6.2H4.8V5.4H-5.2z" fill={C.tealDark} />
      <path d="M-4 5.4q.4-4.4 3.8-4.6t3.8 4.6z" fill={C.red} />
      <circle cx="-.2" cy="-1.4" r="2.4" fill="#f0c39a" />
      <path d="M-2.6-1q2.4 1.4 4.8 0 .2 4-2.4 4T-2.6-1z" fill={C.brown} />
      <path d="m-2.7-3.4-.4-2.6 1.6 1 1.3-1.6 1.3 1.6 1.6-1-.4 2.6z" fill={C.yellow} />
      <Line d="M-1.2-1.8h.01M.8-1.8h.01" w={0.7} />
    </g>
    <path d="M87 52V27h30v25z" fill={C.stoneLight} />
    <path d="M87 52V27h30v25z" fill="url(#t-stones)" />
    <path d="M112.6 27h4.4v25h-4.4z" fill={C.stone} />
    <path d="M92 52V37q10-8 20 0v15z" fill={C.ink} />
    <circle cx="102" cy="47" r="8.4" fill={C.orange} fill-opacity="0.3" />
    <path d="M96.4 51q-2.4-5.4 1.4-9 .2 2.8 1.8 3-.6-5.4 3.2-9 .2 4.4 2.8 6.4.6-1.4.6-2.6 3.4 5.4 1 11.2z" fill={C.orange} />
    <path d="M99 51q-1.2-3.4 1-5.8.6 1.8 1.4 1.8 0-3.4 1.8-5.6.4 3 1.8 4.4 1.2 2.4.2 5.2z" fill={C.yellow} />
    <path d="M100.8 51q-.4-2 1-3.6 1.6 1.4 1.2 3.6z" fill={C.paper} />
    <path d="M95.4 50.2h13.4v1.8H95.4z" fill={C.brownDark} />
    <circle cx="95.8" cy="51" r="1.3" fill={C.woodLight} />
    <circle cx="108.4" cy="51" r="1.3" fill={C.wood} />
    <path d="M85 24h34v3H85z" fill={C.woodLight} />
    <path d="M112 24h7v3h-7zM87 27h30v1.2H87z" fill={C.woodDark} />
    {/* A mug from the last landlord, and what's left of a candle. */}
    <path d="M88.4 24v-3.4h3V24z" fill={C.teal} />
    <Line d="M91.4 21.2h1.2v1.8h-1.2" c={C.teal} w={0.6} />
    <path d="M113.4 24v-2h2.6v2z" fill={C.paper} />
    <path d="M85 52h34v2.4H85z" fill={C.stone} />
    <path d="M85 52h34v.9H85z" fill={C.paper} />
  </>
);

const Room = () => (
  <>
    <path d="M0 0h120v52H0z" fill={PLASTER} />
    <path d="M0 0h120v52H0z" fill="url(#t-dots)" fill-opacity="0.35" />
    {/* A window, with whatever the weather's doing. */}
    <path d="M12 34V16.4q0-7.4 9.6-8.4 9.6 1 9.6 8.4V34z" fill={C.brownDark} />
    <path d="M13.8 32.4V17q0-6 7.8-7 7.8 1 7.8 7v15.4z" fill="var(--sky)" />
    <path d="M13.8 26.4q4-3.4 8-1.6t7.6-1.8v9.4H13.8z" fill="var(--hills)" />
    <Piece id="poplar" x={26.4} y={32} size={0.52} />
    <Line d="M21.6 9.6v23M13.8 17.4h15.6M13.8 25h15.6" c={C.brownDark} w={0.9} />
    <Line d="M13.8 21.2l7.8-7.8 7.8 7.8M13.8 21.2l7.8 7.8 7.8-7.8" c={C.brownDark} w={0.3} o={0.6} />
    <path d="M10.4 33.4h22.4v2H10.4z" fill={C.woodLight} />
    {/* Oak, some of it straight. */}
    <path d="M0 0h120v5H0zM38.6 5h4v32h-4zM80 5h4v32h-4zM0 5h3.4v32H0z" fill={C.brown} />
    <path d="M0 3.6h120V5H0zM41.2 5h1.4v32h-1.4zM82.6 5H84v32h-1.4zM2.2 5h1.2v32H2.2z" fill={C.brownDark} />
    <path d="m42.6 13 7-8h2.8l-9.8 11.2zM80 13l-7-8h-2.8L80 16.2z" fill={C.brown} />
    <path d="M0 37h120v15H0z" fill={C.wood} />
    <path d="M0 37h120v15H0z" fill="url(#t-planks)" />
    <path d="M0 35.6h120v2H0z" fill={C.woodLight} />
    <path d="M0 37.6h120v.9H0z" fill={C.woodDark} />
    <path d="M0 50.4h120V52H0z" fill={C.brownDark} />
    <path d="M0 52h120v20H0z" fill={FLOOR} />
    <path d="M0 52h120v20H0z" fill="url(#t-boards)" />
    <path d="M0 52h120v1.2H0z" fill={C.ink} fill-opacity="0.18" />
    {/* The best bit of light there is, on the best bit of furniture. */}
    <path d="M13.8 17q0-6 7.8-7 7.8 1 7.8 7L88 72H52z" fill={C.paper} fill-opacity="0.2" />
    {/* A rug, from somewhere with better rugs. */}
    <path d="M36 72q1-4.4 5-7.6h38q4 3.2 5 7.6z" fill={C.tealDark} />
    <path d="M39 72q.8-3.4 3.6-6h34.8q2.8 2.6 3.6 6z" fill={C.teal} />
    <Line d="M41 71q.9-2.6 2.8-4.2h32.4q1.9 1.6 2.8 4.2" c={C.yellow} w={0.8} dash="1.6 1.2" />
  </>
);

/** A mouse, reading the notice. */
const Mouse = () => (
  <g transform="translate(88.6 65)">
    <path d="M-3 .2h7l2.4-1.3H-1z" fill={C.ink} fill-opacity="0.2" />
    <Line d="M3-1q2.6 1.2 3.6-.6t2.4-.4" c={C.pinkDark} w={0.5} />
    <path d="M-4.4-.9Q-2.6-3.6.8-3.4 3.6-3 3.4 0h-6.6q-1 0-1.2-.9z" fill={C.stone} />
    <path d="M.8-3.4Q3.6-3 3.4 0H1q1.2-1.6-.2-3.4z" fill={C.stoneDark} />
    <circle cx="-1.6" cy="-3.3" r="1.2" fill={C.stoneDark} />
    <circle cx="-1.6" cy="-3.2" r="0.7" fill={C.pink} />
    <Line d="M-2.9-1.7h.01" w={0.7} />
    <Line d="M-4.4-.9h.01" c={C.pinkDark} w={0.7} />
  </g>
);

export const Vacancy = still(() => (
  <Vignette name="vacancy">
    <Room />
    <Fire />
    <Chair />
    <Desk />
    <Mouse />
  </Vignette>
));
