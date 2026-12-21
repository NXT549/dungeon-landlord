/** Room interiors, solid rock, the street above, and the doorways, ladders, lift and stairs, all per floor palette. */
import type { ZoneDef } from '../../data/types';
import { INK, canvas, cel, circle, dot, fill, limb, line, noise, outline, pCircle, pEllipse, pPath, pPoly, pRect, poly, rrect, shade, type Ctx } from './draw';

export const ROOM_W = 192;
export const ROOM_H = 128;
export const FLOOR_H = 14;
export const STREET_H = 88;

/** Where the floor starts in a room. */
const FLOOR_Y = ROOM_H - FLOOR_H;
/** The softer outline for things that sit in the background. */
const FAINT = 'rgba(36,26,38,0.6)';

/** A background object: flat colour and a soft edge, so it stays behind whatever stands in front. */
function soft(g: Ctx, path: Path2D, color: string, width = 1.4): void {
  fill(g, path, color);
  outline(g, path, FAINT, width);
}

const track = (pts: number[]): Path2D =>
  pPath((p) => {
    p.moveTo(pts[0]!, pts[1]!);
    for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i]!, pts[i + 1]!);
  });

/** `alpha` is the two hex digits of the light's strength at its centre. */
function glow(g: Ctx, x: number, y: number, r: number, color: string, alpha = '66'): void {
  const grad = g.createRadialGradient(x, y, 1, x, y, r);
  grad.addColorStop(0, `${color}${alpha}`);
  grad.addColorStop(1, `${color}00`);
  g.fillStyle = grad;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

// ---------------------------------------------------------------------------------------------
// The back wall
// ---------------------------------------------------------------------------------------------

function pattern(g: Ctx, z: ZoneDef, rnd: () => number): void {
  const p = z.palette;
  const w = ROOM_W;
  const h = FLOOR_Y;
  switch (z.pattern) {
    case 'brick': {
      for (let row = 0; row * 14 < h; row++) {
        const y = row * 14;
        for (let x = (row % 2) * 16 - 32; x < w; x += 32) {
          const roll = rnd();
          g.fillStyle = roll > 0.82 ? p.wallLight : roll < 0.14 ? shade(p.wall, -0.1) : p.wall;
          g.fillRect(x, y, 32, 14);
          line(g, [x + 3, y + 2.4, x + 29, y + 2.4], shade(p.wall, 0.12), 1);
          line(g, [x, y, x, y + 14], p.wallDark, 1.4);
        }
        line(g, [0, y, w, y], p.wallDark, 1.4);
      }
      break;
    }
    case 'fungus': {
      for (let i = 0; i < 24; i++) {
        circle(g, rnd() * w, rnd() * h, 3 + rnd() * 9);
        g.fillStyle = rnd() > 0.4 ? p.wallLight : p.wallDark;
        g.globalAlpha = 0.45;
        g.fill();
        g.globalAlpha = 1;
      }
      // Roots coming through the ceiling.
      for (let i = 0; i < 4; i++) {
        const x = rnd() * w;
        const len = 18 + rnd() * 34;
        g.beginPath();
        g.moveTo(x, 0);
        g.bezierCurveTo(x - 8, len * 0.4, x + 9, len * 0.7, x - 2, len);
        g.strokeStyle = p.wallDark;
        g.lineWidth = 3;
        g.stroke();
      }
      break;
    }
    case 'crypt': {
      g.fillStyle = p.wallDark;
      g.fillRect(0, 0, w, h);
      for (let row = 0; row * 24 < h; row++) {
        for (let col = 0; col * 38 < w + 38; col++) {
          const x = col * 38 + (row % 2) * 19 - 19;
          rrect(g, x + 1.5, row * 24 + 1.5, 35, 21, 3);
          g.fillStyle = rnd() > 0.6 ? p.wallLight : p.wall;
          g.fill();
          line(g, [x + 5, row * 24 + 4, x + 33, row * 24 + 4], shade(p.wall, 0.16), 1.2);
        }
      }
      break;
    }
    case 'pipes': {
      for (let x = 0; x < w; x += 48) {
        line(g, [x, 0, x, h], p.wallDark, 1.4);
        for (let y = 8; y < h; y += 24) dot(g, x + 4, y, 1.4, p.wallLight);
      }
      for (let i = 0; i < 2; i++) {
        const y = 22 + i * 40 + rnd() * 8;
        limb(g, track([-4, y, w + 4, y]), i % 2 ? p.wallLight : shade(p.accent, -0.3), 6, 1.2);
        line(g, [0, y - 1.6, w, y - 1.6], shade(p.wallLight, 0.2), 1);
        for (let x = 20 + rnd() * 30; x < w; x += 56 + rnd() * 30) soft(g, pRect(x, y - 6, 6, 12, 1), p.wallDark);
      }
      break;
    }
    case 'waves': {
      for (let row = 0; row * 16 < h; row++) {
        for (let col = 0; col * 16 < w; col++) {
          rrect(g, col * 16 + 1, row * 16 + 1, 14, 14, 2);
          g.fillStyle = (row + col) % 2 ? p.wall : shade(p.wall, 0.08);
          g.fill();
          if (rnd() > 0.82) line(g, [col * 16 + 4, row * 16 + 4, col * 16 + 9, row * 16 + 4], p.wallLight, 1.4);
        }
      }
      for (let i = 0; i < 3; i++) {
        const y = 28 + i * 30;
        g.beginPath();
        for (let x = 0; x <= w; x += 4) g.lineTo(x, y + Math.sin(x / 10 + i) * 3);
        g.strokeStyle = p.accent;
        g.lineWidth = 2;
        g.globalAlpha = 0.35;
        g.stroke();
        g.globalAlpha = 1;
      }
      break;
    }
    case 'panel': {
      for (let x = 0; x < w; x += 32) {
        fill(g, pRect(x + 4, 8, 24, h - 42, 2), shade(p.wall, -0.06));
        outline(g, pRect(x + 4, 8, 24, h - 42, 2), p.wallDark, 1.6);
        outline(g, pRect(x + 8, 12, 16, h - 50, 1), p.wallLight, 1);
      }
      line(g, [0, h - 28, w, h - 28], p.accent, 3);
      fill(g, pRect(0, h - 26, w, 26), p.wallDark);
      for (let x = 8; x < w; x += 24) outline(g, pRect(x, h - 21, 16, 12, 1), p.wall, 1.2);
      break;
    }
  }
}

// ---------------------------------------------------------------------------------------------
// Things against the wall.
// ---------------------------------------------------------------------------------------------

function barrel(g: Ctx, x: number, y: number): void {
  soft(g, pPath((p) => {
    p.moveTo(x - 11, y - 30);
    p.quadraticCurveTo(x - 17, y - 15, x - 11, y);
    p.lineTo(x + 11, y);
    p.quadraticCurveTo(x + 17, y - 15, x + 11, y - 30);
    p.closePath();
  }), '#8a5a34');
  line(g, [x - 13.6, y - 22, x + 13.6, y - 22], '#4a4248', 2.4);
  line(g, [x - 13.6, y - 8, x + 13.6, y - 8], '#4a4248', 2.4);
  for (const dx of [-5, 4]) line(g, [x + dx, y - 28, x + dx * 1.2, y - 2], '#6e4628', 1.2);
  soft(g, pEllipse(x, y - 30, 11, 3.2), '#a87448');
}

function crate(g: Ctx, x: number, y: number, s: number): void {
  soft(g, pRect(x, y - s, s, s, 2), '#a87a4a');
  outline(g, pRect(x + 3.5, y - s + 3.5, s - 7, s - 7, 1), '#7a542e', 1.4);
  line(g, [x + 4, y - 4, x + s - 4, y - s + 4], '#7a542e', 2);
}

function candle(g: Ctx, x: number, y: number, h: number): void {
  glow(g, x, y - h - 5, 18, '#ffc860');
  soft(g, pRect(x - 2.6, y - h, 5.2, h, 1.4), '#e8e0c8', 1.1);
  fill(g, pPath((p) => {
    p.moveTo(x, y - h - 10);
    p.quadraticCurveTo(x + 4.4, y - h - 3, x, y - h - 1);
    p.quadraticCurveTo(x - 4.4, y - h - 3, x, y - h - 10);
    p.closePath();
  }), '#ffcf6a');
}

function bigMushroom(g: Ctx, x: number, h: number, r: number, color: string): void {
  soft(g, pPath((p) => {
    p.moveTo(x - 5, FLOOR_Y);
    p.quadraticCurveTo(x - 2, FLOOR_Y - h * 0.5, x - 4, FLOOR_Y - h);
    p.lineTo(x + 4, FLOOR_Y - h);
    p.quadraticCurveTo(x + 2, FLOOR_Y - h * 0.5, x + 7, FLOOR_Y);
    p.closePath();
  }), '#cfc0a8');
  soft(g, pPath((p) => {
    p.moveTo(x - r, FLOOR_Y - h + 2);
    p.bezierCurveTo(x - r, FLOOR_Y - h - r, x + r, FLOOR_Y - h - r, x + r, FLOOR_Y - h + 2);
    p.quadraticCurveTo(x, FLOOR_Y - h + 7, x - r, FLOOR_Y - h + 2);
    p.closePath();
  }), color);
  for (const [dx, dy, k] of [[-0.45, -0.35, 0.15], [0.15, -0.55, 0.19], [0.55, -0.2, 0.11]] as const) dot(g, x + dx * r, FLOOR_Y - h + dy * r, k * r, shade(color, 0.4));
}

function porthole(g: Ctx, x: number, y: number, r: number): void {
  soft(g, pCircle(x, y, r + 4), '#b89a5a', 1.6);
  soft(g, pCircle(x, y, r), '#245f70', 1.2);
  // A fish, looking in.
  fill(g, pEllipse(x - 1, y + 2, r * 0.42, r * 0.26), '#e8a860');
  fill(g, pPoly([x + r * 0.34, y + 2, x + r * 0.62, y - r * 0.12, x + r * 0.62, y + r * 0.4]), '#e8a860');
  dot(g, x - r * 0.28, y + 0.6, 1, INK);
  for (const [dx, dy] of [[-0.5, -0.35], [-0.34, -0.62]] as const) dot(g, x + dx * r, y + dy * r, 1.3, 'rgba(225,250,255,0.8)');
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    dot(g, x + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2), 1, '#6a542a');
  }
}

