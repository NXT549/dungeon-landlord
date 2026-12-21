/**
 * Heroes and tenants, drawn from the `art` descriptions in src/data. A new tenant with a new colour
 * scheme needs no drawing code; a new body shape needs one function here.
 *
 * The proportions are chibi on purpose. On the map a hero is about 45 pixels tall, so the head, the
 * eyes and one signature detail per class have to carry the picture.
 */
import type { CreatureArt } from '../../data/types';
import { INK, canvas, cel, cutOut, dot, fill, limb, line, outline, pCircle, pEllipse, pPath, pPoly, pRect, shade, type Ctx } from './draw';

/** Logical size of a creature canvas. Feet stand at FEET. */
export const CW = 64;
export const CH = 72;
export const FEET = 66;

const METAL = '#cbd5de';
const WOOD = '#8a6238';
const GOLD = '#f2c14e';
const WHITE = '#ffffff';
const RED = '#d9483b';
const LEATHER = '#6b4a33';

/** Where the face is, so hats, eyes and beards can find it. */
interface Head {
  x: number;
  y: number;
  r: number;
}

type Extra = NonNullable<CreatureArt['extras']>[number];
const has = (art: CreatureArt, extra: Extra): boolean => art.extras?.includes(extra) ?? false;

/** A straight line or a polyline as a path. */
const track = (pts: number[]): Path2D =>
  pPath((p) => {
    p.moveTo(pts[0]!, pts[1]!);
    for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i]!, pts[i + 1]!);
  });

// ---------------------------------------------------------------------------------------------
// Faces
// ---------------------------------------------------------------------------------------------

/** One eye: a white, a pupil looking the way the creature faces, and a glint. */
function eye(g: Ctx, x: number, y: number, s: number, lid: string | null): void {
  const white = pEllipse(x, y, 3.2 * s, 3.7 * s);
  fill(g, white, WHITE);
  dot(g, x + 0.9 * s, y + 0.6 * s, 2.1 * s, INK);
  dot(g, x + 0.2 * s, y - 0.4 * s, 0.75 * s, WHITE);
  if (lid) {
    g.save();
    g.clip(white);
    g.fillStyle = lid;
    g.fillRect(x - 5 * s, y - 5 * s, 10 * s, 4.6 * s);
    g.restore();
    line(g, [x - 3.2 * s, y - 0.4 * s, x + 3.2 * s, y - 0.4 * s], INK, 1.3);
  }
  outline(g, white, INK, 1.1);
}

/** Creatures face right, so their features sit a little right of the middle of the head. */
function eyes(g: Ctx, art: CreatureArt, h: Head): void {
  const kind = art.eyes ?? 'dots';
  const s = h.r / 12.5;
  const cx = h.x + 1.6 * s;
  const dx = 4.6 * s;
  const y = h.y + 0.8 * s;
  switch (kind) {
    case 'dots':
    case 'angry':
    case 'sleepy':
      for (const side of [-1, 1]) {
        const x = cx + side * dx;
        eye(g, x, y, s, kind === 'sleepy' ? shade(art.skin, -0.08) : null);
        if (kind === 'angry') line(g, [x + side * 3.8 * s, y - 6 * s, x - side * 2.6 * s, y - 3.2 * s], INK, 2.2);
      }
      break;
    case 'glow':
      for (const side of [-1, 1]) {
        const x = cx + side * dx;
        dot(g, x, y, 3.5 * s, INK);
        g.shadowColor = '#ffe680';
        g.shadowBlur = 8;
        dot(g, x + 0.5 * s, y, 2 * s, '#fff3a0');
        g.shadowBlur = 0;
      }
      break;
    case 'many':
      for (const [ox, oy, r] of [[-7, -0.5, 1.8], [-2.6, -3.2, 2.7], [3.6, -3.2, 2.7], [8, -0.5, 1.8], [-3.4, 2.8, 1.5], [4.6, 2.8, 1.5]] as const) {
        dot(g, cx + ox * s, y + oy * s, r * s, '#ff5a6e');
        dot(g, cx + (ox - r * 0.3) * s, y + (oy - r * 0.35) * s, r * 0.35 * s, WHITE);
      }
      break;
    case 'visor': {
      fill(g, pRect(h.x - h.r * 0.5, y - 2.5 * s, h.r * 1.48, 5 * s, 2.5), INK);
      dot(g, cx - 2.6 * s, y, 1.3 * s, '#bfe4ff');
      dot(g, cx + 4.8 * s, y, 1.3 * s, '#bfe4ff');
      break;
    }
  }
}

function mouth(g: Ctx, art: CreatureArt, h: Head): void {
  const s = h.r / 12.5;
  const x = h.x + 2 * s;
  const y = h.y + 7.4 * s;
  switch (art.eyes ?? 'dots') {
    case 'dots':
      outline(g, pPath((p) => p.arc(x, y - 1.8 * s, 3 * s, Math.PI * 0.2, Math.PI * 0.8)), INK, 1.4);
      break;
    case 'angry': {
      const teeth = pRect(x - 4 * s, y - 1.4 * s, 8 * s, 3.6 * s, 1.5);
      fill(g, teeth, WHITE);
      line(g, [x - 4 * s, y + 0.4 * s, x + 4 * s, y + 0.4 * s], INK, 0.8);
      outline(g, teeth, INK, 1.2);
      break;
    }
    case 'sleepy':
      line(g, [x - 2.4 * s, y, x + 2.4 * s, y + 0.4 * s], INK, 1.4);
      break;
    default:
      break;
  }
}

function face(g: Ctx, art: CreatureArt, h: Head): void {
  if ((art.eyes ?? 'dots') === 'dots') {
    const s = h.r / 12.5;
    for (const ox of [-8, 9.6]) fill(g, pEllipse(h.x + ox * s, h.y + 5.6 * s, 2.4 * s, 1.5 * s), 'rgba(224, 96, 84, 0.4)');
  }
  eyes(g, art, h);
  mouth(g, art, h);
}

/** Things stuck on the front of a face. */
function faceExtras(g: Ctx, art: CreatureArt, h: Head): void {
  const { x, y, r } = h;
  if (has(art, 'warpaint')) {
    for (const oy of [4.4, 7.4]) line(g, [x - r * 0.86, y + oy, x - r * 0.4, y + oy - 0.6], '#3f7fd0', 2);
  }
  if (has(art, 'mask')) {
    const cloth = pPath((p) => {
      p.moveTo(x - r + 0.6, y + 4);
      p.quadraticCurveTo(x + 2, y + 7, x + r - 0.4, y + 3.6);
      p.quadraticCurveTo(x + r - 1, y + r + 1, x + 2, y + r + 2);
      p.quadraticCurveTo(x - r + 2, y + r, x - r + 0.6, y + 4);
      p.closePath();
    });
    cel(g, cloth, '#7a2f3a', 1.6, 1.8);
  }
  if (has(art, 'beard')) {
    const hair = art.hat === 'wizard' ? '#e8e8ee' : shade(art.alt, 0.1);
    const beard = pPath((p) => {
      p.moveTo(x - r * 0.74, y + r * 0.42);
      p.quadraticCurveTo(x - r * 0.8, y + r * 1.3, x + 2, y + r * 1.62);
      p.quadraticCurveTo(x + r * 1.05, y + r * 1.2, x + r * 0.9, y + r * 0.38);
      p.quadraticCurveTo(x + 2, y + r * 0.82, x - r * 0.74, y + r * 0.42);
      p.closePath();
    });
    cel(g, beard, hair, 1.6, 2);
    // Moustache
    outline(g, pPath((p) => {
      p.moveTo(x - 3.5, y + r * 0.66);
      p.quadraticCurveTo(x + 0.5, y + r * 0.36, x + 2.2, y + r * 0.56);
      p.quadraticCurveTo(x + 4, y + r * 0.36, x + 8, y + r * 0.66);
    }), INK, 1.4);
  }
  if (has(art, 'fangs')) {
    for (const ox of [-1.6, 5]) {
      const tooth = pPoly([x + ox - 1.5, y + r * 0.56, x + ox + 1.5, y + r * 0.56, x + ox, y + r * 0.56 + 3.8]);
      fill(g, tooth, WHITE);
      outline(g, tooth, INK, 0.9);
    }
  }
  if (has(art, 'eyepatch')) {
    line(g, [x - r, y - r * 0.4, x + r * 0.2, y + 0.5], INK, 1.6);
    cel(g, pEllipse(x - 3, y + 1, 4.2, 4, 0), '#2c2430', 1.4, 1.4);
  }
  if (has(art, 'monocle')) {
    const s = r / 12.5;
    outline(g, pCircle(x + 6.2 * s, y + 0.8 * s, 4.8 * s), GOLD, 1.5);
    line(g, [x + 10.6 * s, y + 2 * s, x + 9 * s, y + 11 * s], GOLD, 0.9);
  }
}

