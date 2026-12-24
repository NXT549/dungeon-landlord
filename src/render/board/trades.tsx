/** Where goods wait, change hands, set off, and get counted. */
import type { ComponentChildren } from 'preact';
import type { TownId } from '../../data/types';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { flecks, scallop } from '../art/strokes';
import type { WorksProps } from './homes';
import { At, BarnDoor, Barrel, Cask, Crate, Flag, Gable, Haystack, Pane, Roof, SNOW, SNOW_SHADE, Sack, Teeth, Wall } from './parts';
import { Shade } from './pieces';

// ---------------------------------------------------------------------------------------------
// The storehouse
// ---------------------------------------------------------------------------------------------

/** Room for a hundred more of everything, and one more mouse. */
export const Storehouse = ({ level }: WorksProps) => (
  <>
    <Shade w={21} h={28} />
    {level >= 3 && (
      <At x={-19} y={-2}>
        <Wall x={-8} w={12} h={9} side={4} c={C.wood} d={C.woodDark} print="planks" />
        <Roof l={-10} a={-5} b={4} r={9} e={-8.6} t={-16.5} c="#7b8a94" print="boards" side={3} />
        <BarnDoor x={-5.4} w={5.6} h={6} c={C.woodDark} />
      </At>
    )}
    {/* The long side, and the end with the doors in it. */}
    <Wall x={2} w={16} h={13} side={5} c={C.wood} d={C.woodDark} print="planks" />
    <Wall x={2} w={16} h={3} side={5} c={C.stoneLight} d={C.stoneDark} print="stones" />
    <Roof l={-4} a={-6.6} b={19} r={25.5} e={-12.4} t={-29.5} c="#8c5b3a" print="tiles" side={5} />
    <path d="M-16.5.3v-13L-6.6-28 3.3-12.7V.3z" fill={C.woodLight} />
    <path d="M-1.4.3v-19.6l4.7 6.6V.3z" fill={C.wood} fill-opacity="0.75" />
    <path d="M-16.5.3v-13L-6.6-28 3.3-12.7V.3z" fill="url(#t-planks)" />
    <Wall x={-16.5} w={19.8} h={3} c={C.stoneLight} print="stones" />
    <Line d="M-15.9-2.6v-10.4M2.7-2.6v-10.4M-16.5-13H3.3M-12-19.6h10.8" c={C.brown} w={1.1} />
    <Gable l={-19.4} m={-6.6} r={6.2} e={-11.2} t={-31} w={2.6} c="#6b4229" />
    <BarnDoor x={-12} w={10.8} h={10.4} c={C.redDark} />
    <path d="M-9.8-13.6v-5h6.4v5z" fill={C.brownDark} />
    <path d="M-9.2-14.2v-3.8h5.2v3.8z" fill={C.ink} />
    <Sack x={-7.6} y={-14.1} s={0.5} />
    {/* The hoist. Stand clear of it, and of whoever is working it. */}
    <path d="M-7.4-30h1.6v5.4h-1.6z" fill={C.brownDark} />
    <Line d="M-6.6-25.4h-7.2M-13.4-25.4v8.6" c={C.brownDark} w={1.1} />
    <Line d="M-13.4-24.6v7" c={C.creamDark} w={0.6} />
    <Crate x={-16} y={-13} w={5.4} h={4.4} />
    <Line d="M-13.4-17.4l-2.4 1.6M-13.4-17.4l2.4 1.6" c={C.creamDark} w={0.5} />
    <Pane x={6.6} y={-9.4} w={3} h={3} />
    <Pane x={13} y={-9.4} w={3} h={3} />
    {level >= 2 && (
      <>
        <path d="M7.4-19.8v-4.6l3.6-4 3.6 4v4.6z" fill={C.woodLight} />
        <path d="M9.2-20v-3.8h3.6v3.8z" fill={C.ink} />
        <Gable l={5.6} m={11} r={16.4} e={-23.4} t={-29.6} w={1.7} c="#6b4229" />
      </>
    )}
    {level >= 3 && (
      <>
        <Line d="M19-29.5v-5" c={C.ironDark} w={0.8} />
        <path d="M16-35.4h4l2-1.5 1.4 1.5-1.4 1.5-2-.9h-4z" fill={C.yellow} />
      </>
    )}
    <Barrel x={7} y={5.4} />
    <Barrel x={13.6} y={6} />
    <Cask x={20.6} y={5.6} r={3.2} />
    <Crate x={-26} y={5.4} w={7} h={5.4} />
    <Crate x={-23.6} y={-0.2} w={5.4} h={4.4} />
    <Sack x={-15.6} y={6} />
    <Sack x={-19.6} y={7.6} s={0.95} c="#eee0c0" />
    {level >= 2 && (
      <>
        <Barrel x={10.4} y={8.6} />
        <Crate x={22} y={1.4} w={5.6} h={4.6} />
      </>
    )}
    <Line d="M2.4 5.8 5 -1.6" c={C.woodLight} w={0.9} />
    <path d="M1 7.2l2.8.6.6-2.4-2.6-.8z" fill={C.ironLight} />
  </>
);

