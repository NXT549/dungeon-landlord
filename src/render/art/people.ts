/**
 * Everyone in the colony and everyone it owes money, drawn from a short description. A new face in new clothes
 * needs no drawing code; a new hat or prop needs one entry here or in props.ts.
 *
 * The proportions are chibi on purpose. On a card a portrait is about 40 pixels tall, so the head, the eyes and
 * one signature prop have to carry it. The rest is for anybody who looks closer.
 */
import { INK, at, box, canvas, cel, dot, etch, fill, ink, inside, oval, shade, stitch, type Ctx } from './draw';
import { drawBeast, type Beast } from './beasts';
import { hold, type Prop } from './props';

/** A portrait in words. Colours are #rrggbb. */
export interface PersonArt {
  body: 'person' | 'stout';
  skin: string;
  /** The main cloth, and whatever goes with it. */
  main: string;
  alt: string;
  hat?: Hat;
  hatColor?: string;
  /** What's under the hat, and on the lip. Somebody bareheaded doesn't need it: it's their hat. */
  hair?: string;
  eyes?: 'dots' | 'angry' | 'sleepy';
  held?: Prop;
  extras?: Extra[];
}

/** Anybody who can have their portrait done. */
export type Sitter = PersonArt | { beast: Beast };

export type Hat = 'hair' | 'helm' | 'hood' | 'mitre' | 'feather' | 'scarf' | 'tonsure' | 'bonnet';
export type Extra =
  | 'apron' | 'backpack' | 'bare' | 'beard' | 'braids' | 'bun' | 'cape' | 'chain' | 'earring' | 'freckles' | 'glasses' | 'keys' | 'mail'
  | 'motley' | 'moustache' | 'plume' | 'ponytail' | 'pouch' | 'robe' | 'rosary' | 'sash' | 'scar' | 'shield' | 'soot' | 'tabard' | 'vest';

/** Logical size of a portrait's canvas. Feet stand at FEET. */
const CW = 64;
const CH = 72;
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

const has = (art: PersonArt, extra: Extra): boolean => art.extras?.includes(extra) ?? false;
const onHead = (g: Ctx, h: Head, draw: () => void): void => at(g, h.x, h.y, h.r / 12.5, draw);

/** Hats that cover the ears. */
const COVERED = new Set<Hat | undefined>(['helm', 'hood', 'scarf', 'bonnet']);

// ---------------------------------------------------------------------------------------------
// Faces
// ---------------------------------------------------------------------------------------------

/** One eye: a white, an iris, a pupil looking the way its owner faces, and a glint. */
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

/** People face right, so their features sit a little right of the middle of the head. */
function eyes(g: Ctx, art: PersonArt): void {
  const kind = art.eyes ?? 'dots';
  const brow = has(art, 'beard') ? beardColor(art) : art.hat === 'hair' ? art.hatColor! : INK;
  const L = -3;
  const R = 6.2;
  const y = 0.8;
  const lid = kind === 'sleepy' ? shade(art.skin, -0.08) : null;
  eye(g, L, y, lid);
  eye(g, R, y, lid);
  if (kind === 'angry') ink(g, `M${L - 3.9} ${y - 6}L${L + 2.8} ${y - 3.1}M${R + 3.9} ${y - 6}L${R - 2.5} ${y - 3.1}`, INK, 2.2);
  else if (kind === 'sleepy') ink(g, 'M-6.2-4.9h5.8M3.2-6.6q3-1.5 5.9.3', brow, 1.4);
  else ink(g, 'M-6.3-5q2.8-1.9 5.3-.6M3.8-6.1q2.7-1.5 5.3.3', brow, 1.4);
}

const beardColor = (art: PersonArt): string =>
  art.hair ?? (art.hat === 'tonsure' || art.hat === 'hair' ? art.hatColor! : shade(art.alt, 0.1));

