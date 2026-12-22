/**
 * The interface's icons: one set, drawn on a 24×24 grid in the text's own colour, so they match on every
 * machine (emoji don't). Icons are decoration; whatever they sit beside says the same thing in words.
 */
import type { ComponentChildren } from 'preact';

const INK = '#241a26';

/** A gear with eight teeth, worked out once. */
const GEAR = Array.from({ length: 32 }, (_, i) => {
  const r = [9.6, 9.6, 7.2, 7.2][i % 4]!;
  const a = ((i - 0.5) / 32) * Math.PI * 2;
  return `${i === 0 ? 'M' : 'L'}${(12 + Math.cos(a) * r).toFixed(2)} ${(12 + Math.sin(a) * r).toFixed(2)}`;
}).join(' ');

const SHAPES = {
  map: () => (
    <>
      <path d="M3 6.5 9 4l6 2.500 6-2.500v13.500L15 20l-6-2.500L3 20z" />
      <path d="M9 4v13.500M15 6.500V20" />
    </>
  ),
  build: () => (
    <>
      <path d="M4 20 14.6 9.4" />
      <path d="M6.5 4.5C13 3.5 20 9 20 17.5" stroke-width="3" />
    </>
  ),
  tenants: () => (
    <>
      <path d="M3 11.5 12 3.5l9 8" />
      <path d="M5.5 10v10.5h13V10" />
      <path d="M10 20.5v-6h4v6" />
    </>
  ),
  shop: () => (
    <>
      <path d="M2.5 3.5h3l2.3 11h10.4L21 7H6.4" />
      <circle cx="9.5" cy="19.5" r="1.6" fill="currentColor" />
      <circle cx="17" cy="19.5" r="1.6" fill="currentColor" />
    </>
  ),
  upgrades: () => (
    <>
      <rect x="5" y="4.5" width="14" height="17" rx="2" />
      <rect x="9" y="2.5" width="6" height="4" rx="1" fill="currentColor" />
      <path d="M12 17.5v-7m-3 2.8 3-3 3 3" />
    </>
  ),
  guild: () => (
    <>
      <path d="M8.5 3h7l-1 6.5 3 4.5H6.5l3-4.5z" />
      <path d="M12 14v7.5" />
    </>
  ),
  ledger: () => (
    <>
      <path d="M5 18.5V5a2 2 0 0 1 2-2h12v18H7.5A2.5 2.5 0 0 1 5 18.5 2.5 2.5 0 0 1 7.5 16H19" />
      <path d="M9.5 7.5h5m-5 4h5" />
    </>
  ),
  collections: () => (
    <>
      <path d="M8.5 3h7M10 3v3.5C7 8 6 10.5 6 13c0 4 2.5 6 3.5 8h5c1-2 3.500-4 3.5-8 0-2.500-1-5-4-6.500V3" />
      <path d="M7.500 9C4 8.500 3 13 6.200 14M16.500 9c3.500-.5 4.500 4 1.300 5" />
    </>
  ),
  log: () => (
    <>
      <path d="M7 4h12.500v12.500a3.500 3.500 0 0 1-3.500 3.500H6a3.500 3.500 0 0 1-3.500-3.500v-1H14v1a3 3 0 0 0 2 3.300" />
      <path d="M7 4v8m3.500-4h5.500m-5.500 4h5.500" />
    </>
  ),
  raid: () => (
    <>
      <path d="M4 4l11 11M20 4 9 15M6.500 12.500l5 5m6-5-5 5M9 15l-5 5m11-5 5 5" />
      <path d="M4 4h3.500L4 7.500zM20 4h-3.500L20 7.500z" fill="currentColor" />
    </>
  ),
  death: () => (
    <>
      <path d="M12 3a8 8 0 0 0-8 8c0 2.800 1.300 4.400 3 5.500V20.500h10v-4c1.700-1.100 3-2.700 3-5.500a8 8 0 0 0-8-8z" />
      <circle cx="9" cy="11.500" r="2" fill="currentColor" />
      <circle cx="15" cy="11.500" r="2" fill="currentColor" />
      <path d="M10 20.500v-2.500m4 2.500v-2.500" />
    </>
  ),
  event: () => (
    <>
      <rect x="3" y="5.500" width="18" height="13" rx="2" />
      <path d="m3.500 7 8.500 6.500L20.500 7" />
    </>
  ),
  news: () => (
    <>
      <path d="M4 4.500h13V19a1.500 1.500 0 0 0 1.500 1.500h-12A2.500 2.500 0 0 1 4 18z" />
      <path d="M17 9h3.500v10a1.500 1.500 0 0 1-3 0" />
      <path d="M7.500 8.500h6m-6 4h6m-6 4h3.500" />
    </>
  ),
  legend: () => <path d="M4.500 19 3 6.500 8.500 11 12 4l3.500 7L21 6.500 19.500 19z" fill="#f2c14e" stroke={INK} />,
  coin: () => (
    <>
      <circle cx="12" cy="12" r="9.500" fill="#f2c14e" stroke={INK} />
      <path d="M12 7.500v9" stroke="#a8741c" stroke-width="2.800" />
    </>
  ),
  fame: () => <path d="m12 2.500 2.800 6 6.500.8-4.800 4.500 1.300 6.500-5.800-3.300-5.800 3.300 1.300-6.500L2.700 9.300l6.500-.8z" fill="#c08be8" stroke={INK} />,
  favour: () => <path d="M12 2.500c1 5.500 4 8.500 9.500 9.500-5.500 1-8.500 4-9.500 9.500-1-5.500-4-8.500-9.500-9.500 5.500-1 8.500-4 9.500-9.500z" fill="#7fd8c8" stroke={INK} />,
  people: () => (
    <>
      <circle cx="9" cy="8" r="3.600" />
      <path d="M2.500 20c0-4 3-6.500 6.500-6.500s6.500 2.500 6.500 6.500z" />
      <path d="M15.500 4.800a3.600 3.600 0 0 1 0 6.600M18 14.200c2.200 1 3.500 3.100 3.500 5.800" />
    </>
  ),
  pause: () => <path d="M6.500 5h3.500v14H6.500zM14 5h3.500v14H14z" fill="currentColor" />,
  play: () => <path d="M7 4.500 19 12 7 19.500z" fill="currentColor" />,
  lock: () => (
    <>
      <rect x="5.500" y="10.500" width="13" height="10" rx="2" fill="currentColor" />
      <path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500" />
    </>
  ),
  help: () => (
    <>
      <path d="M8.500 8.500a3.500 3.500 0 1 1 5 3.200c-1 .5-1.500 1.200-1.500 2.300v.8" stroke-width="2.600" />
      <circle cx="12" cy="19.500" r="1.700" fill="currentColor" stroke="none" />
    </>
  ),
  settings: () => (
    <>
      <path d={`${GEAR} Z`} />
      <circle cx="12" cy="12" r="2.800" />
    </>
  ),
  close: () => <path d="m6 6 12 12M18 6 6 18" stroke-width="2.800" />,
  check: () => <path d="M4.500 12.500 10 18 19.500 6.500" stroke-width="3" />,
  trophy: () => (
    <>
      <path d="M7 4h10v5a5 5 0 0 1-10 0z" fill="#f2c14e" stroke={INK} />
      <path d="M7 6H4v1a3.500 3.500 0 0 0 3.800 3.500M17 6h3v1a3.500 3.500 0 0 1-3.800 3.500M12 14v5m-4 1.500h8" />
    </>
  ),
  box: () => <rect x="4.500" y="4.500" width="15" height="15" rx="3" />,
} satisfies Record<string, () => ComponentChildren>;

export type IconName = keyof typeof SHAPES;

export function Icon({ name, size = 18, class: cls = '' }: { name: IconName; size?: number; class?: string }) {
  return (
    <svg
      class={`icon icon-${name} ${cls}`}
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
