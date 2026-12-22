/**
 * What buildings are made of: walls, roofs, doors, and the clutter people leave outside. Light comes from the left, so
 * the right-hand side of anything is darker. Snow is drawn on everything and shows only while the board says it's winter.
 */
import type { ComponentChildren } from 'preact';
import { Line } from '../art/Line';
import { C } from '../art/palette';
import type { WeaveName } from '../art/weaves';

const f = (n: number): string => String(Math.round(n * 100) / 100);

export const SNOW = 'visibility:var(--snow,hidden)';
export const SNOW_SHADE = '#cfe0e8';

export const At = ({ x, y, s = 1, flip = false, children }: { x: number; y: number; s?: number; flip?: boolean; children: ComponentChildren }) => (
  <g transform={`translate(${x} ${y})${s !== 1 || flip ? ` scale(${flip ? -s : s} ${s})` : ''}`}>{children}</g>
);

// ---------------------------------------------------------------------------------------------
// Walls and roofs
// ---------------------------------------------------------------------------------------------

interface WallProps {
  /** Left edge, foot, width and height of the front, and how much of the far side shows. */
  x: number;
  y?: number;
  w: number;
  h: number;
  side?: number;
  c?: string;
  d?: string;
  print?: WeaveName;
}

export const Wall = ({ x, y = 0.3, w, h, side = 0, c = C.cream, d = C.creamDark, print }: WallProps) => (
  <>
    <path d={`M${x} ${y}v${-h}h${w}v${h}z`} fill={c} />
    {side > 0 && <path d={`M${f(x + w)} ${y}v${-h}h${side}v${h}z`} fill={d} />}
    {print && <path d={`M${x} ${y}v${-h}h${f(w + side)}v${h}z`} fill={`url(#t-${print})`} />}
  </>
);

/** Snow from a ridge down part of the way to the eaves, giving up in bumps. */
function drift(l: number, a: number, b: number, r: number, e: number, t: number, k: number): string {
  const y = t + (e - t) * k;
  const left = a + (l - a) * k;
  const right = b + (r - b) * k;
  const n = Math.max(3, Math.round((right - left) / 3.6));
  const step = (right - left) / n;
  let d = `M${f(left)} ${f(y)}L${f(a - 0.5)} ${f(t - 0.9)}H${f(b + 0.5)}L${f(right)} ${f(y)}`;
  for (let i = 0; i < n; i++) d += `q${f(-step / 2)} ${[1.2, 2.6, 0.9, 2][i % 4]} ${f(-step)} 0`;
  return `${d}z`;
}

interface RoofProps {
  /** Eaves from `l` to `r` at height `e`; ridge from `a` to `b` at height `t`. */
  l: number;
  a: number;
  b: number;
  r: number;
  e: number;
  t: number;
  c?: string;
  print?: WeaveName;
  /** How wide the darker end is, along the ridge. */
  side?: number;
  ridge?: string;
  snow?: number;
}

/** A roof seen side-on. */
export const Roof = ({ l, a, b, r, e, t, c = 'var(--roof,#d8432b)', print = 'tiles', side = 4.5, ridge = C.ink, snow = 0.52 }: RoofProps) => {
  const whole = `M${l} ${e}L${a} ${t}H${b}L${r} ${e}z`;
  return (
    <>
      <path d={whole} fill={c} />
      <path d={`M${b} ${t}L${r} ${e}H${f(r - side * 1.65)}L${f(b - side)} ${t}z`} fill={C.ink} fill-opacity="0.27" />
      <path d={whole} fill={`url(#t-${print})`} />
      <Line d={`M${a} ${t}H${b}`} c={ridge} w={0.9} o={0.55} />
      <Line d={`M${f(l + 0.5)} ${f(e + 0.35)}H${f(r - 0.5)}`} w={0.8} o={0.4} />
      <g style={SNOW}>
        <path d={drift(l, a, b, r, e, t, snow)} fill={C.paper} />
        <path d={drift(b - side * 1.2, b - side, b, r, e, t, snow * 0.92)} fill={SNOW_SHADE} />
        <Line d={`M${l} ${f(e + 0.2)}H${r}`} c={C.paper} w={0.9} />
      </g>
    </>
  );
};

