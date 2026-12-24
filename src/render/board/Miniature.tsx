/** An island small enough for a list: every hex a colour, a line round what was yours, and a roof for whatever stood there. */
import type { BuildingId, TerrainId } from '../../data/types';
import { C } from '../art/palette';
import { still } from '../still';
import { BOARD, centre, hexPath, outline } from './geometry';

const GROUND: Partial<Record<TerrainId, string>> = {
  meadow: '#a9cb72', soil: '#cfa766', forest: '#2f7d5b', hills: '#8fae4c', mountain: '#8d8580',
};

/** Takes the map from whoever keeps it, a hex at a time. */
export const Miniature = still<{ map: readonly { t: TerrainId; own: boolean; on: BuildingId | null }[] }>(({ map }) => {
  const all = (test: (hex: (typeof map)[number]) => boolean): string => map.map((hex, at) => (test(hex) ? hexPath(at, -1) : '')).join('');
  const roofs = map.flatMap(({ on }, at) => {
    const [x, y] = centre(at);
    return on ? [{ roof: `M${x - 21} ${y + 2}l21-22 21 22z`, wall: `M${x - 15} ${y + 1}h30v18h-30z` }] : [];
  });
  return (
    <svg class="miniature" viewBox={`16 16 ${BOARD.w - 32} ${BOARD.h - 32}`} aria-hidden="true" focusable="false">
      <path d={`M0 0h${BOARD.w}v${BOARD.h}H0z`} fill={C.sea} />
      <path d={all((hex) => hex.t !== 'water')} fill="#e7d3a1" stroke="#e7d3a1" stroke-width="14" stroke-linejoin="round" />
      {Object.entries(GROUND).map(([t, c]) => (
        <path key={t} d={all((hex) => hex.t === t)} fill={c} />
      ))}
      <path d={outline((at) => map[at]?.own ?? false)} fill="none" stroke={C.paper} stroke-width="9" stroke-linejoin="round" />
      <path d={roofs.map((r) => r.wall).join('')} fill={C.paper} />
      <path d={roofs.map((r) => r.roof).join('')} fill={C.red} />
    </svg>
  );
});