function portrait(g: Ctx, x: number, y: number, p: ZoneDef['palette']): void {
  soft(g, pRect(x, y, 26, 32, 2), shade(p.accent, -0.15));
  soft(g, pRect(x + 3.5, y + 3.5, 19, 25, 1), shade(p.wall, -0.35), 1);
  fill(g, pCircle(x + 13, y + 13, 5), shade(p.light, -0.25));
  fill(g, pPath((q) => q.ellipse(x + 13, y + 28.5, 8, 9, 0, Math.PI, 0)), shade(p.light, -0.25));
}

/** Things against the wall. Each floor has its own pair; the other two room variants are left bare. */
function props(g: Ctx, z: ZoneDef, second: boolean): void {
  const p = z.palette;
  const f = FLOOR_Y;
  switch (z.id) {
    case 'cellar': {
      if (second) {
        crate(g, 150, f, 28);
        crate(g, 124, f, 20);
      } else {
        barrel(g, 22, f);
        barrel(g, 48, f);
      }
      break;
    }
    case 'flats': {
      if (second) {
        for (const [x, len] of [[28, 44], [164, 54]] as const) {
          limb(g, pPath((q) => {
            q.moveTo(x, 0);
            q.bezierCurveTo(x - 10, len * 0.4, x + 10, len * 0.6, x, len);
          }), '#4f7a52', 2.4, 0.8);
          for (let y = 9; y < len; y += 12) soft(g, pEllipse(x + (y % 2 ? 5 : -5), y, 5, 3, 0.5), '#6fa04a', 1);
        }
      } else {
        bigMushroom(g, 34, 44, 24, p.accent);
      }
      break;
    }
    case 'crypt': {
      if (second) {
        candle(g, 154, f, 20);
        candle(g, 166, f, 30);
        candle(g, 177, f, 14);
      } else {
        soft(g, pPath((q) => {
          q.moveTo(132, f - 6);
          q.lineTo(132, 40);
          q.arc(156, 40, 24, Math.PI, 0);
          q.lineTo(180, f - 6);
          q.closePath();
        }), shade(p.wall, -0.45), 2);
        soft(g, pPoly([146, 36, 166, 36, 171, 54, 164, f - 6, 148, f - 6, 141, 54]), '#6e5040');
      }
      break;
    }
    case 'boiler': {
      if (second) {
        glow(g, 34, f - 16, 40, '#ff8a30');
        soft(g, pRect(14, f - 30, 40, 26, 6), '#4a3430', 1.8);
        for (let x = 22; x <= 46; x += 8) line(g, [x, f - 25, x, f - 9], '#ff9448', 3);
      } else {
        limb(g, track([162, 0, 162, f]), shade(p.wallLight, -0.05), 8, 1.2);
        limb(g, pCircle(162, 46, 13), '#b8483a', 3.4, 1.2);
        line(g, [149, 46, 175, 46], FAINT, 2.4);
        line(g, [162, 33, 162, 59], FAINT, 2.4);
        dot(g, 162, 46, 3, '#d8a860');
      }
      break;
    }
    case 'waterfront': {
      if (second) {
        limb(g, pCircle(162, 44, 15), '#e8e2d8', 7, 1.2);
        for (let i = 0; i < 4; i++) outline(g, pPath((q) => q.arc(162, 44, 15, i * (Math.PI / 2), i * (Math.PI / 2) + 0.6)), '#c94a4a', 7);
      } else {
        porthole(g, 34, 40, 15);
      }
      break;
    }
    case 'penthouse': {
      if (second) {
        for (const s of [-1, 1]) {
          const at = (x: number): number => 162 + s * x;
          soft(g, pPath((q) => {
            q.moveTo(at(22), 10);
            q.lineTo(at(3), 10);
            q.quadraticCurveTo(at(6), 40, at(16), 52);
            q.quadraticCurveTo(at(10), 64, at(11), f - 4);
            q.lineTo(at(23), f - 4);
            q.closePath();
          }), '#7a2a4a');
        }
        limb(g, track([136, 9, 188, 9]), p.accent, 3, 1);
      } else {
        portrait(g, 22, 22, p);
      }
      break;
    }
    default:
      crate(g, 150, f, 28);
  }
}