/** The end of a roof, seen from the front: two boards leaning on each other. `m` is where they meet. */
export const Gable = ({ l, m, r, e, t, w = 2.2, c = 'var(--roof,#d8432b)' }: { l: number; m: number; r: number; e: number; t: number; w?: number; c?: string }) => (
  <>
    <path d={`M${l} ${e}L${m} ${t}L${r} ${e}l${f(-w * 0.75)} ${f(w * 0.6)}L${m} ${f(t + w * 1.45)}L${f(l + w * 0.75)} ${f(e + w * 0.6)}z`} fill={c} />
    <path d={`M${m} ${t}L${r} ${e}l${f(-w * 0.75)} ${f(w * 0.6)}L${m} ${f(t + w * 1.45)}z`} fill={C.ink} fill-opacity="0.3" />
    <g style={SNOW}>
      <Line d={`M${f(l + 0.6)} ${f(e - 0.9)}L${m} ${f(t - 0.7)}L${f(r - 0.6)} ${f(e - 0.9)}`} c={C.paper} w={1.7} />
    </g>
  </>
);

/** A round or square tower's hat. */
export const Spire = ({ x, w, e, t, c = C.teal, print = 'tiles' }: { x: number; w: number; e: number; t: number; c?: string; print?: WeaveName }) => (
  <>
    <path d={`M${f(x - w)} ${e}L${x} ${t}L${f(x + w)} ${e}q${f(-w)} ${f(w * 0.28)} ${f(-w * 2)} 0z`} fill={c} />
    <path d={`M${x} ${t}L${f(x + w)} ${e}q${f(-w * 0.35)} ${f(w * 0.1)} ${f(-w * 0.75)} ${f(w * 0.13)}z`} fill={C.ink} fill-opacity="0.3" />
    <path d={`M${f(x - w)} ${e}L${x} ${t}L${f(x + w)} ${e}q${f(-w)} ${f(w * 0.28)} ${f(-w * 2)} 0z`} fill={`url(#t-${print})`} />
    <g style={SNOW}>
      <path d={`M${x} ${f(t - 0.8)}L${f(x - w * 0.55)} ${f(t + (e - t) * 0.55)}q${f(w * 0.25)} 2 ${f(w * 0.45)} .3t${f(w * 0.4)} .5q${f(w * 0.1)} -.8 ${f(w * 0.25)} -.8z`} fill={C.paper} />
    </g>
  </>
);

