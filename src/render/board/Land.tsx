/** The still half of the board. Each layer is drawn again only when its own few strings change. */
import { BUILDINGS } from '../../data/buildings';
import type { BuildingId, EventId, TownId } from '../../data/types';
import type { Happening, Sim } from '../../sim/types';
import { C } from '../art/palette';
import { Stamped } from '../press';
import { still } from '../still';
import { FOOT, centre, exits, hexPath, kingsRoad, lane, outline, pairsOf, smooth, tracksOf, walkAlong, type P, type Road } from './geometry';
import { Growth, Tile, standing } from './Ground';
import { Sea, chartOf, lettersOf } from './Sea';
import { Works } from './buildings';
import { itemsOf, newsOf, sceneOf, type Scene } from './news';
import { Occasion } from './occasions';

/** Everything the still layers need to know about a game, as plain strings. */
export interface View {
  letters: string;
  /** Which hexes are leased, as 0s and 1s. */
  own: string;
  /** What stands where: "at:what:level:stage:flags:variant", joined by spaces. */
  works: string;
  tracks: string;
  /** The King's Road, as JSON, because it only ever changes with the island. */
  road: string;
  /** What's going on where: "at:scene:town", joined by spaces. */
  news: string;
}

const stageOf = (left: number, crew: number): number => (left > crew * 0.66 ? 0 : left > crew * 0.33 ? 1 : 2);

let roads: { key: string; road: string; way: number[] } | undefined;

/** The King's Road never moves, so it's laid once for each island. */
function roadOf(sim: Sim): { road: string; way: number[] } {
  const letters = lettersOf(sim.s.land);
  const hall = sim.s.buildings.find((b) => b.what === 'hall')?.at ?? 0;
  const key = `${letters}${hall}`;
  if (roads?.key !== key) {
    const laid = kingsRoad(sim.s.land, chartOf(letters).sea, hall);
    roads = { key, road: JSON.stringify(laid), way: laid.way };
  }
  return roads;
}

/** How grand a building looks. Most say so themselves, but the Hall goes by your charter and the market by its stalls. */
function gradeOf(sim: Sim, b: { what: BuildingId; level: number }): number {
  if (b.level === 0) return 0;
  if (b.what === 'hall') return Math.min(3, 1 + sim.s.rank);
  if (b.what === 'market') return Math.min(3, 1 + sim.s.stalls.filter(Boolean).length);
  return b.level;
}

/** What an island looks like from here. `party` puts one on. */
export function viewOf(sim: Sim, party = false): View {
  const { s, plan } = sim;
  const tracks = tracksOf(plan.walk, s.buildings.map((b) => b.at));
  const { road, way } = roadOf(sim);
  return {
    letters: lettersOf(s.land),
    own: s.land.map((l) => (l.own ? 1 : 0)).join(''),
    works: s.buildings
      .map((b) => {
        const flags = (b.hurt ? 'h' : '') + (b.todo > 0 && b.level > 0 ? 'b' : '');
        return [b.at, b.what, gradeOf(sim, b), b.level === 0 ? stageOf(b.todo, BUILDINGS[b.what].crew) : 0, flags, b.id].join(':');
      })
      .join(' '),
    tracks,
    road,
    news: party || s.events.length > 0 ? newsOf(sim, way, new Set(pairsOf(tracks).flat()), party) : '',
  };
}

/** Where to go to see something that's going on, if it's anywhere in particular. */
export const seenAt = (sim: Sim, id: EventId): number | undefined => itemsOf(viewOf(sim).news).find((item) => (item.scene === 'gripe' ? 'talk' : item.scene) === id)?.at;

/** Whatever's to be seen going on at a hex. */
export function goingOnAt(sim: Sim, at: number): Happening[] {
  if (sim.s.events.length === 0) return [];
  const here = itemsOf(viewOf(sim).news).filter((item) => item.at === at);
  return sim.s.events.filter((h) => here.some((item) => item.scene === sceneOf(h)));
}

/** The King's Road as points: from the Hall's front door, over the causeway and off the board. */
export function roadAlong(road: string): P[] {
  const { way, gate, end } = JSON.parse(road) as Road;
  return [...walkAlong(way), ...smooth([gate, end]).at];
}

