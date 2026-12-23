/**
 * Tooltips. Anything with a number in it can be wrapped in a Tip, which says where the number came from: on hover, on
 * keyboard focus, or on a tap. There's one bubble for the whole page, and it's drawn again as the game moves on.
 */
import type { ComponentChildren } from 'preact';
import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { Line } from '../sim';
import { useRefresh } from './hooks';
import { signed, tenth } from './say';

type Draw = () => ComponentChildren;
let open: { el: HTMLElement; draw: Draw } | null = null;
let changed: (() => void) | null = null;

function show(el: HTMLElement, draw: Draw): void {
  open = { el, draw };
  // Whatever has the keyboard says the bubble describes it, for anybody listening rather than looking.
  const at = document.activeElement;
  if (at && el.contains(at)) at.setAttribute('aria-describedby', 'tip');
  changed?.();
}

/** Puts the bubble away, or only if it belongs to `el`. */
function hideTip(el?: EventTarget | null): void {
  if (!open || (el && open.el !== el)) return;
  open.el.removeAttribute('aria-describedby');
  open.el.querySelector('[aria-describedby="tip"]')?.removeAttribute('aria-describedby');
  open = null;
  changed?.();
}

interface TipProps {
  tip: Draw | string;
  children: ComponentChildren;
  class?: string;
  /** For something that can be pressed already, such as a button. The wrapper stays out of its way. */
  plain?: boolean;
}

export function Tip({ tip, children, class: name = '', plain = false }: TipProps) {
  const draw: Draw = typeof tip === 'string' ? () => <p>{tip}</p> : tip;
  const ref = useRef<HTMLSpanElement>(null);
  if (open && open.el === ref.current) open.draw = draw;
  return (
    <span
      ref={ref}
      class={plain ? name : `tip ${name || 'tip-text'}`}
      tabIndex={plain ? undefined : 0}
      onPointerEnter={(e) => e.pointerType === 'mouse' && show(e.currentTarget, draw)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && hideTip(e.currentTarget)}
      onPointerUp={plain ? undefined : (e) => e.pointerType !== 'mouse' && (open?.el === e.currentTarget ? hideTip() : show(e.currentTarget, draw))}
      onFocusIn={(e) => (e.target as Element).matches(':focus-visible') && show(e.currentTarget, draw)}
      onFocusOut={(e) => hideTip(e.currentTarget)}
    >
      {children}
    </span>
  );
}

/** The bubble. Mounted once, last thing on the page. */
export function TipLayer() {
  const ref = useRef<HTMLDivElement>(null);
  const [, setN] = useState(0);
  useRefresh();
  useEffect(() => {
    changed = () => setN((n) => n + 1);
    // A tap anywhere else puts it away.
    const elsewhere = (e: PointerEvent): void => {
      if (open && !open.el.contains(e.target as Node)) hideTip();
    };
    const away = (): void => hideTip();
    addEventListener('pointerdown', elsewhere, true);
    addEventListener('scroll', away, true);
    addEventListener('blur', away);
    return () => {
      changed = null;
      removeEventListener('pointerdown', elsewhere, true);
      removeEventListener('scroll', away, true);
      removeEventListener('blur', away);
    };
  }, []);
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box || !open) return;
    // Whatever it was about has gone.
    if (!open.el.isConnected) return hideTip();
    const at = open.el.getBoundingClientRect();
    const [w, h] = [box.offsetWidth, box.offsetHeight];
    const [vw, vh] = [document.documentElement.clientWidth, document.documentElement.clientHeight];
    const under = at.bottom + 8 + h <= vh || at.top - 8 - h < 0;
    box.style.left = `clamp(8px + var(--cut-left), ${at.left + at.width / 2 - w / 2}px, ${vw - w - 8}px - var(--cut-right))`;
    box.style.top = under ? `clamp(8px + var(--cut-top), ${at.bottom + 8}px, ${vh - h - 8}px - var(--cut-bottom))` : `${at.top - 8 - h}px`;
  });
  if (!open) return null;
  return (
    <div ref={ref} id="tip" class="bubble" role="tooltip">
      {open.draw()}
    </div>
  );
}

/** A sum with its working: what it starts from, what's added or multiplied, and what it comes to. */
export function Sum({ title, lines, total, note, places = 1 }: { title: string; lines: readonly Line[]; total?: string; note?: ComponentChildren; places?: number }) {
  return (
    <>
      <h4>{title}</h4>
      {lines.length > 0 && (
        <table class="sum">
          <tbody>
            {lines.map((l, i) => (
              <tr key={i}>
                <th scope="row">{l.text}</th>
                <td>{figure(l, 10 ** places)}</td>
              </tr>
            ))}
            {total !== undefined && (
              <tr class="sum-total">
                <th scope="row">Comes to</th>
                <td>{total}</td>
              </tr>
            )}
          </tbody>
        </table>
      )}
      {note && <p>{note}</p>}
    </>
  );
}

function figure(l: Line, by: number): string {
  if (l.base !== undefined) return tenth(l.base);
  if (l.mul !== undefined) return `×${Math.round(l.mul * 100) / 100}`;
  if (l.add !== undefined) return signed(l.add, (n) => Math.round(n * by) / by);
  return '';
}
