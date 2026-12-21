/**
 * Heroes and tenants, drawn from the `art` descriptions in src/data. A new tenant with a new colour
 * scheme needs no drawing code; a new body shape needs one function here.
 */
import type { CreatureArt } from '../../data/types';
import { INK, canvas, circle, cutOut, ellipse, ink, line, poly, rrect, shade, type Ctx } from './draw';

/** Logical size of a creature canvas. Feet stand at FEET. */
export const CW = 64;
export const CH = 72;
export const FEET = 66;

/** Where the face is, so hats, eyes and beards can find it. */
interface Head {
  x: number;
  y: number;
  r: number;
}

function eyes(g: Ctx, art: CreatureArt, h: Head): void {
  const kind = art.eyes ?? 'dots';
  const dx = h.r * 0.38;
  const y = h.y + h.r * 0.05;
  const dot = (x: number, yy: number, r: number, c: string): void => {
    circle(g, x, yy, r);
    g.fillStyle = c;
    g.fill();
  };
  switch (kind) {
    case 'dots':
      dot(h.x - dx, y, 1.7, INK);
      dot(h.x + dx, y, 1.7, INK);
      break;
    case 'angry':
      dot(h.x - dx, y + 0.5, 1.7, INK);
      dot(h.x + dx, y + 0.5, 1.7, INK);
      line(g, [h.x - dx - 3, y - 4, h.x - dx + 2, y - 2], INK, 1.8);
      line(g, [h.x + dx + 3, y - 4, h.x + dx - 2, y - 2], INK, 1.8);
      break;
    case 'sleepy':
      line(g, [h.x - dx - 2.2, y, h.x - dx + 2.2, y], INK, 1.8);
      line(g, [h.x + dx - 2.2, y, h.x + dx + 2.2, y], INK, 1.8);
      break;
    case 'glow':
      g.shadowColor = '#ffe680';
      g.shadowBlur = 6;
      dot(h.x - dx, y, 2.2, '#fff3a0');
      dot(h.x + dx, y, 2.2, '#fff3a0');
      g.shadowBlur = 0;
      break;
    case 'many':
      for (const [ox, oy] of [[-4, -1], [-1.3, -2.5], [1.3, -2.5], [4, -1], [-2.5, 1.8], [2.5, 1.8]] as const) dot(h.x + ox, y + oy, 1.2, '#ff5a6e');
      break;
    case 'visor':
      rrect(g, h.x - h.r * 0.7, y - 1.8, h.r * 1.4, 3.6, 1.5);
      g.fillStyle = INK;
      g.fill();
      break;
  }
}

