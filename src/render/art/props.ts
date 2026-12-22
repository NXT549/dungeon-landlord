/** Things in hands. Each is drawn with the grip at 0,0, and the hand goes over it afterwards. */
import { INK, at, box, cel, dot, etch, fill, ink, oval, shade, stitch, type Ctx } from './draw';

export type Prop =
  | 'sword' | 'dagger' | 'axe' | 'staff' | 'mace' | 'hammer' | 'lute' | 'spoon' | 'clipboard' | 'mug' | 'potion' | 'basket' | 'book' | 'lantern' | 'cane';

const METAL = '#cbd5de';
const WOOD = '#8a6238';
const GOLD = '#f2c14e';
const WHITE = '#ffffff';
const CREAM = '#fff6e3';
const RED = '#d9483b';
const LEATHER = '#6b4a33';

/** How far each tall thing leans away from its owner, so that it never crosses the face. */
const LEAN: Partial<Record<Prop, number>> = {
  sword: 0.2, dagger: 0.2, axe: 0.1, staff: 0.2, mace: 0.42, hammer: 0.3, spoon: 0.36, cane: 0.12,
};
/** Flat things sit a little lower and further out instead. */
const NUDGE: Partial<Record<Prop, [number, number]>> = {
  clipboard: [2.5, 4], mug: [2.5, 0], book: [1, 3], basket: [0, 5], lantern: [1, 1],
};

const shaft = (g: Ctx, from: number, to: number, color = WOOD, width = 3): void => {
  ink(g, `M0 ${from}V${to}`, shade(color, -0.25), width);
  ink(g, `M${-width * 0.18} ${from}V${to}`, color, width * 0.64);
};

/** Leather wound round a grip. */
const wound = (g: Ctx, from: number, to: number): void => {
  let d = '';
  for (let y = from; y < to; y += 1.5) d += `M-1.3 ${y + 0.6}l2.6-.8`;
  ink(g, d, '#c99a63', 0.6);
};

