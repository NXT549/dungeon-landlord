import { KEYS, read, write } from './storage';

export interface Settings {
  /** Not a sound, whatever the rest of it says. */
  mute: boolean;
  sound: boolean;
  volume: number;
  music: boolean;
  musicVolume: number;
  /** The sea, the weather, and whoever's about. */
  place: boolean;
  placeVolume: number;
  /** 'auto' follows the operating system's reduced-motion setting. */
  motion: (typeof MOTIONS)[number];
}

const MOTIONS = ['auto', 'reduced', 'full'] as const;
const DEFAULTS: Settings = { mute: false, sound: true, volume: 0.6, music: true, musicVolume: 0.5, place: true, placeVolume: 0.5, motion: 'auto' };

/** Whatever was saved, as long as it makes sense. The sound card won't take a volume of "loud". */
export function readSettings(text: string | null): Settings {
  let saved: Record<string, unknown> = {};
  try {
    const raw: unknown = JSON.parse(text ?? '{}');
    if (typeof raw === 'object' && raw !== null) saved = raw as Record<string, unknown>;
  } catch {
    // Then it's as if they'd never been changed.
  }
  const flag = (x: unknown, or: boolean): boolean => (typeof x === 'boolean' ? x : or);
  const level = (x: unknown, or: number): number => (typeof x === 'number' && x >= 0 && x <= 1 ? x : or);
  return {
    mute: flag(saved.mute, DEFAULTS.mute),
    sound: flag(saved.sound, DEFAULTS.sound),
    volume: level(saved.volume, DEFAULTS.volume),
    music: flag(saved.music, DEFAULTS.music),
    musicVolume: level(saved.musicVolume, DEFAULTS.musicVolume),
    place: flag(saved.place, DEFAULTS.place),
    placeVolume: level(saved.placeVolume, DEFAULTS.placeVolume),
    motion: MOTIONS.find((m) => m === saved.motion) ?? DEFAULTS.motion,
  };
}

export const loadSettings = (): Settings => readSettings(read(KEYS.settings));

export const saveSettings = (s: Settings): boolean => write(KEYS.settings, JSON.stringify(s));

export function reducedMotion(s: Settings): boolean {
  if (s.motion !== 'auto') return s.motion === 'reduced';
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}