function hat(g: Ctx, art: CreatureArt, h: Head): void {
  const c = art.hatColor ?? shade(art.main, -0.2);
  const { x, y, r } = h;
  switch (art.hat) {
    case 'helm':
      g.beginPath();
      g.arc(x, y + 1, r + 1.5, Math.PI, 0);
      g.lineTo(x + r + 1.5, y + 3);
      g.lineTo(x - r - 1.5, y + 3);
      g.closePath();
      ink(g, c);
      line(g, [x, y - r - 1, x, y - r - 5], INK, 2);
      break;
    case 'horns':
      for (const s of [-1, 1]) {
        g.beginPath();
        g.moveTo(x + s * r * 0.6, y - r * 0.6);
        g.quadraticCurveTo(x + s * (r + 7), y - r - 2, x + s * (r + 5), y - r - 9);
        g.quadraticCurveTo(x + s * (r + 2), y - r - 1, x + s * r * 0.2, y - r * 0.8);
        g.closePath();
        ink(g, c, 1.8);
      }
      break;
    case 'hood':
      g.beginPath();
      g.arc(x, y, r + 3, Math.PI * 0.95, Math.PI * 0.05);
      g.lineTo(x + r + 2, y + r);
      g.lineTo(x + r - 2, y + 2);
      g.arc(x, y + 1, r - 1, -0.1, Math.PI + 0.1, true);
      g.lineTo(x - r - 2, y + r);
      g.closePath();
      ink(g, c);
      break;
    case 'wizard':
      poly(g, [x - r - 5, y - r * 0.45, x + r + 5, y - r * 0.45, x + 6, y - r - 4, x + 3, y - r - 18, x - 4, y - r - 4]);
      ink(g, c);
      circle(g, x + 2, y - r - 6, 1.6);
      g.fillStyle = '#ffe680';
      g.fill();
      break;
    case 'mitre':
      poly(g, [x - r + 1, y - r * 0.5, x + r - 1, y - r * 0.5, x + r - 3, y - r - 9, x, y - r - 15, x - r + 3, y - r - 9]);
      ink(g, c);
      line(g, [x, y - r - 12, x, y - r * 0.6], '#c9a94f', 2);
      break;
    case 'feather':
      g.beginPath();
      g.arc(x, y - r * 0.35, r + 0.5, Math.PI, 0);
      g.closePath();
      ink(g, c);
      g.beginPath();
      g.moveTo(x + r * 0.4, y - r);
      g.quadraticCurveTo(x + r + 10, y - r - 10, x + r + 2, y - r - 14);
      g.quadraticCurveTo(x + r * 0.6, y - r - 6, x + r * 0.4, y - r);
      ink(g, '#e8d8a8', 1.6);
      break;
    case 'band':
      rrect(g, x - r, y - r * 0.55, r * 2, 3.5, 1.5);
      ink(g, c, 1.6);
      break;
    case 'crown':
      poly(g, [x - r + 1, y - r * 0.55, x + r - 1, y - r * 0.55, x + r, y - r - 7, x + r * 0.45, y - r - 2, x, y - r - 9, x - r * 0.45, y - r - 2, x - r, y - r - 7]);
      ink(g, c, 1.8);
      circle(g, x, y - r - 3, 1.4);
      g.fillStyle = '#e04a5a';
      g.fill();
      break;
    case 'tricorn':
      poly(g, [x - r - 6, y - r * 0.4, x + r + 6, y - r * 0.4, x + r * 0.6, y - r - 6, x, y - r - 2, x - r * 0.6, y - r - 6]);
      ink(g, c);
      break;
    case 'explorer':
      ellipse(g, x, y - r * 0.45, r + 6, 3);
      ink(g, c, 1.8);
      g.beginPath();
      g.arc(x, y - r * 0.5, r - 1, Math.PI, 0);
      g.closePath();
      ink(g, c, 1.8);
      break;
    case 'cap':
      g.beginPath();
      g.arc(x, y - r * 0.35, r, Math.PI, 0);
      g.lineTo(x + r + 6, y - r * 0.35);
      g.lineTo(x + r + 6, y - r * 0.1);
      g.lineTo(x - r, y - r * 0.1);
      g.closePath();
      ink(g, c, 1.8);
      break;
    case 'hardhat':
      g.beginPath();
      g.arc(x, y - r * 0.3, r + 0.5, Math.PI, 0);
      g.closePath();
      ink(g, c);
      rrect(g, x - r - 3, y - r * 0.4, r * 2 + 6, 3, 1.5);
      ink(g, c, 1.6);
      break;
    case 'hair':
      g.beginPath();
      g.arc(x, y - 1, r + 1, Math.PI * 0.95, Math.PI * 0.05);
      g.quadraticCurveTo(x + r * 0.3, y - r * 0.6, x - r * 0.2, y - r * 0.2);
      g.quadraticCurveTo(x - r * 0.7, y - r * 0.4, x - r - 1, y + 1);
      g.closePath();
      ink(g, c, 1.8);
      break;
    case 'laurel':
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          ellipse(g, x + s * (r - 2 - i * 3), y - r * 0.55 - i * 1.6, 2.6, 1.4, s * (0.6 + i * 0.25));
          ink(g, '#7fb04f', 1.2);
        }
      }
      break;
    default:
      break;
  }
}

