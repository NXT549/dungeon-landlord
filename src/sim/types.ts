/**
 * The state of a game: one plain JSON object. Everything else is worked out from it. Days and hours count from 0, the
 * hour the lease was signed.
 */
import type { BuildingId, Bundle, EventId, GoodId, GuildId, LeaseId, LenderId, MarketId, PatronId, TerrainId, TownId } from '../data/types';
import type { Streams } from './rng';

export interface Tile {
  t: TerrainId;
  /** Whether it's in your lease. */
  own: boolean;
}

export interface Building {
  id: number;
  what: BuildingId;
  /** Which hex. */
  at: number;
  /** 0 until it's finished, then 1 to 3. */
  level: number;
  /** Crew-days left on whatever is being done to it: putting it up, improving it, mending it. */
  todo: number;
  /** Shut by fire until it's mended. */
  hurt: boolean;
  /** Hands you want in it. */
  want: number;
  /** Fills its places before the others. */
  first: boolean;
  /** Which recipe, where you choose. */
  recipe: number;
  /** Worker-hours put into the batch on the bench, or null if there isn't one. */
  batch: number | null;
  /** The recipe that batch was started with. */
  using: number;
  /** Units made so far today, and all of yesterday. */
  today: number;
  yesterday: number;
  /** A yard's standing instructions, sent again whenever the carts are home. */
  plan?: TripPlan;
}

export interface Settler {
  id: number;
  name: string;
  /** Which face. */
  look: number;
  home: number | null;
  job: number | null;
  /** The building site they lent a hand at today, if they had nothing else on. */
  site: number | null;
  /** What they know, and how well, 0 to 1. */
  trade: BuildingId | null;
  skill: number;
  coin: number;
  /** Owed to the company store. */
  slate: number;
  /** 0 to 100. */
  food: number;
  warmth: number;
  mood: number;
  /** Days of wear left in their coat. */
  coat: number;
  /** Days of illness left. */
  sick: number;
  /** Days in a row with a mood to leave on, and with nothing in them, and frozen. */
  low: number;
  hungry: number;
  cold: number;
  /** Whether today's wages came, and what supper was. */
  paid: boolean;
  supper: GoodId | null;
  /** Whether they had a drink near home. */
  ale: boolean;
  /** The day they came. */
  since: number;
}

/** One good in one market. */
export interface Trade {
  /** What the merchants have in hand. */
  s: number;
  /** Units a day it turns over in ordinary times. */
  f: number;
  /** A slow random leaning towards buying (up) or selling (down). */
  d: number;
}

export interface Order {
  /** Keep this many. */
  keep: number;
  /** Sell anything over it. */
  sell: boolean;
  /** Buy up to it. */
  buy: boolean;
}

export type Provisions = 'full' | 'half' | 'free';

export interface Policy {
  wage: number;
  rent: number;
  toll: number;
  tariff: number;
  provisions: Provisions;
}

/** Another town's caravan, in your square. */
export interface Visit {
  town: TownId;
  /** The hour it leaves. */
  until: number;
  /** What it still has to sell, and how many more loads it can take home. */
  wares: Bundle;
  room: number;
}

export interface TripPlan {
  town: TownId;
  load: Bundle;
  buy: Bundle;
  /** Marks sent along for buying with, on top of what the load fetches. */
  purse: number;
  guards: boolean;
  repeat: boolean;
}

export interface Caravan {
  id: number;
  yard: number;
  town: TownId;
  /** What's on the carts now. */
  load: Bundle;
  /** What to bring back. */
  buy: Bundle;
  coin: number;
  guards: boolean;
  home: boolean;
  /** The hour it set out on this leg, and the hour it gets there. */
  from: number;
  until: number;
  /** For the account it gives when it's back. */
  took: number;
  spent: number;
  robbed: boolean;
}

export interface Contract {
  id: number;
  patron: PatronId;
  letter: number;
  good: GoodId;
  qty: number;
  done: number;
  reward: number;
  penalty: number;
  standing: number;
  /** Days allowed once it's signed. */
  days: number;
  /** The hour an offer lapses, or a signed one is due. */
  until: number;
  signed: boolean;
}

export interface Loan {
  id: number;
  lender: LenderId;
  borrowed: number;
  owed: number;
  /** A season. */
  rate: number;
  /** The hour it's all due. */
  due: number;
}

export interface Happening {
  id: EventId;
  /** The hour it's over. */
  until: number;
  town?: TownId;
}

/** Somebody at the gate who wants an answer. */
export interface Question {
  id: EventId;
  /** The hour they give up and take the first answer. */
  until: number;
}

/** Where money comes from and goes to. Everything that touches the treasury is filed under one of these. */
export type Heading =
  | 'shop' | 'market' | 'caravans' | 'contracts' | 'rent' | 'toll' | 'tariff' | 'stalls' | 'rewards'
  | 'wages' | 'upkeep' | 'goods' | 'haulage' | 'interest' | 'dues' | 'losses'
  | 'building' | 'land' | 'charters' | 'loans'
  /** Interest is added to a loan, not taken from the treasury. This puts it back, so the books balance. */
  | 'accrued';
