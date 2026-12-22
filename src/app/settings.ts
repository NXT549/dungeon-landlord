import type { NumberStyle } from '../sim/format';
import { KEYS, read, write } from './storage';

export interface Settings {
  sound: boolean;
  volume: number;
  music: boolean;
  musicVolume: number;
  numbers: NumberStyle;
  /** 'auto' follows the operating system's reduced-motion setting. */
  motion: 'auto' | 'reduced' | 'full';
}

const DEFAULTS: Settings = { sound: true, volume: 0.6, music: true, musicVolume: 0.5, numbers: 'short', motion: 'auto' };

export function loadSettings(): Settings {
  try {
    const saved = JSON.parse(read(KEYS.settings) ?? '{}') as Partial<Settings>;
    return { ...DEFAULTS, ...saved };
  } catch {
    return { ...DEFAULTS };
  }
}

export const saveSettings = (s: Settings): boolean => write(KEYS.settings, JSON.stringify(s));

export function reducedMotion(s: Settings): boolean {
  if (s.motion !== 'auto') return s.motion === 'reduced';
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}