// ---------------------------------------------------------------------------------------------
// The market
// ---------------------------------------------------------------------------------------------

const Stall = ({ stripe, back = C.brownDark, children }: { stripe: string; back?: string; children: ComponentChildren }) => (
  <g>
    <Line d="M-11 0v-19M11 0v-19" c={C.woodDark} w={1.3} />
    <path d="M-10-8v-9h20v9z" fill={back} fill-opacity="0.55" />
    <path d="M-13 .3v-8h26v8z" fill={C.wood} />
    <path d="M7 .3v-8h6v8z" fill={C.woodDark} />
    <path d="M-13 .3v-8h26v8z" fill="url(#t-boards)" />
    <path d="M-14-8.5h28v1.7h-28z" fill={C.woodLight} />
    {children}
    <path d="M-15-17.5-11.5-25h23L15-17.5z" fill={C.paper} />
    <path d="M-15-17.5-11.5-25h3.3l-2.5 7.5zM-6.4-17.5-4.9-25h3.3l-.5 7.5zM2.1-17.5 1.6-25h3.3l1.5 7.5zM10.7-17.5 8.2-25h3.3L15-17.5z" fill={stripe} />
    <path d="M-15-17.7h4.3q0 2.5-2.15 2.5t-2.15-2.5zM-6.4-17.7h4.3q0 2.5-2.15 2.5t-2.15-2.5zM2.1-17.7h4.3q0 2.5-2.15 2.5t-2.15-2.5zM10.7-17.7h4.3q0 2.5-2.15 2.5t-2.15-2.5z" fill={stripe} />
    <path d="M-10.7-17.7h4.3q0 2.5-2.15 2.5t-2.15-2.5zM-2.1-17.7h4.2q0 2.5-2.1 2.5t-2.1-2.5zM6.4-17.7h4.3q0 2.5-2.15 2.5t-2.15-2.5z" fill={C.paper} />
    <path d="M11.5-25 15-17.5H9L7.5-25z" fill={C.ink} fill-opacity="0.18" />
    <g style={SNOW}>
      <path d="M-13.4-21.2-11.6-25.8h23.2l1.8 4.6q-1.8 1.4-3.2 0-1.8 1.8-3.4 0-1.6 1.8-3.4 0-1.6 1.8-3.4 0-1.6 1.8-3.4 0-1.6 1.8-3.4 0-1.6 1.6-3.2 0z" fill={C.paper} />
      <path d="M8-25.8h3.6l1.8 4.6q-1.4 1.2-3 .2z" fill={SNOW_SHADE} />
    </g>
  </g>
);

