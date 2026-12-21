import { B } from '../data/balance';
import { ZONES } from '../data/zones';
import type { Floor } from './types';

export const CELLS = B.W * B.H;
export const xOf = (cell: number): number => cell % B.W;
export const yOf = (cell: number): number => Math.floor(cell / B.W);

/** Orthogonal neighbours of every cell, worked out once. */
export const NEAR: readonly (readonly number[])[] = Array.from({ length: CELLS }, (_, cell) => {
  const x = xOf(cell);
  const y = yOf(cell);
  const list: number[] = [];
  if (x > 0) list.push(cell - 1);
  if (x < B.W - 1) list.push(cell + 1);
  if (y > 0) list.push(cell - B.W);
  if (y < B.H - 1) list.push(cell + B.W);
  return list;
});

export const entranceOf = (zone: number): number => (ZONES[zone]!.mirror ? B.W - 1 : 0);
export const exitOf = (zone: number): number => (ZONES[zone]!.mirror ? CELLS - B.W : CELLS - 1);

/** Steps from every dug cell to `goal`. Undug or cut-off cells are 99. */
function flood(floor: Floor, goal: number): number[] {
  const dist = new Array<number>(CELLS).fill(99);
  dist[goal] = 0;
  const queue = [goal];
  for (let i = 0; i < queue.length; i++) {
    const cell = queue[i]!;
    for (const n of NEAR[cell]!) {
      if (dist[n] === 99 && floor.rooms[n]!.dug) {
        dist[n] = dist[cell]! + 1;
        queue.push(n);
      }
    }
  }
  return dist;
}

const cache = new WeakMap<Floor, { rev: number; maps: (number[] | undefined)[] }>();

export function distances(floor: Floor, goal: number): number[] {
  let entry = cache.get(floor);
  if (!entry || entry.rev !== floor.rev) {
    entry = { rev: floor.rev, maps: new Array<number[] | undefined>(CELLS) };
    cache.set(floor, entry);
  }
  return (entry.maps[goal] ??= flood(floor, goal));
}

/** The neighbour to walk to next on the shortest way from `from` to `goal`. */
export function stepTowards(floor: Floor, from: number, goal: number): number {
  const dist = distances(floor, goal);
  let best = from;
  for (const n of NEAR[from]!) {
    if (floor.rooms[n]!.dug && dist[n]! < dist[best]!) best = n;
  }
  return best;
}
