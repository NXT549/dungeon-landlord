/**
 * The dungeon: six floors that pay only while a quest is posted on them. The number you own of a
 * floor is its monster level; traps are bought separately. Also the quest board's bounties and clerk.
 */
import type { BountyDef, BusinessDef, CreatureArt, ManagerDef } from './types';

interface FloorSpec {
  id: string;
  name: string;
  blurb: string;
  color: string;
  resident: CreatureArt;
  scene: BusinessDef['scene'];
  cost: number;
  growth: number;
  revenue: number;
  seconds: number;
  might: number;
  opens: number;
}

const floor = (tier: number, f: FloorSpec): BusinessDef => ({
  id: f.id,
  layer: 'dungeon',
  name: f.name,
  verb: 'Hurry',
  blurb: f.blurb,
  cost: f.cost,
  growth: f.growth,
  revenue: f.revenue,
  seconds: f.seconds,
  color: f.color,
  art: f.resident,
  scene: f.scene,
  opens: { earned: f.opens },
  // A contract needs this much free Might; a first trap costs as much as forty floors’ openings.
  floor: { tier, might: f.might, trapCost: f.cost * 40, trapGrowth: 12 },
});

export const FLOORS: BusinessDef[] = [
  floor(1, {
    id: 'cellar',
    name: 'The Cellar',
    blurb: 'Garden level, if you garden downwards.',
    color: '#cfa67c',
    resident: { body: 'rat', main: '#8b7d78', alt: '#5f5350', skin: '#e0a0a0', eyes: 'dots', extras: ['bowtie'] },
    scene: 'cellar',
    cost: 100000000000,
    growth: 1.14,
    revenue: 12000000000,
    seconds: 10,
    might: 20,
    opens: 900000000000,
  }),
  floor(2, {
    id: 'flats',
    name: 'Mushroom Flats',
    blurb: 'The mould is load-bearing.',
    color: '#79c2a4',
    resident: { body: 'mushroom', main: '#d778b4', alt: '#f5e6d2', skin: '#f0dcc2', eyes: 'sleepy' },
    scene: 'cave',
    cost: 6000000000000,
    growth: 1.15,
    revenue: 150000000000,
    seconds: 18,
    might: 100,
    opens: 8000000000000,
  }),
  floor(3, {
    id: 'crypt',
    name: 'The Crypt',
    blurb: 'Quiet neighbours. Very long leases.',
    color: '#a3b0de',
    resident: { body: 'bones', main: '#e9e2cf', alt: '#b8ad94', skin: '#e9e2cf', hat: 'cap', hatColor: '#7a6a58', eyes: 'glow' },
    scene: 'tomb',
    cost: 300000000000000,
    growth: 1.16,
    revenue: 2000000000000,
    seconds: 30,
    might: 500,
    opens: 80000000000000,
  }),
  floor(4, {
    id: 'boiler',
    name: 'The Boiler Room',
    blurb: 'Heating included. Constantly.',
    color: '#f08d62',
    resident: { body: 'golem', main: '#7c6a64', alt: '#ff9448', skin: '#a08c84', eyes: 'glow', extras: ['flames'] },
    scene: 'boiler',
    cost: 3000000000000000,
    growth: 1.17,
    revenue: 60000000000000,
    seconds: 45,
    might: 2500,
    opens: 1500000000000000,
  }),
  floor(5, {
    id: 'waterfront',
    name: 'The Waterfront',
    blurb: 'Sea views on all sides, including inside.',
    color: '#6db9cc',
    resident: { body: 'tentacle', main: '#9a4f86', alt: '#f0b9c8', skin: '#b865a0', eyes: 'angry' },
    scene: 'dock',
    cost: 100000000000000000,
    growth: 1.18,
    revenue: 1200000000000000,
    seconds: 65,
    might: 10000,
    opens: 30000000000000000,
  }),
  floor(6, {
    id: 'penthouse',
    name: 'The Penthouse',
    blurb: 'The lowest floor money can buy.',
    color: '#c79ad8',
    resident: { body: 'dragon', main: '#c23b3b', alt: '#f4cc62', skin: '#e0604f', eyes: 'sleepy', extras: ['wings', 'monocle'], size: 1.25 },
    scene: 'suite',
    cost: 4000000000000000000,
    growth: 1.19,
    revenue: 30000000000000000,
    seconds: 90,
    might: 40000,
    opens: 700000000000000000,
  }),
];

/** What a public quest offers. The bounty comes out of the takings, so nobody can post their way broke. */
export const BOUNTIES: BountyDef[] = [
  { id: 'stingy', name: 'Stingy', desc: 'Keep everything. Hardly anyone talks about it.', gold: 1, renown: 0.3, draw: 0.5 },
  { id: 'fair', name: 'Fair', desc: 'A fifth goes to the winners. Word gets round.', gold: 0.8, renown: 1, draw: 1 },
  { id: 'lavish', name: 'Lavish', desc: 'Half goes to the winners. They queue down the road.', gold: 0.5, renown: 3, draw: 2 },
];

export const CLERK: ManagerDef = {
  name: 'Snib',
  title: 'Quest Clerk',
  blurb: 'An imp with a stamp. Reposts every quest the moment it’s done.',
  cost: 600000000000,
  art: { body: 'small', main: '#d8452f', alt: '#8c2419', skin: '#e8614a', hat: 'horns', hatColor: '#f3d8a0', held: 'clipboard', eyes: 'glow', extras: ['tie', 'tail', 'glasses'] },
};
