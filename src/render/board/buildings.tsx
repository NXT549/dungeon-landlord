/** Everything that can be built, half built, or burnt. */
import type { FunctionComponent } from 'preact';
import type { BuildingId } from '../../data/types';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { flecks, scallop } from '../art/strokes';
import { still } from '../still';
import { Bakery, Brewhouse, Farm, Fishery, HUB_OF_MILL, Mill, Sails } from './food';
import { Guildhall, Lighthouse, Minster } from './great';
import { Chapel, Cottage, Hall, Tavern, Townhouse, Well, type WorksProps } from './homes';
import { At, Blocks, Crate, Ladder, Logs, Sack } from './parts';
import { Shade } from './pieces';
import { Counting, Market, Storehouse, Yard } from './trades';
import { Mine, Quarry, Sheepfold, Smithy, Weaver, Woodcutter } from './works';

const WORKS: Record<BuildingId, FunctionComponent<WorksProps>> = {
  hall: Hall,
  cottage: Cottage,
  townhouse: Townhouse,
  storehouse: Storehouse,
  woodcutter: Woodcutter,
  fishery: Fishery,
  farm: Farm,
  sheepfold: Sheepfold,
  quarry: Quarry,
  mine: Mine,
  mill: Mill,
  bakery: Bakery,
  brewhouse: Brewhouse,
  weaver: Weaver,
  smithy: Smithy,
  well: Well,
  tavern: Tavern,
  chapel: Chapel,
  market: Market,
  yard: Yard,
  counting: Counting,
  minster: Minster,
  guildhall: Guildhall,
  lighthouse: Lighthouse,
};

/** Where smoke comes from while there's somebody in, from the doorstep. */
export const CHIMNEY: Partial<Record<BuildingId, readonly [number, number]>> = {
  hall: [10, -34],
  cottage: [9, -31],
  townhouse: [-13.6, -38],
  tavern: [13.5, -40],
  bakery: [13.4, -30],
  brewhouse: [13.4, -37],
  smithy: [9.4, -34],
  weaver: [9, -39],
  fishery: [-9.6, -28],
  woodcutter: [-7.8, -26],
};

const Ground = () => (
  <>
    <path d="M-27 9-20-10H20l7 19z" fill="#c9a06a" />
    <path d="M-27 9-20-10H20l7 19z" fill="url(#t-dots)" />
  </>
);

/** Ground broken, a frame up, and then walls: `stage` is 0 to 2. */
const Site = ({ stage }: { stage: number }) => (
  <>
    <Ground />
    {stage === 0 && (
      <>
        <Line d="M-20 5.6-14.6-7H14.6L20 5.6z" c={C.paper} w={0.8} />
        <Line d="M-20 6.6v-4.4M-14.6-6v-4M14.6-6v-4M20 6.6v-4.4" c={C.woodDark} w={1.2} />
        <path d="M-12 3-8.6-4.6H9L12.4 3z" fill="#8d6238" />
        <path d="M-12 3-8.6-4.6H9L8.4-3.4H-7.8L-10.4 3z" fill={C.brownDark} fill-opacity="0.55" />
        <Line d={flecks(1, -0.6, 8.6, 2.6, 12, 'h.01')} c="#c9a06a" w={1.2} />
        <Line d="M4 2.6 9.4-8.6" c={C.woodLight} w={1.1} />
        <path d="M2.4 5.2q-.8-2.4.8-3.6l2 .9q.4 2-1 3.4z" fill={C.ironLight} />
        <path d="M-6.4 1.4q1.6-3.6 5-3.2t4 3.4q-4.4 1.6-9-.2z" fill="#6d4a2b" />
      </>
    )}
    {stage >= 1 && (
      <>
        <Shade w={14} h={stage === 1 ? 14 : 20} />
        <path d="M-15 .4v-3h28v3z" fill={C.stoneLight} />
        <path d="M8 .4v-3h7v3z" fill={C.stoneDark} />
        <path d="M-15 .4v-3h30v3z" fill="url(#t-stones)" />
        {stage === 2 && (
          <>
            <path d="M-14-2.4v-9h12v3.4H8v5.6z" fill={C.cream} />
            <path d="M8-2.4V-8h6v5.6z" fill={C.creamDark} />
            <path d="M-14-2.4v-9h12v3.4h16v5.6z" fill="url(#t-bricks)" />
            <Line d="M-16-14.6-7-25H7l9 10.4M-10.6-14.6-3-25M-5-14.6.6-25M1-14.6 4-25M6.6-14.6 7-25M11.4-14.6 7-25" c={C.wood} w={1.15} />
            <Line d="M-7-25H7" c={C.woodLight} w={1.2} />
          </>
        )}
        <Line d="M-14-2.4v-12M-5-2.4v-12M4-2.4v-12M14-2.4v-12M-14.6-14.4h29.2M-14-3.6l8.6-10.4M14-3.6 4.6-14" c={C.woodLight} w={1.35} />
        <Line d="M-13.4-2.4v-12M-4.4-2.4v-12M4.6-2.4v-12M14.6-2.4v-12" c={C.wood} w={0.5} />
      </>
    )}
    <Logs x={-23} y={8} n={4} r={1.75} />
    <Blocks x={12} y={8.4} cols={3} rows={2} />
    <Sack x={7.4} y={8} s={0.8} />
    {stage >= 1 && <Ladder x={-3} y={6} h={stage === 1 ? 14 : 20} lean={3.4} />}
  </>
);

