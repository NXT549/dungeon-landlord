/** The four shops, the guild hall and the dungeon's front door, each drawn around its own step at 0,0. */
import type { ComponentChildren } from 'preact';
import { BUSINESSES } from '../../data';
import { Line, Panes } from '../art/Line';
import { C } from '../art/palette';
import { flecks, scallop } from '../art/strokes';
import { Piece, Shade } from './pieces';

/** A name plate, as printed on the board. */
export const Plate = ({ w, text }: { w: number; text: string }) => (
  <g>
    <path d={`M${-w / 2 + 1.2}-4.7h${w}v11.5h${-w}z`} fill={C.ink} fill-opacity="0.25" />
    <path d={`M${-w / 2}-6h${w}v11.5h${-w}z`} fill={C.ink} />
    <path d={`M${-w / 2 + 1.2}-4.8h${w - 2.4}v9.1h${2.4 - w}z`} fill="none" stroke={C.yellow} stroke-width="0.5" />
    <text y="2.5" text-anchor="middle" font-size="7.5" font-weight="700" fill={C.paper}>
      {text}
    </text>
  </g>
);

/** The board that goes up on anything without a tenant. */
const ToLet = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <Shade w={4} h={9} />
    <path d="M-.7.3v-13h1.4v13z" fill={C.woodDark} />
    <path d="M-10-14.5h20v8h-20z" fill={C.red} />
    <path d="M-9-13.5h18v6h-18z" fill={C.cream} />
    <text y="-8.9" text-anchor="middle" font-size="4.4" font-weight="800" fill={C.redDark}>
      TO LET
    </text>
  </g>
);

// ---------------------------------------------------------------------------------------------
// Shops. `tier` is 0 to 2: a business with ten looks busier than one, and fifty busier still.
// ---------------------------------------------------------------------------------------------

const Stall = ({ stripe, children }: { stripe: string; children: ComponentChildren }) => (
  <g>
    <Line d="M-11 0v-19M11 0v-19" c={C.woodDark} w={1.3} />
    <path d="M-10-8v-9h20v9z" fill={C.brownDark} fill-opacity="0.55" />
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
  </g>
);

const Market = ({ tier }: { tier: number }) => (
  <>
    {tier >= 2 && (
      <g transform="translate(27 -1.5) scale(.82)">
        <Shade w={13} h={17} />
        <Stall stripe={C.lilac}>
          <path d="M-9.5-8.5q0-3.5 2.5-3.5t2.5 3.5zM-3-8.5q0-3.5 2.5-3.5T2-8.5zM3.5-8.5q0-3.5 2.5-3.5t2.5 3.5z" fill={C.yellowLight} />
        </Stall>
      </g>
    )}
    <Shade w={13} h={22} />
    <Stall stripe={C.red}>
      <Line d="M-8.5-16.5v2.5M-5.5-16.5v2.5M6-16.5v2.3" w={0.4} />
      <path d="M-9.5-14q1-.6 2 0v3.5q-1 .8-2 0zM-6.5-14q1-.6 2 0v3.5q-1 .8-2 0z" fill={C.redDark} />
      <path d="M4-14.2h4l-.7 1.7h-2.6z" fill={C.iron} />
      <Line d={flecks(-8.5, -9.7, 2.7, 1, 6, 'h.01')} c={C.red} w={2.2} />
      <Line d={flecks(-2.3, -9.7, 2.4, 1, 5, 'h.01')} c={C.yellow} w={2.2} />
      <Line d={flecks(3.7, -9.7, 2.4, 1, 5, 'h.01')} c={C.green} w={2.3} />
      <Line d="M8-9l1.5-2M9.3-9l1.3-2.2M10.5-9l1.2-1.9" c={C.orange} w={1.2} />
    </Stall>
    <path d="M-20 3v-5h6.5v5z" fill={C.woodLight} />
    <path d="M-15.5 3v-5h2v5z" fill={C.wood} />
    <Line d="M-20 .5h6.5" c={C.woodDark} />
    <Line d={flecks(-16.7, -2.7, 2.3, 0.8, 5, 'h.01')} c={C.leaf} w={2.1} />
    {/* The boot. Reduced again. */}
    <path d="M14.5 3.5v-5.5h3v3.3l2.7 1v1.2z" fill={C.brown} />
    <path d="M14.3 3.5h6v.8h-6z" fill={C.ink} />
    <path d="M12.5-4.3l5.5-1.2 1 2-5.6 1.2z" fill={C.cream} />
    {tier >= 1 && (
      <g transform="translate(-24 4) scale(.8)">
        <path d="M-8 0h12l2-5H-9z" fill={C.green} />
        <path d="M0 0h4l2-5H1.5z" fill={C.greenDark} />
        <Line d={flecks(-1.5, -6, 5.5, 1.4, 9, 'h.01')} c={C.orange} w={2.7} />
        <Line d="M-9-5l-4-1.5" c={C.woodDark} w={0.9} />
        <circle cx="-4" cy="1.5" r="2.7" fill={C.brownDark} />
        <circle cx="-4" cy="1.5" r="1" fill={C.woodLight} />
      </g>
    )}
  </>
);

