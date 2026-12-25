/**
 * Whatever's falling on the island. It's one sheet of it, painted once and slid along by exactly one repeat over and over, which a
 * graphics card does by itself. It's laid over the window, not the board, so it's no bigger than what you can see.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { C } from '../art/palette';
import { noise, scallop } from '../art/strokes';
import { still } from '../still';
import type { Sky } from '../weather';
import { Bit } from './Bit';
import { BOARD } from './geometry';
import './weather.css';

type Falling = Exclude<Sky, 'clear' | 'cloud'>;
type Pen = CanvasRenderingContext2D;

interface Look {
  /** The side of the repeat, in CSS pixels, and how many of whatever it is there are in one. */
  tile: number;
  n: number;
  /** How far round from straight down, in degrees, and how long one repeat takes, in seconds. */
  turn: number;
  pace: number;
  /** The most dots to a CSS pixel that are any use. Nobody gets a good look at a raindrop. */
  sharp: number;
  /** Whether it sways on the way. */
  drift?: boolean;
  draw: (g: Pen, rand: () => number) => void;
}

const leaf = (colors: readonly string[], size: number) => (g: Pen, rand: () => number): void => {
  const s = size * (0.7 + rand() * 0.6);
  g.rotate(rand() * Math.PI * 2);
  g.fillStyle = colors[Math.floor(rand() * colors.length)]!;
  g.beginPath();
  g.moveTo(-s, 0);
  g.quadraticCurveTo(0, -s * 0.9, s, 0);
  g.quadraticCurveTo(0, s * 0.9, -s, 0);
  g.fill();
  g.fillStyle = C.ink;
  g.globalAlpha = 0.18;
  g.beginPath();
  g.moveTo(-s, 0);
  g.quadraticCurveTo(0, s * 0.9, s, 0);
  g.fill();
};

const streak = (long: number, wide: number, alpha: number) => (g: Pen, rand: () => number): void => {
  const deep = 0.55 + rand() * 0.45;
  g.globalAlpha = alpha * deep;
  g.fillStyle = C.paper;
  g.fillRect(-wide / 2, 0, wide * deep, long * deep);
};

const flake = (g: Pen, rand: () => number): void => {
  const r = 0.9 + rand() * 1.7;
  g.globalAlpha = 0.65 + rand() * 0.35;
  g.fillStyle = C.paper;
  g.beginPath();
  g.arc(0, 0, r, 0, Math.PI * 2);
  g.fill();
};

const LOOKS: Record<Falling, Look> = {
  rain: { tile: 240, n: 42, turn: 13, pace: 0.5, sharp: 1, draw: streak(18, 1.4, 0.7) },
  snow: { tile: 240, n: 30, turn: 6, pace: 8, sharp: 1.5, drift: true, draw: flake },
  blizzard: { tile: 240, n: 64, turn: 66, pace: 0.85, sharp: 1, draw: (g, rand) => (rand() < 0.45 ? flake(g, rand) : streak(20, 1.8, 0.7)(g, rand)) },
  leaves: { tile: 420, n: 10, turn: 24, pace: 15, sharp: 1.5, drift: true, draw: leaf(['#e9a93a', '#dd6f3c', '#c27f17', '#a94a22', '#cfd27a'], 5) },
  blossom: { tile: 420, n: 16, turn: 30, pace: 19, sharp: 1.5, drift: true, draw: leaf(['#fff6e3', '#ffd9e0', '#f6b4c4'], 3) },
};

