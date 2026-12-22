import type { BonusDef, RegionDef, RivalDef, Terrain } from './types';

export const RIVALS: RivalDef[] = [
  { id: 'you', name: 'You', leader: 'The Landlord', color: '#e2502f' },
  {
    id: 'goose', name: 'Gilded Goose Company', leader: 'Mother Plumage', color: '#f2b632', markup: 2, strength: 0.7,
    art: { body: 'goose', main: '#f6f0e2', alt: '#8f79c9', skin: '#f6f0e2', hatColor: '#c4607a', eyes: 'sleepy', extras: ['glasses'] },
    habit: 'Rich and soft. Sells on the spot, for twice what it’s worth.',
  },
  {
    id: 'oddwick', name: 'Oddwick Holdings', leader: 'Baron Oddwick', color: '#a58ddb', markup: 1, strength: 1, war: { fee: 0.25, seconds: 45 },
    art: { body: 'person', main: '#5a4a8f', alt: '#2c2440', skin: '#f0c9a4', hat: 'topper', hatColor: '#2c2440', held: 'cane', eyes: 'sleepy', extras: ['vest', 'cravat', 'cape', 'monocle', 'moustache'] },
    habit: 'Cuts prices for sport. Undercut the Baron for a bit and that’s that.',
  },
  {
    id: 'ladle', name: 'Iron Ladle Guild', leader: 'Big Hilde', color: '#ee8aa0', markup: 0.6, strength: 1.6, war: { fee: 0.5, seconds: 120 },
    art: { body: 'stout', main: '#a83a52', alt: '#5e2233', skin: '#eab48f', hat: 'pot', hatColor: '#7b8794', held: 'spoon', eyes: 'angry', extras: ['apron', 'braids', 'freckles'] },
    habit: 'Stubborn and broke. Cheap to buy, slow to give in.',
  },
  {
    id: 'night', name: 'The Night Market', leader: 'Nobody, officially', color: '#3fb39d', markup: 1, strength: 1.4, war: { fee: 0.3, seconds: 60 },
    art: { body: 'person', main: '#1f4a4c', alt: '#3fb39d', skin: '#22202b', hat: 'hood', hatColor: '#16373a', held: 'lantern', eyes: 'glow', extras: ['robe', 'pouch'] },
    needs: { renown: 250 }, habit: 'Only deals with names it has heard of.',
  },
  {
    id: 'union', name: 'Heroes’ Union', leader: 'Kevin', color: '#5b9bd8', markup: 1.5, strength: 2.2, war: { fee: 1, seconds: 180 },
    art: { body: 'person', main: '#4f7fb5', alt: '#c23b3b', skin: '#f0c9a4', hat: 'hair', hatColor: '#e3b04b', held: 'sword', eyes: 'dots', extras: ['cape', 'mail', 'emblem', 'medals', 'freckles'] },
    needs: { might: 25000 }, habit: 'Kevin respects numbers. Big ones, with swords.',
  },
];

/** What holding a region of each kind does, on top of the bonus every region gives. */
export const TERRAIN_BONUS: Record<Terrain, BonusDef> = {
  meadow: { desc: 'The town earns 50% more.', effects: [{ stat: 'layer.town', mul: 1.5 }] },
  farm: { desc: 'The inn earns double.', effects: [{ stat: 'layer.inn', mul: 2 }] },
  forest: { desc: 'The dungeon earns 50% more.', effects: [{ stat: 'layer.dungeon', mul: 1.5 }] },
  mountain: { desc: 'The Smithy earns triple.', effects: [{ stat: 'profit.smithy', mul: 3 }] },
  hills: { desc: 'The guild earns 50% more.', effects: [{ stat: 'layer.guild', mul: 1.5 }] },
  marsh: { desc: 'The Apothecary earns triple.', effects: [{ stat: 'profit.apothecary', mul: 3 }] },
  coast: { desc: 'The Bank earns double.', effects: [{ stat: 'profit.bank', mul: 2 }] },
  snow: { desc: 'Businesses cost 5% less.', effects: [{ stat: 'cost', mul: 0.95 }] },
};

