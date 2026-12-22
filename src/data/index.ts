import { ACHIEVEMENTS } from './achievements';
import { BUSINESSES, LAYERS, MORT } from './businesses';
import { BOUNTIES, CLERK } from './dungeon';
import { GOALS } from './goals';
import { PERKS } from './perks';
import { REGIONS, RIVALS, TERRAIN_BONUS } from './regions';
import { UPGRADES } from './upgrades';
import { MARSHAL, TACTICS } from './war';

function byId<T extends { id: string }>(list: readonly T[], kind: string): (id: string) => T {
  const map = new Map(list.map((item) => [item.id, item]));
  return (id) => {
    const found = map.get(id);
    if (!found) throw new Error(`No ${kind} called "${id}"`);
    return found;
  };
}

export const bizDef = byId(BUSINESSES, 'business');
export const layerDef = byId(LAYERS, 'district');
export const upgradeDef = byId(UPGRADES, 'upgrade');
export const rivalDef = byId(RIVALS, 'rival');
export const regionDef = byId(REGIONS, 'region');
export const perkDef = byId(PERKS, 'perk');
export const achievementDef = byId(ACHIEVEMENTS, 'achievement');
export const bountyDef = byId(BOUNTIES, 'bounty');

export { BOUNTIES, BUSINESSES, CLERK, GOALS, LAYERS, MORT, REGIONS, RIVALS, TERRAIN_BONUS, UPGRADES, MARSHAL, TACTICS, ACHIEVEMENTS, PERKS };
export { B } from './balance';
