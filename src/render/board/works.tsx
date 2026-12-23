/** Places where people make things out of other things, and complain about the noise. */
import type { ComponentChildren } from 'preact';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { flecks, scallop } from '../art/strokes';
import type { WorksProps } from './homes';
import { At, Barrel, Blocks, Cart, Chimney, Crate, Door, Fence, Gable, Ladder, Lantern, Logs, Pane, Roof, SNOW, Sack, Sheep, Sign, Wall } from './parts';
import { Shade } from './pieces';

// ---------------------------------------------------------------------------------------------
// The woodcutter
// ---------------------------------------------------------------------------------------------

/** Timber or firewood, whichever you say. */
export const Woodcutter = ({ level }: WorksProps) => (
  <>
    <Shade w={15} h={20} />
    {level >= 2 && (
      <>
        {/* A lean-to, for wood that has been told to wait. */}
        <path d="M9 .3v-10l13 3.4V.3z" fill={C.brownDark} />
        <Line d="M9.6.3v-10M15.4.3v-8.6M21.4.3v-7" c={C.woodLight} w={1.1} />
        <Logs x={12} y={0.2} n={3} r={1.5} />
        <path d="M7.4-9.4l16.6 4.2-1 2.2L7-7.2z" fill={C.wood} />
        <path d="M7.4-9.4l16.6 4.2-1 2.2L7-7.2z" fill="url(#t-boards)" />
        <g style={SNOW}>
          <path d="M7.4-10l16.6 4.2-.5 1.1L7.2-8.8z" fill={C.paper} />
        </g>
      </>
    )}
    <Chimney x={-10} y={-14} w={4.4} h={10} c={C.stone} print="stones" />
    <Wall x={-15} w={18} h={10.5} side={7} c={C.wood} d={C.woodDark} print="boards" />
    <Line d="M-15.8-1h1.8M-15.8-3.4h1.8M-15.8-5.8h1.8M-15.8-8.2h1.8M2.2-1H4M2.2-3.4H4M2.2-5.8H4M2.2-8.2H4" c={C.woodLight} w={1.5} />
    <Roof l={-18.5} a={-11} b={5.5} r={13.5} e={-9.8} t={-21.5} c="#6f7f45" print="thatch" />
    <Door x={-10.8} w={4.6} h={8} c={C.greenDark} round={false} />
    <Pane x={-3.6} y={-7.4} w={3.4} h={3.2} />
    <Pane x={5.4} y={-7} w={2.4} h={2.8} c={C.yellowDark} />
    {/* The block. It has heard some language. */}
    <At x={-19} y={6.4}>
      <Shade w={3.5} h={5} />
      <path d="M-4.4.4Q-3.2-.6-3.2-4.8h6.6q0 4.2 1.6 5.2-4.6 1.2-9.4 0z" fill={C.brown} />
      <path d="M1-4.8h2.4q0 4.2 1.6 5.2l-3.5.5z" fill={C.brownDark} />
      <ellipse cx=".1" cy="-4.8" rx="3.3" ry="1.3" fill={C.woodLight} />
      <Line d="M-1.6-4.8a1.7.7 0 0 1 3.4 0M-.6-4.7H.8" c={C.wood} w={0.4} />
      <Line d="M.3-5.2 5-11.4" c={C.woodDark} w={1.2} />
      <path d="M-1.8-6.8.6-8.7l2.2 2.6-2.6 1.5z" fill={C.ironLight} />
      <path d="M.6-8.7l2.2 2.6-1.2.7L-.4-7.9z" fill={C.iron} />
      <path d="M6 .8l3.4-1.4.5 1.2-3.3 1.4zM-8.6 1.4l3-.2.1 1.2-3 .2z" fill={C.woodLight} />
    </At>
    {/* The horse, sawing. */}
    <At x={4} y={8}>
      <Line d="M-7 .4l3.6-7M-3.4.4-7-6.6M4 .4l3.6-7M7.6.4 4-6.6M-5.2-3.2H5.8" c={C.woodDark} w={1.1} />
      <path d="M-9.4-7.4h19v3.4h-19z" fill={C.wood} />
      <path d="M-9.4-7.4h19v1.2h-19z" fill={C.woodLight} />
      <ellipse cx="9.6" cy="-5.7" rx="1.1" ry="1.7" fill={C.creamDark} />
      <path d="M-1-12.4 6.6-9.8l-.5 2.6-8-2.7z" fill={C.ironLight} />
      <Line d="M-1.9-9.9l1 .9.6-.5 1 1 .6-.5 1 1 .6-.5 1 1 .6-.5 1 .9" c={C.iron} w={0.5} />
      <Line d="M-1.4-13.4l-1.6 3.6M6.9-10.6l-1 3.8" c={C.woodDark} w={1.2} />
      <Line d="M-1.6-1.4h.01M.4-.6h.01M2-1.4h.01M-.4.6h.01M3 .4h.01" c={C.yellowLight} w={1.1} />
    </At>
    <Logs x={17} y={7.4} n={4} r={1.9} />
    {level >= 3 && (
      <At x={21} y={-1}>
        {/* A frame saw, which has ended several arguments and one career. */}
        <Line d="M-5 .4v-17M5 .4v-17M-6.4-16.6H6.4M-5-8.6H5" c={C.woodDark} w={1.5} />
        <path d="M-1-15.4h2.2v13h-2.2z" fill={C.ironLight} />
        <Line d="M1.2-15l1 .8-1 .8 1 .8-1 .8 1 .8-1 .8 1 .8-1 .8 1 .8-1 .8 1 .8-1 .8 1 .8-1 .8" c={C.iron} w={0.5} />
        <circle cx="-.2" cy="-19.6" r="3" fill="none" stroke={C.woodLight} stroke-width="1" />
        <Line d="M-.2-22.6v6M-3.2-19.6h6" c={C.woodLight} w={0.7} />
      </At>
    )}
  </>
);

