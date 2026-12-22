/**
 * localStorage, carefully. Storage can be full, disabled (private browsing) or shared with other games
 * on the same host (itch.io), so every key is prefixed and every call is wrapped.
 */
// Not the first game's prefix, so its save is left exactly where it was.
const PREFIX = 'dungeon-landlord2.';
export const KEYS = {
  save: `${PREFIX}save`,
  backup: `${PREFIX}save.backup`,
  settings: `${PREFIX}settings`,
} as const;

export function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Returns false if the browser refused, usually because storage is full or turned off. */
export function write(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function remove(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Nothing to remove, or nothing we can do.
  }
}
