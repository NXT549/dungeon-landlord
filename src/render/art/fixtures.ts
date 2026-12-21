/**
 * Fixtures (traps, bait, lairs, counters, amenities) and shop item icons. Fixtures are drawn by id with
 * a fallback by kind, so a new fixture shows up as a generic one of its kind until it gets a drawing.
 */
import type { FixtureKind } from '../../data/types';
import { INK, canvas, circle, cutOut, ellipse, ink, line, poly, rrect, shade, type Ctx } from './draw';

/** Logical size of a fixture canvas. The floor is at FLOOR. */
export const FW = 96;
export const FH = 76;
export const FLOOR = 70;

const METAL = '#b8c2cc';
const WOOD = '#8a6238';
const GOLD = '#f2c14e';

function spikes(g: Ctx, spent: boolean): void {
  rrect(g, 18, FLOOR - 8, 60, 10, 3);
  ink(g, '#3a2f36');
  for (let i = 0; i < 6; i++) {
    const x = 23 + i * 10;
    const h = spent ? 4 : 16;
    poly(g, [x - 4, FLOOR - 6, x + 4, FLOOR - 6, x, FLOOR - 6 - h]);
    ink(g, METAL, 1.6);
  }
}

function darts(g: Ctx, spent: boolean): void {
  rrect(g, 8, 16, 18, 50, 3);
  ink(g, '#7d7a84');
  for (let i = 0; i < 4; i++) {
    circle(g, 17, 24 + i * 11, 2.6);
    g.fillStyle = INK;
    g.fill();
  }
  if (!spent) {
    for (let i = 0; i < 2; i++) {
      line(g, [36 + i * 18, 30 + i * 14, 48 + i * 18, 30 + i * 14], INK, 2);
      poly(g, [48 + i * 18, 27 + i * 14, 53 + i * 18, 30 + i * 14, 48 + i * 18, 33 + i * 14]);
      ink(g, '#d94a4a', 1.2);
    }
  }
}

function glue(g: Ctx, spent: boolean): void {
  ellipse(g, 48, FLOOR - 3, spent ? 24 : 34, 6);
  ink(g, spent ? '#c9c2a2' : '#f0e5a8', 1.8);
  if (!spent) {
    ellipse(g, 38, FLOOR - 5, 6, 1.6);
    g.fillStyle = '#fffbe0';
    g.fill();
  }
  rrect(g, 66, 34, 18, 16, 2);
  ink(g, '#e8dcc0', 1.6);
  g.fillStyle = INK;
  g.font = 'bold 7px sans-serif';
  g.fillText('WET', 68, 45);
  line(g, [75, 50, 75, FLOOR], INK, 2);
}

function blade(g: Ctx, spent: boolean): void {
  line(g, [48, 0, 48, 6], INK, 4);
  const angle = spent ? 0 : 0.5;
  g.save();
  g.translate(48, 4);
  g.rotate(angle);
  line(g, [0, 0, 0, 44], INK, 3.6);
  line(g, [0, 0, 0, 44], METAL, 1.6);
  g.beginPath();
  g.moveTo(-16, 44);
  g.quadraticCurveTo(0, 62, 16, 44);
  g.quadraticCurveTo(0, 50, -16, 44);
  ink(g, '#d6dde3');
  g.restore();
}

function spores(g: Ctx, spent: boolean): void {
  for (const [x, s] of [[30, 1], [52, 1.3], [70, 0.9]] as const) {
    rrect(g, x - 4 * s, FLOOR - 12 * s, 8 * s, 12 * s, 3);
    ink(g, '#efe0c6', 1.6);
    g.beginPath();
    g.ellipse(x, FLOOR - 12 * s, 11 * s, 8 * s, 0, Math.PI, 0);
    g.closePath();
    ink(g, '#b46acb', 1.8);
  }
  if (!spent) {
    for (const [x, y, r] of [[38, 30, 4], [50, 22, 5], [62, 32, 3.5], [44, 14, 3]] as const) {
      circle(g, x, y, r);
      g.fillStyle = 'rgba(210,160,230,0.7)';
      g.fill();
    }
  }
}

function mirror(g: Ctx, spent: boolean): void {
  rrect(g, 34, 10, 28, 52, 12);
  ink(g, GOLD);
  rrect(g, 39, 15, 18, 42, 8);
  ink(g, spent ? '#7d8a94' : '#bfe4f2', 1.4);
  if (!spent) line(g, [43, 22, 50, 15], '#ffffff', 2);
  rrect(g, 42, 60, 12, 10, 2);
  ink(g, WOOD, 1.6);
}

