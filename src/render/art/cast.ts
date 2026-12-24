/** Who's who. Everybody the game names has a face here, and settlers get one by number. */
import type { CallerId, GuildId, LenderId, OfficerId, PatronId, TownId } from '../../data/types';
import type { Extra, Hat, PersonArt, Sitter } from './people';
import type { Prop } from './props';

/** Your steward, who has a list. */
export const STEWARD: PersonArt = {
  body: 'person', skin: '#f0c49c', main: '#2a7f8c', alt: '#f2b632', hat: 'hair', hatColor: '#8d8a92', held: 'clipboard',
  extras: ['glasses', 'vest', 'keys', 'moustache'],
};

export const PATRON_ART: Record<PatronId, PersonArt> = {
  exchequer: { body: 'person', skin: '#e9b98a', main: '#4a3a7d', alt: '#f2b632', hat: 'hair', hatColor: '#c9c3ba', eyes: 'sleepy', held: 'book', extras: ['robe', 'chain', 'glasses'] },
  castellan: { body: 'stout', skin: '#d99d71', main: '#7f756f', alt: '#a5301d', hat: 'helm', eyes: 'angry', hair: '#8d8a92', held: 'sword', extras: ['mail', 'tabard', 'moustache', 'plume', 'scar'] },
  abbess: { body: 'person', skin: '#f3cfae', main: '#22202b', alt: '#fffaf0', hat: 'scarf', hatColor: '#fffaf0', held: 'lantern', extras: ['robe', 'rosary'] },
  baron: { body: 'stout', skin: '#f0b99a', main: '#a5301d', alt: '#f2b632', hat: 'feather', hatColor: '#7d2114', eyes: 'sleepy', hair: '#a5522f', held: 'mug', extras: ['chain', 'moustache', 'sash', 'cape'] },
  harbour: { body: 'stout', skin: '#c98a5e', main: '#376ba3', alt: '#fff6e3', hat: 'scarf', hatColor: '#d8432b', held: 'spoon', extras: ['earring', 'beard', 'sash'] },
};

export const LENDER_ART: Record<LenderId, PersonArt> = {
  abbey: { body: 'stout', skin: '#edbf95', main: '#754428', alt: '#dfcaa8', hat: 'tonsure', hatColor: '#6d4431', held: 'mug', extras: ['robe', 'rosary'] },
  bardolf: { body: 'stout', skin: '#e2ab7e', main: '#22604a', alt: '#d8432b', hat: 'hair', hatColor: '#22202b', eyes: 'dots', held: 'clipboard', extras: ['vest', 'moustache', 'chain', 'earring', 'pouch'] },
  goldsmiths: { body: 'person', skin: '#b87a50', main: '#4a3a7d', alt: '#f2b632', hat: 'feather', hatColor: '#22202b', eyes: 'sleepy', held: 'purse', extras: ['cape', 'chain', 'glasses'] },
};

/** Whoever comes with a town's caravan. */
export const TOWN_ART: Record<TownId, PersonArt> = {
  ashby: { body: 'stout', skin: '#f3c7a2', main: '#8fae4c', alt: '#fff6e3', hat: 'bonnet', hatColor: '#fff6e3', held: 'basket', extras: ['apron', 'freckles'] },
  cragfast: { body: 'stout', skin: '#d59a6c', main: '#5b5353', alt: '#ee8d3f', hat: 'hair', hatColor: '#a5301d', held: 'hammer', extras: ['beard', 'braids', 'soot', 'vest'] },
  wether: { body: 'person', skin: '#e9b98a', main: '#dfcaa8', alt: '#2f7d5b', hat: 'hood', hatColor: '#2f7d5b', held: 'crook', extras: ['cape', 'pouch'] },
  merrowport: { body: 'person', skin: '#9a6440', main: '#1a5963', alt: '#ee8aa0', hat: 'feather', hatColor: '#c4607a', held: 'cane', extras: ['sash', 'earring', 'chain'] },
};

export const GUILD_ART: Record<GuildId, PersonArt> = {
  victuallers: { body: 'stout', skin: '#f0b99a', main: '#fff6e3', alt: '#d8432b', hat: 'bonnet', hatColor: '#fff6e3', held: 'spoon', extras: ['apron'] },
  builders: { body: 'stout', skin: '#c98a5e', main: '#ee8d3f', alt: '#754428', hat: 'hair', hatColor: '#4d2e22', held: 'axe', extras: ['vest', 'beard'] },
  drapers: { body: 'person', skin: '#f3cfae', main: '#8f79c9', alt: '#f2b632', hat: 'feather', hatColor: '#4a3a7d', hair: '#4d2e22', held: 'clipboard', extras: ['sash', 'moustache'] },
  smiths: { body: 'stout', skin: '#a56b45', main: '#754428', alt: '#8d9aa8', hat: 'scarf', hatColor: '#a5301d', held: 'hammer', extras: ['apron', 'soot', 'bare'] },
};

