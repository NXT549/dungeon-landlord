/**
 * Charts of what has really happened: lines over the days, with the seasons along the bottom, and columns for whole
 * seasons. Point at one, drag a finger along it, or give it the keyboard and use the arrows, and the figures over it
 * are for that day instead of today.
 */
import type { ComponentChildren } from 'preact';
import { useRef, useState } from 'preact/hooks';
import { B, SEASONS, season } from '../data';
import { still } from '../render/still';
import { hours, num } from '../sim';
import { dateText } from './say';
import { useSize } from './hooks';

export interface Series {
  name: string;
  /** One entry for each day that's over, oldest first. */
  past: readonly number[];
  /** What it is now. */
  now: number;
}

interface Frame {
  label: string;
  /** Changes whenever there's something new to draw. The lists grow in place, so comparing them wouldn't tell. */
  stamp: string;
  show: (n: number) => string;
  height?: number;
}

const GUTTER = 38;
const [TOP, BOTTOM, RIGHT] = [8, 18, 8];

/** Two to four round numbers across a range. */
function ticks(lo: number, hi: number): number[] {
  const raw = (hi - lo) / 3 || 1;
  const by = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((k) => k * by).find((k) => k >= raw)!;
  const list: number[] = [];
  for (let n = Math.ceil(lo / step - 1e-9) * step; n <= hi + step * 1e-9; n += step) list.push(Math.round(n * 1000) / 1000);
  return list;
}

const tickText = (n: number): string => (Math.abs(n) >= 10_000 ? `${num(n / 1000)}K` : num(n)).replace('-', '−');

/** The figures over a chart: today's, or the day's that's being pointed at. */
const Keys = ({ when, children }: { when: string; children: ComponentChildren }) => (
  <div class="chart-head">
    <span class="chart-keys">{children}</span>
    <span class="chart-when">{when}</span>
  </div>
);

/** Whatever finds a day from a finger, a mouse or the arrow keys. `n` is how many there are to choose from. */
function useReading(n: number, find: (x: number) => number) {
  const [at, set] = useState<number | null>(null);
  const reading = at === null ? null : Math.min(at, n - 1);
  const read = (e: PointerEvent): void => set(find(e.clientX - (e.currentTarget as Element).getBoundingClientRect().left));
  const onKeyDown = (e: KeyboardEvent): void => {
    const from = reading ?? n - 1;
    const by = { ArrowLeft: -1, ArrowRight: 1, PageUp: B.DAYS, PageDown: -B.DAYS, Home: -n, End: n }[e.key];
    if (by === undefined) return;
    e.preventDefault();
    set(Math.max(0, Math.min(n - 1, from + by)));
  };
  return { reading, on: { onPointerMove: read, onPointerDown: read, onPointerLeave: () => set(null), onKeyDown, onBlur: () => set(null) } };
}

interface LinesProps extends Frame {
  /** One or two. The first is the one it's about. */
  series: readonly Series[];
  /** Days to go back. */
  days: number;
  /** The day it is. */
  today: number;
  /** Starts at nothing, with the space under the line filled in: for amounts, rather than prices. */
  filled?: boolean;
  /** The top of the scale, if it has one. */
  top?: number;
  /** A level to compare it with. */
  mark?: { name: string; at: number };
}

