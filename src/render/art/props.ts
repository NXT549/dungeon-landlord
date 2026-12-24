/** Things in hands. Each is drawn with the grip at 0,0, and the hand goes over it afterwards. */
import { INK, at, box, cel, dot, etch, fill, ink, oval, shade, stitch, type Ctx } from './draw';

export type Prop =
  | 'sword' | 'axe' | 'crook' | 'fork' | 'hammer' | 'lute' | 'spoon' | 'clipboard' | 'mug' | 'purse' | 'basket' | 'book' | 'lantern' | 'cane'
  | 'flask' | 'scroll' | 'quill' | 'bow' | 'shears' | 'window' | 'hive' | 'sack' | 'trumpet';

const METAL = '#cbd5de';
const WOOD = '#8a6238';
const GOLD = '#f2c14e';
const WHITE = '#ffffff';
const CREAM = '#fff6e3';
const RED = '#d9483b';
const LEATHER = '#6b4a33';

/** How far each tall thing leans away from its owner, so that it never crosses the face. */
const LEAN: Partial<Record<Prop, number>> = {
  sword: 0.2, axe: 0.1, crook: 0.14, fork: 0.18, hammer: 0.3, spoon: 0.36, cane: 0.12, flask: 0.14, quill: 0.24, bow: 0.1, shears: 0.22, trumpet: 0.5,
};
/** Flat things sit a little lower and further out instead. */
const NUDGE: Partial<Record<Prop, [number, number]>> = {
  clipboard: [2.5, 4], mug: [2.5, 0], book: [1, 3], basket: [0, 5], lantern: [1, 1], purse: [2, 6], scroll: [4, 7], window: [4, 7], hive: [1, 5], sack: [1, 7],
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
  crook(g) {
    shaft(g, 13, -15);
    ink(g, 'M0-14Q-1-26 6-26.5 12-25.5 10.5-20 8.5-17 6-19.5', shade(WOOD, -0.25), 3);
    ink(g, 'M-.5-14Q-1.5-26 5.5-26.7 11-25.8 10-20.5 8.5-18 6-19.8', WOOD, 1.9);
    ink(g, 'M-.7 9q1.5-2 .3-4M-.8-2q1.6-2 .3-4.5M-.6-10q1.5-1.5.3-3.5', shade(WOOD, -0.42), 0.6);
    ink(g, 'M-1.5 2.7 1.5 1.9M-1.5 1 1.5.2', RED, 0.9);
  },
  fork(g) {
    shaft(g, 13, -13);
    ink(g, 'M0-12.5V-24M0-14.5Q-5-15-5-24M0-14.5Q5-15 5-24', '#5c6875', 2);
    ink(g, 'M-.4-13V-23.5M-.4-14.9Q-5.2-15.5-5.3-23.5M.4-14.9Q4.7-15.5 4.7-23.5', METAL, 0.8);
    cel(g, box(-2, -14.5, 4, 3.5, 0.8), '#5c6875', 0.7);
    ink(g, 'M-5.5-19.5l-3-2.5M5-19l3.5-1.5M.5-20l2.5-4', GOLD, 0.9);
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
  purse(g) {
    cel(g, 'M-7.5-2.5Q-7.5-9-2.7-11.5L-4.7-15.5Q0-17.3 4.7-15.5L2.7-11.5Q7.5-9 7.5-2.5 6.5 4.3 0 4.3T-7.5-2.5z', '#c99a63', 2);
    ink(g, 'M-3.5-9.5Q-5.2-6-4.8-1.5M0-10V-6.5M3.3-9.5Q4.5-7.5 4.7-5', shade('#c99a63', -0.35), 0.6);
    ink(g, 'M-3.3-11.7Q0-10.2 3.3-11.7', RED, 1.7);
    ink(g, 'M2.7-11.3l2.5 3M2.9-11.5l3.8 1', RED, 0.9);
    cel(g, oval(0, -1.5, 3.5), GOLD, 1.1);
    ink(g, 'M0-3.3v3.6', '#8a5f10', 1.2);
    for (const [x, y] of [[-7, 5], [6.5, 5.5], [9.5, 3.5]] as const) cel(g, oval(x, y, 2.3, 1.7), GOLD, 0.7);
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
    g.shadowColor = '#f2b632';
    g.shadowBlur = 26;
    cel(g, 'M-4.7 7H4.7L5.7 16.5H-5.7z', '#fdeab9', 1.2);
    g.shadowBlur = 0;
    fill(g, 'M0 15.5q-3-1-1.5-4 .5 1 1 1 0-2.5 1.5-3.5 0 2 1.3 3.3.8 2.5-2.3 3.2z', '#ee8d3f');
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
  flask(g) {
    // Whatever it is, it's nearly gold.
    cel(g, 'M-2-13H2V-7.5Q7.5-5 7.5 0 7 5.6 0 5.6T-7.5 0Q-7.5-5-2-7.5z', '#d5ecee', 1.8);
    fill(g, 'M-6.6-1.6Q-3-3 0-1.6T6.6-1.8Q7 4.6 0 4.6T-6.6-1.6z', GOLD);
    fill(g, 'M1.6-1.2Q4-2.4 6.6-1.8 7 4.6 1.4 4.6 4 2 1.6-1.2z', '#c98d1b');
    for (const [x, y, r] of [[-3, 1.6, 0.9], [0.6, 2.6, 0.6], [-0.6, 0.2, 0.7], [3.4, 0.6, 0.8]] as const) dot(g, x, y, r, '#fff6c9');
    ink(g, 'M-5.4-2.6Q-4.6-5-2.4-6', WHITE, 1);
    cel(g, box(-2.7, -14.6, 5.4, 2.4, 0.8), '#a5673c', 0.7);
    ink(g, 'M-1-16.4q-2.4-2.4 0-4.4t-.4-4.6M2.2-16q2.2-2 .4-3.8t.6-3.8', '#8f79c9', 1.3);
    dot(g, -0.8, -26.6, 1, '#8f79c9');
  },
  scroll(g) {
    cel(g, 'M-7-15.5H6.6V5H-7z', '#fbeecb', 1.6);
    ink(g, 'M-5-12h8M-5-9.6h9.6M-5-7.2h7M-5-4.8h9M-5-2.4h5', '#8a7a5a', 0.7);
    cel(g, 'M-8.8-18H8.4q1.6 1.4 0 3.2H-8.8q-1.6-1.6 0-3.2z', '#efdcae', 1);
    cel(g, 'M-8.8 3.4H8.4q1.6 1.4 0 3.2H-8.8q-1.6-1.6 0-3.2z', '#efdcae', 1);
    for (const y of [-16.4, 5]) {
      dot(g, -9.6, y, 1.3, WOOD);
      dot(g, 9.4, y, 1.3, WOOD);
    }
    cel(g, oval(3.8, 0.4, 2.3), RED, 0.8);
    ink(g, 'M2.9.4h1.8M3.8-.5v1.8', '#7d2114', 0.5);
  },
  quill(g) {
    cel(g, 'M0 3Q-5.4-8-3-16-1.4-22.6 4.6-26.5 6.6-17 4.4-9.6 2.6-3 0 3z', '#eef3f7', 1.9);
    ink(g, 'M-.4 6.4Q0-10 4-25', '#8d9aa8', 0.9);
    ink(g, 'M1-6l-3.6-3.4M1.6-10l-4-4M2.4-14.6l-4-3.8M3.2-19l-2.6-2.8M1.4-6l2.8-2.6M2-10.6l3-2.4M2.8-15l2.6-2', '#aab4bd', 0.6);
    ink(g, 'M-.4 6.2l-.3 3', INK, 1.3);
    dot(g, -1, 10.6, 0.9, INK);
  },
  bow(g) {
    ink(g, 'M-1.4-22Q9.6-16 7.4 0 6 11 -1.4 14.6', shade(WOOD, -0.3), 3);
    ink(g, 'M-1.6-22Q9-16 6.8 0 5.4 11-1.6 14.6', '#a5673c', 1.8);
    ink(g, 'M-1.4-22 -1.4 14.6', CREAM, 0.7);
    ink(g, 'M5.6-3.6l2.6.4M5.5-1.8l2.4.4M5.4 0l2.2.4M5.3 1.8l2 .4', RED, 1);
    ink(g, 'M-8-3.6H11', '#c99a63', 1.1);
    cel(g, 'M10.6-5.8l5 2.2-5 2.2z', METAL, 0.6);
    ink(g, 'M-8-3.6l-2-1.8M-6.6-3.6l-2-1.8M-8-3.6l-2 1.8M-6.6-3.6l-2 1.8', RED, 0.9);
  },
  shears(g) {
    // Hair, teeth and blood. The same pair.
    cel(g, 'M-1.2-5L-5.4-22Q-1.6-19 .8-6z', METAL, 0.9);
    cel(g, 'M1.2-5L5.4-22Q5.8-16 3-5z', METAL, 0.9);
    ink(g, 'M-3.8-19l2.6 11M4.8-19l-2 11', WHITE, 0.6);
    dot(g, 0.6, -5.6, 1.5, '#5c6875');
    dot(g, 0.6, -5.6, 0.6, WHITE);
    ink(g, oval(-3.6, 1, 2.8, 3.8, 0.3), '#5c6875', 1.7);
    ink(g, oval(4.4, 1, 2.8, 3.8, -0.3), '#5c6875', 1.7);
    ink(g, 'M-1-4.6l-1.4 2.4M2-4.6l1.4 2.4', '#5c6875', 1.6);
  },
  window(g) {
    cel(g, box(-9, -21, 18, 23, 1), WOOD, 1.6);
    for (const [x, y] of [[-7.4, -19.4], [0.6, -19.4], [-7.4, -8.6], [0.6, -8.6]] as const) {
      fill(g, box(x, y, 6.8, 9.4), '#bfe4ec');
      fill(g, `M${x} ${y}h5L${x} ${y + 7.4}z`, 'rgba(255, 255, 255, 0.65)');
      ink(g, `M${x + 4.6} ${y + 8.4}l1.6-2.2`, WHITE, 0.7);
    }
    dot(g, 0, -9.4, 1, GOLD);
  },
  hive(g) {
    const straw = '#e2ab48';
    cel(g, 'M-9 6Q-10-9 0-14 10-9 9 6z', straw, 2.4);
    ink(g, 'M-9 2.4Q0 5.2 9 2.4M-8.9-1.6Q0 1.2 8.9-1.6M-8-5.6Q0-2.8 8-5.6M-5.8-9.4Q0-7.2 5.8-9.4', shade(straw, -0.35), 0.8);
    fill(g, 'M-2.4 6V2.6a2.4 2.4 0 0 1 4.8 0V6z', '#3a2410');
    cel(g, box(-10.4, 5.4, 20.8, 2.6, 0.8), WOOD, 0.9);
    ink(g, 'M0-14v-3', shade(straw, -0.2), 1.6);
    for (const [x, y] of [[-10, -11], [-4.4, -19], [6.6, -18.4], [11, -8]] as const) {
      fill(g, oval(x + 0.7, y - 1.4, 1.5, 0.9, -0.6), 'rgba(255, 255, 255, 0.85)');
      cel(g, oval(x, y, 1.9, 1.3), GOLD, 0.4);
      ink(g, `M${x - 0.2} ${y - 1.1}v2.2M${x + 0.9} ${y - 0.9}v1.8`, INK, 0.6);
    }
  },
  sack(g) {
    cel(g, 'M-9 5.6Q-11-7-5.4-11H5.4Q11-7 9 5.6 0 8-9 5.6z', '#c9a874', 2.8);
    etch(g, 'M-9 5.6Q-11-7-5.4-11H5.4Q11-7 9 5.6 0 8-9 5.6z', 'check', 1);
    cel(g, 'M-5.4-11Q-8.4-14.6-5.6-17-2.8-15 0-17 2.8-15 5.6-17 8.4-14.6 5.4-11z', '#d9ba88', 1.4);
    ink(g, 'M-5.6-11.2H5.6', RED, 1.6);
    // The price is on the front, so that nobody has to be told it.
    cel(g, box(-5, -6.6, 10, 7, 0.8), CREAM, 0.9);
    ink(g, 'M-3.2-4.4h6.4M-3.2-2.6h4.4', '#7d2114', 0.7);
    for (const [x, y] of [[-9.6, 7.4], [10.4, 6.6], [7.8, 8.2], [-6.4, 8.6]] as const) dot(g, x, y, 0.8, INK);
  },
  trumpet(g) {
    ink(g, 'M0 5V-17', shade(GOLD, -0.35), 2.8);
    ink(g, 'M-.4 5V-17', GOLD, 1.7);
    cel(g, 'M-1.6-15.5Q-2-20-6-24.4H6Q2-20 1.6-15.5z', GOLD, 1.4);
    cel(g, oval(0, -24.4, 6, 1.7), '#fbd97e', 0.8);
    fill(g, oval(0, -24.4, 4, 1), '#8a5f10');
    for (const y of [-3, -9]) cel(g, box(-1.9, y, 3.8, 1.8, 0.5), shade(GOLD, -0.15), 0.6);
    cel(g, 'M1.6-10.5H11.6L10 -6.4 11.6-2.4H1.6z', RED, 1.4);
    ink(g, 'M6-9v5.2M3.6-6.4h4.6', GOLD, 0.9);
    cel(g, oval(0, 6, 1.8, 1.2), shade(GOLD, -0.2), 0.6);
  },
};

/** Something in the front hand. `x, y` is the hand. */
export function hold(g: Ctx, what: Prop, x: number, y: number): void {
  const [dx, dy] = NUDGE[what] ?? [0, 0];
  at(g, x + dx, y + dy, 1.1, () => PROPS[what](g), LEAN[what] ?? 0);
}
