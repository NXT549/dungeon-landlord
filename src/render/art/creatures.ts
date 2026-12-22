/**
 * Everyone in the game, drawn from the `art` descriptions in src/data. A new face in new clothes needs no
 * drawing code; a new hat, prop or body shape needs one entry here.
 *
 * The proportions are chibi on purpose. In a card a portrait is about 40 pixels tall, so the head, the
 * eyes and one signature prop have to carry it. The rest is for anybody who looks closer.
 */
import type { CreatureArt } from '../../data/types';
import { INK, at, box, canvas, cel, dot, etch, fill, ink, inside, oval, shade, stitch, type Ctx } from './draw';
import { hold } from './props';

/** Logical size of a creature canvas. Feet stand at FEET. */
export const CW = 64;
export const CH = 72;
const FEET = 66;

const METAL = '#cbd5de';
const GOLD = '#f2c14e';
const WHITE = '#ffffff';
const CREAM = '#fff6e3';
const RED = '#d9483b';
const LEATHER = '#6b4a33';
const BOOT = '#4a3428';

/** Where the face is, so hats, eyes and beards can find it. All of them are drawn for a head of radius 12.5 at 0,0. */
interface Head {
  x: number;
  y: number;
  r: number;
}

type Extra = NonNullable<CreatureArt['extras']>[number];
const has = (art: CreatureArt, extra: Extra): boolean => art.extras?.includes(extra) ?? false;
const onHead = (g: Ctx, h: Head, draw: () => void): void => at(g, h.x, h.y, h.r / 12.5, draw);

/** Hats that cover the ears. */
const COVERED = new Set<CreatureArt['hat']>(['helm', 'hood', 'scarf', 'bonnet']);

// ---------------------------------------------------------------------------------------------
// Faces
// ---------------------------------------------------------------------------------------------

/** One eye: a white, an iris, a pupil looking the way the creature faces, and a glint. */
function eye(g: Ctx, x: number, y: number, lid: string | null): void {
  const white = oval(x, y, 3.3, 3.8);
  fill(g, white, WHITE);
  inside(g, white, () => {
    fill(g, box(x - 4, y - 5, 8, 3), 'rgba(34, 32, 43, 0.16)');
    dot(g, x + 0.9, y + 0.6, 2.5, '#7a5433');
    dot(g, x + 0.9, y + 0.6, 1.9, INK);
    dot(g, x + 0.1, y - 0.5, 0.85, WHITE);
    dot(g, x + 1.9, y + 1.7, 0.4, WHITE);
    if (lid) fill(g, box(x - 5, y - 5, 10, 4.7), lid);
  });
  if (lid) {
    ink(g, `M${x - 3.3} ${y - 0.4}h6.6`, INK, 1.3);
    ink(g, `M${x - 2.4} ${y + 4.9}q2.4 1.1 4.6-.2`, shade(lid, -0.3), 0.7);
  }
  ink(g, white, 'rgba(34, 32, 43, 0.6)', 0.7);
  if (!lid) ink(g, `M${x - 3.3} ${y - 0.7}Q${x - 2.8} ${y - 3.9} ${x} ${y - 3.9}T${x + 3.3} ${y - 0.7}`, INK, 1.2);
}

/** Creatures face right, so their features sit a little right of the middle of the head. */
function eyes(g: Ctx, art: CreatureArt): void {
  const kind = art.eyes ?? 'dots';
  const brow = has(art, 'beard') ? beardColor(art) : art.hat === 'hair' ? art.hatColor! : INK;
  const L = -3;
  const R = 6.2;
  const y = 0.8;
  switch (kind) {
    case 'glow':
      for (const x of [L, R]) {
        dot(g, x, y, 3.7, INK);
        dot(g, x + 0.3, y, 2.8, '#c98d1b');
        dot(g, x + 0.4, y, 2.1, '#fff3a0');
        dot(g, x - 0.3, y - 0.7, 0.7, WHITE);
      }
      break;
    case 'visor':
      cel(g, 'M-6.6-3.6h19.6q1.6 0 1.6 1.7v4.3q0 1.7-1.7 1.7h-19.5q-1.7 0-1.7-1.7v-4.3q0-1.7 1.7-1.7z', shade(art.hatColor ?? METAL, -0.32), 1);
      fill(g, box(-6.6, -1.8, 19.6, 4.6, 2.3), INK);
      for (const x of [-0.9, 7.4]) {
        dot(g, x, 0.6, 1.5, '#bfe4ff');
        dot(g, x - 0.4, 0.2, 0.55, WHITE);
      }
      break;
    default: {
      const lid = kind === 'sleepy' ? shade(art.skin, -0.08) : null;
      eye(g, L, y, lid);
      eye(g, R, y, lid);
      if (kind === 'angry') ink(g, `M${L - 3.9} ${y - 6}L${L + 2.8} ${y - 3.1}M${R + 3.9} ${y - 6}L${R - 2.5} ${y - 3.1}`, INK, 2.2);
      else if (kind === 'sleepy') ink(g, 'M-6.2-4.9h5.8M3.2-6.6q3-1.5 5.9.3', brow, 1.4);
      else ink(g, 'M-6.3-5q2.8-1.9 5.3-.6M3.8-6.1q2.7-1.5 5.3.3', brow, 1.4);
    }
  }
}

const beardColor = (art: CreatureArt): string =>
  art.hat === 'wizard' ? '#e8e8ee' : art.hat === 'tonsure' ? art.hatColor! : shade(art.alt, 0.1);

/** Skin, ears, nose, mouth and whatever has happened to them. */
function face(g: Ctx, art: CreatureArt, plain = false): void {
  const { skin } = art;
  const line = shade(skin, -0.36);
  if (!plain) {
    if (!COVERED.has(art.hat)) {
      cel(g, oval(-11.6, 2.4, 2.9, 3.7, -0.2), shade(skin, -0.07), 0.8);
      ink(g, 'M-12.7 1q1.9-.8 2 1.3-1.3.3-.8 1.8', line, 0.7);
      if (has(art, 'earring')) ink(g, oval(-12.2, 7, 1.5, 1.9), GOLD, 0.9);
    }
    cel(g, oval(0, 0, 12.5), skin, 2.8);
    // The nose, if there's anybody in there.
    if (skin !== INK) fill(g, 'M.5 5.7Q1.5 2.7 3 3.1 5.7 4.2 5.2 6 2.9 7.2.5 5.7z', shade(skin, -0.17));
  }
  if ((art.eyes ?? 'dots') === 'dots') {
    for (const x of [-8.3, 10]) {
      fill(g, oval(x, 5.8, 2.5, 1.7), 'rgba(224, 96, 84, 0.42)');
      ink(g, `M${x - 1.2} 6.5l.7-1.3M${x} 6.6l.7-1.3M${x + 1.2} 6.5l.6-1.2`, 'rgba(165, 48, 29, 0.5)', 0.5);
    }
  }
  if (has(art, 'freckles'))
    for (const [x, y] of [[-8, 5], [-6, 6.3], [-8.8, 7], [8.2, 5.3], [10, 5.9], [9, 7.2]] as const) dot(g, x, y, 0.5, line);
  if (has(art, 'soot'))
    for (const [x, y, r] of [[-7.5, 6, 2.2], [9.3, -5.5, 1.7], [-4, -9.3, 1.9]] as const) etch(g, oval(x, y, r, r * 0.7, -0.5), 'hatch', 2);
  if (has(art, 'warpaint')) for (const y of [4.2, 6.6, 9]) ink(g, `M-10.9 ${y}l5.7-.8`, '#3f7fd0', 1.5);
  if (has(art, 'scar')) ink(g, 'M8.8-8l-1.3 14M7.3-5l2.6.4M7 3.8l2.6.4', line, 0.8);
  eyes(g, art);
  switch (art.eyes ?? 'dots') {
    case 'dots':
      ink(g, 'M-.6 8.2Q2.5 11 5.3 7.9M-1.2 7.8l.9.7M5.9 7.5l-.8.6', INK, 1.2);
      break;
    case 'angry':
      fill(g, box(-2, 7.2, 8.2, 3.5, 1.4), WHITE);
      ink(g, 'M-2 9h8.2M.1 7.3v3.3M2.1 7.3v3.3M4.1 7.3v3.3', INK, 0.6);
      ink(g, box(-2, 7.2, 8.2, 3.5, 1.4), INK, 1.1);
      break;
    case 'sleepy':
      ink(g, 'M-.4 8.8q2.5-.4 5 .3M5.4 9.1l.8-.6', INK, 1.2);
      break;
    default:
      break;
  }
}

/** Things stuck on the front of a face. */
function faceExtras(g: Ctx, art: CreatureArt): void {
  if (has(art, 'mask')) {
    cel(g, 'M-12 4Q2 7 12.1 3.6 11.5 13.5 2 14.5-10.5 12.5-12 4z', '#7a2f3a', 1.8);
    ink(g, 'M-9 7.5q5 2.5 9 2M10.5 6q-3 3.5-6 4M-4 11.5q3 1.5 6 1', shade('#7a2f3a', -0.4), 0.7);
    stitch(g, 'M-11.3 5.6Q2 8.6 11.8 5.2', '#c9828c', 0.6);
  }
  if (has(art, 'beard')) {
    const hair = beardColor(art);
    const strand = shade(hair, -0.32);
    const beard = 'M-9.6 4Q-11 11-7.5 15.5-6.7 17.8-4.6 17.5-3.3 20.3-.6 19.7 1.6 22 4 19.9 6.8 20.3 7.8 17.3 10.2 16.8 10.3 14 12.7 9.5 11.5 3.6 8 8.6 2 8.2-5 8.4-9.6 4z';
    cel(g, beard, hair, 2);
    inside(g, beard, () => {
      ink(g, 'M-8 7.5q0 5 2.5 9M-5 10q0 4.5 2.8 8.5M-1.6 11.5q0 4 1.5 8M2.2 12v8M5.8 11q.3 4-1.3 8.5M9 9q0 4.5-2.5 8.5', strand, 0.7);
      ink(g, 'M-6.5 9q.2 4 2 7M4 12.5v6M7.5 11q0 3-1.3 6', shade(hair, 0.35), 0.6);
    });
    if (art.eyes !== 'visor') whiskers(g, shade(hair, 0.16), strand);
  } else if (has(art, 'moustache')) {
    const hair = art.hatColor ?? INK;
    cel(g, 'M2.3 7C-.5 5-3.5 6-5 8.5-6.5 10.5-9.5 10-9.5 7.5-11.5 12-6 13.5-2.5 11.5 0 10.2 1.5 9.5 2.3 9.5 3.5 9.5 5 10.3 7.5 11.5 11 13.5 16 11.5 13.5 7.5 13.5 10 10.5 10.5 9 8.5 7.5 6 4.8 5 2.3 7z', hair, 1);
    ink(g, 'M-7 10.5q3-.5 5-2M11 10.5q-3-.5-5-2', shade(hair, 0.4), 0.6);
  }
  if (has(art, 'eyepatch')) {
    ink(g, 'M-12.3-5L13-8.5', INK, 1.4);
    cel(g, 'M-7.4-2.6Q-3-4.6 1.2-2.9 1.6 4.3-2.9 5.1-7.5 4.5-7.4-2.6z', '#2c2430', 1.2);
    stitch(g, 'M-6.3-1.7Q-3-3.3.2-2-.2 3.3-3 4-6.3 3.4-6.3-1.7z', '#8b7d78', 0.45, 1);
  }
  if (has(art, 'glasses')) {
    for (const x of [-3, 6.4]) {
      fill(g, oval(x, 1.2, 4.6, 4.3), 'rgba(191, 228, 255, 0.28)');
      ink(g, oval(x, 1.2, 4.6, 4.3), INK, 1);
      ink(g, `M${x - 2.2} -.6l1.7-1.5`, WHITE, 0.8);
    }
    ink(g, 'M1.5.6q.2-.9.5 0M-7.6.5l-4.5-1.3', INK, 1);
  }
  if (has(art, 'monocle')) {
    fill(g, oval(6.3, 0.8, 4.9), 'rgba(255, 246, 227, 0.22)');
    ink(g, oval(6.3, 0.8, 4.9), shade(GOLD, -0.25), 1.9);
    ink(g, oval(6.3, 0.8, 4.9), GOLD, 1.1);
    stitch(g, 'M10.8 3Q12.5 9 8.5 14', shade(GOLD, -0.2), 0.9, 0.9);
  }
}