/** Something in the right hand. `x, y` is the hand. */
function held(g: Ctx, art: CreatureArt, x: number, y: number): void {
  const metal = '#c9d2da';
  const wood = '#8a6238';
  switch (art.held) {
    case 'sword':
      line(g, [x, y + 3, x, y - 20], INK, 4.6);
      line(g, [x, y + 3, x, y - 20], metal, 2.4);
      line(g, [x - 4, y - 1, x + 4, y - 1], INK, 3.4);
      break;
    case 'dagger':
      line(g, [x, y + 2, x, y - 10], INK, 4.2);
      line(g, [x, y + 2, x, y - 10], metal, 2);
      break;
    case 'axe':
      line(g, [x, y + 6, x, y - 18], INK, 4.4);
      line(g, [x, y + 6, x, y - 18], wood, 2.2);
      g.beginPath();
      g.moveTo(x, y - 17);
      g.quadraticCurveTo(x + 11, y - 18, x + 9, y - 8);
      g.lineTo(x, y - 11);
      g.closePath();
      ink(g, metal, 1.8);
      break;
    case 'staff':
      line(g, [x, y + 10, x, y - 22], INK, 4.4);
      line(g, [x, y + 10, x, y - 22], wood, 2.2);
      circle(g, x, y - 24, 3.6);
      ink(g, '#9fd8ff', 1.8);
      break;
    case 'mace':
      line(g, [x, y + 4, x, y - 13], INK, 4.4);
      line(g, [x, y + 4, x, y - 13], wood, 2.2);
      circle(g, x, y - 15, 4.4);
      ink(g, metal, 1.8);
      break;
    case 'bow':
      g.beginPath();
      g.arc(x - 3, y - 5, 12, -1.2, 1.2);
      g.strokeStyle = INK;
      g.lineWidth = 4;
      g.stroke();
      g.strokeStyle = wood;
      g.lineWidth = 2;
      g.stroke();
      line(g, [x + 1.3, y - 16, x + 1.3, y + 6], '#efe6d0', 1);
      break;
    case 'lute':
      ellipse(g, x + 2, y - 2, 5.5, 7, 0.4);
      ink(g, '#c98a3c', 1.8);
      line(g, [x - 1, y - 7, x - 6, y - 18], INK, 3.4);
      line(g, [x - 1, y - 7, x - 6, y - 18], wood, 1.6);
      break;
    case 'shovel':
      line(g, [x, y + 6, x, y - 18], INK, 4.4);
      line(g, [x, y + 6, x, y - 18], wood, 2.2);
      g.beginPath();
      g.moveTo(x - 4.5, y - 18);
      g.lineTo(x + 4.5, y - 18);
      g.lineTo(x + 3.5, y - 27);
      g.quadraticCurveTo(x, y - 30, x - 3.5, y - 27);
      g.closePath();
      ink(g, metal, 1.8);
      break;
    case 'spoon':
      line(g, [x, y + 4, x, y - 14], INK, 4.2);
      line(g, [x, y + 4, x, y - 14], '#e0e0e0', 2);
      ellipse(g, x, y - 18, 4, 5.5);
      ink(g, '#e8e8e8', 1.8);
      break;
    case 'wrench':
      line(g, [x, y + 4, x, y - 12], INK, 4.6);
      line(g, [x, y + 4, x, y - 12], metal, 2.4);
      g.beginPath();
      g.arc(x, y - 15, 4.5, 0.6, Math.PI * 2 - 0.6 + Math.PI);
      g.strokeStyle = INK;
      g.lineWidth = 4.4;
      g.stroke();
      g.strokeStyle = metal;
      g.lineWidth = 2.2;
      g.stroke();
      break;
    case 'fork':
      line(g, [x, y + 8, x, y - 16], INK, 4.2);
      line(g, [x, y + 8, x, y - 16], '#6b4a2e', 2);
      for (const dx of [-4, 0, 4]) line(g, [x + dx, y - 16, x + dx, y - 24], INK, 2.2);
      line(g, [x - 4, y - 16, x + 4, y - 16], INK, 2.2);
      break;
    case 'clipboard':
      rrect(g, x - 5, y - 12, 10, 13, 1.5);
      ink(g, '#c9a06a', 1.8);
      rrect(g, x - 3.5, y - 10, 7, 9, 0.5);
      g.fillStyle = '#fff';
      g.fill();
      line(g, [x - 2, y - 7, x + 2, y - 7], '#888', 0.8);
      line(g, [x - 2, y - 4.5, x + 2, y - 4.5], '#888', 0.8);
      break;
    case 'skull':
      circle(g, x, y - 5, 5);
      ink(g, '#efe8d4', 1.8);
      circle(g, x - 1.8, y - 5, 1);
      circle(g, x + 1.8, y - 5, 1);
      g.fillStyle = INK;
      g.fill();
      break;
    case 'hook':
      g.beginPath();
      g.arc(x + 2, y - 6, 4.5, Math.PI * 0.9, Math.PI * 0.2, true);
      g.strokeStyle = INK;
      g.lineWidth = 4;
      g.stroke();
      g.strokeStyle = metal;
      g.lineWidth = 2;
      g.stroke();
      break;
    case 'stopwatch':
      circle(g, x, y - 4, 5);
      ink(g, '#f0e6c8', 1.8);
      line(g, [x, y - 4, x + 2.5, y - 6], INK, 1.2);
      break;
    default:
      break;
  }
}

