/**
 * Fixtures (traps, bait, lairs, counters, amenities) and shop item icons. Fixtures are drawn by id with
 * a fallback by kind, so a new fixture shows up as a generic one of its kind until it gets a drawing.
 */
import type { FixtureKind } from '../../data/types';
import { CUT_PAD, INK, PAPER, RES, canvas, cel, cutOut, dot, fill, limb, line, outline, pCircle, pEllipse, pPath, pPoly, pRect, shade, type Ctx } from './draw';

/** Everything is laid out on a 96×76 grid with the floor at BASE, and shown this much bigger. */
const SCALE = 1.2;
const BASE = 70;

/** Logical size of a fixture canvas. The floor is at FLOOR. */
export const FW = 96 * SCALE;
export const FH = 76 * SCALE;
export const FLOOR = BASE * SCALE;

const METAL = '#b8c2cc';
const WOOD = '#8a6238';
const GOLD = '#f2c14e';
const STONE = '#8d8494';
const PALE = '#a69eac';
const RED = '#d94a4a';
const CREAM = '#efe6d0';
/** Outline width: fixtures are shown bigger than creatures, so their ink is drawn a little finer. */
const W = 1.8;

/** A polyline as a path, for limbs and poles. */
const track = (pts: number[]): Path2D =>
  pPath((p) => {
    p.moveTo(pts[0]!, pts[1]!);
    for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i]!, pts[i + 1]!);
  });

function coin(g: Ctx, x: number, y: number, r: number): void {
  cel(g, pCircle(x, y, r), GOLD, 1.4, r * 0.4);
  line(g, [x, y - r * 0.45, x, y + r * 0.45], '#b8862a', Math.max(1, r * 0.28));
}

