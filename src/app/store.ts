/**
 * What the player is looking at and in the middle of: page, picked building, building in hand, dialogs and notices.
 * None of it is saved, and none of it is game state.
 */
import type { BuildGroup, BuildingId, GoodId, LenderId, TownId } from '../data';
import type { Page, TripPlan } from '../sim';

export type ModalId = 'settings' | 'help' | 'question' | 'charter' | 'won' | 'over' | null;

/** Something on the board, or somebody, with their file open. */
export type Picked = { k: 'hex'; at: number } | { k: 'building'; id: number } | { k: 'settler'; id: number };

export type NoticeKind = 'good' | 'bad' | 'news' | 'error';

export interface Notice {
  id: number;
  kind: NoticeKind;
  /** What's drawn beside it. */
  badge: string;
  title: string;
  text: string;
  /** The page it's about, which is where clicking it goes. */
  page?: Page;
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
  page: 'build' as Page,
  /** Phones only: whether the board is showing, or the page. */
  map: true,
  group: 'food' as BuildGroup,
  /** The building that's open on the Build page. Nothing yet, and it's whatever the steward has in mind. */
  deed: null as BuildingId | 'none' | null,
  people: 'work' as 'work' | 'settlers' | 'terms',
  trade: 'market' as 'market' | 'callers' | 'towns' | 'stalls',
  crown: 'contracts' as 'contracts' | 'charters',
  /** The contract that's open on the Crown page. Nothing yet, and it's the most pressing. */
  letter: null as number | 'none' | null,
  accounts: 'books' as 'books' | 'charts' | 'loans',
  /** The lender that's open under Loans. */
  lender: null as LenderId | null,
  /** How the profit and loss is cut up, how many days the charts go back, and whose prices are on them. */
  books: 'seasons' as 'days' | 'seasons',
  span: '48' as '24' | '48' | '96',
  quote: { good: 'bread', town: 'merrowport' } as { good: GoodId; town: TownId },
  /** The good whose papers are out on the Trade page. */
  good: null as GoodId | null,
  /** How many to buy or sell at a time. */
  lot: '10' as '1' | '10' | '50' | 'most',
  /** The caravan being planned, and the yard it would go from. */
  trip: null as { yard: number; plan: TripPlan } | null,
  /** The building being placed. */
  placing: null as BuildingId | null,
  picked: null as Picked | null,
  modal: null as ModalId,
  confirm: null as Confirm | null,
  notices: [] as Notice[],
};

export type Ui = typeof ui;

const subs = new Set<() => void>();
let nextId = 1;

export function subscribeUi(fn: () => void): () => void {
  subs.add(fn);
  return () => subs.delete(fn);
}

export function setUi(patch: Partial<Ui>): void {
  Object.assign(ui, patch);
  for (const fn of subs) fn();
}

/** Opens a page, with nothing in the way of it. */
export const goTo = (page: Page, also: Partial<Ui> = {}): void => setUi({ page, map: false, picked: null, placing: null, ...also });

export function notice(kind: NoticeKind, badge: string, title: string, text = '', seconds = 5, page?: Page): void {
  const now = Date.now();
  const until = now + seconds * 1000;
  // The same thing twice in a row is noise.
  const last = ui.notices.at(-1);
  if (last && last.title === title && last.text === text && last.until > now) {
    last.until = until;
    setUi({});
    return;
  }
  const notices = [...ui.notices.filter((n) => n.until > now), { id: nextId++, kind, badge, title, text, until, ...(page ? { page } : {}) }];
  setUi({ notices: notices.slice(-4) });
}

export const dropNotice = (id: number): void => setUi({ notices: ui.notices.filter((n) => n.id !== id) });

/** Everything as it was before anybody touched it, for a new game or a loaded one. */
export const tidyUi = (): void =>
  setUi({
    page: 'build', map: true, group: 'food', deed: null, people: 'work', trade: 'market', crown: 'contracts', letter: null, accounts: 'books', lender: null,
    good: null, trip: null, placing: null, picked: null, modal: null, confirm: null, notices: [],
  });
