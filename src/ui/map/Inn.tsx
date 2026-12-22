/**
 * The Leaky Flagon, drawn around its front door at 0,0. It starts as a taproom with a roof on and picks up a
 * floor, a wing, a tower and finally airs, as you buy. What's in the yard depends on what you've bought.
 */
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { flecks, scallop } from '../art/strokes';
import { Shade } from './pieces';
import { Emblem } from './seats';

const DARK_GLASS = '#3f5f6b';

interface CasementProps {
  x: number;
  y: number;
  w?: number;
  h?: number;
  lit: boolean;
  shutters?: boolean;
  box?: boolean;
}

/** A window: panes, shutters, and a box of flowers if there's anyone in to water them. */
function Casement({ x, y, w = 6, h = 7, lit, shutters = true, box = false }: CasementProps) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M-.8-.8h${w + 1.6}v${h + 1.6}h${-w - 1.6}z`} fill={C.brown} />
      <path d={`M0 0h${w}v${h}h${-w}z`} fill={lit ? C.yellow : DARK_GLASS} />
      {lit ? <path d={`M0 0h${w}v${h * 0.36}l${-w} ${h * 0.24}z`} fill={C.yellowLight} /> : <Line d={`M1 ${h - 1.3}L${w - 1.3} 1.3M1.2 ${h * 0.45}L${w * 0.45} 1.2`} c="#7fa3a8" w={0.6} />}
      <Line d={`M${w / 3} 0v${h}M${(w * 2) / 3} 0v${h}M0 ${h * 0.4}h${w}`} c={C.brown} w={0.55} />
      {shutters && (
        <>
          <path d={`M-3.4-.6h2.5v${h + 1.2}h-2.5zM${w + 0.9}-.6h2.5v${h + 1.2}h-2.5z`} fill={C.teal} />
          <Line d={[0.2, 0.4, 0.6, 0.8].map((k) => `M-3 ${h * k}h1.7M${w + 1.3} ${h * k}h1.7`).join('')} c={C.tealDark} w={0.5} />
        </>
      )}
      {box && (
        <>
          <path d={`M-1.3 ${h + 0.8}h${w + 2.6}l-.5 1.9h${-w - 1.6}z`} fill={C.wood} />
          <path d={scallop(w / 2, h + 0.5, w / 2 + 1, 1, 7)} fill={C.green} />
          <Line d={`M.2 ${h + 0.1}h.01M${w * 0.4} ${h - 0.2}h.01M${w * 0.75} ${h + 0.1}h.01`} c={C.pink} w={1.2} />
          <Line d={`M${w * 0.2} ${h - 0.3}h.01M${w * 0.95} ${h - 0.2}h.01`} c={C.yellowLight} w={1.2} />
        </>
      )}
    </g>
  );
}

/** A gabled window in the roof, for guests who like to be close to the weather. */
const Dormer = ({ x, y, lit }: { x: number; y: number; lit: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-4 0v-6.5L0-10l4 3.5V0z" fill={C.cream} />
    <path d="M2 0v-8.2l2 1.7V0z" fill={C.creamDark} />
    <path d="M-5.6-5.5 0-11 5.6-5.5l-1 1L0-9l-4.6 4.5z" fill={C.redDeep} />
    <path d="M-1.9-.8v-4.5h3.8v4.5z" fill={lit ? C.yellow : DARK_GLASS} stroke={C.brown} stroke-width="0.7" />
    <Line d="M0-.8v-4.5M-1.9-3h3.8" c={C.brown} w={0.45} />
  </g>
);

const Roof = ({ d, dark, color, shade }: { d: string; dark: string; color: string; shade: string }) => (
  <>
    <path d={d} fill={color} />
    <path d={dark} fill={shade} />
    <path d={d} fill="url(#t-tiles)" />
  </>
);

const Barrel = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-3.2 0q-1-3.5 0-7h6.4q1 3.5 0 7-3.2.9-6.4 0z" fill={C.wood} />
    <path d="M1 .4q.6-3.7 0-7.4h2.2q1 3.5 0 7-1 .3-2.2.4z" fill={C.woodDark} />
    <ellipse cy="-7" rx="3.2" ry="1" fill={C.woodLight} />
    <Line d="M-3.7-2q3.7 1 7.4 0M-3.7-5q3.7 1 7.4 0" c={C.iron} w={0.7} />
    <Line d="M-1.2-6v6M.4-5.9v6" c={C.brownDark} w={0.35} o={0.6} />
  </g>
);

const Lantern = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="4" cy="1.7" fill="#fbe3a0" fill-opacity="0.35" />
    <path d="M-1.3 0h2.6l.4 1v2.3l-.6.7h-2.2l-.6-.7V1z" fill={C.ink} />
    <path d="M-.9 1h1.8v2H-.9z" fill={C.yellow} />
    <Line d="M0 0v-1.3" w={0.5} />
  </g>
);

const Weathercock = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <Line d="M0 0v-9M-4.5-4h9" w={0.7} />
    <path d="M-5.5-4l2-1.3v2.6zM4-5.5h1.5v3H4z" fill={C.ink} />
    <path d="M-4.3-14.6q1.9-.9 2.7.9.6 1.9 2.1 1.7 1.7-.3 1.9-2.6.2-2.4 2.3-2.6 1.7.1 2.1 1.9-1.3-.3-1.7.5 1.2.3 1 2-1-.7-1.5-.2-.3 3.3-3.3 4.2-3 .6-4.7-1.4-1-1.4-1-2.7z" fill={C.yellow} />
    <path d="M-4.5-14.2l-1.7.7 1.8.6zM-4.3-14.7q-.6-1.8.6-1.4.4-1.3 1.2-.3 1.1-.4.9 1.2l-.3.7zM-4.3-12.9q-.7 1.4.1 1.9.9-.3.5-1.7z" fill={C.red} />
    <Line d="M-3.3-14h.01" w={0.7} />
    <Line d="M-.3-10q1.6.3 2.7-1.2" c={C.woodDark} w={0.5} />
  </g>
);

const Chimney = ({ x, y, h }: { x: number; y: number; h: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M0 0v${-h}h8v${h}z`} fill="#a0603f" />
    <path d={`M5 0v${-h}h3v${h}z`} fill={C.woodDark} />
    <path d={`M0 0v${-h}h8v${h}z`} fill="url(#t-bricks)" />
    <path d={`M-1 ${-h}h10v2.2H-1zM-.6 ${-h + 4.5}h9.2v1.2H-.6z`} fill={C.brown} />
    <path d={`M1 ${-h}l.4-3h2.2l.4 3zM4.7 ${-h}l.4-3h2l.4 3z`} fill={C.orangeDark} />
  </g>
);