// ---------------------------------------------------------------------------------------------
// The sheepfold
// ---------------------------------------------------------------------------------------------

const FLOCK: [x: number, y: number, flip?: boolean, black?: boolean][] = [
  [-10, 2.6], [3, 4.4, true], [-18, 0, true], [12, 1.4], [-3, -0.6, false, true], [20, 3.6, true], [6.5, -1.8, true], [-12.6, 6.4, true], [15, 6.6],
];

/** They take it personally when you build near them. */
export const Sheepfold = ({ level }: WorksProps) => (
  <>
    <ellipse cy="1.6" rx="28.5" ry="9.8" fill="#b9cf7d" />
    <Line d={flecks(0, 1.6, 26, 8.4, 34, 'l-.5-1.6m.9 1.6l.3-1.9')} c={C.leafDark} w={0.5} />
    {/* Hurdles round the back. */}
    <path d="M-28.5 1.6Q-26-8 0-8.2T28.5 1.6" fill="none" stroke={C.woodDark} stroke-width="4.6" />
    <path d="M-28.5 1.6Q-26-8 0-8.2T28.5 1.6" fill="none" stroke={C.woodLight} stroke-width="3.6" stroke-dasharray="1 .7" />
    <Line d="M-28.5.8Q-26-8.8 0-9T28.5.8M-28.4 2.6Q-26-6.8 0-7T28.4 2.6" c={C.wood} w={0.6} />
    <Shade w={10} h={18} />
    <At x={-6} y={-6}>
      <Wall x={-11} w={15} h={8.6} side={7} c="#e8d9b6" d={C.creamDeep} />
      <path d="M-8.6.3v-6.6H1.4V.3z" fill={C.brownDark} />
      <Line d="M-10.6.3v-8.6M-3.6.3v-6.6M3.6.3v-8.6M-11-6.8H4" c={C.woodDark} w={1.1} />
      <Line d="M-8 0l1.6-2M-6.6 0l1.8-2.6M-1.6 0l-1.4-2.4M0 0l-1.6-2" c={C.yellow} w={0.7} />
      <Roof l={-14} a={-7.5} b={6} r={14} e={-8} t={-18.5} c="#d6a043" print="thatch" />
      <Pane x={6} y={-6} w={2.6} h={2.6} />
    </At>
    {level >= 3 && (
      <At x={18} y={-5}>
        {/* The shearing shed. Nobody looks good coming out of it. */}
        <Wall x={-8} w={9} h={7.6} side={6} c={C.wood} d={C.woodDark} print="planks" />
        <Roof l={-10} a={-5.5} b={3.5} r={9.5} e={-7.2} t={-15} c="#8a5a35" print="boards" side={3.5} />
        <path d="M-6 .3v-5.6h5V.3z" fill={C.ink} />
        <path d={scallop(-3.4, -1.4, 2.2, 1.5, 7)} fill={C.paper} />
      </At>
    )}
    {FLOCK.slice(0, level === 1 ? 5 : level === 2 ? 7 : 9)
      .sort((a, b) => a[1] - b[1])
      .map(([x, y, flip, black]) => (
        <Sheep key={x} x={x} y={y} flip={flip} black={black} />
      ))}
    <At x={8} y={-4.6}>
      <path d="M-4.6.6v-2.6h9.2V.6z" fill={C.wood} />
      <path d="M-5.4-2.4h10.8l-1 1.6h-8.8z" fill={C.woodLight} />
      <Line d="M-3.6-2.6l-.8-1.6M-1.8-2.6l-.2-2M.2-2.6l.3-2M2-2.6l.8-1.6M3.4-2.6l1-1.2" c={C.yellow} w={0.8} />
    </At>
    {level >= 2 && (
      <>
        <Sack x={-25} y={-3} s={0.9} c={C.paper} />
        <Sack x={-21} y={-4.4} s={0.9} c={C.paper} />
        <Line d="M-26-5.2q.6-.8 1.2 0M-22-6.6q.6-.8 1.2 0" c={C.creamDeep} w={0.5} />
      </>
    )}
    {/* The front, with a gate somebody has remembered to shut. */}
    <path d="M-28.5 1.6Q-26 10.6-7 11.2M7 11.2Q26 10.6 28.5 1.6" fill="none" stroke={C.woodDark} stroke-width="4.8" />
    <path d="M-28.5 1.6Q-26 10.6-7 11.2M7 11.2Q26 10.6 28.5 1.6" fill="none" stroke={C.woodLight} stroke-width="3.8" stroke-dasharray="1 .7" />
    <Line d="M-28.5.6Q-26 9.6-7 10.2M7 10.2Q26 9.6 28.5.6M-28.3 2.8Q-25.6 11.8-7 12.4M7 12.4Q25.6 11.8 28.3 2.8" c={C.wood} w={0.6} />
    <Fence x={-6.6} y={13} n={4} dx={3.3} h={4.6} />
    <Line d="M-6.6 11.2 6.6 8.6" c={C.wood} w={0.7} />
    <Line d="M-23 13.4V-2.6q.2-3 2.6-2.8t1.8 2.6" c={C.woodDark} w={1} />
  </>
);