/** Skin, ears, nose, mouth and whatever has happened to them. */
function face(g: Ctx, art: PersonArt, plain = false): void {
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
function faceExtras(g: Ctx, art: PersonArt): void {
  if (has(art, 'beard')) {
    const hair = beardColor(art);
    const strand = shade(hair, -0.32);
    const beard = 'M-9.6 4Q-11 11-7.5 15.5-6.7 17.8-4.6 17.5-3.3 20.3-.6 19.7 1.6 22 4 19.9 6.8 20.3 7.8 17.3 10.2 16.8 10.3 14 12.7 9.5 11.5 3.6 8 8.6 2 8.2-5 8.4-9.6 4z';
    cel(g, beard, hair, 2);
    inside(g, beard, () => {
      ink(g, 'M-8 7.5q0 5 2.5 9M-5 10q0 4.5 2.8 8.5M-1.6 11.5q0 4 1.5 8M2.2 12v8M5.8 11q.3 4-1.3 8.5M9 9q0 4.5-2.5 8.5', strand, 0.7);
      ink(g, 'M-6.5 9q.2 4 2 7M4 12.5v6M7.5 11q0 3-1.3 6', shade(hair, 0.35), 0.6);
    });
    whiskers(g, shade(hair, 0.16), strand);
  } else if (has(art, 'moustache')) {
    const hair = art.hair ?? art.hatColor ?? INK;
    cel(g, 'M2.3 7C-.5 5-3.5 6-5 8.5-6.5 10.5-9.5 10-9.5 7.5-11.5 12-6 13.5-2.5 11.5 0 10.2 1.5 9.5 2.3 9.5 3.5 9.5 5 10.3 7.5 11.5 11 13.5 16 11.5 13.5 7.5 13.5 10 10.5 10.5 9 8.5 7.5 6 4.8 5 2.3 7z', hair, 1);
    ink(g, 'M-7 10.5q3-.5 5-2M11 10.5q-3-.5-5-2', shade(hair, 0.4), 0.6);
  }
  if (has(art, 'glasses')) {
    for (const x of [-3, 6.4]) {
      fill(g, oval(x, 1.2, 4.6, 4.3), 'rgba(191, 228, 255, 0.28)');
      ink(g, oval(x, 1.2, 4.6, 4.3), INK, 1);
      ink(g, `M${x - 2.2} -.6l1.7-1.5`, WHITE, 0.8);
    }
    ink(g, 'M1.5.6q.2-.9.5 0M-7.6.5l-4.5-1.3', INK, 1);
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
function hairBehind(g: Ctx, art: PersonArt): void {
  const c = art.hair ?? (art.hat === 'hair' ? art.hatColor! : shade(art.alt, 0.1));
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

const HATS: Record<Hat, (g: Ctx, c: string, art: PersonArt) => void> = {
  helm(g, c) {
    const line = shade(c, -0.42);
    cel(g, 'M-14.2 10V-1A14.2 14.2 0 0 1 14.2-1V2.5L11.8 3V-4H-8V10.5Q-11 12-14.2 10z', c, 3);
    ink(g, 'M-10.5-6.5Q-9-12.5-3-14M-12.5 3v4', shade(c, 0.5), 0.9);
    // A ridge over the top, and a brow band with its rivets.
    cel(g, 'M-1.3-15.8Q1.2-16.7 3.7-15.5L3.3-5H-.9z', shade(c, -0.08), 0.8);
    cel(g, 'M-14.7-6.7H14.7V-3.3H-14.7z', shade(c, -0.22), 1);
    for (const x of [-12, -7.3, -2.6, 2.1, 6.8, 11.5]) dot(g, x, -5, 0.75, shade(c, 0.45));
    cel(g, 'M0-4h3.2V3.7q-1.6 1.7-3.2 0z', shade(c, -0.08), 0.7);
    for (const y of [1, 4.5, 8]) dot(g, -11.2, y, 0.7, line);
  },
  hood(g, c, art) {
    const line = shade(c, -0.4);
    fill(g, 'M11 4C10.5-9.5-8.5-11.5-9.5 5L-6.9 5.5C-6.3-7.5 8.6-6.3 8.9 3z', 'rgba(34, 32, 43, 0.4)');
    cel(g, 'M-15.5 12Q-20.5-11.2-2-16.7 17.5-15.7 15.5 2L13 9 11 4C10.5-9.5-8.5-11.5-9.5 5z', c, 3);
    ink(g, 'M-15.7 8q-2-12 5.5-19M-12.7 9.5q-2.2-9 2-15M4-15.7q6.5 1.7 8.3 8.7M-3-15.5q-4 1.2-6 4', line, 0.8);
    ink(g, 'M12.2 5.5C12-10.8-10-13-11 6.5', has(art, 'robe') ? GOLD : shade(c, 0.28), 0.9);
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
  hair(g, c) {
    const line = shade(c, -0.34);
    cel(g, 'M-14 5C-17-16.5 12.5-21 14.2-2 9.5-2.5 6.5-4.5 4.4-8-1.2-2-6.9-5.5-7.7.5-14 5z', c, 2.6);
    ink(g, 'M-12.7 2Q-12.5-9-3.5-13M-10.5-.5Q-9.5-7.5-1.5-10.8M4-8.5Q0-12.5 5-15M6.5-6.5Q6-11 10.5-10.5M9-5Q10-7.5 13-6', line, 0.8);
    ink(g, 'M-11.3-4.5Q-9-10.7-3-13.7M5.5-9.8Q6-12.7 9-12.5', shade(c, 0.4), 0.8);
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
function headOn(g: Ctx, art: PersonArt, h: Head, plain = false): void {
  onHead(g, h, () => {
    face(g, art, plain);
    faceExtras(g, art);
    if (art.hat) HATS[art.hat](g, art.hatColor ?? shade(art.main, -0.2), art);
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

function legs(g: Ctx, art: PersonArt, top: number, spread: number, width = 6.6): void {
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
function behind(g: Ctx, art: PersonArt, head: Head, top: number, bottom: number, w: number): void {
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
  onHead(g, head, () => hairBehind(g, art));
}

/** What's worn from the neck to the belt. Drawn with 0,0 at the collar; `w` is half as wide as the chest. */
function outfit(g: Ctx, art: PersonArt, w: number, h: number): void {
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

function torsoExtras(g: Ctx, art: PersonArt, w: number, h: number): void {
  if (has(art, 'sash')) {
    ink(g, `M${2 - w} 3L${w - 2} ${h - 7}`, INK, 5.2);
    ink(g, `M${2 - w} 3L${w - 2} ${h - 7}`, LEATHER, 4);
    stitch(g, `M${3 - w} 2L${w - 1} ${h - 8}`, '#c99a63', 0.5, 1.1);
    for (const t of [0.25, 0.5, 0.75]) dot(g, 2 - w + (2 * w - 4) * t, 3.4 + (h - 10) * t, 0.9, GOLD);
    cel(g, box(w - 9.5, h - 12, 9.5, 8.5, 2), '#a8804e', 1);
    cel(g, `M${w - 10} ${h - 12.5}h10.5v3.5l-5.2 2-5.3-2z`, '#8d6438', 0.8);
    dot(g, w - 4.8, h - 7.7, 0.9, GOLD);
  }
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
}

function shield(g: Ctx, art: PersonArt, x: number, y: number): void {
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

function person(g: Ctx, art: PersonArt, stout: boolean): void {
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
    const c = art.hair ?? (art.hat === 'hair' ? art.hatColor! : '#d9a24a');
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

/** Somebody facing right, standing at (CW / 2, FEET) of a CW x CH canvas. */
export function drawSitter(art: Sitter): HTMLCanvasElement {
  const { c, g } = canvas(CW, CH);
  if ('beast' in art) drawBeast(g, art.beast);
  else person(g, art, art.body === 'stout');
  return c;
}
