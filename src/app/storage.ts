/**
 * localStorage, carefully. Storage can be full, disabled (private browsing) or shared with other games on the same
 * host (itch.io), so every key is prefixed and every call is wrapped.
 */
// Not the prefix of either older game, so their saves are left exactly where they were.
const PREFIX = 'freehold.';
export const KEYS = {
  save: `${PREFIX}save`,
  backup: `${PREFIX}save.backup`,
  /** A save that wouldn't open, kept in case somebody can mend it. */
  damaged: `${PREFIX}save.damaged`,
  settings: `${PREFIX}settings`,
  /** The islands somebody has finished with, and what they brought away. */
  records: `${PREFIX}records`,
  /** Which window has the game open. */
  open: `${PREFIX}open`,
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
