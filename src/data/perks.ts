/**
 * What Crowns buy. Perks are kept for every reign after. Spending Crowns never lowers the income bonus
 * that all the Crowns ever earned give.
 */
import type { PerkDef } from './types';

export const PERKS: PerkDef[] = [
  { id: 'purse', name: 'A Full Purse', desc: 'Start each reign with 1M gold.', cost: 5, gold: 1000000 },
  { id: 'innstaff', name: 'The Staff Stay On', desc: 'Start with all four inn managers.', cost: 10, managers: ['ale', 'stew', 'rooms', 'stage'] },
  { id: 'nightwatch', name: 'Night Watch', desc: 'The businesses earn 80% while you’re away, not 60%.', cost: 15, effects: [{ stat: 'offlineRate', add: 0.2 }] },
  { id: 'longnap', name: 'The Long Nap', desc: 'Time away counts for 24 hours, not 8.', cost: 25, effects: [{ stat: 'offlineCap', add: 16 }] },
  { id: 'paladins', name: 'Paladins', desc: 'A new class joins the guild, worth a great deal of Might.', cost: 30 },
  { id: 'townstaff', name: 'The Town Remembers', desc: 'Start with all four town managers.', cost: 40, needs: 'innstaff', managers: ['market', 'smithy', 'apothecary', 'bank'] },
  { id: 'foothold', name: 'A Foothold', desc: 'Start each reign already holding Pondside and Butterby.', cost: 60, regions: ['pondside', 'butterby'] },
  { id: 'clerk', name: 'Snib for Life', desc: 'Start with the quest clerk.', cost: 80, clerk: true },
  { id: 'guildstaff', name: 'Old Comrades', desc: 'Start with all the guild’s managers.', cost: 100, needs: 'townstaff', managers: ['knight', 'rogue', 'cleric', 'wizard', 'paladin', 'slayer'] },
  { id: 'fortune', name: 'Old Money', desc: 'Everything earns triple.', cost: 200, effects: [{ stat: 'profit', mul: 3 }] },
  { id: 'veterans', name: 'Veterans', desc: 'The guild’s Might counts for half as much again.', cost: 150, effects: [{ stat: 'might', mul: 1.5 }] },
  { id: 'slayers', name: 'Dragon Slayers', desc: 'A second new class, worth more Might still.', cost: 200, needs: 'paladins' },
  { id: 'haggler', name: 'A Name That Haggles', desc: 'Regions and campaigns cost half.', cost: 500, effects: [{ stat: 'deal', mul: 0.5 }] },
  { id: 'dynasty', name: 'Dynasty', desc: 'Everything earns five times as much.', cost: 1200, needs: 'fortune', effects: [{ stat: 'profit', mul: 5 }] },
  { id: 'legends', name: 'Living Legends', desc: 'The guild’s Might counts double.', cost: 1800, needs: 'veterans', effects: [{ stat: 'might', mul: 2 }] },
];
