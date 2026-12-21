/** Room interiors, solid rock, the street above, and the lift and stairs, all per floor palette. */
import type { ZoneDef } from '../../data/types';
import { INK, canvas, circle, ellipse, ink, line, noise, poly, rrect, shade, type Ctx } from './draw';

export const ROOM_W = 192;
export const ROOM_H = 128;
export const FLOOR_H = 14;
export const STREET_H = 88;

function pattern(g: Ctx, z: ZoneDef, rnd: () => number): void {
  const p = z.palette;
  const w = ROOM_W;
  const h = ROOM_H - FLOOR_H;
  switch (z.pattern) {
    case 'brick': {
      g.strokeStyle = p.wallDark;
      g.lineWidth = 1.4;
      for (let row = 0; row * 14 < h; row++) {
        const y = row * 14;
        line(g, [0, y, w, y], p.wallDark, 1.2);
        for (let x = (row % 2) * 16; x < w; x += 32) line(g, [x, y, x, y + 14], p.wallDark, 1.2);
      }
      for (let i = 0; i < 6; i++) {
        rrect(g, Math.floor(rnd() * 6) * 32 + (rnd() > 0.5 ? 16 : 0) + 2, Math.floor(rnd() * 7) * 14 + 2, 28, 10, 1);
        g.fillStyle = rnd() > 0.5 ? p.wallLight : shade(p.wall, -0.08);
        g.fill();
      }
      break;
    }
    case 'fungus': {
      for (let i = 0; i < 26; i++) {
        circle(g, rnd() * w, rnd() * h, 2 + rnd() * 6);
        g.fillStyle = rnd() > 0.4 ? p.wallLight : p.wallDark;
        g.globalAlpha = 0.6;
        g.fill();
        g.globalAlpha = 1;
      }
      for (let i = 0; i < 4; i++) {
        const x = rnd() * (w - 20) + 10;
        const y = h - 4;
        g.beginPath();
        g.ellipse(x, y - 8, 7, 5, 0, Math.PI, 0);
        g.closePath();
        ink(g, p.accent, 1.2);
        line(g, [x, y - 8, x, y], INK, 2);
      }
      break;
    }
    case 'crypt': {
      for (let row = 0; row * 24 < h; row++) {
        for (let col = 0; col * 38 < w; col++) {
          const x = col * 38 + (row % 2) * 19 - 19;
          rrect(g, x + 2, row * 24 + 2, 34, 20, 3);
          g.fillStyle = rnd() > 0.5 ? p.wallLight : p.wall;
          g.fill();
          g.strokeStyle = p.wallDark;
          g.lineWidth = 1.2;
          g.stroke();
        }
      }
      if (rnd() > 0.4) {
        const x = 30 + rnd() * 120;
        circle(g, x, 40, 6);
        ink(g, '#e9e2cf', 1.2);
      }
      break;
    }
    case 'pipes': {
      for (let i = 0; i < 3; i++) {
        const y = 14 + i * 28 + rnd() * 6;
        line(g, [0, y, w, y], INK, 8);
        line(g, [0, y, w, y], i % 2 ? p.wallLight : p.accent, 5);
        for (let x = 20 + rnd() * 30; x < w; x += 50 + rnd() * 30) {
          rrect(g, x, y - 6, 6, 12, 1);
          ink(g, p.wallDark, 1);
        }
      }
      line(g, [w - 30, 0, w - 30, h], INK, 8);
      line(g, [w - 30, 0, w - 30, h], p.wallLight, 5);
      break;
    }
    case 'waves': {
      for (let row = 0; row * 16 < h; row++) {
        for (let col = 0; col * 16 < w; col++) {
          rrect(g, col * 16 + 1, row * 16 + 1, 14, 14, 2);
          g.fillStyle = (row + col) % 2 ? p.wall : p.wallLight;
          g.fill();
        }
      }
      for (let i = 0; i < 3; i++) {
        const y = 24 + i * 30;
        g.beginPath();
        for (let x = 0; x <= w; x += 4) g.lineTo(x, y + Math.sin(x / 10 + i) * 3);
        g.strokeStyle = p.accent;
        g.lineWidth = 2;
        g.globalAlpha = 0.5;
        g.stroke();
        g.globalAlpha = 1;
      }
      break;
    }
    case 'panel': {
      for (let x = 0; x < w; x += 24) {
        rrect(g, x + 2, 4, 20, h - 30, 2);
        g.strokeStyle = p.wallDark;
        g.lineWidth = 1.4;
        g.stroke();
      }
      line(g, [0, h - 22, w, h - 22], p.accent, 3);
      rrect(g, 0, h - 20, w, 20, 0);
      g.fillStyle = p.wallDark;
      g.fill();
      break;
    }
  }
}

