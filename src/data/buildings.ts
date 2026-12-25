import type { BuildingDef, BuildingId, Effect, TerrainId } from './types';

/** Anywhere flat enough to argue about. */
const OPEN: TerrainId[] = ['meadow', 'soil', 'hills'];
const FLAT: TerrainId[] = ['meadow', 'soil'];

export const BUILDINGS: Record<BuildingId, BuildingDef> = {
  hall: {
    id: 'hall', name: 'Hall', group: 'homes', rank: 0, marks: 0, goods: {}, crew: 0, upkeep: 1, hands: 0,
    beds: 4, comfort: 50, store: 100, terrain: OPEN,
    text: 'Your office. Four settlers sleep in the rafters, and everything the colony makes is counted downstairs.',
  },
  cottage: {
    id: 'cottage', name: 'Cottage', group: 'homes', rank: 0, marks: 40, goods: { timber: 10 }, crew: 2, upkeep: 0.2, hands: 0,
    beds: 4, comfort: 60, terrain: OPEN,
    text: 'Four beds, one chimney, one window. The window was extra.',
  },
  townhouse: {
    id: 'townhouse', name: 'Townhouse', group: 'homes', rank: 2, marks: 150, goods: { timber: 14, stone: 16, tools: 2 }, crew: 5, upkeep: 0.8, hands: 0,
    beds: 8, comfort: 86, terrain: OPEN,
    text: 'Eight beds and an upstairs. People have been known to be civil in them.',
  },
  storehouse: {
    id: 'storehouse', name: 'Storehouse', group: 'trade', rank: 0, marks: 70, goods: { timber: 16 }, crew: 3, upkeep: 0.6, hands: 0,
    store: 100, terrain: OPEN, improves: true,
    text: 'Room for 100 more of every good. Workplaces deliver to whichever store is nearest, so put one near them.',
  },
  woodcutter: {
    id: 'woodcutter', name: 'Woodcutter', group: 'materials', rank: 0, marks: 45, goods: { timber: 4 }, crew: 2, upkeep: 0.5, hands: 2, folk: 'woodcutter',
    recipes: [
      { name: 'Fell timber', hours: 8, makes: { timber: 2 } },
      { name: 'Chop firewood', hours: 8, makes: { firewood: 4 } },
    ],
    pick: true, terrain: ['forest'], improves: true,
    near: [{ terrain: 'forest', per: 0.1, max: 0.4, text: 'forest next door' }],
    masterpiece: { name: 'A chair', text: 'Out of one tree, without a nail in it. Nobody’s allowed to sit on it.' },
    text: 'Timber or firewood, whichever you say. The forest grows back about as fast as they can swear at it.',
  },
  fishery: {
    id: 'fishery', name: 'Fishery', group: 'food', rank: 0, marks: 55, goods: { timber: 8 }, crew: 2, upkeep: 0.5, hands: 2, folk: 'fisher',
    recipes: [{ name: 'Fish', hours: 9, makes: { fish: 3 }, season: [1, 1.2, 1, 0.6] }],
    terrain: OPEN, beside: 'water', improves: true,
    near: [{ terrain: 'water', per: 0.12, max: 0.36, free: 1, text: 'more water next door' }],
    masterpiece: { name: 'A net', text: 'So fine that it caught the smell. It’s been hung up in the Hall, over your objections.' },
    text: 'Goes beside water. Food straight away, though the fish keep shorter hours in winter.',
  },
  farm: {
    id: 'farm', name: 'Farm', group: 'food', rank: 0, marks: 60, goods: { timber: 6 }, crew: 2, upkeep: 0.5, hands: 3, folk: 'farmer',
    recipes: [
      { name: 'Grow grain', hours: 10, makes: { grain: 5 }, season: [0.8, 1.2, 1.9, 0] },
      { name: 'Lay hedges', hours: 10, makes: { firewood: 3 }, season: [0, 0, 0, 1] },
    ],
    terrain: FLAT, improves: true, poor: { on: 'meadow', mul: 0.65, text: 'Meadow, not good soil' },
    near: [{ terrain: 'soil', per: 0.08, max: 0.24, text: 'good soil next door' }],
    masterpiece: { name: 'A turnip', text: 'It took four people to get it to the Hall, and it won’t go back through the door.' },
    text: 'Grain from spring to autumn, most of it in autumn. In winter the hands cut hedges for firewood instead.',
  },
  sheepfold: {
    id: 'sheepfold', name: 'Sheepfold', group: 'materials', rank: 1, marks: 80, goods: { timber: 14 }, crew: 3, upkeep: 0.7, hands: 2, folk: 'shepherd',
    recipes: [{ name: 'Shear', hours: 12, makes: { wool: 2 }, season: [1.5, 1.2, 0.8, 0.5] }],
    terrain: ['meadow', 'soil', 'hills'], improves: true,
    near: [{ open: true, per: 0.08, max: 0.4, text: 'open grazing next door' }],
    masterpiece: { name: 'A sheep', text: 'It comes when it’s called. The others are watching it closely.' },
    text: 'Wool, most of it in spring. Sheep like room, and take it personally when you build on it.',
  },
  quarry: {
    id: 'quarry', name: 'Quarry', group: 'materials', rank: 0, marks: 80, goods: { timber: 10 }, crew: 3, upkeep: 0.8, hands: 3, folk: 'stonecutter',
    recipes: [{ name: 'Cut stone', hours: 9, makes: { stone: 2 } }],
    terrain: ['hills'], improves: true, nuisance: 10,
    near: [
      { terrain: 'hills', per: 0.1, max: 0.3, text: 'hills next door' },
      { terrain: 'mountain', per: 0.1, max: 0.3, text: 'mountain next door' },
    ],
    masterpiece: { name: 'A stone face', text: 'For over the Hall door. It’s a good likeness, and we’ve agreed not to say whose.' },
    text: 'Stone, from the hills. Nobody wants to live beside one, and they’ll say so.',
  },
  mine: {
    id: 'mine', name: 'Iron mine', group: 'materials', rank: 2, marks: 220, goods: { timber: 24, stone: 6 }, crew: 6, upkeep: 2, hands: 3, folk: 'miner',
    recipes: [{ name: 'Dig ore', hours: 11, makes: { ore: 2 } }],
    terrain: ['mountain'], improves: true, nuisance: 10,
    near: [
      { terrain: 'mountain', per: 0.1, max: 0.3, text: 'mountain next door' },
      { terrain: 'hills', per: 0.1, max: 0.3, text: 'hills next door' },
    ],
    masterpiece: { name: 'A lump of ore', text: 'The size of a pig. It’s been given a name, and a place by the fire.' },
    text: 'Iron ore, from the mountain. The canary has a contract.',
  },
  mill: {
    id: 'mill', name: 'Mill', group: 'food', rank: 0, marks: 130, goods: { timber: 14, stone: 8 }, crew: 4, upkeep: 1.2, hands: 2, folk: 'miller',
    recipes: [{ name: 'Grind flour', hours: 7, uses: { grain: 10 }, makes: { flour: 10 } }],
    terrain: OPEN, improves: true,
    near: [{ building: 'farm', per: 0.1, max: 0.3, text: 'farms next door' }],
    masterpiece: { name: 'A sack of flour', text: 'So white that people have been coming in to look at it.' },
    text: 'Grain into flour. One mill keeps up with several farms, and likes to be beside them.',
  },
  bakery: {
    id: 'bakery', name: 'Bakery', group: 'food', rank: 0, marks: 110, goods: { timber: 8, stone: 10 }, crew: 3, upkeep: 1, hands: 2, folk: 'baker',
    recipes: [{ name: 'Bake bread', hours: 8, uses: { flour: 6, firewood: 1 }, makes: { bread: 10 } }],
    terrain: OPEN, improves: true,
    near: [{ building: 'mill', per: 0.1, max: 0.1, text: 'a mill next door' }],
    masterpiece: { name: 'A loaf', text: 'In the shape of the Hall, with you in it. Nobody can bring themselves to eat it.' },
    text: 'Flour and firewood into bread. Feeds thirty, and wakes them.',
  },
  brewhouse: {
    id: 'brewhouse', name: 'Brewhouse', group: 'crafts', rank: 1, marks: 150, goods: { timber: 12, stone: 8 }, crew: 4, upkeep: 1.2, hands: 2, folk: 'brewer',
    recipes: [{ name: 'Brew ale', hours: 10, uses: { grain: 6, firewood: 1 }, makes: { ale: 8 } }],
    terrain: OPEN, improves: true,
    near: [
      { building: 'farm', per: 0.1, max: 0.2, text: 'farms next door' },
      { terrain: 'water', per: 0.1, max: 0.1, text: 'water next door' },
    ],
    masterpiece: { name: 'A barrel', text: 'Of something dark. It was going to be kept for the King. There’s about half left.' },
    text: 'Grain into ale. Cragfast will pay well for it, there being nothing else to do in Cragfast.',
  },
  weaver: {
    id: 'weaver', name: 'Weaver’s loft', group: 'crafts', rank: 1, marks: 160, goods: { timber: 14, stone: 4 }, crew: 4, upkeep: 1.2, hands: 2, folk: 'weaver',
    recipes: [{ name: 'Weave cloth', hours: 14, uses: { wool: 3 }, makes: { cloth: 2 } }],
    terrain: OPEN, improves: true,
    near: [{ building: 'sheepfold', per: 0.1, max: 0.2, text: 'sheepfolds next door' }],
    masterpiece: { name: 'A hanging', text: 'Four feet across, with the whole island on it. Everybody’s found themselves.' },
    text: 'Wool into cloth. Light to carry, dear to buy, and everyone needs a coat eventually.',
  },
  smithy: {
    id: 'smithy', name: 'Smithy', group: 'crafts', rank: 2, marks: 240, goods: { timber: 10, stone: 18 }, crew: 5, upkeep: 1.8, hands: 2, folk: 'smith',
    recipes: [{ name: 'Forge tools', hours: 18, uses: { ore: 3, firewood: 2 }, makes: { tools: 2 } }],
    terrain: OPEN, improves: true, nuisance: 10,
    near: [
      { building: 'mine', per: 0.1, max: 0.1, text: 'a mine next door' },
      { building: 'woodcutter', per: 0.1, max: 0.1, text: 'a woodcutter next door' },
    ],
    masterpiece: { name: 'A lock', text: 'Nobody can open it. It’s on the strongroom. We’re working on it.' },
    text: 'Ore and firewood into tools. Your own people wear them out and everyone else wants them.',
  },
  well: {
    id: 'well', name: 'Well', group: 'comfort', rank: 0, marks: 35, goods: { stone: 8 }, crew: 2, upkeep: 0.1, hands: 0,
    reach: 2, terrain: OPEN,
    text: 'Homes within two hexes are more comfortable, and their residents are ill about half as often. Anything within two hexes that catches fire is put out.',
  },
  tavern: {
    id: 'tavern', name: 'Tavern', group: 'comfort', rank: 1, marks: 130, goods: { timber: 14, stone: 6 }, crew: 4, upkeep: 1, hands: 1, folk: 'innkeeper',
    reach: 3, terrain: OPEN,
    effects: [{ stat: 'omens', add: 3 }],
    text: 'Sells your ale to homes within three hexes. The wages come back by the jug, and the news comes with them, a few days early.',
  },
  chapel: {
    id: 'chapel', name: 'Chapel', group: 'comfort', rank: 2, marks: 260, goods: { timber: 12, stone: 28 }, crew: 7, upkeep: 1.2, hands: 1, folk: 'verger',
    reach: 4, terrain: OPEN,
    text: 'Contentment for homes within four hexes. The bell also works as a clock, and never needs paying.',
  },
  market: {
    id: 'market', name: 'Market square', group: 'trade', rank: 0, marks: 90, goods: { timber: 12 }, crew: 3, upkeep: 1, hands: 0,
    terrain: OPEN, single: true,
    does: 'More trade, and callers from other towns',
    text: 'More than doubles what your market gets through, brings other towns’ caravans, and has stalls to let to the guilds.',
  },
  yard: {
    id: 'yard', name: 'Caravan yard', group: 'trade', rank: 1, marks: 190, goods: { timber: 20 }, crew: 4, upkeep: 1.5, hands: 2, folk: 'carter',
    terrain: OPEN, improves: true,
    does: 'A caravan of your own',
    text: 'One caravan, two drivers, and a mule who has opinions about Merrowport.',
  },
  counting: {
    id: 'counting', name: 'Counting house', group: 'trade', rank: 2, marks: 480, goods: { timber: 16, stone: 30, tools: 4 }, crew: 8, upkeep: 2.5, hands: 2, folk: 'clerk',
    terrain: OPEN, single: true,
    does: 'Cheaper loans and dearer stalls',
    effects: [{ stat: 'interest', mul: 0.75 }, { stat: 'stalls', mul: 1.5 }],
    text: 'While it’s staffed: interest is a quarter lower, stalls pay half as much again, and the Goldsmiths will see you.',
  },
  minster: {
    id: 'minster', name: 'Minster', group: 'great', rank: 3, marks: 700, goods: { stone: 70, timber: 30 }, crew: 10, upkeep: 4, hands: 0,
    terrain: OPEN, single: true,
    stages: [
      { name: 'The walls', marks: 1100, goods: { stone: 110, timber: 40, tools: 6 }, crew: 14 },
      { name: 'The spire', marks: 1500, goods: { stone: 60, timber: 60, tools: 10, cloth: 12 }, crew: 16 },
    ],
    does: 'Happier people, and more of them',
    effects: [{ stat: 'mood', add: 8 }, { stat: 'arrivals', mul: 1.4 }, { stat: 'visits', mul: 1.4 }],
    text: 'A great deal of stone, going up. The Bishop would like it to be slightly taller than anybody else’s.',
  },
  guildhall: {
    id: 'guildhall', name: 'Guildhall', group: 'great', rank: 3, marks: 700, goods: { stone: 50, timber: 50 }, crew: 10, upkeep: 4, hands: 0,
    terrain: OPEN, single: true,
    stages: [
      { name: 'The arcades', marks: 1100, goods: { stone: 90, timber: 60, tools: 8 }, crew: 14 },
      { name: 'The belfry', marks: 1500, goods: { stone: 50, timber: 50, tools: 12, cloth: 14 }, crew: 16 },
    ],
    does: 'A bigger market, and dearer stalls',
    effects: [{ stat: 'trade', mul: 1.4 }, { stat: 'stalls', mul: 2.5 }, { stat: 'cut', mul: 0.6 }],
    text: 'Somewhere for the guilds to disagree indoors. The clock will be right, twice a day at least.',
  },
  lighthouse: {
    id: 'lighthouse', name: 'Lighthouse', group: 'great', rank: 3, marks: 700, goods: { stone: 80, timber: 20 }, crew: 10, upkeep: 4, hands: 0,
    terrain: OPEN, beside: 'water', single: true,
    stages: [
      { name: 'The tower', marks: 1100, goods: { stone: 130, timber: 30, tools: 6 }, crew: 14 },
      { name: 'The lamp', marks: 1500, goods: { stone: 40, timber: 30, tools: 16, cloth: 8, firewood: 60 }, crew: 16 },
    ],
    does: 'Quicker caravans that carry more',
    effects: [{ stat: 'road', mul: 0.75 }, { stat: 'loads', mul: 1.4 }, { stat: 'duty', mul: 0.5 }],
    text: 'A light that can be seen from Merrowport, where they’ll have to be told it isn’t for them.',
  },
};

export const BUILDING_LIST = Object.values(BUILDINGS);
/** The ones that take years, and are only worth it at the end. */
export const GREAT = BUILDING_LIST.filter((b) => b.stages).map((b) => b.id);
/** Everything you can put up, in the order the page lists it. The Hall came with the lease. */
export const BUILDABLE = BUILDING_LIST.filter((b) => b.id !== 'hall');
/** Every trade that somebody could be born to. */
export const TRADES = BUILDING_LIST.filter((b) => b.recipes).map((b) => b.id);
/** What everything on show in the Hall does, each. */
export const ON_SHOW: Effect[] = [{ stat: 'mood', add: 0.5 }];
