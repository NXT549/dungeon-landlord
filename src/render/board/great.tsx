/**
 * The three great works. An island only ever gets one, so each is drawn three times over: begun, up as far as the money
 * went, and finished. Each stands on its own doorstep, at 0,0, like everything else.
 */
import type { ComponentChildren } from 'preact';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { flecks, scallop } from '../art/strokes';
import type { WorksProps } from './homes';
import { Arch, At, Barrel, Blocks, Chimney, Crate, Door, Flag, Gable, Ladder, Lantern, Logs, Pane, Roof, SNOW, SNOW_SHADE, Sack, Spire, Wall } from './parts';
import { Shade } from './pieces';

/** The good stone, from the far end of the quarry. */
const FAIR = '#f1e8d6';
const FAIR_DARK = '#b7a994';
const FAIR_DEEP = '#93856f';
/** Copper, after a few years of weather. */
const COPPER = '#4b958c';

// ---------------------------------------------------------------------------------------------
// What's lying about while it goes up
// ---------------------------------------------------------------------------------------------

/** Trodden ground, chalk lines, and chips of whatever's been cut. */
const Yard = () => (
  <>
    <path d="M-31 10.4-24-9H25l7 19.4z" fill="#c9a874" />
    <path d="M-31 10.4-24-9H25l7 19.4z" fill="url(#t-dots)" />
    <Line d={flecks(0, 3, 27, 7, 46, 'l.9-.3')} c={C.stoneLight} w={0.75} />
    <Line d={flecks(1, 3.4, 26, 6.4, 30, 'h.01', () => true, 1.1)} c="#a5834e" w={0.9} />
  </>
);

/** The whole hoist goes round because somebody's inside the wheel, walking. It's uphill all day. */
const Crane = ({ x, y, s = 1, flip = false, drop = 12, children }: { x: number; y: number; s?: number; flip?: boolean; drop?: number; children?: ComponentChildren }) => (
  <At x={x} y={y} s={s} flip={flip}>
    <path d="M-8 .4h16v-1.8H-8z" fill={C.woodDark} />
    <Line d="M-6.4-1.2-.8-20M6.4-1.2.8-20" c={C.woodDark} w={1.9} />
    <Line d="M-6.8-1.4-1.2-20" c={C.woodLight} w={0.8} />
    <circle cy="-8.8" r="6.6" fill="none" stroke={C.brownDark} stroke-width="2.2" />
    <circle cy="-8.8" r="6.6" fill="none" stroke={C.woodLight} stroke-width="1" />
    <Line d={flecks(0, -8.8, 6.6, 6.6, 1, 'h.01') + Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const at = (r: number): string => `${(Math.cos(a) * r).toFixed(2)} ${(-8.8 + Math.sin(a) * r).toFixed(2)}`;
      return `M${at(5.9)}L${at(7.3)}`;
    }).join('')} c={C.brown} w={0.6} />
    <Line d="M-6.2-8.8H6.2M0-15v12.4M-4.4-13.2l8.8 8.8M4.4-13.2l-8.8 8.8" c={C.wood} w={0.7} />
    {/* Him. */}
    <path d="M-1.6-3.4v-3.4q0-1.4 1.6-1.4t1.6 1.4v3.4z" fill={C.red} />
    <path d="M.4-3.4v-4.7q1.2.1 1.2 1.3v3.4z" fill={C.redDark} />
    <circle cx="0" cy="-9.3" r="1.35" fill="#efc098" />
    <path d="M-1.6-9.8Q0-12 1.6-9.8z" fill={C.brownDark} />
    <circle cy="-8.8" r="0.9" fill={C.ironDark} />
    {/* The jib, and what's on the end of it. */}
    <Line d="M-8.6-15.6 16-27.8" c={C.brownDark} w={2.3} />
    <Line d="M-8.6-16 16-28.2" c={C.woodLight} w={1} />
    <Line d="M0-20v-4.4M-.4-19l8.6-5" c={C.wood} w={1.1} />
    <Line d={`M-6.6-9.6-7-16.8M16-27.4v${drop}`} c={C.creamDark} w={0.55} />
    <circle cx="16" cy="-27.8" r="1.5" fill={C.ironDark} />
    <circle cx="16" cy="-27.8" r="0.6" fill={C.ironLight} />
    <At x={16} y={-27.4 + drop}>
      {children ?? (
        <>
          <Line d="M0 0-2.6 2.4M0 0l2.6 2.4" c={C.creamDark} w={0.5} />
          <path d="M-3.4 2.2h6.8v4h-6.8z" fill={FAIR} />
          <path d="M1.4 2.2h2v4h-2z" fill={FAIR_DARK} />
          <Line d="M-2.4 4.2h2" w={0.4} o={0.4} />
        </>
      )}
    </At>
    <g style={SNOW}>
      <Line d="M-8.4-16.8 15.8-28.9" c={C.paper} w={1.2} />
    </g>
  </At>
);