/** A lamp, or a chandelier if the address calls for it, and the light it throws. */
function lamp(g: Ctx, z: ZoneDef, variant: number): void {
  const p = z.palette;
  const x = ROOM_W / 2;
  const fancy = z.pattern === 'panel' && variant === 0;
  const y = fancy ? 22 : 11;
  const cone = g.createLinearGradient(0, y, 0, FLOOR_Y);
  cone.addColorStop(0, `${p.light}20`);
  cone.addColorStop(1, `${p.light}04`);
  fill(g, pPoly([x - 8, y, x + 8, y, x + 56, FLOOR_Y, x - 56, FLOOR_Y]), cone);
  glow(g, x, y + 2, 38, p.light, '48');
  line(g, [x, 0, x, y - 5], INK, 1.6);
  if (fancy) {
    for (const s of [-1, 1]) {
      for (const [reach, drop] of [[12, 6], [24, 2]] as const) {
        limb(g, pPath((q) => {
          q.moveTo(x, 14);
          q.quadraticCurveTo(x + s * reach * 0.5, 14 + drop + 8, x + s * reach, 12 + drop);
        }), p.accent, 2, 1);
        cel(g, pRect(x + s * reach - 1.6, 5 + drop, 3.2, 7, 1), '#fff4de', 1, 0.6);
        dot(g, x + s * reach, 3 + drop, 2.2, '#ffd27a');
      }
    }
    cel(g, pPoly([x, 12, x + 6, 20, x, 30, x - 6, 20]), p.accent, 1.4, 1.6);
  } else {
    cel(g, pPath((q) => {
      q.moveTo(x - 10, y);
      q.quadraticCurveTo(x - 8, y - 9, x, y - 9);
      q.quadraticCurveTo(x + 8, y - 9, x + 10, y);
      q.closePath();
    }), shade(p.accent, -0.3), 1.6, 1.8);
    cel(g, pPath((q) => q.arc(x, y, 4.4, 0, Math.PI)), p.light, 1.2, 1);
  }
}