/** Money in is positive, money out negative. */
export type Book = Partial<Record<Heading, number>>;

export interface SeasonBook {
  /** Seasons since the start. */
  n: number;
  book: Book;
  coin: number;
  worth: number;
  people: number;
}

export interface Ledger {
  today: Book;
  yesterday: Book;
  season: Book;
  /** Finished seasons, oldest first. */
  past: SeasonBook[];
  /** One entry a day, oldest first, for the charts. */
  coin: number[];
  worth: number[];
  people: number[];
  mood: number[];
}

/** What became of a good today. */
export interface Flow {
  made: number;
  used: number;
  bought: number;
  sold: number;
}

export interface GameState {
  v: number;
  seed: number;
  rng: Streams;
  /** Hours since the lease was signed. */
  tick: number;
  name: string;
  lease: LeaseId;
  land: Tile[];
  buildings: Building[];
  settlers: Settler[];
  /** The next id for anything that needs one. */
  next: number;
  /** How much of the next settler has made up its mind, 0 to 1. */
  gate: number;
  coin: number;
  stock: Record<GoodId, number>;
  /** Company tools wear out a little at a time. */
  wear: number;
  orders: Partial<Record<GoodId, Order>>;
  policy: Policy;
  stalls: (GuildId | null)[];
  markets: Record<MarketId, Record<GoodId, Trade>>;
  prices: Record<MarketId, Record<GoodId, number[]>>;
  goodwill: Record<TownId, number>;
  visit: Visit | null;
  /** The hour the next one is expected. */
  nextVisit: number;
  caravans: Caravan[];
  contracts: Contract[];
  nextOffer: number;
  loans: Loan[];
  /** Nobody lends before this hour. */
  blacklist: number;
  rank: number;
  standing: number;
  /** Gifts sent to court, which cost more each time. */
  gifts: number;
  events: Happening[];
  /** What's coming this season, and when. The player isn't told. */
  coming: { id: EventId; at: number } | null;
  question: Question | null;
  ledger: Ledger;
  flows: Record<GoodId, Flow>;
  /** The same, smoothed over the last few days. */
  pace: Record<GoodId, Flow>;
  /** Totals since the start: `made.bread`, `sold.timber`, `kept`, `caravans`... */
  count: Record<string, number>;
  /** How many goals are done. */
  goal: number;
  /** Midnights in a row with an empty treasury. */
  broke: number;
  over: 'broke' | 'empty' | null;
  /** The day it was won, and how. Play goes on. */
  won: { day: number; how: 'charter' | 'prince' } | null;
}

/** Something the interface might want to mention. The game never depends on it. */
export type SimEvent =
  | { t: 'placed'; what: BuildingId }
  | { t: 'built'; what: BuildingId; level: number }
  | { t: 'mended'; what: BuildingId }
  | { t: 'joined'; name: string; n: number }
  | { t: 'left'; name: string; why: string }
  | { t: 'died'; name: string; why: string }
  | { t: 'sold'; good: GoodId; qty: number; coin: number; auto: boolean }
  | { t: 'bought'; good: GoodId; qty: number; coin: number; auto: boolean }
  | { t: 'visitor'; town: TownId }
  | { t: 'visitorLeft'; town: TownId }
  | { t: 'sent'; town: TownId }
  | { t: 'back'; town: TownId; took: number; spent: number; robbed: boolean; load: Bundle }
  | { t: 'offer'; patron: PatronId }
  | { t: 'kept'; patron: PatronId; reward: number; standing: number }
  | { t: 'broken'; patron: PatronId; penalty: number }
  | { t: 'event'; id: EventId; town?: TownId; what?: BuildingId; saved?: boolean; lost?: Bundle }
  | { t: 'eventOver'; id: EventId; town?: TownId }
  | { t: 'borrowed'; lender: LenderId; amount: number }
  | { t: 'repaid'; lender: LenderId }
  | { t: 'defaulted'; lender: LenderId; short: number }
  | { t: 'overdrawn' }
  | { t: 'solvent' }
  | { t: 'charter'; rank: number }
  | { t: 'goal'; title: string; reward: number }
  | { t: 'season'; n: number }
  | { t: 'spent'; on: Heading }
  | { t: 'won'; how: 'charter' | 'prince' }
  | { t: 'over'; how: 'broke' | 'empty' };

/** Worked out from the state whenever a building or a border changes. Never saved. */
export interface Plan {
  /** What stands on each hex. */
  at: (Building | undefined)[];
  byId: Map<number, Building>;
  /** Hexes to the nearest finished store, over land. */
  walk: number[];
  /** How much of each good the stores hold. */
  room: number;
  parcels: number;
}

/** A running game. */
export interface Sim {
  s: GameState;
  out: SimEvent[];
  plan: Plan;
}

export type Result = { ok: true } | { ok: false; why: string };

/** One line of the sum behind a number. Tooltips show these, so they can't disagree with the game. */
export interface Line {
  text: string;
  /** Multiplies what came before, adds to it, or is where it starts. */
  mul?: number;
  add?: number;
  base?: number;
}