// ---------------------------------------------------------------------------------------------
// Hats
// ---------------------------------------------------------------------------------------------

function hat(g: Ctx, art: CreatureArt, h: Head): void {
  const c = art.hatColor ?? shade(art.main, -0.2);
  const { x, y, r } = h;
  switch (art.hat) {
    case 'helm': {
      if (has(art, 'plume')) {
        cel(g, pPath((p) => {
          p.moveTo(x + 1, y - r - 1);
          p.bezierCurveTo(x + 1, y - r - 13, x - 14, y - r - 14, x - 17, y - r - 2);
          p.bezierCurveTo(x - 11, y - r - 6, x - 9, y - r - 1, x - 6, y - r + 2);
          p.closePath();
        }), RED, 1.6, 2);
      }
      const dome = pPath((p) => {
        p.moveTo(x - r - 1.4, y + 8);
        p.lineTo(x - r - 1.4, y - 1);
        p.arc(x, y - 1, r + 1.4, Math.PI, 0);
        p.lineTo(x + r + 1.4, y + 8);
        p.quadraticCurveTo(x + 2, y + r + 3.5, x - r - 1.4, y + 8);
        p.closePath();
      });
      cel(g, dome, c, 2.2, 3);
      // The brow band and breathing holes, under where the eye slot goes.
      line(g, [x - r - 1, y - 4.5, x + r + 1, y - 4.5], shade(c, -0.3), 2.4);
      for (const ox of [3.5, 7, 10.5]) line(g, [x + ox, y + 6, x + ox, y + 9], INK, 1.1);
      break;
    }
    case 'horns':
      for (const s of [-1, 1]) {
        cel(g, pPath((p) => {
          p.moveTo(x + s * r * 0.62, y - r * 0.66);
          p.quadraticCurveTo(x + s * (r + 7), y - r + 1, x + s * (r + 6), y - r - 10);
          p.quadraticCurveTo(x + s * (r + 1), y - r - 1, x + s * r * 0.14, y - r * 0.94);
          p.closePath();
        }), c, 1.8, 1.6);
      }
      break;
    case 'hood': {
      cel(g, pPath((p) => {
        p.moveTo(x - r - 3, y + r * 0.95);
        p.quadraticCurveTo(x - r - 8, y - r * 0.9, x - 2, y - r - 4);
        p.quadraticCurveTo(x + r + 5, y - r - 3, x + r + 3, y + 2);
        p.lineTo(x + r + 0.5, y + r * 0.7);
        p.lineTo(x + r - 1.5, y + 4);
        p.bezierCurveTo(x + r - 2, y - r + 3, x - r + 4, y - r + 1, x - r + 3, y + 5);
        p.closePath();
      }), c, 2.2, 3);
      break;
    }
    case 'wizard': {
      cel(g, pPath((p) => {
        p.moveTo(x - r + 1, y - r * 0.6);
        p.quadraticCurveTo(x - 5, y - r - 7, x - 13, y - r - 9);
        p.quadraticCurveTo(x - 3, y - r - 16, x + 4, y - r - 9);
        p.quadraticCurveTo(x + r - 2, y - r, x + r - 1, y - r * 0.6);
        p.closePath();
      }), c, 2, 3);
      cel(g, pEllipse(x, y - r * 0.6, r + 7, 3.4), c, 1.8, 1.6);
      star(g, x + 2, y - r - 4.5, 3.2);
      break;
    }
    case 'mitre':
      cel(g, pPath((p) => {
        p.moveTo(x - r + 2.5, y - r * 0.58);
        p.lineTo(x - r + 3, y - r - 6);
        p.quadraticCurveTo(x - 4, y - r - 11, x, y - r - 13);
        p.quadraticCurveTo(x + 4, y - r - 11, x + r - 3, y - r - 6);
        p.lineTo(x + r - 2.5, y - r * 0.58);
        p.closePath();
      }), c, 2, 2.6);
      line(g, [x + 0.5, y - r - 10, x + 0.5, y - r * 0.62], GOLD, 2.6);
      line(g, [x - 3.5, y - r - 4.5, x + 4.5, y - r - 4.5], GOLD, 2.6);
      break;
    case 'feather':
      cel(g, pPath((p) => {
        p.arc(x, y - r * 0.4, r + 0.8, Math.PI, 0);
        p.quadraticCurveTo(x + r * 0.2, y - r * 0.62, x - r - 0.8, y - r * 0.4);
        p.closePath();
      }), c, 2, 2.6);
      cel(g, pPath((p) => {
        p.moveTo(x + r * 0.3, y - r * 0.9);
        p.quadraticCurveTo(x + r + 9, y - r - 6, x + r + 4, y - r - 13);
        p.quadraticCurveTo(x + r * 0.4, y - r - 10, x + r * 0.3, y - r * 0.9);
      }), '#f0ddb0', 1.5, 1.4);
      line(g, [x + r * 0.35, y - r * 0.9, x + r + 3.4, y - r - 11], INK, 0.8);
      break;
    case 'band':
      // Spiky hair first, then the headband across it.
      cel(g, pPath((p) => {
        p.moveTo(x - r - 0.5, y - 2);
        p.lineTo(x - r - 3, y - r + 1);
        p.lineTo(x - r * 0.6, y - r * 0.8);
        p.lineTo(x - r * 0.5, y - r - 6);
        p.lineTo(x, y - r - 1);
        p.lineTo(x + r * 0.5, y - r - 7);
        p.lineTo(x + r * 0.65, y - r * 0.8);
        p.lineTo(x + r + 2.5, y - r * 0.6);
        p.lineTo(x + r, y - 4);
        p.quadraticCurveTo(x, y - r * 0.55, x - r - 0.5, y - 2);
        p.closePath();
      }), LEATHER, 1.8, 2.4);
      cel(g, pRect(x - r - 0.6, y - r * 0.62, r * 2 + 1.2, 4.8, 2), c, 1.6, 1.2);
      break;
    case 'crown':
      cel(g, pPoly([x - r + 1.5, y - r * 0.6, x + r - 1.5, y - r * 0.6, x + r, y - r - 8, x + r * 0.45, y - r - 2, x, y - r - 10, x - r * 0.45, y - r - 2, x - r, y - r - 8]), c, 1.8, 2);
      dot(g, x, y - r - 3, 2, RED);
      dot(g, x - r * 0.55, y - r * 0.8, 1.3, '#5fc2e8');
      dot(g, x + r * 0.55, y - r * 0.8, 1.3, '#5fc2e8');
      break;
    case 'tricorn':
      cel(g, pPath((p) => {
        p.moveTo(x - r - 7, y - r * 0.45);
        p.quadraticCurveTo(x, y - r * 0.85, x + r + 7, y - r * 0.45);
        p.quadraticCurveTo(x + r * 0.9, y - r - 4, x + r * 0.45, y - r - 7);
        p.quadraticCurveTo(x, y - r - 2, x - r * 0.45, y - r - 7);
        p.quadraticCurveTo(x - r * 0.9, y - r - 4, x - r - 7, y - r * 0.45);
        p.closePath();
      }), c, 2, 2.4);
      dot(g, x + 1, y - r - 0.5, 2.4, '#efe8d4');
      line(g, [x - 2, y - r + 2.5, x + 4, y - r + 2.5], '#efe8d4', 1.2);
      break;
    case 'explorer':
      cel(g, pPath((p) => {
        p.arc(x, y - r * 0.62, r - 1, Math.PI, 0);
        p.closePath();
      }), c, 2, 2.6);
      line(g, [x - r + 1.5, y - r * 0.74, x + r - 1.5, y - r * 0.74], shade(c, -0.4), 2.4);
      cel(g, pEllipse(x + 0.5, y - r * 0.55, r + 7, 3.4), c, 1.8, 1.4);
      break;
    case 'cap':
      cel(g, pPath((p) => {
        p.arc(x, y - r * 0.4, r + 0.4, Math.PI, 0);
        p.lineTo(x + r + 7, y - r * 0.36);
        p.quadraticCurveTo(x + r + 6, y - r * 0.08, x + r - 2, y - r * 0.14);
        p.lineTo(x - r - 0.4, y - r * 0.2);
        p.closePath();
      }), c, 1.8, 2.2);
      break;
    case 'hardhat':
      cel(g, pPath((p) => {
        p.arc(x, y - r * 0.4, r + 1, Math.PI, 0);
        p.closePath();
      }), c, 2, 3);
      cel(g, pRect(x - r - 3.5, y - r * 0.5, r * 2 + 8, 3.6, 1.8), c, 1.6, 1);
      line(g, [x, y - r * 0.55, x, y - r * 1.36], shade(c, 0.35), 3);
      break;
    case 'hair':
      cel(g, pPath((p) => {
        p.moveTo(x - r - 1.5, y + 4);
        p.bezierCurveTo(x - r - 4, y - r - 4, x + r, y - r - 8, x + r + 1.5, y - 2);
        p.quadraticCurveTo(x + r * 0.5, y - r * 0.2, x + r * 0.35, y - r * 0.62);
        p.quadraticCurveTo(x - r * 0.1, y - r * 0.15, x - r * 0.55, y - r * 0.45);
        p.quadraticCurveTo(x - r * 0.6, y, x - r - 1.5, y + 4);
        p.closePath();
      }), c, 1.8, 2.6);
      break;
    case 'laurel':
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) cel(g, pEllipse(x + s * (r - 2 - i * 3.4), y - r * 0.6 - i * 1.8, 3.2, 1.7, s * (0.6 + i * 0.25)), '#7fb04f', 1.2, 0.8);
      }
      break;
    default:
      break;
  }
}