/** Whoever has a seat at the Hall, or would like one. */
export const OFFICER_ART: Record<OfficerId, PersonArt> = {
  herbalist: { body: 'person', skin: '#d99d71', main: '#22604a', alt: '#8fae4c', hat: 'hood', hatColor: '#70903a', held: 'basket', extras: ['robe', 'pouch', 'glasses'] },
  almoner: { body: 'stout', skin: '#f3c7a2', main: '#6d4431', alt: '#fff6e3', hat: 'tonsure', hatColor: '#a5522f', held: 'purse', extras: ['robe', 'freckles'] },
  ratcatcher: { body: 'person', skin: '#e2ab7e', main: '#5b5353', alt: '#c98d1b', hat: 'feather', hatColor: '#4d2e22', eyes: 'sleepy', hair: '#c98d1b', held: 'lantern', extras: ['backpack', 'beard', 'soot', 'pouch'] },
  marshal: { body: 'person', skin: '#d59a6c', main: '#4a5563', alt: '#376ba3', hat: 'helm', hatColor: '#8d9aa8', eyes: 'angry', held: 'sword', extras: ['mail', 'tabard', 'moustache', 'scar', 'shield'] },
  mason: { body: 'stout', skin: '#c98a5e', main: '#7f756f', alt: '#dfcaa8', hat: 'scarf', hatColor: '#c98d1b', hair: '#c9c3ba', held: 'hammer', extras: ['apron', 'beard'] },
  reeve: { body: 'person', skin: '#a56b45', main: '#70903a', alt: '#fbd97e', hat: 'bonnet', hatColor: '#fff6e3', hair: '#22202b', held: 'crook', extras: ['apron', 'braids'] },
  overseer: { body: 'person', skin: '#f0c49c', main: '#4a3a7d', alt: '#dfcaa8', hat: 'hair', hatColor: '#22202b', eyes: 'angry', held: 'clipboard', extras: ['vest', 'moustache', 'chain'] },
  chapman: { body: 'stout', skin: '#efc098', main: '#c0651f', alt: '#2f7d5b', hat: 'feather', hatColor: '#2f7d5b', hair: '#6d4431', held: 'purse', extras: ['cape', 'moustache', 'earring', 'sash'] },
  herald: { body: 'person', skin: '#f3cfae', main: '#f2b632', alt: '#a5301d', hat: 'feather', hatColor: '#d8432b', held: 'trumpet', extras: ['tabard', 'ponytail'] },
  cook: { body: 'stout', skin: '#f0b99a', main: '#d8432b', alt: '#754428', hat: 'bonnet', hatColor: '#fffaf0', held: 'spoon', extras: ['apron', 'freckles', 'bun'] },
  clerk: { body: 'person', skin: '#edbf95', main: '#5b5353', alt: '#dfcaa8', hat: 'tonsure', hatColor: '#22202b', eyes: 'sleepy', held: 'quill', extras: ['robe', 'glasses'] },
  teacher: { body: 'person', skin: '#7d4c31', main: '#1a5963', alt: '#fbd97e', hat: 'hair', hatColor: '#8d8a92', held: 'book', extras: ['bun', 'glasses', 'vest'] },
};