// ---------------------------------------------------------------------------------------------
// The quarry
// ---------------------------------------------------------------------------------------------

/** A crane worked by whoever is inside the wheel. */
const Treadwheel = () => (
  <>
    <Line d="M-1 .3v-27M-1-26.6 13-31M-1-14l9-14.8M-7 .3l6-14M5 .3l-6-14" c={C.woodDark} w={1.7} />
    <Line d="M-1-26.6 13-31" c={C.wood} w={0.7} />
    <circle cx="-1" cy="-9" r="6.6" fill={C.brownDark} fill-opacity="0.35" />
    <circle cx="-1" cy="-9" r="6.6" fill="none" stroke={C.wood} stroke-width="1.7" />
    <circle cx="-1" cy="-9" r="6.6" fill="none" stroke={C.woodLight} stroke-width="0.6" stroke-dasharray="1.4 1.3" />
    <Line d="M-1-15.6v13.2M-7.6-9H5.6M-5.7-13.7l9.4 9.4M3.7-13.7l-9.4 9.4" c={C.woodDark} w={0.75} />
    <circle cx="-1" cy="-9" r="1.2" fill={C.ironDark} />
    <Line d="M12.6-30.8v12.4M-1-9l13.6-21.6" c={C.creamDark} w={0.55} />
    <circle cx="12.6" cy="-30.8" r="1.1" fill={C.ironDark} />
    <Line d="M12.6-18.4l-2.8 2.6h5.6z" c={C.creamDark} w={0.5} />
    <path d="M9.4-15.8h6.4v4.2H9.4z" fill={C.stoneLight} />
    <path d="M13.8-15.8h2v4.2h-2z" fill={C.stoneDark} />
  </>
);

