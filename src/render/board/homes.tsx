/** Where people live, drink, wash and are forgiven. Each stands on its own doorstep, at 0,0. */
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { flecks, grid, scallop } from '../art/strokes';
import { Arch, At, Barrel, Blocks, Cask, Chimney, Door, Fence, Flag, Gable, Ladder, Lantern, Logs, Pane, Roof, SNOW, Sign, Spire, Teeth, Wall } from './parts';
import { Shade } from './pieces';

export interface WorksProps {
  /** 1 to 3: how far it's been improved, or how grand it has any right to be. */
  level: number;
  /** Which of several, for things there are a lot of. */
  variant?: number;
}

/** Your office. It puts up towers as the charters come in, and calls them storage. */
export const Hall = ({ level }: WorksProps) => (
  <>
    <Shade w={23} h={30} />
    {level >= 3 && (
      <>
        <Wall x={-28} w={7.5} h={33} side={3.5} c={C.stoneLight} d={C.stoneDark} print="stones" />
        <path d="M-29-33h13v-2.4h-13z" fill={C.stone} />
        <path d="M-20.3-33h4.3v-2.4h-4.3z" fill={C.stoneDeep} />
        <Spire x={-22.5} w={7.6} e={-34.8} t={-52} c={C.red} />
        <Arch x={-25.8} y={-22} w={2.8} h={6} />
        <Arch x={-25.8} y={-9.5} w={2.8} h={6} />
        <Flag x={-22.5} y={-51.5} h={7} w={8} c={C.teal} d={C.tealDark} />
      </>
    )}
    {level >= 2 && (
      <>
        <Wall x={16} w={7.5} h={35} side={4.5} c={C.stoneLight} d={C.stoneDark} print="stones" />
        <path d="M15-35h14v-2.4h-14z" fill={C.stone} />
        <path d="M23.7-35h5.3v-2.4h-5.3z" fill={C.stoneDeep} />
        <Teeth x={15} y={-37.4} w={14} n={4} />
        <Arch x={18.2} y={-24} w={3} h={6.2} />
        <path d="M19.2-13.5v-4.4h1.2v4.4z" fill={C.ink} />
        <Line d="M25.5-31v5M25.5-20v5" w={0.9} o={0.6} />
        <Flag x={22} y={-37} h={13} w={10} c={C.yellow} d={C.yellowDark} />
      </>
    )}
    <Chimney x={8} y={-21} w={4.6} h={11} />
    <Wall x={-19} w={31} h={13.5} side={7} />
    <Wall x={-19} w={31} h={4} side={7} c={C.stoneLight} d={C.stone} print="stones" />
    <Line d="M-18.4-4v-9M-10-4v-9M12-4v-9M18.5-4v-9M-19-8.7h9.5M9-8.7h9.8M-18.3-9l4 4.6M18.3-9l-5.8 4.6" c={C.brown} w={1.05} />
    <Pane x={-15.9} y={-8} w={3.4} h={3.4} />
    <Pane x={13.6} y={-8} w={3} h={3.4} c={C.yellowDark} />
    <Roof l={-23.5} a={-15.5} b={14} r={23.5} e={-12.6} t={-29} c="#2f7683" side={6} />
    <Line d="M-15.5-29l-2.6-3.4M14-29l2.6-3.4M-9.6-29.2v-1.4M-3.7-29.2v-1.4M2.2-29.2v-1.4M8.1-29.2v-1.4" c={C.yellow} w={1.1} />
    {/* Rent day's banners. */}
    <path d="M-22.2-11.6h3.9v9.4l-1.95-1.7-1.95 1.7z" fill={C.red} />
    <path d="M-20.2-11.6h1.9v9.4l-1.9-1.7z" fill={C.redDark} />
    <path d="M-21.2-9.4h1.9v2h-1.9z" fill={C.yellow} />
    {/* The porch. */}
    <path d="M-8.7.3v-15.5L0-25.5l8.7 10.3V.3z" fill={C.cream} />
    <path d="M4.6.3v-20.4l4.1 4.9V.3z" fill={C.creamDark} />
    <Wall x={-8.7} w={17.4} h={3.6} c={C.stoneLight} print="stones" />
    <Line d="M-8.2-3.5v-11.4M8.2-3.5v-11.4M-8.7-13.2H8.7M-4.3-13.2 0-19.5l4.3 6.3M0-19.5v6.3" c={C.brown} w={1.05} />
    <Gable l={-11.6} m={0} r={11.6} e={-13.6} t={-28} w={2.7} c="#2f7683" />
    <Line d="M0-28v-3.4M-1.5-30h3" c={C.yellow} w={1} />
    <path d="M-4.9.3v-6.9a4.9 4.7 0 0 1 9.8 0V.3z" fill={C.ink} />
    <path d="M-4.1.3v-6.7a4.1 3.9 0 0 1 8.2 0V.3z" fill={C.redDark} />
    <path d="M0 .3v-10.6a4.1 3.9 0 0 1 4.1 3.9V.3z" fill={C.redDeep} />
    <path d="M-4.1.3v-6.7a4.1 3.9 0 0 1 8.2 0V.3z" fill="url(#t-planks)" />
    <Line d="M0 .3v-10.5M-4-6.6h2.7M-4-2.2h2.7M4-6.6H1.3M4-2.2H1.3" c={C.ironDark} w={0.65} />
    <path d="M-1.1-4.2h.01M1.1-4.2h.01" stroke={C.yellow} stroke-width="1.2" stroke-linecap="round" />
    <path d="M-7.2.3H7.2l.9 1.6H-8.1zM-8.8 1.9H8.8l.9 1.7H-9.7z" fill={C.stoneLight} />
    <path d="M3.5.3h3.7l.9 1.6H4zM4.3 1.9h4.5l.9 1.7H5z" fill={C.stone} />
    {/* The arms: a key, on a field of rent. */}
    <path d="M-2.6-18.6h5.2v3.4q0 2.7-2.6 4-2.6-1.3-2.6-4z" fill={C.red} stroke={C.yellow} stroke-width="0.6" />
    <circle cy="-16.8" r="1" fill="none" stroke={C.yellow} stroke-width="0.7" />
    <Line d="M0-15.8v3M0-13.2h1.1M0-14.3h1" c={C.yellow} w={0.7} />
    <Lantern x={-6.6} y={-10.6} />
    <Lantern x={6.6} y={-10.6} />
    {/* Notices, mostly about notices. */}
    <At x={-19} y={7}>
      <Line d="M-3.7.3v-9.6M3.7.3v-9.6" c={C.woodDark} w={1} />
      <path d="M-4.7-10.3h9.4v6.6h-9.4z" fill={C.wood} />
      <path d="M-5.4-9.6 0-12.2l5.4 2.6v1H-5.4z" fill={C.woodDark} />
      <path d="M-3.8-8.4h3.2v4h-3.2zM.4-8h3v3h-3z" fill={C.paper} />
      <Line d="M-3.2-7.4h2M-3.2-6.4h2M-3.2-5.4h1.3M1-7h1.8M1-6h1.2" w={0.4} o={0.7} />
      <path d="M-.9-5.3h.01M3-5.5h.01" stroke={C.red} stroke-width="0.9" stroke-linecap="round" />
    </At>
    {/* The strongbox, airing. */}
    <At x={18} y={6.5}>
      <path d="M-5 .3v-4.6H5V.3z" fill={C.wood} />
      <path d="M2.4.3v-4.6H5V.3z" fill={C.woodDark} />
      <path d="M-5-4.3q0-3 2.5-3h5q2.5 0 2.5 3z" fill={C.brown} />
      <Line d="M-5-4.3H5M-3 .3v-7.3M3 .3v-7.3" c={C.yellowDark} w={0.8} />
      <path d="M-1-5.2h2v2.3h-2z" fill={C.yellow} />
      <path d="M-.2-4.4h.4v.9h-.4z" fill={C.ink} />
      <Line d="M-7 1h.01M-6.2 0h.01M6.6 1h.01" c={C.yellow} w={1.5} />
    </At>
    <path d={`${scallop(-26, 3.4, 3.2, 2, 7)}${scallop(27, 2.4, 3, 1.9, 7)}`} fill={C.green} />
    <Line d={`${flecks(-26, 3, 2.4, 1.3, 6, 'h.01')}${flecks(27, 2, 2.2, 1.2, 5, 'h.01')}`} c={C.pink} w={0.9} />
  </>
);