/** A dug room: wall, floor, furniture of the era and a lamp. Doorways are placed by the scene, because they depend on neighbours. */
export function drawRoom(z: ZoneDef, variant: number): HTMLCanvasElement {
  const { c, g } = canvas(ROOM_W, ROOM_H);
  const p = z.palette;
  const rnd = noise(z.id.length * 977 + variant * 131);
  g.fillStyle = p.wall;
  g.fillRect(0, 0, ROOM_W, ROOM_H);
  pattern(g, z, rnd);
  // Wash the pattern down until it reads as texture, then put things against it in half the rooms.
  const wash = (color: string, alpha: number): void => {
    g.globalAlpha = alpha;
    g.fillStyle = color;
    g.fillRect(0, 0, ROOM_W, FLOOR_Y);
    g.globalAlpha = 1;
  };
  wash(p.wall, 0.45);
  if (variant === 1 || variant === 2) props(g, z, variant === 2);
  // Knock the wall and everything on it back a step, so tenants and traps stand forward.
  wash(p.wallDark, 0.34);
  // Shadow in the corners, so rooms read as hollows in the rock.
  const shadow = (x0: number, y0: number, x1: number, y1: number, strength: number): void => {
    const grad = g.createLinearGradient(x0, y0, x1, y1);
    grad.addColorStop(0, `rgba(12,8,14,${strength})`);
    grad.addColorStop(1, 'rgba(12,8,14,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, ROOM_W, FLOOR_Y);
  };
  shadow(0, 0, 0, 30, 0.42);
  shadow(0, 0, 34, 0, 0.34);
  shadow(ROOM_W, 0, ROOM_W - 34, 0, 0.34);
  // Every other room has a lamp; a light over every one is a lot of lights.
  const lit = variant === 0 || variant === 2;
  if (lit) lamp(g, z, variant);
  // Skirting, then the floor with a lit top edge.
  fill(g, pRect(0, FLOOR_Y - 7, ROOM_W, 7), shade(p.wallDark, -0.2));
  fill(g, pRect(0, FLOOR_Y, ROOM_W, FLOOR_H), p.floor);
  fill(g, pRect(0, FLOOR_Y, ROOM_W, 4), shade(p.floor, 0.18));
  line(g, [0, FLOOR_Y, ROOM_W, FLOOR_Y], INK, 1.6);
  for (let x = 24; x < ROOM_W; x += 48) line(g, [x, FLOOR_Y + 5, x - 4, ROOM_H], shade(p.floor, -0.25), 1.2);
  // The pool of light under the lamp.
  if (lit) {
    const pool = g.createRadialGradient(ROOM_W / 2, FLOOR_Y, 4, ROOM_W / 2, FLOOR_Y, 56);
    pool.addColorStop(0, `${p.light}3a`);
    pool.addColorStop(1, `${p.light}00`);
    fill(g, pEllipse(ROOM_W / 2, FLOOR_Y + 2, 56, 5), pool);
  }
  return c;
}

// ---------------------------------------------------------------------------------------------
// Rock
// ---------------------------------------------------------------------------------------------

/** Solid rock, waiting for a shovel. The layers run on from tile to tile. */
export function drawRock(z: ZoneDef, variant: number): HTMLCanvasElement {
  const { c, g } = canvas(ROOM_W, ROOM_H);
  const p = z.palette;
  const rnd = noise(z.id.length * 313 + variant * 71 + 5);
  g.fillStyle = p.rock;
  g.fillRect(0, 0, ROOM_W, ROOM_H);
  // Whole numbers of waves across a tile, and the same in every variant, so the edges meet.
  const wave = (y: number, k: number, phase: number): number[] => {
    const pts: number[] = [];
    for (let x = 0; x <= ROOM_W; x += 8) pts.push(x, y + Math.sin((x / ROOM_W) * Math.PI * 2 * k + phase) * 4);
    return pts;
  };
  const band = (top: number[], bottom: number[], color: string): void => {
    const back: number[] = [];
    for (let i = bottom.length - 2; i >= 0; i -= 2) back.push(bottom[i]!, bottom[i + 1]!);
    fill(g, pPoly([...top, ...back]), color);
  };
  band(wave(20, 2, 0.4), wave(50, 1, 2.1), shade(p.rock, 0.05));
  band(wave(78, 1, 4.4), wave(104, 2, 1.3), shade(p.rock, -0.13));
  line(g, wave(78, 1, 4.4), shade(p.rock, -0.24), 1.2);
  const stone = (x: number, y: number, r: number): void => {
    const pts: number[] = [];
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + rnd() * 0.4;
      const rr = r * (0.75 + rnd() * 0.35);
      pts.push(x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.72);
    }
    poly(g, pts);
    g.fillStyle = shade(p.rock, 0.08);
    g.fill();
    g.strokeStyle = p.rockDark;
    g.lineWidth = 1.6;
    g.stroke();
    fill(g, pPoly([pts[8]!, pts[9]!, pts[10]!, pts[11]!, pts[12]!, pts[13]!, x, y]), shade(p.rock, 0.15));
  };
  // A couple of stones, kept clear of the edges.
  for (const [x, y] of [[48, 36], [140, 92]] as const) stone(x + (rnd() - 0.5) * 40, y + (rnd() - 0.5) * 14, 8 + rnd() * 9);
  for (let i = 0; i < 6; i++) dot(g, 6 + rnd() * (ROOM_W - 12), 6 + rnd() * (ROOM_H - 12), 0.8 + rnd() * 1.4, shade(p.rock, 0.18));
  const x = 70 + rnd() * 50;
  const y = 58 + rnd() * 14;
  if (variant === 1) {
    // Somebody's bone.
    const bone = shade(p.rock, 0.2);
    line(g, [x - 11, y + 3, x + 11, y - 3], bone, 4.4);
    for (const [bx, by] of [[x - 12, y + 0.8], [x - 10.6, y + 6], [x + 10.6, y - 6], [x + 12, y - 0.8]] as const) dot(g, bx, by, 3, bone);
  } else if (variant === 2) {
    // A gem nobody has noticed.
    cel(g, pPoly([x, y - 6, x + 5, y - 1.5, x, y + 6, x - 5, y - 1.5]), shade(p.accent, -0.5), 1.2, 1.6);
    line(g, [x - 4, y - 1.5, x + 4, y - 1.5], shade(p.accent, -0.2), 1);
  }
  return c;
}

