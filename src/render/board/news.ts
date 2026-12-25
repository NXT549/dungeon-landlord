/** Which hex everything that's going on is to be seen on. The pictures are in occasions.tsx, and what moves in them is in Goings.tsx. */
import type { BuildingId, EventId, TownId } from '../../data/types';
import { HEXES, steps } from '../../sim/hex';
import { open, type Sim } from '../../sim';
import { noise } from '../art/strokes';

/** Whatever's going on, by the name of its picture. People saying things about you look different if they're nice things, and a party's no news to anybody. */
export type Scene = EventId | 'gripe' | 'party';

type Spot =
  /** A hex of its own: an empty one near the square, the wood nearest the causeway, or one the King's Road goes through. */
  | { on: 'green' | 'wood' | 'road' }
  /** In with the first of some sort of building, or with every one there is. */
  | { in: BuildingId; every?: true }
  /** Not on any hex, and where it is instead. */
  | { seen: string };

const GREEN: Spot = { on: 'green' };

export const WHERE: Record<EventId | 'party', Spot> = {
  harvest: { in: 'farm', every: true }, thistles: { in: 'farm', every: true }, newwheat: { in: 'farm', every: true },
  murrain: { in: 'sheepfold', every: true }, ram: { in: 'sheepfold' }, blue: { in: 'weaver' }, sleepless: { in: 'mill' }, foulwater: { in: 'well' }, horse: { in: 'yard' },
  fair: GREEN, wedding: GREEN, tax: GREEN, plague: GREEN, embargo: GREEN, mourning: GREEN, talk: GREEN, almanac: GREEN, ballad: GREEN, barber: GREEN, bees: GREEN,
  closedshop: GREEN, drill: GREEN, goslow: GREEN, holiday: GREEN, philosophy: GREEN, pilgrims: GREEN, smoke: GREEN, undercount: GREEN, windows: GREEN,
  party: GREEN, bandits: { on: 'wood' }, kingsroad: { on: 'road' },
  frost: { seen: 'in the weather' },
  drought: { seen: 'in the colour of everything' },
  quarantine: { seen: 'at the gate, where the barrier comes down' },
  fire: { seen: 'on whatever burnt' },
  ghost: { seen: 'round the mill. It won’t keep still long enough to be printed' },
};

const FLAT = ['meadow', 'soil', 'hills'];

/** The best hex for something, or -1: the lowest score wins, and a hex with no score isn't in the running. */
function best(score: (at: number) => number | null): number {
  let [at, low] = [-1, Infinity];
  for (let hex = 0; hex < HEXES; hex++) {
    const n = score(hex);
    if (n === null || n >= low) continue;
    [at, low] = [hex, n];
  }
  return at;
}

export const sceneOf = (h: { id: EventId | 'party'; by?: number }): Scene => (h.id === 'talk' && (h.by ?? 1) < 0 ? 'gripe' : h.id);

/**
 * What's to be seen where, as "at:scene:town" joined by spaces. `way` is the King's Road, and `worn` says which hexes have a track
 * through them. Things stay where they are for as long as they can, and make way for anything you build. A party has whatever's left.
 */
export function newsOf(sim: Sim, way: readonly number[], worn: ReadonlySet<number>, party: boolean): string {
  const { s, plan } = sim;
  const square = s.buildings.find((b) => b.what === 'market' && open(b)) ?? s.buildings.find((b) => b.what === 'hall');
  if (!square) return '';
  const taken = new Set<number>();
  const free = (at: number): boolean => !plan.at[at] && !taken.has(at);
  const out: string[] = [];
  const all: { id: EventId | 'party'; by?: number; town?: TownId }[] = party ? [...s.events, { id: 'party' }] : s.events;
  for (const h of all) {
    const spot = WHERE[h.id];
    if ('seen' in spot) continue;
    const say = (at: number): void => void out.push(`${at}:${sceneOf(h)}:${h.town ?? ''}`);
    if ('in' in spot) {
      const those = s.buildings.filter((b) => b.what === spot.in && open(b));
      for (const b of spot.every ? those : those.slice(0, 1)) say(b.at);
      continue;
    }
    // Two things that begin on the same day don't both want the same place.
    const rand = noise(h.id.length * 977 + h.id.charCodeAt(0) * 31 + h.id.charCodeAt(1));
    const fancy = Array.from({ length: HEXES }, () => rand() * 9);
    const at = best((hex) => {
      const { t, own } = s.land[hex]!;
      if (!free(hex)) return null;
      if (spot.on === 'road') return way.includes(hex) && t !== 'water' ? way.indexOf(hex) : null;
      if (way.includes(hex)) return null;
      const off = fancy[hex]! + (worn.has(hex) ? 24 : 0);
      if (spot.on === 'wood') return t === 'forest' ? steps(hex, way.at(-1) ?? square.at) * 10 + off : null;
      return FLAT.includes(t) ? steps(hex, square.at) * 10 + off + (own ? 0 : 30) : null;
    });
    if (at < 0) continue;
    taken.add(at);
    say(at);
  }
  return out.join(' ');
}

export interface Item {
  at: number;
  scene: Scene;
  town: TownId | undefined;
}

export const itemsOf = (news: string): Item[] =>
  news
    .split(' ')
    .filter(Boolean)
    .map((one) => {
      const [at, scene, town] = one.split(':') as [string, Scene, TownId | ''];
      return { at: Number(at), scene, town: town || undefined };
    });