const COTTAGES = [
  { roof: '#dba33e', print: 'thatch', door: C.teal, wall: C.cream },
  { roof: '#d8432b', print: 'tiles', door: C.green, wall: '#fbe6bf' },
  { roof: '#c4893a', print: 'thatch', door: C.redDark, wall: '#f3dcc4' },
  { roof: '#2a7f8c', print: 'tiles', door: C.yellowDark, wall: C.cream },
  { roof: '#a5522f', print: 'tiles', door: C.lilacDark, wall: '#e9e6c8' },
] as const;

/** Four beds. What people put outside is the only way to tell them apart. */
export const Cottage = ({ variant = 0 }: WorksProps) => {
  const kind = variant % COTTAGES.length;
  const look = COTTAGES[kind]!;
  return (
    <>
      <Shade w={14} h={22} />
      <Chimney x={7} y={-17} w={4.4} h={12} c={C.stone} print="stones" />
      <Wall x={-13} w={19} h={11.5} side={8} c={look.wall} />
      <Wall x={-13} w={19} h={2.6} side={8} c={C.stoneLight} d={C.stone} print="stones" />
      <Line d="M-12.4-2.4v-8.6M-4.8-2.4v-8.6M5.6-2.4v-8.6M13.4-2.4v-8.6M-13-6.7h2M5.8-6.7h2.4M12-6.7h1.6M-12.4-10l2.2 2.4M13.2-10l-2.4 2.4" c={C.brown} w={0.95} />
      <Pane x={-10.4} y={-7.8} w={3.8} h={3.6} />
      <path d="M-12.6-8.4h1.6v5h-1.6zM-6-8.4h1.6v5H-6z" fill={look.door} />
      <Line d="M-12.4-7h1.2M-12.4-5.8h1.2M-5.8-7h1.2M-5.8-5.8h1.2" c={C.paper} w={0.35} o={0.7} />
      <path d="M-11.6-3.2h6.2v1.3h-6.2z" fill={C.wood} />
      <Line d={flecks(-8.5, -3.7, 2.6, 0.5, 7, 'h.01')} c={C.red} w={1.1} />
      <Line d="M-10.6-3.4h.01M-8.4-3.2h.01M-6.6-3.4h.01" c={C.leaf} w={1} />
      <Pane x={8.6} y={-7.8} w={2.8} h={3.4} c={C.yellowDark} />
      <Door x={-1.8} w={4.4} h={8.2} c={look.door} />
      <Roof l={-16} a={-6.5} b={9} r={17.5} e={-10.8} t={-24.5} c={look.roof} print={look.print} side={5} />
      {look.print === 'thatch' && (
        <>
          <path d="M-6.5-24.5H9l1.2 1.9-1.6 1.2-1.7-1.2-1.7 1.2-1.7-1.2L1.8-21.4.1-22.6l-1.7 1.2-1.7-1.2L-5-21.4-7.7-23z" fill={C.wood} fill-opacity="0.75" />
          <Line d="M-15.4-10.5q1.4 1.3 2.8 0t2.8 0 2.8 0 2.8 0 2.8 0 2.8 0 2.8 0 2.8 0 2.8 0 2.8 0 2.8 0" c="#a87423" w={0.8} />
        </>
      )}
      <path d={scallop(13.4, -3.6, 1.8, 3.4, 8)} fill={C.green} />
      <Line d={flecks(13.4, -3.6, 1.4, 2.8, 6, 'h.01')} c={C.pink} w={0.9} />
      <path d="M-.9 2.2h2.6v1.2h-2.6zM-.4 4h2.8v1.3H-.4zM.4 6h2.9v1.3H.4z" fill={C.stoneLight} />
      {kind === 0 && (
        <>
          {/* Cabbages, and a cat who is nothing to do with them. */}
          <path d="M7 7.4 9.2 2h11.6l2 5.4z" fill="#9a6a45" />
          <Line d={grid(10.2, 3.6, 4, 2, 3.1, 2.4, 'h.01', -0.6)} c={C.greenDark} w={2.3} />
          <Line d={grid(9.9, 3.3, 4, 2, 3.1, 2.4, 'h.01', -0.6)} c={C.greenLight} w={1.3} />
          <Fence x={6.8} y={9} n={5} dx={3.2} />
          <path d="M-18.7 3q-.8-3 1-4l-.5-1.8 1.2.8 1.2-.8-.2 1.8Q-14.3 0-15 3z" fill={C.ink} />
          <Line d="M-15 2.4q2.4.3 2.2-2.2" c={C.ink} w={0.8} />
        </>
      )}
      {kind === 1 && (
        <>
          {/* Washing. The coat is the good one. */}
          <Line d="M8.5 6v-9.5M24.5 5v-9.5M8.5-3q8 2.5 16-.6" c={C.woodDark} w={0.8} />
          <path d="M10.5-2.4h4.2v5.6h-4.2z" fill={C.paper} />
          <path d="M16-1.8h4.4l1.2 2.3-1.2.6V4h-4.4V1.1l-1.2-.6z" fill={C.blue} />
          <path d="M18.4-1.8h2l1.2 2.3-1.2.6V4h-2z" fill={C.blueDark} />
          <path d="M22-2.3l1.6-.3.2 4.6H22z" fill={C.red} />
          <Logs x={-20.5} y={5} n={3} r={1.6} />
        </>
      )}
      {kind === 2 && (
        <>
          {/* Bees. They pay in kind. */}
          <path d="M9 5.5h12v1.4H9zM10 6.9h1.3v2.4H10zM18.7 6.9H20v2.4h-1.3z" fill={C.woodDark} />
          <path d="M9.6 5.5q-.3-5.6 2.7-5.8t2.7 5.8zM15.4 5.5q-.3-5.6 2.7-5.8t2.7 5.8z" fill="#e2ab48" />
          <Line d="M9.8 3.6h5M10.1 1.7h4.4M15.6 3.6h5M15.9 1.7h4.4" c={C.wood} w={0.5} />
          <path d="M11.6 5.5a.7.8 0 0 1 1.4 0zM17.4 5.5a.7.8 0 0 1 1.4 0z" fill={C.ink} />
          <Line d="M8-1.6h.01M14.8-2.6h.01M22 0h.01M21.4-3.4h.01" c={C.ink} w={0.9} />
          <path d={scallop(-17.6, 2.4, 3, 2, 7)} fill={C.leafDark} />
          <Line d={flecks(-17.6, 2, 2.2, 1.3, 7, 'h.01')} c={C.lilac} w={1} />
        </>
      )}
      {kind === 3 && (
        <>
          {/* Hens, who came with the lease. */}
          <path d="M9.5 7.6v-5l3.8-2.8 3.8 2.8v5z" fill={C.wood} />
          <path d="M8.6 3 13.3-1 18 3v1l-4.7-3.6L8.6 4z" fill={C.redDark} />
          <path d="M12 7.6V5a1.3 1.3 0 0 1 2.6 0v2.6z" fill={C.ink} />
          {[[19.6, 7.4], [23.2, 5.6], [-17, 6]].map(([x, y]) => (
            <At key={x} x={x!} y={y!}>
              <path d="M-1.9-1.7Q-1.3-3.3 0-2.6L.9-3.8q1.3-.2 1 .9L1.3-.7H-.9z" fill={C.paper} />
              <path d="M1-4.2l.4-.7.5.6z" fill={C.red} />
              <Line d="M1.9-3.2l.7.2M0-.7v.8M.6-.7v.8" c={C.orange} w={0.45} />
            </At>
          ))}
        </>
      )}
      {kind === 4 && (
        <>
          {/* A bench, for watching other people work from. */}
          <path d="M9 3.6h11v1.3H9zM9.8 4.9h1.2v2.8H9.8zM18 4.9h1.2v2.8H18zM9 .2h11v1.2H9z" fill={C.woodLight} />
          <Line d="M10.4 3.6V.2M18.6 3.6V.2" c={C.wood} w={0.7} />
          <Barrel x={23.4} y={6.5} s={0.72} />
          <path d={scallop(-17.4, 1.4, 3.4, 3, 8)} fill={C.green} />
          <Line d={flecks(-17.4, 1, 2.6, 2.2, 8, 'h.01')} c={C.orange} w={1.1} />
        </>
      )}
    </>
  );
};

