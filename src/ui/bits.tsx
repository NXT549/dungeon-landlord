/** Small shared pieces: sprite icons, stamps, bars, buttons with a cost. */
import type { ComponentChildren } from 'preact';
import { artUrl } from '../render/art';
import { gold } from './hooks';

export function Sprite({ id, size = 40, alt = '', class: cls = '' }: { id: string; size?: number; alt?: string; class?: string }) {
  return <img class={`sprite ${cls}`} src={artUrl(id)} width={size} height={size} alt={alt} draggable={false} />;
}

/** A rubber stamp: always a word, with colour as a second cue. */
export function Stamp({ kind, children }: { kind: 'good' | 'bad' | 'warn' | 'info' | 'dim'; children: ComponentChildren }) {
  return <span class={`stamp stamp-${kind}`}>{children}</span>;
}

export function Bar({ value, max = 1, kind = 'good', label }: { value: number; max?: number; kind?: 'good' | 'bad' | 'warn' | 'info' | 'fame'; label?: string }) {
  const share = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  return (
    <div class={`bar bar-${kind}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)} aria-label={label}>
      <div class="bar-fill" style={{ width: `${share * 100}%` }} />
      {label && <span class="bar-label">{label}</span>}
    </div>
  );
}

/**
 * A button that says what it costs. When it can't be pressed, it says why in its tooltip and
 * title, rather than just going grey.
 */
export function Buy({
  cost,
  why,
  onClick,
  children,
  kind = 'primary',
  small = false,
  costLabel,
}: {
  cost?: number;
  why?: string;
  onClick: () => void;
  children: ComponentChildren;
  kind?: 'primary' | 'plain' | 'danger';
  small?: boolean;
  costLabel?: string;
}) {
  const blocked = Boolean(why);
  return (
    <button
      type="button"
      class={`btn btn-${kind} ${small ? 'btn-small' : ''} ${blocked ? 'btn-blocked' : ''}`}
      aria-disabled={blocked}
      title={why || undefined}
      onClick={onClick}
    >
      <span>{children}</span>
      {(cost !== undefined && cost > 0) || costLabel ? <span class="btn-cost">{costLabel ?? gold(cost!)}</span> : null}
    </button>
  );
}

export function Section({ title, children, aside }: { title: string; children: ComponentChildren; aside?: ComponentChildren }) {
  return (
    <section class="section">
      <header class="section-head">
        <h3>{title}</h3>
        {aside && <div class="section-aside">{aside}</div>}
      </header>
      {children}
    </section>
  );
}

export function Stars({ n }: { n: number }) {
  const full = Math.round(n);
  return (
    <span class="stars" aria-label={`${full} out of 5 stars`}>
      {'★'.repeat(full)}
      <span class="stars-empty">{'★'.repeat(5 - full)}</span>
    </span>
  );
}

/** Mood shown as a face and a word, never colour alone. */
export function moodWord(mood: number): { word: string; kind: 'good' | 'warn' | 'bad'; face: string } {
  if (mood >= 75) return { word: 'Delighted', kind: 'good', face: 'fx.mood.2' };
  if (mood >= 60) return { word: 'Content', kind: 'good', face: 'fx.mood.2' };
  if (mood >= 30) return { word: 'Grumbling', kind: 'warn', face: 'fx.mood.1' };
  return { word: 'Furious', kind: 'bad', face: 'fx.mood.0' };
}
