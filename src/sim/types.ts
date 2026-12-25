/**
 * The state of a game: one plain JSON object. Everything else is worked out from it. Days and hours count from 0, the
 * hour the lease was signed.
 */
import type {
  BuildingId, Bundle, CallerId, ClauseId, EventId, GoodId, GuildId, HeirloomId, LeaseId, LenderId, LibertyId, MarketId, OfficerId, PatronId, ResolveId, TerrainId, TownId, TraitId,
} from '../data/types';
import type { Streams } from './rng';

export interface Tile {
  t: TerrainId;
  /** Whether it's in your lease. */
  own: boolean;
}

/** What a workplace is waiting for: something to work on, or somewhere to put what it's made. */
export interface Wait {
  k: 'without' | 'full';
  good: GoodId;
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
  /** What a site cost, if it wasn't the usual price. Pulling it down gives that back, and not a mark more. */
  paid?: number;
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
  /** How much of its time it's had something to do, lately, from 0 to 1, and what it was waiting for the last time it hadn't. */
  use: number;
  waits: Wait | null;
  /** Whether it's been waiting more than it's been working. */
  idle: boolean;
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
  /** You put them where they are yourself, so they'll stay there. */
  told: boolean;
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

/** How a game stops: the money ran out, the people did, or you'd won and handed it over. */
export type Ending = 'broke' | 'empty' | 'given';

/** Something on show in the Hall. */
export interface Masterpiece {
  /** The trade. */
  of: BuildingId;
  /** Who made it, who may have left since. */
  by: string;
  day: number;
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
  /** How many times over its effects count, if it isn't once. */
  by?: number;
}

/** Something you've said you'll have done by next New Year. */
export interface Resolve {
  id: ResolveId;
  /** How many, and what the tally stood at when you said so. */
  n: number;
  from: number;
  /** What it pays, and the hour it's too late. */
  marks: number;
  standing: number;
  until: number;
}

/** Somebody at the door of the Hall who wants an answer. */
export interface Caller {
  id: CallerId;
  /** The hour they give up, and take the answer that costs least. */
  until: number;
  /** Which of your own people it is, if it's one of them. */
  who?: string;
  /** What there is to choose from, if that was only drawn up on the night. */
  drafts?: Resolve[];
}

/** Somebody with a seat at the Hall. */
export interface Seat {
  id: OfficerId;
  /** The day they took it, and nights in a row since then that they weren't paid. */
  since: number;
  unpaid: number;
}

/** Where money comes from and goes to. Everything that touches the treasury is filed under one of these. */
export type Heading =
  | 'shop' | 'market' | 'caravans' | 'contracts' | 'rent' | 'toll' | 'stalls' | 'rewards'
  | 'wages' | 'hall' | 'upkeep' | 'goods' | 'haulage' | 'interest' | 'dues' | 'losses'
  | 'building' | 'land' | 'charters' | 'callers' | 'loans'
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
  /** What the valuer would have given for it. Nobody kept a note of that before version 2. */
  value?: number;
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
  /** What each patron thinks of you, 0 to 10. */
  favour: Record<PatronId, number>;
  /** Rights you've claimed, one with each charter up to borough. */
  liberties: LibertyId[];
  /** Who has a seat at the Hall, and who'd take one this season. */
  household: Seat[];
  candidates: OfficerId[];
  /** What came with the lease: small print, and something from the last island. */
  clauses: ClauseId[];
  heirloom: HeirloomId | null;
  /** What the island's known for. */
  trait: TraitId | null;
  /** What people have made to prove they've mastered a trade, one for each, in the order they came. */
  shown: Masterpiece[];
  events: Happening[];
  /** What's coming this season, when, and whether anybody has mentioned it. */
  coming: { id: EventId; at: number; told: boolean } | null;
  /** Who's at the door, the hour somebody else may come, and anybody who said they'd be back. */
  callers: Caller[];
  nextCaller: number;
  later: { who: CallerId; at: number }[];
  resolve: Resolve | null;
  ledger: Ledger;
  flows: Record<GoodId, Flow>;
  /** The same, smoothed over the last few days. */
  pace: Record<GoodId, Flow>;
  /** Totals since the start: `made.bread`, `sold.timber`, `kept`, `caravans`... */
  count: Record<string, number>;
  /** How far down the steward's list you are, and the day that one came up. */
  goal: number;
  goalSince: number;
  /** Midnights in a row with an empty treasury. */
  broke: number;
  over: Ending | null;
  /** The day it was won, and how. Play goes on. */
  won: { day: number; how: 'charter' | 'prince' } | null;
}

/** One thing that comes of an answer, in words. */
export interface Upshot {
  text: string;
  /** Good for you, bad for you, or a matter of opinion. */
  tone: 'good' | 'bad' | 'mixed';
}

/** Something the interface might want to mention. The game never depends on it. */
export type SimEvent =
  | { t: 'placed'; what: BuildingId }
  | { t: 'built'; what: BuildingId; level: number }
  | { t: 'mended'; what: BuildingId }
  /** `bent` is the trade they were born to. */
  | { t: 'joined'; name: string; n: number; bent: BuildingId }
  /** The first of them to master a trade, with something to show for it. */
  | { t: 'master'; name: string; what: BuildingId }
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
  /** What people say is coming, a few days before it does. */
  | { t: 'omen'; id: EventId }
  | { t: 'caller'; id: CallerId; who?: string }
  /** What was said, and what came of it. `late` if nobody got round to saying it. */
  | { t: 'answered'; id: CallerId; who?: string; says: string; upshots: Upshot[]; late: boolean }
  | { t: 'liberty'; id: LibertyId }
  | { t: 'seated'; id: OfficerId }
  | { t: 'unseated'; id: OfficerId; unpaid: boolean }
  /** A patron who has begun, or stopped, doing you favours. */
  | { t: 'friend'; patron: PatronId; on: boolean }
  | { t: 'resolved'; id: ResolveId; n: number; kept: boolean; marks: number; standing: number }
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
  | { t: 'over'; how: Ending };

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
  /** Open buildings that do something for the whole colony, the same sort together. */
  grants: Building[];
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