/** Buying cheap and selling dear, in the open air. Stalls go up as they're let. */
export const Market = ({ level }: WorksProps) => (
  <>
    <ellipse cy="1" rx="29" ry="10.6" fill={C.stoneLight} />
    <ellipse cy="1" rx="29" ry="10.6" fill="url(#t-stones)" />
    <ellipse cy="1" rx="29" ry="10.6" fill="none" stroke={C.stone} stroke-width="1" />
    {/* The cross, which prices are sworn on. */}
    <At x={0} y={-5}>
      <Shade w={6} h={22} />
      <path d="M-8.5.6v-2h17v2zM-6.5-1.4v-2h13v2zM-4.5-3.4v-2h9v2z" fill={C.stoneLight} />
      <path d="M4 .6v-2h4.5v2zM3-1.4v-2h3.5v2zM2-3.4v-2h2.5v2z" fill={C.stoneDark} />
      <path d="M-1.3-5.4v-16h2.6v16z" fill={C.stone} />
      <path d="M.3-5.4v-16h1v16z" fill={C.stoneDeep} />
      <path d="M-3.4-21.4h6.8v-3h-6.8z" fill={C.stoneLight} />
      <path d="M-4.4-24.4 0-29.4l4.4 5z" fill={C.teal} />
      <path d="M0-29.4l4.4 5H1.4z" fill={C.tealDark} />
      <Line d="M0-29.4v-4.4M-1.6-32.2h3.2" c={C.yellow} w={1} />
      <path d="M-2-23.6h1.4v1.6H-2zM.6-23.6H2v1.6H.6z" fill={C.ink} />
      <g style={SNOW}>
        <path d="M-3-26 0-30.2 3-26q-1 .9-1.8 0-1 1-2.2 0-1 .8-2 0z" fill={C.paper} />
      </g>
    </At>
    {level >= 3 && (
      <At x={19} y={-3.4} s={0.76}>
        <Shade w={13} h={17} />
        <Stall stripe={C.lilac}>
          {[[-8, C.red], [-3, C.teal], [2, C.yellow], [7, C.greenLight]].map(([x, c]) => (
            <g key={c}>
              <path d={`M${x} -8.5v-3.6h4.2v3.6z`} fill={String(c)} />
              <Line d={`M${x} -10.3h4.2`} c={C.paper} w={0.5} />
            </g>
          ))}
          <path d="M-9.4-16.8h4.6v3.6h-4.6zM4.6-16.8h4.6v3.6H4.6z" fill={C.pinkDark} />
        </Stall>
      </At>
    )}
    {level >= 2 && (
      <At x={-19} y={-1.4} s={0.8}>
        <Shade w={13} h={17} />
        <Stall stripe={C.teal}>
          <Line d="M-7-16.6v2.6M-3-16.6v2.6M1-16.6v2.6M5-16.6v2.6" w={0.4} />
          <path d="M-7-14q1.4 1.6 0 4-1.4-2.4 0-4zM-3-14q1.4 1.6 0 4-1.4-2.4 0-4zM1-14q1.4 1.6 0 4-1.4-2.4 0-4zM5-14q1.4 1.6 0 4-1.4-2.4 0-4z" fill={C.ironLight} />
          <path d="M-9-8.6l1.2-1.7h3.4l1.2 1.7zM-1.6-8.6l1.2-1.7H3l1.2 1.7zM5.6-8.6l1.2-1.7h3l1.2 1.7z" fill={C.iron} />
        </Stall>
      </At>
    )}
    <At x={2} y={7}>
      <Shade w={13} h={20} />
      <Stall stripe={C.red}>
        <Line d="M-8.5-16.5v2.5M-5.5-16.5v2.5M6-16.5v2.3" w={0.4} />
        <path d="M-9.5-14q1-.6 2 0v3.5q-1 .8-2 0zM-6.5-14q1-.6 2 0v3.5q-1 .8-2 0z" fill={C.redDark} />
        <path d="M4-14.2h4l-.7 1.7h-2.6z" fill={C.iron} />
        <Line d={flecks(-8.5, -9.7, 2.7, 1, 6, 'h.01')} c={C.red} w={2.2} />
        <Line d={flecks(-2.3, -9.7, 2.4, 1, 5, 'h.01')} c={C.yellow} w={2.2} />
        <Line d={flecks(3.7, -9.7, 2.4, 1, 5, 'h.01')} c={C.green} w={2.3} />
        <Line d="M8-9l1.5-2M9.3-9l1.3-2.2M10.5-9l1.2-1.9" c={C.orange} w={1.2} />
      </Stall>
      <path d="M-9.6-5.4h5v3h-5z" fill={C.paper} transform="rotate(-4 -7 -4)" />
      <Line d="M-8.6-3.4v-1.2M-7.4-3.5l.8-1.2M-6-3.6v-1.2" w={0.5} />
    </At>
    <Crate x={-20} y={9.4} w={6.6} h={4.6} />
    <Line d={flecks(-16.7, 4.4, 2.6, 0.9, 6, 'h.01')} c={C.leaf} w={2.3} />
    <Barrel x={21.4} y={8} s={0.85} />
    <Sack x={-23.6} y={7.6} s={0.8} />
  </>
);