/** Where the masons eat, and where the drawings are kept out of the rain, in that order. */
const Lodge = ({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) => (
  <At x={x} y={y} flip={flip}>
    <path d="M-7 .3v-7H7v7z" fill={C.brownDark} />
    <path d="M-6.2.3v-6.4h12.4V.3z" fill={C.ink} fill-opacity="0.55" />
    <Line d="M-7 .3v-8M7 .3v-6.6M0 .3v-7" c={C.woodLight} w={1.1} />
    <path d="M-8.4-6.6-7-10.8 8-8.6 9-5.4z" fill="#a9793c" />
    <path d="M-8.4-6.6-7-10.8 8-8.6 9-5.4z" fill="url(#t-thatch)" />
    <path d="M-4.8.3v-3h7.4v3z" fill={C.wood} />
    <path d="M-5.6-2.6h9v-1h-9z" fill={C.woodLight} />
    <path d="M-4-3.7h3v-1.6h-3z" fill={FAIR} />
    <path d="M0-3.8l2.6-.4.2.9L.2-3z" fill={C.paper} />
    <g style={SNOW}>
      <path d="M-8-7.2-6.9-11.6 8-9.2l.6 2.4q-2 1-3.4-.2-1.6 1-3.2-.4-1.8.8-3.4-.4-1.6.8-3.2-.4-1.4.8-3.4 1z" fill={C.paper} />
    </g>
  </At>
);

/** A pole with planks tied to it, all the way up. */
const Poles = ({ x, w, h, y = 2, lifts = 3 }: { x: number; w: number; h: number; y?: number; lifts?: number }) => (
  <>
    <Line d={`M${x} ${y}v${-h}M${x + w} ${y}v${-h}M${x + w / 2} ${y - 1}v${-h}`} c={C.woodDark} w={1} />
    {Array.from({ length: lifts }, (_, i) => {
      const at = y - (h * (i + 1)) / (lifts + 0.35);
      return (
        <g key={i}>
          <Line d={`M${x - 1.4} ${at}h${w + 2.8}`} c={C.brownDark} w={1.7} />
          <Line d={`M${x - 1.4} ${at - 0.4}h${w + 2.8}`} c={C.woodLight} w={0.9} />
        </g>
      );
    })}
    <Line d={`M${x} ${y - h * 0.3}L${x + w} ${y - h * 0.6}M${x + w} ${y - h * 0.3}L${x} ${y - h * 0.6}`} c={C.wood} w={0.65} />
  </>
);

// ---------------------------------------------------------------------------------------------
// The minster
// ---------------------------------------------------------------------------------------------

/** A stone point with a gold ball on it, for a corner that looked unfinished. */
const Pinnacle = ({ x, y, h = 7, w = 1.5 }: { x: number; y: number; h?: number; w?: number }) => (
  <>
    <path d={`M${x - w} ${y}v-1.6L${x} ${y - h}l${w} ${h - 1.6}V${y}z`} fill={FAIR} />
    <path d={`M${x} ${y}v${-h}l${w} ${h - 1.6}V${y}z`} fill={FAIR_DARK} />
    <circle cx={x} cy={y - h - 0.5} r="0.75" fill={C.yellow} />
    <g style={SNOW}>
      <Line d={`M${x - w * 0.5} ${y - h * 0.62}L${x} ${y - h + 0.6}l${w * 0.4} ${h * 0.24}`} c={C.paper} w={1} />
    </g>
  </>
);

/** Two storeys of glass and one of bells. `h` is how much of it there is. */
const Belltower = ({ x, h, side, flip = false }: { x: number; h: number; side: number; flip?: boolean }) => (
  <>
    <Wall x={x} w={12} h={h} side={side} c={FAIR} d={FAIR_DEEP} print="stones" />
    {/* Buttresses, in three steps, because the Bishop had seen some with three. */}
    <path d={`M${x - 2} .3v-10.6l2-1.8V.3zM${x - 1.2}-10.8v-9l1.2-1.4v10.4z`} fill={FAIR} />
    <path d={`M${x + 10.2} .3v-11.6l1.8-1.6 1.8 1.6V.3z`} fill={FAIR_DARK} />
    <path d={`M${x + 10.8}-11.6v-9.6l1.2-1.2 1.2 1.2v9.6z`} fill={FAIR_DARK} />
    <path d={`M${x - 0.6}-12.6h${12.6 + side}v-1.3H${x - 0.6}zM${x - 0.6}-${Math.min(h, 25.4) - 0.4}h${12.6 + side}v-1.3H${x - 0.6}z`} fill={C.paper} />
    <path d={`M${x + 12}-12.6h${side}v-1.3h${-side}zM${x + 12}-${Math.min(h, 25.4) - 0.4}h${side}v-1.3h${-side}z`} fill={FAIR_DARK} />
    {/* A door, under a gable, under a saint. */}
    <path d={`M${x + 1.6} .3v-7.4L${x + 5.6}-13l4 5.9V.3z`} fill={FAIR_DARK} />
    <path d={`M${x + 2.2} .3v-7.2l3.4-5 3.4 5V.3z`} fill={FAIR} />
    <Arch x={x + 3.4} y={0.3} w={4.4} h={7} c={C.redDark} frame={C.stoneDeep} point />
    <Line d={`M${x + 4.6}-3.4h.01M${x + 6.6}-3.4h.01`} c={C.yellow} w={0.9} />
    <Arch x={x + 2.2} y={-15} w={2.6} h={7.6} c={flip ? C.lilac : C.teal} point />
    <Arch x={x + 6.8} y={-15} w={2.6} h={7.6} c={flip ? C.red : C.yellow} point />
    <Line d={`M${x + 3.5}-20.4h.01M${x + 8.1}-20.4h.01`} c={C.yellowLight} w={1.2} />
    <Line d={`M${x + 3.5}-17.4h.01M${x + 8.1}-17.4h.01`} c={C.red} w={1.1} />
    {h > 38 && (
      <>
        <Arch x={x + 1.7} y={-27.4} w={3.4} h={9} c={C.ink} point />
        <Arch x={x + 6.7} y={-27.4} w={3.4} h={9} c={C.ink} point />
        <Line d={[1.9, 6.9].map((dx) => [-28.6, -30.4, -32.2, -34].map((ly) => `M${x + dx} ${ly}l3-.8`).join('')).join('')} c={C.wood} w={0.7} />
        <path d={`M${x - 1}-${h}h${13 + side}v-1.8H${x - 1}z`} fill={C.paper} />
        <path d={`M${x + 12}-${h}h${side}v-1.8h${-side}z`} fill={FAIR_DARK} />
      </>
    )}
  </>
);

/** Glass from eleven guilds, none of whom would share a petal. */
const Rose = ({ y, r = 5.4 }: { y: number; r?: number }) => {
  const petals = Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, [C.red, C.teal, C.yellow, C.lilac, C.greenLight][i % 5]!] as const;
  });
  return (
    <>
      <circle cy={y} r={r + 1} fill={C.paper} />
      <path d={`M0 ${y - r - 1}a${r + 1} ${r + 1} 0 0 1 0 ${(r + 1) * 2}z`} fill={FAIR_DARK} />
      <circle cy={y} r={r} fill={C.ink} />
      {petals.map(([px, py, c], i) => <circle key={i} cx={px} cy={py} r={r * 0.21} fill={c} />)}
      <Line d={petals.map(([px, py]) => `M0 ${y}L${(px * 1.55).toFixed(2)} ${(y + (py - y) * 1.55).toFixed(2)}`).join('')} c={FAIR_DARK} w={0.35} />
      <circle cy={y} r={r * 0.3} fill={C.yellow} />
      <circle cy={y} r={r * 0.15} fill={C.red} />
    </>
  );
};

const MinsterBegun = () => (
  <>
    <Yard />
    <Shade w={20} h={13} />
    {/* The plan, in stone, to about the height of the argument over it. */}
    <Wall x={-20} y={-7} w={36} h={5} side={4} c={FAIR} d={FAIR_DEEP} print="stones" />
    <path d="M-17-7.4H17l3 7.4H-20z" fill="#a98757" />
    <path d="M-17-7.4H17l3 7.4H-20z" fill="url(#t-check)" />
    {[-11, -3.6, 3.8, 11.2].map((x, i) => (
      <g key={x}>
        <path d={`M${x - 1.7}-3.2v-1.4h3.4v1.4zM${x - 1.2}-4.6v-${[8, 5, 6.6, 3][i]}h2.4v${[8, 5, 6.6, 3][i]}z`} fill={FAIR} />
        <path d={`M${x + 0.4}-4.6v-${[8, 5, 6.6, 3][i]}h.8v${[8, 5, 6.6, 3][i]}zM${x + 0.6}-3.2v-1.4h1.1v1.4z`} fill={FAIR_DARK} />
      </g>
    ))}
    <Wall x={-22} w={12} h={12.6} side={3} c={FAIR} d={FAIR_DEEP} print="stones" />
    <path d="M-22-12.3h3.4v-3.2h4v3.2h2.4v-1.8h2.2v1.8h3v.4h-15z" fill={FAIR} />
    <path d="M-10-12.4h3v-1.6h-3z" fill={FAIR_DARK} />
    <Arch x={-18.4} y={0.3} w={4.8} h={8} c={C.brownDark} frame={C.stoneDeep} point />
    <Line d="M-18.4-3h4.8M-18.4-5.6h4.8" c={C.woodLight} w={0.7} />
    <Wall x={8} w={12} h={7.4} side={4} c={FAIR} d={FAIR_DEEP} print="stones" />
    <path d="M8-7h3.6v-2.6h3.8V-7H18v-1.6h2V-7z" fill={FAIR} />
    <Wall x={-10} w={18} h={3.6} c={FAIR} print="stones" />
    <path d="M-10.6-3.2h19v-1h-19z" fill={C.paper} />
    <Poles x={-24} w={14} h={24} lifts={3} />
    <Crane x={13} y={-6} s={0.82} flip drop={9} />
    <Ladder x={-20} y={4} h={16} lean={2.6} />
    <Lodge x={21} y={8.4} flip />
    <Blocks x={-6} y={8.8} cols={4} rows={3} w={4.2} />
    <Blocks x={-27} y={9.4} cols={3} rows={2} />
    {/* A saint, waiting for somewhere to stand. */}
    <At x={8.6} y={9.4}>
      <path d="M-2 .3v-1.6h4v1.6z" fill={C.stoneDark} />
      <path d="M-1.4-1.3q-.5-4.2.4-6.4h2q.9 2.2.4 6.4z" fill={FAIR} />
      <path d="M.4-1.3v-6.4h.6q.9 2.2.4 6.4z" fill={FAIR_DARK} />
      <circle cy="-8.8" r="1.3" fill={FAIR} />
      <circle cy="-8.8" r="2" fill="none" stroke={C.yellow} stroke-width="0.5" />
    </At>
    <Barrel x={-13.4} y={9.2} s={0.72} />
  </>
);