const Smithy = ({ tier }: { tier: number }) => (
  <>
    <Shade w={14} h={24} />
    <path d="M6-17v-13h7v14z" fill={C.stoneDark} />
    <path d="M10.5-17v-13H13v14z" fill={C.stoneDeep} />
    <path d="M6-17v-13h7v14z" fill="url(#t-bricks)" />
    <path d="M5-30.5h9v2H5z" fill={C.ironDark} />
    {tier >= 2 && (
      <>
        <path d="M-9.5-17v-9h5v10z" fill={C.stoneDark} />
        <path d="M-9.5-17v-9h5v10z" fill="url(#t-bricks)" />
        <path d="M-10.3-26.5h6.6v1.7h-6.6z" fill={C.ironDark} />
      </>
    )}
    <path d="M-15 .3v-14h30v14z" fill={C.stoneLight} />
    <path d="M9 .3v-14h6v14z" fill={C.stoneDark} />
    <path d="M-15 .3v-14h30v14z" fill="url(#t-stones)" />
    <path d="M-17.5-13-10.5-22.5h20L17.5-13z" fill={C.iron} />
    <path d="M9.5-22.5 17.5-13h-8l-4.5-9.5z" fill={C.ironDark} />
    <path d="M-17.5-13-10.5-22.5h20L17.5-13z" fill="url(#t-tiles)" />
    <path d="M-18-13.5h36v1.4h-36z" fill={C.brownDark} />
    <path d="M-12.5.3v-7.5a6 5 0 0 1 12 0V.3z" fill={C.ink} />
    <path d="M-10.5.3v-6h8v6z" fill={C.redDark} />
    <path d="M-9.5.3Q-10.5-4-8-5.5q-.2 1.7 1 1.5-.5-2.3 1-4 .1 2.3 1.3 3Q-3.5-6-3.7-7-2 -4-3.3.3z" fill={C.orange} />
    <path d="M-8 .3q-.7-2.5.7-3.3.2 1.2 1 1 0-1.3.7-2 .7 2.3.3 4.3z" fill={C.yellowLight} />
    <Panes d="M3-5v-4.5h4.5V-5z" c={C.orange} />
    <Line d="M5.25-5v-4.5M3-7.3h4.5" c={C.brown} />
    {/* Work in progress. */}
    <Line d="M11 .5 12.5-9M14.5.7 14.3-8.5" c={C.ironLight} w={1.1} />
    <Line d="M10.8-7.3l3.2.4M12.7-6.8h3.2" c={C.yellow} w={0.8} />
    <path d="M-4 7.5v-3h6v3z" fill={C.wood} />
    <path d="M-4 7.5v-3h6v3z" fill="url(#t-planks)" />
    <path d="M-6.5 0h11.7q-.3 2-2.8 2.5l-.4 1.5 1 .7h-7l1.2-.8-.2-1.3Q-6 2.3-6.5 0z" fill={C.ironDark} />
    <Line d="M-6 .4H4.5" c={C.ironLight} w={0.6} />
    <Line d="M0-1.3 4.5-4.5" c={C.woodLight} w={0.9} />
    <path d="M-2.2-1l1.6-2.2 1.9 1.3-1.6 2.2z" fill={C.ironLight} />
    <path d="M-19 5v-6q2.7-.9 5.4 0v6q-2.7.8-5.4 0z" fill={C.teal} />
    <path d="M-18.5-1q2.2-.7 4.4 0-2.2.8-4.4 0z" fill={C.sky} />
    <Line d="M-19 1h5.4M-19 3.3h5.4" c={C.ironDark} w={0.6} />
    {tier >= 1 && (
      <g transform="translate(17.5 5)">
        <Line d="M-5 0v-7M5 0v-7M-5-6H5M-5-2.5H5" c={C.woodDark} w={0.9} />
        <Line d="M-3-1v-9M0-1v-9M3-1v-9" c={C.ironLight} w={0.8} />
        <Line d="M-4.2-7.5h2.4M-1.2-7.5h2.4M1.8-7.5h2.4" c={C.yellow} w={0.7} />
      </g>
    )}
  </>
);

const Bottle = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <path d={`M${x - 0.5} ${y - 3.2}h1v1l.7.8v1.4h-2.4v-1.4l.7-.8z`} fill={c} />
);