/** Nobody wants to live beside it, and they'll say so. */
export const Quarry = ({ level }: WorksProps) => (
  <>
    <Shade w={24} h={16} />
    {/* The face, cut in steps. */}
    <path d="M-29 1-27-11-20-19-9-23 4-21.5 14-17 23-12 29 1z" fill="#b7ada3" />
    <path d="M-27-11-20-19-9-23 4-21.5-1-17.6-13-15.4-21-9z" fill={C.leaf} />
    <Line d={flecks(-11, -18, 12, 3.4, 15, 'l-.4-1.5m.9 1.5l.3-1.7')} c={C.leafDark} w={0.5} />
    <path d="M4-21.5 14-17 23-12 29 1H14l-1-8-6-6z" fill={C.stoneDark} />
    <path d="M4-21.5 14-17 23-12 29 1H14l-1-8-6-6z" fill="url(#t-hatch)" />
    <path d="M-20-9.4h10v-5.2h12v5H9v4.8h6V1h-37z" fill={C.stoneLight} />
    <path d="M-20-9.4h10v1.3h-10zM-10-14.6H2v1.3h-12zM2-9.6h7v1.3H2zM9-4.8h6v1.3H9z" fill={C.paper} />
    <path d="M-20-9.4h10v-5.2h12v5H9v4.8h6V1h-37z" fill="url(#t-stones)" />
    <path d="M-10.6-9.4h.6v-5.2h.7v6.5h-1.3zM2-9.6h.7v1.3H2z" fill={C.ink} fill-opacity="0.2" />
    <Line d="M-17-7l-.6 3M-12.6-6l.6 3.4M-6-11.6l-.6 3M-2-12l.4 3.4M4-7l-.5 3M11-2.6l.5 2" w={0.5} o={0.4} />
    <g style={SNOW}>
      <path d="M-26-12.4-20-19.6-9-23.6 4-22.1 13-18q-3 1.6-5 .2-2 1.8-4 .2-2 2-4.4.4-2.2 2-4.6.4-2.2 2-4.4.4-2 2-4.2.6-1.6 2-3.4 1-2 1.8-3.6 1.4z" fill={C.paper} />
    </g>
    {level >= 2 && <Ladder x={-17} y={-1} h={13.5} lean={2} />}
    <At x={level >= 3 ? 9 : 10} y={2} s={level >= 3 ? 1.06 : 0.9}>
      <Treadwheel />
    </At>
    <Blocks x={-26} y={6.4} cols={4} rows={level >= 2 ? 3 : 2} w={4.8} h={3} />
    {level >= 2 && <Blocks x={18.6} y={8} cols={2} rows={2} w={4.6} h={3} />}
    {/* A sledge, a mallet, and a chisel with somebody's name on it. */}
    <At x={-3} y={8.4}>
      <path d="M-6.6 0h13.2l1.6-1.8-.8-.5-1.4 1.2H-6.8z" fill={C.woodDark} />
      <path d="M-5.4-1.2v-4.4h8.4v4.4z" fill={C.stoneLight} />
      <path d="M.6-1.2v-4.4H3v4.4z" fill={C.stoneDark} />
      <Line d="M-4-5.6v4.4M1.4-5.6v4.4M7.8-2.2q3 .4 4.6-1.2" c={C.creamDark} w={0.6} />
    </At>
    {level >= 3 && (
      <Cart x={22} y={3} s={0.75}>
        <path d="M-7-8.4l1.6-3.6 3.4 1 2-2.4 3.6 1.8L6-8.4z" fill={C.stoneLight} />
        <path d="M0-13.4l3.6 1.8L6-8.4H1.6z" fill={C.stoneDark} />
      </Cart>
    )}
    <Line d="M10 8.4l3.4-3.6" c={C.woodDark} w={0.9} />
    <path d="M10.8 4l1.7-1.7 3.5 3.3-1.7 1.7z" fill={C.ironLight} />
    <path d="M14 6.9l1.7-1.7.3.4-1.7 1.7z" fill={C.iron} />
    <Line d={flecks(4, 9.6, 14, 1.8, 13, 'h.01')} c={C.stoneDeep} w={1} />
  </>
);

// ---------------------------------------------------------------------------------------------
// The mine
// ---------------------------------------------------------------------------------------------

const Tub = ({ x, y, full = true }: { x: number; y: number; full?: boolean }) => (
  <At x={x} y={y}>
    {full && (
      <>
        <path d="M-5-6.4l1.6-2.8 2.6.4 1.6-1.6 2.6 1.4L5-6.4z" fill="#b5533a" />
        <path d="M.8-10.4l2.6 1.4L5-6.4H1.8z" fill="#7d3324" />
        <Line d="M-3-7.4h.01M-.6-8h.01M1.8-7.6h.01" c="#e9a07f" w={0.8} />
      </>
    )}
    <path d="M-6-6.6H6L4.6-1.6h-9.2z" fill={C.ironLight} />
    <path d="M2-6.6h4L4.6-1.6H2z" fill={C.iron} />
    <Line d="M-6-6.6H6M-5.4-4.2H5.4" c={C.ironDark} w={0.75} />
    <Line d="M-3.6-5.4h.01M0-5.4h.01M3.6-5.4h.01" c={C.ironDark} w={0.9} />
    <circle cx="-2.7" cy="-.8" r="1.5" fill={C.ironDark} />
    <circle cx="2.7" cy="-.8" r="1.5" fill={C.ironDark} />
    <circle cx="-2.7" cy="-.8" r="0.5" fill={C.stoneLight} />
    <circle cx="2.7" cy="-.8" r="0.5" fill={C.stoneLight} />
  </At>
);