/** Slightly taller than anybody else's. It was measured, twice, by the Bishop. */
export const Minster = ({ level }: WorksProps) => {
  if (level <= 1) return <MinsterBegun />;
  const done = level >= 3;
  const h = done ? 41 : 27;
  return (
    <>
      {!done && <Yard />}
      <Shade w={24} h={done ? 58 : 36} />
      {/* The crossing, behind everything, holding up the point of the exercise. */}
      {done ? (
        <>
          <Wall x={-5.6} w={9} h={46} side={3} c={FAIR} d={FAIR_DEEP} print="stones" />
          <Arch x={-3.8} y={-36} w={2.2} h={7.6} c={C.ink} point />
          <Arch x={-0.2} y={-36} w={2.2} h={7.6} c={C.ink} point />
          <path d="M-6.4-45.6H7.2v-1.6H-6.4z" fill={C.paper} />
          <path d="M3.6-45.6h3.6v-1.6H3.6z" fill={FAIR_DARK} />
          <Pinnacle x={-5.4} y={-47} h={6.4} />
          <Pinnacle x={6} y={-47} h={6.4} />
          <Spire x={0.3} w={5.2} e={-47.2} t={-71} c={COPPER} print="hatch" />
          <Line d="M-3.9-50.4l-1.4-.6M-3-54.6l-1.4-.6M-2.1-58.8l-1.3-.6M-1.2-63l-1.2-.5M4.5-50.4l1.4-.6M3.6-54.6l1.4-.6M2.7-58.8l1.3-.6M1.8-63l1.2-.5" c={COPPER} w={0.9} />
          <Line d="M.3-71v-5.2M-1.5-74.2h3.6" c={C.yellow} w={1.05} />
        </>
      ) : (
        <>
          <Wall x={-5.6} w={9} h={35} side={3} c={FAIR} d={FAIR_DEEP} print="stones" />
          <path d="M-5.6-34.6h2.4v-2.2H-.6v2.2h2v-1.4h2v1.4h3v.4h-12z" fill={FAIR} />
          <Poles x={-7.4} w={15} h={16} y={-28} lifts={2} />
        </>
      )}
      {/* The nave, going back a good deal further than the budget. */}
      <Wall x={23} w={4} h={17} side={6} c={FAIR_DARK} d={FAIR_DEEP} print="stones" />
      <path d="M20-16.4 23-24h6.6l4.4 7.6z" fill={COPPER} />
      <path d="M20-16.4 23-24h6.6l4.4 7.6z" fill="url(#t-boards)" />
      <path d="M27-16.4 25.6-24h4l4.4 7.6z" fill={C.ink} fill-opacity="0.28" />
      <Arch x={28.4} y={-3.4} w={2.6} h={9.4} c={C.tealDark} point />
      <path d="M32.6.3v-11l1.6-1.4 1.4 1.4V.3zM25.4.3v-11l1-1.2 1 1.2V.3z" fill={FAIR_DEEP} />
      <Line d="M34.4-12Q32-17.4 29-18.4" c={FAIR_DARK} w={1.2} />
      <Pinnacle x={34.2} y={-11.6} h={5} w={1.2} />
      <Belltower x={-21} h={h} side={2.6} />
      <Belltower x={9} h={h} side={4.4} flip />
      {/* The west front. */}
      <Wall x={-9.4} w={18.8} h={24} c={FAIR} print="stones" />
      <path d="M-10.4-23.6 0-36.4l10.4 12.8z" fill={FAIR} />
      <path d="M0-36.4l10.4 12.8H5z" fill={FAIR_DARK} fill-opacity="0.7" />
      <Gable l={-11} m={0} r={11} e={-22.6} t={-37.4} w={2} c={COPPER} />
      <Line d="M0-37.4v-3.6M-1.5-39.8h3" c={C.yellow} w={0.95} />
      <path d="M-1-28.8a1 1.3 0 0 1 2 0v2.4h-2z" fill={C.ink} />
      <path d="M-9.4-12.6H9.4v-1.3H-9.4z" fill={C.paper} />
      {/* Kings, or as near as the mason could get from the coins. */}
      <path d="M-9.4-9.4H9.4v-3.2H-9.4z" fill={FAIR_DARK} />
      {[-8, -5.7, -3.4, 3.4, 5.7, 8].map((x, i) => (
        <g key={x}>
          <path d={`M${x - 0.85}-9.4v-2.2a.85.85 0 0 1 1.7 0v2.2z`} fill={C.stoneDeep} />
          <path d={`M${x - 0.45}-9.4v-1.6h.9v1.6z`} fill={i % 2 ? FAIR : C.creamDark} />
          <circle cx={x} cy={-11.4} r="0.45" fill={C.yellow} />
        </g>
      ))}
      <Rose y={-19.4} />
      {/* The great door, for bishops, brides and pianos. There isn't a piano. */}
      <path d="M-5.6.3v-9.4L0-16.6l5.6 7.5V.3z" fill={FAIR_DARK} />
      <path d="M-4.8.3v-9.2L0-15.2l4.8 6.3V.3z" fill={FAIR} />
      <Arch x={-3.7} y={0.3} w={7.4} h={9.4} c={C.redDark} frame={C.stoneDeep} point />
      <path d="M0 .3v-12.2q3.7 1.2 3.7 6.1V.3z" fill={C.redDeep} />
      <Line d="M-3-3.2h2.2M-3-6.4h2.2M3-3.2H.8M3-6.4H.8" c={C.ironDark} w={0.6} />
      <Line d="M-.9-4.8h.01M.9-4.8h.01" c={C.yellow} w={1.1} />
      <path d="M-13 .3h26l1.4 1.5h-28.8zM-15 1.8h30l1.4 1.6h-32.8zM-17 3.4h34l1.4 1.7h-36.8z" fill={C.paper} />
      <path d="M5.4.3H13l1.4 1.5H6.2zM6.2 1.8H15l1.4 1.6H7zM7 3.4h10l1.4 1.7H7.8z" fill={FAIR_DARK} />
      <Line d="M-14.2 1.9h28.4M-16.2 3.5h32.4" c={FAIR_DEEP} w={0.45} />
      {done ? (
        <>
          <Spire x={-14.4} w={7.4} e={-42.6} t={-57} c={COPPER} print="hatch" />
          <Spire x={16.6} w={8} e={-42.6} t={-57} c={COPPER} print="hatch" />
          <Pinnacle x={-21} y={-42.4} h={6} />
          <Pinnacle x={-8.2} y={-42.4} h={6} />
          <Pinnacle x={9} y={-42.4} h={6} />
          <Pinnacle x={24.4} y={-42.4} h={6} />
          <Line d="M-14.4-57v-3.2M16.6-57v-3.2" c={C.yellow} w={0.9} />
          <circle cx="-14.4" cy="-60.8" r="1" fill={C.yellow} />
          <circle cx="16.6" cy="-60.8" r="1" fill={C.yellow} />
          {/* Banners for the consecration. Nobody's asked for them back yet. */}
          {[-9.6, 9.6].map((x) => (
            <g key={x}>
              <path d={`M${x - 1.7}-24.4h3.4v9.6l-1.7-1.6-1.7 1.6z`} fill={C.lilacDark} />
              <path d={`M${x}-24.4h1.7v9.6l-1.7-1.6z`} fill={C.ink} fill-opacity="0.25" />
              <Line d={`M${x}-22.6v4M${x - 1}-21.4h2`} c={C.yellow} w={0.6} />
            </g>
          ))}
          <Lantern x={-6.6} y={-5.4} />
          <Lantern x={6.6} y={-5.4} />
          {[-24, 24].map((x) => (
            <g key={x}>
              <path d={`M${x - 2.4} 6.4l.7-3h3.4l.7 3z`} fill={C.stoneDark} />
              <path d={`M${x} -9.6Q${x + 4.4}-2.6 ${x + 3} 3.2q-3 1.4-6 0Q${x - 4.4}-2.6 ${x}-9.6z`} fill={C.greenDark} />
              <path d={`M${x} -9.6Q${x - 4.4}-2.6 ${x - 3} 3.2q1.4.8 2.4.8Q${x - 2.4}-3 ${x}-9.6z`} fill={C.green} />
              <Line d={`M${x - 1.6}-1.6l.7-1.2M${x - 2} 1l.7-1.2M${x + 1}-2.6l.7-1.2M${x + 1.2} .8l.7-1.2`} c={C.greenLight} w={0.45} />
            </g>
          ))}
          {/* Pigeons. They were on the plans. */}
          {[[-11, 8.4], [-7.2, 9.6], [9.6, 8.8]].map(([x, y]) => (
            <At key={x} x={x!} y={y!} s={0.9} flip={x! > 0}>
              <path d="M-2.6-1.6q1.6-.2 2.6-1.2l.7-1q1.1-.3 1.2.7-.2 2-1.7 2.6H-.8z" fill={C.ironLight} />
              <path d="M-2.6-1.6q1.6-.2 2.6-1.2 0 1.4-.8 2.3z" fill={C.iron} />
              <Line d="M1.9-3.2l.6.2M-.2-.4v.7M.5-.4v.7" c={C.orange} w={0.4} />
            </At>
          ))}
        </>
      ) : (
        <>
          {/* As far as the money went. */}
          <path d="M-21-26.7h3v-3h4.2v3h2.2v-1.8h2.6v1.8z" fill={FAIR} />
          <path d="M9-26.7h2.4v-1.8H15v1.8h2.4v-3h3.6v3z" fill={FAIR} />
          <Poles x={8} w={18} h={36} lifts={4} />
          <Crane x={-14.4} y={-27} s={0.72} drop={10} />
          <Ladder x={24.6} y={4} h={18} lean={2} />
          <Lodge x={-24} y={9.4} />
          <Blocks x={15} y={10} cols={4} rows={2} w={4.2} />
          <Logs x={-11.6} y={10} n={4} r={1.5} />
        </>
      )}
    </>
  );
};