function star(g: Ctx, x: number, y: number, r: number): void {
  const pts: number[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    pts.push(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  fill(g, pPoly(pts), '#ffe07a');
}

// ---------------------------------------------------------------------------------------------
// Things in hands
// ---------------------------------------------------------------------------------------------

/** How far each tall item leans away from its owner, so that it never crosses the face. */
const LEAN: Partial<Record<string, number>> = {
  sword: 0.2, dagger: 0.2, axe: 0.1, staff: 0.2, mace: 0.42, shovel: 0.24, spoon: 0.36, wrench: 0.38, fork: 0.22,
};
/** Flat things held against the body sit a little lower and further out instead. */
const NUDGE: Partial<Record<string, [number, number]>> = { clipboard: [2.5, 4], skull: [2, 1], stopwatch: [1, 0] };

/** Something in the front hand. `x, y` is the hand, which is drawn over the grip afterwards. */
function held(g: Ctx, art: CreatureArt, x: number, y: number): void {
  if (!art.held) return;
  const [dx, dy] = NUDGE[art.held] ?? [0, 0];
  g.save();
  g.translate(x + dx, y + dy);
  g.rotate(LEAN[art.held] ?? 0);
  g.scale(1.1, 1.1);
  const shaft = (from: number, to: number, color = WOOD, width = 2.8): void => limb(g, track([0, from, 0, to]), color, width, 1.2);
  switch (art.held) {
    case 'sword': {
      cel(g, pPoly([-2.6, -3, 2.6, -3, 2.6, -19, 0, -24, -2.6, -19]), METAL, 1.6, 1.4);
      line(g, [-0.6, -6, -0.6, -18], WHITE, 0.9);
      cel(g, pRect(-6, -4, 12, 3.4, 1.6), GOLD, 1.5, 1);
      shaft(0, 4, LEATHER, 2.4);
      dot(g, 0, 5.6, 2, GOLD);
      break;
    }
    case 'dagger':
      cel(g, pPoly([-2.2, -2, 2.2, -2, 2.2, -10, 0, -14, -2.2, -10]), METAL, 1.6, 1.2);
      cel(g, pRect(-4.5, -3, 9, 2.8, 1.3), '#7a6a58', 1.4, 0.8);
      shaft(0, 4, LEATHER, 2.2);
      break;
    case 'axe':
      shaft(6, -19);
      cel(g, pPath((p) => {
        p.moveTo(1, -20);
        p.quadraticCurveTo(10, -23, 12, -16);
        p.quadraticCurveTo(14, -10, 8, -5);
        p.quadraticCurveTo(8, -11, 1, -11);
        p.closePath();
      }), METAL, 1.8, 2);
      cel(g, pPoly([-1, -19, -4.5, -17.5, -4.5, -13.5, -1, -12]), METAL, 1.6, 1);
      break;
    case 'staff':
      shaft(11, -21);
      g.shadowColor = '#9fd8ff';
      g.shadowBlur = 8;
      dot(g, 0, -23.5, 4.6, '#bfe8ff');
      g.shadowBlur = 0;
      cel(g, pCircle(0, -23.5, 4.6), '#8fd0f8', 1.7, 1.8);
      dot(g, -1.6, -25.2, 1.3, WHITE);
      break;
    case 'mace':
      shaft(5, -12);
      for (const a of [-2.6, -1.57, -0.55, 0, 3.14]) line(g, [0, -15, Math.cos(a) * 8.5, -15 + Math.sin(a) * 8.5], INK, 2.6);
      cel(g, pCircle(0, -15, 5.4), METAL, 1.7, 2);
      break;
    case 'bow': {
      const bow = pPath((p) => p.arc(-4, -5, 14, -1.25, 1.25));
      limb(g, bow, WOOD, 2.6, 1.2);
      line(g, [0.4, -18, 0.4, 8], '#efe6d0', 1);
      line(g, [-6, -5, 10, -5], INK, 2.6);
      line(g, [-6, -5, 10, -5], '#c9a06a', 1.2);
      fill(g, pPoly([9, -8, 14, -5, 9, -2]), METAL);
      break;
    }
    case 'lute':
      // Neck up and away from the singer, so the face stays on show.
      limb(g, track([3, -6, 10, -17]), WOOD, 2.6, 1.1);
      cel(g, pRect(8, -21, 5, 4.5, 1), '#5a3f2a', 1.3, 0.8);
      cel(g, pEllipse(1, 1, 7, 8.4, -0.5), '#d79a46', 1.8, 2.6);
      dot(g, 1, 1, 2.2, '#3a2410');
      line(g, [9, -15, -2, 5], '#fff4de', 0.7);
      break;
    case 'shovel':
      shaft(6, -19);
      cel(g, pPath((p) => {
        p.moveTo(-5.4, -19);
        p.lineTo(5.4, -19);
        p.lineTo(4.4, -28);
        p.quadraticCurveTo(0, -32, -4.4, -28);
        p.closePath();
      }), METAL, 1.7, 2);
      break;
    case 'spoon':
      shaft(5, -14, '#e0e4e8', 2.4);
      cel(g, pEllipse(0, -19, 5, 6.8), '#e6eaee', 1.8, 2.4);
      fill(g, pEllipse(-1, -20, 1.6, 3), WHITE);
      break;
    case 'wrench':
      shaft(5, -12, METAL, 3.2);
      limb(g, pPath((p) => p.arc(0, -16, 4.6, -Math.PI / 2 + 0.75, Math.PI * 1.5 - 0.75)), METAL, 3, 1.2);
      break;
    case 'fork':
      shaft(9, -16, '#7a5232', 2.4);
      for (const dx of [-4.5, 0, 4.5]) limb(g, track([dx, -16, dx, -25]), METAL, 1.4, 1.1);
      limb(g, track([-4.5, -16, 4.5, -16]), METAL, 1.6, 1.1);
      break;
    case 'clipboard':
      cel(g, pRect(-6, -13, 12, 15, 1.8), '#c9a06a', 1.8, 1.4);
      fill(g, pRect(-4, -10.5, 8, 10.5, 0.6), WHITE);
      for (const oy of [-8, -5.4, -2.8]) line(g, [-2.4, oy, 2.4, oy], '#8a8a8a', 0.9);
      cel(g, pRect(-2.6, -15, 5.2, 3.4, 1), METAL, 1.2, 0.8);
      break;
    case 'skull':
      g.shadowColor = '#9af07a';
      g.shadowBlur = 9;
      dot(g, 0, -7, 5.6, '#c8f5b0');
      g.shadowBlur = 0;
      cel(g, pCircle(0, -7, 5.6), '#efe8d4', 1.7, 1.8);
      cel(g, pRect(-3, -3, 6, 3.6, 1), '#efe8d4', 1.3, 0.8);
      dot(g, -2, -7.4, 1.6, INK);
      dot(g, 2.2, -7.4, 1.6, INK);
      break;
    case 'hook':
      cel(g, pRect(-3, -5, 6, 6, 1.5), LEATHER, 1.5, 1);
      limb(g, pPath((p) => {
        p.moveTo(0, -5);
        p.lineTo(0, -10);
        p.arc(4, -10, 4, Math.PI, Math.PI * 2.35);
      }), METAL, 2.6, 1.2);
      break;
    case 'stopwatch':
      cel(g, pRect(-1.8, -13, 3.6, 3, 0.8), METAL, 1.2, 0.8);
      cel(g, pCircle(0, -5, 6), '#f0e6c8', 1.8, 2);
      line(g, [0, -5, 3, -7.6], RED, 1.4);
      line(g, [0, -5, 0, -9], INK, 1);
      break;
  }
  g.restore();
}

// ---------------------------------------------------------------------------------------------
// Bits of bodies
// ---------------------------------------------------------------------------------------------

function arm(g: Ctx, x0: number, y0: number, x1: number, y1: number, color: string, width = 5.8): void {
  limb(g, track([x0, y0, x1, y1]), color, width, 1.3);
}

function hand(g: Ctx, x: number, y: number, skin: string, r = 3.6): void {
  cel(g, pCircle(x, y, r), skin, 1.5, 1.2);
}

function boot(g: Ctx, x: number, color: string): void {
  cel(g, pPath((p) => {
    p.moveTo(x - 4.4, FEET);
    p.lineTo(x - 4.4, FEET - 5);
    p.quadraticCurveTo(x, FEET - 7.6, x + 3.4, FEET - 5.2);
    p.quadraticCurveTo(x + 7.8, FEET - 4.4, x + 7.4, FEET);
    p.closePath();
  }), color, 1.7, 1.4);
}

function legs(g: Ctx, art: CreatureArt, top: number, spread: number, width = 6.4): void {
  const shoe = has(art, 'runner') ? '#e8533a' : '#4a3428';
  for (const s of [-1, 1]) {
    const x = 32 + s * spread;
    cel(g, pRect(x - width / 2, top, width, FEET - 3 - top, 2), shade(art.alt, -0.08), 1.7, 1.4);
    boot(g, x, shoe);
    if (has(art, 'runner')) line(g, [x - 2, FEET - 3, x + 4, FEET - 3], WHITE, 1.2);
  }
}

/** Everything that hangs behind the body, drawn first. */
function behind(g: Ctx, art: CreatureArt, head: Head, top: number, bottom: number, left: number, right: number): void {
  if (has(art, 'wings')) {
    for (const s of [-1, 1]) {
      const bx = s < 0 ? left + 4 : right - 4;
      cel(g, pPath((p) => {
        p.moveTo(bx, top + 5);
        p.quadraticCurveTo(bx + s * 8, top - 8, bx + s * 19, top - 7);
        p.quadraticCurveTo(bx + s * 15, top, bx + s * 20, top + 8);
        p.quadraticCurveTo(bx + s * 14, top + 7, bx + s * 12, top + 14);
        p.quadraticCurveTo(bx + s * 7, top + 10, bx, top + 13);
        p.closePath();
      }), shade(art.alt, -0.1), 1.8, 2);
    }
  }
  if (has(art, 'cape')) {
    cel(g, pPath((p) => {
      p.moveTo(left + 2, top + 1);
      p.lineTo(right - 2, top + 1);
      p.quadraticCurveTo(right + 3, bottom - 4, right + 4, FEET - 3);
      p.quadraticCurveTo(32, FEET, left - 9, FEET - 2);
      p.quadraticCurveTo(left - 3, bottom - 9, left + 2, top + 1);
      p.closePath();
    }), art.alt, 2, 3.4);
  }
  if (has(art, 'backpack')) {
    cel(g, pRect(left - 9, top + 1, 13, 18, 4), '#a8804e', 1.8, 2.4);
    cel(g, pRect(left - 10, top - 3, 15, 6, 3), '#6f8a5a', 1.6, 1.2);
    cel(g, pRect(left - 7.5, top + 9, 8, 7, 2), '#8d6438', 1.4, 1);
  }
  if (has(art, 'quiver')) {
    for (const [ox, oy] of [[-14, -15], [-10, -17], [-6, -15]] as const) {
      line(g, [left + 1, top + 8, left + ox + 5, top + oy + 8], INK, 2);
      cel(g, pPoly([left + ox + 2, top + oy + 2, left + ox + 7, top + oy + 4, left + ox + 7.5, top + oy + 10, left + ox + 3, top + oy + 7]), RED, 1.1, 1);
    }
    cel(g, pPath((p) => {
      p.moveTo(left - 7, top - 1);
      p.lineTo(left + 1, top - 5);
      p.lineTo(left + 8, top + 13);
      p.lineTo(left, top + 16);
      p.closePath();
    }), '#8d6438', 1.8, 2);
  }
  if (has(art, 'highcollar')) {
    for (const s of [-1, 1]) {
      cel(g, pPoly([32 + s * 4, top + 5, 32 + s * 18, head.y - 2, 32 + s * 13, top + 7]), art.alt, 1.8, 2);
    }
  }
  if (has(art, 'runner')) {
    const c = art.hatColor ?? RED;
    for (const drop of [0, 6]) {
      cel(g, pPath((p) => {
        p.moveTo(head.x - head.r + 1, head.y - head.r * 0.55);
        p.quadraticCurveTo(head.x - head.r - 9, head.y - head.r * 0.9 + drop, head.x - head.r - 17, head.y - head.r * 0.5 + drop * 1.4);
        p.quadraticCurveTo(head.x - head.r - 9, head.y - head.r * 0.45 + drop, head.x - head.r + 1, head.y - head.r * 0.2);
        p.closePath();
      }), c, 1.5, 1.2);
    }
  }
}

/** Belts, ties, badges and the like. */
function torsoDetails(g: Ctx, art: CreatureArt, top: number, bottom: number, left: number, right: number): void {
  const mid = 32 + 2;
  if (!has(art, 'robe') && !has(art, 'bare')) {
    fill(g, pRect(left + 1.2, bottom - 8.4, right - left - 2.4, 4.4, 1), art.alt);
    cel(g, pRect(mid - 3, bottom - 9.2, 6, 6, 1.2), GOLD, 1.2, 0.8);
  }
  if (has(art, 'bare')) {
    // Fur on top, a wide belt below, and nothing much in between.
    cel(g, pRect(left + 1, bottom - 9, right - left - 2, 7, 2), art.alt, 1.6, 1.2);
    dot(g, mid, bottom - 5.5, 2.4, METAL);
    line(g, [left + 3, top + 4, right - 3, bottom - 10], INK, 4.4);
    line(g, [left + 3, top + 4, right - 3, bottom - 10], LEATHER, 2.6);
  }
  if (has(art, 'sash')) {
    line(g, [left + 2, top + 3, right - 2, bottom - 7], INK, 5.4);
    line(g, [left + 2, top + 3, right - 2, bottom - 7], '#6b4a33', 3.4);
    cel(g, pRect(right - 9, bottom - 12, 9, 8, 2), '#a8804e', 1.4, 1);
  }
  if (has(art, 'emblem')) {
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      line(g, [mid + Math.cos(a) * 4, top + 11 + Math.sin(a) * 4, mid + Math.cos(a) * 7, top + 11 + Math.sin(a) * 7], GOLD, 1.6);
    }
    cel(g, pCircle(mid, top + 11, 4), GOLD, 1.4, 1.4);
  }
  if (has(art, 'stars')) {
    star(g, mid - 6, top + 13, 3);
    star(g, mid + 5, top + 17, 2.6);
    star(g, mid - 2, bottom + 4, 2.4);
  }
  if (has(art, 'tie')) {
    cel(g, pPoly([mid - 2, top + 2, mid + 2, top + 2, mid + 3, top + 12, mid, top + 15, mid - 3, top + 12]), '#c23b3b', 1.3, 1);
  }
  if (has(art, 'bowtie')) bowtie(g, mid, top + 5);
  if (has(art, 'ruff')) {
    for (let i = -3; i <= 3; i++) cel(g, pCircle(32 + i * 4, top + 2.6 + (i % 2 ? 1.2 : 0), 3.2), '#f6efe2', 1.2, 1);
  }
  if (has(art, 'bonecollar')) {
    line(g, [left + 3, top + 2, 32, top + 9], '#d8d0b8', 1.4);
    line(g, [32, top + 9, right - 3, top + 2], '#d8d0b8', 1.4);
    for (const [ox, oy] of [[-6, 5.5], [1, 9], [8, 5.5]] as const) {
      cel(g, pCircle(32 + ox, top + oy, 2.8), '#efe8d4', 1.1, 0.8);
      dot(g, 32 + ox - 1, top + oy, 0.8, INK);
      dot(g, 32 + ox + 1, top + oy, 0.8, INK);
    }
  }
}

function bowtie(g: Ctx, x: number, y: number): void {
  cel(g, pPoly([x - 6, y - 3.4, x, y, x - 6, y + 3.4]), '#d93a4a', 1.3, 1);
  cel(g, pPoly([x + 6, y - 3.4, x, y, x + 6, y + 3.4]), '#d93a4a', 1.3, 1);
  dot(g, x, y, 1.7, '#8a1f2c');
}

function shield(g: Ctx, art: CreatureArt, x: number, y: number): void {
  const plate = pPath((p) => {
    p.moveTo(x - 8, y - 9);
    p.lineTo(x + 8, y - 9);
    p.lineTo(x + 8, y + 1);
    p.quadraticCurveTo(x + 6, y + 9, x, y + 13);
    p.quadraticCurveTo(x - 6, y + 9, x - 8, y + 1);
    p.closePath();
  });
  cel(g, plate, '#c3d2e0', 2, 3);
  line(g, [x, y - 6, x, y + 9], art.alt, 3);
  line(g, [x - 5, y - 2, x + 5, y - 2], art.alt, 3);
}

// ---------------------------------------------------------------------------------------------
// Bodies
// ---------------------------------------------------------------------------------------------

function person(g: Ctx, art: CreatureArt, stout: boolean): void {
  const w = stout ? 27 : 21;
  const top = 36;
  const bottom = stout ? 57 : 56;
  const left = 32 - w / 2;
  const right = 32 + w / 2;
  const head: Head = { x: 32, y: stout ? 27 : 26.5, r: stout ? 13 : 12.5 };
  const robe = has(art, 'robe');
  const sleeve = has(art, 'bare') ? art.skin : shade(art.main, -0.08);
  const gown = pPath((p) => {
    p.moveTo(left + 3, top);
    p.lineTo(right - 3, top);
    p.quadraticCurveTo(right + 1, top + 6, right + 4, FEET - 2);
    p.quadraticCurveTo(32, FEET + 1.5, left - 4, FEET - 2);
    p.quadraticCurveTo(left - 1, top + 6, left + 3, top);
    p.closePath();
  });

  behind(g, art, head, top, bottom, left, right);
  if (robe) {
    boot(g, 27, '#4a3428');
    boot(g, 38, '#4a3428');
  } else legs(g, art, bottom - 5, stout ? 7 : 5.2);
  // Back arm
  arm(g, left + 3, top + 5, left - 2, top + 14, sleeve);
  hand(g, left - 2.4, top + 15.6, art.skin, 3.2);
  cel(g, robe ? gown : pRect(left, top, w, bottom - top, stout ? 9 : 7), has(art, 'bare') ? art.skin : art.main, 2.2, 3.4);
  if (has(art, 'bare')) cel(g, pRect(left, top, w, 8, 4), art.main, 1.8, 2);
  if (robe) line(g, [34, top + 3, 35, FEET - 2], art.alt, 2.6);
  torsoDetails(g, art, top, bottom, left, right);
  cel(g, pCircle(head.x, head.y, head.r), art.skin, 2.2, 2.8);
  face(g, art, head);
  faceExtras(g, art, head);
  // The visor eyes belong on top of the helmet; everyone else's hat sits on top of their eyes.
  hat(g, art, head);
  if (art.eyes === 'visor') eyes(g, art, head);
  if (has(art, 'shield')) shield(g, art, left - 1, top + 12);
  // Front arm, holding whatever it holds. Stout hands stay in, or the axe would leave the canvas.
  const hx = right + (stout ? 1.6 : 3.4);
  const hy = top + 13;
  arm(g, right - 3, top + 5, hx, hy, sleeve);
  held(g, art, hx, hy);
  hand(g, hx, hy, art.skin);
}

function small(g: Ctx, art: CreatureArt): void {
  const head: Head = { x: 32, y: 32, r: 13 };
  behind(g, art, head, 43, 59, 24, 40);
  if (has(art, 'tail')) {
    limb(g, pPath((p) => {
      p.moveTo(26, 57);
      p.bezierCurveTo(10, 66, 6, 52, 11, 45);
    }), art.skin, 2.4, 1.2);
    cel(g, pPoly([11, 38, 16, 46, 8, 47]), art.main, 1.5, 1);
  }
  legs(g, art, 54, 5, 5.6);
  arm(g, 27, 46, 21, 54, art.skin, 4.8);
  hand(g, 20.6, 55, art.skin, 3);
  cel(g, pRect(23.5, 42, 17, 17, 6), art.main, 2.2, 3);
  torsoDetails(g, art, 43, 59, 23.5, 40.5);
  // Big ears
  for (const s of [-1, 1]) {
    cel(g, pPath((p) => {
      p.moveTo(32 + s * 9, 26);
      p.quadraticCurveTo(32 + s * 19, 20, 32 + s * 24, 21);
      p.quadraticCurveTo(32 + s * 20, 33, 32 + s * 9, 37);
      p.closePath();
    }), art.skin, 1.8, 2);
    line(g, [32 + s * 13, 28, 32 + s * 19, 24.5], shade(art.skin, -0.3), 1.6);
  }
  cel(g, pCircle(head.x, head.y, head.r), art.skin, 2.2, 3);
  face(g, art, head);
  faceExtras(g, art, head);
  hat(g, art, head);
  arm(g, 37, 46, 45, 51.5, art.skin, 4.8);
  held(g, art, 45, 51.5);
  hand(g, 45, 51.5, art.skin, 3.2);
}

function blob(g: Ctx, art: CreatureArt): void {
  const body = pPath((p) => {
    p.moveTo(9, FEET - 1);
    p.bezierCurveTo(6, 42, 18, 26, 32, 26);
    p.bezierCurveTo(46, 26, 58, 42, 55, FEET - 1);
    p.quadraticCurveTo(50, FEET + 3, 44, FEET);
    p.quadraticCurveTo(32, FEET + 3, 20, FEET);
    p.quadraticCurveTo(14, FEET + 3, 9, FEET - 1);
    p.closePath();
  });
  g.globalAlpha = 0.94;
  cel(g, body, art.main, 2.4, 5);
  g.globalAlpha = 1;
  // The previous tenant, still being digested.
  g.globalAlpha = 0.6;
  limb(g, track([17, 60, 27, 56]), '#efe8d4', 2.2, 1);
  for (const [x, y] of [[15.8, 58.8], [17, 62], [27.4, 53.8], [28.6, 57]] as const) cel(g, pCircle(x, y, 2), '#efe8d4', 1, 0.6);
  g.globalAlpha = 1;
  fill(g, pEllipse(20.5, 38, 5.5, 3, -0.75), shade(art.skin, 0.35));
  dot(g, 27.5, 32.5, 1.7, shade(art.skin, 0.35));
  for (const [x, y, r] of [[47, 55, 2.6], [43, 61, 1.5], [50, 48, 1.2]] as const) outline(g, pCircle(x, y, r), art.skin, 1.2);
  const head: Head = { x: 32, y: 46, r: 12.5 };
  face(g, { ...art, skin: art.main }, head);
  faceExtras(g, art, head);
}

function rat(g: Ctx, art: CreatureArt): void {
  limb(g, pPath((p) => {
    p.moveTo(15, 58);
    p.bezierCurveTo(1, 62, -1, 42, 11, 40);
  }), art.skin, 2.4, 1.2);
  for (const x of [17, 35]) cel(g, pRect(x, 60, 10, 6, 3), art.skin, 1.5, 1);
  cel(g, pEllipse(27, 52, 18, 12.5), art.main, 2.2, 4);
  for (const x of [37, 55]) {
    cel(g, pCircle(x, 31.5, 7), art.main, 1.8, 2);
    fill(g, pCircle(x + 0.5, 32.4, 3.8), art.skin);
  }
  cel(g, pCircle(45, 43, 12.5), art.main, 2.2, 3.4);
  cel(g, pEllipse(52.5, 50, 8, 5.6), shade(art.main, 0.18), 1.8, 1.8);
  fill(g, pRect(52, 54, 5, 4.4, 1), WHITE);
  outline(g, pRect(52, 54, 5, 4.4, 1), INK, 1);
  cel(g, pCircle(59.5, 48, 2.8), art.skin, 1.4, 1);
  for (const dy of [-1.5, 1.5, 4]) line(g, [53, 50 + dy, 62.5, 49 + dy * 2.2], 'rgba(36, 26, 38, 0.55)', 0.8);
  eyes(g, art, { x: 43, y: 41, r: 10.5 });
  if (has(art, 'bowtie')) bowtie(g, 41, 57);
}

function spider(g: Ctx, art: CreatureArt): void {
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const y0 = 45 + i * 3.4;
      limb(g, track([32 + s * 8, y0, 32 + s * (19 + i * 2), y0 - 13 + i * 2.4, 32 + s * (24 + i * 1.6), FEET - 1]), art.alt, 2.4, 1.2);
    }
  }
  cel(g, pCircle(24, 40, 13), art.main, 2.2, 4);
  fill(g, pPoly([19, 31, 29, 31, 25, 37, 29, 43, 19, 43, 23, 37]), art.skin);
  cel(g, pEllipse(36, 50, 15, 13), shade(art.main, 0.08), 2.2, 4);
  for (const [x, y, dx] of [[28, 39.5, -2], [35, 37, 0], [42, 38.5, 2]] as const) line(g, [x, y, x + dx, y - 4], INK, 1.8);
  eyes(g, art, { x: 36, y: 49, r: 12 });
  for (const x of [34, 42]) {
    const fang = pPoly([x, 57, x + 4, 57, x + 2, 63]);
    fill(g, fang, WHITE);
    outline(g, fang, INK, 1);
  }
}