function whiskers(g: Ctx, color: string, line: string): void {
  cel(g, 'M2.4 7.2C.5 5-3.2 5.4-6 9c2.6.7 5.5.8 8.4-.9 2.9 1.7 5.8 1.6 8.2.9C8 5.4 4.3 5 2.4 7.2z', color, 0.9);
  ink(g, 'M-4 8.2q2.5-.2 4.5-1.2M8.7 8.2q-2.3-.2-4.3-1.2M2.4 7.2v.9', line, 0.6);
}

// ---------------------------------------------------------------------------------------------
// Hats
// ---------------------------------------------------------------------------------------------

function star(x: number, y: number, r: number): string {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    d += `${i ? 'L' : 'M'}${x + Math.cos(a) * rad} ${y + Math.sin(a) * rad}`;
  }
  return `${d}z`;
}

/** Everything that hangs down behind a head, drawn before the body. */
function hairBehind(g: Ctx, art: CreatureArt): void {
  const c = art.hat === 'hair' || art.hat === 'laurel' ? (art.hat === 'laurel' ? '#4d2e22' : art.hatColor!) : shade(art.alt, 0.1);
  if (has(art, 'bun')) {
    cel(g, oval(-6.5, -15, 5.8, 5.2), c, 1.8);
    ink(g, 'M-11-16q3-4 7.5-3M-11.5-13.5q4-4 9.5-2.5M-9.5-11q3-2.5 6.5-1.5', shade(c, -0.35), 0.7);
    ink(g, 'M-15-19L1-11.5', GOLD, 1.3);
    dot(g, -15.5, -19.3, 1.5, RED);
  }
  if (has(art, 'ponytail')) {
    cel(g, 'M-9-9.5Q-21.5-12-21.5.5-21.5 9-16 14-16.5 8-13.5 5-9 1-9-9.5z', c, 2.4);
    ink(g, 'M-12-7.5q-6.5 2-6.5 9 0 5 1.5 9M-10.5-4q-4.5 2-4.5 7.5', shade(c, -0.35), 0.8);
    cel(g, oval(-11.5, -7.5, 2.2, 3, 0.5), RED, 0.8);
  }
  if (has(art, 'plume')) {
    cel(g, 'M1-13C1-26.5-14.5-28-18.5-14.5-12.5-18-10-13-7-9.5z', RED, 2);
    ink(g, 'M-1-15q-5-7.5-12.5-5M-2.5-13.5q-4-5-9.5-4M-7-23l2 5M-11.5-22l2.5 4.5M-15-19.5l3 2.5', shade(RED, -0.4), 0.7);
  }
}

/** A braid, hanging from a point: three strands, and a ribbon. */
function braid(g: Ctx, x: number, y: number, c: string): void {
  for (const [i, r] of [3, 2.9, 2.6, 2.3].entries()) {
    cel(g, oval(x + (i % 2 ? 0.5 : -0.3), y + i * 3.8, r, 2.5), c, 0.9);
    ink(g, `M${x - 1.6} ${y - 0.8 + i * 3.8}q1.8 1.7 3.2.3`, shade(c, -0.35), 0.6);
  }
  cel(g, `M${x - 1.6} ${y + 13.3}h3.5l1 4.2-2.7-1.2-2.7 1.4z`, RED, 0.7);
}