// ---------------------------------------------------------------------------------------------
// The guildhall
// ---------------------------------------------------------------------------------------------

/** The colours each guild insisted on: Victuallers, Builders, Drapers and Smiths. */
const GUILDS = [[C.red, C.redDark], [C.orange, C.orangeDark], [C.lilac, C.lilacDark], [C.ironLight, C.iron]] as const;

/** Tiles in four colours, laid in diamonds, at a price per diamond. */
function diamonds(l: number, a: number, b: number, r: number, e: number, t: number): { d: string; c: string }[] {
  const rows = 5;
  const tall = (e - t) / rows;
  const out = [C.yellow, C.greenDark, C.paper].map((c) => ({ d: '', c }));
  for (let row = 0; row < rows; row++) {
    const y = t + tall * (row + 0.5);
    const k = (y + tall * 0.42 - t) / (e - t);
    const left = a + (l - a) * k;
    const right = b + (r - b) * k;
    for (let i = -20; i < 20; i++) {
      const x = i * 5.2 + (row % 2) * 2.6;
      if (x - 2.1 < left || x + 2.1 > right) continue;
      out[(((i + row) % 3) + 3) % 3]!.d += `M${(x - 1.9).toFixed(2)} ${y.toFixed(2)}l1.9${(-tall * 0.4).toFixed(2)} 1.9 ${(tall * 0.4).toFixed(2)}-1.9 ${(tall * 0.4).toFixed(2)}z`;
    }
  }
  return out;
}

/** One bay of the arcade, and what's being argued over inside. */
const Bay = ({ x, w = 5.8, h = 9.4, dark = false, children }: { x: number; w?: number; h?: number; dark?: boolean; children?: ComponentChildren }) => (
  <>
    <path d={`M${x - 0.8} .3v${-h + w / 2}a${w / 2 + 0.8} ${w / 2 + 0.8} 0 0 1 ${w + 1.6} 0V.3z`} fill={dark ? FAIR_DARK : C.paper} />
    <path d={`M${x} .3v${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w} 0V.3z`} fill={C.brownDark} />
    <path d={`M${x} .3v${-h + w / 2}a${w / 2} ${w / 2} 0 0 1 ${w / 2}-${w / 2}V.3z`} fill={C.ink} fill-opacity="0.45" />
    <path d={`M${x + w / 2 - 0.9} ${-h + 0.9}l.3-2.2h1.2l.3 2.2z`} fill={dark ? FAIR_DEEP : FAIR_DARK} />
    <g transform={`translate(${x + w / 2} 0)`}>{children}</g>
  </>
);

/** A bolt of cloth on a counter. */
const Bolts = ({ c, d }: { c: string; d: string }) => (
  <>
    <path d="M-2.4.3v-2.4h4.8V.3z" fill={C.woodLight} />
    <path d="M-2-2.1v-1.7h4v1.7zM-1.5-3.8v-1.5h3v1.5z" fill={c} />
    <path d="M.9-2.1v-1.7H2v1.7z" fill={d} />
  </>
);