/** Everybody who comes to the door, but for the ones who live here, who bring their own faces. */
export const CALLER_ART: Partial<Record<CallerId, Sitter>> = {
  landlord: { body: 'person', skin: '#e0a77a', main: '#8a6238', alt: '#70903a', hat: 'hair', hatColor: '#c9c3ba', eyes: 'sleepy', held: 'cane', extras: ['vest', 'beard', 'pouch'] },
  bard: { body: 'person', skin: '#f3c7a2', main: '#8f79c9', alt: '#f2b632', hat: 'feather', hatColor: '#2f7d5b', held: 'lute', extras: ['motley', 'ponytail'] },
  pardoner: { body: 'stout', skin: '#efc098', main: '#a5301d', alt: '#dfcaa8', hat: 'hood', hatColor: '#7d2114', hair: '#4d2e22', held: 'scroll', extras: ['pouch', 'moustache', 'rosary'] },
  alchemist: { body: 'person', skin: '#c98a5e', main: '#4a3a7d', alt: '#7fc0bd', hat: 'scarf', hatColor: '#1a5963', held: 'flask', extras: ['robe', 'glasses', 'soot'] },
  wreck: { body: 'stout', skin: '#d59a6c', main: '#376ba3', alt: '#dfcaa8', hat: 'scarf', hatColor: '#5b9bd8', held: 'lantern', extras: ['beard', 'earring', 'vest'] },
  census: { body: 'person', skin: '#f0c49c', main: '#22202b', alt: '#c9c3ba', hat: 'hair', hatColor: '#6d4431', eyes: 'sleepy', held: 'scroll', extras: ['glasses', 'vest', 'chain'] },
  tinkers: { body: 'person', skin: '#a56b45', main: '#c98d1b', alt: '#1a5963', hat: 'scarf', hatColor: '#d8432b', hair: '#22202b', held: 'hammer', extras: ['backpack', 'earring', 'moustache'] },
  players: { body: 'stout', skin: '#f5d3b3', main: '#d8432b', alt: '#5b9bd8', hat: 'feather', hatColor: '#c98d1b', hair: '#d9a441', held: 'trumpet', extras: ['motley', 'moustache', 'cape'] },
  comet: { body: 'stout', skin: '#efc098', main: '#754428', alt: '#fff6e3', hat: 'tonsure', hatColor: '#d9a441', held: 'book', extras: ['robe', 'beard'] },
  map: { body: 'person', skin: '#e0a77a', main: '#6d4431', alt: '#8f79c9', hat: 'hood', hatColor: '#4a3a7d', eyes: 'sleepy', held: 'scroll', extras: ['cape', 'glasses'] },
  philosopher: { body: 'person', skin: '#edbf95', main: '#fff6e3', alt: '#5b9bd8', hat: 'tonsure', hatColor: '#c9c3ba', eyes: 'sleepy', held: 'mug', extras: ['robe', 'beard'] },
  barber: { body: 'person', skin: '#c98a5e', main: '#fff6e3', alt: '#a5301d', hat: 'hair', hatColor: '#22202b', held: 'shears', extras: ['apron', 'moustache'] },
  glazier: { body: 'person', skin: '#f3cfae', main: '#2a7f8c', alt: '#dfcaa8', hat: 'feather', hatColor: '#376ba3', hair: '#6d4431', held: 'window', extras: ['vest', 'moustache', 'freckles'] },
  almanac: { body: 'person', skin: '#e9b98a', main: '#376ba3', alt: '#f2b632', hat: 'hood', hatColor: '#22202b', held: 'book', extras: ['robe', 'beard'] },
  archery: { body: 'person', skin: '#d99d71', main: '#7f756f', alt: '#a5301d', hat: 'helm', eyes: 'angry', hair: '#4d2e22', held: 'bow', extras: ['mail', 'tabard', 'moustache'] },
  smuggler: { body: 'person', skin: '#7d4c31', main: '#333c49', alt: '#22202b', hat: 'hood', hatColor: '#22202b', eyes: 'sleepy', held: 'lantern', extras: ['cape', 'scar'] },
  basket: { beast: 'baby' },
  mother: { body: 'person', skin: '#f3c7a2', main: '#a5301d', alt: '#dfcaa8', hat: 'feather', hatColor: '#a5522f', hair: '#22202b', held: 'purse', extras: ['cape', 'braids', 'chain'] },
  ram: { beast: 'ram' },
  seedsman: { body: 'stout', skin: '#efc098', main: '#c98d1b', alt: '#70903a', hat: 'feather', hatColor: '#70903a', hair: '#a5522f', held: 'sack', extras: ['vest', 'moustache', 'freckles'] },
  bear: { beast: 'bear' },
  shipwright: { body: 'person', skin: '#a56b45', main: '#2a7f8c', alt: '#ee8d3f', hat: 'scarf', hatColor: '#ee8d3f', hair: '#22202b', held: 'axe', extras: ['vest', 'braids', 'pouch'] },
  guild: { body: 'stout', skin: '#f0b99a', main: '#2f7d5b', alt: '#f2b632', hat: 'feather', hatColor: '#4a3a7d', eyes: 'angry', hair: '#22202b', held: 'clipboard', extras: ['chain', 'moustache', 'cape'] },
  knight: { body: 'person', skin: '#f0c49c', main: '#8d9aa8', alt: '#2f7d5b', hat: 'helm', eyes: 'sleepy', held: 'cane', extras: ['mail', 'plume', 'sash'] },
  beekeeper: { body: 'stout', skin: '#f5d3b3', main: '#f2b632', alt: '#754428', hat: 'hood', hatColor: '#fff6e3', held: 'hive', extras: ['apron', 'freckles'] },
  pepper: { body: 'person', skin: '#7d4c31', main: '#d8432b', alt: '#fbd97e', hat: 'scarf', hatColor: '#c98d1b', hair: '#22202b', held: 'sack', extras: ['sash', 'earring', 'beard'] },
  spice: { body: 'stout', skin: '#9a6440', main: '#4a3a7d', alt: '#ee8d3f', hat: 'feather', hatColor: '#a5301d', eyes: 'sleepy', hair: '#22202b', held: 'purse', extras: ['cape', 'chain', 'moustache'] },
  hedge: { body: 'person', skin: '#f0b99a', main: '#a5301d', alt: '#f2b632', hat: 'feather', hatColor: '#7d2114', eyes: 'sleepy', hair: '#4d2e22', held: 'scroll', extras: ['sash', 'moustache', 'glasses'] },
  monk: OFFICER_ART.clerk,
  surveyor: { body: 'person', skin: '#e0a77a', main: '#2f7d5b', alt: '#dfcaa8', hat: 'hair', hatColor: '#a5522f', held: 'cane', extras: ['glasses', 'vest', 'chain', 'pouch'] },
  bishop: { body: 'stout', skin: '#f3cfae', main: '#8f79c9', alt: '#fffaf0', hat: 'tonsure', hatColor: '#8d8a92', eyes: 'sleepy', held: 'scroll', extras: ['robe', 'rosary'] },
  deserters: { body: 'person', skin: '#d59a6c', main: '#6d4431', alt: '#4a5563', hat: 'hair', hatColor: '#4d2e22', held: 'fork', extras: ['mail', 'beard', 'scar'] },
  travellers: { beast: 'goose' },
  birthday: { body: 'person', skin: '#f5d3b3', main: '#376ba3', alt: '#4a3a7d', hat: 'feather', hatColor: '#4a3a7d', held: 'scroll', extras: ['tabard', 'freckles'] },
  refugees: { body: 'person', skin: '#c98a5e', main: '#8d8a92', alt: '#754428', hat: 'hood', hatColor: '#5b5353', held: 'basket', extras: ['backpack', 'cape'] },
  tax: { body: 'stout', skin: '#e9b98a', main: '#22202b', alt: '#a5301d', hat: 'hair', hatColor: '#4d2e22', eyes: 'angry', held: 'purse', extras: ['robe', 'chain'] },
  plague: STEWARD,
  newyear: STEWARD,
};