const HATS: Record<NonNullable<CreatureArt['hat']>, (g: Ctx, c: string, art: CreatureArt) => void> = {
  helm(g, c, art) {
    const line = shade(c, -0.42);
    const open = art.eyes !== 'visor';
    if (has(art, 'wings') && open) {
      for (const s of [-1, 1]) {
        at(g, s * 12, -7, 1, () => {
          g.scale(s, 1);
          cel(g, 'M-1 3Q1-7 10-13 9-9.5 10.5-8.5 8.5-7.5 9.5-4.5 6.5-4.5 7-1.5 4-1.5 3.5 3z', CREAM, 1.2);
          ink(g, 'M1 1q2-6 8-11M3 0q2-3.5 5.5-6.5M4.5 0q1-1.5 3-2.8', '#b9ab8d', 0.6);
        });
      }
    }
    if (open) cel(g, 'M-14.2 10V-1A14.2 14.2 0 0 1 14.2-1V2.5L11.8 3V-4H-8V10.5Q-11 12-14.2 10z', c, 3);
    else cel(g, 'M-14.2 8.5V-1A14.2 14.2 0 0 1 14.2-1V8.5Q2 17.5-14.2 8.5z', c, 3);
    ink(g, 'M-10.5-6.5Q-9-12.5-3-14M-12.5 3v4', shade(c, 0.5), 0.9);
    // A ridge over the top, and a brow band with its rivets.
    cel(g, 'M-1.3-15.8Q1.2-16.7 3.7-15.5L3.3-5H-.9z', shade(c, -0.08), 0.8);
    cel(g, 'M-14.7-6.7H14.7V-3.3H-14.7z', shade(c, -0.22), 1);
    for (const x of [-12, -7.3, -2.6, 2.1, 6.8, 11.5]) dot(g, x, -5, 0.75, shade(c, 0.45));
    if (open) {
      cel(g, 'M0-4h3.2V3.7q-1.6 1.7-3.2 0z', shade(c, -0.08), 0.7);
      for (const y of [1, 4.5, 8]) dot(g, -11.2, y, 0.7, line);
    } else {
      ink(g, 'M1.2 3.5V13M4.5 6v4.2M7.5 6v3.6M10.5 6v2.7', INK, 1.2);
      ink(g, 'M-14.2 5.5Q0 13.5 14.2 5.5', line, 0.7);
      for (const [x, y] of [[-10, 3], [-6.5, 5], [-10.5, 6]] as const) dot(g, x, y, 0.7, line);
    }
  },
  horns(g, c, art) {
    for (const s of [-1, 1]) {
      at(g, 0, 0, 1, () => {
        g.scale(s, 1);
        cel(g, 'M7.7-8.2Q19.5-11.5 18.5-22.5 13.5-13.5 1.8-11.8z', c, 1.6);
        ink(g, 'M9-11.7q.6 1.5.3 3.2M12-13.2q1.2 1.5 1 3.2M14.7-15.5q1.5 1.2 1.6 2.7M16.7-18.2l1.4 1.4', shade(c, -0.4), 0.7);
      });
    }
    if (art.body === 'small') return;
    cel(g, 'M-13.3-4A13.3 13.3 0 0 1 13.3-4Q0-8-13.3-4z', '#7b828c', 2.4);
    cel(g, 'M-14-6.3Q0-10.3 14-6.3V-2.8Q0-6.8-14-2.8z', LEATHER, 1);
    for (const x of [-10, -5, 0, 5, 10]) dot(g, x, -6.7 + Math.abs(x) * 0.17, 0.9, GOLD);
  },
  hood(g, c, art) {
    const line = shade(c, -0.4);
    fill(g, 'M11 4C10.5-9.5-8.5-11.5-9.5 5L-6.9 5.5C-6.3-7.5 8.6-6.3 8.9 3z', 'rgba(34, 32, 43, 0.4)');
    cel(g, 'M-15.5 12Q-20.5-11.2-2-16.7 17.5-15.7 15.5 2L13 9 11 4C10.5-9.5-8.5-11.5-9.5 5z', c, 3);
    ink(g, 'M-15.7 8q-2-12 5.5-19M-12.7 9.5q-2.2-9 2-15M4-15.7q6.5 1.7 8.3 8.7M-3-15.5q-4 1.2-6 4', line, 0.8);
    ink(g, 'M12.2 5.5C12-10.8-10-13-11 6.5', has(art, 'robe') ? GOLD : shade(c, 0.28), 0.9);
  },
  wizard(g, c, art) {
    const line = shade(c, -0.42);
    cel(g, 'M-11.5-7.5Q-5-19.5-13-21.5-3-28.5 4-21.5 10.5-12.5 11.5-7.5z', c, 3);
    ink(g, 'M-7-10.5Q-1.5-18-7-21.5M-12.5-21.5Q-6-21-3-23.5M7.5-15.5Q3-15 1.5-18', line, 0.8);
    cel(g, oval(0, -7.3, 19.8, 3.7), c, 1.6);
    stitch(g, 'M-17.8-6.7Q0-2.3 17.8-6.7', shade(c, 0.35), 0.6);
    cel(g, 'M-10.3-11.3Q0-8 9.7-11.7L11.5-7.7Q0-4.5-11.7-7.5z', shade(c, -0.35), 1);
    cel(g, box(-2.5, -10.6, 5.5, 4.8, 0.6), GOLD, 0.7);
    fill(g, box(-1.1, -9.3, 2.7, 2.2, 0.3), shade(c, -0.35));
    fill(g, star(3.5, -15.5, 2.7), '#ffe07a');
    // A crescent moon, and a patch where something got through.
    fill(g, 'M-3.2-22.5a2.6 2.6 0 1 0 2.7 3.8 2.1 2.1 0 0 1-2.7-3.8z', '#ffe07a');
    if (art.eyes !== 'glow') {
      cel(g, 'M6.7-14l3 1.2-1.2 2.8-3-1.2z', RED, 0.6);
      stitch(g, 'M6.2-14.6l4.2 1.7-1.7 3.9', CREAM, 0.45, 0.8);
    }
  },
  mitre(g, c) {
    cel(g, 'M-10-7Q-10.5-13-9.5-18.5-4-23.5.5-25.5 5-23.5 9.7-18.5 10.5-13 10-7z', c, 2.6);
    ink(g, 'M-8.3-9.5Q-8.7-13.5-8-17.5-3.5-21.5.5-23.5 4.5-21.5 8.2-17.5 8.7-13.5 8.3-9.5', GOLD, 1.1);
    cel(g, 'M-10.6-10.8Q0-7.7 10.6-10.8L10.2-5.8Q0-2.8-10.2-5.8z', GOLD, 1.2);
    for (const [x, color] of [[-6.5, RED], [-2, '#3f9b8f'], [2.8, RED], [7.2, '#3f9b8f']] as const) {
      dot(g, x, -7.1 + Math.abs(x) * 0.02, 1.3, color);
      dot(g, x - 0.4, -7.5, 0.4, WHITE);
    }
    cel(g, 'M-.8-21.5h2.6v3h3.2v2.6h-3.2v5.4h-2.6v-5.4h-3.2v-2.6h3.2z', RED, 0.8);
  },
  feather(g, c) {
    cel(g, 'M4-11Q21.5-18.5 16.5-26.5 5-22.5 4-11z', '#f0ddb0', 1.4);
    ink(g, 'M4-10.5Q8.5-19 15.7-25.5M6.3-16l-.6-3M8.5-18.7l-.2-3.2M10.9-21.2l.4-2.8M7-14.7l5-.3M9.5-17.7l5.2-.8M12.3-21l3.7-1', '#a5673c', 0.6);
    cel(g, 'M-13.3-4A13.3 13.3 0 0 1 13.3-4Q2.5-7-13.3-4z', c, 2.6);
    ink(g, 'M-7-14q-1.5 3-1.5 7M0-16.7q-.8 4-.6 9M6.5-15q1.5 3.5 1.5 8', shade(c, -0.35), 0.7);
    cel(g, 'M-14.6-4.5Q0-10 15-5 14.3-1.5 12.3-1.5 0-6-13-1Q-14.8-2.5-14.6-4.5z', shade(c, -0.18), 1.2);
    stitch(g, 'M-13.3-3.7Q0-8.5 13.7-3.7', shade(c, 0.5), 0.6);
  },
  band(g, c) {
    const hair = LEATHER;
    cel(g, 'M-12.5-6.5L-20-3-16.5-2-19 2.5-11.5-2z', c, 1);
    cel(g, 'M-13-1.5L-15.8-11.5-7.8-10.5-6.5-19 0-14 6.3-20 8.3-10.8 15.2-8 12.8-3.5Q0-6.9-13-1.5z', hair, 2.4);
    ink(g, 'M-12-9.5L-10-5M-5.5-15.5L-3.5-8M0-13V-8M5.5-16.5L4.5-8M12-7.5L9-5.5', shade(hair, -0.4), 0.8);
    cel(g, 'M-13.3-7.5Q0-11 13.3-7.5V-2.7Q0-6.2-13.3-2.7z', c, 1.2);
    stitch(g, 'M-12.5-6.3Q0-9.7 12.5-6.3M-12.5-4Q0-7.4 12.5-4', shade(c, 0.5), 0.5);
    cel(g, oval(1.5, -6.9, 2.2, 1.9), METAL, 0.7);
  },
  tricorn(g, c) {
    cel(g, 'M7-14Q19-29 21.5-15.5 17-19 10.5-10z', CREAM, 1.4);
    ink(g, 'M9.5-13Q16-22.5 20.5-18.5M13-18.5l1.5-4M16-20.2l1.8-2.6', '#b9ab8d', 0.6);
    cel(g, 'M-19.7-5Q0-10.5 19.7-5 12.5-16 5.6-19.5 0-14.8-5.6-19.5-12.5-16-19.7-5z', c, 2.4);
    ink(g, 'M-17-6.6Q-10.5-15.7-5.4-17.6 0-13 5.4-17.6 10.5-15.7 17-6.6', GOLD, 1.2);
    ink(g, 'M-18-6Q0-11.2 18-6', shade(c, 0.35), 0.7);
    // A cockade: he's on the council.
    cel(g, oval(1.2, -11.3, 3.2), CREAM, 1);
    dot(g, 1.2, -11.3, 2, RED);
    dot(g, 1.2, -11.3, 0.8, GOLD);
  },
  cap(g, c, art) {
    cel(g, 'M-12.9-4.5A12.9 12.9 0 0 1 12.9-4.5Q0-6.5-12.9-4.5z', c, 2.2);
    ink(g, 'M-8-14Q-9.5-9-9-5.5M0-17.2V-6M8-14Q9.5-9 9-5.5', shade(c, -0.4), 0.7);
    dot(g, 0, -17.3, 1.3, shade(c, -0.2));
    cel(g, 'M-13.2-7Q0-10 13.2-7V-3Q0-6-13.2-3z', shade(c, -0.25), 1);
    cel(g, 'M2-4.5Q12-7 20.5-3.2 20.5-1 18-.8 10-3 3.5-1.7z', shade(c, -0.35), 1);
    if (art.body === 'bones') return;
    cel(g, 'M-1.3-12.3l2.8-1 2.8 1v2.8q-.8 2-2.8 2.8-2-.8-2.8-2.8z', GOLD, 0.7);
  },
  hair(g, c) {
    const line = shade(c, -0.34);
    cel(g, 'M-14 5C-17-16.5 12.5-21 14.2-2 9.5-2.5 6.5-4.5 4.4-8-1.2-2-6.9-5.5-7.7.5-14 5z', c, 2.6);
    ink(g, 'M-12.7 2Q-12.5-9-3.5-13M-10.5-.5Q-9.5-7.5-1.5-10.8M4-8.5Q0-12.5 5-15M6.5-6.5Q6-11 10.5-10.5M9-5Q10-7.5 13-6', line, 0.8);
    ink(g, 'M-11.3-4.5Q-9-10.7-3-13.7M5.5-9.8Q6-12.7 9-12.5', shade(c, 0.4), 0.8);
  },
  laurel(g, c) {
    const hair = '#4d2e22';
    cel(g, 'M-14 6C-16.5-16.5 12.5-20 14-2 8.5-7.5 0-8.5-8.3-6-8.5 1-14 6z', hair, 2.6);
    ink(g, 'M-12.7 2.5Q-13-8-4-12.5M-10.5-1Q-9.5-8-1-11M2-14Q9-12.5 11.5-6', shade(hair, 0.35), 0.7);
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        at(g, s * (12.7 - i * 3.4), -6.5 - i * 1.7, 1, () => {
          cel(g, 'M-3.4 0Q0-3 3.6 0 0 3-3.4 0z', '#7fb04f', 0.8);
          ink(g, 'M-2.5 0h5', '#4f7a2c', 0.5);
        }, s * (0.9 - i * 0.15));
      }
    }
    cel(g, oval(0.3, -12.5, 2.2, 1.9), c, 0.7);
  },
  toque(g, c) {
    cel(g, 'M-10.5-8L-12-13.5Q-18-17.5-13.5-22.5-9.5-27-4-24.5 0-28.5 5-25 11.5-27 13.8-22 17-16.5 11.7-13.2L11-8z', c, 2.8);
    ink(g, 'M-12-13.5q3-.5 5-3M11.5-13.3q-3-.7-4.7-3.2M-4-24.5q-.8 2 .8 3.5M5-25q1 1.8-.3 3.5M-6-9.5V-15M-1.5-8.5V-15.5M3-8.5V-15.5M7.5-9.5V-15', '#b9b2a4', 0.7);
    cel(g, 'M-12-9.5Q0-6 12-9.5L11.6-4Q0-1-11.6-4z', shade(c, -0.05), 1.4);
    stitch(g, 'M-11-5.5Q0-2.5 11-5.5', '#b9b2a4', 0.6);
  },
  scarf(g, c) {
    cel(g, 'M-12 1.5L-20 1-17.5 4-20.5 8.5-11 5.5z', c, 1);
    cel(g, 'M-13.8 7C-17-17 13-20.5 14-3 8.5-8.5-2-9.2-9-5-9.3 1-13.8 7z', c, 2.6);
    fill(g, 'M-9-4.8Q2-10.5 13.7-2.8 9-1.5 5-4.5-2-1-9-4.8z', '#2f2118');
    ink(g, 'M-6-5.5q4-1.8 8.5-1.3M6.5-5.5q3 .5 5 2', '#6b4a33', 0.6);
    for (const [x, y] of [[-11, -5], [-7.5, -10.5], [-1.5, -13.5], [5, -13], [10, -8.5], [-12, 1], [1, -10]] as const) dot(g, x, y, 1, CREAM);
    ink(g, 'M-13.2 5Q-13.5-1-10.5-5.5', shade(c, -0.35), 0.7);
  },
  tonsure(g, c) {
    ink(g, 'M-3.5-10.6Q-1-11.6 1.5-11', 'rgba(255, 255, 255, 0.6)', 1);
    cel(g, 'M-13.4 3.5Q-15.5-7-10-9.7-7-7.7-2-7.5 6-7.2 9.8-9.2 14.6-6 13.3 1 12.5-3 10.8-4.5 3-5.5-7.3-4.3-9.2-2-9.7 3-11.7 5-13.4 3.5z', c, 1.4);
    ink(g, 'M-12.7 0Q-12-5-8.5-7.5M-10.5-.5Q-9.5-4-6-6.2M-2-6.2l1 1.3M4-6l-.3 1.3M9.5-7.5q2 1.5 2.5 4', shade(c, -0.4), 0.7);
  },
  topper(g, c) {
    at(g, 0, 0, 1, () => {
      cel(g, 'M-9.8-7L-11.2-21.5Q0-24.5 11.2-21.5L9.8-7z', c, 3);
      ink(g, 'M-7.5-13.5L-8.4-19', shade(c, 0.5), 1);
      ink(g, 'M-11-20.6Q0-17.8 11-20.6', shade(c, -0.4), 0.7);
      cel(g, 'M-10.3-12.5Q0-9.3 10.3-12.5L9.8-7Q0-4-9.8-7z', '#f2b632', 1.2);
      // Somebody's train ticket.
      cel(g, 'M4-15.5l5.5-1.5 1.5 6-5.5 1.5z', CREAM, 0.6);
      ink(g, 'M5.5-14l3-.8M6-12.3l3-.8', RED, 0.6);
      cel(g, 'M-18.5-9Q0-2.5 18.5-9 18-4.5 14.5-4 0 0-14.5-4-18-4.5-18.5-9z', c, 1.4);
      ink(g, 'M-17-7Q0-1.3 17-7', shade(c, 0.35), 0.7);
    }, -0.09);
  },
  pot(g, c) {
    ink(g, 'M-14-15.5h-4.5v5h4.5M14-15.5h4.5v5h-4.5', shade(c, -0.3), 1.9);
    cel(g, 'M-14.3-6V-15.5Q-14.3-19.5-10-19.5H10Q14.3-19.5 14.3-15.5V-6z', c, 3);
    ink(g, 'M-11.5-9V-16', shade(c, 0.55), 1.1);
    ink(g, 'M-7-17.5q1.5 2.5 0 5M-9-18q.8 1.5.2 3', shade(c, -0.3), 0.8);
    // It has been hit with something. Probably a rolling pin.
    ink(g, 'M3-16.5q2.5 1.5 1.5 4.5M4.5-14.5l2.5-.5', shade(c, -0.45), 0.8);
    cel(g, 'M-15.7-8.5H15.7V-4.3H-15.7z', shade(c, -0.14), 1.3);
    for (const x of [-12, -4, 4, 12]) dot(g, x, -6.4, 0.9, shade(c, 0.5));
  },
  eyeshade(g, c) {
    cel(g, 'M-12.7-6.5Q0-10.5 12.5-6.5L12.7-3.2Q0-7.2-12.8-3.2z', '#2f3342', 1);
    fill(g, 'M-6-7.7Q7-11 14.5-5.5L21.5-.5Q9-3.2-4.5-3.2z', c);
    ink(g, 'M-4.5-3.2Q9-3.2 21.5-.5', shade(c, -0.4), 1);
    ink(g, 'M2-7.5l4.5 3.3M7.5-7.3l5 3.5', 'rgba(255, 255, 255, 0.6)', 1);
  },
  bonnet(g, c) {
    cel(g, 'M6-11.5Q-3-20.5-13-13.5-19.5-5.5-14 5-9 8.5-5.5 5-9.5-4.5 6-11.5z', c, 2.6);
    ink(g, 'M-12.5 3Q-16.5-6-9-13.5M-8.5 4Q-13-5-3-14', shade(c, -0.35), 0.7);
    cel(g, 'M8.5-12Q5-15 1-13-9.5-8.5-8 4.5-6.5 8.5-3 7.5-5.5-5 8.5-12z', CREAM, 1.2);
    ink(g, 'M5.5-13.5l.5 2M1.5-13l1 2.5M-3-10.5l1.8 2M-6-6.5l2.3 1.2M-7.8-1.5l2.7.3M-7.5 3.5l2.7-.7', '#c2a47c', 0.6);
    for (const [x, y] of [[-10.5, -11], [-14, -6.5], [-7, -14.5]] as const) {
      for (let i = 0; i < 5; i++) dot(g, x + Math.cos(i * 1.257) * 1.5, y + Math.sin(i * 1.257) * 1.5, 1.1, RED);
      dot(g, x, y, 0.9, GOLD);
    }
  },
};