function starShape(x: number, y: number, r: number): Path2D {
  const pts: number[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    pts.push(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  return pPoly(pts);
}

/** A four-pointed glint. */
function sparkle(g: Ctx, x: number, y: number, r: number, color = '#fffdf2'): void {
  fill(g, pPoly([x, y - r, x + r * 0.25, y - r * 0.25, x + r, y, x + r * 0.25, y + r * 0.25, x, y + r, x - r * 0.25, y + r * 0.25, x - r, y, x - r * 0.25, y - r * 0.25]), color);
}

function wisp(g: Ctx, x: number, y: number, h: number): void {
  const p = pPath((q) => {
    q.moveTo(x, y);
    q.bezierCurveTo(x - 6, y - h * 0.3, x + 6, y - h * 0.6, x - 1, y - h);
  });
  outline(g, p, 'rgba(225,220,230,0.55)', 3);
}

// ---------------------------------------------------------------------------------------------
// Traps. `o` is a layer on top, without the paper border: glows, steam, water.
// ---------------------------------------------------------------------------------------------

function spikes(g: Ctx, spent: boolean): void {
  cel(g, pRect(11, 61, 74, 10, 3), '#5a4c55', W, 2);
  for (let i = 0; i < 6; i++) {
    const x = 18 + i * 12;
    if (spent) {
      // Drawn back into the floor: only the tips show.
      cel(g, pPoly([x - 4, 62, x + 4, 62, x, 57]), '#8a929c', 1.4, 1.4);
    } else {
      const h = i % 2 ? 22 : 28;
      cel(g, pPoly([x - 5.6, 62, x + 5.6, 62, x + 0.6, 62 - h]), METAL, W, 3.4);
      line(g, [x - 1.2, 57, x + 0.2, 62 - h + 6], '#eef4f8', 1.3);
    }
  }
  if (spent) {
    // One bent out of shape, and somebody's boot.
    limb(g, track([30, 60, 31, 50, 40, 47]), METAL, 3.6, 1.2);
    cel(g, pPath((p) => {
      p.moveTo(57, 61);
      p.lineTo(56, 46);
      p.lineTo(65, 46);
      p.lineTo(66, 53);
      p.quadraticCurveTo(76, 53, 75, 61);
      p.closePath();
    }), '#7a5232', W, 2.4);
    line(g, [56.6, 50, 65.4, 50], '#c9a06a', 2);
  }
  for (const x of [14.5, 81.5]) dot(g, x, 66, 1.6, '#c9b9c4');
}

function darts(g: Ctx, o: Ctx, spent: boolean): void {
  cel(g, pRect(5, 13, 23, 58, 4), '#7d7a84', W, 3);
  for (const y of [31, 52]) line(g, [6, y, 27, y], '#5c5964', 1.4);
  for (let i = 0; i < 4; i++) {
    cel(g, pCircle(18, 22 + i * 12.5, 4.4), '#a8a4b0', 1.4, 1.2);
    dot(g, 18.4, 22 + i * 12.5, 2.4, INK);
  }
  const dart = (x: number, y: number, angle: number): void => {
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    limb(g, track([0, 0, 15, 0]), '#c9a06a', 2.4, 1);
    cel(g, pPoly([14, -4.6, 23, 0, 14, 4.6]), METAL, 1.3, 1.4);
    cel(g, pPoly([-4, -5, 3, -5, 6, 0, 3, 5, -4, 5, -1, 0]), RED, 1.2, 1.2);
    g.restore();
  };
  if (spent) {
    // All fired: they're lying about the floor.
    dart(36, 66, 0.08);
    dart(56, 68, -0.22);
    dart(72, 63, 0.55);
  } else {
    dart(36, 23, 0);
    dart(56, 41, 0);
    dart(40, 58, 0);
    for (const [x, y] of [[31, 23], [50, 41], [34, 58]] as const) {
      line(o, [x - 7, y - 3, x, y - 3], 'rgba(255,255,255,0.55)', 1.4);
      line(o, [x - 9, y + 3, x - 1, y + 3], 'rgba(255,255,255,0.55)', 1.4);
    }
  }
}

function glue(g: Ctx, spent: boolean): void {
  const x1 = spent ? 58 : 66;
  cel(g, pPath((p) => {
    p.moveTo(8, 68);
    p.bezierCurveTo(8, 61, 20, spent ? 65 : 60, 28, spent ? 65 : 62);
    p.bezierCurveTo(34, spent ? 63 : 56, 48, spent ? 63 : 57, 50, spent ? 65 : 62);
    p.bezierCurveTo(58, spent ? 64 : 60, x1, 62, x1, 68);
    p.bezierCurveTo(x1 - 8, 73, 18, 73, 8, 68);
    p.closePath();
  }), spent ? '#c4b785' : '#f0df8a', W, 2.6);
  if (spent) {
    // Set hard, cracked, and it kept a boot.
    line(g, [16, 68, 24, 66, 28, 70], '#8a7d52', 1.2);
    line(g, [44, 70, 48, 67, 54, 68], '#8a7d52', 1.2);
    cel(g, pPath((p) => {
      p.moveTo(31, 66);
      p.lineTo(28, 49);
      p.lineTo(38, 47);
      p.lineTo(40, 57);
      p.quadraticCurveTo(50, 56, 50, 66);
      p.closePath();
    }), '#7a5232', W, 2.4);
    line(g, [29, 52, 38.6, 50.4], '#c9a06a', 2);
    // The warning sign, knocked flat.
    cel(g, pPoly([62, 70, 66, 63, 90, 63, 92, 70]), '#f6c945', W, 1.6);
  } else {
    cel(g, pCircle(41, 58.5, 4.6), '#f8eeb4', 1.3, 1.8);
    for (const [x, y, rx] of [[22, 65, 6], [39, 57, 1.6], [53, 66, 3]] as const) fill(g, pEllipse(x, y, rx, rx * 0.34), '#fffbe0');
    // Wet floor sign, standing.
    cel(g, pRect(73.5, 30, 9, 6, 2), '#5a4c55', 1.4, 1);
    cel(g, pPoly([65, 70, 71, 34, 85, 34, 91, 70]), '#f6c945', W, 3);
    line(g, [78, 42, 78, 55], INK, 4.6);
    dot(g, 78, 62.5, 2.7, INK);
  }
}

function blade(g: Ctx, o: Ctx, spent: boolean): void {
  const angle = spent ? 0 : 0.72;
  g.save();
  g.translate(48, 6);
  g.rotate(angle);
  limb(g, track([0, 0, 0, 44]), '#8c96a0', 3, 1.2);
  for (let y = 7; y < 40; y += 8) cel(g, pEllipse(0, y, 3, 4), METAL, 1.2, 0.8);
  cel(g, pPath((p) => {
    p.moveTo(-19, 37);
    p.quadraticCurveTo(-17, 57, 0, 57);
    p.quadraticCurveTo(17, 57, 19, 37);
    p.quadraticCurveTo(10, 47, 0, 45);
    p.quadraticCurveTo(-10, 47, -19, 37);
    p.closePath();
  }), '#ccd5dd', W, 3.4);
  line(g, [-13, 50, -4, 54, 8, 53], '#f4f9fc', 1.6);
  if (spent) line(g, [8, 56, 10, 51, 14, 53], INK, 1.6);
  cel(g, pCircle(0, 40, 4.2), GOLD, 1.3, 1.2);
  g.restore();
  cel(g, pRect(31, 0.8, 34, 8, 2.5), WOOD, W, 2);
  for (const x of [36, 60]) dot(g, x, 4.8, 1.7, INK);
  if (!spent) {
    for (const r of [45, 53]) {
      const p = pPath((q) => q.arc(48, 6, r, Math.PI / 2 + 0.06, Math.PI / 2 + 0.32));
      outline(o, p, 'rgba(255,255,255,0.6)', 1.8);
    }
  }
}

function spores(g: Ctx, o: Ctx, spent: boolean): void {
  for (const [x, s] of [[24, 1], [50, 1.42], [74, 0.9]] as const) {
    const stem = BASE - 15 * s;
    cel(g, pRect(x - 4.8 * s, stem, 9.6 * s, 15 * s, 3.6), '#efe0c6', W, 2);
    if (spent) {
      // Puffed out and deflated.
      cel(g, pPath((p) => {
        p.moveTo(x - 14 * s, stem + 5 * s);
        p.quadraticCurveTo(x - 8 * s, stem - 8 * s, x, stem - 4 * s);
        p.quadraticCurveTo(x + 8 * s, stem - 9 * s, x + 14 * s, stem + 6 * s);
        p.quadraticCurveTo(x, stem - 1 * s, x - 14 * s, stem + 5 * s);
        p.closePath();
      }), '#8a648c', W, 2);
    } else {
      const top = stem + 1;
      cel(g, pPath((p) => {
        p.moveTo(x - 13.5 * s, top);
        p.bezierCurveTo(x - 13.5 * s, top - 16 * s, x + 13.5 * s, top - 16 * s, x + 13.5 * s, top);
        p.quadraticCurveTo(x, top + 4 * s, x - 13.5 * s, top);
        p.closePath();
      }), '#b46acb', W, 3);
      for (const [dx, dy, r] of [[-6, -5, 2.4], [2, -9, 2.8], [7, -3, 1.9]] as const) dot(g, x + dx * s, top + dy * s, r * s, '#f3def8');
    }
  }
  if (!spent) {
    for (const [x, y, r] of [[36, 32, 6], [48, 22, 8], [63, 34, 5.5], [42, 13, 4], [60, 15, 3], [26, 26, 3]] as const) {
      dot(o, x, y, r, 'rgba(214,168,232,0.55)');
      dot(o, x - r * 0.3, y - r * 0.3, r * 0.34, 'rgba(255,240,255,0.8)');
    }
  }
}

function mirror(g: Ctx, o: Ctx, spent: boolean): void {
  cel(g, pRect(34, 61, 28, 9, 3), WOOD, W, 2);
  g.save();
  g.translate(48, 62);
  g.rotate(spent ? 0.09 : 0);
  g.translate(-48, -62);
  cel(g, pEllipse(48, 33, 20, 29), GOLD, W, 4);
  cel(g, pCircle(48, 6, 4.4), GOLD, 1.5, 1.6);
  for (const s of [-1, 1]) cel(g, pCircle(48 + s * 19, 33, 3.2), GOLD, 1.3, 1);
  const glass = pEllipse(48, 33, 14, 23);
  cel(g, glass, spent ? '#7d8a94' : '#bfe4f2', 1.6, 3.6);
  if (spent) {
    fill(g, pPoly([48, 36, 58, 24, 62, 40, 55, 46]), '#3a3440');
    line(g, [48, 36, 40, 16], INK, 1.4);
    line(g, [48, 36, 35, 40], INK, 1.4);
    line(g, [48, 36, 44, 54], INK, 1.4);
    line(g, [42, 24, 36, 28], INK, 1.1);
  } else {
    line(g, [39, 30, 47, 14], '#ffffff', 2.6);
    line(g, [43, 36, 52, 19], '#ffffff', 1.4);
  }
  g.restore();
  if (spent) {
    for (const pts of [[70, 70, 76, 60, 80, 70], [17, 70, 26, 64, 28, 70], [80, 70, 87, 66, 86, 70]]) cel(g, pPoly(pts), '#bfe4f2', 1.3, 1);
  } else {
    sparkle(o, 60, 15, 6);
    sparkle(o, 35, 46, 3.6);
  }
}

function boulder(g: Ctx, spent: boolean): void {
  line(g, [38, BASE - 1.5, 90, BASE - 1.5], '#4a3f4f', 3);
  cel(g, pPoly([5, 70, 5, 34, 41, 70]), '#6d6070', W, 3.4);
  line(g, [6, 37, 37, 68], '#8f8294', 2);
  const rock = (x: number, y: number, r: number): void => {
    cel(g, pPath((p) => {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const rr = r * (i % 2 ? 0.93 : 1.03);
        if (i === 0) p.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
        else p.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      p.closePath();
    }), STONE, W, r * 0.34);
    line(g, [x - r * 0.45, y - r * 0.3, x + r * 0.1, y, x - r * 0.15, y + r * 0.5], shade(STONE, -0.35), 1.6);
    line(g, [x + r * 0.1, y, x + r * 0.55, y - r * 0.12], shade(STONE, -0.35), 1.4);
  };
  if (spent) {
    // It went where it was going.
    rock(72, 54, 15.5);
    for (const [x, y, r] of [[53, 66, 3.4], [89, 67, 2.8], [46, 68, 2]] as const) cel(g, pCircle(x, y, r), STONE, 1.2, 1);
  } else {
    rock(21, 30, 17);
    cel(g, pPoly([33, 52, 45, 52, 39, 45]), WOOD, 1.6, 1.4);
  }
}

function flames(g: Ctx, o: Ctx, spent: boolean): void {
  for (let i = 0; i < 3; i++) {
    const x = 22 + i * 26;
    const k = i === 1 ? 1.18 : 0.9;
    if (!spent) {
      const flame = (w: number, h: number): Path2D =>
        pPath((p) => {
          p.moveTo(x - 9 * w, 65);
          p.bezierCurveTo(x - 15 * w, 65 - 16 * h, x - 5 * w, 65 - 20 * h, x - 6 * w, 65 - 31 * h);
          p.bezierCurveTo(x - 1 * w, 65 - 26 * h, x, 65 - 23 * h, x + 1 * w, 65 - 22 * h);
          p.bezierCurveTo(x - 2 * w, 65 - 32 * h, x + 2 * w, 65 - 38 * h, x + 5 * w, 65 - 45 * h);
          p.bezierCurveTo(x + 5 * w, 65 - 30 * h, x + 17 * w, 65 - 20 * h, x + 9 * w, 65);
          p.closePath();
        });
      cel(g, flame(k, k), '#ff7a2a', W, 3);
      fill(g, flame(k * 0.62, k * 0.66), '#ffb43a');
      fill(g, flame(k * 0.3, k * 0.38), '#ffe89a');
    }
    cel(g, pRect(x - 11, 62, 22, 9, 2.5), '#4a4248', W, 2);
    for (const dx of [-5, 0, 5]) line(g, [x + dx, 64.5, x + dx, 68.5], spent ? INK : '#ff9448', 2);
    if (spent) wisp(o, x, 59, i === 1 ? 26 : 18);
  }
  if (!spent) for (const [x, y] of [[35, 26], [62, 16], [78, 33], [13, 34]] as const) dot(o, x, y, 1.6, '#ffd27a');
}

function flood(g: Ctx, o: Ctx, spent: boolean): void {
  limb(g, track([0, 12, 56, 12, 56, 24]), '#7f8f9a', 8, 1.5);
  line(g, [2, 9.6, 52, 9.6], '#b8c8d2', 1.4);
  for (const x of [12, 44]) cel(g, pRect(x, 5, 6, 14, 1.5), '#5d6b75', 1.4, 1.2);
  cel(g, pRect(49, 23, 14, 8, 2), '#9aa8b2', W, 1.8);
  limb(g, track([29, 12, 29, 2.8]), METAL, 2.4, 1);
  limb(g, pPath((p) => p.ellipse(29, 3.6, 8, 2.6, 0, 0, Math.PI * 2)), RED, 2.2, 1.1);
  if (spent) {
    // Drained, mopped up (nearly), and a bucket under the drip.
    fill(g, pEllipse(30, 69, 17, 2.6), '#7fb8d8');
    cel(g, pPoly([47, 54, 67, 54, 64, 70, 50, 70]), '#9aa4ad', W, 2.6);
    limb(g, pPath((p) => p.ellipse(57, 54, 10, 7, 0, Math.PI, 0)), '#6b7580', 1.6, 0.8);
    cel(g, pEllipse(57, 54, 10, 2.8), '#7fc4e8', 1.4, 0.8);
    cel(o, pPath((p) => {
      p.moveTo(56, 34);
      p.quadraticCurveTo(62, 43, 56, 45);
      p.quadraticCurveTo(50, 43, 56, 34);
      p.closePath();
    }), '#8fd0f8', 1.2, 1);
  } else {
    fill(o, pPoly([52.5, 31, 59.5, 31, 62, 58, 50, 58]), 'rgba(120,196,236,0.8)');
    line(o, [55, 33, 54.4, 55], 'rgba(235,250,255,0.9)', 1.4);
    const surface = [2, 57, 14, 54, 26, 57, 38, 54, 50, 57, 62, 54, 74, 57, 86, 54, 94, 56];
    fill(o, pPoly([...surface, 94, 71, 2, 71]), 'rgba(90,170,220,0.66)');
    line(o, surface, '#d8f0ff', 1.8);
    for (const [x, y] of [[20, 63], [70, 61], [42, 66], [84, 65]] as const) dot(o, x, y, 1.5, 'rgba(235,250,255,0.85)');
  }
}

function revolving(g: Ctx, o: Ctx, spent: boolean): void {
  cel(g, pRect(19, 10, 58, 61, 5), '#6a4a5a', W, 3);
  cel(g, pRect(25, 17, 46, 54, 2), '#557a8c', 1.6, 2);
  cel(g, pRect(14, 3, 68, 11, 5), GOLD, W, 3);
  for (let x = 24; x <= 72; x += 12) dot(g, x, 8.5, 2, '#fff4c8');
  cel(g, pPoly([26, 20, 45, 17, 45, 70, 26, 67]), '#a9d3e4', 1.5, 3);
  cel(g, pPoly([51, 17, 70, 20, 70, 67, 51, 70]), '#8fbdd0', 1.5, 3);
  limb(g, track([48, 16, 48, 70]), '#c99a64', 3.4, 1.2);
  limb(g, track([30, 45, 42, 46]), GOLD, 2.4, 1);
  limb(g, track([54, 46, 66, 45]), GOLD, 2.4, 1);
  if (spent) {
    // Jammed, and somebody has boarded it up.
    for (const [x0, y0, x1, y1] of [[10, 24, 86, 60], [10, 62, 86, 22]] as const) {
      limb(g, track([x0, y0, x1, y1]), '#a8784a', 7, 1.4);
      dot(g, x0 + (x1 - x0) * 0.1, y0 + (y1 - y0) * 0.1, 1.3, INK);
      dot(g, x0 + (x1 - x0) * 0.9, y0 + (y1 - y0) * 0.9, 1.3, INK);
    }
  } else {
    line(o, [30, 36, 40, 24], 'rgba(255,255,255,0.75)', 2.4);
    line(o, [56, 60, 66, 46], 'rgba(255,255,255,0.6)', 2.4);
    const swirl = pPath((p) => p.ellipse(48, 30, 17, 5, 0, 0.3, Math.PI - 0.3));
    outline(o, swirl, 'rgba(255,224,122,0.95)', 2);
    fill(o, pPoly([29, 31, 36, 27, 35, 35]), '#ffe07a');
  }
}

// ---------------------------------------------------------------------------------------------
// Bait
// ---------------------------------------------------------------------------------------------

function chestBait(g: Ctx, o: Ctx, empty: boolean): void {
  const body = '#9a6532';
  if (empty) {
    // The lid has come off and the inside is bare.
    g.save();
    g.translate(69, 53);
    g.rotate(1.35);
    const lid = pPath((p) => {
      p.moveTo(-17, 0);
      p.bezierCurveTo(-17, -19, 17, -19, 17, 0);
      p.closePath();
    });
    cel(g, lid, '#7d5028', W, 3);
    cel(g, pRect(-18, -3, 36, 5, 1), GOLD, 1.4, 1);
    line(g, [0, -13.6, 0, -3], GOLD, 3.4);
    g.restore();
    cel(g, pRect(16, 46, 48, 8, 2), '#2a1a10', W, 1);
    cel(g, pRect(16, 49, 48, 22, 3), body, W, 3);
  } else {
    cel(g, pPath((p) => {
      p.moveTo(24, 44);
      p.lineTo(22, 30);
      p.quadraticCurveTo(48, 10, 74, 30);
      p.lineTo(72, 44);
      p.closePath();
    }), '#7d5028', W, 3);
    line(g, [24, 31, 36, 23, 48, 20.6, 60, 23, 72, 31], GOLD, 3);
    for (const [x, y, r] of [[34, 42, 6], [46, 37, 6.6], [59, 41, 6], [40, 33, 5], [55, 32, 5], [66, 45, 4.4], [30, 46, 4.4]] as const) coin(g, x, y, r);
    cel(g, pPoly([47, 25, 53, 30, 47, 37, 41, 30]), '#5ad0e0', 1.4, 2);
    cel(g, pRect(24, 46, 48, 25, 3), body, W, 3);
  }
  const x0 = empty ? 16 : 24;
  const top = empty ? 49 : 46;
  cel(g, pRect(x0, top, 48, 6, 1), GOLD, 1.5, 1.4);
  for (const x of [x0 + 6, x0 + 37]) cel(g, pRect(x, top + 6, 5, 71 - top - 6), '#c99a48', 1.3, 1.2);
  cel(g, pRect(x0 + 19, top + 5, 10, 11, 2), GOLD, 1.5, 1.6);
  dot(g, x0 + 24, top + 9.6, 1.8, INK);
  line(g, [x0 + 24, top + 10, x0 + 24, top + 13], INK, 1.6);
  if (empty) {
    line(o, [20, 42, 30, 49], 'rgba(255,255,255,0.6)', 1);
    line(o, [25, 41, 23, 50], 'rgba(255,255,255,0.6)', 1);
  } else {
    sparkle(o, 28, 27, 6);
    sparkle(o, 67, 35, 4.6);
  }
}

function idol(g: Ctx, o: Ctx, empty: boolean): void {
  cel(g, pRect(28, 63, 40, 8, 2), PALE, W, 2);
  cel(g, pRect(34, 46, 28, 19, 2), STONE, W, 3);
  cel(g, pRect(27, 41, 42, 7, 2), PALE, W, 2);
  line(g, [41, 51, 45, 58, 43, 63], shade(STONE, -0.35), 1.3);
  if (empty) {
    // A little card where it used to be.
    cel(g, pPoly([38, 41, 40, 27, 58, 27, 60, 41]), PAPER, W, 2);
    cel(g, pCircle(49, 34, 5), '#e8d2a0', 1.3, 1);
    line(g, [49, 34, 49, 30.6], INK, 1.4);
    line(g, [49, 34, 52, 35], INK, 1.4);
    line(o, [28, 41, 36, 50], 'rgba(255,255,255,0.55)', 1);
    line(o, [34, 41, 30, 52], 'rgba(255,255,255,0.55)', 1);
    line(o, [29, 46, 35, 45], 'rgba(255,255,255,0.55)', 1);
    return;
  }
  cel(g, pPath((p) => {
    p.moveTo(36, 42);
    p.quadraticCurveTo(34, 25, 48, 24);
    p.quadraticCurveTo(62, 25, 60, 42);
    p.closePath();
  }), GOLD, W, 3.4);
  cel(g, pPoly([34, 15, 38, 3, 43, 10, 48, 1, 53, 10, 58, 3, 62, 15]), GOLD, W, 2);
  cel(g, pCircle(48, 19, 10.5), GOLD, W, 3);
  for (const x of [43.6, 52.4]) cel(g, pCircle(x, 18, 2.4), '#e8453c', 1.2, 1);
  line(g, [43, 24.5, 48, 26, 53, 24.5], INK, 1.5);
  cel(g, pCircle(48, 35, 4), '#5ad0e0', 1.3, 1.6);
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + (i / 6) * Math.PI;
    line(o, [48 + Math.cos(a) * 24, 24 + Math.sin(a) * 20, 48 + Math.cos(a) * 31, 24 + Math.sin(a) * 26], 'rgba(255,224,122,0.85)', 2);
  }
  sparkle(o, 57, 27, 4.6);
}

// ---------------------------------------------------------------------------------------------
// Homes, counters and amenities
// ---------------------------------------------------------------------------------------------

function lair(g: Ctx, o: Ctx, level: number): void {
  // A bed, a rug and a picture: home. Better addresses get more furniture.
  cel(g, pEllipse(48, 68, 43, 5.4), '#a8453c', 1.6, 1.6);
  outline(g, pEllipse(48, 68, 34, 3), '#f0c890', 1.2);
  cel(g, pRect(12, 12, 24, 20, 2), GOLD, W, 2);
  cel(g, pRect(15.5, 15.5, 17, 13, 1), '#8cc4dc', 1.3, 1);
  fill(g, pPath((p) => {
    p.moveTo(16, 28);
    p.quadraticCurveTo(22, 18, 28, 25);
    p.lineTo(32, 23);
    p.lineTo(32, 28);
    p.closePath();
  }), '#6fa04a');
  dot(g, 28, 19, 2.2, '#ffe07a');
  cel(g, pRect(83, 32, 9, 38, 3), WOOD, W, 2.4);
  cel(g, pRect(52, 45, 33, 12, 5), CREAM, W, 2);
  cel(g, pRect(70, 40, 14, 10, 4.5), '#fbf6e8', 1.6, 2);
  cel(g, pRect(50, 56, 36, 10, 2), WOOD, W, 2);
  limb(g, track([53, 66, 53, 69]), WOOD, 3, 1);
  limb(g, track([87, 66, 87, 69]), WOOD, 3, 1);
  cel(g, pPath((p) => {
    p.moveTo(50, 46);
    p.lineTo(68, 46);
    p.quadraticCurveTo(72, 52, 70, 62);
    p.lineTo(50, 62);
    p.closePath();
  }), '#6e5a8a', W, 2.8);
  line(g, [50.5, 51, 69.6, 51], '#b9a6d8', 2.4);
  if (level > 1) {
    cel(g, pRect(36, 56, 13, 4, 1.5), WOOD, 1.5, 1);
    limb(g, track([39, 60, 39, 68]), WOOD, 2, 0.9);
    limb(g, track([46, 60, 46, 68]), WOOD, 2, 0.9);
    cel(g, pRect(40.6, 47, 4, 9, 1), CREAM, 1.3, 1);
    cel(o, pPath((p) => {
      p.moveTo(42.6, 38);
      p.quadraticCurveTo(46.6, 43.5, 42.6, 45.5);
      p.quadraticCurveTo(38.6, 43.5, 42.6, 38);
      p.closePath();
    }), '#ffb43a', 1.1, 1);
    dot(o, 42.6, 42, 6.5, 'rgba(255,200,90,0.25)');
  }
  if (level > 2) {
    for (const [x, y, rx, ry, a] of [[10, 45, 4, 10, -0.6], [19, 43, 4, 11, 0.45], [14, 39, 4.4, 11, 0]] as const) cel(g, pEllipse(x, y, rx, ry, a), '#6fa04a', 1.5, 2);
    cel(g, pPoly([7, 53, 23, 53, 20, 69, 10, 69]), '#c06a42', W, 2.4);
    cel(g, pRect(5.6, 50, 19, 5, 1.5), '#c06a42', 1.5, 1.2);
  }
}

function shopCounter(g: Ctx, o: Ctx, level: number): void {
  for (const x of [14, 82]) limb(g, track([x, 14, x, 44]), WOOD, 3.6, 1.2);
  // Striped awning with a scalloped edge.
  for (let i = 0; i < 7; i++) {
    const x = 9 + i * 11.2;
    cel(g, pPath((p) => {
      p.moveTo(x, 12);
      p.lineTo(x + 11.2, 12);
      p.lineTo(x + 11.2, 17);
      p.arc(x + 5.6, 17, 5.6, 0, Math.PI);
      p.closePath();
    }), i % 2 ? CREAM : '#d9534f', 1.4, 1.4);
  }
  cel(g, pRect(8, 4, 80, 10, 3), '#d9534f', W, 2.4);
  cel(g, pRect(16, 33, 64, 4.4, 1.5), WOOD, 1.5, 1.2);
  const colours = ['#d94a4a', '#4a8ac9', '#e0b44a', '#6ab04a', '#a04ac9'];
  for (let i = 0; i < Math.min(5, 2 + level); i++) {
    const x = 24 + i * 12;
    cel(g, pRect(x - 1.8, 22.5, 3.6, 5, 0.8), CREAM, 1.1, 0.8);
    cel(g, pCircle(x, 29.5, 4.6), colours[i]!, 1.3, 1.8);
    dot(g, x - 1.6, 28, 1.1, '#fff');
  }
  cel(g, pRect(10, 45, 76, 26, 3), '#a8784a', W, 3);
  for (const x of [29, 67]) line(g, [x, 49, x, 69], '#8a5e34', 1.4);
  cel(g, pRect(7, 40, 82, 7, 2.5), '#c99a64', W, 1.8);
  // The sign: money goes in here.
  cel(g, pRect(35, 49, 26, 18, 4), PAPER, W, 2);
  coin(g, 48, 58, 7);
  if (level > 2) {
    cel(g, pRect(66, 30, 15, 11, 2), GOLD, 1.5, 2);
    cel(g, pRect(69, 24, 9, 7, 1.5), '#e8e2d0', 1.3, 1);
    for (const x of [69.5, 73.5, 77.5]) dot(g, x, 35.5, 1.1, INK);
    sparkle(o, 81, 26, 4);
  }
}

function sign(g: Ctx): void {
  limb(g, track([46, 30, 46, 69]), WOOD, 5, 1.4);
  for (const [x, rx] of [[39, 7], [53, 8]] as const) cel(g, pEllipse(x, 68.5, rx, 3.4), STONE, 1.5, 1.4);
  cel(g, pPoly([11, 14, 68, 14, 87, 29, 68, 44, 11, 44]), '#e8d2a0', W, 3.4);
  for (const [x, y] of [[16, 19], [16, 39], [64, 19], [64, 39]] as const) dot(g, x, y, 1.5, '#8a6a3a');
  g.fillStyle = INK;
  g.font = 'bold 16px "Trebuchet MS", sans-serif';
  g.textAlign = 'center';
  g.fillText('LOOT', 40, 34.8);
  g.textAlign = 'start';
  coin(g, 73, 29, 5.6);
}

function fountain(g: Ctx, o: Ctx): void {
  cel(g, pPath((p) => {
    p.moveTo(14, 56);
    p.lineTo(82, 56);
    p.quadraticCurveTo(80, 71, 64, 71);
    p.lineTo(32, 71);
    p.quadraticCurveTo(16, 71, 14, 56);
    p.closePath();
  }), PALE, W, 3);
  cel(g, pRect(10, 51, 76, 8, 3.5), '#c4bccb', W, 2);
  fill(g, pRect(15, 52.6, 66, 3, 1.5), '#7fc4e8');
  cel(g, pRect(43, 30, 10, 22, 2), PALE, W, 2.4);
  cel(g, pPath((p) => {
    p.moveTo(29, 28);
    p.lineTo(67, 28);
    p.quadraticCurveTo(62, 39, 48, 39);
    p.quadraticCurveTo(34, 39, 29, 28);
    p.closePath();
  }), '#c4bccb', W, 2.6);
  fill(g, pRect(33, 28.8, 30, 2.4, 1), '#7fc4e8');
  cel(g, pRect(45.5, 18, 5, 10, 1.5), PALE, 1.5, 1.2);
  cel(g, pCircle(48, 16, 4.6), '#c4bccb', 1.5, 1.6);
  for (const s of [-1, 1]) {
    const jet = pPath((p) => {
      p.moveTo(48, 11);
      p.quadraticCurveTo(48 + s * 17, 0, 48 + s * 21, 30);
    });
    const spill = pPath((p) => {
      p.moveTo(48 + s * 18, 30);
      p.quadraticCurveTo(48 + s * 28, 34, 48 + s * 29, 52);
    });
    for (const p of [jet, spill]) outline(o, p, 'rgba(160,216,255,0.95)', 2.6);
    dot(o, 48 + s * 25, 22, 1.6, '#d8f0ff');
    dot(o, 48 + s * 35, 46, 1.4, '#d8f0ff');
  }
}

function pipe(g: Ctx, o: Ctx): void {
  const run = pPath((p) => {
    p.moveTo(0, 24);
    p.lineTo(60, 24);
    p.quadraticCurveTo(72, 24, 72, 36);
    p.lineTo(72, 70);
  });
  limb(g, run, '#b06a3a', 12, 1.6);
  line(g, [2, 20.4, 60, 20.4], '#e09a66', 2.4);
  line(g, [68.4, 36, 68.4, 64], '#e09a66', 2.4);
  for (const x of [16, 44]) cel(g, pRect(x, 15, 7, 18, 2), '#8a4f2a', 1.5, 1.6);
  cel(g, pRect(63, 61, 18, 9, 2), '#8a4f2a', 1.5, 1.6);
  limb(g, track([32, 31, 32, 42]), METAL, 3, 1.1);
  limb(g, pPath((p) => p.arc(32, 48, 8, 0, Math.PI * 2)), RED, 3, 1.2);
  line(g, [25, 48, 39, 48], INK, 2);
  line(g, [32, 41, 32, 55], INK, 2);
  dot(g, 32, 48, 2.4, GOLD);
  cel(g, pCircle(56, 40, 7.5), CREAM, W, 2);
  limb(g, track([56, 31, 56, 33]), METAL, 3, 1);
  line(g, [56, 40, 60, 36], RED, 1.8);
  dot(g, 56, 40, 1.4, INK);
  for (const [x, y, r] of [[28, 11, 5], [34, 5, 3.6], [52, 10, 4], [57, 4, 2.6]] as const) dot(o, x, y, r, 'rgba(255,255,255,0.55)');
}

function breakroom(g: Ctx, o: Ctx): void {
  for (const x of [18, 58]) limb(g, track([x, 50, x, 69]), WOOD, 3.6, 1.2);
  cel(g, pRect(10, 46, 56, 7, 2.5), '#a8784a', W, 2);
  // Mug, a doughnut, and the good water cooler.
  limb(g, pPath((p) => p.arc(33, 39.5, 4, -1.3, 1.3)), CREAM, 2, 1);
  cel(g, pRect(20, 33, 13, 13, 3), CREAM, W, 2.4);
  fill(g, pRect(22, 35, 9, 2.6, 1), '#6a4020');
  cel(g, pEllipse(48, 42.5, 8, 4.6), '#e88aa8', 1.5, 1.6);
  dot(g, 48, 42, 2, '#6a4020');
  for (const [x, y] of [[44, 41], [51, 40.4], [52, 44]] as const) dot(g, x, y, 0.8, '#fff4de');
  cel(g, pRect(70, 41, 20, 30, 3), '#d8e0e6', W, 3);
  cel(g, pRect(73, 15, 14, 26, 6), '#8fd0f8', W, 3.4);
  line(g, [76.6, 20, 76.6, 32], '#e4f6ff', 2);
  cel(g, pRect(76, 37, 8, 5, 1), '#4a8ac9', 1.3, 0.8);
  dot(g, 76, 50, 2.2, '#4a8ac9');
  dot(g, 84, 50, 2.2, RED);
  wisp(o, 24, 31, 16);
  wisp(o, 30, 29, 12);
}

function photo(g: Ctx, o: Ctx): void {
  limb(g, track([30, 62, 26, 70]), WOOD, 3, 1.1);
  limb(g, track([54, 62, 58, 70]), WOOD, 3, 1.1);
  cel(g, pRect(18, 12, 48, 53, 4), '#e8d2a0', W, 3);
  // A hero's body painted on, with a hole for your own face.
  cel(g, pPoly([28, 65, 31, 42, 53, 42, 56, 65]), '#8aa0c0', 1.5, 2.6);
  cel(g, pRect(34, 44, 16, 13, 4), '#c3d2e0', 1.5, 2);
  line(g, [42, 46, 42, 55], '#4a6a9a', 2.4);
  line(g, [38, 49.5, 46, 49.5], '#4a6a9a', 2.4);
  cel(g, pPoly([56, 22, 60, 26, 58.5, 46, 54.5, 46, 53, 26]), METAL, 1.4, 1.4);
  cel(g, pRect(51.5, 45, 10, 3.4, 1), GOLD, 1.2, 0.8);
  cel(g, pCircle(42, 30, 11.6), '#c3d2e0', 1.6, 2);
  dot(g, 42, 31, 8, '#2a2030');
  cel(g, starShape(22, 14, 9), GOLD, 1.5, 2);
  // And a camera on a stick.
  limb(g, track([80, 50, 74, 70]), '#6b6070', 2.4, 1);
  limb(g, track([80, 50, 86, 70]), '#6b6070', 2.4, 1);
  limb(g, track([80, 50, 80, 70]), '#6b6070', 2.4, 1);
  cel(g, pRect(70, 36, 20, 15, 3), '#4a4248', W, 2.4);
  cel(g, pRect(73, 32.4, 8, 5, 1), '#4a4248', 1.4, 1);
  cel(g, pCircle(79, 43.5, 5), '#8fd0f8', 1.5, 1.8);
  dot(g, 77.6, 42, 1.4, '#fff');
  sparkle(o, 88, 31, 6);
}

function vending(g: Ctx): void {
  cel(g, pRect(25, 5, 46, 66, 5), '#c94a4a', W, 3.4);
  cel(g, pRect(29, 10, 28, 45, 3), '#cfe8f0', 1.6, 2.6);
  const colours = ['#d94a4a', '#4a8ac9', '#6ab04a', '#e0b44a'];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) cel(g, pRect(31.5 + c * 8.4, 13 + r * 14, 6, 9.6, 2), colours[(r + c) % 4]!, 1.1, 1.2);
    line(g, [30, 24.4 + r * 14, 56, 24.4 + r * 14], '#6b7580', 1.6);
  }
  line(g, [32, 30, 40, 13], 'rgba(255,255,255,0.8)', 2);
  cel(g, pRect(60, 12, 8, 26, 2), '#e4e0e8', 1.4, 1.4);
  line(g, [64, 16, 64, 22], INK, 1.8);
  for (const y of [27, 32]) dot(g, 64, y, 1.6, INK);
  coin(g, 64, 45, 4.4);
  cel(g, pRect(31, 59, 26, 8, 2), '#5a2a30', 1.5, 1);
  line(g, [33, 61, 55, 61], '#a86a70', 1.4);
}