// ---------------------------------------------------------------------------------------------
// The board
// ---------------------------------------------------------------------------------------------

const Cardboard = still<{ letters: string }>(({ letters }) => {
  const { terrain, sea, coast } = chartOf(letters);
  return (
    <>
      {/* The board's thickness, then its edge. */}
      <path d={coast} transform="translate(5 9)" fill="none" stroke={C.ink} stroke-width="12" stroke-linejoin="round" stroke-opacity="0.35" />
      <path d={coast} transform="translate(2.5 4.5)" fill="none" stroke={C.creamDeep} stroke-width="12" stroke-linejoin="round" />
      <path d={coast} fill={C.paper} stroke={C.paper} stroke-width="12" stroke-linejoin="round" />
      <path d={coast} fill="none" stroke={C.ink} stroke-width="8.4" stroke-linejoin="round" />
      <path d={coast} fill="none" style="stroke:var(--shore)" stroke-width="7.2" stroke-linejoin="round" />
      <path d={coast} fill="none" stroke="#d2b06a" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray=".1 2.6" stroke-opacity="0.6" />
      {terrain.map((t, at) => !sea[at] && <Tile key={at} t={t} at={at} />)}
    </>
  );
});

/** What isn't yours is paler, and there's one plain line round what is. It's inked down both sides, or it would be lost in the snow. */
const Lease = still<{ letters: string; own: string }>(({ letters, own }) => {
  const { terrain } = chartOf(letters);
  const mine = (at: number): boolean => own[at] === '1';
  const edge = outline(mine);
  return (
    <>
      <path d={[...own].map((o, at) => (o === '1' || terrain[at] === 'water' ? '' : hexPath(at))).join('')} style="fill:var(--mist)" fill-opacity="0.5" />
      <path d={edge} fill="none" stroke={C.ink} stroke-width="5" stroke-linejoin="round" stroke-opacity="0.75" />
      <path d={edge} fill="none" stroke={C.paper} stroke-width="3" stroke-linejoin="round" />
    </>
  );
});

/** Where the island stops and the King's expense begins. The barrier isn't here, because it moves: see Goings.tsx. */
const Gate = ({ at: [x, y] }: { at: P }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-11 5.5v-7h22v7z" fill={C.stone} />
    <path d="M-11 5.5v-7h22v7z" fill="url(#t-stones)" />
    <path d="M-11-1.5h22v1.4h-22z" fill={C.stoneLight} />
    <path d="M-11 5.5v1.6h22V5.5z" fill={C.stoneDeep} />
    {[-9, 9].map((px) => (
      <g key={px} transform={`translate(${px} 0)`}>
        <path d="M-3.2 6v-13.5h6.4V6z" fill={C.stoneLight} />
        <path d="M1 6v-13.5h2.2V6z" fill={C.stoneDark} />
        <path d="M-4-7.5h8v-2h-8z" fill={C.paper} />
        <path d="M1-7.5h3v-2H1z" fill={C.stone} />
        <circle cy="-11.4" r="2.1" fill={C.yellow} />
        <path d="M.3-13.5a2.1 2.1 0 0 1 0 4.2q1-2 0-4.2z" fill={C.yellowDark} />
      </g>
    ))}
  </g>
);