const Apothecary = ({ tier }: { tier: number }) => (
  <>
    <Shade w={11} h={30} />
    <path d="M-11 .3v-12h22v12z" fill={C.cream} />
    <path d="M6 .3v-12h5v12z" fill={C.creamDark} />
    <path d="M-12.5-11.5V-22h25v10.5z" fill={C.cream} />
    <path d="M7-11.5V-22h5.5v10.5z" fill={C.creamDark} />
    <Line d="M-11.8-11.8V-22M-4-11.8V-22M4-11.8V-22M11.8-11.8V-22M-11-13l6-7M11-13l-6-7M-10.3.3V-11M6 .3V-11M10.3.3V-11" c={C.greenDark} w={1.1} />
    <path d="M-13.3-12.5h26.6v1.8h-26.6z" fill={C.greenDark} />
    <path d="M-16-21-4-37.5 1.5-42l3.5 5L16-21z" fill={C.green} />
    <path d="M1.5-42l3.5 5L16-21H6.5L2-34z" fill={C.greenDark} />
    <path d="M-16-21-4-37.5 1.5-42l3.5 5L16-21z" fill="url(#t-tiles)" />
    <path d="M-4.5-22.5v-5L-1-31l3.5 3.5v5z" fill={C.cream} />
    <path d="M-2.7-23.5v-3.3a1.7 1.7 0 0 1 3.4 0v3.3z" fill={C.yellow} stroke={C.brown} stroke-width="0.6" />
    <Panes d="M-2.7-14v-5h5.4v5z" />
    <Line d="M0-14v-5M-2.7-16.5h5.4" c={C.brown} />
    {/* The window display. Do not lick the window display. */}
    <path d="M-9.5-1.5v-7.5H1v7.5z" fill="#fbe9bd" stroke={C.greenDark} stroke-width="1" />
    <Line d="M-9.3-5h10" c={C.wood} w={0.7} />
    <Bottle x={-7.5} y={-5.3} c={C.red} />
    <Bottle x={-4.5} y={-5.3} c={C.teal} />
    <Bottle x={-1.5} y={-5.3} c={C.lilac} />
    <Bottle x={-6} y={-1.7} c={C.green} />
    <Bottle x={-3} y={-1.7} c={C.orange} />
    <Bottle x={-0.3} y={-1.7} c={C.pink} />
    <path d="M-10.5-9.5h12.5l1 2.5h-14.5z" fill={C.teal} />
    <Line d="M-8.5-9.5l-.6 2.5M-5.5-9.5l-.3 2.5M-2.5-9.5l0 2.5M.5-9.5l.5 2.5" c={C.paper} w={0.9} />
    <path d="M3 .3v-7a1.7 1.7 0 0 1 3.4 0v7z" fill={C.greenDark} />
    <circle cx="5.6" cy="-3.3" r=".4" fill={C.yellow} />
    {/* The sign. */}
    <Line d="M12-15.5h6.5M17-15.5v1.3" w={0.8} />
    <circle cx="17" cy="-10.3" r="4" fill={C.paper} />
    <path d="M15.9-13h2.2v1.6h1.6v2.2h-1.6v1.6h-2.2v-1.6h-1.6v-2.2h1.6z" fill={C.green} />
    {/* Herbs, drying or giving up. */}
    <Line d="M-12.5-10.5h-5M-16.5-10.5v1.5M-14.3-10.5v1.5" w={0.6} />
    <path d="M-17.7-9h2.4l-.5 4-.7.8-.7-.8zM-15.5-9h2.4l-.5 3.3-.7.8-.7-.8z" fill={C.leaf} />
    <path d="M-16.5 2.5q-3-3.5-.5-7 3.5 2.5 1.5 7zM12 3l1-4.5h5L19 3z" fill={C.orangeDark} fill-opacity="1" />
    <path d={scallop(15.5, -3.3, 4, 2.7, 8)} fill={C.leafDark} />
    <Line d="M14-4.5h.01M16-5h.01M17.5-3.5h.01M15.3-3h.01" c={C.lilacLight} w={1.2} />
    <path d="M-19-1.3q2-4 4-.5 0 3-1.5 4.3-2.3-1-2.5-3.8z" fill={C.orange} />
    {tier >= 1 && (
      <g transform="translate(25 0)">
        <path d="M-6 .5v-7L0-10.5l6 4v7z" fill={C.sky} />
        <path d="M2 .5v-9.7l4 2.7v7z" fill={C.tealLight} />
        <Line d="M-6 .5v-7L0-10.5l6 4v7zM-2 .5v-9.7M2 .5v-9.7M-6-3H6" c={C.paper} w={0.8} />
        <path d="M-4.5.3q.5-3 1.5-3t1 3zM-1 .3q.5-4 1.3-4t1 4zM3 .3q.5-3 1.3-3t1 3z" fill={C.green} />
      </g>
    )}
    {tier >= 2 && (
      <g transform="translate(-22 1.5)">
        <path d="M-3.5.5q-.5-4.5 0-5.5h7q.5 1 0 5.5z" fill={C.iron} />
        <ellipse cy="-5" rx="3.7" ry="1.1" fill={C.lilac} />
        <Line d="M-1-7q-1.2-1.7 0-3.3t0-3.3M1.7-7q-1-1.5 0-3" c={C.lilacLight} w={0.9} />
      </g>
    )}
  </>
);