// ---------------------------------------------------------------------------------------------
// The caravan yard
// ---------------------------------------------------------------------------------------------

/** A mule. Do not discuss Merrowport in front of it. */
export const Mule = ({ x, y, s = 1, flip = false, pack = false }: { x: number; y: number; s?: number; flip?: boolean; pack?: boolean }) => (
  <At x={x} y={y} s={s} flip={flip}>
    <path d="M-5.6.4h11l3-1.4h-11z" fill={C.ink} fill-opacity="0.2" />
    <Line d="M-4.4-3.4V.2M-2.8-3.4V.2M2.4-3.4V.2M4-3.4V.2" c={C.brownDark} w={1.05} />
    <path d="M-5.4-8q5-1.2 9.8-.2 1.4 2.8 0 5.4H-4.6q-1.6-2.4-.8-5.2z" fill="#94795f" />
    <path d="M1-8.7q1.8 0 3.4.5 1.4 2.8 0 5.4H.6q1.8-3 .4-5.9z" fill="#6f5846" />
    <path d="M3-7.8 6-12.6l2 .6 2.8 2.4-.6 1.6-2.8-.3-2 3.4z" fill="#94795f" />
    <path d="M8.8-10.2l2 .6-.6 1.6-1.8-.2z" fill={C.creamDark} />
    <path d="M6-12.4l-.5-3.2 1.4 1.6.9-2 .4 3.8z" fill="#6f5846" />
    <Line d="M8-10.8h.01" c={C.ink} w={0.8} />
    <Line d="M3-8.2 6-12.8M-5.4-7.6q-1.8 1.4-1.2 4M7-9l3.2.6" c={C.ink} w={0.6} />
    {pack && (
      <>
        <path d="M-3-9.4h5v4.6h-5z" fill={C.red} />
        <path d="M.6-9.4H2v4.6H.6z" fill={C.redDark} />
        <path d="M-3.6-11.6q3-1.6 6 0v2.4h-6z" fill={C.creamDark} />
        <Line d="M-.6-12v7.6" c={C.brown} w={0.5} />
      </>
    )}
  </At>
);

/** What each town paints its wagons with. */
export const STRIPES: Record<TownId, string> = { ashby: C.leaf, cragfast: C.orange, wether: C.green, merrowport: C.pinkDark };