function boulder(g: Ctx, spent: boolean): void {
  poly(g, [8, FLOOR, 8, 40, 30, FLOOR]);
  ink(g, '#6d6070', 1.8);
  if (!spent) {
    circle(g, 18, 30, 13);
    ink(g, '#8d8494');
    line(g, [12, 26, 20, 30, 17, 37], shade('#8d8494', -0.3), 1.6);
  }
  line(g, [40, FLOOR - 2, 86, FLOOR - 2], '#5b4f5e', 2);
}

function flames(g: Ctx, spent: boolean): void {
  for (let i = 0; i < 3; i++) {
    const x = 26 + i * 22;
    rrect(g, x - 7, FLOOR - 6, 14, 7, 2);
    ink(g, '#4a4248', 1.6);
    if (!spent) {
      g.beginPath();
      g.moveTo(x - 7, FLOOR - 6);
      g.quadraticCurveTo(x - 9, FLOOR - 24, x, FLOOR - 36);
      g.quadraticCurveTo(x + 9, FLOOR - 22, x + 7, FLOOR - 6);
      g.closePath();
      ink(g, '#ff8a3a', 1.6);
      g.beginPath();
      g.moveTo(x - 3, FLOOR - 6);
      g.quadraticCurveTo(x - 3, FLOOR - 16, x, FLOOR - 22);
      g.quadraticCurveTo(x + 3, FLOOR - 15, x + 3, FLOOR - 6);
      g.fillStyle = '#ffe07a';
      g.fill();
    }
  }
}

function flood(g: Ctx, spent: boolean): void {
  line(g, [0, 14, 60, 14, 60, 26], INK, 8);
  line(g, [0, 14, 60, 14, 60, 26], '#7f8f9a', 5);
  circle(g, 60, 28, 5);
  ink(g, '#c94a4a', 1.8);
  if (!spent) {
    rrect(g, 4, FLOOR - 14, 88, 14, 3);
    g.fillStyle = 'rgba(90,170,220,0.65)';
    g.fill();
    line(g, [8, FLOOR - 14, 20, FLOOR - 17, 32, FLOOR - 14, 44, FLOOR - 17, 56, FLOOR - 14, 68, FLOOR - 17, 80, FLOOR - 14, 90, FLOOR - 16], '#d8f0ff', 1.6);
  }
}

function revolving(g: Ctx, spent: boolean): void {
  rrect(g, 24, 8, 48, 62, 4);
  ink(g, '#4a3f4f');
  rrect(g, 28, 12, 40, 56, 3);
  ink(g, spent ? '#3a3340' : '#8fb3c4', 1.6);
  line(g, [48, 12, 48, 68], INK, 3);
  line(g, [30, 40, 66, 40], INK, 2);
  g.beginPath();
  g.arc(48, 40, 22, -0.4, 0.4);
  g.strokeStyle = GOLD;
  g.lineWidth = 2;
  g.stroke();
}

function chestBait(g: Ctx, empty: boolean): void {
  poly(g, [28, 40, 68, 40, 70, 30, 26, 30]);
  ink(g, '#9a6532');
  rrect(g, 26, 42, 44, 26, 3);
  ink(g, '#9a6532');
  rrect(g, 26, 42, 44, 6, 1);
  ink(g, GOLD, 1.6);
  rrect(g, 44, 49, 8, 9, 1.5);
  ink(g, GOLD, 1.6);
  if (!empty) {
    for (const [x, y] of [[36, 36], [48, 32], [60, 36], [42, 28], [55, 29]] as const) {
      circle(g, x, y, 4);
      ink(g, GOLD, 1.4);
    }
  }
}

function idol(g: Ctx, empty: boolean): void {
  rrect(g, 32, 46, 32, 24, 2);
  ink(g, '#8d8494');
  rrect(g, 28, 42, 40, 6, 2);
  ink(g, '#a69eac', 1.6);
  if (!empty) {
    rrect(g, 40, 18, 16, 24, 6);
    ink(g, GOLD);
    circle(g, 48, 16, 7);
    ink(g, GOLD);
    circle(g, 45.5, 15, 1.2);
    circle(g, 50.5, 15, 1.2);
    g.fillStyle = INK;
    g.fill();
  }
}