/** The canary has a contract. */
export const Mine = ({ level }: WorksProps) => (
  <>
    <Shade w={26} h={24} />
    {level >= 3 && (
      <At x={12} y={-19}>
        {/* The headframe. */}
        <Line d="M-7.3 9-1-15M9.3 9 3-15M-1-15h4M-4.4-2h10.8M-3-7.6h8M-4.4-2l8-5.6M6.4-2l-8-5.6" c={C.woodDark} w={1.4} />
        <circle cx="1" cy="-17" r="4.2" fill="none" stroke={C.ironDark} stroke-width="1.3" />
        <Line d="M1-21.2v8.4M-3.2-17h8.4M-2-20l6 6M4-20l-6 6" c={C.iron} w={0.6} />
      </At>
    )}
    <path d="M-30 1-26-10-21-13-19-22-11-29-3-31 6-29 14.5-23.5 18.5-13.5 25-9 29.5 1z" fill="#8b8078" />
    <path d="M-21-13-19-22-11-29-3-31 6-29 1-24-8-20.5-13-11.5-21.5-7.5z" fill="#aaa096" />
    <path d="M6-29 14.5-23.5 18.5-13.5 25-9 29.5 1H15l1.4-9.5L11-18.5z" fill="#675d59" />
    <path d="M6-29 14.5-23.5 18.5-13.5 25-9 29.5 1H15l1.4-9.5L11-18.5z" fill="url(#t-hatch)" />
    <Line d="M-24-6.4l3.2-2.3M-17-17.5l2.8-3.8M-5-28.4l2.8 2.8-1 2.3M19.4-8.4l2.8 3.8M11-25l1.4 3.8M-25.6-1.8l2.8-1.4" w={0.55} o={0.45} />
    <path d="M-15-12l3.4-2 2 1.6-1.6 2.4zM11.6-15.4l2.8 1-.6 2.6-2.4-.8zM-20.4-3.4l2.6-1.4 1.6 1.8-1.8 1.6z" fill="#b5533a" />
    <Line d="M-13.6-12.4h1.4M12.4-14h1M-19.4-3h1.2" c="#e9a07f" w={0.6} />
    <path d={`${scallop(-17, -22.6, 4.2, 1.9, 8)}${scallop(3, -29.6, 4.6, 1.6, 9)}${scallop(21.4, -11, 3.2, 1.4, 7)}`} fill={C.leafDark} />
    <Line d={`${flecks(-17, -23, 3.2, 1.1, 7, 'q.4-.7.8 0')}${flecks(3, -30, 3.6, 0.9, 8, 'q.4-.7.8 0')}`} c={C.leafLight} w={0.5} />
    <g style={SNOW}>
      <path d="M-20-19-11.4-29.8-3-31.8 6.2-29.8 13-25.4q-2.6 2-4.4.6-1.6 2-3.8.6-2 2.2-4.2.6-2 2-4.2.6-2.2 2.2-4.4.8-1.4 2-3.4 1.4-1.4 2-3 1.4-1.2 1.4-2.6 0z" fill={C.paper} />
    </g>
    {/* The way in, held up by timber and optimism. */}
    <path d="M-12 1v-13.6h22V1z" fill="#4a403d" />
    <path d="M-9.4 1v-11h16.8V1z" fill={C.ink} />
    <path d="M-12.6 1v-13h3.4V1zM7.2 1v-13h3.4V1z" fill={C.wood} />
    <path d="M9.2 1v-13h1.4V1z" fill={C.woodDark} />
    <path d="M-14.4-15h26.8v3.6h-26.8z" fill={C.woodLight} />
    <path d="M7-15h5.4v3.6H7z" fill={C.wood} />
    <path d="M-14.4-15h26.8v3.6h-26.8z" fill="url(#t-boards)" />
    <Line d="M-9.2-8l3-3.4M7.2-8l-3-3.4" c={C.woodDark} w={1.5} />
    <Lantern x={-1} y={-9.8} />
    <Lantern x={-16.4} y={-6} />
    <Line d="M-16.4-7.4v-2.6h2" c={C.ironDark} w={0.7} />
    <Line d="M-6 1l-1.6 11M4 1l1.6 11" c={C.ironLight} w={1} />
    <Line d="M-6.4 3h10.8M-6.8 5.4h11.6M-7.2 8h12.4M-7.6 10.8h13.2" c={C.woodDark} w={1.3} />
    <Tub x={-1} y={7.6} />
    {/* The canary. */}
    <At x={14.4} y={-5.4}>
      <Line d="M0-4.6v-2.2h-3.2" c={C.ironDark} w={0.6} />
      <path d="M-2.4 2.2v-4.4a2.4 2.4 0 0 1 4.8 0v4.4z" fill={C.paper} fill-opacity="0.35" />
      <Line d="M-2.4 2.2v-4.4a2.4 2.4 0 0 1 4.8 0v4.4zM-.8 2.2v-6.6M.8 2.2v-6.6" c={C.yellowDark} w={0.5} />
      <path d="M-1.2.8Q-1-1.2.6-1q1 .2.6 1.8z" fill={C.yellow} />
    </At>
    <path d="M14 8.4l2-4 3.4-2.4 3.4 1.4 2.6 5z" fill="#b5533a" />
    <path d="M19.4 2l3.4 1.4 2.6 5h-4z" fill="#7d3324" />
    <Line d="M17 6.4h.01M19 4.4h.01M18.6 7.4h.01M21 6h.01" c="#e9a07f" w={1} />
    <Line d="M21.4 3.2 25-3.6" c={C.woodLight} w={0.9} />
    {level >= 2 && (
      <>
        <Tub x={-19} y={7.8} />
        <Line d="M-27 8.2h15.6" c={C.ironLight} w={0.9} />
        <Barrel x={-26} y={2.6} s={0.8} />
      </>
    )}
    {level < 2 && <Crate x={-23} y={5.4} w={6.4} h={5} />}
  </>
);