function curtains(g: Ctx): void {
  const velvet = '#7a2a4a';
  for (const s of [-1, 1]) {
    const at = (x: number): number => 48 + s * x;
    cel(g, pPath((p) => {
      p.moveTo(at(39), 9);
      p.lineTo(at(5), 9);
      p.quadraticCurveTo(at(9), 34, at(27), 45);
      p.quadraticCurveTo(at(17), 56, at(18), 70);
      p.lineTo(at(41), 70);
      p.closePath();
    }), velvet, W, 4);
    for (const x of [18, 29]) {
      const fold = pPath((p) => {
        p.moveTo(at(x), 11);
        p.quadraticCurveTo(at(x), 34, at(31), 45);
        p.quadraticCurveTo(at(x + 2), 56, at(x + 2), 68);
      });
      outline(g, fold, shade(velvet, -0.3), 2);
    }
    limb(g, pPath((p) => {
      p.moveTo(at(25), 43);
      p.quadraticCurveTo(at(32), 49, at(40), 44);
    }), GOLD, 3, 1.1);
  }
  limb(g, track([7, 8, 89, 8]), GOLD, 3.6, 1.2);
  for (const x of [6, 90]) cel(g, pCircle(x, 8, 4), GOLD, 1.5, 1.4);
}

function boiler(g: Ctx, o: Ctx): void {
  for (const x of [28, 60]) cel(g, pRect(x, 66, 8, 5, 1), '#5a3c2c', 1.4, 1);
  limb(g, track([68, 26, 84, 26, 84, 3]), '#9aa4ad', 6, 1.4);
  cel(g, pRect(80, 8, 8, 6, 1), '#6b7580', 1.3, 1);
  cel(g, pRect(22, 14, 50, 54, 15), '#a0705a', W, 5);
  for (const y of [23, 57]) {
    cel(g, pRect(20, y, 54, 6, 2), '#6a4838', 1.4, 1.4);
    for (let x = 27; x <= 67; x += 10) dot(g, x, y + 3, 1.2, '#d8b8a0');
  }
  cel(g, pCircle(47, 38, 9.4), CREAM, W, 2.4);
  for (let i = 0; i < 5; i++) {
    const a = Math.PI + (i / 4) * Math.PI;
    line(g, [47 + Math.cos(a) * 6, 38 + Math.sin(a) * 6, 47 + Math.cos(a) * 7.6, 38 + Math.sin(a) * 7.6], INK, 1);
  }
  line(g, [47, 38, 52.4, 33.4], RED, 1.8);
  dot(g, 47, 38, 1.6, INK);
  cel(g, pRect(33, 48, 28, 14, 4), '#3a2a28', W, 1.6);
  for (const x of [39, 45, 51, 55]) line(g, [x, 51, x, 59], '#ff9448', 2.6);
  for (const [x, y, r] of [[84, 3, 4.4], [78, 2, 3], [89, 9, 2.6]] as const) dot(o, x, y, r, 'rgba(255,255,255,0.6)');
}