function lair(g: Ctx, level: number): void {
  // A bed, a rug and a picture: home.
  ellipse(g, 48, FLOOR - 2, 40, 6);
  ink(g, '#a8453c', 1.6);
  rrect(g, 56, 44, 34, 18, 4);
  ink(g, '#6e5a8a');
  rrect(g, 58, 40, 12, 10, 4);
  ink(g, '#efe6d0', 1.6);
  rrect(g, 54, 58, 38, 8, 2);
  ink(g, WOOD, 1.6);
  rrect(g, 14, 14, 20, 16, 2);
  ink(g, GOLD, 1.6);
  rrect(g, 17, 17, 14, 10, 1);
  g.fillStyle = '#7fb0c8';
  g.fill();
  if (level > 2) {
    rrect(g, 6, 40, 14, 26, 2);
    ink(g, WOOD, 1.6);
    circle(g, 13, 37, 5);
    ink(g, '#7fb04f', 1.4);
  }
}

function shopCounter(g: Ctx, level: number): void {
  rrect(g, 10, 6, 76, 10, 2);
  ink(g, '#d9534f');
  for (let i = 0; i < 6; i++) {
    poly(g, [10 + i * 12.6, 16, 22.6 + i * 12.6, 16, 16.3 + i * 12.6, 23]);
    ink(g, i % 2 ? '#d9534f' : '#fff4de', 1.2);
  }
  rrect(g, 14, 26, 68, 4, 1);
  ink(g, WOOD, 1.4);
  for (let i = 0; i < Math.min(5, 2 + level); i++) {
    rrect(g, 18 + i * 13, 30 - 12, 8, 12, 2);
    ink(g, ['#c94a4a', '#4a8ac9', '#c9a94a', '#6ab04a', '#a04ac9'][i]!, 1.2);
  }
  rrect(g, 12, 44, 72, 26, 3);
  ink(g, '#a8784a');
  rrect(g, 12, 42, 72, 5, 2);
  ink(g, '#c99a64', 1.6);
  g.fillStyle = INK;
  g.font = 'bold 9px sans-serif';
  g.fillText('SHOP', 36, 61);
}

function sign(g: Ctx): void {
  line(g, [48, 22, 48, FLOOR], INK, 5);
  line(g, [48, 22, 48, FLOOR], WOOD, 3);
  poly(g, [22, 20, 70, 20, 78, 27, 70, 34, 22, 34]);
  ink(g, '#e8d2a0');
  g.fillStyle = INK;
  g.font = 'bold 8px sans-serif';
  g.fillText('LOOT →', 30, 30);
}

function fountain(g: Ctx): void {
  ellipse(g, 48, FLOOR - 8, 32, 9);
  ink(g, '#a69eac');
  ellipse(g, 48, FLOOR - 10, 26, 5);
  g.fillStyle = '#7fc4e8';
  g.fill();
  rrect(g, 44, 26, 8, 36, 2);
  ink(g, '#a69eac', 1.6);
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(48, 26);
    g.quadraticCurveTo(48 + s * 16, 14, 48 + s * 22, FLOOR - 12);
    g.strokeStyle = '#9fd8ff';
    g.lineWidth = 2.4;
    g.stroke();
  }
}

function pipe(g: Ctx): void {
  line(g, [0, 24, 70, 24, 70, FLOOR], INK, 12);
  line(g, [0, 24, 70, 24, 70, FLOOR], '#b06a3a', 8);
  for (const x of [20, 46]) {
    rrect(g, x, 18, 6, 12, 1);
    ink(g, '#8a4f2a', 1.4);
  }
  for (const x of [30, 50]) {
    g.beginPath();
    g.moveTo(x, 14);
    g.quadraticCurveTo(x - 4, 8, x, 2);
    g.strokeStyle = 'rgba(255,255,255,0.6)';
    g.lineWidth = 2;
    g.stroke();
  }
}

function breakroom(g: Ctx): void {
  rrect(g, 20, 44, 50, 6, 2);
  ink(g, WOOD);
  line(g, [26, 50, 26, FLOOR], INK, 3);
  line(g, [64, 50, 64, FLOOR], INK, 3);
  rrect(g, 34, 30, 12, 14, 3);
  ink(g, '#e8e2d0', 1.6);
  g.beginPath();
  g.arc(48, 37, 3.5, -1.2, 1.2);
  g.strokeStyle = INK;
  g.lineWidth = 1.6;
  g.stroke();
  rrect(g, 52, 36, 10, 8, 2);
  ink(g, '#d94a4a', 1.4);
  rrect(g, 72, 30, 18, 40, 3);
  ink(g, '#d8e0e6');
}