function behind(g: Ctx, art: CreatureArt, top: number, bottom: number, left: number, right: number): void {
  const ex = art.extras ?? [];
  if (ex.includes('wings')) {
    for (const s of [-1, 1]) {
      const bx = s < 0 ? left + 4 : right - 4;
      g.beginPath();
      g.moveTo(bx, top + 6);
      g.lineTo(bx + s * 18, top - 4);
      g.lineTo(bx + s * 15, top + 6);
      g.lineTo(bx + s * 19, top + 12);
      g.lineTo(bx + s * 12, top + 14);
      g.closePath();
      ink(g, shade(art.alt, -0.15), 1.8);
    }
  }
  if (ex.includes('cape')) {
    poly(g, [left + 1, top + 1, right - 1, top + 1, right + 4, bottom + 1, left - 4, bottom + 1]);
    ink(g, art.alt);
  }
  if (ex.includes('backpack')) {
    rrect(g, left - 6, top + 3, 9, 15, 3);
    ink(g, '#9a7448', 1.8);
  }
}

function front(g: Ctx, art: CreatureArt, h: Head, chestY: number): void {
  const ex = art.extras ?? [];
  if (ex.includes('beard')) {
    g.beginPath();
    g.moveTo(h.x - h.r * 0.75, h.y + h.r * 0.25);
    g.quadraticCurveTo(h.x, h.y + h.r * 2.2, h.x + h.r * 0.75, h.y + h.r * 0.25);
    g.quadraticCurveTo(h.x, h.y + h.r * 0.9, h.x - h.r * 0.75, h.y + h.r * 0.25);
    ink(g, art.hatColor && art.hat === 'wizard' ? '#e8e8e8' : shade(art.alt, 0.1), 1.6);
  }
  if (ex.includes('fangs')) {
    for (const s of [-1, 1]) {
      poly(g, [h.x + s * 2.5 - 1.3, h.y + h.r * 0.45, h.x + s * 2.5 + 1.3, h.y + h.r * 0.45, h.x + s * 2.5, h.y + h.r * 0.45 + 3.2]);
      g.fillStyle = '#fff';
      g.fill();
    }
  }
  if (ex.includes('monocle')) {
    circle(g, h.x + h.r * 0.38, h.y, 2.8);
    g.strokeStyle = '#e0b23e';
    g.lineWidth = 1.2;
    g.stroke();
  }
  if (ex.includes('bowtie')) {
    poly(g, [h.x - 4, chestY - 2, h.x, chestY, h.x - 4, chestY + 2]);
    ink(g, '#d93a4a', 1.2);
    poly(g, [h.x + 4, chestY - 2, h.x, chestY, h.x + 4, chestY + 2]);
    ink(g, '#d93a4a', 1.2);
  }
  if (ex.includes('tie')) {
    poly(g, [h.x - 1.5, chestY, h.x + 1.5, chestY, h.x + 2, chestY + 8, h.x, chestY + 10, h.x - 2, chestY + 8]);
    ink(g, '#c23b3b', 1.2);
  }
  if (ex.includes('flames')) {
    for (const [dx, s] of [[-7, 0.8], [0, 1.1], [7, 0.8]] as const) {
      g.beginPath();
      g.moveTo(h.x + dx - 3 * s, h.y - h.r + 2);
      g.quadraticCurveTo(h.x + dx - 2 * s, h.y - h.r - 9 * s, h.x + dx, h.y - h.r - 12 * s);
      g.quadraticCurveTo(h.x + dx + 3 * s, h.y - h.r - 6 * s, h.x + dx + 3 * s, h.y - h.r + 2);
      g.closePath();
      ink(g, '#ff9448', 1.4);
    }
  }
}