const TERRACES = [['#c9573c', '#a03f29'], ['#6aa79f', '#4a857e'], ['#e0ad48', '#b98527'], ['#9583c6', '#6f5da2'], ['#d99a78', '#b27555']] as const;

/** Eight beds, an upstairs, and a shop underneath to make up the rent. */
export const Townhouse = ({ variant = 0 }: WorksProps) => {
  const [wall, dark] = TERRACES[variant % TERRACES.length]!;
  return (
    <>
      <Shade w={18} h={32} />
      <Chimney x={-15.5} y={-26} w={3.6} h={10} />
      <Chimney x={13.5} y={-26} w={3.6} h={9} />
      {/* The one with steps. */}
      <path d="M-18 .3V-23.5h2.8v-3.7h2.8v-3.7h2.8v-3.6h4.2v3.6h2.8v3.7h2.8v3.7H1.6V.3z" fill={wall} />
      <path d="M-5.4.3v-34.8h.8v3.6h2.8v3.7H1v3.7h.6V.3z" fill={dark} fill-opacity="0.55" />
      <path d="M-18 .3V-23.5h2.8v-3.7h2.8v-3.7h2.8v-3.6h4.2v3.6h2.8v3.7h2.8v3.7H1.6V.3z" fill="url(#t-bricks)" />
      <Line d="M-18.5-23.7h3.4v-3.7h2.8v-3.7h2.8v-3.6h4.2v3.6h2.8v3.7h2.8v3.7h1.6" c={C.cream} w={1.2} />
      <g style={SNOW}>
        <Line d="M-18.4-24.6h2.6M-15-28.3h2M-12.2-32h2M-9.2-35.6h3.8M-4.8-32h2M-2-28.3h2" c={C.paper} w={1.2} />
      </g>
      <path d="M-9.6-26.5a2.1 2.1 0 0 1 4.2 0v2.6h-4.2z" fill={C.brownDark} />
      <Line d="M-7.5-30.5v2.4M-8.7-28.1h2.4" c={C.ironDark} w={0.7} />
      {[-15.9, -10, -4].map((x) => (
        <g key={x}>
          <Pane x={x} y={-21.6} w={3.2} h={4} frame={C.cream} c={x === -10 ? C.yellow : C.teal} />
          <Pane x={x} y={-14} w={3.2} h={4} frame={C.cream} c={x === -4 ? C.teal : C.yellow} />
        </g>
      ))}
      <Line d="M-18-16.3H1.6M-18-8.6H1.6" c={C.cream} w={0.7} />
      <Door x={-15.7} w={4.2} h={6.4} c={C.greenDark} />
      <path d="M-9.5-1.2V-6.4H-.4v5.2z" fill={C.brownDark} />
      <path d="M-8.8-1.9v-3.8h7.7v3.8z" fill={C.yellowLight} />
      <Line d="M-7.4-2.4h.01M-5.6-2.4h.01M-3.8-2.4h.01M-2-2.4h.01" c={C.red} w={1.4} />
      <path d="M-10.6-6.2-9.2-9h8.4L.6-6.2z" fill={C.paper} />
      <path d="M-10.6-6.2-9.2-9h1.7l-.8 2.8zM-6-6.2-5.7-9h1.7v2.8zM-1.6-6.2-2.3-9h1.6L.6-6.2z" fill={C.red} />
      <path d="M-10.6-6.3h2.3q0 1.4-1.15 1.4t-1.15-1.4zM-6-6.3h2q0 1.4-1 1.4t-1-1.4zM-1.6-6.3H.6q0 1.4-1.1 1.4t-1.1-1.4z" fill={C.red} />
      {/* The one that leans on it. */}
      <Wall x={1.6} w={12.4} h={8} side={5} c={C.stoneLight} d={C.stoneDark} print="stones" />
      <path d="M.8-7.6v-14.4L8-35.2 15.2-22v14.4z" fill={C.cream} />
      <path d="M15.2-7.6V-22l5.2.4v14z" fill={C.creamDark} />
      <Line d="M1.4-7.8v-14M14.6-7.8v-14M8-7.8v-21M.8-14.8h19.4M1-22h14M1.6-8.4l5.6-5.8M14.4-8.4 8.8-14.2M3-21.6 8-29l5 7.4M19.8-8v-13.4" c={C.brown} w={0.95} />
      <path d="M8-36.6h5.6l7.6 14.4H15.4z" fill="#8c4a2c" />
      <path d="M8-36.6h5.6l7.6 14.4H15.4z" fill="url(#t-tiles)" />
      <path d="M8-36.6h5.6l7.6 14.4H15.4z" fill={C.ink} fill-opacity="0.18" />
      <Gable l={-1} m={8} r={17} e={-21} t={-37} w={2.4} c="#8c4a2c" />
      <Line d="M.6-7.7h19.9" c={C.brownDark} w={1.2} />
      <Pane x={3.2} y={-13.4} w={3} h={3.8} />
      <Pane x={9.8} y={-13.4} w={3} h={3.8} />
      <Pane x={3.2} y={-20.6} w={3} h={3.8} c={C.teal} />
      <Pane x={9.8} y={-20.6} w={3} h={3.8} />
      <Pane x={6.8} y={-27.4} w={2.4} h={2.6} />
      <Pane x={16.6} y={-13.4} w={2} h={3.4} c={C.yellowDark} />
      <Door x={4} w={4} h={6.4} c={C.redDark} />
      <Pane x={10.2} y={-5} w={2.6} h={2.6} />
      <Sign x={14} y={-6.4} reach={4}>
        <path d="M-2.2 0h4.4v3.4h-4.4z" fill={C.teal} />
        <path d="M-1.2 2.4 0 .8l1.2 1.6z" fill={C.yellow} />
      </Sign>
      <path d={scallop(-20.6, -0.4, 2.4, 2.2, 7)} fill={C.green} />
      <path d="M-22.6 2.6l.7-2.8h2.8l.7 2.8z" fill={C.redDark} />
      <path d={scallop(21.6, 0.6, 2.2, 2, 7)} fill={C.greenLight} />
      <path d="M19.7 3.6l.6-2.6h2.7l.6 2.6z" fill={C.redDark} />
      <path d="M-13.8 3.4h4v1.2h-4zM-8 3.8h4.2V5H-8zM-2 3.4h4.2v1.2H-2zM4 3.8h4.2V5H4z" fill={C.stoneLight} />
    </>
  );
};