function toll(g: Ctx): void {
  cel(g, pRect(60, 27, 29, 44, 3), '#d9c08a', W, 3);
  cel(g, pPoly([54, 30, 74.5, 10, 95, 30]), '#a8453c', W, 3);
  dot(g, 74.5, 11, 2.6, GOLD);
  cel(g, pRect(65, 33, 19, 17, 3), '#9fd0e8', 1.5, 2.4);
  line(g, [68, 46, 76, 36], '#e4f6ff', 2);
  cel(g, pRect(63, 49, 23, 4, 1), WOOD, 1.3, 0.8);
  coin(g, 74.5, 61.5, 7.4);
  // The barrier, striped, with a weight on the short end.
  cel(g, pRect(52, 40, 9, 31, 2), STONE, W, 2.4);
  for (let i = 0; i < 6; i++) cel(g, pRect(4 + i * 8.6, 41.6, 8.6, 6.4, 1), i % 2 ? '#fff8ea' : RED, 1.3, 1.2);
  cel(g, pCircle(57, 45, 4), GOLD, 1.3, 1.2);
  limb(g, track([8, 48, 8, 70]), '#6b6070', 2.4, 1);
}

function statue(g: Ctx, o: Ctx): void {
  cel(g, pRect(25, 49, 46, 7, 2), '#c4bccb', W, 2);
  cel(g, pRect(29, 55, 38, 16, 2), PALE, W, 3);
  cel(g, pRect(34, 58, 28, 11, 2), GOLD, 1.4, 1.6);
  g.fillStyle = INK;
  g.font = 'bold 10px "Trebuchet MS", sans-serif';
  g.textAlign = 'center';
  g.fillText('YOU', 48, 67.2);
  g.textAlign = 'start';
  // The landlord, heroically holding up a key.
  const marble = '#d6d0dc';
  cel(g, pPoly([40, 26, 33, 49, 56, 49, 56, 26]), shade(marble, -0.14), 1.6, 2);
  for (const x of [41, 49]) cel(g, pRect(x, 39, 6, 11, 2), marble, 1.5, 1.6);
  cel(g, pRect(39, 24, 18, 19, 6), marble, W, 3);
  limb(g, track([40, 29, 35, 40]), marble, 4.4, 1.3);
  limb(g, track([55, 29, 65, 20]), marble, 4.4, 1.3);
  cel(g, pCircle(48, 16, 8.6), marble, W, 2.6);
  dot(g, 45.6, 15, 1.1, INK);
  dot(g, 51, 15, 1.1, INK);
  limb(g, track([66, 22, 72, 8]), GOLD, 3, 1.2);
  limb(g, track([68.2, 17, 74, 19]), GOLD, 2.4, 1);
  limb(g, pPath((p) => p.arc(73.4, 5.4, 4, 0, Math.PI * 2)), GOLD, 2.4, 1);
  sparkle(o, 82, 4, 4.4);
}