/** A whole head: hair behind is separate, because the body comes between. */
function headOn(g: Ctx, art: CreatureArt, h: Head, plain = false): void {
  onHead(g, h, () => {
    face(g, art, plain);
    faceExtras(g, art);
    if (art.hat) HATS[art.hat](g, art.hatColor ?? shade(art.main, -0.2), art);
    // The visor belongs on top of the helmet; everyone else's hat sits on top of their eyes.
    if (art.eyes === 'visor') eyes(g, art);
  });
}

// ---------------------------------------------------------------------------------------------
// Clothes
// ---------------------------------------------------------------------------------------------

function boot(g: Ctx, x: number, color: string): void {
  at(g, x, FEET, 1, () => {
    cel(g, 'M-4.5 0V-6Q0-7.8 3.5-5.7 8.2-4.7 7.8 0z', color, 1.4);
    fill(g, 'M-4.7-1.2H8Q8.2 0 7.7.4H-4.7z', shade(color, -0.45));
    cel(g, 'M-5.1-7.5Q0-9.3 4.3-7.3V-4.9Q0-6.7-5.1-5.1z', shade(color, 0.22), 0.9);
    ink(g, 'M.5-3.4q2-.8 4.3-.2M1.5-4.6q1.5-.5 3-.2', shade(color, 0.4), 0.6);
  });
}

function legs(g: Ctx, art: CreatureArt, top: number, spread: number, width = 6.6): void {
  const cloth = shade(art.alt, -0.08);
  for (const s of [-1, 1]) {
    const x = 32 + s * spread;
    cel(g, box(x - width / 2, top, width, FEET - 3 - top, 2), cloth, 1.4);
    boot(g, x, BOOT);
  }
  // One knee has been out of this pair before.
  cel(g, `M${29.5 - spread} ${top + 5.2}l3.6-.4.3 3.2-3.6.4z`, shade(art.alt, 0.25), 0.5);
}

/** A sleeve, its cuff, and the hand at the end of it. */
function arm(
  g: Ctx, x0: number, y0: number, x1: number, y1: number, sleeve: string, cuff: string | null, skin: string, r: number, width = 6,
): void {
  const mid = (t: number): string => `${x0 + (x1 - x0) * t} ${y0 + (y1 - y0) * t}`;
  ink(g, `M${mid(0)}L${mid(0.85)}`, sleeve, width);
  ink(g, `M${mid(0.3)}l1.6.2M${mid(0.45)}l1.8.1`, shade(sleeve, -0.34), 0.7);
  if (cuff) {
    g.lineCap = 'butt';
    ink(g, `M${mid(0.62)}L${mid(0.84)}`, cuff, width + 0.9);
    g.lineCap = 'round';
  }
  cel(g, oval(x1, y1, r), skin, 1.2);
}

/** The lines between somebody's fingers, once their hand has closed on something. */
const fingers = (g: Ctx, x: number, y: number, skin: string): void =>
  ink(g, `M${x - 0.8} ${y - 1.5}h3M${x - 0.6} ${y + 0.2}h3.1M${x - 0.8} ${y + 1.8}h2.5`, shade(skin, -0.38), 0.6);

/** Everything that hangs behind the body, drawn first. `w` is half its width. */
function behind(g: Ctx, art: CreatureArt, head: Head, top: number, bottom: number, w: number): void {
  const left = 32 - w;
  const right = 32 + w;
  if (has(art, 'cape')) {
    const cape =
      `M${left + 2} ${top + 1}H${right - 2}Q${right + 3} ${bottom - 4} ${right + 4.5} ${FEET - 3}` +
      `Q${right - 2} ${FEET - 1.5} ${right - 6} ${FEET - 3}Q32 ${FEET} ${left} ${FEET - 2.5}` +
      `Q${left - 5} ${FEET - 0.5} ${left - 9} ${FEET - 2}Q${left - 3} ${bottom - 9} ${left + 2} ${top + 1}z`;
    const folds =
      `M${left} ${top + 9}Q${left - 1} ${bottom} ${left - 4} ${FEET - 4}` +
      `M${left + 3} ${top + 14}Q${left + 2} ${bottom + 2} ${left + 1} ${FEET - 5}` +
      `M${right + 1} ${top + 12}Q${right + 2} ${bottom} ${right + 2} ${FEET - 5}`;
    cel(g, cape, art.alt, 3.4);
    ink(g, folds, shade(art.alt, -0.4), 0.8);
    inside(g, cape, () => ink(g, `M${left - 10} ${FEET - 2.5}Q32 ${FEET} ${right + 6} ${FEET - 3.5}`, shade(art.alt, 0.35), 1.5));
  }
  if (has(art, 'backpack')) {
    cel(g, box(left - 10, top, 14, 20, 4), '#a8804e', 2.4);
    etch(g, box(left - 10, top, 14, 20, 4), 'check', 0.8);
    cel(g, box(left - 11, top - 4.5, 16, 6.5, 3), '#6f8a5a', 1.2);
    ink(g, `M${left - 8} ${top - 1.2}h3M${left - 9.2} ${top - 2.5}a1.6 1.6 0 1 0 1.5 2.4`, '#4a6138', 0.7);
    cel(g, box(left - 8.5, top + 10, 9, 7.5, 2), '#8d6438', 1);
    dot(g, left - 4, top + 13, 0.9, GOLD);
    // Leeks, for the walk.
    ink(g, `M${left - 6} ${top - 3}l-3-8M${left - 4} ${top - 3}l-.5-9`, '#e9e4c9', 1.9);
    ink(g, `M${left - 9} ${top - 11}l-2.5-4M${left - 9} ${top - 11}l.5-4.5M${left - 4.5} ${top - 12}l-1.5-4M${left - 4.5} ${top - 12}l2-3.8`, '#3f9b46', 1.7);
  }
  if (has(art, 'highcollar')) {
    for (const s of [-1, 1]) {
      cel(g, `M${32 + s * 4} ${top + 5}L${32 + s * 19} ${head.y - 4}Q${32 + s * 18} ${top + 2} ${32 + s * 13} ${top + 8}z`, art.alt, 1.8);
      ink(g, `M${32 + s * 9} ${top + 4}L${32 + s * 17} ${head.y}`, shade(art.alt, -0.35), 0.7);
    }
  }
  onHead(g, head, () => hairBehind(g, art));
}