const GuildhallBegun = () => (
  <>
    <Yard />
    <Shade w={22} h={14} />
    <Wall x={-24} w={40} h={4} side={8} c={FAIR} d={FAIR_DEEP} print="stones" />
    {[-24, -16.4, -8.8, -1.2, 6.4, 13.8].map((x, i) => (
      <g key={x}>
        <path d={`M${x} .3v-${[12, 12, 9.4, 7, 9, 5][i]}h2.4V.3z`} fill={FAIR} />
        <path d={`M${x + 1.6} .3v-${[12, 12, 9.4, 7, 9, 5][i]}h.9V.3z`} fill={FAIR_DARK} />
        <path d={`M${x - 0.6}-${[12, 12, 9.4, 7, 9, 5][i]! - 0.4}h3.6v-1h-3.6z`} fill={C.paper} />
      </g>
    ))}
    {/* One arch, on its wooden pattern, to show it can be done. */}
    <path d="M-21.6-11.6a2.6 3.4 0 0 1 5.2 0z" fill={C.woodLight} />
    <Line d="M-21.4-11.8l2.4-3 2.4 3M-19-15v3.4" c={C.woodDark} w={0.6} />
    <path d="M-23.2-11.8a4.2 4.8 0 0 1 8.4 0h-1.6a2.6 3.4 0 0 0-5.2 0z" fill={FAIR} />
    <Line d="M-22.4-13.6l1.4.7M-20.6-15.9l.8 1.4M-17.4-15.9l-.8 1.4M-15.6-13.6l-1.4.7" c={FAIR_DEEP} w={0.45} />
    {/* The frame, going up in the order it was numbered in, more or less. */}
    <Line d="M-5-4v-22M4.6-4v-22M14-4v-18M-6-26H6M-5-12 4.6-24M4.6-12l9.4-9M-5-16.6H14" c={C.brownDark} w={1.9} />
    <Line d="M-5.4-4v-22M4.2-4v-22M13.6-4v-18M-6-26.4H6M-5.2-12.4 4.4-24.4M4.4-12.4l9.2-9M-5-17H14" c={C.woodLight} w={0.8} />
    <Line d="M-5-26 0-34.4 4.6-26M0-34.4V-26" c={C.wood} w={1.5} />
    <g style={SNOW}>
      <Line d="M-5.4-27.4-.2-35.4M-6-27H6M-4.8-17.8H14" c={C.paper} w={0.9} />
    </g>
    <Crane x={17} y={7} s={0.86} flip drop={10}>
      <Line d="M0 0-4.4 2.8M0 0l4.4 2.8" c={C.creamDark} w={0.5} />
      <path d="M-7 2.6H7v1.9H-7z" fill={C.woodLight} />
      <path d="M-7 3.8H7v.7H-7z" fill={C.woodDark} />
    </Crane>
    <Ladder x={-3} y={5} h={20} lean={3} />
    <Logs x={-28} y={9.6} n={5} r={1.7} />
    <Blocks x={-10} y={9.6} cols={3} rows={2} />
    <Sack x={4.4} y={9} s={0.8} />
    {/* The model, which everybody has stopped comparing it with. */}
    <At x={27} y={9}>
      <path d="M-4 0v-1.4h8V0zM-3 2v-2h1.2v2zM1.8 2v-2H3v2z" fill={C.wood} />
      <path d="M-3-1.4v-3h5v3z" fill={C.cream} />
      <path d="M-3.8-4.2-2-7h4l1.4 2.8z" fill={C.red} />
      <path d="M-.6-6v-4.6h1.6V-6z" fill={C.creamDark} />
      <path d="M-1-10.4.2-12.6l1.2 2.2z" fill={COPPER} />
    </At>
  </>
);

