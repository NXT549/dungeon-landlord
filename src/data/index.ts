import { CURIOS, CURIO_SETS, TIPS } from './curios';
import { EVENTS } from './events';
import { FIXTURES } from './fixtures';
import { ACHIEVEMENTS, CONTRACTS, GOALS } from './goals';
import { HEROES } from './heroes';
import { ITEMS } from './items';
import { CHARTERS, PERKS } from './prestige';
import { TENANTS, TRAITS } from './tenants';
import type { HeroDef } from './types';
import { UNLOCKS } from './unlocks';
import { UPGRADES } from './upgrades';
import { ZONES } from './zones';

function byId<T extends { id: string }>(list: readonly T[], kind: string): (id: string) => T {
  const map = new Map(list.map((item) => [item.id, item]));
  return (id) => {
    const found = map.get(id);
    if (!found) throw new Error(`No ${kind} called "${id}"`);
    return found;
  };
}

/** The run's recurring hero. Not in HEROES, because he never joins anyone else's party. */
export const LEGEND: HeroDef = {
  id: 'legend',
  name: 'Local Hopeful',
  plural: 'Local Hopefuls',
  blurb: 'Keen, polite, unkillable.',
  habit: 'Fights through every floor, top to bottom. Comes back stronger each time.',
  hp: 40,
  atk: 6,
  interval: 1.15,
  front: true,
  wealth: 1,
  nerve: 0.16,
  weight: 0,
  skills: { guard: 0.12, crit: 0.12 },
  fame: 3,
  detect: 0.1,
  curiosity: 7,
  tastes: { bait: 0.2, lair: 1.1, trap: -0.4 },
  buys: { weapon: 0, armor: 0, trinket: 0, consumable: 0 },
  art: { body: 'person', main: '#4f87c7', alt: '#2d5486', skin: '#f3cda6', hat: 'hair', hatColor: '#d9a13c', held: 'spoon', eyes: 'dots', extras: ['backpack'] },
};

/** Turns up with a clipboard. */
export const INSPECTOR: HeroDef = {
  ...HEROES[0]!,
  id: 'inspector',
  name: 'Inspector',
  plural: 'Inspectors',
  blurb: 'Is writing this down.',
  habit: 'Visits when a letter says so. Keep them alive.',
  hp: 24,
  atk: 2,
  front: false,
  nerve: 0.4,
  weight: 0,
  skills: {},
  fame: 6,
  curiosity: 10,
  tastes: { bait: 0.2, lair: 0.2, trap: 0.6 },
  buys: { weapon: 0, armor: 0.4, trinket: 0, consumable: 0.8 },
  art: { body: 'person', main: '#8a8f98', alt: '#565b66', skin: '#e9c3a0', hat: 'hardhat', hatColor: '#f3d34a', held: 'clipboard', eyes: 'sleepy', extras: ['tie'] },
};

export const ROYAL: HeroDef = {
  ...HEROES[0]!,
  id: 'royal',
  name: 'Minor Royal',
  plural: 'Minor Royals',
  blurb: 'Fifty-third in line. Forty-first if today goes badly for others.',
  habit: 'Visits by letter. Worth a fortune either way.',
  hp: 30,
  atk: 4,
  front: false,
  wealth: 9,
  nerve: 0.35,
  weight: 0,
  skills: { guard: 0.1 },
  fame: 14,
  curiosity: 10,
  tastes: { bait: 1.4, lair: 0.6, trap: -0.4 },
  buys: { weapon: 1, armor: 1.4, trinket: 1.8, consumable: 1.2 },
  art: { body: 'person', main: '#8a3ea0', alt: '#f4cc62', skin: '#f4d6ba', hat: 'crown', hatColor: '#f4cc62', held: 'sword', eyes: 'sleepy', extras: ['cape', 'ruff'] },
};

export const zoneAt = (index: number) => ZONES[index]!;
export const heroDef = byId([...HEROES, LEGEND, INSPECTOR, ROYAL], 'hero class');
export const tenantDef = byId(TENANTS, 'tenant');
export const traitDef = byId(TRAITS, 'trait');
export const fixtureDef = byId(FIXTURES, 'fixture');
export const itemDef = byId(ITEMS, 'item');
export const upgradeDef = byId(UPGRADES, 'upgrade');
export const perkDef = byId(PERKS, 'perk');
export const charterDef = byId(CHARTERS, 'charter');
export const eventDef = byId(EVENTS, 'event');
export const goalDef = byId(GOALS, 'goal');
export const contractDef = byId(CONTRACTS, 'contract');
export const achievementDef = byId(ACHIEVEMENTS, 'achievement');
export const curioDef = byId(CURIOS, 'curio');

export { ACHIEVEMENTS, CHARTERS, CONTRACTS, CURIOS, CURIO_SETS, EVENTS, FIXTURES, GOALS, HEROES, ITEMS, PERKS, TENANTS, TIPS, TRAITS, UNLOCKS, UPGRADES, ZONES };
export { NEED_TEXT, TAG_TEXT } from './tenants';
export { BRANCHES } from './upgrades';
export { PERK_START } from './prestige';
export { B, TICKS } from './balance';