function shield(g: Ctx, x: number, y: number): void {
  g.beginPath();
  g.moveTo(x - 6, y - 7);
  g.lineTo(x + 6, y - 7);
  g.lineTo(x + 6, y);
  g.quadraticCurveTo(x, y + 9, x - 6, y);
  g.closePath();
  ink(g, '#b9c8d6');
  line(g, [x, y - 6, x, y + 4], '#4c6484', 2);
}

// ---------------------------------------------------------------------------------------------
// Bodies
// ---------------------------------------------------------------------------------------------

function legs(g: Ctx, art: CreatureArt, top: number, spread: number, width = 5): void {
  for (const s of [-1, 1]) {
    rrect(g, 32 + s * spread - width / 2, top, width, FEET - top, 2);
    ink(g, shade(art.alt, -0.1), 1.8);
  }
}

function person(g: Ctx, art: CreatureArt, stout: boolean): void {
  const w = stout ? 26 : 20;
  const top = stout ? 33 : 31;
  const bottom = stout ? 55 : 53;
  const left = 32 - w / 2;
  const right = 32 + w / 2;
  const head: Head = { x: 32, y: top - 9, r: stout ? 10 : 9.5 };
  behind(g, art, top, bottom, left, right);
  legs(g, art, bottom - 3, stout ? 6 : 4.5);
  // Arms
  rrect(g, left - 4, top + 2, 6, 15, 3);
  ink(g, shade(art.main, -0.12), 1.8);
  rrect(g, right - 2, top + 2, 6, 15, 3);
  ink(g, shade(art.main, -0.12), 1.8);
  rrect(g, left, top, w, bottom - top, stout ? 8 : 6);
  ink(g, art.main);
  rrect(g, left + 1, bottom - 8, w - 2, 3.5, 1);
  g.fillStyle = art.alt;
  g.fill();
  circle(g, head.x, head.y, head.r);
  ink(g, art.skin);
  eyes(g, art, head);
  hat(g, art, head);
  front(g, art, head, top + 3);
  if (art.extras?.includes('shield')) shield(g, left - 1, top + 12);
  held(g, art, right + 1, top + 15);
}

function small(g: Ctx, art: CreatureArt): void {
  const head: Head = { x: 32, y: 33, r: 11 };
  legs(g, art, 56, 4, 4.5);
  behind(g, art, 43, 58, 25, 39);
  rrect(g, 25, 43, 14, 15, 5);
  ink(g, art.main);
  // Ears
  for (const s of [-1, 1]) {
    poly(g, [32 + s * 8, 29, 32 + s * 19, 24, 32 + s * 10, 36]);
    ink(g, art.skin, 1.8);
  }
  circle(g, head.x, head.y, head.r);
  ink(g, art.skin);
  eyes(g, art, head);
  hat(g, art, head);
  front(g, art, head, 46);
  held(g, art, 42, 52);
}

