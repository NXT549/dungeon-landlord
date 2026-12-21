import type { ItemDef } from './types';

/** Gear bonuses are shares, so a tier is worth the same to any hero who can afford it. */
export const ITEMS: ItemDef[] = [
  // --- Weapons ---------------------------------------------------------------------------------
  { id: 'sword', name: 'Pre-Rusted Sword', kind: 'weapon', tier: 1, price: 6, atk: 0.16, blurb: 'Saves you the trouble.', art: { shape: 'sword', main: '#b08a6a', alt: '#7a4b32' } },
  { id: 'axe', name: 'Sensible Axe', kind: 'weapon', tier: 2, price: 25, atk: 0.26, blurb: 'No engraving, no name. Just an axe with a job.', unlock: { upgrade: 'catalogue2' }, art: { shape: 'axe', main: '#c3ccd4', alt: '#6f5138' } },
  { id: 'halberd', name: 'Halberd of Adequate Length', kind: 'weapon', tier: 3, price: 110, atk: 0.37, blurb: 'Nobody has complained. Twice.', unlock: { upgrade: 'catalogue3' }, art: { shape: 'polearm', main: '#cfd9e6', alt: '#57453a' } },
  { id: 'flamer', name: 'Flaming Sword (Lit)', kind: 'weapon', tier: 4, price: 520, atk: 0.5, blurb: 'Comes with a warning about trousers.', unlock: { upgrade: 'catalogue4' }, art: { shape: 'sword', main: '#ffb24a', alt: '#c8402a' } },
  { id: 'harpoon', name: 'Harpoon, Barely Used', kind: 'weapon', tier: 5, price: 2600, atk: 0.64, blurb: 'One careful owner. One careless whale.', unlock: { upgrade: 'catalogue5' }, art: { shape: 'polearm', main: '#8ceaf0', alt: '#2f6476' } },
  { id: 'finalnotice', name: 'Blade of Final Notice', kind: 'weapon', tier: 6, price: 13000, atk: 0.82, blurb: 'Opens letters, doors and negotiations.', unlock: { upgrade: 'catalogue6' }, art: { shape: 'sword', main: '#f4cc62', alt: '#5b3a72' } },
  // --- Armour ----------------------------------------------------------------------------------
  { id: 'saucepan', name: 'Saucepan Helmet', kind: 'armor', tier: 1, price: 6, hp: 0.18, blurb: 'Doubles as lunch.', art: { shape: 'pan', main: '#9aa4ad', alt: '#5d666e' } },
  { id: 'jerkin', name: 'Leather Jerkin', kind: 'armor', tier: 2, price: 25, hp: 0.28, blurb: 'Protects against wind and compliments.', unlock: { upgrade: 'catalogue2' }, art: { shape: 'vest', main: '#9b6b42', alt: '#6a4529' } },
  { id: 'chainmail', name: 'Chainmail Vest', kind: 'armor', tier: 3, price: 110, hp: 0.4, blurb: 'Mostly holes, but the good kind.', unlock: { upgrade: 'catalogue3' }, art: { shape: 'vest', main: '#aab6c4', alt: '#6f7c8c' } },
  { id: 'fireplate', name: 'Fireproof Plate', kind: 'armor', tier: 4, price: 520, hp: 0.54, blurb: 'The plate is fireproof. Read that again.', unlock: { upgrade: 'catalogue4' }, art: { shape: 'plate', main: '#d0643c', alt: '#7c3222' } },
  { id: 'diving', name: 'Diving Plate', kind: 'armor', tier: 5, price: 2600, hp: 0.7, blurb: 'Heavy where it counts, which is downwards.', unlock: { upgrade: 'catalogue5' }, art: { shape: 'plate', main: '#d9b45a', alt: '#8a6a2a' } },
  { id: 'dragonscale', name: 'Imitation Dragonscale', kind: 'armor', tier: 6, price: 13000, hp: 0.9, blurb: 'No dragons were harmed. One laughed.', unlock: { upgrade: 'catalogue6' }, art: { shape: 'plate', main: '#b8343f', alt: '#f4cc62' } },
  // --- Trinkets --------------------------------------------------------------------------------
  { id: 'foot', name: 'Lucky Rabbit’s Foot', kind: 'trinket', tier: 2, price: 18, skills: { dodge: 0.07 }, blurb: 'Not lucky for the rabbit.', unlock: { upgrade: 'catalogue2' }, art: { shape: 'foot', main: '#d9c9b0', alt: '#a5805a' } },
  { id: 'ring', name: 'Ring of Mild Protection', kind: 'trinket', tier: 3, price: 95, skills: { guard: 0.09 }, blurb: 'Guards against scrapes, draughts and eye contact.', unlock: { upgrade: 'catalogue3' }, art: { shape: 'ring', main: '#f0c04a', alt: '#5fb7d0' } },
  { id: 'amulet', name: 'Amulet of Second Thoughts', kind: 'trinket', tier: 4, price: 480, nerve: 0.12, skills: { guard: 0.06 }, blurb: 'Whispers “are you sure?” in a parent’s voice.', unlock: { upgrade: 'catalogue4' }, art: { shape: 'amulet', main: '#b06fd0', alt: '#f0c04a' } },
  // --- Consumables -----------------------------------------------------------------------------
  { id: 'potion', name: 'Red Potion', kind: 'consumable', tier: 1, price: 3, heal: 15, blurb: 'It’s red. We stopped asking.', art: { shape: 'potion', main: '#d2393f', alt: '#f2b0a0' } },
  { id: 'potion2', name: 'Redder Potion', kind: 'consumable', tier: 2, price: 20, heal: 70, blurb: 'Now with more red.', unlock: { upgrade: 'catalogue2' }, art: { shape: 'potion', main: '#e0243a', alt: '#ffd0b8' } },
  { id: 'potion3', name: 'Reddest Potion', kind: 'consumable', tier: 4, price: 300, heal: 480, blurb: 'Legally a colour, not a medicine.', unlock: { upgrade: 'catalogue4' }, art: { shape: 'potion', main: '#ff1f3d', alt: '#fff0d8' } },
  { id: 'potion4', name: 'Vintage Red', kind: 'consumable', tier: 6, price: 5200, heal: 3600, blurb: 'Notes of cherry, oak and waking up.', unlock: { upgrade: 'catalogue6' }, art: { shape: 'potion', main: '#8e1236', alt: '#f4cc62' } },
  { id: 'pole', name: 'Ten-Foot Pole', kind: 'consumable', tier: 1, price: 5, pole: true, blurb: 'For touching things you wouldn’t touch.', unlock: { run: 'trapsFired', gte: 25 }, art: { shape: 'pole', main: '#b58a55', alt: '#7d5a33' } },
  { id: 'smoke', name: 'Smoke Bomb', kind: 'consumable', tier: 2, price: 22, smoke: true, blurb: 'Vanish in a cloud. Cough your way out.', unlock: { upgrade: 'catalogue2' }, art: { shape: 'bomb', main: '#4a4f5c', alt: '#a9b0be' } },
  { id: 'insurance', name: 'Life Insurance', kind: 'consumable', tier: 1, price: 4, insurance: 1, blurb: 'Pays out on death. Read the small print: it pays out to you.', unlock: { upgrade: 'insurance' }, art: { shape: 'scroll', main: '#f0e3c0', alt: '#b3372e' } },
];