/** Water, gossip, and about half as many funerals. */
export const Well = (_: WorksProps) => (
  <>
    <ellipse cy="2" rx="22" ry="8.4" fill={C.stoneDark} fill-opacity="0.35" />
    <ellipse cy="1.2" rx="21" ry="7.8" fill={C.stoneLight} />
    <ellipse cy="1.2" rx="21" ry="7.8" fill="url(#t-stones)" />
    <ellipse cy="1.4" rx="12.6" ry="4.6" fill="none" stroke={C.stoneDark} stroke-width="0.6" stroke-dasharray="2.4 1.2" />
    <Shade w={8} h={16} />
    <path d="M-8 .4v-6.6H8V.4Q0 4.4-8 .4z" fill={C.stoneLight} />
    <path d="M3 2v-8.2h5V.4Q6 1.6 3 2z" fill={C.stoneDark} />
    <path d="M-8 .4v-6.6H8V.4Q0 4.4-8 .4z" fill="url(#t-stones)" />
    <ellipse cy="-6.2" rx="8" ry="2.4" fill={C.stone} />
    <ellipse cy="-6.2" rx="6.3" ry="1.7" fill={C.ink} />
    <path d="M-5.4-5.6q5.4 1.8 10.8 0-1.4 1.2-5.4 1.2T-5.4-5.6z" fill={C.river} />
    <path d="M-7.8-6v-12.2h1.7V-6zM6.1-6v-12.2h1.7V-6z" fill={C.woodDark} />
    <Line d="M-7.4-13.6H7.4" c={C.woodLight} w={1.5} />
    <Line d="M-2-14.4v1.8M-.8-14.4v1.8M.4-14.4v1.8M1.6-14.4v1.8" c={C.creamDark} w={0.7} />
    <Line d="M7.6-13.6h2.6v2.6h1.6" c={C.ironDark} w={0.9} />
    <Line d="M.2-12.6v3.4" c={C.creamDark} w={0.6} />
    <path d="M-1.8-9.2h4l-.6 3.4h-2.8z" fill={C.wood} />
    <Line d="M-1.6-8h3.6" c={C.ironDark} w={0.5} />
    <path d="M-11.5-17-1-25h2L11.5-17z" fill={C.red} />
    <path d="M1-25l10.5 8H4z" fill={C.redDark} />
    <path d="M-11.5-17-1-25h2L11.5-17z" fill="url(#t-tiles)" />
    <g style={SNOW}>
      <path d="M-7-20.5-1.2-25.8h2.4L7-20.5q-1.7 1.6-3 .2-1.6 1.8-3 .2-1.6 1.7-3 .1-1.8 1.4-3-.1-1 .6-2 .1z" fill={C.paper} />
    </g>
    <circle cy="-26" r="1" fill={C.yellow} />
    {/* The trough, and whoever left the buckets. */}
    <path d="M-21 5.2v-4h9.5v4z" fill={C.stone} />
    <path d="M-14.4 5.2v-4h2.9v4z" fill={C.stoneDeep} />
    <path d="M-20.3 1.2h8.1v1.2h-8.1z" fill={C.river} />
    <path d="M11.6 6.2h4.4l-.7-4h-3zM17.4 5h3.6l-.6-3.2H18z" fill={C.wood} />
    <Line d="M12.1 2.2q1.7-2.7 3.4 0M18 1.8q1.2-2.2 2.4 0M11.9 4.6h3.8M17.7 3.8h3" c={C.ironDark} w={0.55} />
    <ellipse cx="13.8" cy="2.2" rx="1.6" ry="0.5" fill={C.river} />
    <path d={`${scallop(-23, -1.6, 3, 2.2, 7)}${scallop(22.4, -2.4, 2.8, 2, 7)}`} fill={C.green} />
    <Line d={`${flecks(-23, -2, 2.2, 1.5, 6, 'h.01')}${flecks(22.4, -2.8, 2, 1.3, 5, 'h.01')}`} c={C.paper} w={0.95} />
  </>
);