function paint(canvas: HTMLCanvasElement, kind: Falling, w: number, h: number): void {
  const { tile, n, sharp, draw } = LOOKS[kind];
  const dots = Math.min(sharp, devicePixelRatio);
  const side = Math.round(tile * dots);
  const one = document.createElement('canvas');
  one.width = one.height = side;
  const g = one.getContext('2d')!;
  const rand = noise(kind.length * 91 + 7);
  for (let i = 0; i < n; i++) {
    const [x, y, seed] = [rand() * side, rand() * side, 1 + Math.floor(rand() * 1e6)];
    // Whatever goes off one edge comes in at the other.
    for (const dx of [-side, 0, side])
      for (const dy of [-side, 0, side]) {
        g.setTransform(dots, 0, 0, dots, x + dx, y + dy);
        g.globalAlpha = 1;
        draw(g, noise(seed));
      }
  }
  [canvas.width, canvas.height] = [Math.round(w * dots), Math.round(h * dots)];
  const to = canvas.getContext('2d')!;
  to.fillStyle = to.createPattern(one, 'repeat')!;
  to.fillRect(0, 0, canvas.width, canvas.height);
}

function Sheet({ kind, w, h, over }: { kind: Falling; w: number; h: number; over: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { tile, turn, pace, drift } = LOOKS[kind];
  const [cos, sin] = [Math.cos((turn * Math.PI) / 180), Math.sin((turn * Math.PI) / 180)];
  // Turned round, it still has to reach every corner, and it has to have one repeat to spare whichever end it's at.
  const [sw, sh] = [Math.ceil(w * cos + h * sin) + (drift ? 40 : 2), Math.ceil(h * cos + w * sin) + tile * 2];
  useLayoutEffect(() => paint(ref.current!, kind, sw, sh), [kind, sw, sh]);
  return (
    <div class={`falling ${over ? 'over' : ''}`} aria-hidden="true">
      <div class={drift ? 'drift' : undefined}>
        <canvas ref={ref} style={{ width: `${sw}px`, height: `${sh}px`, left: `${(w - sw) / 2}px`, top: `${(h - sh) / 2}px`, '--turn': `${turn}deg`, '--tile': `${tile}px`, '--pace': `${pace}s` }} />
      </div>
    </div>
  );
}

/** How long it takes to stop. */
const STOP_MS = 1100;

export const Weather = still<{ sky: Sky; w: number; h: number }>(({ sky, w, h }) => {
  const is = sky === 'clear' || sky === 'cloud' ? null : sky;
  const [was, setWas] = useState<Falling | null>(null);
  const last = useRef(is);
  useEffect(() => {
    const before = last.current;
    last.current = is;
    if (before === is || !before) return;
    setWas(before);
    const timer = setTimeout(() => setWas(null), STOP_MS);
    return () => clearTimeout(timer);
  }, [is]);
  return (
    <>
      {was && was !== is && <Sheet key={was} kind={was} w={w} h={h} over />}
      {is && <Sheet key={is} kind={is} w={w} h={h} over={false} />}
    </>
  );
});

/** Which way each one's going: where it starts, how high up the board, how big and how long it takes. */
const CLOUDS = [
  { y: 170, k: 1, seconds: 84, late: 30 },
  { y: 420, k: 1.35, seconds: 102, late: 71 },
  { y: 610, k: 0.85, seconds: 76, late: 8 },
];
const FAR = 190;
export const CLOUD_WAYS = CLOUDS.map(({ y }, i) => `@keyframes cloud-${i}{from{transform:translate(${-FAR}px,${y}px)}to{transform:translate(${BOARD.w + FAR}px,${y - 60}px)}}`).join('');

/** The shadows of clouds, going over. You can't see the clouds, because you're where they are. */
export const Shadows = still<{ n: number }>(({ n }) => (
  <>
    {CLOUDS.slice(0, n).map(({ k, seconds, late }, i) => (
      <Bit key={i} path={`cloud-${i}`} seconds={seconds} late={late} free>
        <path d={`${scallop(0, 0, 88 * k, 34 * k, 11)}${scallop(64 * k, 14 * k, 60 * k, 24 * k, 9)}${scallop(-70 * k, 16 * k, 54 * k, 20 * k, 8)}`} fill={C.ink} fill-opacity="0.08" fill-rule="nonzero" />
      </Bit>
    ))}
  </>
));
