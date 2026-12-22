import type { BonusDef, RegionDef, RivalDef, Terrain } from './types';

export const RIVALS: RivalDef[] = [
  { id: 'you', name: 'You', leader: 'The Landlord', color: '#ff8a1f' },
  { id: 'goose', name: 'Gilded Goose Company', leader: 'Mother Plumage', color: '#f4c81f', markup: 2, strength: 0.7, habit: 'Rich and soft. Sells on the spot, for twice what it’s worth.' },
  { id: 'oddwick', name: 'Oddwick Holdings', leader: 'Baron Oddwick', color: '#9b4fc4', markup: 1, strength: 1, war: { fee: 0.25, seconds: 45 }, habit: 'Cuts prices for sport. Undercut the Baron for a bit and that’s that.' },
  { id: 'ladle', name: 'Iron Ladle Guild', leader: 'Big Hilde', color: '#d63c31', markup: 0.6, strength: 1.6, war: { fee: 0.5, seconds: 120 }, habit: 'Stubborn and broke. Cheap to buy, slow to give in.' },
  { id: 'night', name: 'The Night Market', leader: 'Nobody, officially', color: '#14a58a', markup: 1, strength: 1.4, war: { fee: 0.3, seconds: 60 }, needs: { renown: 250 }, habit: 'Only deals with names it has heard of.' },
  { id: 'union', name: 'Heroes’ Union', leader: 'Kevin', color: '#2f74e0', markup: 1.5, strength: 2.2, war: { fee: 1, seconds: 180 }, needs: { might: 25000 }, habit: 'Kevin respects numbers. Big ones, with swords.' },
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

/** Twenty-four regions. Borders are worked out from the centres, so keep them well spread. */
export const REGIONS: RegionDef[] = [
  { id: 'home', name: 'Flagon’s End', x: 290, y: 470, terrain: 'meadow', owner: 'you', next: ['pondside', 'butterby', 'saltlick', 'henfield', 'oddwick', 'tollbridge'] },

  { id: 'pondside', name: 'Pondside', x: 140, y: 420, terrain: 'marsh', owner: 'goose', next: ['home', 'butterby', 'oddwick', 'pennyworth'] },
  { id: 'butterby', name: 'Butterby', x: 180, y: 585, terrain: 'farm', owner: 'goose', next: ['home', 'pondside', 'saltlick'] },
  { id: 'saltlick', name: 'Saltlick Quay', x: 345, y: 620, terrain: 'coast', owner: 'goose', next: ['home', 'butterby', 'henfield', 'lantern'] },
  { id: 'henfield', name: 'Henfield', x: 455, y: 525, terrain: 'farm', owner: 'goose', next: ['home', 'saltlick', 'tollbridge', 'lantern', 'murmur'] },

  { id: 'oddwick', name: 'Oddwick', x: 250, y: 315, terrain: 'meadow', owner: 'oddwick', next: ['home', 'pondside', 'pennyworth', 'gloomwood', 'tollbridge', 'anvil'] },
  { id: 'pennyworth', name: 'Pennyworth', x: 120, y: 265, terrain: 'hills', owner: 'oddwick', next: ['pondside', 'oddwick', 'gloomwood'] },
  { id: 'gloomwood', name: 'Gloomwood', x: 185, y: 145, terrain: 'forest', owner: 'oddwick', next: ['oddwick', 'pennyworth', 'anvil'] },
  { id: 'tollbridge', name: 'Tollbridge', x: 400, y: 375, terrain: 'meadow', owner: 'oddwick', next: ['home', 'henfield', 'oddwick', 'anvil', 'ladleford', 'murmur'] },

  { id: 'anvil', name: 'Anvil Pass', x: 345, y: 195, terrain: 'mountain', owner: 'ladle', next: ['oddwick', 'gloomwood', 'tollbridge', 'ladleford', 'cinder'] },
  { id: 'ladleford', name: 'Ladleford', x: 480, y: 270, terrain: 'hills', owner: 'ladle', next: ['tollbridge', 'anvil', 'cinder', 'frostgate', 'banner'] },
  { id: 'cinder', name: 'Cinder Deep', x: 455, y: 110, terrain: 'mountain', owner: 'ladle', next: ['anvil', 'ladleford', 'frostgate'] },
  { id: 'frostgate', name: 'Frostgate', x: 610, y: 135, terrain: 'snow', owner: 'ladle', next: ['ladleford', 'cinder', 'banner', 'highkeep', 'whitefell'] },

  { id: 'lantern', name: 'Lanternmarsh', x: 560, y: 605, terrain: 'marsh', owner: 'night', next: ['saltlick', 'henfield', 'duskport', 'murmur'] },
  { id: 'duskport', name: 'Duskport', x: 700, y: 620, terrain: 'coast', owner: 'night', next: ['lantern', 'sable', 'eel'] },
  { id: 'murmur', name: 'Murmurwood', x: 600, y: 455, terrain: 'forest', owner: 'night', next: ['henfield', 'tollbridge', 'lantern', 'sable', 'banner', 'valour'] },
  { id: 'sable', name: 'Sable Hollow', x: 735, y: 500, terrain: 'forest', owner: 'night', next: ['duskport', 'murmur', 'eel', 'valour', 'glory'] },
  { id: 'eel', name: 'Eel Harbour', x: 855, y: 560, terrain: 'coast', owner: 'night', next: ['duskport', 'sable', 'glory'] },

  { id: 'banner', name: 'Banner Downs', x: 610, y: 320, terrain: 'meadow', owner: 'union', next: ['ladleford', 'frostgate', 'murmur', 'valour', 'highkeep'] },
  { id: 'valour', name: 'Valour', x: 740, y: 360, terrain: 'farm', owner: 'union', next: ['murmur', 'sable', 'banner', 'highkeep', 'glory', 'crown'] },
  { id: 'highkeep', name: 'Highkeep', x: 735, y: 215, terrain: 'mountain', owner: 'union', next: ['frostgate', 'banner', 'valour', 'whitefell', 'crown'] },
  { id: 'glory', name: 'Glory Coast', x: 875, y: 420, terrain: 'coast', owner: 'union', next: ['sable', 'eel', 'valour', 'crown'] },
  { id: 'whitefell', name: 'Whitefell', x: 795, y: 115, terrain: 'snow', owner: 'union', next: ['frostgate', 'highkeep', 'crown'] },
  { id: 'crown', name: 'The Old Crown', x: 880, y: 260, terrain: 'hills', owner: 'union', next: ['valour', 'highkeep', 'glory', 'whitefell'] },
];