function mushroom(g: Ctx, art: CreatureArt): void {
  for (const s of [-1, 1]) limb(g, track([32 + s * 9, 52, 32 + s * 17, 57]), art.alt, 3.6, 1.2);
  cel(g, pPath((p) => {
    p.moveTo(22, 40);
    p.quadraticCurveTo(18, 56, 21, FEET - 1);
    p.quadraticCurveTo(32, FEET + 2, 43, FEET - 1);
    p.quadraticCurveTo(46, 56, 42, 40);
    p.closePath();
  }), art.alt, 2.2, 3.4);
  cel(g, pPath((p) => {
    p.moveTo(6, 40);
    p.bezierCurveTo(6, 22, 19, 13, 32, 13);
    p.bezierCurveTo(45, 13, 58, 22, 58, 40);
    p.quadraticCurveTo(32, 49, 6, 40);
    p.closePath();
  }), art.main, 2.4, 5);
  for (const [x, y, rx, ry] of [[19, 29, 5, 4], [35, 21, 4.4, 3.4], [47, 32, 4, 3.4], [31, 36, 2.6, 2]] as const) cel(g, pEllipse(x, y, rx, ry), '#fff4e8', 1.2, 1.2);
  face(g, { ...art, skin: art.alt }, { x: 31, y: 52.5, r: 11 });
}