function blob(g: Ctx, art: CreatureArt): void {
  g.beginPath();
  g.moveTo(12, FEET);
  g.bezierCurveTo(10, 40, 22, 30, 32, 30);
  g.bezierCurveTo(42, 30, 54, 40, 52, FEET);
  g.closePath();
  g.globalAlpha = 0.92;
  ink(g, art.main);
  g.globalAlpha = 1;
  ellipse(g, 24, 39, 4, 2.5, -0.5);
  g.fillStyle = art.skin;
  g.fill();
  eyes(g, art, { x: 32, y: 48, r: 10 });
  front(g, art, { x: 32, y: 48, r: 10 }, 58);
}

function rat(g: Ctx, art: CreatureArt): void {
  g.beginPath();
  g.moveTo(16, 60);
  g.bezierCurveTo(2, 58, 4, 44, 12, 46);
  g.strokeStyle = INK;
  g.lineWidth = 3.4;
  g.stroke();
  g.strokeStyle = art.skin;
  g.lineWidth = 1.6;
  g.stroke();
  for (const fx of [22, 38]) {
    rrect(g, fx, 60, 5, 6, 2);
    ink(g, art.skin, 1.4);
  }
  ellipse(g, 30, 54, 16, 10);
  ink(g, art.main);
  circle(g, 46, 49, 8);
  ink(g, art.main);
  circle(g, 42, 41, 4);
  ink(g, art.skin, 1.6);
  circle(g, 54, 50, 2);
  g.fillStyle = art.skin;
  g.fill();
  eyes(g, art, { x: 48, y: 47, r: 6 });
  front(g, art, { x: 40, y: 50, r: 7 }, 58);
}

function spider(g: Ctx, art: CreatureArt): void {
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const y0 = 46 + i * 3;
      line(g, [32 + s * 8, y0, 32 + s * (18 + i * 2), y0 - 10 + i * 2, 32 + s * (24 + i), FEET], INK, 3.2);
      line(g, [32 + s * 8, y0, 32 + s * (18 + i * 2), y0 - 10 + i * 2, 32 + s * (24 + i), FEET], art.alt, 1.4);
    }
  }
  ellipse(g, 32, 50, 14, 11);
  ink(g, art.main);
  ellipse(g, 32, 46, 6, 3);
  g.fillStyle = shade(art.main, 0.2);
  g.fill();
  eyes(g, art, { x: 32, y: 51, r: 8 });
}

function mushroom(g: Ctx, art: CreatureArt): void {
  rrect(g, 24, 42, 16, FEET - 42, 6);
  ink(g, art.alt);
  g.beginPath();
  g.ellipse(32, 43, 21, 16, 0, Math.PI, 0);
  g.closePath();
  ink(g, art.main);
  for (const [x, y, r] of [[24, 35, 3], [35, 31, 2.6], [42, 38, 2.2]] as const) {
    circle(g, x, y, r);
    g.fillStyle = '#fff4e8';
    g.fill();
  }
  eyes(g, art, { x: 32, y: 52, r: 8 });
}

function bones(g: Ctx, art: CreatureArt): void {
  const head: Head = { x: 32, y: 22, r: 9.5 };
  behind(g, art, 32, 54, 23, 41);
  for (const s of [-1, 1]) line(g, [32 + s * 3, 52, 32 + s * 5, FEET], art.main, 3.4);
  line(g, [32, 31, 32, 52], INK, 4.4);
  line(g, [32, 31, 32, 52], art.main, 2.4);
  for (let i = 0; i < 4; i++) {
    const y = 34 + i * 4;
    g.beginPath();
    g.ellipse(32, y, 9 - i, 2, 0, 0, Math.PI);
    g.strokeStyle = INK;
    g.lineWidth = 3.6;
    g.stroke();
    g.strokeStyle = art.main;
    g.lineWidth = 1.8;
    g.stroke();
  }
  for (const s of [-1, 1]) line(g, [32 + s * 9, 33, 32 + s * 12, 44], art.main, 3);
  circle(g, head.x, head.y, head.r);
  ink(g, art.skin);
  rrect(g, head.x - 4, head.y + 5, 8, 4, 1);
  ink(g, art.skin, 1.4);
  eyes(g, art, head);
  hat(g, art, head);
  front(g, art, head, 34);
  held(g, art, 45, 44);
}

