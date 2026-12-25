/**
 * What the player is looking at and in the middle of: page, picked building, building in hand, dialogs and notices.
 * None of it is saved, and none of it is game state. Whatever's only there for a while goes by performance.now(): the clock on the wall
 * can be put back an hour.
 */
import type { BuildGroup, BuildingId, CallerId, ClauseId, GoodId, HeirloomId, LenderId, OfficerId, PatronId, TownId } from '../data';
import type { BadgeName } from '../render/art/Badge';
import type { Sitter } from '../render/art/people';
import type { Heading, Page, SimEvent, TripPlan } from '../sim';

export type ModalId = 'settings' | 'help' | 'caller' | 'charter' | 'liberty' | 'won' | 'over' | 'records' | 'keep' | 'bring' | 'print' | null;

/** Something on the board, or somebody, with their file open. */
export type Picked = { k: 'hex'; at: number } | { k: 'building'; id: number } | { k: 'settler'; id: number };

export type NoticeKind = 'good' | 'bad' | 'news' | 'error';

export interface Notice {
  id: number;
  kind: NoticeKind;
  /** What's drawn beside it: a badge, whoever it's from, or something they've made. */
  picture: BadgeName | Sitter | { piece: BuildingId };
  title: string;
  text: string;
  /** The page it's about, which is where pressing it goes. */
  page?: Page;
  /** Whatever else pressing it opens. */
  also?: Partial<Ui>;
  until: number;
}

/** Money that's just come or gone, beside the purse for a moment. */
export interface Rung {
  id: number;
  on: Heading;
  n: number;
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
  people: 'work' as 'work' | 'settlers' | 'terms' | 'hall',
  /** Whoever's open in the Hall. */
  officer: null as OfficerId | null,
  trade: 'market' as 'market' | 'visitors' | 'towns' | 'stalls',
  crown: 'contracts' as 'contracts' | 'charters',
  /** The contract that's open on the Crown page. Nothing yet, and it's the most pressing. */
  letter: null as number | 'none' | null,
  /** The trade that's open under Jobs. */
  works: null as BuildingId | null,
  /** The patron who's open under Standing. */
  patron: null as PatronId | null,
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
  /** The building being placed, and what a message sent you off to build, so that the pencil can be put down once there are enough of them. */
  placing: null as BuildingId | null,
  errand: null as BuildingId | null,
  picked: null as Picked | null,
  modal: null as ModalId,
  /** Whoever has been shown in, or nothing for whoever has waited longest, and what came of the last answer. */
  caller: null as CallerId | null,
  said: null as Answered | null,
  confirm: null as Confirm | null,
  notices: [] as Notice[],
  /** What the steward last said, once it's been read. */
  told: '',
  rung: [] as Rung[],
  /** When the paper stops falling, and the hour the party's over. */
  cheer: 0,
  party: 0,
  /** On the title: whether you're being asked which island, and what you've said so far about what goes in the lease and on the boat. */
  asking: false,
  clauses: [] as ClauseId[],
  heirloom: null as HeirloomId | null,
};

/** What somebody said when they'd been answered, and what it comes to. */
type Answered = Extract<SimEvent, { t: 'answered' }>;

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
export const goTo = (page: Page, also: Partial<Ui> = {}): void => setUi({ page, map: false, picked: null, placing: null, errand: null, ...also });

export function notice(kind: NoticeKind, picture: Notice['picture'], title: string, text = '', seconds = 5, page?: Page, also?: Partial<Ui>): void {
  const now = performance.now();
  const until = now + seconds * 1000;
  // The same thing twice in a row is noise.
  const last = ui.notices.at(-1);
  if (last && last.title === title && last.text === text && last.until > now) {
    last.until = until;
    setUi({});
    return;
  }
  const notices = [...ui.notices.filter((n) => n.until > now), { id: nextId++, kind, picture, title, text, until, ...(page ? { page } : {}), ...(also ? { also } : {}) }];
  setUi({ notices: notices.slice(-4) });
}

export const dropNotice = (id: number): void => setUi({ notices: ui.notices.filter((n) => n.id !== id) });

/** Everything as it was before anybody touched it, for a new game or a loaded one. */
export const tidyUi = (): void =>
  setUi({
    page: 'build', map: true, group: 'food', deed: null, people: 'work', works: null, officer: null, trade: 'market', crown: 'contracts', letter: null, patron: null, accounts: 'books', lender: null,
    good: null, trip: null, placing: null, errand: null, picked: null, modal: null, caller: null, said: null, confirm: null, notices: [], told: '',
    rung: [], cheer: 0, party: 0, asking: false, clauses: [], heirloom: null,
  });
