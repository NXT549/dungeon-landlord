/** Who's who. Everybody the game names has a face here, and settlers get one by number. */
import type { GuildId, LenderId, PatronId, TownId } from '../../data/types';
import type { Extra, Hat, PersonArt } from './people';
import type { Prop } from './props';

/** Your steward, who has a list. */
export const STEWARD: PersonArt = {
  body: 'person', skin: '#f0c49c', main: '#2a7f8c', alt: '#f2b632', hat: 'hair', hatColor: '#8d8a92', held: 'clipboard',
  extras: ['glasses', 'vest', 'keys', 'moustache'],
};

export const PATRON_ART: Record<PatronId, PersonArt> = {
  exchequer: { body: 'person', skin: '#e9b98a', main: '#4a3a7d', alt: '#f2b632', hat: 'hair', hatColor: '#c9c3ba', eyes: 'sleepy', held: 'book', extras: ['robe', 'chain', 'glasses'] },
  castellan: { body: 'stout', skin: '#d99d71', main: '#7f756f', alt: '#a5301d', hat: 'helm', eyes: 'angry', held: 'sword', extras: ['mail', 'tabard', 'moustache', 'plume', 'scar'] },
  abbess: { body: 'person', skin: '#f3cfae', main: '#22202b', alt: '#fffaf0', hat: 'scarf', hatColor: '#fffaf0', held: 'lantern', extras: ['robe', 'rosary'] },
  baron: { body: 'stout', skin: '#f0b99a', main: '#a5301d', alt: '#f2b632', hat: 'feather', hatColor: '#7d2114', eyes: 'sleepy', held: 'mug', extras: ['chain', 'moustache', 'sash', 'cape'] },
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
  drapers: { body: 'person', skin: '#f3cfae', main: '#8f79c9', alt: '#f2b632', hat: 'feather', hatColor: '#4a3a7d', held: 'clipboard', extras: ['sash', 'moustache'] },
  smiths: { body: 'stout', skin: '#a56b45', main: '#754428', alt: '#8d9aa8', hat: 'scarf', hatColor: '#a5301d', held: 'hammer', extras: ['apron', 'soot', 'bare'] },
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
