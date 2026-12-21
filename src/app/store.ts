/**
 * What the player is looking at and doing: tab, floor, selected room, build tool, dialogs and toasts.
 * Shared by the map and the panels. None of it is saved, and none of it is game state.
 */
export type Tab = 'build' | 'tenants' | 'shop' | 'upgrades' | 'guild' | 'ledger' | 'collections' | 'log';

export type Tool =
  | { kind: 'dig' }
  | { kind: 'build'; fix: string }
  | { kind: 'move'; from: number }
  | { kind: 'hire'; applicant: number }
  | null;

export type ModalId = 'settings' | 'help' | 'saves' | 'debug' | null;

export type ToastKind = 'unlock' | 'goal' | 'achievement' | 'curio' | 'tip' | 'error' | 'info' | 'legend' | 'floor';

export interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  text: string;
  until: number;
}

export interface Confirm {
  title: string;
  text: string;
  yes: string;
  danger?: boolean;
  run: () => void;
}

export const ui = {
  tab: 'build' as Tab,
  floor: 0,
  /** Selected room, or -1. */
  cell: -1,
  /** Room under the pointer, or -1. */
  hover: -1,
  tool: null as Tool,
  modal: null as ModalId,
  confirm: null as Confirm | null,
  toasts: [] as Toast[],
  /** Phone layout: the panel sheet is pulled up. */
  sheet: false,
  /** Set when the player has dismissed the current letter, so it waits in the corner. */
  letterLater: '',
  /** The "while you were away" letter has been read. */
  logFilter: 'all' as 'all' | 'raid' | 'death' | 'tenant' | 'shop' | 'event' | 'news' | 'legend',
};

const subs = new Set<() => void>();
let toastId = 1;

export function subscribeUi(fn: () => void): () => void {
  subs.add(fn);
  return () => subs.delete(fn);
}

export function setUi(patch: Partial<typeof ui>): void {
  Object.assign(ui, patch);
  for (const fn of subs) fn();
}

export function toast(kind: ToastKind, title: string, text = '', seconds = 5): void {
  const now = Date.now();
  // The same complaint twice in a row is noise.
  const last = ui.toasts.at(-1);
  if (last && last.title === title && last.text === text && last.until > now) {
    last.until = now + seconds * 1000;
    setUi({});
    return;
  }
  const toasts = [...ui.toasts.filter((t) => t.until > now), { id: toastId++, kind, title, text, until: now + seconds * 1000 }];
  setUi({ toasts: toasts.slice(-5) });
}

export function dropToast(id: number): void {
  setUi({ toasts: ui.toasts.filter((t) => t.id !== id) });
}