/** Yard furniture: a table, two stools and whoever is on them. */
export const BeerTable = ({ x, y, guests }: { x: number; y: number; guests: [string, string] }) => (
  <g transform={`translate(${x} ${y})`}>
    <Shade w={8} h={5} />
    {guests.map((c, i) => (
      <g key={i} transform={`translate(${i ? 7.5 : -7.5} 0)`}>
        <path d="M-2.2.2v-2.5h4.4V.2z" fill={C.woodDark} />
        <path d="M-2.7-2q.2-1.5 1.3-2.2l.6-3h1.6l.6 3Q2.5-3.5 2.7-2z" fill={c} />
        <circle cy="-8.3" r="1.9" fill={c} />
        <path d="M0-10.2a1.9 1.9 0 0 1 0 3.8l.8-.8.6 3q1.1.7 1.3 2.2H0z" fill={C.ink} fill-opacity="0.25" />
      </g>
    ))}
    <Line d="M-3.5.7v-4.5M3.5.7v-4.5" c={C.woodDark} w={1} />
    <path d="M-5.7-4.7h11.4v1.7H-5.7z" fill={C.woodLight} />
    <path d="M-5.7-3.5h11.4v.6H-5.7z" fill={C.wood} />
    <path d="M-3.7-4.7v-2.3h1.7v2.3zM1.5-4.7v-2.3h1.7v2.3z" fill={C.yellow} />
    <path d="M-3.9-7.5h2.1v.7h-2.1zM1.3-7.5h2.1v.7H1.3z" fill={C.paper} />
  </g>
);