/** Battlements along the top of something. */
export const Teeth = ({ x, y, w, n, c = C.stoneLight, d = C.stoneDark }: { x: number; y: number; w: number; n: number; c?: string; d?: string }) => {
  const step = w / (n * 2 - 1);
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M${f(x + i * 2 * step)} ${y}v-2.6h${f(step)}v2.6z`} fill={i >= n - 1 ? d : c} />
      ))}
      <g style={SNOW}>
        <Line d={Array.from({ length: n }, (_, i) => `M${f(x + i * 2 * step + 0.3)} ${f(y - 2.8)}h${f(step - 0.6)}`).join('')} c={C.paper} w={1.1} />
      </g>
    </>
  );
};

// ---------------------------------------------------------------------------------------------
// Openings
// ---------------------------------------------------------------------------------------------

/** A window with a frame, a sill and glazing bars. Lit, because somebody is always up. */
export const Pane = ({ x, y, w = 3, h = 3.2, c = C.yellow, frame = C.brown }: { x: number; y: number; w?: number; h?: number; c?: string; frame?: string }) => (
  <>
    <path d={`M${f(x - 0.6)} ${f(y - 0.6)}h${f(w + 1.2)}v${f(h + 1.5)}h${f(-w - 1.2)}z`} fill={frame} />
    <path d={`M${x} ${y}h${w}v${h}h${-w}z`} fill={c} />
    <path d={`M${x} ${y}h${w}L${x} ${f(y + h * 0.8)}z`} fill={C.paper} fill-opacity="0.3" />
    <Line d={`M${f(x + w / 2)} ${y}v${h}M${x} ${f(y + h / 2)}h${w}`} c={frame} w={0.42} />
    <Line d={`M${f(x - 0.9)} ${f(y + h + 0.9)}h${f(w + 1.8)}`} c={C.creamDark} w={0.6} />
  </>
);

/** The kind with a pointed or a round top. */
export const Arch = ({ x, y, w = 3, h = 6, c = C.yellow, frame = C.stoneDark, point = false }: { x: number; y: number; w?: number; h?: number; c?: string; frame?: string; point?: boolean }) => {
  const r = w / 2;
  const top = (g: number): string =>
    point
      ? `M${f(x - g)} ${y}v${f(-h + r)}Q${f(x - g)} ${f(y - h - g)} ${f(x + r)} ${f(y - h - r * 0.7 - g)}Q${f(x + w + g)} ${f(y - h - g)} ${f(x + w + g)} ${f(y - h + r)}V${y}z`
      : `M${f(x - g)} ${y}v${f(-h + r)}a${f(r + g)} ${f(r + g)} 0 0 1 ${f(w + g * 2)} 0V${y}z`;
  return (
    <>
      <path d={top(0.7)} fill={frame} />
      <path d={top(0)} fill={c} />
      <Line d={`M${f(x + r)} ${y}v${f(-h)}M${x} ${f(y - h * 0.45)}h${w}`} c={frame} w={0.42} />
    </>
  );
};

/** A door with planks, a strap hinge or two, and a step worn down by rent day. */
export const Door = ({ x, y = 0.3, w = 4, h = 7.5, c = C.woodDark, round = true, step = true }: { x: number; y?: number; w?: number; h?: number; c?: string; round?: boolean; step?: boolean }) => {
  const r = w / 2;
  const shape = (g: number): string =>
    round
      ? `M${f(x - g)} ${y}v${f(-h + r)}a${f(r + g)} ${f(r + g)} 0 0 1 ${f(w + g * 2)} 0V${y}z`
      : `M${f(x - g)} ${y}v${f(-h - g)}h${f(w + g * 2)}V${y}z`;
  return (
    <>
      <path d={shape(0.7)} fill={C.ink} />
      <path d={shape(0)} fill={c} />
      <path d={shape(0)} fill="url(#t-planks)" />
      <Line d={`M${x} ${f(y - h * 0.62)}h${f(w * 0.62)}M${x} ${f(y - h * 0.2)}h${f(w * 0.62)}`} c={C.ironDark} w={0.6} />
      <circle cx={f(x + w * 0.8)} cy={f(y - h * 0.42)} r="0.5" fill={C.yellow} />
      {step && <path d={`M${f(x - 1.4)} ${y}h${f(w + 2.8)}l.7 1.4h${f(-w - 4.2)}z`} fill={C.stoneLight} />}
    </>
  );
};

/** Two leaves, crossed boards, wide enough for a cart. */
export const BarnDoor = ({ x, y = 0.3, w, h, c = C.wood }: { x: number; y?: number; w: number; h: number; c?: string }) => (
  <>
    <path d={`M${f(x - 0.9)} ${y}v${f(-h - 0.9)}h${f(w + 1.8)}V${y}z`} fill={C.brownDark} />
    <path d={`M${x} ${y}v${-h}h${w}V${y}z`} fill={c} />
    <path d={`M${x} ${y}v${-h}h${w}V${y}z`} fill="url(#t-planks)" />
    <Line
      d={`M${x} ${y}v${-h}h${w}V${y}M${f(x + w / 2)} ${y}v${-h}M${x} ${y}L${f(x + w / 2)} ${f(y - h)}M${f(x + w)} ${y}L${f(x + w / 2)} ${f(y - h)}`}
      c={C.woodLight}
      w={0.75}
    />
  </>
);

export const Chimney = ({ x, y, w = 4, h, c = C.brown, print = 'bricks' }: { x: number; y: number; w?: number; h: number; c?: string; print?: WeaveName }) => (
  <>
    <path d={`M${x} ${y}v${-h}h${w}v${h}z`} fill={c} />
    <path d={`M${f(x + w * 0.62)} ${y}v${-h}h${f(w * 0.38)}v${h}z`} fill={C.ink} fill-opacity="0.3" />
    <path d={`M${x} ${y}v${-h}h${w}v${h}z`} fill={`url(#t-${print})`} />
    <path d={`M${f(x - 0.7)} ${f(y - h - 1.4)}h${f(w + 1.4)}v1.6h${f(-w - 1.4)}z`} fill={C.brownDark} />
    <path d={`M${f(x + w * 0.25)} ${f(y - h - 1.4)}v-1.5h${f(w * 0.5)}v1.5z`} fill={C.redDark} />
    <g style={SNOW}>
      <Line d={`M${f(x - 0.5)} ${f(y - h - 1.7)}h${f(w * 0.6)}`} c={C.paper} w={1} />
    </g>
  </>
);

/** Something to hang over a door. */
export const Sign = ({ x, y, reach = 6, children }: { x: number; y: number; reach?: number; children: ComponentChildren }) => (
  <>
    <Line d={`M${x} ${y}h${f(reach * 1.15)}M${x} ${f(y - 2.6)}L${f(x + reach * 0.75)} ${y}M${f(x + reach)} ${y}v1.6`} c={C.ironDark} w={0.7} />
    <At x={x + reach} y={y + 1.6}>
      {children}
    </At>
  </>
);

/** A pole and what's flying from it. */
export const Flag = ({ x, y, h = 11, w = 9, c = C.red, d = C.redDark, badge }: { x: number; y: number; h?: number; w?: number; c?: string; d?: string; badge?: string }) => (
  <>
    <Line d={`M${x} ${y}v${-h}`} c={C.brownDark} w={0.9} />
    <path d={`M${x} ${f(y - h)}q${f(w * 0.27)}-1.2 ${f(w * 0.5)} 0t${f(w * 0.5)} 0l-1.6 2.8 1.6 2.8q${f(-w * 0.25)} 1.1 ${f(-w * 0.5)} 0t${f(-w * 0.5)} 0z`} fill={c} />
    <path d={`M${f(x + w * 0.5)} ${f(y - h)}q${f(w * 0.25)} 1.1 ${f(w * 0.5)} 0l-1.6 2.8 1.6 2.8q${f(-w * 0.25)} 1.1 ${f(-w * 0.5)} 0z`} fill={d} />
    {badge && <path d={badge} transform={`translate(${f(x + w * 0.42)} ${f(y - h + 2.8)})`} fill={C.yellow} />}
    <circle cx={x} cy={f(y - h - 0.6)} r="0.9" fill={C.yellow} />
  </>
);

// ---------------------------------------------------------------------------------------------
// Clutter
// ---------------------------------------------------------------------------------------------

export const Barrel = ({ x, y, s = 1, c = C.wood }: { x: number; y: number; s?: number; c?: string }) => (
  <At x={x} y={y} s={s}>
    <path d="M-2.9 0q-1.2-3.6 0-7.2h5.8q1.2 3.6 0 7.2z" fill={c} />
    <path d="M.9 0q1-3.6 0-7.2h2q1.2 3.6 0 7.2z" fill={C.ink} fill-opacity="0.28" />
    <ellipse cy="-7.2" rx="2.9" ry="1" fill={C.woodLight} />
    <Line d="M-3.4-2.1h6.8M-3.4-5.1h6.8" c={C.ironDark} w={0.75} />
    <Line d="M-1.4-.2q-.6-3.4 0-6.4M.4-.2v-6.2" w={0.35} o={0.4} />
    <g style={SNOW}>
      <ellipse cy="-7.5" rx="2.7" ry="0.9" fill={C.paper} />
    </g>
  </At>
);

/** On its side, with a tap or a target on it, depending on the evening. */
export const Cask = ({ x, y, r = 3.2 }: { x: number; y: number; r?: number }) => (
  <>
    <circle cx={x} cy={f(y - r)} r={r} fill={C.ironDark} />
    <circle cx={x} cy={f(y - r)} r={f(r * 0.82)} fill={C.woodLight} />
    <path d={`M${f(x + r * 0.3)} ${f(y - r * 1.76)}a${f(r * 0.82)} ${f(r * 0.82)} 0 0 1 0 ${f(r * 1.52)}q${f(r * 0.45)} ${f(-r * 0.76)} 0 ${f(-r * 1.52)}z`} fill={C.wood} />
    <Line d={`M${f(x - r * 0.38)} ${f(y - r * 1.7)}v${f(r * 1.4)}M${x} ${f(y - r * 1.8)}v${f(r * 1.6)}`} c={C.woodDark} w={0.4} />
    <circle cx={x} cy={f(y - r * 0.62)} r="0.5" fill={C.brownDark} />
  </>
);

export const Crate = ({ x, y, w = 6, h = 5 }: { x: number; y: number; w?: number; h?: number }) => (
  <>
    <path d={`M${x} ${y}v${-h}h${w}v${h}z`} fill={C.woodLight} />
    <path d={`M${f(x + w * 0.72)} ${y}v${-h}h${f(w * 0.28)}v${h}z`} fill={C.wood} />
    <Line d={`M${x} ${f(y - h / 2)}h${w}M${f(x + 0.4)} ${y}v${-h}M${f(x + w - 0.4)} ${y}v${-h}M${x} ${y}h${w}M${x} ${f(y - h)}h${w}`} c={C.woodDark} w={0.55} />
    <g style={SNOW}>
      <Line d={`M${f(x + 0.5)} ${f(y - h - 0.3)}h${f(w - 1)}`} c={C.paper} w={1} />
    </g>
  </>
);

export const Sack = ({ x, y, s = 1, c = C.creamDark }: { x: number; y: number; s?: number; c?: string }) => (
  <At x={x} y={y} s={s}>
    <path d="M-3.3 0q-1.4-4.2.7-6h5.2q2.1 1.8.7 6z" fill={c} />
    <path d="M.9 0q1.6-3.4.5-6h1.2q2.1 1.8.7 6z" fill={C.ink} fill-opacity="0.2" />
    <path d="M-2.5-6q-1.3-1.7-.2-2.6 1.3.9 2.7 0t2.7 0q1.1.9-.2 2.6z" fill={c} />
    <Line d="M-2.7-6.1h5.4" c={C.brown} w={0.7} />
    <Line d="M-1.5-1q-.6-2 0-3.6" w={0.35} o={0.35} />
  </At>
);

/** Logs end on, `n` along the bottom and one fewer in each row above. */
export const Logs = ({ x, y, n = 4, r = 1.8 }: { x: number; y: number; n?: number; r?: number }) => (
  <>
    {Array.from({ length: Math.min(n, 3) }, (_, row) =>
      Array.from({ length: n - row }, (_, i) => {
        const cx = x + (i + row / 2) * r * 2;
        const cy = y - r - row * r * 1.72;
        return (
          <g key={`${row}-${i}`}>
            <circle cx={f(cx)} cy={f(cy)} r={r} fill={C.woodDark} />
            <circle cx={f(cx - 0.15)} cy={f(cy - 0.1)} r={f(r * 0.74)} fill={C.woodLight} />
            <Line d={`M${f(cx - r * 0.35)} ${f(cy)}a${f(r * 0.35)} ${f(r * 0.35)} 0 0 1 ${f(r * 0.7)} 0`} c={C.wood} w={0.38} />
          </g>
        );
      }),
    )}
    <g style={SNOW}>
      <Line d={`M${f(x - r * 0.4)} ${f(y - r * 2)}l${f(Math.min(n, 3) * r * 0.9)} ${f(-Math.min(n, 3) * r * 1.45)}h${f(Math.max(0, n - 3) * r * 2)}`} c={C.paper} w={1.3} />
    </g>
  </>
);

/** Squared stone, stacked. */
export const Blocks = ({ x, y, cols = 3, rows = 2, w = 4.4, h = 2.8 }: { x: number; y: number; cols?: number; rows?: number; w?: number; h?: number }) => (
  <>
    {Array.from({ length: rows }, (_, row) =>
      Array.from({ length: cols - row }, (_, i) => {
        const bx = x + i * w + (row * w) / 2;
        const by = y - row * h;
        return (
          <g key={`${row}-${i}`}>
            <path d={`M${f(bx)} ${f(by)}v${f(-h + 0.3)}h${f(w - 0.4)}v${f(h - 0.3)}z`} fill={C.stoneLight} />
            <path d={`M${f(bx + w - 1.5)} ${f(by)}v${f(-h + 0.3)}h1.1v${f(h - 0.3)}z`} fill={C.stoneDark} />
            <Line d={`M${f(bx + 0.8)} ${f(by - h * 0.55)}h1.2`} w={0.35} o={0.4} />
          </g>
        );
      }),
    )}
  </>
);

export const Lantern = ({ x, y }: { x: number; y: number }) => (
  <>
    <circle cx={x} cy={f(y + 1.6)} r="3.6" fill={C.yellowLight} fill-opacity="0.35" />
    <path d={`M${f(x - 1.1)} ${y}h2.2l.4 2.8h-3z`} fill={C.yellowLight} />
    <Line d={`M${f(x - 1.3)} ${y}h2.6M${f(x - 1.6)} ${f(y + 2.9)}h3.2M${x} ${y}v-1.4`} c={C.ironDark} w={0.6} />
  </>
);

/** Ladders are always where somebody left them. */
export const Ladder = ({ x, y, h, lean = 2.5 }: { x: number; y: number; h: number; lean?: number }) => {
  const rungs = Math.floor(h / 2.4);
  return (
    <Line
      d={`M${x} ${y}l${lean} ${-h}M${f(x + 3)} ${y}l${lean} ${-h}${Array.from({ length: rungs }, (_, i) => `M${f(x + (lean * (i + 0.7)) / rungs)} ${f(y - (h * (i + 0.7)) / rungs)}h3`).join('')}`}
      c={C.woodLight}
      w={0.75}
    />
  );
};

/** A run of hurdles or palings. */
export const Fence = ({ x, y, n, dx, dy = 0, h = 3.6, c = C.wood }: { x: number; y: number; n: number; dx: number; dy?: number; h?: number; c?: string }) => (
  <>
    <Line
      d={`${Array.from({ length: n + 1 }, (_, i) => `M${f(x + i * dx)} ${f(y + i * dy)}v${-h}`).join('')}M${x} ${f(y - h * 0.4)}l${f(n * dx)} ${f(n * dy)}M${x} ${f(y - h * 0.78)}l${f(n * dx)} ${f(n * dy)}`}
      c={c}
      w={0.7}
    />
    <g style={SNOW}>
      <Line d={`M${x} ${f(y - h * 0.9)}l${f(n * dx)} ${f(n * dy)}`} c={C.paper} w={0.6} />
    </g>
  </>
);

/** Two wheels, shafts, and room for something on top. The origin is on the ground between the wheels. */
export const Cart = ({ x, y, s = 1, flip = false, c = C.wood, children }: { x: number; y: number; s?: number; flip?: boolean; c?: string; children?: ComponentChildren }) => (
  <At x={x} y={y} s={s} flip={flip}>
    <Line d="M6-4.5 13.5-2.5" c={C.woodDark} w={0.9} />
    {children}
    <path d="M-8-8.5h15l-1 4.8h-13z" fill={c} />
    <path d="M2.5-8.5H7l-1 4.8H2z" fill={C.ink} fill-opacity="0.25" />
    <path d="M-8-8.5h15l-1 4.8h-13z" fill="url(#t-boards)" />
    <circle cx="-1" cy="-3.2" r="3.3" fill={C.woodDark} />
    <circle cx="-1" cy="-3.2" r="2.3" fill={C.woodLight} />
    <Line d="M-1-5.4v4.4M-3.2-3.2h4.4M-2.5-4.8l3 3.2M.5-4.8l-3 3.2" c={C.woodDark} w={0.6} />
    <circle cx="-1" cy="-3.2" r="0.8" fill={C.ironDark} />
  </At>
);

export const Haystack = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <At x={x} y={y} s={s}>
    <path d="M-6 .4Q-6.3-8 0-11.6 6.2-8.4 6 .4z" fill="#f4c65c" />
    <path d="M0-11.6Q6.2-8.4 6 .4H1.7Q3.4-6 0-11.6z" fill={C.yellowDark} />
    <Line d="M-.3-9.6l-.8 2.2M-2-7l-.8 2.2M-4-3l-.6 2M-1.9-3.5l-.5 2M1.3-6l.3 2.2M3.3-3l.3 2M.2-4.5v2" w={0.45} o={0.5} />
    <Line d="M-5.4-4.4q5 1.8 10.4 0" c={C.wood} w={0.6} />
    <g style={SNOW}>
      <path d="M-4.6-6.6Q-3-9.8 0-12.1q3 1.8 4.8 5-1.6 1.4-2.6.2-1 1.7-2.3.2-1.4 1.8-2.4.1-1 1.3-2.1 0z" fill={C.paper} />
    </g>
  </At>
);

