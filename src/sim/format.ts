export type NumberStyle = 'short' | 'scientific';

const UNITS = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];

/** 950 -> "950", 12345 -> "12.3K". Small numbers keep a decimal only when it matters. */
export function num(n: number, style: NumberStyle = 'short'): string {
  if (!Number.isFinite(n)) return '∞';
  const sign = n < 0 ? '−' : '';
  const a = Math.abs(n);
  if (a < 10 && Math.abs(a - Math.round(a)) > 0.049) return sign + a.toFixed(1);
  if (a < 1000) return sign + String(Math.round(a));
  if (style === 'scientific') return sign + a.toExponential(2).replace('e+', 'e');
  let tier = Math.min(UNITS.length - 1, Math.floor(Math.log10(a) / 3));
  let value = a / 1000 ** tier;
  if (value >= 999.5 && tier < UNITS.length - 1) {
    tier++;
    value /= 1000;
  }
  if (value >= 1000) return sign + a.toExponential(2).replace('e+', 'e');
  return sign + (value < 10 ? value.toFixed(2) : value < 100 ? value.toFixed(1) : value.toFixed(0)) + UNITS[tier];
}

export const pct = (share: number): string => `${Math.round(share * 100)}%`;

export function clock(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  if (m > 0) return `${m}m ${String(s % 60).padStart(2, '0')}s`;
  return `${s}s`;
}