/** A wagon under canvas. Faces right, like everyone with somewhere to be. */
export const Wagon = ({ x = 0, y = 0, s = 1, flip = false, stripe = C.red }: { x?: number; y?: number; s?: number; flip?: boolean; stripe?: string }) => (
  <At x={x} y={y} s={s} flip={flip}>
    <Line d="M9-4.4l7 1.4" c={C.woodDark} w={1} />
    <path d="M-10-9.4h20l-1.4 5.6H-8.8z" fill={C.wood} />
    <path d="M4.4-9.4H10l-1.4 5.6H4z" fill={C.woodDark} />
    <path d="M-10-9.4h20l-1.4 5.6H-8.8z" fill="url(#t-boards)" />
    <path d="M-10.6-9.2q-.8-8.8 2.4-10.6h16q3.4 1.8 2.8 10.6z" fill={C.cream} />
    <path d="M4.6-19.8h3.2q3.4 1.8 2.8 10.6H6Q7-16.4 4.6-19.8z" fill={C.creamDark} />
    <path d="M-5.6-9.2q-.8-7.6.8-10.6h3Q-3-15.4-2.4-9.2zM2-9.2q-.4-7 .4-10.6h2.2q.6 4 .4 10.6z" fill={stripe} />
    <Line d="M-8-18.4q-1.6 3-1.4 9M-4.8-19.8q-1.6 4-.8 10.6M.2-19.8v10.6M6.6-19.6q1.8 4 1.2 10.4" c={C.creamDeep} w={0.45} />
    <Line d="M-10.6-9.3h21.2" c={C.brownDark} w={0.9} />
    {[-5.6, 5.4].map((wheel) => (
      <g key={wheel}>
        <circle cx={wheel} cy="-3" r="3.4" fill={C.brownDark} />
        <circle cx={wheel} cy="-3" r="2.4" fill={C.woodLight} />
        <Line d={`M${wheel} -5.4v4.8M${wheel - 2.4} -3h4.8M${wheel - 1.7} -4.7l3.4 3.4M${wheel + 1.7} -4.7l-3.4 3.4`} c={C.brownDark} w={0.6} />
        <circle cx={wheel} cy="-3" r="0.9" fill={C.ironDark} />
      </g>
    ))}
    <g style={SNOW}>
      <path d="M-9.4-16.8q.4-2.6 1.4-3.8h15.8q1.2 1 1.7 3.4-1.8 1.4-3.2 0-1.8 1.8-3.4.2-1.6 1.8-3.4 0-1.6 1.8-3.2 0-1.6 1.6-3.2.2-1.2 1-2.5 0z" fill={C.paper} />
    </g>
  </At>
);

/** Two drivers, one road, and a list of things to bring back. */
export const Yard = ({ level }: WorksProps) => (
  <>
    <path d="M-29 9.6-24-7H24l5 16.6z" fill="#d6b98a" />
    <path d="M-29 9.6-24-7H24l5 16.6z" fill="url(#t-dots)" />
    <Line d="M-14 8.4Q-10 2-9-5M-10.6 8.6Q-7 2.4-6.4-5M6 9q3-6 14-7M8.6 9.4q3-5 13-5.4" c="#b98e5c" w={0.7} />
    {/* Stables along the back. */}
    <At x={3} y={-7}>
      <Shade w={20} h={16} />
      <Wall x={-20} w={34} h={9.5} side={7} c="#e9d3a6" d={C.creamDeep} />
      <Line d="M-19.4.3v-9M-9.4.3v-9M1.2.3v-9M13.6.3v-9M20.4.3v-9M-20-6.6h2" c={C.brown} w={1.1} />
      {[-17.6, -7, 3.6].map((x, i) => (
        <g key={x}>
          <path d={`M${x} .3v-7h6.6v7z`} fill={C.ink} />
          <path d={`M${x} .3v-3.4h6.6v3.4z`} fill={C.greenDark} />
          <Line d={`M${x} .3l3.3-3.4 3.3 3.4M${x} -3.1h6.6`} c={C.greenLight} w={0.6} />
          {i !== 1 && (
            <>
              <path d={`M${x + 1.4} -3.2l.8-3.4 1.6.2 1.8 2-.8 1.2z`} fill="#94795f" />
              <path d={`M${x + 2.2} -6.4l-.2-1.8.9 1 .6-1.1.2 2z`} fill="#6f5846" />
              <Line d={`M${x + 3.4} -5.2h.01`} c={C.paper} w={0.6} />
            </>
          )}
        </g>
      ))}
      <Roof l={-23} a={-17} b={17} r={24} e={-9} t={-19.5} c="#c8622f" side={5} />
      {level >= 3 && (
        <>
          <path d="M-3.4-19.4v-6.6h7v6.6z" fill="#e9d3a6" />
          <path d="M1.4-19.4v-6.6h2.2v6.6z" fill={C.creamDeep} />
          <circle cx="-.4" cy="-22.8" r="2" fill={C.paper} />
          <Line d="M-.4-24.2v1.4l1 .7" w={0.5} />
          <path d="M-4.8-25.8.1-31.4l4.9 5.6z" fill="#a5431f" />
          <path d="M.1-31.4l4.9 5.6H1.6z" fill={C.ink} fill-opacity="0.3" />
          <Line d="M.1-31.4v-3M-1.6-33.6h3.6l1-1" c={C.yellow} w={0.8} />
        </>
      )}
    </At>
    <Haystack x={-24} y={-3} s={0.7} />
    {level >= 2 && <Wagon x={18} y={-0.6} s={0.78} stripe={C.teal} flip />}
    <Wagon x={-7} y={6.4} s={0.95} />
    <Mule x={13.4} y={7.4} />
    {/* A wheel, waiting for somebody to say it's mended. */}
    <circle cx="25" cy="4.6" r="4" fill={C.brownDark} />
    <circle cx="25" cy="4.6" r="2.9" fill="#d6b98a" />
    <Line d="M25 1.7v5.8M22.1 4.6h5.8M23 2.6l4 4M27 2.6l-4 4" c={C.brownDark} w={0.8} />
    <Barrel x={-24.6} y={7} s={0.85} />
    <Sack x={-20} y={8.4} s={0.8} />
    {/* The gate, with a horseshoe for the insurance. */}
    <Line d="M-29 10.6V-3" c={C.woodDark} w={1.6} />
    <Flag x={-29} y={-2} h={6} w={8} c={C.teal} d={C.tealDark} />
  </>
);