/** Somewhere for the guilds to disagree indoors. */
export const Guildhall = ({ level }: WorksProps) => {
  if (level <= 1) return <GuildhallBegun />;
  const done = level >= 3;
  return (
    <>
      {!done && <Yard />}
      <Shade w={24} h={done ? 46 : 34} />
      <Wall x={-24} w={40} h={12.4} side={8.6} c={FAIR} d={FAIR_DEEP} print="stones" />
      <Bay x={-22.4}><Bolts c={C.teal} d={C.tealDark} /></Bay>
      <Bay x={-14.8}>
        <Barrel x={0} y={0.3} s={0.7} />
      </Bay>
      <Bay x={-7.2}><Bolts c={C.pink} d={C.pinkDark} /></Bay>
      <Bay x={9.8}>
        <path d="M-2.4.3v-2.4h4.8V.3z" fill={C.woodLight} />
        <Line d="M0-2.4v-3.6M-2-5.4h4M-2-5.4l-.6 1.6M2-5.4l.6 1.6" c={C.yellow} w={0.6} />
      </Bay>
      <Bay x={17.6} w={5} h={8.8} dark><Crate x={-2} y={0.3} w={4} h={3} /></Bay>
      {/* Upstairs, where the carpet is. */}
      <Wall x={-25.2} y={-11.8} w={41.4} h={12.6} side={9.4} c={C.cream} d={C.creamDark} />
      <path d="M-26-11.4h52.4v-1.9H-26z" fill={C.brownDark} />
      <Line d="M-26-13.4h52.4" c={C.woodLight} w={0.6} />
      <Line
        d="M-24.6-13v-11M-17.4-13v-11M-10.2-13v-11M-3.4-13v-11M9.6-13v-11M16.4-13v-11M25.8-13v-11M-24.6-23.6h50.4M-24.4-13.4l3-3.6M-17.2-13.4l-3-3.6M-17.2-23.4l3-2.6M9.8-13.4l3-3.6M16-13.4l-3-3.6"
        c={C.brown}
        w={1.05}
      />
      {[-22.9, -15.7, -8.7, 11.1].map((x, i) => (
        <g key={x}>
          <Pane x={x} y={-22.4} w={3.8} h={6} c={i % 2 ? C.yellowLight : C.yellow} frame={C.woodDark} />
          <path d={`M${x + 0.9}-21.6h2v1.5q0 1-1 1.5-1-.5-1-1.5z`} fill={GUILDS[i]![0]} />
        </g>
      ))}
      <Pane x={18.8} y={-22.2} w={3} h={5.8} c={C.yellowDark} frame={C.woodDark} />
      <Roof l={-28.6} a={-20.6} b={17.6} r={29} e={-23.8} t={-41.4} c={done ? '#b9452c' : '#9a6a45'} print={done ? 'hatch' : 'boards'} side={7} />
      {done && (
        <g>
          {diamonds(-28.6, -20.6, 17.6, 29, -23.8, -41.4).map(({ d, c }) => <path key={c} d={d} fill={c} fill-opacity="0.92" />)}
          <path d="M17.6-41.4 29-23.8H17.4L10.6-41.4z" fill={C.ink} fill-opacity="0.24" />
          <g style={SNOW}>
            <path d="M-21-42.4h39l5 7.6q-1.8 2-3.6.2-1.8 2.2-3.8.2-1.8 1.8-3.6 0-1.8 2.2-3.8.2-1.8 2-3.6 0-1.8 2.2-3.8.2-1.8 1.8-3.6 0-1.8 2.2-3.8.2-1.8 2-3.6 0-1.8 2.2-3.8.2-1.8 1.6-3.6-.2-1.6 1.2-2.9-.2z" fill={C.paper} />
            <path d="M12-42.4h6l5 7.6q-1.8 2-3.6.2-1.8 2.2-3.8.2z" fill={SNOW_SHADE} />
          </g>
        </g>
      )}
      <Line d="M-20.6-41.4v-3M17.6-41.4v-3" c={C.yellow} w={1} />
      {/* Dormers, one for each clerk who'd been promised a window. */}
      {[-20, -11].map((x) => (
        <g key={x}>
          <path d={`M${x} -27.6v-3.8l3-3.4 3 3.4v3.8z`} fill={C.cream} />
          <path d={`M${x + 4.2} -27.6v-5.8l1.8 2v3.8z`} fill={C.creamDark} />
          <Pane x={x + 1.9} y={-31} w={2.2} h={2.4} frame={C.woodDark} />
          <Gable l={x - 1.2} m={x + 3} r={x + 7.2} e={-30.6} t={-36} w={1.4} c={done ? '#7c2c1a' : '#6b4229'} />
        </g>
      ))}
      {/* The belfry, or where it's going to be. */}
      <Wall x={-3} w={10.6} h={done ? 50 : 30} side={3} c={FAIR} d={FAIR_DEEP} print="stones" />
      <path d="M-3.6-12h14.4v-1.4H-3.6zM-3.6-25h14.4v-1.4H-3.6z" fill={C.paper} />
      <path d="M7.6-12h3.2v-1.4H7.6zM7.6-25h3.2v-1.4H7.6z" fill={FAIR_DARK} />
      <path d="M-1.8.3v-6.8q0-4.6 4.1-6 4.1 1.4 4.1 6V.3z" fill={FAIR_DARK} />
      <Arch x={-1} y={0.3} w={6.6} h={8.4} c={C.greenDark} frame={C.stoneDeep} point />
      <path d="M2.3.3v-10.6q3.3 1 3.3 5.4V.3z" fill={C.ink} fill-opacity="0.3" />
      <Line d="M2.3.3v-10.4M-.2-3.2h1.8M4.8-3.2H3M-.2-6.2h1.8M4.8-6.2H3" c={C.yellow} w={0.5} />
      <Arch x={-0.9} y={-15.4} w={2.6} h={6.6} c={C.yellow} point />
      <Arch x={3} y={-15.4} w={2.6} h={6.6} c={C.yellow} point />
      <path d="M-5.6.3h15.8l1.2 1.5H-6.8zM-7.4 1.8h19.4l1.2 1.7H-8.6z" fill={C.paper} />
      <path d="M6.4.3h3.8l1.2 1.5H7zM7.2 1.8H12l1.2 1.7H7.8z" fill={FAIR_DARK} />
      {done ? (
        <>
          {/* The clock. It's right twice a day, and the guilds have agreed which times. */}
          <circle cx="2.3" cy="-36" r="5.2" fill={C.yellowDark} />
          <circle cx="2.3" cy="-36" r="4.5" fill={C.paper} />
          <circle cx="2.3" cy="-36" r="4.5" fill="none" stroke={C.tealDark} stroke-width="1.3" />
          <Line
            d={Array.from({ length: 12 }, (_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return `M${(2.3 + Math.cos(a) * 3.2).toFixed(2)} ${(-36 + Math.sin(a) * 3.2).toFixed(2)}h.01`;
            }).join('')}
            w={0.7}
          />
          <Line d="M2.3-36v-2.6M2.3-36l2 1.2" c={C.redDark} w={0.75} />
          <circle cx="2.3" cy="-36" r="0.6" fill={C.redDark} />
          <Arch x={0.8} y={-44} w={3} h={3.6} c={C.ink} />
          <path d="M-4.4-49.6h16v-2H-4.4z" fill={C.paper} />
          <path d="M7.6-49.6h4v-2h-4z" fill={FAIR_DARK} />
          {/* The bells hang in the open, so nobody can say they didn't hear. */}
          <path d="M-2.6-51.4v-8.2h13v8.2z" fill={C.ink} />
          <path d="M-2.6-51.4v-8.2h1.6v8.2zM1.7-51.4v-8.2h1.4v8.2zM6-51.4v-8.2h1.6v8.2z" fill={FAIR} />
          <path d="M9-51.4v-8.2h1.4v8.2z" fill={FAIR_DEEP} />
          <path d="M-.7-52.2q0-3.8 1-4.4.9.6 1 4.4zM3.6-52.2q0-3.8 1.1-4.4 1 .6 1.1 4.4z" fill={C.yellow} />
          <Line d="M.3-51.6h.01M4.7-51.6h.01" c={C.yellowDark} w={0.9} />
          <path d="M-4.4-59.4h16.4v-1.6H-4.4z" fill={C.paper} />
          <path d="M8-59.4h4v-1.6H8z" fill={FAIR_DARK} />
          <path d="M-3.6-61q.4-6.2 5-7.8 1.6-.6 2.4-2.2.8 1.6 2.4 2.2 4.6 1.6 5 7.8z" fill={COPPER} />
          <path d="M3.8-71q.8 1.6 2.4 2.2 4.6 1.6 5 7.8H7.4q-.4-6-3.6-10z" fill={C.ink} fill-opacity="0.28" />
          <Line d="M-.4-61.4q.4-5 2.8-7M3.8-61.4v-9M8-61.4q-.4-5-2.8-7" c={C.tealDark} w={0.45} o={0.7} />
          <g style={SNOW}>
            <path d="M-1.4-65.4q1-2.6 2.8-3.4 1.6-.6 2.4-2.8.8 2.2 2.4 2.8 1.8.8 2.8 3.4-1.6 1.4-2.8.2-1.2 1.4-2.6 0-1.4 1.4-2.6 0-1.2 1-2.4-.2z" fill={C.paper} />
          </g>
          <Line d="M3.8-71v-4.6" c={C.yellow} w={0.9} />
          <path d="M1-74.6h2.4l1.4-1 1.2 1-1.2 1-1.4-.4H1z" fill={C.yellow} />
          {/* Four banners, all the same size. It took a sub-committee. */}
          {GUILDS.map(([c, d], i) => {
            const x = [-19.4, -12.2, -5, 14.6][i]!;
            return (
              <g key={c}>
                <Line d={`M${x - 0.4}-13.2h3.6`} c={C.yellow} w={0.7} />
                <path d={`M${x - 0.2}-13h3.2v7.2l-1.6-1.5-1.6 1.5z`} fill={c} />
                <path d={`M${x + 1.4}-13h1.6v7.2l-1.6-1.5z`} fill={d} />
                <Line d={`M${x + 1.4}-10.4h.01`} c={C.paper} w={1.3} />
              </g>
            );
          })}
          <Flag x={-20.6} y={-44} h={8} w={8} c={C.teal} d={C.tealDark} />
          <Flag x={17.6} y={-44} h={8} w={8} c={C.yellow} d={C.yellowDark} />
          {/* The standard yard, in iron, for settling it. */}
          <Line d="M-22.8 3.2h13" c={C.ironDark} w={1.1} />
          <Line d="M-22.8 2.4v1.6M-18.5 2.6v1.2M-14.1 2.6v1.2M-9.8 2.4v1.6" c={C.ironLight} w={0.6} />
          <Barrel x={-26.4} y={6.6} s={0.95} />
          <Crate x={18.4} y={7} w={6.4} h={4.8} />
          <Sack x={27} y={7.6} s={0.85} />
          <path d={`${scallop(-16, 7.6, 2.6, 1.8, 7)}${scallop(14.4, 6.6, 2.2, 1.6, 7)}`} fill={C.green} />
          <Line d={`${flecks(-16, 7.2, 1.9, 1.2, 6, 'h.01')}${flecks(14.4, 6.2, 1.6, 1, 5, 'h.01')}`} c={C.red} w={0.9} />
        </>
      ) : (
        <>
          <path d="M-3-29.6h2.4v-2.4h3v2.4h2.2v-1.6h3v1.6z" fill={FAIR} />
          <Poles x={-6} w={18} h={44} lifts={5} />
          <Crane x={-8} y={9} s={0.8} drop={13} />
          <Blocks x={14} y={9.6} cols={4} rows={2} w={4.2} />
          <Logs x={-29} y={9.4} n={4} r={1.6} />
          <Sack x={28.4} y={8} s={0.8} />
        </>
      )}
    </>
  );
};

// ---------------------------------------------------------------------------------------------
// The lighthouse
// ---------------------------------------------------------------------------------------------