/** What's worn from the neck to the belt. Drawn with 0,0 at the collar; `w` is half as wide as the chest. */
function outfit(g: Ctx, art: CreatureArt, w: number, h: number): void {
  const robe = has(art, 'robe');
  const bare = has(art, 'bare');
  const { main, alt } = art;
  const cloth = bare ? art.skin : main;
  const line = shade(cloth, -0.4);
  const trunk = `M${-w} 8Q${-w} 0 ${8 - w} 0H${w - 8}Q${w} 0 ${w} 8V${h - 4}Q${w + 1} ${h + 1} ${w + 0.5} ${h + 2}Q0 ${h + 4} ${-w - 0.5} ${h + 2}Q${-w - 1} ${h + 1} ${-w} ${h - 4}z`;
  const gown = `M${3 - w} 0H${w - 3}Q${w + 1} 6 ${w + 4.5} 28Q0 31.5 ${-w - 4.5} 28Q${-w - 1} 6 ${3 - w} 0z`;
  const shape = robe ? gown : trunk;
  cel(g, shape, cloth, 3.4);
  inside(g, shape, () => {
    if (has(art, 'mail')) etch(g, shape, 'mail');
    if (has(art, 'motley')) {
      // A minstrel's lozenges.
      let d = '';
      for (let i = -4; i < 5; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) d += `M${i * 3} ${j * 5 - 2.5}l1.5 2.5-1.5 2.5-1.5-2.5z`;
      fill(g, d, alt);
    }
    if (robe) {
      ink(g, `M${4 - w} 12Q${2 - w} 20 ${-w - 1} 28M${w - 3} 14Q${w - 2} 21 ${w + 1} 28M-3.5 17q-.5 6-2 12M6.5 18q.5 6 1 11`, line, 0.8);
      ink(g, `M${-w - 6} 25.5Q0 29 ${w + 6} 25.5`, alt, 2.6);
      stitch(g, `M${-w - 6} 25.5Q0 29 ${w + 6} 25.5`, shade(alt, 0.45), 0.7, 1.6);
      ink(g, 'M2 2L3 29', alt, 3);
      ink(g, 'M.4 2L1.4 29M3.6 2L4.6 29', shade(alt, -0.35), 0.5);
    } else if (!bare) {
      ink(g, `M${3 - w} 9q1.5 4 1 9M${w - 3} 9q-1.5 4-1 9`, line, 0.7);
      ink(g, `M${-w - 1} ${h + 0.6}Q0 ${h + 2.6} ${w + 1} ${h + 0.6}`, alt, 1.5);
    } else ink(g, `M${3 - w} 7q4 3.5 ${w - 4} 2.5 5 1 ${w - 3}-2.5M1.5 9.5v7M${5 - w} 14q3 1 5 .3M${w - 4} 14q-3 1-4.5.3`, line, 0.7);
    // The head's shadow.
    fill(g, oval(0, -0.5, w - 1, 4), 'rgba(34, 32, 43, 0.24)');
  });

  if (has(art, 'tabard')) {
    const cote = 'M-6 1H8.5L9.5 23Q2 25.5-6.5 23z';
    cel(g, cote, alt, 2.4);
    fill(g, 'M-6 1H1.3V12H-6.3zM1.3 12H9L9.5 23Q5 24.5 1.3 24.4z', shade(alt, 0.42));
    ink(g, cote, GOLD, 0.9);
    fill(g, 'M4.6 4.2l1.2 1.6 2-.3-.8 1.8 1 1.7-2-.1-1.2 1.6-.6-1.9-1.9-.5 1.7-1.1z', GOLD);
    fill(g, 'M-3.2 14.5l1.2 1.6 2-.3-.8 1.8 1 1.7-2-.1-1.2 1.6-.6-1.9-1.9-.5 1.7-1.1z', GOLD);
  }
  if (has(art, 'vest')) {
    cel(g, `M-2.5 0H7L6 ${h + 0.5}H-.5z`, CREAM, 1.2);
    cel(g, `M${2 - w} 1Q${-w} 3 ${-w} 8V${h - 5}L-1.5 ${h - 1.5}V14L-3.5 0z`, main, 1.6);
    cel(g, `M${w - 2} 1Q${w} 3 ${w} 8V${h - 5}L4.5 ${h - 1.5}V14L7 0z`, main, 2);
    ink(g, `M${3.5 - w} 12.5h4.5`, line, 0.9);
    for (const y of [9.5, 13]) dot(g, 1.6, y, 0.8, shade(main, -0.3));
    ink(g, `M4.5 14q3 2.5 ${w - 5} .5`, GOLD, 0.8);
  }
  if (has(art, 'apron')) {
    const c = bare ? main : CREAM;
    const bib = `M-5 6.5H8.5V13L${w - 1} 14.5 ${w - 0.5} ${h + 4}Q1.5 ${h + 6.5} ${1.5 - w} ${h + 4}L${2 - w} 14.5-5 13z`;
    ink(g, `M-4.5 7L${4 - w} 1M8 7L${w - 4} 1`, shade(c, -0.15), 1.7);
    cel(g, bib, c, 2);
    stitch(g, `M-4 7.7H7.5M${3 - w} ${h + 2.6}Q1.5 ${h + 5} ${w - 2} ${h + 2.6}`, shade(c, -0.45), 0.6);
    cel(g, box(-2.5, 15, 8.5, 6, 1.2), shade(c, -0.09), 1);
    ink(g, 'M-2.5 16.6h8.5', shade(c, -0.4), 0.6);
    if (bare) for (const [x, y] of [[-4, 8], [7.5, 8]] as const) dot(g, x, y, 1, METAL);
    else ink(g, 'M3.5 11q1.5-1 2.5.2M-1.5 12.3q.8-.5 1.5 0', '#c98d1b', 0.7);
  }
  if (!robe && !(has(art, 'apron') && !bare) && !has(art, 'tabard')) {
    // A belt, and a buckle that has been let out a notch.
    const y = h - 5.5;
    const belt = has(art, 'motley') ? LEATHER : shade(alt, -0.12);
    cel(g, `M${-w} ${y - 2.2}Q0 ${y - 0.2} ${w} ${y - 2.2}V${y + 1.8}Q0 ${y + 3.8} ${-w} ${y + 1.8}z`, belt, 1);
    if (!bare) stitch(g, `M${1 - w} ${y - 1.3}Q0 ${y + 0.6} ${w - 1} ${y - 1.3}`, shade(alt, 0.4), 0.45, 1.1);
    cel(g, box(-1, y - 2.4, 6.2, 5.8, 1), bare ? METAL : GOLD, 0.8);
    fill(g, box(0.5, y - 0.9, 3.2, 2.8, 0.4), shade(alt, -0.3));
    ink(g, `M.8 ${y + 0.5}h3.6`, bare ? METAL : GOLD, 0.8);
  }
  if (robe) {
    ink(g, `M${2.5 - w} 15.5Q2 19 ${w - 2.5} 15.5`, shade(alt, -0.3), 2.2);
    ink(g, `M${2.5 - w} 15Q2 18.5 ${w - 2.5} 15`, GOLD, 0.8);
    ink(g, 'M-2.5 17.5l-1.3 6M-1 17.5l.3 7', shade(alt, -0.3), 1.5);
  }
  torsoExtras(g, art, w, h);
}

function torsoExtras(g: Ctx, art: CreatureArt, w: number, h: number): void {
  const { alt } = art;
  if (has(art, 'sash')) {
    ink(g, `M${2 - w} 3L${w - 2} ${h - 7}`, INK, 5.2);
    ink(g, `M${2 - w} 3L${w - 2} ${h - 7}`, LEATHER, 4);
    stitch(g, `M${3 - w} 2L${w - 1} ${h - 8}`, '#c99a63', 0.5, 1.1);
    for (const t of [0.25, 0.5, 0.75]) dot(g, 2 - w + (2 * w - 4) * t, 3.4 + (h - 10) * t, 0.9, GOLD);
    cel(g, box(w - 9.5, h - 12, 9.5, 8.5, 2), '#a8804e', 1);
    cel(g, `M${w - 10} ${h - 12.5}h10.5v3.5l-5.2 2-5.3-2z`, '#8d6438', 0.8);
    dot(g, w - 4.8, h - 7.7, 0.9, GOLD);
  }
  if (has(art, 'knives')) {
    for (const [x, y] of [[-w + 4.5, 3], [-w + 8, 6], [-w + 11.5, 9]] as const) {
      ink(g, `M${x} ${y}l1.5-3.5`, INK, 1.9);
      ink(g, `M${x - 0.5} ${y + 1}l-1.5 3.5`, METAL, 1.7);
    }
  }
  if (has(art, 'emblem')) {
    at(g, 1.8, 8, 0.85, () => {
      let rays = '';
      for (let i = 0; i < 12; i++) rays += `M${Math.cos(i * 0.524) * 4} ${Math.sin(i * 0.524) * 4}L${Math.cos(i * 0.524) * (i % 2 ? 6 : 7.5)} ${Math.sin(i * 0.524) * (i % 2 ? 6 : 7.5)}`;
      ink(g, rays, GOLD, 1.4);
      cel(g, oval(0, 0, 4.3), GOLD, 1.2);
      ink(g, 'M-1.5-.6h.01M1.7-.6h.01M-1.3 1.4q1.4 1 2.8 0', shade(GOLD, -0.5), 0.9);
    });
  }
  if (has(art, 'stars'))
    for (const [x, y, r] of [[-5, 10, 2.8], [7.5, 13.5, 2.4], [-3.5, 22, 2.3], [8.5, 22.5, 1.9]] as const) fill(g, star(x, y, r), '#ffe07a');
  if (has(art, 'rosary')) {
    stitch(g, `M${3 - w} 2Q-3 12 1 13.5 6 12 ${w - 3} 2`, '#7a3b1d', 1.7, 0.1);
    let beads = '';
    for (let i = 0; i <= 10; i++) beads += `M${3 - w + ((2 * w - 6) * i) / 10} ${2 + Math.sin((i / 10) * Math.PI) * 11}h.01`;
    ink(g, beads, '#7a3b1d', 2);
    cel(g, 'M.2 13h2.2v2.2h2.2v2.1h-2.2v3.7h-2.2v-3.7h-2.2v-2.1h2.2z', GOLD, 0.6);
  }
  if (has(art, 'chain')) {
    // A chain of office. It is mostly office.
    let links = '';
    for (let i = 0; i <= 8; i++) links += `M${2 - w + ((2 * w - 4) * i) / 8} ${2.5 + Math.sin((i / 8) * Math.PI) * 9}h.01`;
    ink(g, links, shade(GOLD, -0.3), 3.6);
    ink(g, links, GOLD, 2.6);
    cel(g, oval(0, 13.5, 3.6), GOLD, 1);
    fill(g, star(0, 13.5, 2.1), RED);
  }
  if (has(art, 'medals')) {
    for (const [x, c] of [[-w + 5, RED], [-w + 9, '#3f7fd0']] as const) {
      cel(g, `M${x - 1.6} 6h3.2v4.2l-1.6 1.2-1.6-1.2z`, c, 0.5);
      ink(g, `M${x} 6.2v4`, CREAM, 0.7);
      cel(g, oval(x, 12.6, 1.8), GOLD, 0.6);
    }
  }
  if (has(art, 'keys')) {
    ink(g, oval(-w + 4, h - 0.5, 2.7), shade(METAL, -0.3), 1.1);
    for (const [dx, len] of [[-1.5, 5], [0.8, 6.5], [2.7, 5]] as const) {
      ink(g, `M${-w + 4 + dx * 0.6} ${h + 1.5}l${dx * 0.5} ${len}`, dx > 0 && dx < 2 ? GOLD : METAL, 1.1);
      ink(g, `M${-w + 4 + dx * 1.1} ${h + 1.5 + len}h1.5`, dx > 0 && dx < 2 ? GOLD : METAL, 1.1);
    }
  }
  if (has(art, 'pouch')) {
    cel(g, `M${w - 8} 15.5q3.5-1.5 7 0 2.5 6-1 8.5-5 1-6.5-1-1.5-4 .5-7.5z`, '#a8804e', 1.2);
    ink(g, `M${w - 8} 17q3.5 1 7 0`, LEATHER, 0.9);
    // Something medicinal is escaping.
    ink(g, `M${w - 6} 15l-1.5-4M${w - 4} 14.7l.5-4.5M${w - 2.5} 15l2-3.5`, '#5c8f3a', 1);
    for (const [x, y] of [[w - 7.5, 10.5], [w - 3.5, 9.7], [w - 0.5, 11]] as const) dot(g, x, y, 1.2, '#c3a8e6');
  }
  if (has(art, 'ruff')) {
    for (let i = -4; i <= 4; i++) cel(g, oval(i * 3.3, 1.6 + (i % 2 ? 1.3 : 0), 3), '#f6efe2', 0.9);
    for (let i = -4; i <= 4; i++) ink(g, `M${i * 3.3} ${1 + (i % 2 ? 1.3 : 0)}v2.4`, '#c2a47c', 0.5);
  }
  if (has(art, 'cravat')) {
    cel(g, 'M-7 .5Q1.5 5.5 10 .5L10.5 3.5Q1.5 8.5-7.5 3.5z', RED, 1);
    cel(g, 'M.5 4.5L-3 12.5 1.5 11 4.5 13.5 4 4.5z', RED, 1);
    for (const [x, y] of [[-4, 3.5], [6, 3.8], [0.7, 8.5], [2.8, 6.6]] as const) dot(g, x, y, 0.6, CREAM);
  }
  if (has(art, 'tie')) {
    cel(g, 'M-3 .5L2 3.5 7 .5 8 4.5 2 5.5-4 4.5z', CREAM, 0.8);
    cel(g, 'M.3 3h3.4l-.5 2.5 1.8 8L2 16.5-1 13.5l1.8-8z', '#c23b3b', 1);
    ink(g, 'M-.3 9.5l4.2-1.7M-.8 12.3l5.4-2.2M.8 14.7l3.8-1.6', '#f2b632', 0.7);
  }
  if (has(art, 'bowtie')) bowtie(g, 2, 5);
  if (has(art, 'towel')) {
    cel(g, `M${1.5 - w} 0h6.5l.8 12.5q-4 1.5-7.5 0z`, CREAM, 1.2);
    ink(g, `M${1.7 - w} 9.5q3.5 1.3 7 0M${1.7 - w} 7.5q3.5 1.3 7 0`, RED, 0.9);
    ink(g, `M${2 - w} 13v1.5M${4 - w} 13.5v1.5M${6 - w} 13.5v1.5M${8 - w} 13v1.5`, '#c2a47c', 0.6);
  }
  if (has(art, 'highcollar')) {
    cel(g, oval(2, 3, 2.4), RED, 0.9);
    ink(g, oval(2, 3, 2.4), alt, 0.9);
  }
}

