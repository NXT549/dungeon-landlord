/**
 * The board: sea, ground, roads, scenery, head offices and sights. None of it moves, so it's drawn once and
 * again only when a region changes hands. Whatever moves is in Bustle.tsx, on a sheet of its own above.
 */
import type { JSX } from 'preact';
import { setUi } from '../../app/store';
import { REGIONS, rivalDef } from '../../data';
import type { RegionDef, RivalId } from '../../data/types';
import { C } from '../art/palette';
import { still } from '../still';
import { COAST_PATH, LANES, REGION_PATHS, RIVERS, ROADS, bridges, once } from './geometry';
import { Piece } from './pieces';
import { GROUND, GroundDefs, plateWidth, spots } from './scenery';
import { SeaDefs, SeaLife, Water } from './Sea';
import { Emblem, Seat } from './seats';
import { Sight } from './sights';

type Owner = (r: RegionDef) => RivalId;

interface Item {
  y: number;
  draw: (owner: Owner) => JSX.Element;
}

/** Drawn from the back of the board to the front. */
const furniture = once(() => {
  const all: Item[] = spots().map((s, i) => ({ y: s.y, draw: () => <Piece key={i} {...s} /> }));
  for (const r of REGIONS) {
    if (r.id === 'home') continue;
    all.push({
      y: r.y,
      draw: (owner) => (
        <g key={r.id} transform={`translate(${r.x} ${r.y})`} data-region={r.id}>
          <Seat owner={owner(r)} color={rivalDef(owner(r)).color} />
        </g>
      ),
    });
    const { sight } = r;
    if (sight)
      all.push({
        y: r.y + sight.y,
        draw: (owner) => (
          <g
            key={`${r.id}-sight`}
            transform={`translate(${r.x + sight.x} ${r.y + sight.y})`}
            data-region={r.id}
            style={{ '--c': rivalDef(owner(r)).color }}
          >
            <title>{`${sight.name}. ${sight.text}`}</title>
            <Sight region={r.id} />
          </g>
        ),
      });
  }
  return all.sort((a, b) => a.y - b.y);
});

const TRACK = [...LANES, ...ROADS].map((l) => l.d).join('');

