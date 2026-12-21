/**
 * Tooltips that explain numbers. Hover or focus on desktop, tap on touch screens. The content is
 * worked out when the tip opens and while it stays open, from the same functions the game uses.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { Line } from '../sim/types';
import { num } from './hooks';

export type TipBody = () => { title?: string; text?: string; lines?: Line[] };

let openTip: (() => void) | null = null;

function value(l: Line): string {
  if (l.as === '%') return `${Math.round(l.value * 100)}%`;
  if (l.as === 'g') return `${num(l.value)}g`;
  if (l.op === 'x') return `×${l.value >= 10 ? num(l.value) : l.value.toFixed(2).replace(/\.?0+$/, '')}`;
  return Math.abs(l.value) < 10 && !Number.isInteger(l.value) ? l.value.toFixed(2).replace(/\.?0+$/, '') : num(l.value);
}

export function TipLines({ lines }: { lines: Line[] }) {
  return (
    <table class="tip-lines">
      <tbody>
        {lines.map((l, i) => (
          <tr key={i}>
            <td class="op">{l.op === '=' ? (i === 0 ? '' : '=') : l.op === 'x' ? '' : '+'}</td>
            <td>{l.label}</td>
            <td class="num">{value(l)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Tip({ body, children, class: cls = '', tag = 'span' }: { body: TipBody; children: ComponentChildren; class?: string; tag?: 'span' | 'div' }) {
  const [open, setOpen] = useState(false);
  const [, setTick] = useState(0);
  const ref = useRef<HTMLElement | null>(null);
  const [pos, setPos] = useState({ x: 0, y: 0, above: false });

  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => setTick((t) => t + 1), 500);
    const close = (): void => setOpen(false);
    openTip?.();
    openTip = close;
    return () => {
      clearInterval(id);
      if (openTip === close) openTip = null;
    };
  }, [open]);

  const show = (): void => {
    const r = ref.current?.getBoundingClientRect();
    if (r) {
      const above = r.bottom > innerHeight * 0.6;
      setPos({ x: Math.min(innerWidth - 150, Math.max(150, r.left + r.width / 2)), y: above ? r.top : r.bottom, above });
    }
    setOpen(true);
  };
  const Tag = tag;
  const b = open ? body() : null;
  return (
    <Tag
      ref={ref as never}
      class={`tip-anchor ${cls}`}
      tabIndex={0}
      onMouseEnter={show}
      onMouseLeave={() => setOpen(false)}
      onFocus={show}
      onBlur={() => setOpen(false)}
      onClick={(e: MouseEvent) => {
        // On touch screens a tap toggles the tip; buttons inside still work.
        if ((e.target as HTMLElement).closest('button')) return;
        if (open) setOpen(false);
        else show();
      }}
    >
      {children}
      {b && (
        <div class={`tip ${pos.above ? 'above' : ''}`} style={{ left: `${pos.x}px`, top: `${pos.y}px` }} role="tooltip">
          {b.title && <div class="tip-title">{b.title}</div>}
          {b.text && <div class="tip-text">{b.text}</div>}
          {b.lines && b.lines.length > 0 && <TipLines lines={b.lines} />}
        </div>
      )}
    </Tag>
  );
}

/** Collects a breakdown from one of the sim's `lines?` functions. */
export function linesOf(fn: (lines: Line[]) => unknown): Line[] {
  const lines: Line[] = [];
  fn(lines);
  return lines;
}
