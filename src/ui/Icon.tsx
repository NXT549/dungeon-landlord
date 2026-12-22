/**
 * The interface's plain icons: one set, drawn on a 24×24 grid in the text's own colour, so they match on every
 * machine (emoji don't). Icons are decoration; whatever they sit beside says the same thing in words. The
 * coloured ones are in src/render/art.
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
  more: () => <path d="M12 4.5v15M4.5 12h15" stroke-width="3.4" stroke-linecap="butt" />,
  less: () => <path d="M4.5 12h15" stroke-width="3.4" stroke-linecap="butt" />,
  /** All of it at once. */
  whole: () => <path d="M3.5 9V3.5H9M15 3.5h5.5V9M20.5 15v5.5H15M9 20.5H3.5V15" stroke-width="3" stroke-linecap="butt" stroke-linejoin="miter" />,
  pause: () => <path d="M5.5 4h4.5v16H5.5zM14 4h4.5v16H14z" fill="currentColor" stroke="none" />,
  /** One arrow for each speed. */
  play: () => <path d="M6 3.5 19.5 12 6 20.5z" fill="currentColor" stroke="none" />,
  fast: () => <path d="M2.5 4 12 12l-9.5 8zM12 4l9.5 8-9.5 8z" fill="currentColor" stroke="none" />,
  faster: () => <path d="M1 5l7.5 7L1 19zM8.5 5l7.5 7-7.5 7zM16 5l7 7-7 7z" fill="currentColor" stroke="none" />,
  menu: () => <path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17" stroke-width="3" stroke-linecap="butt" />,
  /** Onwards, to whatever it's about. */
  go: () => <path d="m9 4.5 8 7.5-8 7.5" stroke-width="3.2" stroke-linecap="butt" stroke-linejoin="miter" />,
  down: () => <path d="M12 21 3 11.5h5V3h8v8.5h5z" fill="currentColor" stroke="none" />,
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
  star: () => <path d="M12 1.8 15 8.7l7.5.8-5.6 5 1.6 7.3L12 18l-6.5 3.8 1.6-7.3-5.6-5 7.5-.8z" fill="currentColor" stroke="none" />,
  /** Somebody, for the purposes of a board. */
  pawn: () => <path d="M12 2.5a4.3 4.3 0 0 1 2.5 7.8H16v2.4h-1.5q.4 3.9 3.5 6.3v2.5H6V19q3.1-2.4 3.5-6.3H8v-2.4h1.5A4.3 4.3 0 0 1 12 2.5z" fill="currentColor" stroke="none" />,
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
