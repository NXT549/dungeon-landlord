/** Small shared pieces: portraits, progress bars and business icons. */
import type { CreatureArt, BusinessDef } from '../data/types';
import { portraitUrl } from '../render/art';
import { num } from './hooks';

/** An amount of money, with its coin. */
export function Gold({ n, sign = '' }: { n: number; sign?: string }) {
  return (
    <span class="gold">
      {sign}
      <i class="coin" aria-hidden="true" />
      {num(n)}
      <span class="sr"> gold</span>
    </span>
  );
}

export function Portrait({ art, size = 40, class: cls = '' }: { art: CreatureArt; size?: number; class?: string }) {
  return <img class={`portrait ${cls}`} src={portraitUrl(art)} width={size} height={size} alt="" draggable={false} />;
}

export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  const share = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  return (
    <div class="meter" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(share * 100)} aria-label={label}>
      <div class="meter-fill" style={{ width: `${share * 100}%` }} />
    </div>
  );
}

const INK = '#22202b';
const PAPER = '#fffaf0';

/** What each business looks like: flat pieces on a 48 x 48 grid, in the colour of its deed. */
export function BizIcon({ icon, size = 44 }: { icon: BusinessDef['icon']; size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true">
      {icon === 'mug' && (
        <>
          <path d="M30 20h5a7 7 0 0 1 0 14h-5" fill="none" stroke={INK} stroke-width="4" />
          <path d="M9 14h22v29H9z" fill="var(--c)" />
          <path d="M24 14h7v29h-7z" fill={INK} opacity="0.25" />
          <path d="M14 23h2.5v14H14zM20 23h2.5v14H20z" fill={INK} />
          <path d="M7 16a5 5 0 0 1 4-8 7 7 0 0 1 12-2 6 6 0 0 1 10 5 4 4 0 0 1-3 6H9z" fill={PAPER} />
        </>
      )}
      {icon === 'pot' && (
        <>
          <path d="M15 14q-4-4 0-10M24 14q-4-4 0-10M33 14q-4-4 0-10" fill="none" stroke="var(--c)" stroke-width="3" />
          <path d="M8 22h32v6a16 15 0 0 1-32 0z" fill={INK} />
          <path d="M4 18h40v5H4z" fill={INK} />
          <path d="M8 26h32v4H8z" fill="var(--c)" />
          <path d="M12 38l-4 7h4l5-5zM36 38l4 7h-4l-5-5z" fill={INK} />
        </>
      )}
      {icon === 'bed' && (
        <>
          <path d="M4 10h4v34H4zM40 24h4v20h-4z" fill={INK} />
          <path d="M8 28h32v10H8z" fill="var(--c)" />
          <path d="M8 34h32v4H8z" fill={INK} opacity="0.25" />
          <path d="M10 20h11v8H10z" fill={PAPER} />
          <path d="M23 28a8 6 0 0 1 8-6h9v6z" fill="var(--c)" />
          <path d="M28 5h10v2.5l-6 6.5h6v3H28v-2.5l6-6.5h-6z" fill={INK} />
        </>
      )}
      {icon === 'stall' && (
        <>
          <path d="M8 20h3v24H8zM37 20h3v24h-3z" fill={INK} />
          <path d="M5 32h38v10H5z" fill="var(--c)" />
          <circle cx="15" cy="29" r="4" fill="#d8432b" />
          <circle cx="24" cy="29" r="4" fill="#f2b632" />
          <circle cx="33" cy="29" r="4" fill="#1f7179" />
          <path d="M4 20 9 6h30l5 14z" fill={PAPER} />
          <path d="M12 20 14.5 6h6L20 20zM28 20l-.5-14h6L36 20z" fill={INK} />
        </>
      )}
      {icon === 'anvil' && (
        <>
          <path d="M3 16h26v-3h15v7q-10 1-12 9H18Q15 19 3 16z" fill={INK} />
          <path d="M19 29h12l2 7H17z" fill={INK} />
          <path d="M11 36h28v7H11z" fill="var(--c)" />
          <path d="M12 3h12v6H12zM16.5 9h3v5h-3z" fill="var(--c)" />
        </>
      )}
      {icon === 'flask' && (
        <>
          <path d="M17 4h14v4H17z" fill={INK} />
          <path d="M20 8h8v11l12 21a3 3 0 0 1-3 4H11a3 3 0 0 1-3-4l12-21z" fill={PAPER} />
          <path d="M14.5 29h19L40 40a3 3 0 0 1-3 4H11a3 3 0 0 1-3-4z" fill="var(--c)" />
          <path d="M28 29h5.5L40 40a3 3 0 0 1-3 4h-6z" fill={INK} opacity="0.25" />
          <circle cx="19" cy="37" r="2.8" fill={PAPER} />
          <circle cx="25" cy="33" r="1.8" fill={PAPER} />
        </>
      )}
      {icon === 'vault' && (
        <>
          <path d="M4 18 24 4l20 14z" fill="var(--c)" />
          <path d="M24 4l20 14H32z" fill={INK} opacity="0.25" />
          <circle cx="24" cy="13" r="2.8" fill={INK} />
          <path d="M8 21h5v15H8zM18 21h4v15h-4zM26 21h4v15h-4zM35 21h5v15h-5z" fill={INK} />
          <path d="M4 38h40v6H4z" fill={INK} />
        </>
      )}
      {icon === 'lute' && (
        <>
          <path d="M26 20 39 7l3 3-13 13z" fill={INK} />
          <path d="M36 5l3-3 7 7-3 3z" fill={INK} />
          <path d="M8 26c4-5 9-3 12-7 5-4 13 4 9 9-4 3-2 8-7 12-9 7-21-4-14-14z" fill="var(--c)" />
          <circle cx="19" cy="29" r="4.5" fill={INK} />
          <path d="M9 34l5 5" stroke={INK} stroke-width="3" />
        </>
      )}
    </svg>
  );
}