// ---------------------------------------------------------------------------------------------
// Ways in and out
// ---------------------------------------------------------------------------------------------

/** The arch between two rooms. */
export function drawArch(z: ZoneDef): HTMLCanvasElement {
  const { c, g } = canvas(34, 72);
  // Darker than the wall it's set in, so the way through doesn't shout.
  const stone = shade(z.palette.wallDark, 0.08);
  cel(g, pPath((p) => {
    p.moveTo(3, 72);
    p.lineTo(3, 20);
    p.arc(17, 20, 14, Math.PI, 0);
    p.lineTo(31, 72);
    p.closePath();
  }), stone, 1.4, 2.4);
  const inside = pPath((p) => {
    p.moveTo(8, 72);
    p.lineTo(8, 21);
    p.arc(17, 21, 9, Math.PI, 0);
    p.lineTo(26, 72);
    p.closePath();
  });
  const dark = g.createLinearGradient(8, 0, 26, 0);
  dark.addColorStop(0, '#2a1f28');
  dark.addColorStop(0.5, '#120d12');
  dark.addColorStop(1, '#2a1f28');
  fill(g, inside, dark);
  outline(g, inside, INK, 1.4);
  return c;
}

/**
 * A ladder through a floor, with the hatch open. The top of the canvas is 30 above the upper floor, and
 * the rails reach the floor of the room below.
 */