function ghost(g: Ctx, art: CreatureArt): void {
  g.beginPath();
  g.moveTo(14, FEET - 4);
  g.bezierCurveTo(12, 30, 20, 18, 32, 18);
  g.bezierCurveTo(44, 18, 52, 30, 50, FEET - 4);
  for (let i = 0; i < 4; i++) {
    const x0 = 50 - i * 9;
    g.quadraticCurveTo(x0 - 4.5, FEET + 2, x0 - 9, FEET - 4);
  }
  g.closePath();
  g.globalAlpha = 0.88;
  ink(g, art.main);
  g.globalAlpha = 1;
  const head: Head = { x: 32, y: 32, r: 10 };
  eyes(g, art, head);
  hat(g, art, { x: 32, y: 27, r: 12 });
  g.beginPath();
  g.ellipse(32, 42, 3, 4, 0, 0, Math.PI * 2);
  g.fillStyle = INK;
  g.fill();
}

function golem(g: Ctx, art: CreatureArt): void {
  for (const s of [-1, 1]) {
    rrect(g, 32 + s * 8 - 5, 54, 10, 12, 2);
    ink(g, shade(art.main, -0.15));
  }
  rrect(g, 15, 28, 34, 28, 4);
  ink(g, art.main);
  for (const s of [-1, 1]) {
    rrect(g, 32 + s * 21 - 5, 30, 10, 22, 3);
    ink(g, shade(art.main, -0.1));
  }
  line(g, [22, 36, 28, 42, 25, 50], art.alt, 2);
  line(g, [40, 34, 36, 41, 42, 47], art.alt, 2);
  rrect(g, 23, 13, 18, 16, 3);
  ink(g, art.skin);
  const head: Head = { x: 32, y: 21, r: 8 };
  eyes(g, art, head);
  front(g, art, head, 30);
}

function bull(g: Ctx, art: CreatureArt): void {
  legs(g, art, 52, 6, 6);
  rrect(g, 15, 30, 34, 26, 9);
  ink(g, art.main);
  for (const s of [-1, 1]) {
    rrect(g, 32 + s * 19 - 4, 32, 8, 17, 3);
    ink(g, shade(art.main, -0.1));
  }
  const head: Head = { x: 32, y: 22, r: 10 };
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(32 + s * 7, 16);
    g.quadraticCurveTo(32 + s * 20, 14, 32 + s * 18, 4);
    g.quadraticCurveTo(32 + s * 14, 12, 32 + s * 4, 13);
    g.closePath();
    ink(g, '#efe4c8', 1.8);
  }
  circle(g, head.x, head.y, head.r);
  ink(g, art.skin);
  ellipse(g, 32, 27, 6, 4);
  ink(g, shade(art.skin, 0.2), 1.6);
  eyes(g, { ...art }, { x: 32, y: 19, r: 9 });
  held(g, art, 51, 44);
}

function tentacle(g: Ctx, art: CreatureArt): void {
  for (let i = 0; i < 5; i++) {
    const x = 16 + i * 8;
    const bend = (i % 2 === 0 ? 1 : -1) * 5;
    g.beginPath();
    g.moveTo(x, 40);
    g.quadraticCurveTo(x + bend, 54, x - bend * 0.6, FEET);
    g.strokeStyle = INK;
    g.lineWidth = 7;
    g.stroke();
    g.strokeStyle = i % 2 ? art.skin : art.main;
    g.lineWidth = 4.4;
    g.stroke();
  }
  g.beginPath();
  g.ellipse(32, 34, 17, 15, 0, Math.PI, 0);
  g.lineTo(49, 42);
  g.quadraticCurveTo(32, 48, 15, 42);
  g.closePath();
  ink(g, art.main);
  for (const [x, y] of [[24, 26], [38, 24], [31, 20]] as const) {
    circle(g, x, y, 1.8);
    g.fillStyle = art.alt;
    g.fill();
  }
  eyes(g, art, { x: 32, y: 35, r: 10 });
}