function bones(g: Ctx, art: CreatureArt): void {
  const head: Head = { x: 32, y: 23, r: 12 };
  const robe = has(art, 'robe');
  behind(g, art, head, 34, 55, 23, 41);
  for (const s of [-1, 1]) {
    limb(g, track([32 + s * 3, 52, 32 + s * 6, FEET - 3]), art.skin, 3, 1.2);
    cel(g, pEllipse(32 + s * 6 + 2.4, FEET - 2, 4.8, 2.6), art.skin, 1.4, 0.8);
  }
  if (robe) {
    cel(g, pPath((p) => {
      p.moveTo(25, 33);
      p.lineTo(39, 33);
      p.quadraticCurveTo(44, 44, 47, FEET - 2);
      p.lineTo(40, FEET - 6);
      p.lineTo(32, FEET - 1);
      p.lineTo(24, FEET - 6);
      p.lineTo(17, FEET - 2);
      p.quadraticCurveTo(20, 44, 25, 33);
      p.closePath();
    }), art.main, 2.2, 3.4);
    line(g, [34, 36, 34, FEET - 6], art.alt, 2.4);
  } else {
    limb(g, track([32, 33, 32, 53]), art.main, 2.8, 1.2);
    for (let i = 0; i < 4; i++) {
      limb(g, pPath((p) => p.ellipse(32, 36 + i * 3.9, 10 - i * 1.1, 2.4, 0, 0, Math.PI)), art.main, 2, 1.1);
    }
    cel(g, pEllipse(32, 53, 7, 3.4), art.main, 1.6, 1.2);
  }
  const sleeve = robe ? art.main : art.skin;
  arm(g, 25, 37, 20, 49, sleeve, robe ? 5 : 2.8);
  hand(g, 19.6, 50, art.skin, 3);
  cel(g, pRect(head.x - 6, head.y + 7, 14, 8, 2.5), art.skin, 1.8, 1.6);
  for (const x of [30, 33.6, 37.2]) line(g, [x, head.y + 10, x, head.y + 15], INK, 1);
  cel(g, pCircle(head.x, head.y, head.r), art.skin, 2.2, 3);
  eyes(g, art, head);
  fill(g, pPoly([33.6, head.y + 4, 31.8, head.y + 7.4, 35.4, head.y + 7.4]), INK);
  hat(g, art, head);
  faceExtras(g, art, head);
  arm(g, 39, 37, 46, 46, sleeve, robe ? 5 : 2.8);
  held(g, art, 46, 46);
  hand(g, 46, 46, art.skin, 3.2);
}