/** Fleece, four feet, and an expression. The origin is on the ground. */
export const Sheep = ({ x, y, s = 1, flip = false, black = false }: { x: number; y: number; s?: number; flip?: boolean; black?: boolean }) => (
  <At x={x} y={y} s={s} flip={flip}>
    <path d="M-3.4.3h6.4l1.6-.8h-6.6z" fill={C.ink} fill-opacity="0.18" />
    <Line d="M-1.9-1.6V.2M-.8-1.4V.4M1.2-1.4V.4M2.1-1.6V.2" w={0.65} />
    <path
      d="M-3.4-2.4a1.3 1.3 0 0 1 .3-2.1 1.4 1.4 0 0 1 2-1 1.6 1.6 0 0 1 2.5 0 1.4 1.4 0 0 1 1.8 1.2 1.3 1.3 0 0 1 0 2 1.4 1.4 0 0 1-2 .9 1.6 1.6 0 0 1-2.6.1 1.4 1.4 0 0 1-2-1.1z"
      fill={black ? '#4a4552' : C.paper}
    />
    <Line d="M-2-3.6q.6-.7 1.2 0M-.4-4.3q.6-.7 1.2 0M-1.2-2.4q.6-.7 1.2 0M.7-2.8q.6-.7 1.2 0" c={black ? '#6b6575' : C.creamDeep} w={0.4} />
    <path d="M2.4-4.9q2-.7 2.7.4.3 1.4-.9 1.8-1.5.2-2-.7z" fill={C.ink} />
    <Line d="M2.7-4.9l-.9-.3M4.4-4h.01" c={C.ink} w={0.8} />
    <Line d="M4-4.2h.01" c={C.paper} w={0.5} />
  </At>
);

