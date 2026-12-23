import type { TerrainDef, TerrainId, TownDef, TownId } from './types';

export const TERRAINS: Record<TerrainId, TerrainDef> = {
  meadow: { id: 'meadow', name: 'Meadow', deed: 1, text: 'Takes most buildings. Farms here grow 65% of what they would on good soil.' },
  soil: { id: 'soil', name: 'Good soil', deed: 1.3, text: 'The best place for a farm, and it helps the farms beside it.' },
  forest: { id: 'forest', name: 'Forest', deed: 1.1, text: 'For a woodcutter. Clear it for a little timber and a meadow, if you’re sure.' },
  hills: { id: 'hills', name: 'Hills', deed: 1.2, text: 'Stone for a quarry, or a view for almost anything else.' },
  mountain: { id: 'mountain', name: 'Mountain', deed: 1.5, text: 'Iron, for a mine. Nothing else will stand on it.' },
  water: { id: 'water', name: 'Water', deed: 0, text: 'Not for sale. A fishery goes on the land beside it.' },
};

export const TOWNS: Record<TownId, TownDef> = {
  ashby: {
    id: 'ashby', name: 'Ashby Fen', days: 2, size: 2,
    bias: { grain: 0.65, flour: 0.7, bread: 0.8, ale: 0.85, stone: 1.5, timber: 1.35, tools: 1.3, firewood: 1.3, cloth: 1.15 },
    text: 'Flat, wet and full of barley. They would like some stone, please, before it sinks.',
  },
  cragfast: {
    id: 'cragfast', name: 'Cragfast', days: 3, size: 2,
    bias: { ore: 0.6, stone: 0.65, tools: 0.85, bread: 1.5, ale: 1.5, flour: 1.45, fish: 1.4, grain: 1.4, cloth: 1.2, firewood: 1.15 },
    text: 'A town cut out of a cliff. Rich in iron, short of supper.',
  },
  wether: {
    id: 'wether', name: 'Wether Down', days: 3, size: 1.8,
    bias: { wool: 0.6, cloth: 0.85, firewood: 1.5, tools: 1.35, bread: 1.35, timber: 1.35, grain: 1.25, ale: 1.2, fish: 1.2 },
    text: 'Nine sheep to a person, and the sheep are better dressed.',
  },
  merrowport: {
    id: 'merrowport', name: 'Merrowport', days: 4, size: 3.2,
    bias: { fish: 0.55, timber: 1.5, cloth: 1.45, tools: 1.4, ore: 1.35, ale: 1.3, stone: 1.2, wool: 1.2 },
    text: 'The port. Everything is dearer there except fish, and there are ships waiting to take it somewhere dearer still.',
  },
};

export const TOWN_LIST = Object.values(TOWNS);
export const TOWN_IDS = TOWN_LIST.map((t) => t.id);