const Bank = ({ tier }: { tier: number }) => (
  <>
    <Shade w={16} h={23} />
    <path d="M-18 .3h36v2.5h-36zM-16.5-2.2h33V.3h-33z" fill={C.stoneLight} />
    <path d="M12 .3h6v2.5h-6zM11-2.2h5.5V.3H11z" fill={C.stoneDark} />
    <Line d="M-18 .3h36" o={0.3} />
    <path d="M-14.5-2.2V-16h29v13.8z" fill={C.creamDark} />
    <path d="M9.5-2.2V-16h5v13.8z" fill={C.creamDeep} />
    <path d="M-5-2.2V-12a5 4.5 0 0 1 10 0v9.8z" fill={C.ink} />
    <circle cx="-1.7" cy="-9" r=".9" fill={C.yellow} />
    <circle cx="1.7" cy="-9" r=".9" fill={C.yellow} />
    <path d="M-3.5-2.2q.5-2.5 2-2 .7-1.5 2-.3 1.7-.7 2.5 2.3z" fill={C.yellow} />
    <Line d="M-2.3-2.7h.01M-.5-3.3h.01M1.2-2.7h.01" c={C.yellowDark} w={0.9} />
    {[-13.8, -8.3, 5.7, 11.2].map((x) => (
      <g key={x}>
        <path d={`M${x} -3.5V-15h2.7v11.5z`} fill={C.paper} />
        <path d={`M${x + 1.7} -3.5V-15h1v11.5zM${x - 0.6} -2.2h3.9v-1.5h-3.9zM${x - 0.6} -15h3.9v-1.4h-3.9z`} fill={C.stone} />
        <Line d={`M${x + 0.7} -4v-10.5`} c={C.creamDeep} w={0.35} />
      </g>
    ))}
    <path d="M-17-16.3h34v-2.9h-34z" fill={C.cream} />
    <path d="M10.5-16.3H17v-2.9h-6.5z" fill={C.creamDark} />
    <Line d="M-15.5-17h.01M-13-17h.01M-10.5-17h.01M-8-17h.01M-5.5-17h.01M-3-17h.01M-.5-17h.01M2-17h.01M4.5-17h.01M7-17h.01M9.5-17h.01M12-17h.01M14.5-17h.01" c={C.creamDeep} w={1} />
    <path d="M-18.5-19 0-29.5 18.5-19z" fill={C.yellow} />
    <path d="M0-29.5 18.5-19H6z" fill={C.yellowDark} />
    <path d="M-13-20 0-27.3 13-20z" fill={C.cream} />
    <circle cy="-22.7" r="2.3" fill={C.yellow} />
    <path d="M-.4-24.2h.8v3h-.8z" fill={C.ink} />
    <path d="M-10-20.5l4-1.7 2 1.7zM10-20.5l-4-1.7-2 1.7z" fill={C.creamDeep} />
    {/* The head teller's tail. */}
    <path d="M15-2.2Q22-3 22.5 1q-.3 3-3.5 3l-1.5-.2 0-1.2q3 .4 3-1.6Q20-.7 15-.5z" fill={C.yellowDark} />
    <path d="M18.5 2l-2.7.8 2.5 2z" fill={C.red} />
    <path d="M-21 3.5q0-4 1.5-5l-.7-1.2h2.9l-.7 1.2q2 1.2 2 5-2.5 1-5 0z" fill={C.creamDark} />
    <path d="M-19.2.5h1.2v2.3h-1.2z" fill={C.ink} />
    {tier >= 1 && (
      <g fill={C.yellow}>
        <path d="M-11 3.5v-3h4.5v3zM-10.7.3v-2.5h4V.3z" />
        <path d="M-7.7 3.5v-3h1.2v3zM-7.7.3v-2.5h1V.3z" fill={C.yellowDark} />
        <path d="M7 3.5v-4.5h4v4.5z" />
        <path d="M9.7 3.5v-4.5H11v4.5z" fill={C.yellowDark} />
        <Line d="M-11 2.5h4.5M-11 1.5h4.5M-10.7-.7h4M7 2h4M7 .5h4" c={C.woodDark} w={0.4} o={0.6} />
      </g>
    )}
    {tier >= 2 && (
      <>
        <Line d="M-13-26v-13M13-26v-13" w={0.7} />
        <path d="M-13-39h7l-1.7 2.2 1.7 2.3h-7zM13-39h7l-1.7 2.2 1.7 2.3h-7z" fill={C.red} />
      </>
    )}
  </>
);

/** A shop by the id of its business. */
export const Shop = ({ id, tier }: { id: string; tier: number }) => (
  <>
    {id === 'market' && <Market tier={tier} />}
    {id === 'smithy' && <Smithy tier={tier} />}
    {id === 'apothecary' && <Apothecary tier={tier} />}
    {id === 'bank' && <Bank tier={tier} />}
  </>
);

/** Land nobody has built on yet: pegs, string and a board. */
export const Plot = ({ w = 26 }: { w?: number }) => (
  <>
    <path d={`M${-w} 6 ${-w + 9}-9H${w + 2}L${w - 7} 6z`} fill="#c9a06a" />
    <path d={`M${-w} 6 ${-w + 9}-9H${w + 2}L${w - 7} 6z`} fill="url(#t-dots)" />
    <Line d={`M${-w} 6 ${-w + 9}-9H${w + 2}L${w - 7} 6z`} c={C.paper} w={0.7} />
    <Line d={`M${-w} 7v-4M${-w + 9}-8v-4M${w + 2}-8v-4M${w - 7} 7v-4`} c={C.woodDark} w={1.1} />
    {w > 20 && <ToLet x={0} y={1} />}
    <Piece id="rocks" x={w - 11} y={1} size={0.7} />
    {w > 20 && <Piece id="bush" x={-w + 12} y={3} size={0.7} />}
  </>
);

