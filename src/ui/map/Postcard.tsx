/** A region on a stamp-sized card: its ground, its sky, and the one thing it's known for. */
import type { Terrain } from '../../data/types';
import { C } from '../art/palette';
import { still } from '../still';
import { GROUND } from './scenery';
import { Sight } from './sights';

const SKY: Partial<Record<Terrain, string>> = {
  forest: '#cfe0dc',
  mountain: '#f2ded0',
  marsh: '#dcebe4',
  snow: '#c4dbe6',
  coast: '#bfe0e6',
};

/** How much of the view to take in: a little more for anything tall. */
const ACROSS: Record<string, number> = { gloomwood: 64, valour: 64, highkeep: 68, glory: 60 };

export const Postcard = still<{ region: string; terrain: Terrain }>(({ region, terrain }) => {
  const w = ACROSS[region] ?? 54;
  const h = w * 0.92;
  return (
    <svg class="postcard" viewBox={`${2 - w / 2} ${11 - h} ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d="M-60-60H60V30H-60z" fill={SKY[terrain] ?? C.sky} />
      <path d="M-60-19q30-9 58-4T60-22V30H-60z" fill={GROUND[terrain]} />
      <path d="M-60-19q30-9 58-4T60-22V30H-60z" fill="url(#t-dots)" />
      <Sight region={region} />
    </svg>
  );
});