/** The wages come back by the jug. */
export const Tavern = (_: WorksProps) => (
  <>
    <Shade w={20} h={32} />
    <Chimney x={11} y={-25} w={5} h={13} c={C.stone} print="stones" />
    <Wall x={-18} w={29} h={10.5} side={7} c={C.stoneLight} d={C.stoneDark} print="stones" />
    <Wall x={-19.2} y={-10} w={30.8} h={10.5} side={7.6} />
    <Line
      d="M-18.6-10v-10.2M-11.4-10v-10.2M-3.6-10v-10.2M4.2-10v-10.2M11.2-10v-10.2M18.6-10v-10.2M-19-15.4h2M-12.6-15.4h2.2M-4.6-15.4h2M3.2-15.4h2M10.4-15.4h2M-18.4-19.6l3 3M11-19.6l-3 3M18.4-19.6l-6.6 9"
      c={C.brown}
      w={1.05}
    />
    <path d="M-20-10.8h39.6v1.8h-39.6z" fill={C.brownDark} />
    {[-16.8, -9.2, -1.4, 6].map((x, i) => (
      <Pane key={x} x={x} y={-17.6} w={3.8} h={4.4} c={i === 2 ? C.orange : C.yellow} />
    ))}
    <Pane x={13.4} y={-17.6} w={3} h={4.2} c={C.yellowDark} />
    <Roof l={-23} a={-14.5} b={14} r={23.5} e={-19.6} t={-35} c="#cf5a2c" side={6} />
    {/* Two dormers, let by the hour to people who can't manage the stairs. */}
    {[-11.5, 1.5].map((x) => (
      <g key={x}>
        <path d={`M${x} -23.6v-4.4l3.3-3.6 3.3 3.6v4.4z`} fill={C.cream} />
        <path d={`M${x + 4.6} -23.6v-6.2l2 1.8v4.4z`} fill={C.creamDark} />
        <Pane x={x + 2} y={-27.4} w={2.6} h={2.6} />
        <Gable l={x - 1.4} m={x + 3.3} r={x + 8} e={-27.2} t={-33} w={1.5} c="#a5431f" />
      </g>
    ))}
    <Pane x={-15.4} y={-7} w={5} h={4.2} c={C.orange} />
    <Pane x={5.4} y={-7} w={4.6} h={4.2} />
    <Door x={-5.2} w={5.6} h={8.6} c={C.green} />
    <Lantern x={-7.6} y={-8} />
    {/* The Overdraught. */}
    <Sign x={-19.4} y={-8.6} reach={-7}>
      <path d="M-3.8 0h7.6v7h-7.6z" fill={C.yellow} />
      <path d="M-3.1.7h6.2v5.6h-6.2z" fill={C.redDark} />
      <path d="M-1.7 2.2h2.6v3.2h-2.6z" fill={C.yellowLight} />
      <path d="M-2 1.4q.9-.9 1.6-.2.9-.5 1.5.4v.9H-2z" fill={C.paper} />
      <Line d="M.9 2.8h1v1.6h-1" c={C.yellowLight} w={0.6} />
    </Sign>
    <Cask x={15.8} y={0.6} r={3} />
    <Barrel x={21.6} y={2.4} s={0.9} />
    <Barrel x={13.6} y={5} s={0.95} />
    {/* A table outside, for the view of the counting house. */}
    <At x={-15} y={5.6}>
      <path d="M-7-3.6H7v1.5H-7z" fill={C.woodLight} />
      <path d="M3-3.6h4v1.5H3z" fill={C.wood} />
      <Line d="M-4.5-2.2-6 1M-4.5-2.2-3 1M4.5-2.2 3 1M4.5-2.2 6 1" c={C.woodDark} w={0.9} />
      <path d="M-8 1.2H8v1H-8z" fill={C.wood} />
      <path d="M-4.2-6.4h2.2v2.8h-2.2zM1.6-6.4h2.2v2.8H1.6z" fill={C.yellow} />
      <Line d="M-4.3-6.6h2.4M1.5-6.6h2.4" c={C.paper} w={1.1} />
      <Line d="M-2-5.8h.8v1.4H-2M3.8-5.8h.8v1.4h-.8" c={C.yellowDark} w={0.5} />
      <Line d="M-.8-4.1h1.4" c={C.brownDark} w={1.1} />
    </At>
  </>
);