function decor(g: Ctx, z: ZoneDef, variant: number, rnd: () => number): void {
  const p = z.palette;
  const floorY = ROOM_H - FLOOR_H;
  if (variant === 1) {
    // A cobweb in a corner.
    g.strokeStyle = 'rgba(255,255,255,0.35)';
    g.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(28 - i * 6, 2 + i * 7);
      g.stroke();
      g.beginPath();
      g.arc(0, 0, 8 + i * 6, 0, Math.PI / 2);
      g.stroke();
    }
  } else if (variant === 2) {
    // A framed picture of somebody's nan.
    const x = 18 + rnd() * 120;
    rrect(g, x, 20, 20, 24, 2);
    ink(g, p.accent, 1.4);
    rrect(g, x + 3, 23, 14, 18, 1);
    g.fillStyle = shade(p.wall, -0.3);
    g.fill();
    circle(g, x + 10, 30, 3.5);
    g.fillStyle = shade(p.light, -0.2);
    g.fill();
  } else if (variant === 3) {
    // A crack.
    const x = 40 + rnd() * 100;
    line(g, [x, 10, x + 6, 22, x - 3, 34, x + 4, 48], shade(p.wallDark, -0.3), 1.6);
  }
  // A light, so it doesn't look abandoned. It is not.
  const lx = ROOM_W / 2;
  const grad = g.createRadialGradient(lx, 6, 2, lx, 30, 90);
  grad.addColorStop(0, `${p.light}55`);
  grad.addColorStop(1, `${p.light}00`);
  g.fillStyle = grad;
  g.fillRect(0, 0, ROOM_W, floorY);
  line(g, [lx, 0, lx, 6], INK, 1.4);
  ellipse(g, lx, 8, 4, 3);
  ink(g, p.light, 1.2);
}

/** A dug room: wall, floor and a lamp. Doorways are drawn by the scene, because they depend on neighbours. */
export function drawRoom(z: ZoneDef, variant: number): HTMLCanvasElement {
  const { c, g } = canvas(ROOM_W, ROOM_H);
  const p = z.palette;
  const rnd = noise(z.id.length * 977 + variant * 131);
  g.fillStyle = p.wall;
  g.fillRect(0, 0, ROOM_W, ROOM_H);
  pattern(g, z, rnd);
  decor(g, z, variant, rnd);
  // Floor
  g.fillStyle = p.floor;
  g.fillRect(0, ROOM_H - FLOOR_H, ROOM_W, FLOOR_H);
  line(g, [0, ROOM_H - FLOOR_H, ROOM_W, ROOM_H - FLOOR_H], shade(p.floor, 0.25), 2);
  for (let x = 10; x < ROOM_W; x += 34) line(g, [x, ROOM_H - FLOOR_H + 4, x + 14, ROOM_H - FLOOR_H + 4], shade(p.floor, -0.25), 1);
  // Soft shadow at the edges, so rooms read as hollows in the rock.
  const edge = g.createLinearGradient(0, 0, 0, ROOM_H);
  edge.addColorStop(0, 'rgba(0,0,0,0.28)');
  edge.addColorStop(0.18, 'rgba(0,0,0,0)');
  edge.addColorStop(0.85, 'rgba(0,0,0,0)');
  edge.addColorStop(1, 'rgba(0,0,0,0.25)');
  g.fillStyle = edge;
  g.fillRect(0, 0, ROOM_W, ROOM_H);
  return c;
}

/** Solid rock, waiting for a shovel. */
export function drawRock(z: ZoneDef, variant: number): HTMLCanvasElement {
  const { c, g } = canvas(ROOM_W, ROOM_H);
  const p = z.palette;
  const rnd = noise(z.id.length * 313 + variant * 71 + 5);
  g.fillStyle = p.rock;
  g.fillRect(0, 0, ROOM_W, ROOM_H);
  for (let i = 0; i < 18; i++) {
    const x = rnd() * ROOM_W;
    const y = rnd() * ROOM_H;
    const r = 6 + rnd() * 16;
    poly(g, [x - r, y, x - r * 0.4, y - r * 0.7, x + r * 0.5, y - r * 0.6, x + r, y + r * 0.1, x + r * 0.3, y + r * 0.7, x - r * 0.6, y + r * 0.5]);
    g.fillStyle = rnd() > 0.5 ? p.rockDark : shade(p.rock, 0.08);
    g.fill();
  }
  for (let i = 0; i < 10; i++) {
    circle(g, rnd() * ROOM_W, rnd() * ROOM_H, 1 + rnd() * 2);
    g.fillStyle = shade(p.rock, 0.25);
    g.fill();
  }
  return c;
}

