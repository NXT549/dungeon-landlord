/**
 * What the player is looking at and doing: tab, buy amount, map view, dialogs and toasts.
 * None of it is saved, and none of it is game state.
 */
import type { BountyId, LayerId, Tactic } from '../data/types';
import type { BuyMode } from '../sim/business';

export type Tab = 'panel' | 'map';
/** A district, or the rivals. */
export type Screen = LayerId | 'rivals';
export type MapView = 'home' | 'kingdom';
export type ModalId = 'settings' | 'help' | 'throne' | 'crowned' | null;
export type ThroneTab = 'reign' | 'perks' | 'records';
export type ToastKind = 'unlock' | 'goal' | 'milestone' | 'error' | 'info';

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
  /** Phone layout only: which half of the screen is showing. */
  tab: 'panel' as Tab,
  /** Which district the business panel shows. */
  layer: 'inn' as Screen,
  /** The region last tapped on the map. */
  region: null as string | null,
  /** The region whose attack planner is open, the tactic picked and the share of free Might to send. */
  attack: null as string | null,
  tactic: 'charge' as Tactic,
  muster: 1,
  buy: 1 as BuyMode,
  /** Bounty the next public quest is posted with. */
  bounty: 'fair' as BountyId,
  view: 'home' as MapView,
  modal: null as ModalId,
  throne: 'reign' as ThroneTab,
  confirm: null as Confirm | null,
  toasts: [] as Toast[],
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

export function toast(kind: ToastKind, title: string, text = '', seconds = 4): void {
  const now = Date.now();
  // The same complaint twice in a row is noise.
  const last = ui.toasts.at(-1);
  if (last && last.title === title && last.text === text && last.until > now) {
    last.until = now + seconds * 1000;
    setUi({});
    return;
  }
  const toasts = [...ui.toasts.filter((t) => t.until > now), { id: toastId++, kind, title, text, until: now + seconds * 1000 }];
  setUi({ toasts: toasts.slice(-3) });
}

export function dropToast(id: number): void {
  setUi({ toasts: ui.toasts.filter((t) => t.id !== id) });
}