// ---------------------------------------------------------------------------------------------
// The weaver
// ---------------------------------------------------------------------------------------------

/** A length of cloth over a pole, drying. */
const Bolt = ({ x, y, w, h, c }: { x: number; y: number; w: number; h: number; c: string }) => (
  <>
    <path d={`M${x} ${y}h${w}v${h}q${-w / 4} 1.4 ${-w / 2} 0t${-w / 2} 0z`} fill={c} />
    <path d={`M${x + w * 0.62} ${y}h${w * 0.38}v${h}q${-w * 0.2} 1.2 ${-w * 0.38} .5z`} fill={C.ink} fill-opacity="0.2" />
    <Line d={`M${x + w * 0.22} ${y + 0.8}v${h - 1.6}M${x + w * 0.48} ${y + 0.8}v${h - 1.4}`} c={C.paper} w={0.4} o={0.55} />
  </>
);

/** Everyone needs a coat eventually. */
export const Weaver = ({ level }: WorksProps) => (
  <>
    <Shade w={16} h={32} />
    <Chimney x={7} y={-26} w={4} h={11} />
    <Wall x={-15} w={20} h={9} side={7} c={C.stoneLight} d={C.stoneDark} print="stones" />
    <Wall x={-16} y={-8.6} w={21.6} h={13} side={7.4} c="#f7e7e0" d="#dcc3b8" />
    <path d="M-16.8-9.2h30.6v1.6h-30.6z" fill={C.brownDark} />
    <Line d="M-15.4-9v-12.4M5-9v-12.4M12.4-9v-12.4M-16-10.8H13M5.4-9.4l6.6-11" c={C.brown} w={1.05} />
    {/* Windows from end to end. Weaving in the dark has been tried. */}
    <path d="M-14-11.4v-8.6H3.4v8.6z" fill={C.brown} />
    {[-13.4, -9.1, -4.8, -0.5].map((x, i) => (
      <g key={x}>
        <path d={`M${x} -12v-7.4h3.5v7.4z`} fill={i === 2 ? C.orange : C.yellow} />
        <path d={`M${x} -19.4h3.5L${x} -14z`} fill={C.paper} fill-opacity="0.3" />
        <Line d={`M${x + 1.75} -12v-7.4M${x} -14.5h3.5M${x} -17h3.5`} c={C.brown} w={0.4} />
      </g>
    ))}
    <Line d="M-3.6-12.2v-4.6M-2.6-12.2v-5M-1.6-12.2v-4.4M-4.2-16.6h3.4" c={C.brownDark} w={0.6} />
    <Pane x={7.4} y={-17.6} w={2.8} h={4} c={C.yellowDark} />
    <Roof l={-19.5} a={-11} b={8.5} r={16.5} e={-21} t={-34} c="#8a6bb0" />
    {(level >= 3 ? [-12, -4, 4] : [-6]).map((x) => (
      <g key={x}>
        <path d={`M${x} -24.4v-3.6l2.6-3 2.6 3v3.6z`} fill="#f7e7e0" />
        <Pane x={x + 1.4} y={-27.6} w={2.2} h={2.2} />
        <Gable l={x - 1.2} m={x + 2.6} r={x + 6.4} e={-27.2} t={-32} w={1.3} c="#644a86" />
      </g>
    ))}
    <Door x={-12} w={4.6} h={7} c={C.lilacDark} />
    <path d="M-4-1.6v-4.6h6.4v4.6z" fill={C.brownDark} />
    <path d="M-3.4-2.2v-3.4h5.2v3.4z" fill={C.yellowLight} />
    <path d="M-3-2.2v-2h1.4v2zM-1.2-2.2v-2.6H.2v2.6zM.6-2.2v-1.6h1v1.6z" fill={C.red} />
    <path d="M-1.2-2.2v-2.6H.2v2.6z" fill={C.teal} />
    <Sign x={-16} y={-7} reach={-6}>
      <circle cy="2.4" r="2.6" fill={C.creamDark} />
      <Line d="M-2.2 1.4q2.2-1.4 4.4 0M-2.5 2.6q2.5-1.4 5 0M-2 4q2-1.2 4 0" c={C.red} w={0.7} />
      <Line d="M-3 5.4 3-.4" c={C.woodDark} w={0.7} />
    </Sign>
    {/* What they've been doing. */}
    <Line d="M14 5.6V-13M27 4.6V-13M13-12.4h15" c={C.woodDark} w={1} />
    <Bolt x={14.8} y={-12.2} w={5.4} h={13} c={C.red} />
    <Bolt x={21} y={-12.2} w={5.2} h={10} c={C.teal} />
    {level >= 2 && (
      <>
        <Line d="M-28 6.4V-9M-18.6 6.8V-9M-29-8.4h11.4" c={C.woodDark} w={0.95} />
        <Bolt x={-27.4} y={-8.2} w={4} h={11} c={C.yellow} />
        <Bolt x={-22.8} y={-8.2} w={3.6} h={8.6} c={C.green} />
      </>
    )}
    {/* The dye tubs. Hold your sleeves up. */}
    {([[8.4, 7, C.teal], [15.4, 9, C.red]] as const).map(([x, y, c]) => (
      <At key={x} x={x} y={y}>
        <path d="M-3.4 0q-.6-2.6-.3-4.4h7.4q.3 1.8-.3 4.4-3.4 1-6.8 0z" fill={C.wood} />
        <path d="M1.4.4Q2-2.2 1.8-4.4h1.9q.3 1.8-.3 4.4z" fill={C.woodDark} />
        <ellipse cy="-4.4" rx="3.7" ry="1.2" fill={C.woodLight} />
        <ellipse cy="-4.4" rx="2.9" ry=".85" fill={c} />
        <Line d="M-3.6-1.8h7.2" c={C.ironDark} w={0.6} />
        <Line d="M.6-4.6 3-8.8" c={C.woodLight} w={0.8} />
      </At>
    ))}
    <path d={`${scallop(-6, 5, 2.6, 1.8, 7)}${scallop(-1.6, 6, 2.4, 1.7, 7)}`} fill={C.paper} />
    <Line d="M-7.4 4.6q.6-.7 1.2 0M-5.4 5.6q.6-.7 1.2 0M-2.6 5.6q.6-.7 1.2 0M-.8 6.6q.6-.7 1.2 0" c={C.creamDeep} w={0.45} />
  </>
);