/** The bell also works as a clock, and never needs paying. */
export const Chapel = (_: WorksProps) => (
  <>
    <Shade w={20} h={36} />
    {/* A yew. It was here first and expects to be here last. */}
    <At x={24} y={-3}>
      <path d="M-1 .3v-6h2v6z" fill={C.brownDark} />
      <path d="M0-21Q7-13 5.6-5.4 0-2.6-5.6-5.4-7-13 0-21z" fill={C.greenDark} />
      <path d="M0-21q-7 8-5.6 15.6Q-3-4-1-4-4.4-11 0-21z" fill={C.green} />
      <Line d="M-3.6-9l1.2-2M-2-13l1.2-2M-1-8l1.2-2M2-10l1.2-2M1.4-14.6l1-1.6M-4-6l1-1.4M3-6.4l1-1.6" c={C.greenLight} w={0.5} />
    </At>
    <Wall x={-9} w={24} h={13.5} side={5} c="#e4ddd0" d={C.stone} print="stones" />
    <path d="M-5.4.3v-12l1.7-1.4 1.7 1.4v12zM2.6.3v-12l1.7-1.4 1.7 1.4v12zM10.6.3v-12l1.7-1.4 1.7 1.4v12z" fill={C.stoneLight} />
    <path d="M-3.7.3v-13.4l1.7 1.4v12zM4.3.3v-13.4l1.7 1.4v12zM12.3.3v-13.4l1.7 1.4v12z" fill={C.stoneDark} />
    <Arch x={-1.2} y={-2.4} w={3} h={8.4} c={C.teal} point />
    <Arch x={6.8} y={-2.4} w={3} h={8.4} c={C.red} point />
    <Line d="M-.8-5h2.2M7.2-5h2.2" c={C.yellow} w={0.9} />
    <Line d="M.3-7.6h.01M8.3-7.6h.01" c={C.yellowLight} w={1.3} />
    <Roof l={-11} a={-8} b={13} r={22.5} e={-12.8} t={-27.5} c="#6c6fa6" side={6} />
    <Line d="M13-27.5v-3.8M11.5-30h3" c={C.yellow} w={0.9} />
    {/* The tower. */}
    <Wall x={-23} w={11} h={32} side={5} c="#ece5d8" d={C.stoneDark} print="stones" />
    <path d="M-24.4.3v-9l1.8-2v11zM-8 .3v-9l1.4 1.6V.3z" fill={C.stone} />
    <path d="M-24-32h17.6v-2.2H-24zM-23.6-18.6h16.8v1.3h-16.8z" fill={C.stoneLight} />
    <Spire x={-15.2} w={9.6} e={-33.8} t={-54} c="#6c6fa6" />
    <Line d="M-15.2-54v-5M-17.2-57h4" c={C.yellow} w={1.1} />
    <path d="M-20.4-21.4v-5.2a2.9 2.9 0 0 1 5.8 0v5.2z" fill={C.ink} />
    <path d="M-19.4-23q0-3.8 1.9-4.2t1.9 4.2l.7.7h-5.2z" fill={C.yellow} />
    <path d="M-17.4-27.2q1.8.6 1.8 4.2l.7.7h-2.4z" fill={C.yellowDark} />
    <circle cx="-17.5" cy="-21.7" r="0.6" fill={C.yellowDark} />
    <circle cx="-17.5" cy="-14.2" r="2.9" fill={C.stoneDark} />
    <circle cx="-17.5" cy="-14.2" r="2.2" fill={C.teal} />
    <path d="M-17.5-16.4a2.2 2.2 0 0 1 1.9 3.3l-1.9-1.1zM-19.4-13.1a2.2 2.2 0 0 1 0-2.2l1.9 1.1z" fill={C.red} />
    <path d="M-15.6-13.1a2.2 2.2 0 0 1-1.9 1.1v-2.2z" fill={C.yellow} />
    <circle cx="-17.5" cy="-14.2" r="0.6" fill={C.paper} />
    <Door x={-20} w={5} h={8.2} c={C.redDark} />
    {/* The congregation's more reliable half. */}
    <path d="M1 7.6v-3.8a1.9 1.9 0 0 1 3.8 0v3.8zM8 6.4V3a1.7 1.7 0 0 1 3.4 0v3.4zM15 7.8V4.4a1.9 1.9 0 0 1 3.8 0v3.4z" fill={C.stoneLight} />
    <path d="M3.4 7.6V2.1a1.9 1.9 0 0 1 1.4 1.7v3.8zM10.2 6.4V1.5A1.7 1.7 0 0 1 11.4 3v3.4zM17.4 7.8V2.7a1.9 1.9 0 0 1 1.4 1.7v3.4z" fill={C.stoneDark} />
    <Line d="M1.9 4.2h1.4M1.9 5.4h1.4M8.8 3.4h1.2M15.9 4.8h1.4" w={0.4} o={0.6} />
    <Line d="M0 8l-.4-1.4M.7 8V6.4M5.6 8l.5-1.5M12.2 6.8l.4-1.4M14 8.2l-.3-1.4M19.6 8.2l.5-1.4" c={C.leafDark} w={0.55} />
    <Line d="M6.4 7.2h.01M13 7.6h.01" c={C.red} w={1.2} />
    <Fence x={-26} y={7.4} n={3} dx={2.9} h={3} c={C.paper} />
    <Fence x={-13} y={8.4} n={3} dx={2.9} h={3} c={C.paper} />
  </>
);

/** Some of what's been delivered. Whether it's the right some is another matter. */
export const Materials = ({ stone }: { stone: boolean }) => (
  <>
    <Logs x={-22} y={7} n={4} r={1.7} />
    {stone && <Blocks x={12} y={7.4} cols={3} rows={2} />}
    <Ladder x={-3} y={6} h={13} lean={4} />
  </>
);