function generic(g: Ctx, kind: FixtureKind): void {
  const colour = kind === 'trap' ? '#8d4a4a' : kind === 'bait' ? '#c9a04a' : '#7a8a9a';
  cel(g, pRect(28, 32, 40, 39, 4), colour, W, 4);
  for (const y of [42, 62]) line(g, [29, y, 67, y], shade(colour, -0.3), 1.6);
  g.fillStyle = PAPER;
  g.font = 'bold 22px "Trebuchet MS", sans-serif';
  g.textAlign = 'center';
  g.fillText('?', 48, 59.5);
  g.textAlign = 'start';
}

type State = { spent: boolean; level: number };

const DRAW: Record<string, (g: Ctx, o: Ctx, state: State) => void> = {
  spikes: (g, _o, s) => spikes(g, s.spent),
  darts: (g, o, s) => darts(g, o, s.spent),
  glue: (g, _o, s) => glue(g, s.spent),
  blade: (g, o, s) => blade(g, o, s.spent),
  spores: (g, o, s) => spores(g, o, s.spent),
  mirror: (g, o, s) => mirror(g, o, s.spent),
  boulder: (g, _o, s) => boulder(g, s.spent),
  flames: (g, o, s) => flames(g, o, s.spent),
  flood: (g, o, s) => flood(g, o, s.spent),
  revolving: (g, o, s) => revolving(g, o, s.spent),
  chest: (g, o, s) => chestBait(g, o, s.spent),
  idol: (g, o, s) => idol(g, o, s.spent),
  lair: (g, o, s) => lair(g, o, s.level),
  shop: (g, o, s) => shopCounter(g, o, s.level),
  sign: (g) => sign(g),
  fountain,
  pipe,
  breakroom,
  photo,
  vending: (g) => vending(g),
  curtains: (g) => curtains(g),
  boiler,
  toll: (g) => toll(g),
  statue,
};