/** What it stands on. It was here before the lease, and will be here after it. */
const Rocks = () => (
  <>
    <path d="M-28 8l2.6-7.6 5-3.2 5.4 1.6L-9-4H9l5 2.2 6-1 6 3.4L28 8q-10 4.4-28 4.4T-28 8z" fill={C.stoneDark} />
    <path d="M-28 8l2.6-7.6 5-3.2 5.4 1.6-2 5.6-5.4 2.6zM-9 9l2.4-5.4L-1.6 2 3 5.4 1.4 10z" fill={C.stone} />
    <path d="M-25.4.4l5-3.2 5.4 1.6-3.6 1.4zM-6.6 3.6-1.6 2 3 5.4l-4.6-.6zM14-1.8l6-1 6 3.4-5 .4z" fill={C.stoneLight} />
    <path d="M12 9.4l3-5.4 6-1 7 5q-7 3.4-16 3.6z" fill={C.stoneDeep} />
    <Line d="M-22 3l2.4-1M-14 7.4l3-.6M8 8l2.4-2.6M20 6.6l3 .8M-3 8.6l1.6-2" c={C.ink} w={0.5} o={0.5} />
    <path d={`${scallop(-23, 9.2, 4, 1.7, 8)}${scallop(23.4, 9.4, 4, 1.6, 8)}${scallop(-4, 11.4, 3.4, 1.4, 7)}`} fill={C.leafDark} />
    <Line d={`${flecks(-23, 8.8, 3, 1.1, 7, 'h.01')}${flecks(23.4, 9, 3, 1, 6, 'h.01')}`} c={C.pink} w={0.9} />
  </>
);

/** Two rooms and a stove. The keeper asked for a view, and was told to go outside. */
const Keeper = () => (
  <At x={19} y={-0.6}>
    <Chimney x={5.4} y={-12} w={3.4} h={8} c={C.stone} />
    <Wall x={-7} w={11} h={8} side={6} c={C.paper} d={C.creamDark} />
    <Wall x={-7} w={11} h={2} side={6} c={C.stoneLight} d={C.stoneDark} print="stones" />
    <Pane x={-5} y={-6} w={2.8} h={2.8} frame={C.tealDark} />
    <Door x={-0.4} w={3.2} h={6} c={C.teal} />
    <Pane x={6} y={-5.8} w={2.2} h={2.6} c={C.yellowDark} frame={C.tealDark} />
    <Roof l={-9} a={-4} b={7} r={12.4} e={-7.6} t={-17} c="#5d6f86" side={3.6} />
  </At>
);

/** `h` courses of tower, wider at the bottom, where the sea is. */
const Tower = ({ h, bands }: { h: number; bands: boolean }) => {
  const edge = (y: number): number => 7.2 + 4.6 * (1 - y / 50) ** 2.2;
  const steps = 10;
  const side = (sign: number, from: number, to: number): string => Array.from({ length: steps + 1 }, (_, i) => {
    const y = from + ((to - from) * i) / steps;
    return `${(-4 + sign * edge(y)).toFixed(2)} ${(0.3 - y).toFixed(2)}`;
  }).join('L');
  const ring = (from: number, to: number): string => `M${side(-1, from, to)}L${side(1, to, from)}Q-4 ${(0.3 - from + 2.2).toFixed(2)} ${side(-1, from, from).split('L')[0]}z`;
  const lit = (from: number, to: number, a: number, b: number): string => {
    const at = (y: number, k: number): string => `${(-4 + edge(y) * k).toFixed(2)} ${(0.3 - y + 1.1 * (1 - k * k)).toFixed(2)}`;
    return `M${Array.from({ length: 6 }, (_, i) => at(from + ((to - from) * i) / 5, a)).join('L')}L${Array.from({ length: 6 }, (_, i) => at(to + ((from - to) * i) / 5, b)).join('L')}z`;
  };
  return (
    <>
      <path d={ring(0, h)} fill={bands ? C.paper : FAIR} />
      {bands && [[9, 18], [27, 36]].map(([a, b]) => <path key={a} d={ring(a!, b!)} fill={C.red} />)}
      <path d={ring(0, h)} fill="url(#t-stones)" fill-opacity={bands ? 0.6 : 1} />
      <path d={lit(0, h, 0.34, 1)} fill={C.ink} fill-opacity="0.17" />
      <path d={lit(0, h, 0.72, 1)} fill={C.ink} fill-opacity="0.2" />
      <path d={lit(0, h, -1, -0.78)} fill={C.paper} fill-opacity="0.45" />
      {[13, 22, 31, 40].filter((y) => y < h - 4).map((y, i) => (
        <Arch key={y} x={[-6.4, -2.4, -7.6, -3.6][i]!} y={-y} w={2.2} h={3.8} c={C.yellow} frame={bands ? C.tealDark : C.stoneDeep} />
      ))}
      <path d="M-8.4.6v-6.6q0-4 4.4-4.4 4.4.4 4.4 4.4V.6z" fill={bands ? C.tealDark : FAIR_DARK} />
      <Door x={-6.6} y={0.6} w={5.2} h={8} c={C.teal} />
    </>
  );
};

const LAMP = 47;

const LighthouseBegun = () => (
  <>
    <Rocks />
    <Shade w={14} h={16} />
    <Keeper />
    {/* The first few courses, which are the ones that matter. */}
    <path d="M-17 1q1-6 1.4-9.4 11.6-3.6 23.2 0Q8 -5 9 1q-13 4-26 0z" fill={FAIR} />
    <path d="M1.4 3.4Q2.4-4 2-10.6q3 .6 5.6 2.2Q8-5 9 1q-3.4 1.4-7.6 2.4z" fill={FAIR_DEEP} fill-opacity="0.55" />
    <path d="M-17 1q1-6 1.4-9.4 11.6-3.6 23.2 0Q8 -5 9 1q-13 4-26 0z" fill="url(#t-stones)" />
    <ellipse cx="-4" cy="-8.6" rx="11.7" ry="3.4" fill={C.paper} />
    <ellipse cx="-4" cy="-8.6" rx="8.6" ry="2.3" fill={C.stoneDeep} />
    <path d="M-12.6-8.6a8.6 2.3 0 0 0 17.2 0q-3 1.4-8.6 1.4t-8.6-1.4z" fill="#8d6238" />
    <Door x={-6.2} y={3.2} w={4.4} h={7.6} c={C.brownDark} step={false} />
    {/* Three poles and a pulley. It's called shear legs, and it's exactly as safe as that. */}
    <Line d="M-18-4-3.4-36M10-4-3.4-36M-3-9-3.4-36" c={C.brownDark} w={1.9} />
    <Line d="M-18.4-4.2-3.8-36M9.6-4.2-3.8-36" c={C.woodLight} w={0.8} />
    <circle cx="-3.4" cy="-35" r="1.7" fill={C.ironDark} />
    <Line d="M-3.4-34v13M-3.4-34 9.8-8" c={C.creamDark} w={0.6} />
    <Line d="M-3.4-21l-2.8 2.4M-3.4-21l2.8 2.4" c={C.creamDark} w={0.5} />
    <path d="M-7-18.8h7.2v4.2H-7z" fill={FAIR} />
    <path d="M-2-18.8H.2v4.2H-2z" fill={FAIR_DARK} />
    <g style={SNOW}>
      <Line d="M-17.6-6-4.2-35.6" c={C.paper} w={1.1} />
      <path d="M-15.4-8.8q11.4-4 22.8 0-4-1-11.4-1t-11.4 1z" fill={C.paper} />
    </g>
    <Blocks x={-28} y={9.4} cols={3} rows={2} />
    <Blocks x={5} y={11} cols={3} rows={2} w={4.2} />
    <Ladder x={-18.6} y={5} h={14} lean={3} />
    <Barrel x={-13} y={11} s={0.75} />
  </>
);