const PROPS: Record<Prop, (g: Ctx) => void> = {
  sword(g) {
    cel(g, 'M-2.9-3L-2.7-19.5 0-24.5 2.7-19.5 2.9-3z', METAL, 1.4);
    ink(g, 'M0-5V-19.5', shade(METAL, -0.35), 0.8);
    ink(g, 'M-1.7-6V-18', WHITE, 0.7);
    shaft(g, 0, 4.5, LEATHER, 2.6);
    wound(g, 0, 4);
    cel(g, 'M-7.5-5.3Q0-2 7.5-5.3L7-1.7Q0 .5-7-1.7z', GOLD, 1);
    dot(g, 0, -2.5, 1.1, RED);
    cel(g, oval(0, 6.2, 2.4), GOLD, 0.9);
  },
  dagger(g) {
    cel(g, 'M-2.4-2V-9Q-2.6-13.5 1.5-16.5 2.8-10.5 2.4-2z', METAL, 1.2);
    ink(g, 'M-.8-4.5V-10M1-14V-4', shade(METAL, -0.35), 0.6);
    shaft(g, 0, 4.5, LEATHER, 2.4);
    wound(g, 0, 4);
    cel(g, 'M-5-3.5Q0-1.5 5-3.5V-.9Q0 1-5-.9z', '#7a6a58', 0.8);
    dot(g, 0, 5.8, 1.5, '#7a6a58');
  },
  axe(g) {
    shaft(g, 7, -20);
    ink(g, 'M-.3 4.5V-7', shade(WOOD, -0.4), 0.5);
    cel(g, 'M-1-20.5L-5.5-18.5V-13L-1-11.5z', METAL, 1);
    cel(g, 'M1-20.5Q9.5-25 13-17 15-9.5 8.5-4 8-10.5 1-11z', METAL, 2);
    ink(g, 'M10-20.5Q14.5-13 8.7-6.5', WHITE, 0.8);
    ink(g, 'M3.5-18.5q3-1 4.5 1.5M3.5-13.5q2.5-.3 4 1.5M4-16h3', shade(METAL, -0.4), 0.7);
    cel(g, box(-2, -21, 4, 11, 0.8), '#7b828c', 0.7);
    for (const y of [-19, -12.3]) dot(g, 0, y, 0.7, CREAM);
  },
  staff(g) {
    shaft(g, 12, -19);
    ink(g, 'M-.7 8q1.5-2 .3-4M-.8-2q1.6-2 .3-4.5M-.6-11q1.5-1.5.3-3.5', shade(WOOD, -0.42), 0.6);
    ink(g, 'M-1.5 2.7L1.5 1.9M-1.5 1L1.5.2', GOLD, 0.8);
    ink(g, 'M0-17Q-6-19-4.7-25.5M0-17Q6-19 4.7-25.5', shade(WOOD, -0.2), 1.9);
    g.shadowColor = '#9fd8ff';
    g.shadowBlur = 14;
    dot(g, 0, -23.5, 4.5, '#bfe8ff');
    g.shadowBlur = 0;
    cel(g, oval(0, -23.5, 4.5), '#8fd0f8', 1.8);
    ink(g, 'M-1.5-21q2.5 1 3.7-1.5', '#3b6fa8', 0.7);
    dot(g, -1.5, -25.2, 1.3, WHITE);
    ink(g, 'M6-30l1.5-1.5M8.5-25.5h2.3M-7-29.5l-1.5-1.3', '#8fd0f8', 0.9);
  },
  mace(g) {
    shaft(g, 6, -12);
    wound(g, 1, 5);
    let spikes = '';
    for (const a of [-2.7, -2.15, -1.57, -1, -0.45, 0.1, 3.04]) {
      const [x, y] = [Math.cos(a), Math.sin(a)];
      spikes += `M${x * 5 - y * 1.5} ${-15 + y * 5 + x * 1.5}L${x * 9.3} ${-15 + y * 9.3}L${x * 5 + y * 1.5} ${-15 + y * 5 - x * 1.5}z`;
    }
    fill(g, spikes, INK);
    cel(g, oval(0, -15, 5.6), METAL, 2);
    ink(g, 'M-4.5-16.5Q0-14 4.7-16.5M-4.7-13.7Q0-11.2 4.7-13.7', shade(METAL, -0.4), 0.7);
    dot(g, -1.8, -17.7, 1, WHITE);
    cel(g, box(-2.3, -11, 4.6, 2.6, 0.8), GOLD, 0.7);
  },
  hammer(g) {
    shaft(g, 7, -14);
    ink(g, 'M-.4 5V-6', shade(WOOD, -0.4), 0.5);
    cel(g, 'M-9-22.5H7.5L10-20.5V-14.5L7.5-12.5H-9z', '#8d9aa8', 2.2);
    fill(g, 'M-9-22.5h3v10h-3z', '#5c6875');
    ink(g, 'M-4-20.5H6', WHITE, 0.8);
    ink(g, 'M-3.5-15.5l2-1.5M1-14.5l1.5-2M5-16l1-1.5', '#4a5563', 0.7);
    cel(g, box(-2.3, -23.3, 4.6, 11.6, 0.8), '#5c6875', 0.7);
    ink(g, 'M12.5-22l3-2.5M13.5-17.5h4M12.5-13l2.7 2', '#f2b632', 1.3);
  },
  lute(g) {
    // Neck up and away from the singer, so the face stays on show.
    ink(g, 'M3-6L10-17', shade(WOOD, -0.2), 3);
    ink(g, 'M4.5-7.5l1.9 1.2M6-10l1.9 1.2M7.5-12.4l1.9 1.2', GOLD, 0.6);
    cel(g, 'M7.5-16.5L10.5-23 15-20.5 12-15z', '#5a3f2a', 0.9);
    for (const [x, y] of [[8, -20], [14.5, -16.5], [9.5, -23], [15.8, -19]] as const) dot(g, x, y, 1, CREAM);
    cel(g, 'M6.5-6.5Q9.5 1 5 7-1 12.5-6 7.5-9.5 1.5-4.5-3.5 .5-8 6.5-6.5z', '#d79a46', 2.6);
    ink(g, 'M4.5-5.5Q-5-3-6 6M6.5-3Q3 5-3 9', shade('#d79a46', -0.35), 0.6);
    cel(g, oval(0.5, 0.7, 2.7), '#3a2410', 0.6);
    ink(g, oval(0.5, 0.7, 3.3), CREAM, 0.6);
    ink(g, 'M-4.5 4.5l3.5 3', '#3a2410', 1.3);
    ink(g, 'M9.5-16.5L-3.5 5.5M10.7-16L-2.2 6.3', '#fff4de', 0.5);
  },
  spoon(g) {
    shaft(g, 6, -13, '#aab4bd', 2.7);
    ink(g, 'M0 6.5q0 2.5 2 2', '#aab4bd', 1.3);
    cel(g, 'M-6.5-19.5Q-6-26.5 0-26.5 6-26.5 6.5-19.5 5.5-12.5 0-12.5-5.5-12.5-6.5-19.5z', '#dfe5ea', 2.2);
    cel(g, 'M-5-20.5Q0-23.5 5-20.5 5-15.5 0-14.5-5-15.5-5-20.5z', '#c0651f', 1.2);
    dot(g, -1.7, -19, 1.2, '#f2b632');
    dot(g, 1.9, -17.5, 1, '#5c8f3a');
    ink(g, 'M-4.3-24q1.5-1.5 3.5-1.5', WHITE, 0.9);
    fill(g, 'M3.5-13q1.8 2.5 0 3.5-1.7-1 0-3.5z', '#c0651f');
  },
  clipboard(g) {
    cel(g, box(-6.8, -14, 13.6, 17, 1.6), '#c99a63', 1.5);
    ink(g, 'M-6 1.5h12', shade('#c99a63', -0.35), 0.5);
    cel(g, 'M-5-11.5H5V-1L2.5 1.5H-5z', WHITE, 0.9);
    fill(g, 'M5-1L2.5 1.5V-1z', '#c9c3b6');
    ink(g, 'M-1-8.5h4.5M-1-6h4.5M-1-3.5h3M-3.5-.9h4', '#8a8a8a', 0.7);
    ink(g, 'M-4-8.7l.8.9 1.2-1.7M-4-6.2l.8.9 1.2-1.7', '#2f7d5b', 0.8);
    ink(g, 'M-3.8-4.2l1.5 1.5M-2.3-4.2l-1.5 1.5', RED, 0.8);
    cel(g, 'M-3.2-15.5H-1.5Q0-18 1.5-15.5H3.2V-12.3H-3.2z', METAL, 0.8);
    dot(g, 0, -15.3, 0.6, INK);
  },
  mug(g) {
    ink(g, 'M4.5-7.5h2.5q2.5 0 2.5 3t-2.5 3h-2.5', shade(WOOD, -0.25), 1.9);
    cel(g, 'M-5.5-10H5L4.5 2.5H-5z', '#cf9a63', 1.7);
    ink(g, 'M-3-9V2M-.3-9V2M2.4-9V2', shade('#cf9a63', -0.4), 0.5);
    ink(g, 'M-5.4-7.2H5M-5.1-.3H4.6', '#5c6875', 1.2);
    cel(g, 'M-6.3-9Q-8-12.5-4.5-13.5-3-16.5 0-14.8 3.5-16.5 5-13.5 7.5-12 5.7-9q-.5 2.5-2 .3-1.7 1-3 .2-2 2.7-3-.2-2.5.9-4-.3z', '#fffaf0', 1.2);
    dot(g, -2.5, -12, 0.6, '#dfcaa8');
    dot(g, 1.5, -12.8, 0.8, '#dfcaa8');
  },
  potion(g) {
    cel(g, 'M-2.3-15.5H2.3V-9.5Q7.5-7 7.5-2T0 5-7.5-2 -2.3-9.5z', '#dfeef0', 1.8);
    cel(g, 'M-6.9-4Q-3.5-6 0-4T6.9-4Q8.5 4.3 0 4.3T-6.9-4z', '#6cb24a', 1.8);
    for (const [x, y, r] of [[-3, -0.5, 1.2], [1.5, 1.5, 0.9], [2.5, -2, 0.7], [-0.5, -7, 0.8], [0.7, -10.5, 0.6]] as const) ink(g, oval(x, y, r), '#d8f0b0', 0.6);
    ink(g, 'M-5.5-5.5q.5-1.7 2-2.7', WHITE, 1);
    cel(g, box(-2.9, -18.5, 5.8, 4, 0.8), '#a5673c', 0.9);
    ink(g, 'M-2.5-13.8h5', '#f2b632', 1.2);
    cel(g, 'M2.5-13l5 2-1.5 4-5-2z', CREAM, 0.5);
    ink(g, 'M3.5-10.7l2.5 1', RED, 0.8);
  },
  basket(g) {
    ink(g, 'M-8-3Q-7-15 0-15T8-3', shade(WOOD, -0.1), 1.7);
    // Today's prices.
    for (const [x, turn] of [[-4.5, -0.3], [-1.5, 0.05], [1.7, 0.3]] as const) {
      at(g, x, -4, 1, () => {
        ink(g, 'M0-4l-1.5-3.5M0-4v-4M0-4l1.5-3.5', '#3f9b46', 1);
        cel(g, 'M-1.7-4.5H1.7L.5 4H-.5z', '#ee8d3f', 0.7);
      }, turn);
    }
    cel(g, oval(5, -5, 2.7), RED, 0.9);
    ink(g, 'M5-7.3l.7-1.5', '#4d2e22', 0.7);
    cel(g, 'M-9.5-4H9.5L7.5 6H-7.5z', '#cf9a63', 2.2);
    etch(g, 'M-9.5-4H9.5L7.5 6H-7.5z', 'check', 1.6);
    cel(g, box(-10.2, -5.3, 20.4, 2.8, 1.2), '#a5673c', 1);
  },
  book(g) {
    cel(g, 'M-8-9.5L4-12 8.5-9.5V4.5L-3.5 7-8 4.5z', '#a5301d', 1.5);
    cel(g, 'M-3.5-7L8.5-9.5V4.5L-3.5 7z', '#c23b3b', 1.5);
    fill(g, 'M-8-9.5L4-12 8.5-9.5-3.5-7z', CREAM);
    ink(g, 'M-6-9.3l12-2.4M-4.7-8.4l12-2.4', '#c2a47c', 0.5);
    ink(g, 'M-1.5-5.5L6.7-7.2V3.2L-1.5 4.9z', GOLD, 0.7);
    ink(g, 'M2.6-4.3v6M.8-2.2l3.6-.8', GOLD, 1.2);
    fill(g, 'M4.5 5.3l2.2-.5V9.5L5.6 8.3 4.5 10z', '#2f7d5b');
  },
  lantern(g) {
    ink(g, 'M0 0V3M-4.5 6Q0-1 4.5 6', '#5c6875', 1.1);
    g.shadowColor = '#7fe0b0';
    g.shadowBlur = 26;
    cel(g, 'M-4.7 7H4.7L5.7 16.5H-5.7z', '#d8f5c8', 1.2);
    g.shadowBlur = 0;
    fill(g, 'M0 15.5q-3-1-1.5-4 .5 1 1 1 0-2.5 1.5-3.5 0 2 1.3 3.3.8 2.5-2.3 3.2z', '#3fb39d');
    ink(g, 'M-4.7 7L-5.7 16.5M4.7 7L5.7 16.5M-1.9 7L-2.3 16.5M1.9 7L2.3 16.5', '#4a5563', 0.8);
    cel(g, 'M-6 7.5L-3 4H3L6 7.5z', '#4a5563', 1);
    cel(g, box(-6.7, 16, 13.4, 2.3, 0.8), '#4a5563', 1);
  },
  cane(g) {
    shaft(g, 15, -8, '#3a3442', 2.2);
    ink(g, 'M0 15v1.5', GOLD, 2);
    cel(g, oval(0, -9, 3), GOLD, 1.1);
    dot(g, -0.9, -10, 0.8, WHITE);
    ink(g, 'M-1.3-5.5h2.6', GOLD, 1.2);
    stitch(g, 'M0 4V12', '#7c7388', 0.4, 1.5);
  },
};

/** Something in the front hand. `x, y` is the hand. */
export function hold(g: Ctx, what: Prop, x: number, y: number): void {
  const [dx, dy] = NUDGE[what] ?? [0, 0];
  at(g, x + dx, y + dy, 1.1, () => PROPS[what](g), LEAN[what] ?? 0);
}