/** The minstrel stage: curtain, stool, and a lutenist who knows four songs. */
export const Bandstand = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <Shade w={14} h={17} />
    <path d="M-15 0v-3.5h30V0z" fill={C.woodDark} />
    <path d="M-15 0v-3.5h30V0z" fill="url(#t-planks)" />
    <path d="M-13.5-3.5v-15h27v15z" fill={C.lilacDark} />
    <path d="M-13.5-3.5q1-7 0-15h7.5q-.5 9-5.5 15zM13.5-3.5q-1-7 0-15H6q.5 9 5.5 15z" fill={C.red} />
    <Line d="M-11.5-4.5q2.5-6 2.8-13.5M11.5-4.5q-2.5-6-2.8-13.5" c={C.redDeep} w={0.6} />
    <path d="M-16-18h32l-1.5-3.5h-29z" fill={C.yellow} />
    <path d="M-15.5-18h31q0 2.3-1.9 2.3T11.7-18q0 2.3-1.9 2.3T7.8-18q0 2.3-1.9 2.3T3.9-18q0 2.3-1.9 2.3T0-18q0 2.3-1.9 2.3T-3.9-18q0 2.3-1.9 2.3T-7.8-18q0 2.3-1.9 2.3T-11.7-18q0 2.3-1.9 2.3T-15.5-18z" fill={C.red} />
    <path d="M-2.5-3.5v-3h5v3z" fill={C.wood} />
    <path d="M-3-6q.2-2 1.5-3l.6-3.5H.9l.6 3.5q1.3 1 1.5 3z" fill={C.green} />
    <circle cy="-14" r="2" fill={C.creamDark} />
    <path d="M-2.3-14.5q2.3-3 4.8-.2l2-1.8-.7 2.6z" fill={C.green} />
    <path d="M-4.5-7q0-2.3 2.3-2.3t3 1.5L5-9.5l.5.8L1.2-6.8q-.7 1.7-3 1.7T-4.5-7z" fill={C.woodLight} />
    <circle cx="-2" cy="-7.2" r=".7" fill={C.ink} />
  </g>
);

export interface InnProps {
  /** 0 to 4. */
  size: number;
  /** How many of the bedroom windows have a light on. */
  lit: number;
  /** 0 to 3 stacks of barrels. */
  barrels: number;
  stage: boolean;
  stew: boolean;
}

/** How grand the place is, from the number of things you own in it. */
export const grandeur = (total: number): number => (total >= 300 ? 4 : total >= 150 ? 3 : total >= 60 ? 2 : total >= 15 ? 1 : 0);

