/** The board's geometry: pointy-topped hexes in rows, odd rows pushed half a hex to the right. A hex is a number. */
import { B } from '../data';

export const COLS = B.COLS;
export const ROWS = B.ROWS;
export const HEXES = COLS * ROWS;

export const colOf = (at: number): number => at % COLS;
export const rowOf = (at: number): number => Math.floor(at / COLS);
export const hexAt = (col: number, row: number): number => (col < 0 || row < 0 || col >= COLS || row >= ROWS ? -1 : row * COLS + col);

const EVEN = [[1, 0], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1]] as const;
const ODD = [[1, 0], [1, 1], [0, 1], [-1, 0], [0, -1], [1, -1]] as const;

/** The hex on each side: east, south-east, south-west, west, north-west, north-east. -1 is off the board. */
export const SIDES: readonly (readonly number[])[] = Array.from({ length: HEXES }, (_, at) =>
  (rowOf(at) % 2 ? ODD : EVEN).map(([dc, dr]) => hexAt(colOf(at) + dc, rowOf(at) + dr)),
);

/** The hexes that touch this one. */
export const NEXT: readonly (readonly number[])[] = SIDES.map((all) => all.filter((n) => n >= 0));

/** Steps between two hexes, whatever is in the way. */
export function steps(a: number, b: number): number {
  const q = (at: number): number => colOf(at) - (rowOf(at) - (rowOf(at) % 2)) / 2;
  const dq = q(a) - q(b);
  const dr = rowOf(a) - rowOf(b);
  return Math.max(Math.abs(dq), Math.abs(dr), Math.abs(dq + dr));
}

/** Every hex within so many steps, itself included. */
export const within = (at: number, n: number): number[] => Array.from({ length: HEXES }, (_, i) => i).filter((i) => steps(at, i) <= n);

/** Steps to the nearest of `from`, going only where `open` says. Infinity if there's no way. */
export function flood(from: number[], open: (at: number) => boolean): number[] {
  const far = Array<number>(HEXES).fill(Infinity);
  const queue = [...from];
  for (const at of from) far[at] = 0;
  for (let i = 0; i < queue.length; i++) {
    const at = queue[i]!;
    for (const n of NEXT[at]!) {
      if (far[n]! !== Infinity || !open(n)) continue;
      far[n] = far[at]! + 1;
      queue.push(n);
    }
  }
  return far;
}