/** A light that can be seen from Merrowport. They've been told it isn't for them. */
export const Lighthouse = ({ level }: WorksProps) => {
  if (level <= 1) return <LighthouseBegun />;
  const done = level >= 3;
  return (
    <>
      {done && (
        <>
          <circle cx="-4" cy={-LAMP - 8.6} r="19" fill={C.yellowLight} fill-opacity="0.16" />
          <circle cx="-4" cy={-LAMP - 8.6} r="12.6" fill={C.yellowLight} fill-opacity="0.26" />
        </>
      )}
      <Rocks />
      <Shade w={13} h={done ? 60 : 44} />
      <Keeper />
      <Tower h={done ? LAMP : 40} bands={done} />
      {done ? (
        <>
          {/* The gallery, for looking out from and being seen on. */}
          <path d={`M-12.6-${LAMP - 1}q8.6 2.6 17.2 0l1.8-3.4h-20.8z`} fill={C.stoneDark} />
          <path d={`M1-${LAMP - 0.2}q2-.2 3.6-.8l1.8-3.4H2z`} fill={C.ink} fill-opacity="0.28" />
          <path d={`M-15.4-${LAMP + 2.2}h22.8v-1.8h-22.8z`} fill={C.paper} />
          <path d={`M2.4-${LAMP + 2.2}h5v-1.8h-5z`} fill={FAIR_DARK} />
          <path d={`M-9.4-${LAMP + 4}v-9.6H1.4v9.6z`} fill={C.yellowLight} />
          <path d={`M-7.4-${LAMP + 4}q-.6-4 1.4-6 .4 1.4 1.2 1.6.2-3 1.8-4.4 .2 2.6 1.6 3.6.6-.6.6-1.6 1.6 3 .6 6.8z`} fill={C.orange} />
          <path d={`M-6-${LAMP + 4}q-.2-2.4 1.2-3.8.8 1 1.2.4.2-1.4.8-2 .2 1.8 1.2 2.4.8 1.6.4 3z`} fill={C.yellow} />
          <Line d={`M-9.4-${LAMP + 4}v-9.6M-5.8-${LAMP + 4}v-9.6M-2.2-${LAMP + 4}v-9.6M1.4-${LAMP + 4}v-9.6M-9.4-${LAMP + 8.8}H1.4`} c={C.ironDark} w={0.75} />
          <Line d={`M-15-${LAMP + 4}v-4.4M-12.2-${LAMP + 4}v-4.4M4.2-${LAMP + 4}v-4.4M7-${LAMP + 4}v-4.4M-15.4-${LAMP + 8.2}h6M1.4-${LAMP + 8.2}h6M-15.4-${LAMP + 6.2}h6M1.4-${LAMP + 6.2}h6`} c={C.ironDark} w={0.6} />
          <path d={`M-11-${LAMP + 13.4}H3v-1.6H-11z`} fill={C.ironDark} />
          <path d={`M-10-${LAMP + 14.8}Q-9.2-${LAMP + 20.6}-4-${LAMP + 21.4}q5.2.8 6 6.6z`} fill={COPPER} />
          <path d={`M-4-${LAMP + 21.4}q5.2.8 6 6.6h-4.4q-.2-4-1.6-6.6z`} fill={C.ink} fill-opacity="0.28" />
          <Line d={`M-7-${LAMP + 15}q.4-4 3-6.2M-1-${LAMP + 15}q-.4-4-3-6.2`} c={C.tealDark} w={0.45} />
          <g style={SNOW}>
            <path d={`M-8.6-${LAMP + 18}q1.6-3.4 4.6-3.9 3 .5 4.6 3.9-1.4 1.4-2.8 0-1.6 1.6-3.2 0-1.8 1.4-3.2 0z`} fill={C.paper} />
            <Line d={`M-15-${LAMP + 4.4}h5.4M1.8-${LAMP + 4.4}h5.4`} c={C.paper} w={0.8} />
          </g>
          <circle cx="-4" cy={-LAMP - 22.4} r="1.3" fill={C.yellow} />
          <Line d={`M-4-${LAMP + 23.4}v-4M-7-${LAMP + 26}h6`} c={C.yellow} w={0.75} />
          <path d={`M-1.6-${LAMP + 26}l2.4 0-1.2-1.1zM-1.6-${LAMP + 26}l2.4 0-1.2 1.1z`} fill={C.yellow} />
          {/* Signals: "wait", "tide", and "your invoice is ready". */}
          <Line d={`M7.4-${LAMP + 6}L15-15.4`} c={C.creamDark} w={0.5} />
          {[[C.teal, 9.2, 45], [C.yellow, 11.2, 36.4], [C.red, 13, 27.8]].map(([c, x, y]) => (
            <path key={c} d={`M${x} -${y}l4.6 1.4-3.8 2.8z`} fill={String(c)} />
          ))}
          {/* The bell, for when there's nothing to see. */}
          <At x={-22} y={3.6}>
            <Line d="M-3.4.3v-9M3.4.3v-9M-4.4-8.8h8.8" c={C.woodDark} w={1.1} />
            <path d="M-4.8-9 0-12.2l4.8 3.2z" fill={C.redDark} />
            <path d="M-2.2-2.8q.2-4.6 2.2-5 2 .4 2.2 5l.6.7h-5.6z" fill={C.yellow} />
            <path d="M0-7.8q2 .4 2.2 5l.6.7H.8q.4-3-.8-5.7z" fill={C.yellowDark} />
            <circle cy="-1.6" r="0.7" fill={C.ironDark} />
          </At>
          <Logs x={7.6} y={10} n={5} r={1.35} />
          {/* A boat, upside down, being mended or slept under. */}
          <At x={-13} y={10.4}>
            <path d="M-8 0Q-6-4.6 0-4.8 6-4.6 8 0z" fill={C.blue} />
            <path d="M2-4.7Q6.4-4 8 0H4.6Q4.2-3 2-4.7z" fill={C.blueDark} />
            <Line d="M-7.4-1.2h14.8M-5.8-2.8H5.8" c={C.paper} w={0.5} o={0.8} />
          </At>
        </>
      ) : (
        <>
          <ellipse cx="-4" cy="-39.8" rx="7.6" ry="1.9" fill={C.paper} />
          <ellipse cx="-4" cy="-39.8" rx="5.2" ry="1.2" fill={C.stoneDeep} />
          <path d="M-11.4-40v-2.6h3.4v2.2zM-4-41.4v-2h3v2zM.4-41v-1.8h2.6v2.4z" fill={FAIR} />
          <Poles x={-18} w={9} h={46} lifts={5} />
          <Poles x={2.4} w={8} h={46} lifts={5} />
          <Crane x={-4} y={-41} s={0.62} drop={12} />
          <Ladder x={-20.6} y={7} h={20} lean={2.4} />
          <Blocks x={-29} y={10} cols={3} rows={2} />
          <Blocks x={2} y={11.4} cols={4} rows={2} w={4} />
          <Barrel x={-13.6} y={11} s={0.75} />
        </>
      )}
    </>
  );
};