function ghost(g: Ctx, art: CreatureArt): void {
  const hairColor = art.hatColor ?? art.skin;
  // Long hair, streaming out behind.
  cel(g, pPath((p) => {
    p.moveTo(30, 15);
    p.bezierCurveTo(10, 12, 16, 34, 3, 40);
    p.bezierCurveTo(9, 41, 11, 44, 8, 50);
    p.bezierCurveTo(18, 48, 20, 40, 22, 30);
    p.closePath();
  }), hairColor, 1.8, 2.4);
  const body = pPath((p) => {
    p.moveTo(14, FEET - 5);
    p.bezierCurveTo(11, 30, 19, 15, 33, 15);
    p.bezierCurveTo(47, 15, 53, 30, 51, FEET - 5);
    for (let i = 0; i < 4; i++) {
      const x0 = 51 - i * 9.25;
      p.quadraticCurveTo(x0 - 3, FEET + 4, x0 - 9.25, FEET - 5);
    }
    p.closePath();
  });
  g.globalAlpha = 0.9;
  cel(g, body, art.main, 2.2, 5);
  g.globalAlpha = 1;
  for (const [x0, y0, x1, y1] of [[18, 42, 8, 36], [47, 42, 58, 34]] as const) {
    limb(g, pPath((p) => {
      p.moveTo(x0, y0);
      p.quadraticCurveTo((x0 + x1) / 2, y0 + 4, x1, y1);
    }), art.main, 4, 1.3);
  }
  const head: Head = { x: 32, y: 29, r: 12.5 };
  eyes(g, art, head);
  cel(g, pEllipse(34.5, 41.5, 4, 5.4), '#2a1a2a', 1.6, 1.4);
  hat(g, art, { x: 33, y: 28, r: 13 });
}

