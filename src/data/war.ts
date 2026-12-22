/** Tactics and the marshal. The numbers for battles and raids are in balance.ts. */
import type { ManagerDef, TacticDef } from './types';

/** Each one beats the next: charge catches sneaks, sneaks slip a siege, a siege stops a charge. */
export const TACTICS: TacticDef[] = [
  { id: 'charge', name: 'Charge', beats: 'sneak', desc: 'Everyone at once, shouting.' },
  { id: 'sneak', name: 'Sneak', beats: 'siege', desc: 'In by the back door, quietly.' },
  { id: 'siege', name: 'Siege', beats: 'charge', desc: 'Sit outside and be patient at them.' },
];

export const MARSHAL: ManagerDef = {
  name: 'Marshal Brunhild',
  title: 'Marshal',
  blurb: 'Meets every raid with whatever beats what the scouts saw. Retired twice. Did not care for it.',
  cost: 20000000000000000000,
  art: { body: 'stout', main: '#5a6478', alt: '#2e3546', skin: '#d9a679', hat: 'helm', hatColor: '#c9ced8', held: 'axe', eyes: 'angry', extras: ['cape', 'shield', 'medals', 'braids', 'wings'] },
};
