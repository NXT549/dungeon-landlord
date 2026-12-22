/** Pencil marks over the board: where something could go, what's picked, who a place serves. Cheap to draw again. */
import type { BuildingId, GoodId } from '../../data';
import { HEXES } from '../../sim/hex';
import { GoodMark } from '../art/goods';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import { still } from '../still';
import { Works } from './buildings';
import { FOOT, centre, hexPath, lane, outline, tile } from './geometry';
import { chartOf } from './Sea';

const RING = tile(1.6);
const INNER = tile(4.4);

/** A figure on a plate, with its good beside it. The best ones are on mustard, and have a star. */
const Plate = ({ x, y, show, good, best }: { x: number; y: number; show: string; good?: GoodId; best: boolean }) => {
  const icon = good ? 14 : 0;
  const star = best ? 10 : 0;
  const w = show.length * 7 + icon + star + 9;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${-w / 2} -8.5h${w}v17h${-w}z`} fill={C.ink} fill-opacity="0.35" transform="translate(1.3 1.6)" />
      <path d={`M${-w / 2} -8.5h${w}v17h${-w}z`} fill={best ? C.yellow : C.paper} stroke={C.ink} stroke-width="1.2" />
      {good && <GoodMark id={good} x={-w / 2 + 9.5} y={0} size={14} />}
      <text x={(icon - star) / 2 + 0.5} y="4.6" text-anchor="middle" font-size="13" font-weight="750" fill={C.ink}>
        {show}
      </text>
      {best && <path d="M0-4.6 1.4-1.5l3.3.3-2.5 2.2.8 3.3L0 2.6-3 4.3l.8-3.3-2.5-2.2 3.3-.3z" transform={`translate(${w / 2 - 8.5} .4)`} fill={C.ink} />}
    </g>
  );
};

export interface ChoicesProps {
  letters: string;
  /** Where it could go: "hex:figure:best", joined by spaces. */
  spots: string;
  good?: GoodId;
}

/** Everywhere that would do, with what it would be worth there. Everywhere else is in the shade. */
export const Choices = still<ChoicesProps>(({ letters, spots, good }) => {
  const { sea } = chartOf(letters);
  const list = spots.split(' ').filter(Boolean).map((s) => s.split(':') as [string, string, string]);
  const can = new Set(list.map(([at]) => Number(at)));
  const shade = Array.from({ length: HEXES }, (_, at) => (sea[at] || can.has(at) ? '' : hexPath(at))).join('');
  return (
    <>
      <path d={shade} fill={C.ink} fill-opacity="0.42" />
      {list.map(([at]) => (
        <g key={at} data-at={at} transform={`translate(${centre(Number(at)).join(' ')})`}>
          <path d={RING} fill="none" stroke={C.ink} stroke-width="4" stroke-linejoin="round" />
          <path d={RING} fill={C.paper} fill-opacity="0.14" stroke={C.paper} stroke-width="2.2" stroke-linejoin="round" />
        </g>
      ))}
      {list.map(([at, show, best]) => {
        const [x, y] = centre(Number(at));
        return show && <Plate key={`p${at}`} x={x} y={y + 2} show={show} good={good} best={best === '1'} />;
      })}
    </>
  );
});

/** What it'll look like, before anybody has to pay for it. */
export const Ghost = still<{ what: BuildingId; at: number; ok: boolean }>(({ what, at, ok }) => {
  const [x, y] = centre(at);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={RING} fill={ok ? C.paper : C.red} fill-opacity={ok ? 0.55 : 0.4} stroke={C.ink} stroke-width="5" stroke-linejoin="round" />
      <path d={RING} fill="none" stroke={ok ? C.yellow : C.red} stroke-width="3" stroke-linejoin="round" />
      {ok ? (
        <g transform={`translate(0 ${FOOT})`} opacity="0.9">
          <Works what={what} level={1} sails />
        </g>
      ) : (
        <>
          <Line d="M-9-9 9 9M9-9-9 9" c={C.ink} w={7} />
          <Line d="M-9-9 9 9M9-9-9 9" c={C.paper} w={4} />
        </>
      )}
    </g>
  );
});

/** A line round every hex that somewhere reaches. */
export const Reach = still<{ hexes: string }>(({ hexes }) => {
  const near = new Set(hexes.split(' ').map(Number));
  const d = outline((at) => near.has(at));
  return (
    <>
      <path d={d} fill={C.yellow} fill-opacity="0.16" stroke={C.ink} stroke-width="4.6" stroke-linejoin="round" stroke-opacity="0.55" />
      <path d={d} fill="none" stroke={C.yellow} stroke-width="2.6" stroke-linejoin="round" stroke-dasharray="7 4" />
    </>
  );
});

/** The walk from a workplace to its nearest store, which is what `haul` charges for. */
export const Way = still<{ hexes: string }>(({ hexes }) => {
  const way = hexes.split(' ').map(Number);
  const d = way.slice(1).map((at, i) => lane(way[i]!, at).d).join('');
  return (
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d={d} stroke={C.ink} stroke-width="6" stroke-opacity="0.7" />
      <path d={d} stroke={C.yellow} stroke-width="3" stroke-dasharray=".1 6" />
    </g>
  );
});

/** The hex with its file open. */
export const Picked = still<{ at: number }>(({ at }) => (
  <g transform={`translate(${centre(at).join(' ')})`}>
    <path d={RING} fill="none" stroke={C.ink} stroke-width="6" stroke-linejoin="round" />
    <path d={RING} fill="none" stroke={C.yellow} stroke-width="3.4" stroke-linejoin="round" />
    <path d={INNER} fill="none" stroke={C.paper} stroke-width="0.9" stroke-linejoin="round" stroke-opacity="0.8" />
  </g>
));

/** The hex under the pointer, or under the arrow keys, which is drawn to be seen from further off. */
export const Cursor = still<{ at: number; keys: boolean }>(({ at, keys }) => (
  <g transform={`translate(${centre(at).join(' ')})`}>
    <path d={RING} fill={C.paper} fill-opacity={keys ? 0.22 : 0.12} stroke={C.ink} stroke-width={keys ? 5 : 3} stroke-linejoin="round" stroke-opacity={keys ? 1 : 0.55} />
    <path d={RING} fill="none" stroke={C.paper} stroke-width={keys ? 2.6 : 1.6} stroke-linejoin="round" stroke-dasharray={keys ? '9 5' : undefined} />
  </g>
));

/** A name tag stuck in a hex: where somebody lives, where they work. */
export const Tag = still<{ at: number; text: string }>(({ at, text }) => {
  const [x, y] = centre(at);
  const w = text.length * 5.8 + 13;
  return (
    <g transform={`translate(${x} ${y - 31})`}>
      <path d={`M${-w / 2} -9h${w}v15H4.5L0 11-4.5 6h${4.5 - w / 2}z`} fill={C.ink} stroke={C.paper} stroke-width="1.2" stroke-linejoin="round" />
      <text y="2.3" text-anchor="middle" font-size="10.5" font-weight="700" fill={C.paper}>
        {text}
      </text>
    </g>
  );
});