function bowtie(g: Ctx, x: number, y: number): void {
  at(g, x, y, 1, () => {
    cel(g, 'M-6.5-3.7Q-3-2 0 0-3 2-6.5 3.7-7.3 0-6.5-3.7z', '#d93a4a', 1);
    cel(g, 'M6.5-3.7Q3-2 0 0 3 2 6.5 3.7 7.3 0 6.5-3.7z', '#d93a4a', 1);
    for (const [dx, dy] of [[-4.8, -1.3], [-4.6, 1.3], [4.8, -1.3], [4.6, 1.3]] as const) dot(g, dx, dy, 0.6, CREAM);
    cel(g, box(-1.7, -1.9, 3.4, 3.8, 1), '#a82336', 0.6);
  });
}

function shield(g: Ctx, art: CreatureArt, x: number, y: number): void {
  at(g, x, y, 1, () => {
    const plate = 'M-8.5-9.5Q0-7.5 8.5-9.5V1Q6.5 9.5 0 13.5-6.5 9.5-8.5 1z';
    cel(g, plate, '#c3d2e0', 3);
    // Quartered, in the colours of whoever is paying.
    inside(g, plate, () => {
      fill(g, 'M-9-10H0V1H-9zM0 1H9V14H0z', art.alt);
      fill(g, 'M0-10H9V1H0zM-9 1H0V14H-9z', shade(art.alt, 0.55));
      etch(g, 'M2.5-10h7v24h-7z', 'hatch');
    });
    ink(g, 'M-4.3-6.5v5M-6.8-4h5M4.3 3v5M1.8 5.5h5', shade(art.alt, 0.7), 1.3);
    ink(g, plate, shade('#c3d2e0', -0.3), 2.2);
    ink(g, plate, '#dfe7ee', 1.2);
    cel(g, oval(0, 0.7, 2.6), GOLD, 0.9);
    for (const [dx, dy] of [[-7, -7.7], [7, -7.7], [0, 11.2]] as const) dot(g, dx, dy, 0.7, INK);
  });
}

// ---------------------------------------------------------------------------------------------
// Bodies
// ---------------------------------------------------------------------------------------------

/** A flat shadow, so nobody floats. */
const ground = (g: Ctx, w: number, x = 32): void => {
  fill(g, oval(x + 1, FEET, w, 2.6), 'rgba(34, 32, 43, 0.16)');
  etch(g, oval(x + 1, FEET, w, 2.6), 'hatch');
};

function person(g: Ctx, art: CreatureArt, stout: boolean): void {
  const w = stout ? 13.5 : 10.5;
  const top = 36;
  const h = stout ? 21 : 20;
  const head: Head = { x: 32, y: stout ? 27 : 26.5, r: stout ? 13 : 12.5 };
  const robe = has(art, 'robe');
  const sleeve = has(art, 'bare') ? art.skin : has(art, 'vest') ? '#f3e8d2' : shade(art.main, -0.08);
  const plain = robe ? art.alt : shade(art.main, 0.35);
  const cuff = has(art, 'bare') ? LEATHER : has(art, 'vest') ? shade(art.main, -0.1) : has(art, 'mail') ? shade(art.alt, 0.1) : plain;

  ground(g, w + 9);
  behind(g, art, head, top, top + h, w);
  if (robe) {
    boot(g, 27, BOOT);
    boot(g, 38, BOOT);
  } else legs(g, art, top + h - 5, stout ? 7 : 5.2);
  arm(g, 35 - w, top + 5, 30 - w, top + 15, sleeve, cuff, art.skin, 3.3);
  at(g, 32, top, 1, () => outfit(g, art, w, h));
  if (has(art, 'braids')) {
    const c = art.hat === 'hair' ? art.hatColor! : '#d9a24a';
    for (const x of [-12.5, 12]) onHead(g, head, () => braid(g, x, 7, c));
  }
  headOn(g, art, head);
  if (has(art, 'shield')) shield(g, art, 31 - w, top + 12);
  // Stout hands stay in, or the axe would leave the canvas.
  const hx = 32 + w + (stout ? 1.6 : 3.4);
  const hy = top + 13;
  arm(g, 29 + w, top + 5, hx, hy, sleeve, cuff, art.skin, 3.6);
  if (art.held) {
    hold(g, art.held, hx, hy);
    cel(g, oval(hx, hy, 3.6), art.skin, 1.2);
    fingers(g, hx, hy, art.skin);
  }
}

function small(g: Ctx, art: CreatureArt): void {
  const head: Head = { x: 32, y: 32, r: 13 };
  ground(g, 17);
  behind(g, art, head, 43, 59, 8);
  if (has(art, 'tail')) {
    ink(g, 'M26 57C10 66 6 52 11 45', art.skin, 2.6);
    ink(g, 'M16.5 59.5l.6-2M12 58l1.5-1.5M9.3 54.5l1.9-.6M9 50.5l1.9.2', shade(art.skin, -0.35), 0.6);
    cel(g, 'M11 36.5L16.5 46.5 7.5 47.5z', art.main, 1);
  }
  legs(g, art, 54, 5, 5.8);
  arm(g, 27, 46, 20.6, 55, art.skin, shade(art.main, 0.2), art.skin, 3, 4.8);
  at(g, 32, 42, 0.8, () => outfit(g, art, 10.5, 20));
  for (const s of [-1, 1]) {
    at(g, 32, 0, 1, () => {
      g.scale(s, 1);
      cel(g, 'M9 26Q19 19 25 20.5 21 33.5 9 37z', art.skin, 1.6);
      fill(g, 'M12 28Q18 23.5 22 23 18 31 12 33.5z', shade(art.skin, -0.18));
      ink(g, 'M13 30q4-3 7-5.5M13.5 32q3-1.5 5-3.5', shade(art.skin, -0.36), 0.6);
    });
  }
  headOn(g, art, head);
  arm(g, 37, 46, 45, 51.5, art.skin, shade(art.main, 0.2), art.skin, 3.2, 4.8);
  if (art.held) {
    hold(g, art.held, 45, 51.5);
    cel(g, oval(45, 51.5, 3.2), art.skin, 1.2);
    fingers(g, 45, 51.5, art.skin);
  }
}

function bones(g: Ctx, art: CreatureArt): void {
  const head: Head = { x: 32, y: 23, r: 12 };
  const { skin } = art;
  const line = shade(skin, -0.42);
  const vest = has(art, 'vest');
  ground(g, 14);
  for (const s of [-1, 1]) {
    const x = 32 + s * 5.5;
    if (vest) {
      cel(g, box(x - 3, 51, 6, 10, 1.5), art.alt, 1.2);
      ink(g, `M${x + 0.2} 52v8.5`, shade(art.alt, 0.3), 0.5);
    } else {
      ink(g, `M${32 + s * 3} 52L${x} ${FEET - 4}`, skin, 3);
      for (const y of [53, 58]) dot(g, 32 + s * 4, y, 2.1, skin);
    }
    cel(g, `M${x - 3} ${FEET}q-.5-4.5 3-4.5 5 .5 6.5 4.5z`, skin, 0.9);
    ink(g, `M${x + 1} ${FEET - 0.3}l-.6-2M${x + 3.3} ${FEET - 0.3}l-.9-1.8`, line, 0.6);
  }
  const sleeve = vest ? '#f3e8d2' : skin;
  const width = vest ? 5 : 2.8;
  arm(g, 25, 37, 19.6, 50, sleeve, vest ? '#a5301d' : null, skin, 3, width);
  if (vest) at(g, 32, 33.5, 0.95, () => outfit(g, art, 9.5, 20));
  else {
    // A ribcage, seen from the front and slightly pleased about it.
    ink(g, 'M32 34v19', shade(skin, -0.12), 3.6);
    ink(g, 'M30.3 36.5h3.4M30.3 40.5h3.4M30.3 44.5h3.4M30.3 48.5h3.4', line, 0.7);
    for (let i = 0; i < 4; i++) {
      const rib = new Path2D();
      rib.ellipse(32, 35.5 + i * 3.8, 10.5 - i * 1.2, 3, 0, 0, Math.PI);
      ink(g, rib, shade(skin, -0.32), 3);
      ink(g, rib, art.main, 2);
    }
    cel(g, 'M24 51q8-2.5 16 0-.5 4-4 6-4-1.5-8 0-3.5-2-4-6z', art.main, 1.4);
    dot(g, 28.5, 53, 1.3, line);
    dot(g, 35.5, 53, 1.3, line);
    cel(g, 'M23.5 34.5q8.5 3 17 0v2.3q-8.5 3-17 0z', skin, 0.8);
  }
  onHead(g, head, () => {
    // The jaw, with every tooth accounted for.
    cel(g, 'M-6.5 6h15.5q1 6.5-1.5 9-6 1.7-12 0-2.7-3-2-9z', shade(skin, -0.06), 1.4);
    cel(g, 'M-12.5-1A12.5 12 0 0 1 12.5-1Q12.5 5.5 9.3 7.5L8.5 9.5H-6L-7 7.5Q-12.5 5.5-12.5-1z', skin, 2.8);
    ink(g, 'M-6 11h14.5M-3.7 9.2v4.3M-.8 9.2v4.6M2.1 9.2v4.7M5 9.2v4.5', line, 0.8);
    ink(g, 'M-9.5-7.5l3 1.5.3 2.8 2.2 1M9-9.5l-2 2.3', line, 0.7);
    fill(g, 'M1.8 3.5L.2 7.2h1.5l.5-.9.6.9h1.5z', INK);
    ink(g, 'M-9.5 6q1.5-1.5 3.5-.7M12 5q-1.3-.8-2.5-.2', line, 0.7);
  });
  onHead(g, head, () => {
    eyes(g, art);
    if (art.hat) HATS[art.hat](g, art.hatColor ?? INK, art);
    faceExtras(g, art);
  });
  arm(g, 39, 37, 46, 46, sleeve, vest ? '#a5301d' : null, skin, 3.2, width);
  if (art.held) {
    hold(g, art.held, 46, 46);
    cel(g, oval(46, 46, 3), skin, 1);
    fingers(g, 46, 46, skin);
  }
}