const Footbridge = ({ x, y, turn }: { x: number; y: number; turn: number }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn.toFixed(0)})`}>
    <path d="M-9-3.2h18v7.2H-9z" fill={C.ink} fill-opacity="0.25" />
    <path d="M-9-3.6h18v7H-9z" fill={C.stoneLight} />
    <path d="M-9-3.6h18v7H-9z" fill="url(#t-planks)" />
    <path d="M-10-4.6h20v1.5h-20zM-10 2.7h20v1.5h-20z" fill={C.stone} />
    <path d="M-10.5-5h2.5v2.3h-2.5zM8-5h2.5v2.3H8zM-10.5 2.3h2.5v2.3h-2.5zM8 2.3h2.5v2.3H8z" fill={C.stoneDark} />
  </g>
);

interface Props {
  /** The regions you hold, joined up, so a change is easy to spot. */
  held: string;
  /** Whether tapping a region opens it in the panel: only once the rivals are dealing. */
  live: boolean;
}

/** Who has a region, once your own purchases are counted. */
function ownerFrom(held: string): (r: RegionDef) => RivalId {
  const yours = new Set(held.split(' '));
  return (r) => (r.owner === 'you' || yours.has(r.id) ? 'you' : r.owner);
}

/** Every shape that belongs to a region carries its id, so one listener does for the lot. */
function pick(e: Event): void {
  const id = (e.target as Element).closest('[data-region]')?.getAttribute('data-region');
  if (id && id !== 'home') setUi({ layer: 'rivals', region: id, tab: 'panel' });
}

function Board({ held, live }: Props) {
  const owner = ownerFrom(held);
  const mine = REGIONS.filter((r) => owner(r) === 'you');
  return (
    <g class={live ? 'land live' : 'land'} onClick={live ? pick : undefined}>
      <defs>
        <clipPath id="land">
          <path d={COAST_PATH} />
        </clipPath>
        {REGIONS.map((r) => (
          <clipPath key={r.id} id={`r-${r.id}`}>
            <path d={REGION_PATHS[r.id]} />
          </clipPath>
        ))}
        <SeaDefs />
        <GroundDefs />
      </defs>
      <Water />
      {/* The board's thickness, then its edge. */}
      <path d={COAST_PATH} transform="translate(5 9)" fill={C.ink} stroke={C.ink} stroke-width="12" stroke-linejoin="round" opacity="0.35" />
      <path d={COAST_PATH} transform="translate(2.5 4.5)" fill={C.creamDeep} stroke={C.creamDeep} stroke-width="12" stroke-linejoin="round" />
      <path d={COAST_PATH} fill={C.paper} stroke={C.paper} stroke-width="12" stroke-linejoin="round" />
      <path d={COAST_PATH} fill="none" stroke={C.ink} stroke-width="7.4" stroke-linejoin="round" />
      <path d={COAST_PATH} fill="none" stroke={C.paper} stroke-width="6.2" stroke-linejoin="round" />
      <g clip-path="url(#land)">
        {REGIONS.map((r) => (
          <g key={r.id} data-region={r.id}>
            <title>{owner(r) === 'you' ? `${r.name}: yours` : `${r.name}: ${rivalDef(r.owner).name}`}</title>
            <path d={REGION_PATHS[r.id]} fill={GROUND[r.terrain]} />
            <path d={REGION_PATHS[r.id]} fill={`url(#g-${r.terrain})`} />
            {r.id !== 'home' && <path d={REGION_PATHS[r.id]} fill={rivalDef(owner(r)).color} fill-opacity="0.17" />}
            <g clip-path={`url(#r-${r.id})`}>
              {r.id !== 'home' && <path d={REGION_PATHS[r.id]} fill="none" stroke={rivalDef(owner(r)).color} stroke-width="17" stroke-linejoin="round" stroke-opacity="0.5" />}
            </g>
          </g>
        ))}
        <path d={COAST_PATH} fill="none" stroke="#f3dfae" stroke-width="9" stroke-linejoin="round" />
        <path d={COAST_PATH} fill="none" stroke="#d2b06a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray=".1 2.6" stroke-opacity="0.6" />
        {REGIONS.map((r) => (
          <path key={r.id} d={REGION_PATHS[r.id]} fill="none" stroke={C.paper} stroke-width="3.2" stroke-linejoin="round" />
        ))}
        {REGIONS.map((r) => (
          <path key={r.id} d={REGION_PATHS[r.id]} fill="none" stroke={C.ink} stroke-width="0.7" stroke-linejoin="round" stroke-dasharray="3.5 1.6 .6 1.6" />
        ))}
        {RIVERS.map((r, i) => (
          <g key={i} fill="none" stroke-linecap="round" stroke-linejoin="round">
            <path d={r.d} stroke="#4f8f63" stroke-width={r.width + 2.6} stroke-opacity="0.55" />
            <path d={r.d} stroke={C.river} stroke-width={r.width} />
            <path d={r.d} stroke="#5fb0ad" stroke-width={r.width * 0.55} />
            <path d={r.d} stroke={C.river} stroke-width={r.width * 0.38} />
            <path d={r.d} stroke="#cfeae6" stroke-width="0.8" stroke-dasharray="6 9 3 12" />
          </g>
        ))}
        {mine.map((r) => (
          <path key={r.id} d={REGION_PATHS[r.id]} fill="none" stroke={rivalDef('you').color} stroke-width="5" stroke-linejoin="round" />
        ))}
        {mine.map((r) => (
          <path key={r.id} d={REGION_PATHS[r.id]} fill="none" stroke={C.paper} stroke-width="1.1" stroke-linejoin="round" stroke-dasharray="4 3" />
        ))}
        <g fill="none" stroke-linecap="round" stroke-linejoin="round">
          <path d={TRACK} stroke={C.ink} stroke-width="6.6" stroke-opacity="0.22" transform="translate(.7 1)" />
          <path d={TRACK} stroke="#b98e5c" stroke-width="6.2" />
          <path d={TRACK} stroke={C.cream} stroke-width="4.8" />
          <path d={TRACK} stroke="#dcc193" stroke-width="4.8" stroke-dasharray=".7 5.3" stroke-linecap="butt" />
        </g>
        {bridges().map((b, i) => (
          <Footbridge key={i} {...b} />
        ))}
      </g>
      <SeaLife />
      {furniture().map((f) => f.draw(owner))}
    </g>
  );
}

export const Land = still<Props>(Board);

/** The name plates, which go on last so no tree can stand on one. Up `close` they needn't be so big. */
function Plates({ held, live, close }: Props & { close: boolean }) {
  const owner = ownerFrom(held);
  return (
    <g class={live ? 'land live' : 'land'} onClick={live ? pick : undefined}>
      {REGIONS.filter((r) => r.id !== 'home').map((r) => {
        const w = plateWidth(r);
        const who = owner(r);
        const color = rivalDef(who).color;
        return (
          <g key={r.id} transform={`translate(${r.x} ${r.y + (close ? 4 : 0)})${close ? ' scale(.66)' : ''}`} data-region={r.id}>
            <title>{who === 'you' ? `${r.name}: yours` : `${r.name}: ${rivalDef(who).name} (${rivalDef(who).leader})`}</title>
            <path d={`M${-w / 2 + 1.5} 8h${w}v17.5h${-w}z`} fill={C.ink} fill-opacity="0.25" />
            <path d={`M${-w / 2} 6h${w}v17.5h${-w}z`} fill={who === 'you' ? '#b8321c' : C.paper} />
            <path d={`M${-w / 2} 6h15v17.5h-15z`} fill={color} />
            <path d={`M${-w / 2 + 16.3} 7.3h${w - 17.6}v14.9h${17.6 - w}z`} fill="none" stroke={who === 'you' ? C.paper : C.ink} stroke-width="0.6" stroke-opacity="0.7" />
            <g transform={`translate(${-w / 2 + 7.3} 14.9) scale(1.15)`} style={{ color: who === 'you' ? C.paper : C.ink }}>
              <Emblem id={who} />
            </g>
            <text x="7.5" y="18.4" text-anchor="middle" font-size="10.5" font-weight="700" fill={who === 'you' ? '#fff' : C.ink}>
              {r.name}
            </text>
          </g>
        );
      })}
    </g>
  );
}

export const Names = still<Props & { close: boolean }>(Plates);
