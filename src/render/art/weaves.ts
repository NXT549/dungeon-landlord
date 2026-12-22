/**
 * Printed textures: fine ink lines to lay over a flat colour, so a roof has tiles and a knight has mail
 * without anyone drawing each one. The map and icons use them as SVG patterns, `url(#t-tiles)`, and the
 * portraits as canvas ones, so everything looks as if it came off the same press.
 */
export interface Weave {
  /** One repeat of it. */
  w: number;
  h: number;
  /** The lines, as path data. */
  d: string;
  width: number;
  /** How strongly it prints, 0 to 1. */
  ink: number;
  color?: string;
  /** Degrees. */
  turn?: number;
  /** A flat tint underneath. */
  tint?: number;
}

export const WEAVES = {
  /** Shadows lying on the board: a tint with an engraver's lines through it. */
  shade: { w: 2.2, h: 2.2, d: 'M0 1.1h2.2', width: 0.55, ink: 0.2, turn: -24, tint: 0.13 },
  hatch: { w: 2, h: 2, d: 'M1 0v2', width: 0.5, ink: 0.3, turn: 38 },
  dots: { w: 3, h: 3, d: 'M.75.75h.01M2.25 2.25h.01', width: 0.75, ink: 0.3 },
  // Roofs.
  tiles: { w: 3.6, h: 4.4, d: 'M0 0a.9 1.5 0 0 0 1.8 0 .9 1.5 0 0 0 1.8 0M-.9 2.2a.9 1.5 0 0 0 1.8 0 .9 1.5 0 0 0 1.8 0 .9 1.5 0 0 0 1.8 0', width: 0.42, ink: 0.42 },
  thatch: { w: 4, h: 4, d: 'M.6 0l-.5 1.9M2.6.3l-.5 1.9M1.7 2.1l-.5 1.8M3.7 2l-.5 1.9', width: 0.4, ink: 0.38 },
  // Walls.
  bricks: { w: 5, h: 3.6, d: 'M0 .2h5M0 2h5M1.2.2V2M3.7 2v1.8', width: 0.34, ink: 0.4 },
  stones: { w: 10, h: 7.2, d: 'M.5 0v2.2M6 0v2.2M0 2.4h10M3 2.6v2M8.2 2.6v2M0 4.8h10M.8 5v2.2M5.4 5v2.2M0 7.2h10', width: 0.4, ink: 0.26 },
  planks: { w: 2.6, h: 14, d: 'M.2 0v14M1.5 2v3M1.3 9v2.5', width: 0.4, ink: 0.36 },
  boards: { w: 14, h: 2.4, d: 'M0 .2h14M3 1.4h3M9 1.3h2', width: 0.4, ink: 0.36 },
  // Water, fur and fish.
  ripple: { w: 9, h: 5, d: 'M.5 1.2q1.2-1 2.4 0t2.4 0M4.5 3.7q1.2-1 2.4 0t2.4 0', width: 0.5, ink: 0.6, color: '#fffaf0' },
  scales: { w: 3, h: 3, d: 'M0 0a1.5 1.5 0 0 0 3 0M-1.5 1.5a1.5 1.5 0 0 0 3 0 1.5 1.5 0 0 0 3 0', width: 0.4, ink: 0.35 },
  fur: { w: 5, h: 5, d: 'M.6.4q.6 1 .3 2M3.2.9q.6 1 .3 2M1.9 2.9q.6 1 .3 2M4.4 3q.5.9.3 1.8', width: 0.5, ink: 0.4 },
  // Cloth and armour.
  mail: { w: 2.2, h: 2, d: 'M0 0a.55.8 0 0 0 1.1 0 .55.8 0 0 0 1.1 0M-.55 1a.55.8 0 0 0 1.1 0 .55.8 0 0 0 1.1 0 .55.8 0 0 0 1.1 0', width: 0.36, ink: 0.55 },
  check: { w: 3.2, h: 3.2, d: 'M.8 0v3.2M0 .8h3.2', width: 0.5, ink: 0.3, turn: 45 },
} satisfies Record<string, Weave>;

export type WeaveName = keyof typeof WEAVES;