function rat(g: Ctx, art: CreatureArt): void {
  const { main, skin } = art;
  const line = shade(main, -0.42);
  ground(g, 27, 30);
  ink(g, 'M15 58C1 62-1 42 11 40', skin, 2.8);
  ink(g, 'M9 58.3l.8-2.4M5.5 55.5l2-1.3M4 51.5l2.3-.4M4.3 47l2.2.7M6.7 43l1.6 1.7', shade(skin, -0.3), 0.6);
  for (const x of [17, 35]) {
    cel(g, box(x, 60, 10, 6, 3), skin, 1);
    ink(g, `M${x + 4} 65.5v-2.5M${x + 6.7} 65.5v-2.5`, shade(skin, -0.35), 0.6);
  }
  cel(g, oval(27, 52, 18.5, 12.8), main, 4);
  etch(g, oval(25, 50, 15, 9.5), 'fur', 1.1);
  cel(g, 'M20 60Q29 53 40 57.5 38 64 29 64.5 22 64.3 20 60z', shade(main, 0.3), 1.4);
  ink(g, 'M25 61l1.5-2.5M29 62l1.2-3M33.5 62l1-3', line, 0.6);
  for (const [x, turn] of [[36.5, -0.2], [55, 0.2]] as const) {
    cel(g, oval(x, 31, 7.5, 7.8, turn), main, 1.8);
    fill(g, oval(x + 0.5, 32, 4.5, 5, turn), skin);
    ink(g, `M${x - 1} 35q-1.5-3 .5-5.5M${x + 1.5} 35.5q0-2.5 1.5-4.5`, shade(skin, -0.3), 0.6);
  }
  cel(g, oval(45, 43, 12.8, 12.3), main, 3.4);
  etch(g, oval(43, 37, 9, 5), 'fur', 1.1);
  ink(g, 'M42 31.5l1.5-3 1 2.7 2-2.4.5 3', line, 1);
  cel(g, oval(52.5, 50, 8.3, 5.8), shade(main, 0.24), 1.8);
  fill(g, box(51.5, 54, 5.6, 4.8, 1), WHITE);
  ink(g, box(51.5, 54, 5.6, 4.8, 1), INK, 0.9);
  ink(g, 'M54.3 54v4.5M48 52.5q3.5 3 9 1.3', INK, 0.8);
  cel(g, oval(59.5, 47.7, 3, 2.7), skin, 1);
  dot(g, 58.7, 46.9, 0.7, WHITE);
  for (const [x, y] of [[50, 50], [52, 51.5], [50.5, 52.6]] as const) dot(g, x, y, 0.5, line);
  ink(g, 'M52 49.5L63 46.5M52.5 51l11 .5M52 52.5l10 3.5M47 50.5l-6 .5M47 52l-5.5 2.5', 'rgba(34, 32, 43, 0.6)', 0.6);
  at(g, 43, 41, 0.84, () => eyes(g, art));
  if (has(art, 'bowtie')) bowtie(g, 40.5, 57.5);
  // Rent, in kind.
  at(g, 11, 66, 1, () => {
    cel(g, 'M-7 0V-5.5L5.5-9 8-5V0z', '#f2b632', 1.8);
    fill(g, 'M-7-5.5L5.5-9 8-5z', '#fbd97e');
    for (const [x, y, r] of [[-3.5, -2.7, 1.3], [2, -1.9, 0.9], [4.5, -3.7, 0.8]] as const) dot(g, x, y, r, '#c98d1b');
  });
}

function mushroom(g: Ctx, art: CreatureArt): void {
  const { main, alt } = art;
  ground(g, 20);
  // Next of kin.
  for (const [x, s] of [[8.5, 0.8], [56, 1]] as const) {
    at(g, x, FEET, s, () => {
      cel(g, 'M-2 0Q-2.5-5-1.5-8H1.5Q2.5-5 2 0z', alt, 0.8);
      cel(g, 'M-6-6.5Q-5.5-13 0-13.5 5.5-13 6-6.5 0-4.5-6-6.5z', main, 1.6);
      dot(g, -2, -9.5, 1.2, CREAM);
      dot(g, 2, -11, 0.9, CREAM);
    });
  }
  for (const s of [-1, 1]) {
    ink(g, `M${32 + s * 9} 52L${32 + s * 17} 57`, alt, 3.8);
    dot(g, 32 + s * 17.5, 57.3, 2.5, shade(alt, -0.06));
  }
  cel(g, `M22 40Q17.5 56 20.5 ${FEET - 1} 32 ${FEET + 2} 43.5 ${FEET - 1} 46.5 56 42 40z`, alt, 3.4);
  ink(g, 'M24 60q0 3 .5 5M28 62v3.5M37 62.5v3M40.5 60q0 3-.5 5M22.5 46q-1 4-1 7', shade(alt, -0.25), 0.6);
  // Gills, then the cap over them.
  cel(g, 'M9 38.5Q32 31 55 38.5 52 45 32 46.5 12 45 9 38.5z', shade(alt, -0.12), 1.6);
  ink(g, 'M14 39l4 4.5M19 38l3 6M24.5 37l2 8.3M30 36.5l.5 9.5M35 36.5l-.3 9.7M40 37l-1.5 8.5M45 38l-3 6.3M50 39l-4 4.7', shade(alt, -0.4), 0.7);
  const cap = 'M5.5 39.5C5.5 21 19 12 32 12S58.5 21 58.5 39.5Q32 30.5 5.5 39.5z';
  cel(g, cap, main, 5);
  ink(g, 'M11 29Q15 19 25 16', shade(main, 0.5), 1.4);
  inside(g, cap, () => {
    for (const [x, y, rx, ry] of [[18.5, 28, 5.3, 4.2], [34, 20.5, 5, 3.7], [48, 30.5, 4.3, 3.7], [30.5, 31.5, 2.5, 1.7], [42, 15.5, 2.2, 1.5], [9.5, 35, 2.5, 2]] as const) {
      cel(g, oval(x, y, rx, ry), '#fff4e8', 1.2);
      ink(g, oval(x, y, rx, ry), shade(main, -0.25), 0.6);
    }
  });
  at(g, 31, 53, 0.88, () => face(g, { ...art, skin: alt }, true));
}

function golem(g: Ctx, art: CreatureArt): void {
  const { main, alt, skin } = art;
  const dark = shade(main, -0.42);
  ground(g, 23);
  // A flue, and a pipe that goes somewhere.
  cel(g, box(43, 14, 6.5, 18, 1), shade(main, -0.22), 1.4);
  cel(g, box(41.8, 11, 9, 4, 1), shade(main, -0.35), 1);
  for (const [x, y, r] of [[47, 7.5, 2.7], [51, 4, 3.3], [56, 2.5, 2]] as const) fill(g, oval(x, y, r), 'rgba(141, 154, 168, 0.55)');
  ink(g, 'M14 34H8.5V24.5', '#c0651f', 3.2);
  ink(g, 'M14 34H8.5V24.5', '#ee9a5a', 1.3);
  ink(g, oval(8.5, 22.5, 3), RED, 1.5);
  for (const s of [-1, 1]) {
    cel(g, box(26 + s * 9, 53, 12, 13, 2.5), shade(main, -0.14), 2);
    ink(g, `M${27.5 + s * 9} 57.5h9M${27.5 + s * 9} 61.5h9`, dark, 0.7);
  }
  cel(g, box(14, 29, 36, 28, 6), main, 4);
  etch(g, box(15, 30, 14, 26, 4), 'dots', 0.9);
  ink(g, 'M14.5 34.5h35M14.5 52.5h35', dark, 0.8);
  for (const x of [17.5, 24, 40, 46.5]) for (const y of [32, 54.7]) dot(g, x, y, 1.1, shade(main, 0.35));
  // The firebox, with the fire in.
  cel(g, box(21.5, 36.5, 21, 14.5, 3), '#4a3a36', 1.6);
  fill(g, box(24.5, 39, 15, 9.5, 2), '#a5301d');
  fill(g, 'M25 48.5q0-5 2.5-6.5.5 2 1.5 2.5.5-4.5 3.5-5.5-.3 3.5 2 5 .8-1.5 2.5-2 0 3 2 6.5z', alt);
  fill(g, 'M28.5 48.5q.5-3 2-3.5.5 1.2 1.5 1.5.8-1.5 2-1.7.3 2 1 3.7z', '#fff3a0');
  ink(g, 'M28.2 38.7v10M32 38.7v10M35.8 38.7v10', '#4a3a36', 1.5);
  cel(g, box(41.3, 41, 3.3, 5.5, 1), GOLD, 0.7);
  for (const s of [-1, 1]) {
    cel(g, box(26 + s * 22, 30, 12, 20, 5), shade(main, -0.06), 2.4);
    ink(g, `M${27 + s * 22} 38h10M${27 + s * 22} 41h10M${27 + s * 22} 44h10`, dark, 0.7);
    dot(g, 32 + s * 22, 33.7, 1.5, shade(main, 0.35));
    cel(g, box(25 + s * 23, 47, 14, 11.5, 4), skin, 2.2);
    ink(g, `M${29.5 + s * 23} 52.5v5.5M${33 + s * 23} 52.5v5.5M${36.3 + s * 23} 53v4.5`, shade(skin, -0.42), 0.8);
  }
  if (has(art, 'flames')) {
    cel(g, 'M23 13Q21 8 25.5 4.5 25.5 7.5 28 8 28.5 3.5 33 .8 33 5 36 7 37.5 5 39.5 4.5 42.5 9.5 39.5 13z', '#ff9448', 1.8);
    fill(g, 'M27 13q-.5-3 1.5-4.5 1 1.5 2 1.5.5-3 2.5-4 .5 3.5 2 4 1-1 1.5-1 .5 2.5-.5 4z', '#ffe07a');
  }
  cel(g, box(20.5, 11, 23, 21, 5), skin, 3);
  etch(g, box(21.5, 12, 9, 19, 4), 'dots', 0.9);
  cel(g, box(19.5, 10.5, 25, 4.5, 1.5), shade(skin, -0.2), 1);
  for (const x of [22.5, 28, 36, 41.5]) dot(g, x, 12.7, 0.9, shade(skin, 0.4));
  at(g, 31, 21, 0.88, () => eyes(g, art));
  cel(g, box(26, 26.5, 15, 3.7, 1), '#4a3a36', 0.6);
  ink(g, 'M29 26.7v3.3M32 26.7v3.3M35 26.7v3.3M38 26.7v3.3', shade(skin, 0.1), 0.8);
}