// ---------------------------------------------------------------------------------------------
// Settlers
// ---------------------------------------------------------------------------------------------

const SKINS = ['#f5d3b3', '#efc098', '#e0a77a', '#c98a5e', '#a56b45', '#7d4c31'];
const HAIR = ['#4d2e22', '#22202b', '#a5522f', '#d9a441', '#8d8a92', '#6d4431', '#c98d1b'];
const CLOTHES: [main: string, alt: string][] = [
  ['#a5673c', '#f6ecd6'], ['#2f7d5b', '#f2b632'], ['#376ba3', '#dfcaa8'], ['#a5301d', '#f6ecd6'], ['#8f79c9', '#fbd97e'],
  ['#c98d1b', '#754428'], ['#5b5353', '#ee8d3f'], ['#1a5963', '#ee8aa0'], ['#70903a', '#fff6e3'], ['#c4607a', '#fff6e3'],
];
const HATS: [hat: Hat, color?: string][] = [
  ['hair'], ['hair'], ['hair'], ['hood', '#22604a'], ['scarf', '#d8432b'], ['bonnet', '#fff6e3'], ['hair'], ['feather', '#754428'], ['scarf', '#5b9bd8'], ['hood', '#754428'],
  ['hair'], ['bonnet', '#dfcaa8'],
];
const LOOKS: Extra[][] = [
  ['ponytail'], ['beard'], ['freckles'], ['bun', 'earring'], ['moustache', 'vest'], ['braids', 'apron'], ['pouch'], ['beard', 'soot'], ['glasses', 'vest'],
  ['apron'], ['sash'], ['moustache', 'pouch'], ['braids', 'freckles'],
];
const HELD: (Prop | undefined)[] = [undefined, 'basket', undefined, 'mug', undefined, 'spoon', 'fork', undefined, 'crook', 'lute', 'lantern'];

/** Faces are drawn once each, so there are only so many of them. People do say they've seen you somewhere before. */
const FACES = 48;
const faces = new Map<number, PersonArt>();

export function settlerArt(look: number): PersonArt {
  const n = look % FACES;
  let art = faces.get(n);
  if (!art) {
    const pick = <T>(list: readonly T[], step: number): T => list[(n * step + (n >> 2)) % list.length]!;
    const [main, alt] = pick(CLOTHES, 7);
    const [hat, color] = pick(HATS, 5);
    const held = pick(HELD, 3);
    art = {
      body: n % 5 === 2 ? 'stout' : 'person', skin: pick(SKINS, 1), main, alt, hat, hatColor: color ?? pick(HAIR, 3), eyes: n % 11 === 7 ? 'sleepy' : 'dots',
      extras: pick(LOOKS, 11), ...(held ? { held } : {}),
    };
    faces.set(n, art);
  }
  return art;
}