function dragon(g: Ctx, art: CreatureArt): void {
  // Tail
  g.beginPath();
  g.moveTo(16, 56);
  g.quadraticCurveTo(2, 60, 4, 46);
  g.strokeStyle = INK;
  g.lineWidth = 6;
  g.stroke();
  g.strokeStyle = art.main;
  g.lineWidth = 3.6;
  g.stroke();
  // Wings
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(30 + s * 4, 40);
    g.lineTo(30 + s * 22, 18);
    g.lineTo(30 + s * 18, 30);
    g.lineTo(30 + s * 26, 34);
    g.lineTo(30 + s * 14, 42);
    g.closePath();
    ink(g, shade(art.main, -0.25), 1.8);
  }
  for (const fx of [22, 38]) {
    rrect(g, fx - 3, 54, 8, 12, 3);
    ink(g, shade(art.main, -0.1), 1.8);
  }
  ellipse(g, 30, 48, 16, 12);
  ink(g, art.main);
  ellipse(g, 30, 52, 9, 7);
  g.fillStyle = art.alt;
  g.fill();
  // Neck and head
  rrect(g, 36, 26, 9, 20, 4);
  ink(g, art.main, 1.8);
  ellipse(g, 46, 24, 10, 7);
  ink(g, art.skin);
  for (const s of [-1, 1]) {
    poly(g, [42 + s * 2, 18, 44 + s * 3, 10, 46 + s * 1, 18]);
    ink(g, art.alt, 1.4);
  }
  eyes(g, art, { x: 47, y: 22, r: 7 });
  front(g, art, { x: 47, y: 22, r: 7 }, 34);
}

function chest(g: Ctx, art: CreatureArt): void {
  // Lid, open
  poly(g, [16, 36, 48, 36, 50, 26, 14, 26]);
  ink(g, art.main);
  rrect(g, 14, 40, 36, 24, 3);
  ink(g, art.main);
  rrect(g, 14, 40, 36, 5, 1);
  ink(g, art.alt, 1.6);
  rrect(g, 29, 46, 6, 7, 1);
  ink(g, art.alt, 1.6);
  // Mouth
  poly(g, [17, 36, 47, 36, 47, 40, 17, 40]);
  g.fillStyle = '#3a1020';
  g.fill();
  for (let i = 0; i < 6; i++) {
    poly(g, [18 + i * 5, 36, 21 + i * 5, 36, 19.5 + i * 5, 39]);
    g.fillStyle = '#fff';
    g.fill();
  }
  g.beginPath();
  g.moveTo(30, 40);
  g.quadraticCurveTo(38, 50, 44, 46);
  g.strokeStyle = art.skin;
  g.lineWidth = 3.4;
  g.stroke();
  eyes(g, art, { x: 32, y: 31, r: 9 });
}

const BODIES: Record<CreatureArt['body'], (g: Ctx, art: CreatureArt) => void> = {
  person: (g, a) => person(g, a, false),
  stout: (g, a) => person(g, a, true),
  small,
  blob,
  rat,
  spider,
  mushroom,
  bones,
  ghost,
  golem,
  bull,
  tentacle,
  dragon,
  chest,
};

/** One creature, facing right, standing at (CW / 2, FEET) of a CW x CH canvas (scaled by art.size). */
export function drawCreature(art: CreatureArt): HTMLCanvasElement {
  const size = art.size ?? 1;
  const { c, g } = canvas(CW * size, CH * size);
  g.scale(size, size);
  BODIES[art.body](g, art);
  return cutOut(c);
}