function golem(g: Ctx, art: CreatureArt): void {
  for (const s of [-1, 1]) cel(g, pRect(32 + s * 9 - 6, 53, 12, 13, 3), shade(art.main, -0.14), 2, 2);
  cel(g, pRect(14, 29, 36, 28, 7), art.main, 2.4, 4);
  // The boiler door, with the fire showing.
  cel(g, pRect(23, 36, 18, 15, 4), '#4a3a36', 2, 1.6);
  g.shadowColor = art.alt;
  g.shadowBlur = 10;
  fill(g, pRect(26, 39, 12, 9, 2), art.alt);
  g.shadowBlur = 0;
  for (const x of [29, 32, 35]) line(g, [x, 39, x, 48], '#4a3a36', 1.6);
  for (const [x, y] of [[18, 33], [46, 33], [18, 53], [46, 53]] as const) dot(g, x, y, 1.5, shade(art.main, -0.4));
  for (const s of [-1, 1]) {
    cel(g, pRect(32 + s * 22 - 6, 30, 12, 20, 5), shade(art.main, -0.06), 2, 2.4);
    cel(g, pRect(32 + s * 23 - 7, 47, 14, 11, 4), art.skin, 2, 2.2);
  }
  if (has(art, 'flames')) {
    for (const [dx, tall] of [[-6, 8], [1, 11], [8, 7]] as const) {
      cel(g, pPath((p) => {
        p.moveTo(32 + dx - 4, 14);
        p.quadraticCurveTo(32 + dx - 3, 13 - tall * 0.7, 32 + dx + 1, 13 - tall);
        p.quadraticCurveTo(32 + dx + 5, 13 - tall * 0.5, 32 + dx + 4, 14);
        p.closePath();
      }), '#ff9448', 1.4, 1.8);
    }
  }
  cel(g, pRect(21, 11, 22, 21, 6), art.skin, 2.2, 3);
  const head: Head = { x: 32, y: 21, r: 11 };
  eyes(g, art, head);
  line(g, [28, 28, 40, 28], INK, 2);
  faceExtras(g, art, head);
}