function tentacle(g: Ctx, art: CreatureArt): void {
  const { main, alt, skin } = art;
  const dark = shade(main, -0.4);
  for (let i = 0; i < 5; i++) {
    const x = 14 + i * 9;
    const b = (i % 2 === 0 ? 1 : -1) * 7;
    const color = i % 2 ? skin : main;
    const d = `M${x} 40C${x + b} 50 ${x - b} 56 ${x + b * 0.3} ${FEET - 2}`;
    ink(g, d, shade(color, -0.22), 7.4);
    ink(g, `M${x - 0.7} 40C${x + b - 0.7} 50 ${x - b - 0.7} 56 ${x + b * 0.3 - 0.7} ${FEET - 2}`, color, 5.6);
    // Suckers, by the pair.
    for (const [ox, y] of [[b * 0.36, 47.5], [b * 0.14, 52], [-b * 0.26, 56], [-b * 0.2, 60]] as const) {
      dot(g, x + ox, y, 1.6, alt);
      dot(g, x + ox, y, 0.7, shade(alt, -0.35));
    }
  }
  const dome = 'M13 33A19 18.5 0 0 1 51 33Q53.5 42.5 49.5 44.5 45 48 41 44.5 36.5 49 32 45 27.5 49 23 44.5 19 48 14.5 44.5 10.5 42.5 13 33z';
  cel(g, dome, main, 5);
  inside(g, dome, () => {
    for (const [x, y, r] of [[22, 22.5, 3.2], [40.5, 19.5, 3.6], [31.5, 17.5, 1.9], [47, 28.5, 2.1], [17, 30, 1.7], [27.5, 25, 1.2]] as const) {
      dot(g, x, y, r, alt);
      ink(g, oval(x, y, r), dark, 0.6);
    }
  });
  ink(g, 'M16.5 27Q19 19.5 25 17', shade(main, 0.55), 1.3);
  ink(g, 'M17 41q1.5 1.5 3.5 1M47 41q-1.5 1.5-3.5 1', dark, 0.8);
  at(g, 32, 33.5, 1.05, () => {
    eyes(g, art);
    // A beak, for signing things with.
    cel(g, 'M-1.5 6.5Q2 4.5 5.5 6.5 5 10.5 2 11.5-1 10.5-1.5 6.5z', '#f2b632', 0.8);
    ink(g, 'M-1.3 7.7q3.3 1.5 6.6 0', INK, 0.7);
  });
  // The tide.
  fill(g, `M3 ${FEET - 2}q4-3.5 7.5 0t7.5 0 7.5 0 7.5 0 7.5 0 7.5 0 7.5 0Q62 ${FEET + 5} 48 ${FEET + 5.5}H17Q3 ${FEET + 5} 3 ${FEET - 2}z`, 'rgba(47, 140, 147, 0.88)');
  ink(g, `M8 ${FEET + 0.7}q3-2 6 0t6 0M25 ${FEET + 2.2}q3-2 6 0t6 0M43 ${FEET + 0.7}q3-2 6 0t6 0`, '#cfe6ea', 0.9);
}

function dragon(g: Ctx, art: CreatureArt): void {
  const { main, alt, skin } = art;
  const dark = shade(main, -0.42);
  ground(g, 25, 29);
  ink(g, 'M17 55Q1 62 5 45', main, 5);
  ink(g, 'M13 59.2l1-2.5M8.5 59.2l2-2M5 56l2.5-1M4 52l2.6-.2', dark, 0.7);
  cel(g, 'M5 35.5L11.5 46.5 0 48.5z', alt, 1.4);
  // Wings, with their bones showing.
  for (const s of [1, -1]) {
    at(g, 30 + s * 4, 40, 1, () => {
      g.scale(s, 1);
      cel(g, 'M0 0L18-26Q16.5-15 25.5-10 18-9 19.5-.5 12-4.5 8 5z', shade(main, -0.2), 2);
      ink(g, 'M0 0L18-26', dark, 2);
      ink(g, 'M3-4Q14-10.5 24.5-9.8M2-2Q11-4.5 19-1', dark, 1);
      dot(g, 18, -26, 1.3, alt);
    });
  }
  for (const x of [21, 37]) {
    cel(g, box(x - 5.5, 53, 11, 13, 4), shade(main, -0.1), 1.8);
    for (const ox of [-3.2, 0.5, 4.2]) cel(g, `M${x + ox - 1.5} 66.3h3l-1-4z`, CREAM, 0.5);
  }
  ink(g, 'M38 45Q46 36 43 27', shade(main, -0.08), 9.5);
  cel(g, oval(29, 49, 17.5, 13.5), main, 4.4);
  etch(g, oval(26.5, 47, 13, 10.5), 'scales', 1.2);
  cel(g, oval(31.5, 53, 9.5, 8.5), alt, 1.8);
  ink(g, 'M23.3 49h16.5M22.2 52.5h18.7M22.5 56h18M24.5 59.3h14', shade(alt, -0.35), 0.8);
  ink(g, 'M43 43.5q1.5-1 3.5-.8M44.7 40q1.5-.8 3.3-.3M45.3 36.2q1.4-.5 3 .2', dark, 0.7);
  for (const [x, y] of [[38, 38.5], [37.3, 33.5], [36.5, 28]] as const) cel(g, `M${x} ${y - 3}L${x - 5.5} ${y + 0.5} ${x + 1} ${y + 3.5}z`, alt, 0.8);
  for (const s of [-1, 1]) {
    cel(g, `M${39.2 + s * 4} 17L${37 + s * 4} 4.5Q${43 + s * 4} 9 ${45 + s * 4} 17z`, alt, 1.2);
    ink(g, `M${38.8 + s * 4} 13.5q2.5-1 5 .2M${38.2 + s * 4} 10q2-.7 3.7.3`, shade(alt, -0.4), 0.7);
  }
  cel(g, oval(45.5, 23, 12.3, 10.3), skin, 3);
  etch(g, oval(41, 24.5, 6, 6.5), 'scales', 1.1);
  cel(g, 'M46 26Q50 21.5 56 22.5 62.5 24 62.5 28.5 62 33 55 34 47.5 34 46 26z', shade(skin, 0.1), 1.8);
  ink(g, 'M48 30.7q6 3 13.5-.2', INK, 1);
  dot(g, 58.7, 26, 1.2, INK);
  dot(g, 55, 25.3, 0.9, INK);
  for (const x of [51.5, 56.5]) cel(g, `M${x - 1.4} 31.8h2.8l-1.4 3.8z`, WHITE, 0.4);
  at(g, 44, 20.5, 0.8, () => {
    eyes(g, art);
    faceExtras(g, art);
  });
  if (has(art, 'bowtie')) bowtie(g, 44.5, 38.5);
  if (has(art, 'hoard')) {
    // Other people's savings.
    for (const [x, y] of [[8, 66], [15, 66.5], [47, 66.5], [54, 66], [51, 63.3], [11.5, 63.5], [58, 66.5]] as const) {
      cel(g, oval(x, y - 1, 4, 2), GOLD, 1);
      ink(g, oval(x, y - 1.3, 2.5, 1), shade(GOLD, -0.35), 0.5);
    }
    ink(g, 'M58.5 58v3M57 59.5h3M6 57.5v2.6M4.7 58.8h2.6', WHITE, 0.8);
  }
}

function goose(g: Ctx, art: CreatureArt): void {
  const { main, alt } = art;
  const line = '#b9ab8d';
  const orange = '#ee8d3f';
  ground(g, 22, 30);
  for (const x of [26, 36]) {
    ink(g, `M${x} 60v4`, orange, 2.2);
    cel(g, `M${x - 1.5} 63.5l8 2.7q-5 1-11 0z`, orange, 0.8);
  }
  cel(g, 'M14 47L2.5 41.5Q3.5 45 6 46 3 46.5 2 49.5 7 53.5 16 54z', main, 1.4);
  cel(g, 'M10 50Q13 39 27 40 37 41 41 33L49 34Q51.5 46 47 53.5 41 63 28 62.5 13 62 10 50z', main, 4);
  // One wing, folded over the accounts.
  cel(g, 'M13.5 47Q22 41 33 45.5 33.5 55 22 56.5 24 54.5 20.5 53.5 22 52 17.5 51 18.5 49 13.5 47z', shade(main, -0.07), 2);
  ink(g, 'M20 48q5-.5 10 1M21.5 51q4.5-.5 8.5 .5M24 53.7q3-.2 5.5-.5', line, 0.8);
  ink(g, 'M38 56q3 .5 5.5-1.5M36 59q3.5.5 6-1.3M41 52.5q2 0 4-1.5', line, 0.7);
  // Neck, shawl, pearls.
  cel(g, 'M39 24Q37 36 35 43 42 47.5 49.5 42 48.5 34 50 25z', main, 2.4);
  cel(g, 'M31.5 40Q41 45.5 51 38.5L53.5 45Q49.5 50 46 48L43.5 55 41 49.5Q34 49.5 29.5 45.5z', alt, 2);
  etch(g, 'M31.5 40Q41 45.5 51 38.5L53.5 45Q49.5 50 46 48L43.5 55 41 49.5Q34 49.5 29.5 45.5z', 'check');
  let pearls = '';
  for (let i = 0; i <= 6; i++) pearls += `M${36.5 + i * 2.2} ${37 + Math.sin((i / 6) * Math.PI) * 3}h.01`;
  ink(g, pearls, '#d8cdb9', 2.9);
  ink(g, pearls, WHITE, 2);
  at(g, 45, 22, 0.85, () => {
    cel(g, oval(0, 0, 11.5, 11), main, 2.4);
    // The bill, in both senses.
    cel(g, 'M7.5 1Q14-1.5 21 3.5 21.5 6 18 7 11 8.5 7 6.5z', orange, 1.2);
    ink(g, 'M8 4.7q6 1.3 12.5.3', shade(orange, -0.45), 0.8);
    ink(g, 'M13.5 1.5l1.5.7', shade(orange, -0.5), 0.9);
    at(g, -1.5, -0.5, 0.88, () => {
      eyes(g, art);
      faceExtras(g, art);
    });
    HATS.bonnet(g, art.hatColor ?? alt, art);
    ink(g, 'M-4.5 7.5q3 4.5 7 4.5', art.hatColor ?? alt, 1.3);
  });
  // Laid it herself. Has the receipt.
  at(g, 55, 60, 1, () => {
    cel(g, 'M-6.5 6.5q-1.5-5 0-7h13q1.5 2 0 7z', '#a5673c', 1.4);
    ink(g, 'M-6.5 1l4 3M-2 .5l4 3.5M3 .5l3.5 3M-6 5l3-3M-1 5.5l4-4M4 5.5l2.5-2.5', '#4d2e22', 0.7);
    cel(g, oval(0, -3.5, 4.7, 6), GOLD, 1.8);
    ink(g, 'M-2.7-5q.5-2 2-2.7', WHITE, 1);
    cel(g, 'M-7.5-1Q0 2 7.5-1V1.5Q0 4.5-7.5 1.5z', '#cf9a63', 0.9);
  });
}

const BODIES: Record<CreatureArt['body'], (g: Ctx, art: CreatureArt) => void> = {
  person: (g, a) => person(g, a, false),
  stout: (g, a) => person(g, a, true),
  small,
  bones,
  rat,
  mushroom,
  golem,
  tentacle,
  dragon,
  goose,
};

/** One creature, facing right, standing at (CW / 2, FEET) of a CW x CH canvas (scaled by art.size). */
export function drawCreature(art: CreatureArt): HTMLCanvasElement {
  const size = art.size ?? 1;
  const { c, g } = canvas(CW * size, CH * size);
  g.scale(size, size);
  BODIES[art.body](g, art);
  return c;
}
