/** Callers who aren't, strictly speaking, people. They sit for the same canvas, with their faces in the same place, so a frame fits anybody. */
import { INK, at, box, cel, dot, etch, fill, ink, inside, oval, shade, stitch, type Ctx } from './draw';

export type Beast = 'bear' | 'ram' | 'goose' | 'baby';

const WHITE = '#ffffff';
const CREAM = '#fff6e3';
const GOLD = '#f2c14e';
const RED = '#d9483b';

const ground = (g: Ctx, w: number, y = 66): void => {
  fill(g, oval(33, y, w, 2.8), 'rgba(34, 32, 43, 0.16)');
  etch(g, oval(33, y, w, 2.8), 'hatch');
};

/** A bumpy outline, for anything with a fleece. */
function woolly(cx: number, cy: number, rx: number, ry: number, bumps: number, turn = 0): string {
  let d = '';
  let from: [number, number] | null = null;
  for (let i = 0; i <= bumps; i++) {
    const a = ((i + turn) / bumps) * Math.PI * 2;
    const p: [number, number] = [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
    if (!from) d = `M${p[0]} ${p[1]}`;
    else {
      const r = Math.hypot(p[0] - from[0], p[1] - from[1]) * 0.56;
      d += `A${r} ${r} 0 0 1 ${p[0]} ${p[1]}`;
    }
    from = p;
  }
  return `${d}z`;
}

/** Curls, or tufts, laid evenly over something round. */
function curls(g: Ctx, cx: number, cy: number, rx: number, ry: number, n: number, mark: string, color: string, width: number): void {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = i * 2.399963;
    const r = Math.sqrt((i + 0.5) / n);
    d += `M${cx + Math.cos(a) * r * rx} ${cy + Math.sin(a) * r * ry}${mark}`;
  }
  ink(g, d, color, width);
}

const ribbon = (g: Ctx, x: number, y: number, color: string, turn: number): void =>
  at(g, x, y, 1, () => {
    cel(g, 'M-2.2 2l-1.6 8 2.6-1.5 1.5 2.4 1-8.2z', shade(color, -0.12), 0.9);
    cel(g, 'M.4 2.4l.6 8.2 1.8-2.2 2.4 1.4-2.2-8z', color, 0.9);
    cel(g, woolly(0, 0, 4, 4, 9), color, 1);
    cel(g, oval(0, 0, 2.3), CREAM, 0.8);
    ink(g, 'M0-1.2v2.4M-.7-.7l.7-.5', '#a5301d', 0.6);
  }, turn);