function photo(g: Ctx): void {
  rrect(g, 26, 10, 44, 58, 3);
  ink(g, '#e8d2a0');
  circle(g, 48, 30, 9);
  g.fillStyle = '#5a4a6a';
  g.fill();
  rrect(g, 36, 38, 24, 22, 4);
  g.fillStyle = '#5a4a6a';
  g.fill();
  g.fillStyle = INK;
  g.font = 'bold 7px sans-serif';
  g.fillText('I SURVIVED', 28, 66);
}

function vending(g: Ctx): void {
  rrect(g, 28, 8, 40, 62, 4);
  ink(g, '#c94a4a');
  rrect(g, 32, 12, 24, 40, 2);
  ink(g, '#cfe8f0', 1.6);
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      rrect(g, 34 + c * 7.5, 15 + r * 12, 5, 8, 1.5);
      ink(g, ['#c94a4a', '#4a8ac9', '#6ab04a'][(r + c) % 3]!, 1);
    }
  }
  rrect(g, 58, 20, 6, 14, 1);
  ink(g, '#ddd', 1.2);
}

function curtains(g: Ctx): void {
  line(g, [8, 8, 88, 8], INK, 4);
  for (const s of [-1, 1]) {
    g.beginPath();
    const x0 = s < 0 ? 10 : 86;
    g.moveTo(x0, 8);
    g.lineTo(48 + s * 8, 8);
    g.quadraticCurveTo(48 + s * 14, 40, 48 + s * 24, FLOOR);
    g.lineTo(x0, FLOOR);
    g.closePath();
    ink(g, '#5a2a4a');
  }
}

function boiler(g: Ctx): void {
  rrect(g, 24, 14, 48, 56, 10);
  ink(g, '#7d5a48');
  circle(g, 48, 34, 9);
  ink(g, '#e8e2d0', 1.6);
  line(g, [48, 34, 53, 29], '#c94a4a', 1.6);
  rrect(g, 36, 52, 24, 10, 2);
  ink(g, '#ff9448', 1.6);
  line(g, [72, 24, 88, 24, 88, 4], INK, 6);
  line(g, [72, 24, 88, 24, 88, 4], '#9aa4ad', 3.4);
}

function toll(g: Ctx): void {
  rrect(g, 62, 24, 24, 46, 3);
  ink(g, '#d9c08a');
  rrect(g, 66, 30, 16, 12, 2);
  ink(g, '#9fd0e8', 1.4);
  line(g, [10, 44, 62, 44], INK, 6);
  for (let i = 0; i < 5; i++) line(g, [12 + i * 10, 44, 20 + i * 10, 44], i % 2 ? '#fff' : '#d94a4a', 3.4);
  g.fillStyle = INK;
  g.font = 'bold 8px sans-serif';
  g.fillText('5g', 66, 62);
}

function statue(g: Ctx): void {
  rrect(g, 30, 52, 36, 18, 2);
  ink(g, '#a69eac');
  rrect(g, 40, 22, 16, 30, 5);
  ink(g, '#cfc8d4');
  circle(g, 48, 16, 8);
  ink(g, '#cfc8d4');
  line(g, [56, 28, 66, 14], INK, 5);
  line(g, [56, 28, 66, 14], '#cfc8d4', 3);
  g.fillStyle = INK;
  g.font = 'bold 6px sans-serif';
  g.fillText('YOU', 42, 64);
}

function generic(g: Ctx, kind: FixtureKind): void {
  rrect(g, 30, 30, 36, 38, 4);
  ink(g, kind === 'trap' ? '#8d4a4a' : kind === 'bait' ? GOLD : '#7a8a9a');
  g.fillStyle = INK;
  g.font = 'bold 18px sans-serif';
  g.fillText('?', 42, 56);
}

const DRAW: Record<string, (g: Ctx, state: { spent: boolean; level: number }) => void> = {
  spikes: (g, s) => spikes(g, s.spent),
  darts: (g, s) => darts(g, s.spent),
  glue: (g, s) => glue(g, s.spent),
  blade: (g, s) => blade(g, s.spent),
  spores: (g, s) => spores(g, s.spent),
  mirror: (g, s) => mirror(g, s.spent),
  boulder: (g, s) => boulder(g, s.spent),
  flames: (g, s) => flames(g, s.spent),
  flood: (g, s) => flood(g, s.spent),
  revolving: (g, s) => revolving(g, s.spent),
  chest: (g, s) => chestBait(g, s.spent),
  idol: (g, s) => idol(g, s.spent),
  lair: (g, s) => lair(g, s.level),
  shop: (g, s) => shopCounter(g, s.level),
  sign,
  fountain,
  pipe,
  breakroom,
  photo,
  vending,
  curtains,
  boiler,
  toll,
  statue,
};