export function drawLadder(): HTMLCanvasElement {
  const { c, g } = canvas(46, 30 + ROOM_H + 2);
  cel(g, pRect(5, 29, 28, FLOOR_H + 2, 2), '#1c1418', 1.4, 1);
  // Thin and dull: there's one in every room, so it mustn't compete with what's in the room.
  for (const x of [13, 25]) line(g, [x, 16, x, 30 + ROOM_H], '#7a5c42', 2.6);
  for (let y = 24; y < 30 + ROOM_H - 4; y += 16) line(g, [13, y, 25, y], '#6a5040', 2.2);
  return c;
}

/** The lift doors at a floor's entrance, with the floor number lit up above them. */
export function drawLift(z: ZoneDef): HTMLCanvasElement {
  const { c, g } = canvas(52, 82);
  const frame = shade(z.palette.accent, -0.35);
  cel(g, pRect(2, 14, 44, 68, 3), frame, 2, 3);
  cel(g, pRect(7, 21, 16.6, 61, 1), '#c9d2da', 1.4, 2.6);
  cel(g, pRect(24.4, 21, 16.6, 61, 1), '#c9d2da', 1.4, 2.6);
  for (const x of [12, 30]) cel(g, pRect(x, 28, 6, 14, 2), '#7fa8c0', 1.2, 1.4);
  line(g, [24, 22, 24, 81], INK, 1.8);
  // Indicator.
  cel(g, pRect(7, 1, 34, 14, 3), '#2a2030', 1.8, 1.4);
  g.fillStyle = '#ffb45a';
  g.font = 'bold 10px "Trebuchet MS", sans-serif';
  g.textAlign = 'center';
  g.fillText(z.code, 20, 11.6);
  g.textAlign = 'start';
  fill(g, pPoly([31, 10, 37, 10, 34, 4.6]), '#7fd06a');
  // Call button.
  cel(g, pRect(45, 46, 6, 14, 2), '#c9d2da', 1.4, 1);
  dot(g, 48, 50.4, 1.6, '#7fd06a');
  dot(g, 48, 55.6, 1.6, '#4a4248');
  return c;
}