function LinesPlot({ label, series, days, today, show, height = 116, filled = false, top, mark }: LinesProps) {
  const box = useRef<HTMLDivElement>(null);
  const [width] = useSize(box);
  // The last entry in a list was yesterday's, and today's comes after it.
  const from = Math.max(0, today - days + 1, today - series[0]!.past.length);
  const to = Math.max(today, from + B.DAYS - 1);
  const on = (s: Series, day: number): number => (day >= today ? s.now : (s.past[s.past.length - (today - day)] ?? s.now));
  const w = Math.max(1, width - GUTTER - RIGHT);
  const { reading, on: listen } = useReading(today - from + 1, (x) => Math.round(((x - GUTTER) / w) * (to - from)));
  const day = from + Math.max(0, reading ?? today - from);

  const list = Array.from({ length: today - from + 1 }, (_, i) => from + i);
  const all = series.flatMap((s) => list.map((d) => on(s, d)));
  if (mark) all.push(mark.at);
  if (filled) all.push(0);
  let [lo, hi] = [Math.min(...all), top ?? Math.max(...all)];
  if (hi - lo < 1e-6) hi = lo + 1;
  if (!filled) [lo, hi] = [Math.max(0, lo - (hi - lo) * 0.12), hi + (hi - lo) * 0.12];
  const h = height - TOP - BOTTOM;
  const x = (d: number): number => GUTTER + ((d - from) / (to - from)) * w;
  const y = (n: number): number => TOP + h - ((n - lo) / (hi - lo)) * h;
  const path = (s: Series): string => list.map((d, i) => `${i ? 'L' : 'M'}${x(d).toFixed(1)} ${y(on(s, d)).toFixed(1)}`).join('');

  const seasons: { n: number; a: number; b: number }[] = [];
  for (let n = Math.floor(from / B.DAYS); n * B.DAYS <= to; n++) seasons.push({ n, a: Math.max(from, n * B.DAYS), b: Math.min(to, (n + 1) * B.DAYS) });
  const wide = (w / (to - from)) * B.DAYS > 52;
  const when = day === today ? 'Now' : dateText(hours(day));
  const text = `${when}: ${series.map((s) => `${series.length > 1 ? `${s.name} ` : ''}${show(on(s, day))}`).join(', ')}`;
  return (
    <figure class="chart">
      <Keys when={when}>
        {series.map((s, i) => (
          <span key={s.name} class={`chart-key key-${i}`}>
            <b>{show(on(s, day))}</b> {s.name}
          </span>
        ))}
        {mark && (
          <span class="chart-key key-mark">
            <b>{show(mark.at)}</b> {mark.name}
          </span>
        )}
      </Keys>
      <div
        ref={box}
        class="chart-plot"
        style={{ height: `${height}px` }}
        tabIndex={0}
        role="slider"
        aria-label={label}
        aria-orientation="horizontal"
        aria-valuemin={from + 1}
        aria-valuemax={today + 1}
        aria-valuenow={day + 1}
        aria-valuetext={text}
        {...listen}
      >
        {width > 0 && (
          <svg width={width} height={height} aria-hidden="true">
            {seasons.map(({ n, a, b }) => (
              <g key={n}>
                {season(n) === 3 && <rect x={x(a)} y={TOP} width={x(b) - x(a)} height={h} class="chart-winter" />}
                {n * B.DAYS > from && <path d={`M${x(a).toFixed(1)} ${TOP}v${h + 4}`} class="chart-grid" />}
                {x(b) - x(a) > (wide ? 40 : 22) && (
                  <text x={(x(a) + x(b)) / 2} y={height - 4} class="chart-season">
                    {wide ? SEASONS[season(n)] : SEASONS[season(n)].slice(0, 3)}
                  </text>
                )}
              </g>
            ))}
            {ticks(lo, hi).map((n) => (
              <g key={n}>
                <path d={`M${GUTTER} ${y(n).toFixed(1)}h${w}`} class={n === 0 ? 'chart-zero' : 'chart-grid'} />
                <text x={GUTTER - 6} y={y(n) + 4} class="chart-tick">
                  {tickText(n)}
                </text>
              </g>
            ))}
            {mark && <path d={`M${GUTTER} ${y(mark.at).toFixed(1)}h${w}`} class="chart-mark" />}
            {filled && <path d={`${path(series[0]!)}V${y(0).toFixed(1)}H${x(from).toFixed(1)}z`} class="chart-fill" />}
            {[...series].reverse().map((s) => {
              const i = series.indexOf(s);
              return <path key={s.name} d={path(s)} class={`chart-line line-${i}`} />;
            })}
            {reading !== null && <path d={`M${x(day).toFixed(1)} ${TOP}v${h}`} class="chart-cross" />}
            {series.map((s, i) => (
              <circle key={s.name} cx={x(day)} cy={y(on(s, day))} r="4.5" class={`chart-dot dot-${i}`} />
            ))}
          </svg>
        )}
      </div>
    </figure>
  );
}
export const Lines = still<LinesProps>(LinesPlot, 'stamp');

interface ColumnsProps extends Frame {
  /** What each is worth, oldest first, and which season it was. The last one may not be over. */
  list: readonly { n: number; value: number; name: string }[];
}

