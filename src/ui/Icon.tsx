/**
 * The interface's plain icons: one set, drawn on a 24×24 grid in the text's own colour, so they match on every
 * machine (emoji don't). Icons are decoration; whatever they sit beside says the same thing in words. The
 * coloured ones are in art/Badge.tsx.
 */
import type { ComponentChildren } from 'preact';

/** A gear with eight teeth, worked out once. */
const GEAR = Array.from({ length: 32 }, (_, i) => {
  const r = [10.2, 10.2, 7.6, 7.6][i % 4]!;
  const a = ((i - 0.5) / 32) * Math.PI * 2;
  return `${i === 0 ? 'M' : 'L'}${(12 + Math.cos(a) * r).toFixed(2)} ${(12 + Math.sin(a) * r).toFixed(2)}`;
}).join(' ');

const SHAPES = {
  lock: () => (
    <>
      <path d="M4.5 10.5h15V21h-15z" fill="currentColor" stroke="none" />
      <path d="M8 10.5V7.7a4 4 0 0 1 8 0v2.8" />
      <path d="M12 13.2a1.7 1.7 0 0 1 .9 3.1l.5 2.5h-2.8l.5-2.5a1.7 1.7 0 0 1 .9-3.1z" fill="var(--on, #12474e)" stroke="none" />
    </>
  ),
  help: () => (
    <>
      <path d="M8.2 8.3a3.9 3.9 0 1 1 5.7 3.5c-1.2.6-1.9 1.3-1.9 2.7v.6" stroke-width="3" />
      <path d="M12 19.7h.01" stroke-width="3.8" />
    </>
  ),
  settings: () => <path d={`${GEAR}ZM12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8z`} fill="currentColor" fill-rule="evenodd" stroke="none" />,
  close: () => <path d="m6 6 12 12M18 6 6 18" stroke-width="3.4" stroke-linecap="butt" />,
  check: () => <path d="M4.5 12.5 10 18 19.5 6.5" stroke-width="3.4" stroke-linecap="butt" stroke-linejoin="miter" />,
  box: () => <path d="M4.5 4.5h15v15h-15z" stroke-linejoin="miter" />,
  clock: () => (
    <>
      <circle cx="12" cy="12" r="9.3" />
      <path d="M12 6.5V12l3.8 2.5" />
    </>
  ),
  /** More of something. */
  up: () => <path d="M12 3 21 12.5h-5V21H8v-8.5H3z" fill="currentColor" stroke="none" />,
  /** Something to aim for. */
  flag: () => (
    <>
      <path d="M5.5 21.5V2.5" stroke-width="2.6" />
      <path d="M6 3.5h14l-4 5 4 5H6z" fill="currentColor" stroke="none" />
    </>
  ),
  swords: () => (
    <>
      <path d="M4 3.5l12.5 12.5M20 3.5 7.5 16" stroke-width="2.8" />
      <path d="M3.5 14.5 9.5 20.5M20.5 14.5l-6 6" stroke-width="2.4" />
      <path d="M3 21h.01M21 21h.01" stroke-width="3.6" />
    </>
  ),
  star: () => <path d="M12 1.8 15 8.7l7.5.8-5.6 5 1.6 7.3L12 18l-6.5 3.8 1.6-7.3-5.6-5 7.5-.8z" fill="currentColor" stroke="none" />,
  /** Somebody, for the purposes of a board. */
  pawn: () => <path d="M12 2.5a4.3 4.3 0 0 1 2.5 7.8H16v2.4h-1.5q.4 3.9 3.5 6.3v2.5H6V19q3.1-2.4 3.5-6.3H8v-2.4h1.5A4.3 4.3 0 0 1 12 2.5z" fill="currentColor" stroke="none" />,
  cake: () => (
    <>
      <path d="M3.5 11.5h17V21h-17z" fill="currentColor" stroke="none" />
      <path d="M8 11V7M12 11V7M16 11V7M8 3.8h.01M12 3.8h.01M16 3.8h.01" />
    </>
  ),
  /** Something nasty underfoot. */
  spikes: () => (
    <>
      <path d="M2.5 17 5.5 5l3 12zM9 17l3-14 3 14zM15.5 17l3-12 3 12z" fill="currentColor" stroke="none" />
      <path d="M2 20.5h20" stroke-width="3" stroke-linecap="butt" />
    </>
  ),
} satisfies Record<string, () => ComponentChildren>;

export type IconName = keyof typeof SHAPES;

export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return (
    <svg
      class={`icon icon-${name}`}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {SHAPES[name]()}
    </svg>
  );
}