// ---------------------------------------------------------------------------------------------
// The counting house
// ---------------------------------------------------------------------------------------------

/** Interest is a quarter lower, and the ceilings are a good deal higher. */
export const Counting = (_: WorksProps) => (
  <>
    <Shade w={20} h={28} />
    <Wall x={-17} y={-20} w={27} h={7} side={7} c={C.creamDark} d={C.creamDeep} />
    <Teeth x={-17.6} y={-26.8} w={35} n={8} c={C.cream} d={C.creamDeep} />
    <path d="M-22 .6h44v3h-44zM-20.4-2.4h40.8v3h-40.8z" fill={C.stoneLight} />
    <path d="M14.6.6H22v3h-7.4zM13.4-2.4h7v3h-7z" fill={C.stoneDark} />
    <Line d="M-22 .6h44" o={0.3} />
    <path d="M-17.6-2.4V-19h35v16.6z" fill={C.creamDark} />
    <path d="M11.4-2.4V-19h6v16.6z" fill={C.creamDeep} />
    <path d="M-5.6-2.4V-12.6a5.6 5 0 0 1 11.2 0v10.2z" fill={C.ink} />
    <path d="M-4.6-2.4v-10a4.6 4 0 0 1 9.2 0v10z" fill={C.greenDark} />
    <path d="M0-2.4v-14a4.6 4 0 0 1 4.6 4v10z" fill={C.ink} fill-opacity="0.3" />
    <Line d="M0-2.4v-14M-3.6-11h2.4v3h-2.4zM1.2-11h2.4v3H1.2zM-3.6-6.6h2.4v3h-2.4zM1.2-6.6h2.4v3H1.2z" c={C.yellow} w={0.55} />
    <Line d="M-.8-7.6h.01M.8-7.6h.01" c={C.yellow} w={1.3} />
    {[-16.8, -10, 6.8, 13.6].map((x) => (
      <g key={x}>
        <path d={`M${x} -4V-17.6h3.2V-4z`} fill={C.paper} />
        <path d={`M${x + 2.1} -4V-17.6h1.1V-4zM${x - 0.7} -2.4h4.6v-1.8h-4.6zM${x - 0.7} -17.6h4.6v-1.6h-4.6z`} fill={C.stone} />
        <Line d={`M${x + 0.8} -4.6v-12.4M${x + 1.6} -4.6v-12.4`} c={C.creamDeep} w={0.35} />
      </g>
    ))}
    <path d="M-20-19h40v-3.4h-40z" fill={C.cream} />
    <path d="M12.6-19H20v-3.4h-7.4z" fill={C.creamDark} />
    <Line d={Array.from({ length: 15 }, (_x, i) => `M${-18 + i * 2.6} -20h.01`).join('')} c={C.creamDeep} w={1.1} />
    <path d="M-22-22.2 0-34.4l22 12.2z" fill={C.yellow} />
    <path d="M0-34.4l22 12.2H7z" fill={C.yellowDark} />
    <path d="M-15.6-23.4 0-32l15.6 8.6z" fill={C.cream} />
    <g style={SNOW}>
      <path d="M-20.6-23.2 0-35.2l20.6 12-4-.8L0-33.2-16.6-24z" fill={C.paper} />
    </g>
    {/* The scales. They come down on somebody's side. */}
    <Line d="M0-30v5.4M-5.4-28.4l10.8.8M-5.4-28.4l-1.6 2.8M-5.4-28.4l1.6 2.8M5.4-27.6l-1.6 2.8M5.4-27.6 7-24.8" c={C.woodDark} w={0.65} />
    <path d="M-7.6-25.6h4.4q-.4 1.4-2.2 1.4t-2.2-1.4zM3.2-24.8h4.4q-.4 1.2-2.2 1.2t-2.2-1.2z" fill={C.yellowDark} />
    <path d="M-6.4-26.4h2v.9h-2z" fill={C.red} />
    <Line d="M0-34.4v-9" w={0.9} />
    <path d="M0-43.4q3-1.1 5.6 0t5.6 0l-1.6 2.8 1.6 2.8q-2.8 1.1-5.6 0T0-37.8z" fill={C.green} />
    <path d="M5.6-43.4q2.8 1.1 5.6 0l-1.6 2.8 1.6 2.8q-2.8 1.1-5.6 0z" fill={C.greenDark} />
    <circle cx="4.6" cy="-40.6" r="1.4" fill={C.yellow} />
    {/* Small change. */}
    <At x={-14.6} y={6.6}>
      <path d="M-5 .4q-.8-5 2-6.6l-1-1.8h5l-1 1.8q2.8 1.6 2 6.6-3.6 1-7 0z" fill={C.creamDark} />
      <path d="M-.4-6.2q2.4 1.6 1.6 6.6l.8 0q.8-5-2-6.6z" fill={C.creamDeep} />
      <Line d="M-2.4-3.8v3M-3.4-3h2M-3.4-1.6h2" c={C.brownDark} w={0.6} />
    </At>
    <g fill={C.yellow}>
      <path d="M-9.4 7v-3.6h4.6V7zM-9 3.4V.4h4v3z" />
      <path d="M-6 7v-3.6h1.2V7zM-6 3.4v-3h1v3z" fill={C.yellowDark} />
      <path d="M8.4 6.8V1.4h4.6v5.4z" />
      <path d="M11.6 6.8V1.4H13v5.4z" fill={C.yellowDark} />
      <path d="M14.2 7.4V4.6h4.6v2.8z" />
      <path d="M17.4 7.4V4.6h1.4v2.8z" fill={C.yellowDark} />
      <Line d="M-9.4 5.8h4.6M-9.4 4.6h4.6M-9 2.2h4M8.4 5.2H13M8.4 3.6H13M14.2 6h4.6" c={C.woodDark} w={0.45} o={0.6} />
    </g>
    <path d={`${scallop(-24.6, 0.6, 2.4, 2.6, 7)}${scallop(24.6, 0.6, 2.4, 2.6, 7)}`} fill={C.green} />
    <path d="M-26.6 3.8l.6-2.6h2.8l.6 2.6zM22.6 3.8l.6-2.6H26l.6 2.6z" fill={C.redDark} />
  </>
);