/**
 * A fixture as it looks right now: `spent` means fired (traps) or emptied (bait). Solid things get the
 * paper border; the layer on top of them doesn't, so steam and water stay soft.
 */
export function drawFixture(id: string, kind: FixtureKind, spent: boolean, level = 1): HTMLCanvasElement {
  const solid = canvas(FW, FH);
  const over = canvas(FW, FH);
  solid.g.scale(SCALE, SCALE);
  over.g.scale(SCALE, SCALE);
  const draw = DRAW[id];
  if (draw) draw(solid.g, over.g, { spent, level });
  else generic(solid.g, kind);
  const out = cutOut(solid.c);
  out.getContext('2d')!.drawImage(over.c, CUT_PAD, CUT_PAD);
  return out;
}

/** Where the floor is in a drawn fixture, as a share of its height: the sprite's vertical origin. */
export const floorOrigin = (height: number): number => (FLOOR * RES + CUT_PAD) / height;

// ---------------------------------------------------------------------------------------------
// Shop items
// ---------------------------------------------------------------------------------------------

export function drawItem(shape: string, main: string, alt: string): HTMLCanvasElement {
  const { c, g } = canvas(32, 32);
  const I = 1.6;
  switch (shape) {
    case 'sword':
      cel(g, pPoly([10.6, 17.4, 22, 6, 28, 4, 26, 10, 14.6, 21.4]), main, I, 1.8);
      line(g, [13.5, 18, 24.5, 7], '#ffffff', 0.9);
      limb(g, track([8, 24, 12, 20]), alt, 2.6, 1.1);
      limb(g, track([7.5, 16.5, 15.5, 24.5]), '#c9a06a', 2.2, 1.1);
      cel(g, pCircle(6.4, 25.6, 2.4), '#c9a06a', 1.3, 0.8);
      break;
    case 'axe':
      limb(g, track([7, 27, 22, 8]), alt, 2.8, 1.2);
      cel(g, pPath((p) => {
        p.moveTo(17, 6);
        p.quadraticCurveTo(31, 4, 27.5, 19);
        p.quadraticCurveTo(25, 13, 19.5, 13.5);
        p.closePath();
      }), main, I, 2.6);
      break;
    case 'polearm':
      limb(g, track([5, 28, 23, 8]), alt, 2.6, 1.2);
      cel(g, pPoly([21, 5.5, 30, 2.5, 27.5, 11, 23.5, 10, 19, 15, 18, 10, 21, 9]), main, I, 1.8);
      break;
    case 'pan':
      limb(g, track([11, 20, 4, 27]), alt, 2.8, 1.2);
      cel(g, pCircle(18, 13.5, 10), main, I, 3);
      cel(g, pCircle(18, 13.5, 6), shade(main, -0.12), 1.2, 2);
      break;
    case 'vest':
      cel(g, pPoly([9, 5, 13.5, 5, 16, 9, 18.5, 5, 23, 5, 27, 12, 24.5, 28, 7.5, 28, 5, 12]), main, I, 3.4);
      line(g, [16, 10, 16, 27], alt, 1.6);
      for (const y of [14, 19, 24]) dot(g, 16, y, 1.1, alt);
      break;
    case 'plate':
      cel(g, pPath((p) => {
        p.moveTo(7, 6);
        p.quadraticCurveTo(16, 10, 25, 6);
        p.lineTo(26, 19);
        p.quadraticCurveTo(22, 28, 16, 29);
        p.quadraticCurveTo(10, 28, 6, 19);
        p.closePath();
      }), main, I, 3.4);
      line(g, [8.5, 15, 23.5, 15], alt, 1.8);
      line(g, [16, 10, 16, 27], alt, 1.6);
      break;
    case 'foot':
      cel(g, pEllipse(16, 19, 6.4, 9.6, 0.35), main, I, 2.6);
      for (const [x, y] of [[9.6, 26], [13.4, 28.4], [17.6, 28]] as const) cel(g, pCircle(x, y, 2.2), main, 1.2, 0.8);
      cel(g, pRect(16, 6, 9, 5, 1.5), '#c9c0b0', 1.3, 1);
      limb(g, pPath((p) => p.arc(21, 4.4, 2.6, 0, Math.PI * 2)), GOLD, 1.2, 0.8);
      break;
    case 'ring':
      limb(g, pPath((p) => p.arc(16, 20, 8, 0, Math.PI * 2)), main, 3.4, 1.3);
      cel(g, pPoly([16, 3.5, 21, 8.5, 16, 14, 11, 8.5]), alt, 1.4, 1.8);
      break;
    case 'amulet':
      outline(g, pPath((p) => p.arc(16, 9, 10, 0.25, Math.PI - 0.25, true)), INK, 1.4);
      cel(g, pCircle(16, 21, 7.4), main, I, 2.6);
      cel(g, pCircle(16, 21, 3), alt, 1.2, 1.2);
      break;
    case 'potion':
      cel(g, pRect(12.6, 3.5, 6.8, 5, 1.2), '#c9a06a', 1.3, 1);
      cel(g, pPath((p) => {
        p.moveTo(13, 8);
        p.lineTo(19, 8);
        p.lineTo(19, 12);
        p.quadraticCurveTo(28, 17, 25.5, 24);
        p.quadraticCurveTo(16, 32, 6.5, 24);
        p.quadraticCurveTo(4, 17, 13, 12);
        p.closePath();
      }), main, I, 3);
      fill(g, pEllipse(11.6, 19, 1.8, 3, 0.4), 'rgba(255,255,255,0.75)');
      cel(g, pRect(10, 21.6, 12, 4.6, 1), alt, 1.1, 0.8);
      break;
    case 'pole':
      limb(g, track([4, 28, 28, 4]), main, 3, 1.3);
      for (const t of [0.3, 0.62]) line(g, [4 + 24 * t - 2, 28 - 24 * t - 2, 4 + 24 * t + 2, 28 - 24 * t + 2], alt, 2);
      break;
    case 'bomb':
      cel(g, pRect(17, 8, 7, 6, 1.5), alt, 1.3, 1);
      cel(g, pCircle(15, 19, 10), main, I, 3.4);
      limb(g, pPath((p) => {
        p.moveTo(21.5, 9);
        p.quadraticCurveTo(24, 3.5, 27, 5);
      }), '#c9a06a', 1.4, 0.9);
      cel(g, starShape(27.5, 5.5, 4.2), '#ff9448', 1, 0.8);
      break;
    case 'scroll':
      cel(g, pRect(7, 7, 18, 19, 1.5), main, I, 2);
      for (let i = 0; i < 3; i++) line(g, [10.5, 12 + i * 4, 21.5, 12 + i * 4], '#8a7a5a', 1.1);
      cel(g, pRect(4.5, 4.5, 23, 5, 2.5), main, 1.4, 1.4);
      cel(g, pRect(4.5, 23.5, 23, 5, 2.5), main, 1.4, 1.4);
      cel(g, pCircle(20.5, 22.5, 3.2), alt, 1.2, 1);
      break;
    default:
      cel(g, pCircle(16, 16, 10), main, I, 3);
  }
  return cutOut(c, 1.5);
}