function bull(g: Ctx, art: CreatureArt): void {
  for (const s of [-1, 1]) {
    const x = 32 + s * 8;
    cel(g, pRect(x - 5, 51, 10, 12, 3), shade(art.main, -0.1), 1.8, 1.8);
    cel(g, pRect(x - 5.5, 60, 12, 6, 2), '#3a2a22', 1.6, 1);
  }
  arm(g, 18, 37, 13, 50, shade(art.main, -0.1), 8);
  hand(g, 12.6, 51, art.skin, 4.6);
  cel(g, pRect(14, 31, 36, 26, 12), art.main, 2.4, 4.4);
  cel(g, pRect(19, 49, 26, 8, 2), art.alt, 1.8, 1.4);
  cel(g, pRect(29, 50, 7, 6, 1.5), GOLD, 1.4, 1);
  for (const s of [-1, 1]) {
    cel(g, pEllipse(32 + s * 15, 22, 6, 3.4, s * -0.4), art.main, 1.8, 1.4);
    cel(g, pPath((p) => {
      p.moveTo(32 + s * 7, 15);
      p.quadraticCurveTo(32 + s * 21, 16, 32 + s * 20, 2);
      p.quadraticCurveTo(32 + s * 15, 11, 32 + s * 3, 11);
      p.closePath();
    }), '#efe4c8', 1.8, 2);
  }
  cel(g, pCircle(32, 22, 13), art.skin, 2.2, 3);
  eyes(g, art, { x: 31, y: 18.5, r: 11.5 });
  cel(g, pEllipse(34, 29.5, 10, 6.6), shade(art.skin, 0.24), 1.8, 2);
  dot(g, 31, 28, 1.7, INK);
  dot(g, 38, 28, 1.7, INK);
  outline(g, pPath((p) => p.arc(34.5, 33.5, 3.6, -0.3, Math.PI + 0.3)), INK, 3.6);
  outline(g, pPath((p) => p.arc(34.5, 33.5, 3.6, -0.3, Math.PI + 0.3)), GOLD, 1.8);
  arm(g, 46, 37, 48, 46, shade(art.main, -0.05), 8);
  held(g, art, 48, 46);
  hand(g, 48, 46, art.skin, 4.6);
}

function tentacle(g: Ctx, art: CreatureArt): void {
  for (let i = 0; i < 5; i++) {
    const x = 16 + i * 8;
    const bend = (i % 2 === 0 ? 1 : -1) * 7;
    const color = i % 2 ? art.skin : art.main;
    limb(g, pPath((p) => {
      p.moveTo(x, 40);
      p.bezierCurveTo(x + bend, 50, x - bend, 56, x + bend * 0.2, FEET - 1);
    }), color, 6.2, 1.4);
    for (const [ox, y] of [[bend * 0.34, 49], [-bend * 0.32, 57]] as const) dot(g, x + ox, y, 1.6, art.alt);
  }
  cel(g, pPath((p) => {
    p.ellipse(32, 33, 19, 18, 0, Math.PI, 0);
    p.quadraticCurveTo(53, 43, 49, 44);
    p.quadraticCurveTo(32, 50, 15, 44);
    p.quadraticCurveTo(11, 43, 13, 33);
    p.closePath();
  }), art.main, 2.4, 5);
  for (const [x, y, r] of [[23, 23, 2.6], [40, 20, 3], [32, 18, 1.8], [46, 29, 1.6]] as const) dot(g, x, y, r, art.alt);
  eyes(g, art, { x: 32, y: 34, r: 13 });
}

function dragon(g: Ctx, art: CreatureArt): void {
  limb(g, pPath((p) => {
    p.moveTo(17, 55);
    p.quadraticCurveTo(1, 62, 5, 45);
  }), art.main, 4.6, 1.4);
  cel(g, pPoly([5, 37, 11, 46, 0.5, 48]), art.alt, 1.6, 1.4);
  // Wings, with their bones showing.
  for (const s of [-1, 1]) {
    const bx = 30 + s * 4;
    cel(g, pPath((p) => {
      p.moveTo(bx, 40);
      p.lineTo(bx + s * 18, 16);
      p.quadraticCurveTo(bx + s * 16, 26, bx + s * 24, 31);
      p.quadraticCurveTo(bx + s * 17, 31, bx + s * 19, 40);
      p.quadraticCurveTo(bx + s * 12, 36, bx + s * 8, 45);
      p.closePath();
    }), shade(art.main, -0.22), 1.8, 2.4);
    line(g, [bx, 40, bx + s * 18, 16], INK, 1.6);
    line(g, [bx + s * 6, 32, bx + s * 22, 31], INK, 1);
  }
  for (const x of [21, 37]) {
    cel(g, pRect(x - 5, 53, 10, 13, 4), shade(art.main, -0.1), 1.8, 1.8);
    for (const ox of [-3, 0.5, 4]) fill(g, pPoly([x + ox - 1.4, 66, x + ox + 1.4, 66, x + ox + 0.6, 62.5]), WHITE);
  }
  cel(g, pEllipse(29, 49, 17, 13), art.main, 2.2, 4.4);
  cel(g, pEllipse(31, 53, 9, 8), art.alt, 1.4, 1.8);
  for (const y of [49.5, 53, 56.5]) line(g, [24, y, 38, y], shade(art.alt, -0.35), 1);
  limb(g, pPath((p) => {
    p.moveTo(38, 45);
    p.quadraticCurveTo(46, 36, 43, 27);
  }), art.main, 9, 1.5);
  for (const [x, y] of [[37, 36], [37.5, 29]] as const) cel(g, pPoly([x, y - 3, x - 5, y + 1, x + 1, y + 4]), art.alt, 1.3, 1);
  for (const s of [-1, 1]) cel(g, pPoly([42 + s * 4 - 2.6, 17, 38 + s * 4, 5, 42 + s * 4 + 2.6, 17]), art.alt, 1.4, 1.2);
  cel(g, pEllipse(46, 23, 12, 10), art.skin, 2.2, 3);
  cel(g, pEllipse(54.5, 28, 7.6, 5.6), shade(art.skin, 0.1), 1.8, 1.8);
  dot(g, 57.5, 26.4, 1.3, INK);
  for (const x of [52, 57]) fill(g, pPoly([x - 1.3, 32.2, x + 1.3, 32.2, x, 35.6]), WHITE);
  eyes(g, art, { x: 44.5, y: 21, r: 9.5 });
  faceExtras(g, art, { x: 44.5, y: 21, r: 9.5 });
}

function chest(g: Ctx, art: CreatureArt): void {
  // Lid, open
  cel(g, pPath((p) => {
    p.moveTo(11, 38);
    p.lineTo(53, 38);
    p.lineTo(53, 27);
    p.quadraticCurveTo(32, 12, 11, 27);
    p.closePath();
  }), art.main, 2.4, 4);
  cel(g, pRect(11, 32.5, 42, 5.5, 1), art.alt, 1.8, 1.2);
  fill(g, pRect(13, 38, 38, 9), '#3a1020');
  cel(g, pRect(12, 45, 40, 21, 4), art.main, 2.4, 4);
  cel(g, pRect(12, 48, 40, 5.5, 1), art.alt, 1.8, 1.2);
  cel(g, pRect(27, 52, 10, 11, 2.5), art.alt, 1.8, 1.4);
  dot(g, 32, 56, 1.8, INK);
  line(g, [32, 56, 32, 60], INK, 1.8);
  for (let i = 0; i < 6; i++) {
    const x = 14 + i * 6.2;
    for (const tooth of [pPoly([x, 38, x + 5, 38, x + 2.5, 43]), pPoly([x + 1.5, 45.5, x + 6.5, 45.5, x + 4, 41])]) {
      fill(g, tooth, WHITE);
      outline(g, tooth, INK, 0.9);
    }
  }
  limb(g, pPath((p) => {
    p.moveTo(33, 43);
    p.bezierCurveTo(44, 46, 46, 56, 56, 53);
  }), art.skin, 5, 1.3);
  eyes(g, art, { x: 31, y: 26, r: 12 });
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