/** The stairs down at a floor's exit. Heroes leave this way, or carry on. `left` turns them round. */
export function drawStairs(z: ZoneDef, left = false): HTMLCanvasElement {
  const { c, g } = canvas(56, 84);
  const stone = shade(z.palette.wallLight, 0.04);
  cel(g, pPath((p) => {
    p.moveTo(3, 84);
    p.lineTo(3, 36);
    p.arc(28, 36, 25, Math.PI, 0);
    p.lineTo(53, 84);
    p.closePath();
  }), stone, 2, 3);
  const inside = pPath((p) => {
    p.moveTo(9, 84);
    p.lineTo(9, 37);
    p.arc(28, 37, 19, Math.PI, 0);
    p.lineTo(47, 84);
    p.closePath();
  });
  fill(g, inside, '#161016');
  g.save();
  g.clip(inside);
  // Steps going down, away from the landing.
  const at = (x: number): number => (left ? 56 - x : x);
  for (let i = 0; i < 5; i++) {
    const x = 9 + i * 8;
    const y = 56 + i * 6.4;
    const step = pPoly([at(x), y, at(x + 9), y, at(x + 9), 86, at(x), 86]);
    fill(g, step, shade(z.palette.floor, 0.42 - i * 0.12));
    line(g, [at(x), y, at(x + 9), y], shade(z.palette.floor, 0.65 - i * 0.12), 1.8);
  }
  limb(g, track([at(10), 43, at(47), 72]), '#c9a06a', 2.6, 1.1);
  for (const [x, y] of [[13, 45.4], [29, 58], [45, 70.6]] as const) limb(g, track([at(x), y, at(x), y + 12]), '#c9a06a', 1.8, 0.9);
  g.restore();
  outline(g, inside, INK, 1.6);
  // The way out, clearly marked.
  cel(g, pRect(8, 2, 40, 18, 3), '#3f8a4a', 1.8, 2);
  g.fillStyle = '#ffffff';
  g.font = 'bold 12px "Trebuchet MS", sans-serif';
  g.textAlign = 'center';
  g.fillText('EXIT', 28, 15.4);
  g.textAlign = 'start';
  return c;
}

// ---------------------------------------------------------------------------------------------
// Upstairs
// ---------------------------------------------------------------------------------------------

/** The street above the building, where the queue waits. */
export function drawStreet(width: number): HTMLCanvasElement {
  const { c, g } = canvas(width, STREET_H);
  const ground = STREET_H - 18;
  const sky = g.createLinearGradient(0, 0, 0, ground);
  sky.addColorStop(0, '#242450');
  sky.addColorStop(0.55, '#4f4478');
  sky.addColorStop(1, '#d49072');
  g.fillStyle = sky;
  g.fillRect(0, 0, width, STREET_H);
  const rnd = noise(42);
  for (let i = 0; i < width / 30; i++) dot(g, rnd() * width, rnd() * 30, rnd() > 0.85 ? 1.3 : 0.7, `rgba(255,248,224,${0.35 + rnd() * 0.5})`);
  // The moon.
  const mx = width * 0.57;
  glow(g, mx, 18, 26, '#fff1c8');
  fill(g, pPath((p) => {
    p.moveTo(mx - 1, 7);
    p.bezierCurveTo(mx + 14, 8, mx + 14, 28, mx - 1, 29);
    p.bezierCurveTo(mx + 6, 23, mx + 6, 13, mx - 1, 7);
    p.closePath();
  }), '#fdf1cc');
  // Rival businesses: one quiet row of roofs, with the odd light still on.
  for (let x = 8; x < width; ) {
    const w = 40 + rnd() * 52;
    const h = 14 + rnd() * 22;
    const colour = '#3a345f';
    fill(g, pRect(x, ground - h, w, h), colour);
    if (rnd() > 0.5) fill(g, pPoly([x - 3, ground - h + 1, x + w / 2, ground - h - 12, x + w + 3, ground - h + 1]), colour);
    if (rnd() > 0.45) fill(g, pRect(x + 8 + rnd() * (w - 22), ground - h + 6, 5, 6, 1), '#e8b47c');
    x += w + 6 + rnd() * 30;
  }
  // Pavement: a kerb and two rows of cobbles.
  fill(g, pRect(0, ground, width, 18), '#43362f');
  for (let row = 0; row < 2; row++) {
    for (let x = -row * 9; x < width; ) {
      const w = 13 + rnd() * 7;
      fill(g, pRect(x, ground + 2.4 + row * 8, w - 1.6, 6.6, 3), shade('#6e5a4a', (rnd() - 0.5) * 0.14));
      x += w;
    }
  }
  line(g, [0, ground, width, ground], '#a08a74', 2.4);
  line(g, [0, ground + 1.8, width, ground + 1.8], INK, 1);
  // A couple of lamp posts past the gatehouse, clear of the buttons on the right.
  for (let x = 300; x < width - 200; x += 340) {
    glow(g, x, 36, 30, '#ffd27a');
    limb(g, track([x, ground + 4, x, 40]), '#4a4258', 3, 1);
    cel(g, pRect(x - 4, ground + 1, 8, 5, 1.5), '#4a4258', 1.2, 1);
    cel(g, pRect(x - 5, 31, 10, 11, 2), '#ffe0a0', 1.4, 1.6);
    cel(g, pPoly([x - 7, 31, x, 25, x + 7, 31]), '#4a4258', 1.4, 1);
  }
  return c;
}