/** Whoever plays the locals is a pawn. The origin is under their feet. */
export const Pawn = ({ c, d = C.ink, hat = 'none', load }: { c: string; d?: string; hat?: 'none' | 'straw' | 'hood' | 'cap' | 'helm'; load?: string }) => (
  <>
    {load && <path d="M-6.2-7.6h4.6v4.4h-4.6z" fill={load} stroke={C.brownDark} stroke-width="0.5" />}
    <path d="M-3.8 0q.2-1.9 1.8-2.8L-1.2-7.6h2.4L2-2.8Q3.6-1.9 3.8 0z" fill={c} />
    <circle cy="-9.4" r="2.7" fill={c} />
    <path d="M0 0v-12.1a2.7 2.7 0 0 1 .3 5.4h.9L2-2.8Q3.6-1.9 3.8 0z" fill={d} fill-opacity="0.27" />
    <path d="M-1.6-7.3h3.2v.8h-3.2z" fill={C.ink} fill-opacity="0.45" />
    <path d="M-3.8 0h7.6v.7h-7.6z" fill={C.ink} />
    <Line d="M-1.6-10.4q.4-1 1.2-1.2" c={C.paper} w={0.6} o={0.8} />
    {hat === 'straw' && (
      <>
        <path d="M-1.9-11.1q1.9-2.7 3.8 0z" fill={C.yellow} />
        <path d="M-4.1-10.6q4.1-1.5 8.2 0-4.1 1.2-8.2 0z" fill={C.yellowDark} />
      </>
    )}
    {hat === 'hood' && <path d="M-3.1-6.9q-.6-6.3 3.6-6 3.3.6 2.6 6-1-3-3.1-3t-3.1 3z" fill={C.greenDark} />}
    {hat === 'cap' && (
      <>
        <path d="M-2.8-9.9q-.3-3.1 2.8-3.1t2.8 3.1z" fill={C.red} />
        <Line d="M-2.9-9.9h5.8" c={C.paper} w={0.7} />
      </>
    )}
    {hat === 'helm' && (
      <>
        <path d="M-2.9-8.9v-1.1a2.9 2.9 0 0 1 5.8 0v1.1z" fill={C.ironLight} />
        <path d="M.3-12.9a2.9 2.9 0 0 1 2.6 2.9v1.1H.8z" fill={C.iron} />
      </>
    )}
  </>
);