const BEASTS: Record<Beast, (g: Ctx) => void> = {
  /** Full of pie. */
  bear(g) {
    const fur = '#82552f';
    const dark = shade(fur, -0.38);
    ground(g, 27);
    cel(g, 'M8 66Q3 47 16 38 24 32 40 34 57 38 59 53 60 62 57 66z', fur, 5);
    curls(g, 32, 53, 22, 11, 46, 'q1 2.2 2.4 2.4', dark, 0.6);
    // Paws, crossed, on the last of the crust.
    cel(g, 'M10 66q-3-8 4-10.5 9-2.5 13 3.5 1.5 4.5-1 7z', shade(fur, 0.07), 2.4);
    cel(g, 'M36 66q-3-7 3-10 9-3.5 14 2 2.5 4.5 0 8z', shade(fur, 0.07), 2.4);
    ink(g, 'M13 65.5v-3.4M17 65.8v-3.6M21 65.8v-3.4M41 65.8v-3.4M45 65.8v-3.6M49 65.5v-3.2', CREAM, 1.5);
    // Ears.
    for (const [x, turn] of [[18.6, -0.3], [45.6, 0.3]] as const) {
      cel(g, oval(x, 15.4, 5.6, 5.6, turn), fur, 1.8);
      fill(g, oval(x, 16.2, 3, 3), '#c98d6b');
    }
    const head = 'M32 11Q46.5 11 48.5 24.5 50 38 41 43.5 32 47.5 23 43.5 14 38 15.5 24.5 17.5 11 32 11z';
    cel(g, head, fur, 3.6);
    inside(g, head, () => {
      curls(g, 32, 19, 15, 8, 30, 'q.6 1.8 2 2', dark, 0.55);
      ink(g, 'M16 30l3 1.4M15.6 34l3.4.8M17 38l3.4 0M48 30l-3 1.4M48.4 34l-3.4.8M47 38l-3.4 0', dark, 0.7);
    });
    cel(g, 'M32 26.6Q40.8 26.6 41.6 34 41.6 41.6 32 42.6 22.4 41.6 22.4 34 23.2 26.6 32 26.6z', '#d9b283', 2.4);
    // Asleep, and pleased about something.
    ink(g, 'M20.6 25.2q2.8 2.4 5.6 0M37.8 25.2q2.8 2.4 5.6 0', INK, 1.7);
    ink(g, 'M20.4 20.8q2.6-1.6 5-.6M38.6 20.2q2.4-1 5 .6', dark, 1.3);
    cel(g, 'M27.4 29.4q4.6-2.4 9.2 0 .8 3.4-4.6 5-5.4-1.6-4.6-5z', INK, 0.8);
    fill(g, oval(30.2, 29.9, 1.3, 0.7), 'rgba(255, 255, 255, 0.55)');
    ink(g, 'M32 34.2v3M32 37.2q-3.6 2.6-6.4-.4M32 37.2q3.6 2.6 6.4-.4', INK, 1.1);
    for (const [x, y, r] of [[25, 39.8, 1.1], [28.4, 41, 0.8], [38.6, 40, 1.2], [35.4, 41.2, 0.7], [40.4, 36.6, 0.8]] as const) dot(g, x, y, r, '#e9b04a');
    // A pie dish, worn as evidence.
    cel(g, 'M23 12.6 20.8 6.4Q32 2.6 43.2 6.4L41 12.6Q32 9.6 23 12.6z', '#aab4bd', 2);
    ink(g, 'M20.8 6.6Q32 2.8 43.2 6.6', shade('#aab4bd', 0.5), 1);
    ink(g, 'M24 5.4l1.4 2.4 1.8-3M35 4.2l1.6 2.6 1.9-2.2', '#d79a46', 1.4);
  },

  /** Magnificence. Three ribbons, and he can count them. */
  ram(g) {
    const horn = '#d9b26f';
    ground(g, 24);
    ink(g, 'M22 66V56M28 66v-9M40 66v-9M46 66V56', '#4a3428', 4);
    ink(g, 'M22 66v-1.6M28 66v-1.6M40 66v-1.6M46 66v-1.6', INK, 4.4);
    cel(g, woolly(33, 50, 20, 12, 15, 0.3), CREAM, 4);
    curls(g, 32, 50, 17, 9.5, 40, 'q1.6-1.8 2.6 0t-1.6 1.6', '#cbb594', 0.7);
    cel(g, woolly(32, 37, 12.6, 9.4, 11), CREAM, 3);
    curls(g, 32, 38, 10, 7, 18, 'q1.4-1.6 2.3 0t-1.4 1.4', '#cbb594', 0.65);
    ribbon(g, 24, 46, RED, 0.16);
    ribbon(g, 33, 48.4, '#5b9bd8', 0);
    ribbon(g, 42, 46, GOLD, -0.16);
    // Horns first, so that the ears come out of them.
    for (const s of [-1, 1]) {
      at(g, 32, 0, 1, () => {
        g.scale(s, 1);
        const curl = 'M4 12Q15 4.5 20.5 14 24 25 15 30 8 32.5 8 26 8.6 21.6 12.6 22.4 15.4 23.6 14 26 17.8 24 15.6 17.6 11.6 12 5 17.4z';
        cel(g, curl, horn, s > 0 ? 2.6 : 1.2);
        inside(g, curl, () => ink(g, 'M8 9.6l1.6 5.4M12.4 8l.6 6M17 9.6l-1.6 5.4M20.4 13.6l-4.6 3M22 19l-6 .8M20.8 24.6l-5-2M16.6 29l-2.2-4.4M11 31.4l.6-5M7.4 28l3-2.6', shade(horn, -0.38), 0.8));
      });
      cel(g, s < 0 ? 'M22 23q-6 .4-8 4.6 5 2 9.4-1.4z' : 'M42 23q6 .4 8 4.6-5 2-9.4-1.4z', '#4a3f3a', 0.9);
    }
    // The face, which he considers his best side.
    const face = 'M32 11.6Q39.6 12.4 40.4 21 40.6 27 38.2 32.6 36 38.4 32 38.4 28 38.4 25.8 32.6 23.4 27 23.6 21 24.4 12.4 32 11.6z';
    cel(g, face, '#54463f', 2.8);
    cel(g, woolly(32, 11.6, 6.4, 4.4, 9, 0.2), CREAM, 1.4);
    curls(g, 31.4, 11.6, 4.6, 2.6, 7, 'q1.2-1.4 2 0t-1.2 1.2', '#cbb594', 0.6);
    for (const x of [27.8, 36.2]) {
      const white = oval(x, 21.4, 2.8, 2.5);
      fill(g, white, GOLD);
      inside(g, white, () => {
        fill(g, box(x - 1.8, 21.4, 3.6, 1.1, 0.4), INK);
        fill(g, box(x - 4, 17, 8, 4.1), shade('#54463f', -0.12));
      });
      ink(g, `M${x - 2.9} 21.1h5.8`, INK, 1.1);
    }
    ink(g, 'M25.4 17.6l4.6 1M38.6 17.6l-4.6 1', shade('#54463f', 0.3), 0.9);
    fill(g, 'M29.6 32.6q2.4-1.4 4.8 0-.4 2-2.4 2.4-2-.4-2.4-2.4z', INK);
    ink(g, 'M32 35v1.2M29.4 36.6q2.6 1.2 5.2-.6', INK, 0.8);
    ink(g, 'M31 25.4l-.8 5M33.4 25.4l.6 5', shade('#54463f', -0.35), 0.6);
  },

  /** Isn't for supper. */
  goose(g) {
    ground(g, 20);
    ink(g, 'M27 66v-8M36 66v-8', '#c0651f', 2.4);
    ink(g, 'M23 66.2h7M32 66.2h7', '#ee8d3f', 2);
    // The other people's luggage.
    cel(g, box(42, 50, 15, 13, 2.4), '#a8804e', 2.2);
    ink(g, 'M42 55h15M46 50v13M53 50v13', '#6b4a33', 0.9);
    const body = 'M11 44Q8.6 38 14 40.6 22 41 30 41.4 45 41.6 46 51 45 60.6 30 60.6 13.6 60 11 44z';
    cel(g, body, WHITE, 3.6);
    cel(g, 'M16 46.4Q28 43.6 37 48.6 36 56 25 56 17.6 54.4 16 46.4z', '#e6eaee', 2);
    ink(g, 'M20 49.6q3 3.4 7 3.6M25 48.6q2.6 3 6.4 3.2M30 48.4q1.8 2 4.6 2.2', '#aab4bd', 0.9);
    ink(g, 'M12.6 43.8l4 1M12.8 46.8l3.8.2', '#aab4bd', 0.8);
    // All neck, and most of it held against you.
    cel(g, 'M31 46Q26.6 36 27.6 24 28.6 12 36.4 11.4 43.6 11.4 43.8 18 43.4 22.4 39 22.8 36.8 24 37.6 31 38.6 40 43 46 37 50.6 31 46z', WHITE, 2.6);
    ink(g, 'M30.6 30q1.4 1 3.4.8M31 34q1.6 1 3.8.6', '#cbd5de', 0.7);
    // A scarf somebody knitted for it on the road.
    cel(g, 'M27.4 31.4Q33 35 38.4 31.8L39.4 37.4Q33 40.6 27.8 37.2z', RED, 1.6);
    ink(g, 'M28 33.4Q33 36.8 38.8 33.6', CREAM, 1);
    cel(g, 'M29.6 37l-4.4 10.6 4.4 1.4 4-10.6z', RED, 1.3);
    ink(g, 'M27.6 41.4l4.4 1.3M26.4 44.4l4.4 1.3', CREAM, 1);
    ink(g, 'M25.4 47.8l-.7 2.2M27 48.3l-.6 2.2M28.6 48.8l-.5 2.2', shade(RED, -0.2), 0.8);
    cel(g, 'M42.6 14.6Q50 14.8 53.4 18.6 52.4 21.4 47 21.6 43.4 21.6 41.8 20.6z', '#ee8d3f', 1.4);
    ink(g, 'M43 18.4q5 .8 9.8.4', shade('#ee8d3f', -0.45), 0.9);
    dot(g, 46, 16.6, 0.6, shade('#ee8d3f', -0.5));
    dot(g, 38.6, 16.4, 2.3, WHITE);
    ink(g, oval(38.6, 16.4, 2.3), '#5c6875', 0.6);
    dot(g, 39.2, 16.6, 1.5, INK);
    dot(g, 38.8, 16.1, 0.5, WHITE);
    ink(g, 'M35.6 12.6l5.6 1.8', INK, 1.4);
    // What it's walked through.
    cel(g, 'M31.6 13.4Q33 8.4 38.4 8.8 42.6 9.4 43 13q-2 1.6-3.4 0-1.6 1.6-3.4.2-2 1.8-4.6.2z', '#eef5f8', 1.1);
    for (const [x, y] of [[17, 14], [24, 6.6], [50, 8], [55, 28], [14, 30], [48, 36], [20, 22]] as const) dot(g, x, y, 1.1, WHITE);
  },

  /** Step, on the step. */
  baby(g) {
    const skin = '#f3c7a2';
    const wicker = '#cf9a63';
    ground(g, 25);
    ink(g, 'M13 44Q14 13 34 12.4 54 13 55 44', shade(wicker, -0.36), 4);
    ink(g, 'M13 44Q14 13 34 12.4 54 13 55 44', wicker, 2.2);
    stitch(g, 'M13 44Q14 13 34 12.4 54 13 55 44', shade(wicker, -0.4), 2.2, 1.4);
    // Whoever it was tied a good bow.
    cel(g, 'M34 13.4Q27 6.4 24.6 11 24.4 16 34 13.4zM34 13.4Q41 6.4 43.4 11 43.6 16 34 13.4z', '#8f79c9', 1);
    cel(g, oval(34, 13, 2, 1.8), shade('#8f79c9', -0.2), 0.6);
    cel(g, 'M14 46Q14 24 33 23.4 53 24 54 46z', CREAM, 3);
    ink(g, 'M18 40q1.4-9 7-12.6M50 40q-1.4-9-7-12.6', '#cbb594', 0.8);
    cel(g, oval(34, 34, 10.4, 10), skin, 2.6);
    ink(g, 'M31.6 24.4q2-3.4 4.2-1.2-1.4 0-1.6 2M35 24.4q2.6-1.4 3.4.8', '#a5522f', 1.2);
    for (const [x, look] of [[30, 0.4], [38, 0.4]] as const) {
      dot(g, x, 34, 2.2, WHITE);
      dot(g, x + look, 34.3, 1.6, '#4a7f8c');
      dot(g, x + look, 34.3, 1.1, INK);
      dot(g, x + look - 0.4, 33.8, 0.45, WHITE);
      ink(g, `M${x - 2.4} 33.4q2.4-2.6 4.8 0`, INK, 0.9);
    }
    for (const x of [26.6, 41.6]) fill(g, oval(x, 37.4, 2.2, 1.5), 'rgba(224, 96, 84, 0.45)');
    ink(g, 'M33.4 36.6q.8.7 1.6 0', shade(skin, -0.35), 0.8);
    // Whatever it's thinking, it's about you.
    cel(g, 'M31.8 39.4q2.4 3.6 4.8 0-2.4-1-4.8 0z', '#a5301d', 0.6);
    cel(g, 'M13.4 45Q22 38.4 34 43.6 46 38.4 55 45L53.6 52Q34 56.6 14.4 52z', '#5b9bd8', 2.6);
    ink(g, 'M17 46.4Q24 42.6 32.6 46.8M36 46.8Q45 42.6 51.6 46.4', CREAM, 1.1);
    stitch(g, 'M15 50Q34 54.6 53 50', CREAM, 1, 1.4);
    const basket = 'M10.6 47.6Q34 54.4 57.4 47.6L53.4 64.6Q34 68 14.6 64.6z';
    cel(g, basket, wicker, 4);
    etch(g, basket, 'check', 1.7);
    ink(g, 'M10.8 48.2Q34 55 57.2 48.2', shade(wicker, -0.3), 2.6);
    stitch(g, 'M10.8 48.2Q34 55 57.2 48.2', shade(wicker, 0.35), 1.4, 2);
    // The note.
    at(g, 43, 58, 1, () => {
      cel(g, box(-6.4, -4, 12.8, 8), WHITE, 1.2);
      ink(g, 'M-4.4-1q.8-1 1.4 0t-1.4 1.2M-2-.2a.8.8 0 1 0 .01 0M.2 1v-1.6q.6-.6 1.2-.2M2 1v-1.6q.6-.6 1.2-.2M3.8-.8l.8 1.6M5.4-.8 4 2.4', INK, 0.55);
      dot(g, 0, -3.4, 0.8, RED);
    }, 0.1);
  },
};

export const drawBeast = (g: Ctx, beast: Beast): void => BEASTS[beast](g);