/** A fixture as it looks right now: `spent` means fired (traps) or emptied (bait). */
export function drawFixture(id: string, kind: FixtureKind, spent: boolean, level = 1): HTMLCanvasElement {
  const { c, g } = canvas(FW, FH);
  const draw = DRAW[id];
  if (draw) draw(g, { spent, level });
  else generic(g, kind);
  return c;
}

// ---------------------------------------------------------------------------------------------
// Shop items
// ---------------------------------------------------------------------------------------------

export function drawItem(shape: string, main: string, alt: string): HTMLCanvasElement {
  const { c, g } = canvas(32, 32);
  switch (shape) {
    case 'sword':
      line(g, [8, 24, 24, 8], INK, 5);
      line(g, [8, 24, 24, 8], main, 3);
      line(g, [7, 17, 15, 25], INK, 3.4);
      line(g, [4, 28, 8, 24], alt, 3);
      break;
    case 'axe':
      line(g, [8, 26, 22, 8], INK, 4.4);
      line(g, [8, 26, 22, 8], WOOD, 2.4);
      g.beginPath();
      g.moveTo(18, 6);
      g.quadraticCurveTo(30, 6, 27, 17);
      g.lineTo(20, 12);
      g.closePath();
      ink(g, main, 1.6);
      break;
    case 'polearm':
      line(g, [6, 28, 24, 6], INK, 4.4);
      line(g, [6, 28, 24, 6], WOOD, 2.2);
      poly(g, [22, 4, 29, 3, 27, 10, 20, 12]);
      ink(g, main, 1.6);
      break;
    case 'pan':
      circle(g, 18, 14, 9);
      ink(g, main);
      line(g, [10, 20, 3, 27], INK, 4);
      line(g, [10, 20, 3, 27], alt, 2);
      break;
    case 'vest':
      poly(g, [9, 6, 14, 6, 16, 9, 18, 6, 23, 6, 26, 12, 24, 27, 8, 27, 6, 12]);
      ink(g, main);
      line(g, [16, 10, 16, 26], alt, 1.6);
      break;
    case 'plate':
      rrect(g, 7, 6, 18, 21, 5);
      ink(g, main);
      line(g, [9, 13, 23, 13], alt, 2);
      line(g, [16, 7, 16, 26], alt, 1.4);
      break;
    case 'foot':
      ellipse(g, 16, 18, 6, 9, 0.3);
      ink(g, main);
      line(g, [18, 9, 21, 4], INK, 3);
      break;
    case 'ring':
      circle(g, 16, 18, 8);
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.stroke();
      g.strokeStyle = main;
      g.lineWidth = 3;
      g.stroke();
      circle(g, 16, 9, 3.5);
      ink(g, alt, 1.4);
      break;
    case 'amulet':
      g.beginPath();
      g.arc(16, 10, 9, 0.2, Math.PI - 0.2, true);
      g.strokeStyle = INK;
      g.lineWidth = 1.4;
      g.stroke();
      circle(g, 16, 21, 6);
      ink(g, main);
      circle(g, 16, 21, 2.4);
      g.fillStyle = alt;
      g.fill();
      break;
    case 'potion':
      rrect(g, 13, 4, 6, 7, 1);
      ink(g, alt, 1.4);
      g.beginPath();
      g.moveTo(13, 10);
      g.lineTo(19, 10);
      g.quadraticCurveTo(27, 16, 25, 23);
      g.quadraticCurveTo(16, 31, 7, 23);
      g.quadraticCurveTo(5, 16, 13, 10);
      ink(g, main);
      circle(g, 12, 18, 2);
      g.fillStyle = 'rgba(255,255,255,0.7)';
      g.fill();
      break;
    case 'pole':
      line(g, [4, 28, 28, 4], INK, 4.4);
      line(g, [4, 28, 28, 4], main, 2.4);
      break;
    case 'bomb':
      circle(g, 15, 19, 9);
      ink(g, main);
      line(g, [20, 11, 25, 5], INK, 2);
      circle(g, 26, 4, 2.2);
      g.fillStyle = '#ff9448';
      g.fill();
      break;
    case 'scroll':
      rrect(g, 6, 7, 20, 18, 3);
      ink(g, main);
      for (let i = 0; i < 3; i++) line(g, [10, 12 + i * 4, 22, 12 + i * 4], alt, 1.2);
      break;
    default:
      circle(g, 16, 16, 9);
      ink(g, main);
  }
  return cutOut(c, 1.5);
}