// ---------------------------------------------------------------------------------------------
// The guild
// ---------------------------------------------------------------------------------------------

export interface GuildProps {
  /** Everyone signed up. */
  members: number;
  /** Which kinds of adventurer have joined, as ids joined by spaces. */
  classes: string;
}

/** The hall: boarded up until somebody joins, then fitted out by whoever does. */
export function GuildHall({ members, classes }: GuildProps) {
  const has = (id: string): boolean => classes.split(' ').includes(id);
  if (members === 0)
    return (
      <>
        <Shade w={18} h={20} />
        <path d="M-19 .3v-15h38v15z" fill="#b9b2ab" />
        <path d="M12 .3v-15h7v15z" fill="#958d87" />
        <path d="M-19 .3v-15h38v15z" fill="url(#t-stones)" />
        <path d="M-23-14.5-12-28h11l2.5 3.5L4-28h9l10 13.5z" fill="#8d8a86" />
        <path d="M13-28l10 13.5H14l-5-13.5z" fill="#6d6965" />
        <path d="M-23-14.5-12-28h11l2.5 3.5L4-28h9l10 13.5z" fill="url(#t-tiles)" />
        <path d="M-5.5.3v-9a5.5 5 0 0 1 11 0v9z" fill={C.ink} />
        <path d="M-14.5-5v-5.5h5V-5zM10-5v-5.5h4V-5z" fill={C.ink} />
        <Line d="M-6-2.5 6-8.5M-6-8 6-3M-15.5-6l7-3.5M-15.5-9.5l7 3.5M9.5-6l5-3.5" c={C.woodLight} w={1.5} />
        <Line d="M3-13.5l-2 3.5 2 2M-17-13l2 2-1 2" w={0.5} o={0.5} />
        <ToLet x={-15} y={8} />
        <Piece id="bush" x={12} y={3.5} size={0.8} />
      </>
    );
  const big = members >= 150;
  return (
    <>
      <Shade w={20} h={30} />
      {has('wizard') && (
        <g>
          <path d="M13-8 14-41h9.5L25-8z" fill="#8b83c9" />
          <path d="M20-8 19.7-41h3.8L25-8z" fill="#5f579c" />
          <path d="M13-8 14-41h9.5L25-8z" fill="url(#t-stones)" />
          <path d="M11.5-40.5 17-54l5.5-6-1 7.5 4.5 12z" fill={C.lilacDark} />
          <path d="M22.5-60l-1 7.5 4.5 12h-5q-1.5-9 1.5-19.5z" fill="#332856" />
          <path d="M17.3-46l.7 1.7 1.8.1-1.4 1.2.5 1.7-1.6-.9-1.6.9.5-1.7-1.4-1.2 1.8-.1zM21-52l.5 1 1.1.1-.8.8.2 1.1-1-.5-1 .5.2-1.1-.8-.8 1.1-.1z" fill={C.yellow} />
          <path d="M17-32v-3a1.8 1.8 0 0 1 3.6 0v3z" fill={C.yellow} stroke={C.lilacDark} stroke-width="0.7" />
          {/* Whatever they're working on up there, it's nearly ready. */}
          <path d={`${scallop(30, -42.5, 3.4, 2.5, 7)}${scallop(26.9, -37.4, 1.7, 1.3, 6)}`} fill={C.tealLight} />
          <path d="M25-34.2h.01" stroke={C.tealLight} stroke-width="1.6" stroke-linecap="round" />
          <path d="M27.6-43.6q1-1.7 2.8-1.6" fill="none" stroke={C.paper} stroke-width="0.7" stroke-linecap="round" />
          <path d="M31.5-52l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8zM33.6-38.4l.5 1.2 1.2.5-1.2.5-.5 1.2-.5-1.2-1.2-.5 1.2-.5z" fill={C.yellow} />
        </g>
      )}
      <path d="M-20 .3v-18h40v18z" fill={C.lilacLight} />
      <path d="M12.5.3v-18H20v18z" fill="#b9a9d8" />
      <path d="M-20 .3v-4h40v4z" fill={C.stone} />
      <path d="M-20 .3v-18h40v18z" fill="url(#t-stones)" />
      <Line d="M-19.3-4v-14M12.5-4v-14M19.3-4v-14M-20-10.7h40" c={C.lilacDark} w={1.1} />
      <path d="M-25-17-13-34h26L25-17z" fill="#6a55a8" />
      <path d="M13-34 25-17H14.5L6-34z" fill={C.lilacDark} />
      <path d="M-25-17-13-34h26L25-17z" fill="url(#t-tiles)" />
      <path d="M-25.5-17.5h51v1.7h-51z" fill={C.lilacDark} />
      <Line d="M-13-34h26" c="#332856" w={1.5} />
      {/* The porch, with everyone's coat of arms. */}
      <path d="M-9.5.3v-17L0-26l9.5 9v17.3z" fill={C.cream} />
      <path d="M4.5.3v-22l5 4.7v17.3z" fill={C.creamDark} />
      <path d="M-11.5-15.5 0-26.5l11.5 11-1.5 1.5L0-23.5-10-14z" fill={C.lilacDark} />
      <path d="M-5.5.3v-8a5.5 5.5 0 0 1 11 0v8z" fill={C.ink} />
      <path d="M-4.5.3v-7.8q1-3 3.5-3.7V.3z" fill={C.wood} />
      <path d="M-4.5.3v-7.8q1-3 3.5-3.7V.3z" fill="url(#t-planks)" />
      <circle cx="-2" cy="-4.5" r=".6" fill={C.yellow} />
      <Line d="M-4-20.5 4-13.5M4-20.5-4-13.5" c={C.ironLight} w={1.1} />
      <Line d="M-4.5-14.7l1.8 1.9M4.5-14.7l-1.8 1.9" c={C.yellow} w={0.9} />
      <path d="M-2.6-20h5.2v3q0 2.5-2.6 3.8-2.6-1.3-2.6-3.8z" fill={C.red} />
      <path d="M0-20h2.6v3q0 2.5-2.6 3.8z" fill={C.redDark} />
      <path d="M-.6-19.3h1.2v5h-1.2zM-2-17.6h4v1.2h-4z" fill={C.yellow} />
      <Panes d="M-16.5-12v-4h4v4zM15-12v-4h3v4z" />
      <Line d="M-14.5-12v-4M16.5-12v-4" c={C.brown} />
      <path d="M-17-9.5h5v8l-2.5-2-2.5 2zM13.5-9.5h4.5v8l-2.25-2-2.25 2z" fill={C.red} />
      <path d="M-14.5-9.5h2.5v8l-2.5-2zM15.7-9.5H18v8l-2.3-2z" fill={C.redDark} />
      <path d="M-15.5-7.5h2v2h-2zM15-7.5h1.7v2H15z" fill={C.yellow} />
      <Line d="M-13-34v-13" w={0.9} />
      <path d="M-13-47q3.7-1.3 7 0t7 0l-2 3.5 2 3.5q-3.5 1.3-7 0t-7 0z" fill={C.yellow} />
      <path d="M-6-47q3.5 1.3 7 0l-2 3.5 2 3.5q-3.5 1.3-7 0z" fill={C.yellowDark} />
      <Line d="M-10.5-45.5l4.5 4M-6-45.5l-4.5 4" c={C.ink} w={0.8} />
      {has('slayer') && (
        <g transform="translate(0 -29)">
          <path d="M-5 2q-3-5 0-8.5 5-3 10 0 3 3.5 0 8.5l-2 0-1 4h-4l-1-4z" fill={C.cream} />
          <path d="M1-8q2.5.2 4 1.5 3 3.5 0 8.5l-2 0-1 4H.5z" fill={C.creamDark} />
          <path d="M-4.5-6q-5-1.5-5.5-6 3 3 7 3zM4.5-6q5-1.5 5.5-6-3 3-7 3z" fill={C.creamDark} />
          <path d="M-3.5-1.5l2.5 1-1.5 1.7zM3.5-1.5 1-.5l1.5 1.7z" fill={C.red} />
          <Line d="M-1.5 3.5v1.5M0 3.5v1.5M1.5 3.5v1.5" w={0.5} />
        </g>
      )}
      {has('cleric') && (
        <g transform="translate(-19 -16)">
          <path d="M-5.5 0v-17h9V0z" fill={C.cream} />
          <path d="M.5 0v-17h3V0z" fill={C.creamDark} />
          <path d="M-7-16.5-1-26l6 9.5z" fill={C.yellow} />
          <path d="M-1-26l6 9.5H1.3z" fill={C.yellowDark} />
          <path d="M-3.3-8v-3.5a2.3 2.3 0 0 1 4.6 0V-8z" fill={C.ink} />
          <path d="M-2.3-9q1.3-3.7 2.6 0z" fill={C.yellow} />
          <Line d="M-1-26v-4M-2.5-28.5h3" c={C.ink} w={0.8} />
        </g>
      )}
      {has('paladin') && (
        <g transform="translate(25 1)">
          <path d="M-3.5 1.5V-3h7v4.5z" fill={C.stoneLight} />
          <path d="M1-3h2.5v4.5H1z" fill={C.stoneDark} />
          <path d="M-2.3-3l.6-6h3.4l.6 6z" fill={C.yellow} />
          <circle cy="-10.7" r="1.8" fill={C.yellow} />
          <path d="M0-12.5a1.8 1.8 0 0 1 0 3.6l1.7-.1.6 6H.5z" fill={C.yellowDark} />
          <Line d="M-3-3.5v-11M-4-12h2" c={C.yellowDark} w={0.8} />
        </g>
      )}
      {/* The yard: something to hit, something to miss. */}
      <g transform="translate(-25 5)">
        <Shade w={3} h={10} />
        <Line d="M0 .3v-9M-5-7.3H5" c={C.woodDark} w={1.1} />
        <path d="M-2.5-9.5h5l.5 6h-6z" fill="#e9a93a" />
        <path d="M.5-9.5h2l.5 6H.5z" fill={C.yellowDark} />
        <circle cy="-11.7" r="2.3" fill="#e9a93a" />
        <Line d="M-1.5-12.5l1.2 1.2M-.3-12.5l-1.2 1.2M1-11.9h.01M-1.7-7l3.4 1.5M-3-3.5l-.5 1M0-3.5v1M3-3.5l.5 1" w={0.5} />
      </g>
      <g transform="translate(13 7)">
        <Line d="M-3 .5-1.5-7M3 .5 1.5-7" c={C.woodDark} w={0.9} />
        <circle cy="-7" r="4.3" fill={C.paper} />
        <circle cy="-7" r="3.2" fill={C.red} />
        <circle cy="-7" r="2" fill={C.paper} />
        <circle cy="-7" r=".9" fill={C.red} />
        <Line d="M.3-7.2l4-2.3M-6-10l2.5.5" c={C.ink} w={0.5} />
      </g>
      {has('rogue') && <Line d="M9-33.5q1.5 8 0 14t.5 13" c={C.creamDark} w={0.9} />}
      {has('rogue') && <path d="M6.3-34q-.3-4.5 1.2-5.5.4-2.3 2-2.3t2 2.3q1.5 1.2 1.2 5.5zM8.2-38.3h2.6v1H8.2z" fill={C.ink} fill-rule="evenodd" />}
      {has('knight') && (
        <g transform="translate(-9 6)">
          <Line d="M-3.5.3v-5M3.5.3v-5M-3.5-4.5h7" c={C.woodDark} w={0.8} />
          <Line d="M-2 0v-8M.2 0v-8.5M2.3 0v-8" c={C.ironLight} w={0.9} />
        </g>
      )}
      {big && (
        <>
          <Line d="M-20-17.5-33 4M20-17.5 33 4" w={0.4} o={0.6} />
          {[0.25, 0.5, 0.75].map((k, i) => (
            <path key={i} d={`M${-20 - 13 * k} ${-17.5 + 21.5 * k}l3.5.6-2.5 3zM${20 + 13 * k} ${-17.5 + 21.5 * k}l-3.5.6 2.5 3z`} fill={[C.yellow, C.red, C.teal][i]} />
          ))}
        </>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------------------------
// The dungeon
// ---------------------------------------------------------------------------------------------

/** The way in, in a rocky knoll that happens to have teeth. Every open floor leaves something on the doorstep. */
export function Mouth({ floors }: { floors: string }) {
  const open = floors.split(' ');
  const has = (id: string): boolean => open.includes(id);
  const colors = BUSINESSES.filter((b) => b.floor && has(b.id)).map((b) => b.color);
  return (
    <>
      <Shade w={27} h={30} />
      {has('boiler') && (
        <g>
          <path d="M12-24v-15h6.5v17z" fill={C.iron} />
          <path d="M16-24v-15h2.5v17z" fill={C.ironDark} />
          <path d="M11-40h8.5v2.2H11zM11.7-31h7.2v1.2h-7.2z" fill={C.ironDark} />
          <path d="M13-34h1.5v2H13z" fill={C.orange} />
        </g>
      )}
      <path d="M-33 1-29-10-23.5-14-21-24-12-31.5-3-34 7-32 16.5-25.5 20.5-14.5 27.5-9.5 32 1z" fill="#8b8078" />
      <path d="M-23.5-14-21-24-12-31.5-3-34 7-32 1-26-9-22-14-12-23.5-8z" fill="#aaa096" />
      <path d="M7-32 16.5-25.5 20.5-14.5 27.5-9.5 32 1H16l1.5-10L12-20z" fill="#675d59" />
      <path d="M7-32 16.5-25.5 20.5-14.5 27.5-9.5 32 1H16l1.5-10L12-20z" fill="url(#t-hatch)" />
      <Line d="M-26-7l3.5-2.5M-19-19l3-4M-5.5-31l3 3-1 2.5M21-9l3 4M12-27l1.5 4M-28-2l3-1.5" w={0.55} o={0.45} />
      <path d={`${scallop(-19, -24.5, 4.5, 2, 8)}${scallop(4, -32.5, 5, 1.7, 9)}${scallop(23.5, -12, 3.5, 1.5, 7)}`} fill={C.leafDark} />
      <Line d={`${flecks(-19, -25, 3.5, 1.2, 7, 'q.4-.7.8 0')}${flecks(4, -33, 4, 1, 8, 'q.4-.7.8 0')}`} c={C.leafLight} w={0.5} />
      {/* A face, if you're the nervous sort. The agent says it's natural. */}
      <path d="M-12-15q-2.5-4.5 1.5-6.5 4.5.3 5.5 5-3 3-7 1.5zM12-15q2.5-4.5-1.5-6.5-4.5.3-5.5 5 3 3 7 1.5z" fill={C.ink} />
      <circle cx="-8" cy="-17.2" r="1.5" fill={C.yellow} />
      <circle cx="8" cy="-17.2" r="1.5" fill={C.yellow} />
      <Line d="M-13-22.5l6 2.5M13-22.5l-6 2.5" c="#5d534f" w={1.2} />
      <path d="M-13 1v-7.5Q-12-13 0-13T13-6.5V1z" fill="#5d534f" />
      <path d="M-11 1v-7Q-10-11 0-11T11-6v7z" fill={C.ink} />
      <path d="M-9.5-9.2l1.5 4.5 1.7-5.5zM-5-10.7l1.6 5 1.7-5.2zM0-11l1.6 5L3.3-10.9zM4.7-10.5l1.5 4.7 1.7-5zM9-9l.7 3.7L11-6.5z" fill={C.cream} />
      <path d="M-9.5 1l1.3-3.5L-6.7 1zM-4 1l1.3-3L-1.5 1zM2 1l1.3-3L4.7 1zM7 1l1.2-3.5L9.5 1z" fill={C.creamDark} />
      <path d="M-14 1h28v1.5h-28zM-15.5 2.5h31V4h-31z" fill={C.stone} />
      {/* Torches. The insurers asked. */}
      {[-17.5, 17.5].map((x) => (
        <g key={x} transform={`translate(${x} -5)`}>
          <circle cy="-6" r="6" fill="#fbe3a0" fill-opacity="0.25" />
          <Line d="M0 3v-6" c={C.woodDark} w={1.3} />
          <path d="M-1.7-3h3.4l-.5-1.5h-2.4z" fill={C.iron} />
          <path d="M-1.8-4.5q-1-2.5.8-4 .2 1.2.8 1.2Q-.5-9.5.8-10.5q0 1.7 1 2.7 1 1.5 0 3.3z" fill={C.orange} />
          <path d="M-.8-4.5q-.3-1.5.6-2.3.8 1 .8 2.3z" fill={C.yellowLight} />
        </g>
      ))}
      {floors === '' && <ToLet x={0} y={9} />}
      {has('cellar') && (
        <g transform="translate(-24 3)">
          <path d="M-4.5 1a3.6 3.6 0 1 1 7.2 0zM2 1a3.6 3.6 0 1 1 7.2 0z" fill={C.wood} />
          <path d="M-1.3-5.8a3.6 3.6 0 1 1 7.2 0q-.5 3.3-3.6 3.4-3-.1-3.6-3.4z" fill={C.woodLight} />
          <Line d="M-.9-1.5h.01M5.6-1.5h.01M2.3-6.2h.01" w={1.3} />
          <Line d="M-3.2 0a2.3 2.3 0 0 1 4.6 0M3.3 0a2.3 2.3 0 0 1 4.6 0M0-6a2.3 2.3 0 0 1 4.6 0" c={C.woodDark} w={0.5} />
        </g>
      )}
      {has('flats') && (
        <>
          <Piece id="toadstools" x={27} y={4} size={0.8} />
          <Piece id="toadstools" x={-15} y={-27} size={0.5} />
        </>
      )}
      {has('crypt') && (
        <g transform="translate(-37 -1)">
          <path d="M-3.5 3v-6.5a3.5 3.5 0 0 1 7 0V3z" fill={C.stoneLight} />
          <path d="M1-6.9a3.5 3.5 0 0 1 2.5 3.4V3H1z" fill={C.stoneDark} />
          <Line d="M-1.5-3.5h2.5M-1.5-1.5h2.5" w={0.5} o={0.6} />
          <path d="M5 5v-5.5h1.5V-2h1.7v1.5h1.5v1.5H8.2V5z" fill={C.stone} />
        </g>
      )}
      {has('waterfront') && (
        <g transform="translate(33 6)">
          <ellipse cx="2" cy="1.5" rx="8" ry="3" fill={C.river} />
          <Line d="M-3 1.5q1.5-1 3 0t3 0M2 3q1.5-1 3 0" c={C.paper} w={0.5} />
          <path d="M1 2q-1.5-5 1-8t0-5.5q-2-.5-2 1.2l-1.3-.2q0-2.7 3-2.7 3.5.5 2.3 5.7T5 2z" fill="#b865a0" />
          <Line d="M3-1h.01M3.3-3.5h.01M4.3-6h.01M4-8.5h.01" c="#f0b9c8" w={1} />
        </g>
      )}
      {has('penthouse') && (
        <g transform="translate(-6 7.5)">
          <path d="M-6 1.5q1-4 3.5-3.5Q-1-5.5 1.5-3q3-1 4.5 4.5z" fill={C.yellow} />
          <path d="M1.5-3q3-1 4.5 4.5H2.5q0-2.5-1-4.5z" fill={C.yellowDark} />
          <Line d="M-3.5 0h.01M-1.5-1.5h.01M.5 0h.01M2.5-1h.01M4 .5h.01M-.5-3h.01" c={C.yellowLight} w={1.1} />
          <path d="M-2-3.5l1-1.5 1 1.5-1 1.3z" fill={C.red} />
        </g>
      )}
      {colors.map((c, i) => (
        <g key={c} transform={`translate(${-17 + i * 6.8} ${-26 - Math.sin(((i + 0.5) / 6) * Math.PI) * 8.5})`}>
          <path d="M-.5 1.5v-13h1v13z" fill={C.ink} />
          <circle cy="-12" r=".9" fill={C.yellow} />
          <path d="M.5-11.5l7 2.5-7 2.7z" fill={c} />
          <path d="M4-10.2l3.5 1.2-3.5 1.3z" fill={C.ink} fill-opacity="0.2" />
        </g>
      ))}
    </>
  );
}