/** Poles and planks round something that already works, and will again when they've gone. */
const Scaffold = () => (
  <>
    <Line d="M-21 6V-26M-10 8V-26M10 8V-26M21 6V-26" c={C.woodDark} w={1.15} />
    <Line d="M-22.4-7.6h45M-22.4-18.6h45" c={C.brownDark} w={2.2} />
    <Line d="M-22.4-8h45M-22.4-19h45" c={C.woodLight} w={1.3} />
    <Line d="M-21-7.6-10-18.6M21-7.6 10-18.6M-21-19l3-6M21-19l-3-6" c={C.wood} w={0.8} />
    <Ladder x={-17.4} y={7} h={15} lean={2.4} />
    <Ladder x={12.6} y={-8} h={11} lean={1.6} />
    <At x={3} y={-19.4}>
      <path d="M-2 0l-.5-3.2h5L2 0z" fill={C.wood} />
      <path d="M-2.4-3.2q2.4-2 4.8 0z" fill={C.stoneLight} />
    </At>
    <Crate x={-7} y={-8.4} w={4.6} h={3.4} />
    <Line d="M16-19.4V-9M14.8-9h2.6" c={C.creamDark} w={0.6} />
    <path d="M14.6-9h3l-.4 2.6h-2.2z" fill={C.wood} />
  </>
);

/** Shut until somebody pays for it. */
const Burnt = () => (
  <>
    <path d={`${scallop(-8, -13, 8, 6, 8)}${scallop(6, -19, 8, 6.6, 9)}${scallop(12, -9, 5, 4.6, 7)}`} fill={C.ink} fill-opacity="0.78" />
    <path d={`${scallop(-7, -12, 4.4, 3.2, 7)}${scallop(7, -18, 4.6, 3.6, 7)}`} fill="#3b2320" />
    <Line d="M-15-4-4-23M-2-6 10-28M14-4 3-22M-13-15 15-11" c={C.brownDark} w={2.1} />
    <Line d="M-14.6-4.4l3-5.2M-1.6-6.4l3-5.6M13.4-4.6l-2.6-4.4M-4-13.8l6 .9" c={C.stoneDeep} w={0.7} />
    <Line d={flecks(2, -15, 13, 9, 11, 'h.01')} c={C.orange} w={1.05} />
    <Line d="M-17 5.4 17 2.6M-17 2.4 17 5.8" c={C.cream} w={1.6} />
    <Line d="M-15 7.4V.4M15 7.4V.4" c={C.woodDark} w={1.4} />
    <path d={`${scallop(-19, 6, 4, 2, 7)}${scallop(20, 6.4, 3.6, 1.8, 7)}`} fill={C.ink} />
  </>
);

export interface PictureProps {
  what: BuildingId;
  /** 0 is a building site, 1 to 3 is finished. */
  level: number;
  variant?: number;
  /** How far along a site is, 0 to 2. */
  stage?: number;
  /** Has builders on it. */
  busy?: boolean;
  hurt?: boolean;
  /** Sails that don't turn, for pictures that don't move. */
  sails?: boolean;
}

/** One building, standing on its doorstep at 0,0. */
export const Works = still<PictureProps>(({ what, level, variant = 0, stage = 0, busy = false, hurt = false, sails = false }) => {
  if (level === 0) return <Site stage={stage} />;
  const Art = WORKS[what];
  return (
    <>
      <Art level={level} variant={variant} />
      {sails && what === 'mill' && (
        <g transform={`translate(${HUB_OF_MILL.join(' ')}) rotate(28)`}>
          <Sails />
        </g>
      )}
      {hurt && <Burnt />}
      {busy && !hurt && <Scaffold />}
    </>
  );
});
