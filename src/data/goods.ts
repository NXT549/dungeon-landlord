import type { GoodDef, GoodId, GuildDef, GuildId } from './types';

const ONE = [1, 1, 1, 1] as const;

/** At its usual price, a market of size 1 turns over about 12 marks of each of these a day. */
export const GOODS: Record<GoodId, GoodDef> = {
  timber: {
    id: 'timber', name: 'Timber', price: 3, flow: 4, elasticity: 0.65, loads: 2, guild: 'builders',
    demand: [1.2, 1.3, 1, 0.6], supply: [1, 1, 1, 0.9],
    text: 'Every building starts with some. Builders put their saws away for the winter, and the price goes with them.',
  },
  firewood: {
    id: 'firewood', name: 'Firewood', price: 1.5, flow: 8, elasticity: 0.75, loads: 1, guild: 'builders',
    demand: [0.9, 0.6, 1.2, 1.9], supply: [1, 1.1, 1, 0.8],
    text: 'Warmth, for people, ovens and forges. Buy it when nobody wants it.',
  },
  stone: {
    id: 'stone', name: 'Stone', price: 4, flow: 3, elasticity: 0.6, loads: 3, guild: 'builders',
    demand: [1.2, 1.3, 1, 0.6], supply: ONE,
    text: 'Heavy, dull and dependable. Castles get through a lot of it.',
  },
  grain: {
    id: 'grain', name: 'Grain', price: 1.8, flow: 7, elasticity: 0.75, loads: 1, guild: 'victuallers',
    demand: ONE, supply: [0.7, 0.9, 1.8, 0.6],
    text: 'For the mill or the brewhouse. Settlers will boil it if there’s nothing else, and tell you about it.',
  },
  flour: {
    id: 'flour', name: 'Flour', price: 2.4, flow: 5, elasticity: 0.7, loads: 1, guild: 'victuallers',
    demand: ONE, supply: [0.8, 0.9, 1.5, 0.8],
    text: 'Grain, with the arguing taken out.',
  },
  bread: {
    id: 'bread', name: 'Bread', price: 2.5, flow: 5, elasticity: 0.8, loads: 1, guild: 'victuallers',
    demand: ONE, supply: [0.85, 1, 1.35, 0.8],
    text: 'Supper. A settler eats one loaf or one fish a day.',
  },
  fish: {
    id: 'fish', name: 'Fish', price: 2.5, flow: 5, elasticity: 0.8, loads: 1, guild: 'victuallers',
    demand: ONE, supply: [1.1, 1.25, 1, 0.6],
    text: 'Supper, with bones in. Harder to find once the mere freezes.',
  },
  ale: {
    id: 'ale', name: 'Ale', price: 2.8, flow: 4.3, elasticity: 0.65, loads: 1, asked: 1, guild: 'victuallers',
    demand: [1, 1.35, 1.1, 0.85], supply: [0.9, 1, 1.15, 0.95],
    text: 'Sold by the tavern to anybody who lives near enough to walk home.',
  },
  wool: {
    id: 'wool', name: 'Wool', price: 5, flow: 2.4, elasticity: 0.6, loads: 1, asked: 1, guild: 'drapers',
    demand: ONE, supply: [1.7, 1.1, 0.8, 0.6],
    text: 'Shorn in spring, wanted in autumn. The space between is called an opportunity.',
  },
  cloth: {
    id: 'cloth', name: 'Cloth', price: 15, flow: 0.9, elasticity: 0.5, loads: 1, asked: 1, guild: 'drapers',
    demand: [0.9, 0.7, 1.3, 1.25], supply: ONE,
    text: 'Coats. They wear out, which is the best thing about them.',
  },
  ore: {
    id: 'ore', name: 'Iron ore', price: 5, flow: 2.4, elasticity: 0.6, loads: 2, asked: 2, guild: 'smiths',
    demand: ONE, supply: [1, 1.2, 1, 0.7],
    text: 'Red rock with a future.',
  },
  tools: {
    id: 'tools', name: 'Tools', price: 20, flow: 0.7, elasticity: 0.5, loads: 1, asked: 2, guild: 'smiths',
    demand: [1.3, 1, 1.1, 0.7], supply: ONE,
    text: 'Work wears them out. Without any, everything takes longer.',
  },
};

export const GOOD_LIST = Object.values(GOODS);
export const GOOD_IDS = GOOD_LIST.map((g) => g.id);

/** What a settler counts as supper. */
export const FOODS: readonly GoodId[] = ['bread', 'fish'];

export const GUILDS: Record<GuildId, GuildDef> = {
  victuallers: { id: 'victuallers', name: 'Victuallers', text: 'Grain, flour, bread, fish and ale.' },
  builders: { id: 'builders', name: 'Builders', text: 'Timber, firewood and stone.' },
  drapers: { id: 'drapers', name: 'Drapers', text: 'Wool and cloth.' },
  smiths: { id: 'smiths', name: 'Smiths', text: 'Iron ore and tools.' },
};

export const GUILD_LIST = Object.values(GUILDS);