/** One column for each season, up from nothing or down from it. */
function ColumnsPlot({ label, list, show, height = 132 }: ColumnsProps) {
  const box = useRef<HTMLDivElement>(null);
  const [width] = useSize(box);
  const w = Math.max(1, width - GUTTER - RIGHT);
  const slot = w / Math.max(8, list.length);
  const { reading, on: listen } = useReading(list.length, (x) => Math.floor((x - GUTTER) / slot));
  const at = Math.max(0, reading ?? list.length - 1);
  const values = list.map((c) => c.value);
  const lo = Math.min(0, ...values);
  const hi = Math.max(lo + 1, ...values);
  const h = height - TOP - BOTTOM;
  const y = (n: number): number => TOP + h - ((n - lo) / (hi - lo)) * h;
  const thick = Math.min(24, slot - 2);
  const c = list[at];
  if (!c) return null;
  /** Round at the far end, square where it stands. */
  const column = (value: number, i: number): string => {
    const [x, r] = [GUTTER + slot * i + (slot - thick) / 2, Math.min(4, thick / 2, Math.abs(y(value) - y(0)))];
    const up = value >= 0 ? 1 : -1;
    return `M${x.toFixed(1)} ${y(0).toFixed(1)}V${(y(value) + r * up).toFixed(1)}q0 ${-r * up} ${r} ${-r * up}h${(thick - 2 * r).toFixed(1)}q${r} 0 ${r} ${r * up}V${y(0).toFixed(1)}z`;
  };
  return (
    <figure class="chart">
      <Keys when={c.name}>
        <span class={`chart-key key-${c.value >= 0 ? 0 : 1}`}>
          <b>{show(c.value)}</b> {c.value >= 0 ? 'profit' : 'loss'}
        </span>
      </Keys>
      <div
        ref={box}
        class="chart-plot"
        style={{ height: `${height}px` }}
        tabIndex={0}
        role="slider"
        aria-label={label}
        aria-orientation="horizontal"
        aria-valuemin={1}
        aria-valuemax={list.length}
        aria-valuenow={at + 1}
        aria-valuetext={`${c.name}: ${show(c.value)}`}
        {...listen}
      >
        {width > 0 && (
          <svg width={width} height={height} aria-hidden="true">
            {ticks(lo, hi).map((n) => (
              <g key={n}>
                {n !== 0 && <path d={`M${GUTTER} ${y(n).toFixed(1)}h${w}`} class="chart-grid" />}
                <text x={GUTTER - 6} y={y(n) + 4} class="chart-tick">
                  {tickText(n)}
                </text>
              </g>
            ))}
            {list.map((x, i) => (
              <g key={x.n} class={`chart-column ${x.value >= 0 ? 'col-in' : 'col-out'} ${i === at ? 'on' : ''}`}>
                <path d={column(x.value, i)} />
                {(slot > 30 || season(x.n) === 0) && (
                  <text x={GUTTER + slot * (i + 0.5)} y={height - 4} class="chart-season">
                    {SEASONS[season(x.n)].slice(0, slot > 30 ? 3 : 2)}
                  </text>
                )}
              </g>
            ))}
            <path d={`M${GUTTER} ${y(0).toFixed(1)}h${w}`} class="chart-zero" />
          </svg>
        )}
      </div>
    </figure>
  );
}
export const Columns = still<ColumnsProps>(ColumnsPlot, 'stamp');

const [SW, SH] = [84, 28];

/** A price in brief: where it has been lately, against the usual. Whatever it's in says so in figures. */
export const Spark = still<{ past: readonly number[]; now: number; usual: number; days?: number; stamp: string }>(({ past, now, usual, days = 24 }) => {
  const list = [...past.slice(-days), now];
  const [lo, hi] = [Math.min(...list, usual), Math.max(...list, usual)];
  const span = Math.max(hi - lo, usual * 0.2);
  const y = (n: number): number => SH - 4 - ((n - lo) / span) * (SH - 8);
  const x = (i: number): number => 1 + (i / Math.max(1, list.length - 1)) * (SW - 7);
  return (
    <svg class="spark" width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} aria-hidden="true">
      <path d={`M0 ${y(usual).toFixed(1)}H${SW}`} class="chart-mark" />
      <path d={list.map((n, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(n).toFixed(1)}`).join('')} class="chart-line line-0" />
      <circle cx={x(list.length - 1)} cy={y(now)} r="3.5" class="chart-dot dot-0" />
    </svg>
  );
}, 'stamp');