/** The lift doors at a floor's entrance. */
export function drawLift(z: ZoneDef): HTMLCanvasElement {
  const { c, g } = canvas(48, 76);
  rrect(g, 2, 2, 44, 72, 3);
  ink(g, shade(z.palette.accent, -0.35));
  rrect(g, 7, 10, 16, 62, 1);
  ink(g, '#c9d2da', 1.4);
  rrect(g, 25, 10, 16, 62, 1);
  ink(g, '#c9d2da', 1.4);
  rrect(g, 14, 3, 20, 6, 2);
  g.fillStyle = '#1c1520';
  g.fill();
  g.fillStyle = '#ff9448';
  g.font = 'bold 5px sans-serif';
  g.fillText(z.code, 18, 8);
  return c;
}

/** The stairs down at a floor's exit. Heroes leave this way, or carry on. */
export function drawStairs(z: ZoneDef): HTMLCanvasElement {
  const { c, g } = canvas(56, 60);
  for (let i = 0; i < 5; i++) {
    rrect(g, 4 + i * 10, 8 + i * 10, 52 - i * 10, 10, 1);
    ink(g, shade(z.palette.floor, 0.15 + i * 0.05), 1.4);
  }
  rrect(g, 2, 0, 20, 12, 2);
  ink(g, '#3f8a4a', 1.4);
  g.fillStyle = '#fff';
  g.font = 'bold 6px sans-serif';
  g.fillText('EXIT', 4.5, 8.5);
  return c;
}

/** The street above the building, where the queue waits. */
export function drawStreet(width: number): HTMLCanvasElement {
  const { c, g } = canvas(width, STREET_H);
  const sky = g.createLinearGradient(0, 0, 0, STREET_H);
  sky.addColorStop(0, '#3b3a6b');
  sky.addColorStop(1, '#c9876a');
  g.fillStyle = sky;
  g.fillRect(0, 0, width, STREET_H);
  const rnd = noise(42);
  // Rival businesses on the skyline.
  for (let x = 0; x < width; ) {
    const w = 40 + rnd() * 60;
    const h = 24 + rnd() * 34;
    g.fillStyle = rnd() > 0.5 ? '#2c2a4e' : '#34315a';
    g.fillRect(x, STREET_H - 18 - h, w, h);
    for (let wy = STREET_H - 12 - h; wy < STREET_H - 26; wy += 10) {
      for (let wx = x + 6; wx < x + w - 8; wx += 12) {
        if (rnd() > 0.55) {
          g.fillStyle = '#ffd08a';
          g.fillRect(wx, wy, 5, 5);
        }
      }
    }
    x += w + 4 + rnd() * 20;
  }
  g.fillStyle = '#5b4a3e';
  g.fillRect(0, STREET_H - 18, width, 18);
  line(g, [0, STREET_H - 18, width, STREET_H - 18], '#8a7461', 2);
  for (let x = 0; x < width; x += 26) line(g, [x, STREET_H - 9, x + 12, STREET_H - 9], '#4a3b31', 1.4);
  return c;
}

/** The gatehouse on the street: where tickets are sold. */
export function drawGate(open: boolean): HTMLCanvasElement {
  const { c, g } = canvas(120, 80);
  rrect(g, 8, 18, 104, 60, 3);
  ink(g, '#6b4f3e');
  poly(g, [2, 22, 60, 2, 118, 22]);
  ink(g, '#9a3b34');
  rrect(g, 36, 34, 48, 44, 2);
  ink(g, open ? '#1c1418' : '#7a5a3a', 1.8);
  if (!open) {
    for (let i = 0; i < 4; i++) line(g, [40 + i * 12, 36, 40 + i * 12, 76], '#4a3424', 2);
  }
  rrect(g, 20, 6, 80, 14, 2);
  ink(g, '#efe0b8', 1.6);
  g.fillStyle = INK;
  g.font = 'bold 9px sans-serif';
  g.textAlign = 'center';
  g.fillText(open ? 'OPEN' : 'CLOSED', 60, 16);
  return c;
}