/** The gatehouse on the street: where tickets are sold. */
export function drawGate(open: boolean): HTMLCanvasElement {
  const { c, g } = canvas(120, 84);
  // Stonework.
  cel(g, pRect(12, 26, 96, 56, 3), '#8a7464', 2.2, 4);
  for (let row = 0; row < 5; row++) {
    const y = 36 + row * 10;
    line(g, [13, y, 107, y], '#6a574a', 1);
    for (let x = 20 + (row % 2) * 10; x < 106; x += 20) line(g, [x, y, x, y + 10], '#6a574a', 1);
  }
  // Tiled roof and a pennant.
  limb(g, track([98, 20, 98, 2]), '#6b4a33', 2, 0.9);
  cel(g, pPoly([99, 2, 116, 6.5, 99, 11]), open ? '#6fbf5a' : '#d94a4a', 1.4, 1.2);
  const roof = pPoly([3, 28, 24, 6, 96, 6, 117, 28]);
  cel(g, roof, '#a8433a', 2.2, 3);
  g.save();
  g.clip(roof);
  for (let row = 0; row < 3; row++) {
    for (let x = 4 + (row % 2) * 5; x < 118; x += 10) outline(g, pPath((p) => p.arc(x, 8 + row * 7, 5, 0, Math.PI)), '#7d2e28', 1.2);
  }
  g.restore();
  // The doorway.
  const door = pPath((p) => {
    p.moveTo(42, 82);
    p.lineTo(42, 58);
    p.arc(60, 58, 18, Math.PI, 0);
    p.lineTo(78, 82);
    p.closePath();
  });
  cel(g, pPath((p) => {
    p.moveTo(37, 82);
    p.lineTo(37, 57);
    p.arc(60, 57, 23, Math.PI, 0);
    p.lineTo(83, 82);
    p.closePath();
  }), '#b09a86', 1.8, 2.4);
  if (open) {
    fill(g, door, '#1c1418');
    g.save();
    g.clip(door);
    glow(g, 60, 80, 30, '#ffb45a');
    g.restore();
    outline(g, door, INK, 1.8);
  } else {
    cel(g, door, '#8a5e38', 1.8, 3);
    for (const x of [51, 60, 69]) line(g, [x, 44, x, 81], '#5a3a22', 1.4);
    for (const y of [56, 72]) {
      line(g, [43, y, 77, y], '#4a4248', 3);
      for (const x of [47, 73]) dot(g, x, y, 1.2, '#c9d2da');
    }
    cel(g, pRect(56, 62, 8, 7, 1.5), '#f2c14e', 1.4, 1.2);
  }
  // Ticket window on one side, a lantern on the other.
  cel(g, pRect(17, 49, 16, 17, 2), open ? '#ffd78a' : '#3a3044', 1.6, 2);
  line(g, [25, 49, 25, 66], INK, 1.2);
  cel(g, pRect(14, 66, 22, 5, 1.5), '#a8784a', 1.4, 1);
  glow(g, 95, 55, 17, '#ffd27a');
  cel(g, pRect(91, 49, 8, 11, 2), '#ffe0a0', 1.4, 1.4);
  cel(g, pPoly([89, 49, 95, 43, 101, 49]), '#4a4248', 1.2, 0.8);
  // The sign.
  cel(g, pRect(27, 14, 66, 17, 3), '#f0dfb4', 1.8, 2);
  g.fillStyle = INK;
  g.font = 'bold 12px "Trebuchet MS", sans-serif';
  g.textAlign = 'center';
  g.fillText(open ? 'OPEN' : 'CLOSED', 60, 27);
  g.textAlign = 'start';
  return c;
}