const Tracks = still<{ tracks: string; road: string }>(({ tracks, road }) => {
  const pairs = pairsOf(tracks);
  const worn = pairs.map(([a, b]) => lane(a, b).d).join('');
  const { way, shore, gate } = JSON.parse(road) as Road;
  const kings = way.slice(1).map((at, i) => lane(way[i]!, at).d).join('') + smooth([shore, gate]).d;
  return (
    <>
      <g fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d={worn} stroke={C.ink} stroke-width="5.4" stroke-opacity="0.18" transform="translate(.6 .9)" />
        <path d={worn} style="stroke:var(--track-edge)" stroke-width="5" />
        <path d={worn} style="stroke:var(--track)" stroke-width="3.7" />
        <path d={worn} stroke="#dcc193" stroke-width="3.7" stroke-dasharray=".7 4.6" stroke-linecap="butt" />
        <path d={kings} stroke={C.ink} stroke-width="9.4" stroke-opacity="0.2" transform="translate(.7 1.1)" />
        <path d={kings} stroke={C.stoneDark} stroke-width="9" />
        <path d={kings} stroke={C.stoneLight} stroke-width="7.4" />
        <path d={kings} stroke={C.stone} stroke-width="7.4" stroke-dasharray="1.1 2.9" stroke-opacity="0.55" stroke-linecap="butt" />
        <path d={kings} stroke={C.stoneLight} stroke-width="4" stroke-dasharray="2.4 1.8" stroke-linecap="butt" />
        <path d={kings} stroke={C.stoneDark} stroke-width="0.6" stroke-opacity="0.55" />
      </g>
      <Gate at={gate} />
    </>
  );
});

interface CellProps {
  at: number;
  letters: string;
  exits: number;
  /** This hex's part of View.works, or nothing. */
  work: string;
  /** What's going on here: "scene:town", joined by spaces, or nothing. */
  news: string;
}

/** Everything standing on one hex. */
const Cell = still<CellProps>(({ at, letters, exits: out, work, news }) => {
  const t = chartOf(letters).terrain[at]!;
  const [x, y] = centre(at);
  const [, what, level, stage, flags = '', id] = work.split(':');
  // Whatever's going on needs as much room as a building does.
  const full = work !== '' || news !== '';
  const list = standing(at, t, full, out);
  return (
    <g transform={`translate(${x} ${y})`}>
      <Growth spots={full ? list.filter((s) => s.y < FOOT) : list} />
      {what && (
        <g transform={`translate(0 ${FOOT})`}>
          <Stamped name={work.slice(work.indexOf(':'))}>
            <Works what={what as BuildingId} level={Number(level)} stage={Number(stage)} variant={Number(id)} busy={flags.includes('b')} hurt={flags.includes('h')} />
          </Stamped>
        </g>
      )}
      {news !== '' && (
        <g transform={`translate(0 ${FOOT})`}>
          {news.split(' ').map((one) => {
            const [scene, town] = one.split(':') as [Scene, TownId | ''];
            return (
              <Stamped key={one} name={`going ${one}`}>
                <Occasion id={scene} town={town || undefined} />
              </Stamped>
            );
          })}
        </g>
      )}
      {full && <Growth spots={list.filter((s) => s.y >= FOOT)} />}
    </g>
  );
});

/** The south-east and south-west sides of a hex, as `exits` counts them. */
const SOUTH = (1 << 1) | (1 << 2);

/** Drawn a row at a time from the back of the board, so whatever's in front stands in front. */
const Furniture = still<Pick<View, 'letters' | 'works' | 'tracks' | 'road' | 'news'>>(({ letters, works, tracks, road, news }) => {
  const { terrain } = chartOf(letters);
  const by = new Map(works.split(' ').filter(Boolean).map((w) => [Number(w.split(':')[0]), w]));
  const going = (at: number): string => itemsOf(news).flatMap((item) => (item.at === at ? [`${item.scene}:${item.town ?? ''}`] : [])).join(' ');
  const { way } = JSON.parse(road) as Road;
  const pairs = [...pairsOf(tracks), ...way.slice(1).map((at, i): [number, number] => [way[i]!, at])];
  // Whatever stood where the causeway comes ashore has been moved, with compensation.
  const last = way[way.length - 1]!;
  return (
    <>
      {terrain.map((t, at) => t !== 'water' && <Cell key={at} at={at} letters={letters} exits={exits(pairs, at) | (at === last ? SOUTH : 0)} work={by.get(at) ?? ''} news={news && going(at)} />)}
    </>
  );
});

/** Sea, land, roads and everything standing on them. */
export const Land = still<View>(({ letters, own, works, tracks, road, news }) => (
  <>
    <Sea letters={letters} road={road} />
    <Cardboard letters={letters} />
    <Tracks tracks={tracks} road={road} />
    <Lease letters={letters} own={own} />
    <Furniture letters={letters} works={works} tracks={tracks} road={road} news={news} />
  </>
));