// ---------------------------------------------------------------------------------------------
// The smithy
// ---------------------------------------------------------------------------------------------

/** What's glowing in there. */
const Embers = ({ children }: { children?: ComponentChildren }) => (
  <>
    <path d="M-10.5.3v-6h8v6z" fill={C.redDark} />
    <path d="M-9.5.3Q-10.5-4-8-5.5q-.2 1.7 1 1.5-.5-2.3 1-4 .1 2.3 1.3 3Q-3.5-6-3.7-7-2 -4-3.3.3z" fill={C.orange} />
    <path d="M-8 .3q-.7-2.5.7-3.3.2 1.2 1 1 0-1.3.7-2 .7 2.3.3 4.3z" fill={C.yellowLight} />
    {children}
  </>
);

/** Everyone else wants them. */
export const Smithy = ({ level }: WorksProps) => (
  <>
    <Shade w={17} h={26} />
    <Chimney x={6} y={-15} w={7} h={17} c={C.stoneDark} />
    {level >= 2 && <Chimney x={-10.5} y={-15} w={5.4} h={13} c={C.stoneDark} />}
    <Wall x={-17} w={26} h={14.5} side={8} c={C.stoneLight} d={C.stoneDark} print="stones" />
    <Roof l={-20.5} a={-12.5} b={11} r={20.5} e={-13.6} t={-25} c={C.iron} side={6} />
    <path d="M-20.6-14h41v1.5h-41z" fill={C.brownDark} />
    <path d="M-14.4.3v-8a6.9 5.4 0 0 1 13.8 0V.3z" fill={C.stoneDeep} />
    <path d="M-13.2.3v-7.6a5.7 4.5 0 0 1 11.4 0V.3z" fill={C.ink} />
    <At x={-1} y={0}>
      <Embers />
    </At>
    <path d="M-4.6.3v-4.4q2.2-1.4 2.6 0V.3z" fill={C.wood} />
    <Pane x={2.4} y={-9} w={4.4} h={4.2} c={C.orange} />
    <Pane x={11.4} y={-9} w={3.2} h={4} c={C.orangeDark} />
    <Sign x={-17} y={-11} reach={-6}>
      <path d="M-2.6 3.6q-1-3.6 2.6-3.6t2.6 3.6q0 1.4-.8 2l-1-.6q.8-.8.8-1.8Q1.4 1.4 0 1.4T-1.6 3.2q0 1 .8 1.8l-1 .6q-.8-.6-.8-2z" fill={C.ironLight} />
      <Line d="M-1.9 2.2h.01M1.9 2.2h.01M-1.8 3.8h.01M1.8 3.8h.01" c={C.ink} w={0.6} />
    </Sign>
    {/* Work in progress. */}
    <At x={-1} y={3}>
      <path d="M-4.6 5v-3.2h7.2V5z" fill={C.wood} />
      <path d="M-4.6 5v-3.2h7.2V5z" fill="url(#t-planks)" />
      <path d="M-7.4-2.8H6q-.4 2.2-3.2 2.8l-.5 1.6 1.2.9H-4.6l1.3-1-.2-1.4Q-6.8-.4-7.4-2.8z" fill={C.ironDark} />
      <Line d="M-6.8-2.4H5.2" c={C.ironLight} w={0.7} />
      <path d="M-2-3.6h6.4v.9H-2z" fill={C.orange} />
      <Line d="M.4-4.6 5.8-8.4" c={C.woodLight} w={1} />
      <path d="M-2.2-4.2-.4-6.8l2.2 1.5L0-2.8z" fill={C.ironLight} />
      <Line d="M-4-5.4l-1.4-1.2M-3.2-6.8l-.4-1.6M-5-4l-1.8-.2" c={C.yellow} w={0.7} />
    </At>
    <At x={-19} y={7}>
      <path d="M-3.4 0v-7.2q3.4-1.1 6.8 0V0Q0 1-3.4 0z" fill={C.teal} />
      <path d="M1 .6v-8.2q1.4.1 2.4.4V0q-.9.4-2.4.6z" fill={C.tealDark} />
      <path d="M-2.8-7.2q2.8-.9 5.6 0-2.8 1-5.6 0z" fill={C.sky} />
      <Line d="M-3.4-4.8h6.8M-3.4-2h6.8" c={C.ironDark} w={0.7} />
    </At>
    {/* Finished, and priced accordingly. */}
    <At x={18} y={5.6}>
      <Line d="M-6 .4v-9.4M6 .4v-9.4M-6.6-8.4H6.6M-6-3.4H6" c={C.woodDark} w={1.05} />
      <Line d="M-3.8-1v-10.4M-.6-1v-11M2.6-1v-10.4" c={C.woodLight} w={0.9} />
      <path d="M-5.6-11.8q1.8-1.6 3.8 0l-.4 1.4h-3z" fill={C.ironLight} />
      <path d="M-2.4-12h3.8l-.6 3h-2.4z" fill={C.ironLight} />
      <path d="M.8-11.6q2.4-1.6 4 1l-1 .5q-1-1-2.8-.5z" fill={C.ironLight} />
    </At>
    {level >= 2 && (
      <>
        <Crate x={8} y={7.8} w={6} h={4.4} />
        <Line d="M9 3.2l1.8-2M10.8 3.4l1.6-2.6M12.6 3.4l.6-2.4" c={C.ironLight} w={1.1} />
      </>
    )}
    {level >= 3 && (
      <At x={-26} y={0.6}>
        {/* The big hammer. It has its own upkeep. */}
        <Line d="M-3 .4v-12M4 .4v-12M-4-11.4h9" c={C.woodDark} w={1.5} />
        <path d="M-1.4-9h3.8v5.6h-3.8z" fill={C.ironLight} />
        <path d="M1-9h1.4v5.6H1z" fill={C.iron} />
        <path d="M-2.4 0v-2h5.8v2z" fill={C.ironDark} />
        <Line d="M.5-9v-2.4" c={C.ironDark} w={1} />
      </At>
    )}
    <path d={scallop(-26, 7.6, 3.6, 2, 8)} fill={C.ink} />
    <Line d="M-27.6 7l.8-.6M-25.6 7.4l.8-.6M-24.4 6.6l.6-.4" c={C.stoneDark} w={0.6} />
  </>
);