export function Inn({ size, lit, barrels, stage, stew }: InnProps) {
  const top = size >= 1 ? -41 : -21;
  const w = size >= 1 ? 25 : 23;
  return (
    <g>
      <path d={`M${size >= 3 ? -30 : -20} 0H${size >= 2 ? 53 : 24}l${size >= 1 ? 30 : 20} ${size >= 1 ? -14 : -9.5}H0z`} fill="url(#t-shade)" />

      {/* The tower: rooms with a view, priced accordingly. */}
      {size >= 3 && (
        <g>
          <path d="M-50 0v-62h23V0z" fill={C.cream} />
          <path d="M-34 0v-62h7V0z" fill={C.creamDark} />
          <path d="M-50 0v-9h23v9z" fill={C.stoneLight} />
          <path d="M-34 0v-9h7v9z" fill={C.stone} />
          <path d="M-50 0v-9h23v9z" fill="url(#t-stones)" />
          <Line d="M-49.3-9v-53M-34-9v-53M-27.7-9v-53M-49.5-24h22M-49.5-42h22M-49-24l5.5-8M-34.5-24l-5.5-8M-49-42l5-7M-34.5-42l-5-7" c={C.brown} w={1.2} />
          <path d="M-52-62h27v-3h-27z" fill={C.brown} />
          <Roof d="M-54-64.5-38.5-93-23-64.5z" dark="M-38.5-93-23-64.5h-11z" color={C.teal} shade={C.tealDark} />
          <path d="M-54.5-64h32v1.3h-32z" fill={C.tealDark} />
          <Casement x={-44.5} y={-58} w={5} h={6.5} lit shutters={false} />
          <circle cx="-42" cy="-37.5" r="4.2" fill={C.brown} />
          <circle cx="-42" cy="-37.5" r="3.3" fill={C.paper} />
          <Line d="M-42-37.5v-2.3M-42-37.5l1.6.9M-42-40.4v.3M-42-34.9v.3M-44.9-37.5h.3M-39.4-37.5h.3" w={0.55} />
          <Casement x={-44.5} y={-20} w={5} h={6.5} lit box />
          <path d="M-31.8-50v-5a1.2 1.2 0 0 1 2.4 0v5zM-31.8-30v-5a1.2 1.2 0 0 1 2.4 0v5zM-31.8-14v-4a1.2 1.2 0 0 1 2.4 0v4z" fill={C.yellow} stroke={C.brown} stroke-width="0.6" />
          <Line d="M-38.5-93v-17" w={1.1} />
          <circle cx="-38.5" cy="-110.3" r="1.3" fill={C.yellow} />
          <path d="M-38-109q4.5-1.5 9 0t8.5 0l-2.5 4.5 2.5 4.7q-4 1.5-8.5 0t-9 0z" fill={C.red} />
          <path d="M-29-109q4.5 1.5 8.5 0l-2.5 4.5 2.5 4.7q-4 1.5-8.5 0z" fill={C.ink} fill-opacity="0.18" />
          <g transform="translate(-31 -104.3) scale(.72)" style={{ color: C.cream }}>
            <Emblem id="you" />
          </g>
        </g>
      )}

      {/* The wing: stables below, better rooms above. */}
      {size >= 2 && (
        <g>
          <path d="M21 0v-29h32V0z" fill={C.cream} />
          <path d="M45 0v-29h8V0z" fill={C.creamDark} />
          <path d="M21 0v-3.5h32V0z" fill={C.stone} />
          <path d="M21 0v-3.5h32V0z" fill="url(#t-stones)" />
          <Line d="M25.5-3.5V-29M45-3.5V-29M52.3-3.5V-29M21-15.5h32M27-29l5 13M44-29l-4.5 13" c={C.brown} w={1.2} />
          <Roof d="M18-28l3-14h23l13 14z" dark="M44-42l13 14H46.5l-6-14z" color={C.yellow} shade={C.yellowDark} />
          <path d="M18-28.3h39v1.5H18z" fill={C.woodDark} />
          <Line d="M21-42h23" c={C.woodDark} w={1.2} />
          <Dormer x={33} y={-30.5} lit={lit > 5} />
          <Casement x={27} y={-25} w={5} h={6} lit={lit > 3} shutters={false} box />
          <Casement x={37.5} y={-25} w={5} h={6} lit={lit > 4} shutters={false} box />
          <path d="M47.7-19v-4.5h3.2v4.5z" fill={lit > 6 ? C.yellow : DARK_GLASS} stroke={C.brown} stroke-width="0.7" />
          {/* The horse has opinions about the wing. */}
          <path d="M29 0v-8a5.5 5 0 0 1 11 0v8z" fill={C.brown} />
          <path d="M30 0v-7.8a4.5 4.2 0 0 1 9 0V0z" fill={C.ink} />
          <path d="M30 0v-4h9v4z" fill={C.wood} />
          <Line d="M30-4h9M33-4v4M36-4v4" c={C.brownDark} w={0.6} />
          <path d="M33-4q-.3-3 1.5-4.6l.2-1.5 1 1q1.7.4 2 2.6l.9 2.3-1.5.6-1.5-1.2-.6 1.2z" fill={C.woodLight} />
          <path d="M33-4q-.3-3 1.5-4.6l.4.4q-1.2 1.7-.9 4.2z" fill={C.brownDark} />
          <Line d="M36.3-7.1h.01" w={0.7} />
        </g>
      )}

      {/* The house itself. */}
      <Chimney x={9} y={top - 6} h={size >= 1 ? 25 : 23} />
      <path d={`M-23 0V${size >= 1 ? -21 : top}H23V0z`} fill={C.cream} />
      <path d={`M16 0V${size >= 1 ? -21 : top}h7V0z`} fill={C.creamDark} />
      <path d="M-24 0v-3.3h48V0z" fill={C.stoneLight} />
      <path d="M16 0v-3.3h8V0z" fill={C.stone} />
      <path d="M-24 0v-3.3h48V0z" fill="url(#t-stones)" />
      <Line d={`M-22.3-3.3V${size >= 1 ? -21 : top}M-9.5-3.3V${size >= 1 ? -21 : top}M9.5-3.3V${size >= 1 ? -21 : top}M16-3.3V${size >= 1 ? -21 : top}M22.3-3.3V${size >= 1 ? -21 : top}`} c={C.brown} w={1.4} />
      {size === 0 && <Line d="M-22-21l5 5M-9.8-21l-5 5M9.8-21l4 4M-22-20.2h44" c={C.brown} w={1.2} />}
      {size >= 1 && (
        <>
          <path d={`M${-w} -21V${top}H${w}V-21z`} fill={C.cream} />
          <path d={`M17-21V${top}h${w - 17}V-21z`} fill={C.creamDark} />
          <Line d={`M${-w + 0.7}-21V${top}M-13.5-21V${top}M-4.5-21V${top}M4.5-21V${top}M17-21V${top}M${w - 0.7}-21V${top}M-24-22l6 -7M-13.8-34.5l-5 -6M4.8-22l-4.5 -5M17-34.5l-4 -6M13.5-22l3.3-4.5M-12.5-22l3.5-4.5`} c={C.brown} w={1.2} />
          <path d="M-26.5-23.5h53v4.3h-53z" fill={C.ink} />
          <path d="M17-23.5h9.5v4.3H17z" fill={C.ink} fill-opacity="0.4" />
          <text x="-3" y="-20.1" text-anchor="middle" font-size="3.5" font-weight="700" letter-spacing=".4" fill={C.yellow}>
            THE LEAKY FLAGON
          </text>
          <Casement x={-21.5} y={-34.5} w={5} h={6.5} lit={lit > 0} shutters={false} box />
          <Casement x={-11.7} y={-34.5} w={5} h={6.5} lit={lit > 1} shutters={false} box />
          <Casement x={6.7} y={-34.5} w={5} h={6.5} lit={lit > 2} shutters={false} box />
          <path d="M-2.3-27.5v-5a2.3 2.3 0 0 1 4.6 0v5z" fill={lit > 1 ? C.yellow : DARK_GLASS} stroke={C.brown} stroke-width="0.9" />
          <Line d="M0-27.5v-7.3M-2.3-31h4.6" c={C.brown} w={0.5} />
          <path d="M19-28v-5h3.4v5z" fill={lit > 2 ? C.yellowDark : DARK_GLASS} stroke={C.brown} stroke-width="0.7" />
        </>
      )}
      <Roof
        d={`M${-w - 6} ${top + 2}L${-w + 8} ${top - 23}H${w - 8}L${w + 6} ${top + 2}z`}
        dark={`M${w - 8} ${top - 23}L${w + 6} ${top + 2}H${w - 5}L${w - 14} ${top - 23}z`}
        color={C.red}
        shade={C.redDark}
      />
      <path d={`M${-w - 6.5} ${top + 1.3}H${w + 6.5}v1.6H${-w - 6.5}z`} fill={C.redDeep} />
      <Line d={`M${-w + 8} ${top - 23}H${w - 8}`} c={C.redDeep} w={1.7} />
      <Line d={`M${-w + 1} ${top - 9.5}l2-2.7M${-w + 9} ${top - 18}h3M${w - 13} ${top - 14}h2.5`} c={C.yellow} w={0.6} o={0.55} />
      <path d={`${scallop(-w + 1, top - 2, 4, 1.7, 7)}`} fill={C.leafDark} fill-opacity="0.85" />
      {size >= 1 && <Dormer x={size >= 2 ? -11 : -2} y={top - 4} lit={lit > 3} />}
      {size >= 2 && <Dormer x={6} y={top - 4} lit={lit > 5} />}
      {/* Rent-free, but nobody has raised it with her. */}
      <path d={`M${-w + 11} ${top - 23.5}q-.5-3.5 1.3-4.7l-.2-2.6 1 .9h1.2l1-.9-.1 2.7q1.9 1.5 1.4 4.6z`} fill={C.ink} />
      <Line d={`M${-w + 16} ${top - 24}q2.5 0 2-2.5M${-w + 12.5} ${top - 29.3}h.01M${-w + 14.2} ${top - 29.3}h.01`} w={0.9} />
      <Line d={`M${-w + 12.7} ${top - 29.3}h.01M${-w + 14.2} ${top - 29.3}h.01`} c={C.yellow} w={0.6} />
      {size < 4 && <Weathercock x={size >= 1 ? 3 : -2} y={top - 23} />}
      {size >= 4 && (
        <g transform={`translate(0 ${top - 22})`}>
          <path d="M-8 0v-14H8V0z" fill={C.cream} />
          <path d="M3.5 0v-14H8V0z" fill={C.creamDark} />
          <path d="M-9.5 0v-2.5h19V0zM-9.5-13.5V-16h19v2.5z" fill={C.brown} />
          <path d="M-4.5-2.5V-8a4.5 4.5 0 0 1 9 0v5.5z" fill={C.ink} />
          <path d="M-2.8-4.3q.8-1.4.8-3.4 0-2 2-2t2 2q0 2 .8 3.4z" fill={C.yellow} />
          <path d="M.6-9.7q1.4.3 1.4 2 0 2 .8 3.4H.8z" fill={C.yellowDark} />
          <circle cy="-3.9" r=".9" fill={C.yellowDark} />
          <path d="M-10-16q1.5-10 10-12.5Q8.5-26 10-16z" fill={C.yellow} />
          <path d="M0-28.5Q8.5-26 10-16H4.5Q4.5-24 0-28.5z" fill={C.yellowDark} />
          <Line d="M-5-16q.5-7.5 5-12M0-16v-12.5M5-16q-.5-7.5-5-12" c={C.woodDark} w={0.5} o={0.6} />
          <Weathercock x={0} y={-28} />
        </g>
      )}

      {/* Ground floor. */}
      <Casement x={-19} y={-15} w={6} h={7} lit shutters box />
      <Casement x={10.7} y={-14.5} w={4} h={6.5} lit shutters={false} box />
      <path d="M18-7.5v-5.5h3v5.5z" fill={C.yellowDark} stroke={C.brown} stroke-width="0.7" />
      <path d="M-8 0v-9.5a7.5 7.5 0 0 1 15 0V0z" fill={C.stone} />
      <path d="M-8 0v-9.5a7.5 7.5 0 0 1 15 0V0z" fill="url(#t-bricks)" />
      <path d="M-5.8 0v-9.3a5.3 5.3 0 0 1 10.6 0V0z" fill={C.ink} />
      <path d="M-5.8 0v-9.3q.7-4 4-5V0z" fill={C.wood} />
      <path d="M-5.8 0v-9.3q.7-4 4-5V0z" fill="url(#t-planks)" />
      <Line d="M-5.4-3h2.7M-5.4-9.5h2.7" c={C.ironDark} w={0.8} />
      <circle cx="-2.9" cy="-6" r=".7" fill={C.yellow} />
      <path d="M-1.8 0v-8.5L4.8-3v3z" fill="#fbd97e" fill-opacity="0.28" />
      <path d="M-9.5 0h18v1.8h-18.5zM-11 1.8h21v2h-21.5z" fill={C.stoneLight} />
      <Line d="M-9.5 1.8h18.3M-4 .3v1.3M2 .3v1.3M-7 2.2v1.4M0 2.2v1.4M5.5 2.2v1.4" w={0.45} o={0.35} />
      <Lantern x={-10} y={-14} />
      <Lantern x={8.7} y={-14} />

      {/* Ivy, holding the left corner up. */}
      <path d={`${scallop(-23.5, -5, 3, 4.5, 8)}${scallop(-24, -12.5, 2.3, 4, 7)}${scallop(-23, -16.7, 2.5, 2, 7)}`} fill={C.green} />
      <Line d={`${flecks(-23.5, -5, 2.3, 3.7, 8, 'q.5-.8 1 0')}${flecks(-24, -12.5, 1.7, 3.3, 6, 'q.5-.8 1 0')}${flecks(-23, -16.7, 1.8, 1.3, 4, 'q.5-.8 1 0')}`} c={C.greenLight} w={0.5} />

      {stage && (
        <g>
          <Line d="M-26-18.5Q-14-13.5 0-17.5 14-13.5 25-18.5" w={0.5} />
          {[[-21.5, -16.9], [-15.5, -15.6], [-9.5, -15.7], [-3.5, -16.7], [3, -16.7], [9, -15.7], [15, -15.6], [21, -17]].map(([x, y], i) => (
            <path key={x} d={`M${x! - 2.3} ${y}h4.6l-2.3 4.4z`} fill={[C.lilac, C.teal, C.yellow, C.red, C.green][i % 5]} />
          ))}
        </g>
      )}

      {/* The yard. */}
      {barrels >= 2 && <Barrel x={21.5} y={2} />}
      {barrels >= 3 && <Barrel x={28.5} y={2.5} />}
      {barrels >= 3 && <Barrel x={25} y={-4.5} s={0.94} />}
      {barrels >= 1 && <Barrel x={15} y={3.5} />}
      <g transform="translate(-18 4.5)">
        <Line d="M-5.5 0v-3.5M4.5 0v-3.5" c={C.woodDark} w={0.9} />
        <path d="M-7-4.5H6v1.5H-7zM-7-8.5H6v1.7H-7z" fill={C.woodLight} />
        <Line d="M-5.5-3v-5M4.5-3v-5" c={C.woodDark} w={0.7} />
      </g>
      {stew && (
        <g transform="translate(37 9)">
          <Shade w={4} h={6} />
          <Line d="M-5 0 0-9.5 5 0M0-9.5v3" c={C.ink} w={0.8} />
          <path d="M-3.7-5.5q-.5 4.7 3.7 4.7t3.7-4.7z" fill={C.iron} />
          <path d="M1.3-5.5h2.4q.5 4.7-3.7 4.7 1.7-1.5 1.3-4.7z" fill={C.ironDark} />
          <ellipse cy="-5.5" rx="3.9" ry="1" fill={C.orange} />
          <path d="M-2.5.7q.5-2 1.5-1.7.5-1.5 1.2-.2 1-1 1.3.3 1 0 1 1.6z" fill={C.red} />
        </g>
      )}

      {/* The sign, out where it can't be missed. */}
      <g transform="translate(-39 16)">
        <Shade w={1.5} h={20} />
        <path d="M-1.2.4v-25h2.4v25z" fill={C.woodDark} />
        <path d="M.2.4v-25h1v25z" fill={C.brownDark} />
        <Line d="M0-23h15.5M0-17.5l5.5-5.5" c={C.woodDark} w={1.4} />
        <Line d="M4.5-22.5v2M13-22.5v2" w={0.6} />
        <path d="M2-20.5h13.5v13.5q-6.7 3-13.5 0z" fill={C.red} />
        <path d="M3-19.5h11.5v11.8q-5.7 2.3-11.5 0z" fill={C.yellow} />
        <path d="M10-19.5h4.5v11.8q-2.2.9-4.5 1.2z" fill={C.yellowDark} />
        <g transform="translate(8.3 -13)" style={{ color: C.ink }}>
          <Emblem id="you" />
        </g>
        <Line d="M6.3-6.2q-.9 1.7 0 2.2t0-2.2" c={C.teal} w={0.9} />
      </g>
    </g>
  );
}
