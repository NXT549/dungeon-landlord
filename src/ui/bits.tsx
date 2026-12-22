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

const O = '#1b2440';

/** What each business looks like, drawn on a 48 x 48 grid. */
export function BizIcon({ icon, size = 44 }: { icon: BusinessDef['icon']; size?: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" stroke={O} stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
      {icon === 'mug' && (
        <>
          <path d="M31 19h5a6 6 0 0 1 0 14h-5" fill="none" stroke-width="4" />
          <path d="M10 16h23v24a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3z" fill="#ffb52e" />
          <path d="M16 23v14M22 23v14M28 23v14" stroke="#ffdf8a" fill="none" />
          <path d="M9 18c-3-6 3-10 7-8 1-5 10-6 12-1 4-3 10 1 7 7-1 3-4 3-6 2-2 3-6 3-8 0-2 3-7 2-7-1-2 2-4 2-5 1z" fill="#fff" />
        </>
      )}
      {icon === 'pot' && (
        <>
          <path d="M16 11c-3-3 2-4 0-7M24 11c-3-3 2-4 0-7M32 11c-3-3 2-4 0-7" fill="none" stroke="#fff" />
          <path d="M8 21h32c0 14-6 21-16 21S8 35 8 21z" fill="#46506b" />
          <path d="M5 17h38v6H5z" fill="#636e8c" />
          <path d="M14 27c0 5 2 8 5 10" fill="none" stroke="#9aa4c0" />
          <path d="M12 42l-3 3M36 42l3 3" fill="none" stroke-width="3.5" />
        </>
      )}
      {icon === 'bed' && (
        <>
          <path d="M6 12v30M42 28v14" fill="none" stroke-width="4" />
          <path d="M6 28h36v9H6z" fill="#e5533d" />
          <path d="M9 22h11a3 3 0 0 1 3 3v3H9z" fill="#fff" />
          <path d="M22 22h14a6 6 0 0 1 6 6H22z" fill="#f2735c" />
          <path d="M30 5h9l-9 9h9" fill="none" stroke="#fff" />
        </>
      )}
      {icon === 'stall' && (
        <>
          <path d="M11 22v21M37 22v21" fill="none" stroke-width="3.5" />
          <path d="M8 31h32v9H8z" fill="#c98a45" />
          <circle cx="16" cy="29" r="4" fill="#e5533d" />
          <circle cx="24" cy="28" r="4" fill="#ffb52e" />
          <circle cx="32" cy="29" r="4" fill="#7fd35a" />
          <path d="M5 20 10 7h28l5 13z" fill="#fff" />
          <path d="M16 7l-2 13h8V7zM32 7l2 13h-8V7z" fill="#e5533d" />
          <path d="M5 20q4.750 6 9.500 0t9.500 0 9.500 0 9.500 0" fill="#fff" />
        </>
      )}
      {icon === 'anvil' && (
        <>
          <path d="M5 15h26v-3h12v8c-7 0-9 3-10 7H17c-1-5-5-7-12-8z" fill="#8a93ad" />
          <path d="M19 27h12l1 8H18z" fill="#636e8c" />
          <path d="M12 35h26l3 8H9z" fill="#46506b" />
          <path d="M10 4l8 6" fill="none" stroke="#fff" stroke-width="3" />
          <path d="M21 3v6M29 5l-4 6" fill="none" stroke="#ffdf8a" />
        </>
      )}
      {icon === 'flask' && (
        <>
          <path d="M19 6h10M21 7v12L10 37a4 4 0 0 0 3 6h22a4 4 0 0 0 3-6L27 19V7" fill="#dff2ff" />
          <path d="M15 30h18l5 8a3 3 0 0 1-3 4H13a3 3 0 0 1-3-4z" fill="#7fd35a" />
          <circle cx="21" cy="35" r="2.5" fill="#fff" />
          <circle cx="28" cy="38" r="1.5" fill="#fff" />
          <circle cx="26" cy="24" r="1.5" fill="#7fd35a" />
        </>
      )}
      {icon === 'vault' && (
        <>
          <path d="M5 17 24 5l19 12z" fill="#fff" />
          <path d="M9 20v17M19 20v17M29 20v17M39 20v17" fill="none" stroke-width="6.5" />
          <path d="M9 20v17M19 20v17M29 20v17M39 20v17" fill="none" stroke="#fff" stroke-width="2.5" />
          <path d="M5 37h38v6H5z" fill="#e8d9a8" />
          <circle cx="24" cy="13" r="3" fill="#ffd34d" />
        </>
      )}
      {icon === 'lute' && (
        <>
          <path d="M27 21 41 7" fill="none" stroke-width="6" />
          <path d="M27 21 41 7" fill="none" stroke="#c98a45" stroke-width="2.5" />
          <path d="M37 5l6 6" fill="none" stroke-width="3" />
          <path d="M8 27c3-6 10-4 13-7 4-3 11 3 8 8-3 3-1 10-7 13-9 5-19-5-14-14z" fill="#d99a4e" />
          <circle cx="19" cy="29" r="4" fill={O} />
          <path d="M11 35l20-19" fill="none" stroke="#fff4d6" stroke-width="1.2" />
        </>
      )}
    </svg>
  );
}