/**
 * Twenty-four regions. Borders are worked out from the centres, so keep them well spread. Roads follow
 * `next`, and every region but yours has a sight, drawn by id in src/ui/map/sights.tsx.
 */
export const REGIONS: RegionDef[] = [
  { id: 'home', name: 'Flagon’s End', x: 290, y: 470, terrain: 'meadow', owner: 'you', room: 30, next: ['pondside', 'butterby', 'saltlick', 'henfield', 'oddwick', 'tollbridge'] },

  {
    id: 'pondside', name: 'Pondside', x: 140, y: 420, terrain: 'marsh', owner: 'goose', next: ['home', 'butterby', 'oddwick', 'pennyworth'],
    sight: { x: -23, y: 46, name: 'The Duck Parliament', text: 'In session since March.' },
  },
  {
    id: 'butterby', name: 'Butterby', x: 180, y: 585, terrain: 'farm', owner: 'goose', next: ['home', 'pondside', 'saltlick'],
    sight: { x: -59, y: 0, name: 'The Great Churn', text: 'Nobody is told what else is in it.' },
  },
  {
    id: 'saltlick', name: 'Saltlick Quay', x: 345, y: 620, terrain: 'coast', owner: 'goose', next: ['home', 'butterby', 'henfield', 'lantern'],
    sight: { x: -37, y: 52, name: 'The Salt Heap', text: 'Licking is by appointment.' },
  },
  {
    id: 'henfield', name: 'Henfield', x: 455, y: 525, terrain: 'farm', owner: 'goose', next: ['home', 'saltlick', 'tollbridge', 'lantern', 'murmur'],
    sight: { x: -3, y: 60, name: 'The Hen', text: 'Pays no rent. Has never been asked.' },
  },

  {
    id: 'oddwick', name: 'Oddwick', x: 250, y: 315, terrain: 'meadow', owner: 'oddwick', next: ['home', 'pondside', 'pennyworth', 'gloomwood', 'tollbridge', 'anvil'],
    sight: { x: -59, y: 26, name: 'The Baron’s Maze', text: 'Three tenants are still in it.' },
  },
  {
    id: 'pennyworth', name: 'Pennyworth', x: 120, y: 265, terrain: 'hills', owner: 'oddwick', next: ['pondside', 'oddwick', 'gloomwood'],
    sight: { x: -45, y: 0, name: 'The Big Penny', text: 'Found on the ground. Then it was the ground.' },
  },
  {
    id: 'gloomwood', name: 'Gloomwood', x: 185, y: 145, terrain: 'forest', owner: 'oddwick', next: ['oddwick', 'pennyworth', 'anvil'],
    sight: { x: -49, y: 0, name: 'The House', text: 'Haunted, and fully let.' },
  },
  {
    id: 'tollbridge', name: 'Tollbridge', x: 414, y: 364, terrain: 'meadow', owner: 'oddwick', next: ['home', 'henfield', 'oddwick', 'anvil', 'ladleford', 'murmur'],
    sight: { x: -44, y: -32, name: 'The Toll Bridge', text: 'The troll is on a salary.' },
  },

  {
    id: 'anvil', name: 'Anvil Pass', x: 345, y: 195, terrain: 'mountain', owner: 'ladle', next: ['oddwick', 'gloomwood', 'tollbridge', 'ladleford', 'cinder'],
    sight: { x: -47, y: 0, name: 'The Anvil', text: 'Nobody knows who put it down, or how.' },
  },
  {
    id: 'ladleford', name: 'Ladleford', x: 480, y: 270, terrain: 'hills', owner: 'ladle', next: ['tollbridge', 'anvil', 'cinder', 'frostgate', 'banner'],
    sight: { x: 46, y: 0, name: 'The Pot', text: 'Four villages, one spoon.' },
  },
  {
    id: 'cinder', name: 'Cinder Deep', x: 455, y: 110, terrain: 'mountain', owner: 'ladle', next: ['anvil', 'ladleford', 'frostgate'],
    sight: { x: 49, y: -5, name: 'The Mine', text: 'Open all hours. It won’t shut.' },
  },
  {
    id: 'frostgate', name: 'Frostgate', x: 610, y: 135, terrain: 'snow', owner: 'ladle', next: ['ladleford', 'cinder', 'banner', 'highkeep', 'whitefell'],
    sight: { x: -49, y: 0, name: 'The Gate', text: 'There is no wall.' },
  },

  {
    id: 'lantern', name: 'Lanternmarsh', x: 560, y: 605, terrain: 'marsh', owner: 'night', next: ['saltlick', 'henfield', 'duskport', 'murmur'],
    sight: { x: -32, y: 51, name: 'The Lanterns', text: 'Nobody lights them.' },
  },
  {
    id: 'duskport', name: 'Duskport', x: 700, y: 620, terrain: 'coast', owner: 'night', next: ['lantern', 'sable', 'eel'],
    sight: { x: -39, y: 43, name: 'The Night Crane', text: 'Unloads after dark, as a courtesy.' },
  },
  {
    id: 'murmur', name: 'Murmurwood', x: 600, y: 455, terrain: 'forest', owner: 'night', next: ['henfield', 'tollbridge', 'lantern', 'sable', 'banner', 'valour'],
    sight: { x: 0, y: 60, name: 'The Standing Stones', text: 'They talk, mostly about the neighbours.' },
  },
  {
    id: 'sable', name: 'Sable Hollow', x: 735, y: 500, terrain: 'forest', owner: 'night', next: ['duskport', 'murmur', 'eel', 'valour', 'glory'],
    sight: { x: 23, y: 62, name: 'The Hollow Tree', text: 'Sleeps six, if five are bats.' },
  },
  {
    id: 'eel', name: 'Eel Harbour', x: 855, y: 560, terrain: 'coast', owner: 'night', next: ['duskport', 'sable', 'glory'],
    sight: { x: 54, y: 0, name: 'The Eel', text: 'Berths are allocated around it.' },
  },

  {
    id: 'banner', name: 'Banner Downs', x: 610, y: 320, terrain: 'meadow', owner: 'union', next: ['ladleford', 'frostgate', 'murmur', 'valour', 'highkeep'],
    sight: { x: -32, y: 51, name: 'The Banners', text: 'Six causes, one hill.' },
  },
  {
    id: 'valour', name: 'Valour', x: 740, y: 360, terrain: 'farm', owner: 'union', next: ['murmur', 'sable', 'banner', 'highkeep', 'glory', 'crown'],
    sight: { x: 45, y: 30, name: 'Statue of Kevin', text: 'Commissioned by Kevin.' },
  },
  {
    id: 'highkeep', name: 'Highkeep', x: 735, y: 215, terrain: 'mountain', owner: 'union', next: ['frostgate', 'banner', 'valour', 'whitefell', 'crown'],
    sight: { x: 43, y: 30, name: 'The Stairs', text: 'Deliveries are left at the bottom.' },
  },
  {
    id: 'glory', name: 'Glory Coast', x: 875, y: 420, terrain: 'coast', owner: 'union', next: ['sable', 'eel', 'valour', 'crown'],
    sight: { x: 55, y: -2, name: 'The Lighthouse', text: 'Lit for heroes. Others may guess.' },
  },
  {
    id: 'whitefell', name: 'Whitefell', x: 795, y: 115, terrain: 'snow', owner: 'union', next: ['frostgate', 'highkeep', 'crown'],
    sight: { x: 43, y: 0, name: 'Something in the Ice', text: 'It was here first, so it has rights.' },
  },
  {
    id: 'crown', name: 'The Old Crown', x: 880, y: 260, terrain: 'hills', owner: 'union', next: ['valour', 'highkeep', 'glory', 'whitefell'],
    sight: { x: -47, y: -22, name: 'The Crown Itself', text: 'One size. Nobody’s.' },
  },
];
