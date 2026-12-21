import type { AutoId, FixtureKind, ItemKind, PartyKind, StatKey } from '../data/types';

/**
 * Everything in GameState is plain JSON: no classes, maps or functions. A save is this object,
 * and the same state plus the same actions always plays out the same way.
 */

export type Stream = 'spawn' | 'fight' | 'world' | 'text';

// ---------------------------------------------------------------------------------------------
// Gear and heroes
// ---------------------------------------------------------------------------------------------

/** One physical object. It keeps its identity however many times it is sold. */
export interface Gear {
  id: number;
  item: string;
  /** Condition from 0 to 1. */
  cond: number;
  /** Heroes who died with it. */
  owners: number;
  sales: number;
  earned: number;
  tales: string[];
  nick: string;
}

export interface Hero {
  id: number;
  name: string;
  cls: string;
  level: number;
  hp: number;
  maxHp: number;
  atk: number;
  purse: number;
  alive: boolean;
  /** Tick of the next action in a fight. */
  next: number;
  /** Lowest health share seen this raid. Near misses make good stories. */
  low: number;
  dot: number;
  dotN: number;
  weapon: Gear | null;
  armor: Gear | null;
  trinket: Gear | null;
  potions: string[];
  pole: boolean;
  smoke: boolean;
  insured: boolean;
  /** Id of the regular this hero is, or 0. */
  regular: number;
}

export interface Regular {
  id: number;
  name: string;
  cls: string;
  level: number;
  visits: number;
  survived: number;
  /** Friends lost here. */
  lost: number;
  fame: number;
  spent: number;
  /** Favourite room as [floor, cell], or null. */
  fav: [number, number] | null;
  favFix: string;
  /** Tenant they hold responsible, or 0. */
  grudge: number;
  grudgeName: string;
  weapon: Gear | null;
  armor: Gear | null;
  trinket: Gear | null;
  /** Tick they were last here. */
  last: number;
  /** In the dungeon or the queue right now. */
  here: boolean;
}

// ---------------------------------------------------------------------------------------------
// Parties
// ---------------------------------------------------------------------------------------------

export type Phase = 'queue' | 'walk' | 'busy' | 'fight' | 'gone';

/** What happened to a party, kept so the review can be honest. */
export interface Facts {
  /** Distinct fixtures and species met. */
  kinds: string[];
  traps: number;
  fights: number;
  empties: number;
  amenities: number;
  bought: number;
  dear: number;
  toll: boolean;
  /** Seconds spent queuing. */
  wait: number;
  /** Tickets bought, in gold. */
  paid: number;
  fameBonus: number;
  starBonus: number;
  /** Last thing that scared them: a tenant's name or a fixture id. */
  scare: string;
  scareCell: number;
  scareFloor: number;
  /** Who didn't make it, and what got them. */
  fallen: { name: string; by: string }[];
  /** Pieces of gear they left behind. */
  gear: number;
  /** Tenant who killed a friend, or 0. */
  killer: number;
}

export interface Party {
  id: number;
  kind: PartyKind;
  heroes: Hero[];
  phase: Phase;
  floor: number;
  startFloor: number;
  cell: number;
  /** Cell being walked to, or -1. */
  to: number;
  from: number;
  /** Window of the current phase, so the renderer can interpolate. */
  t0: number;
  t1: number;
  /** Nothing happens to this party before this tick. */
  wake: number;
  /** Bitmask of rooms seen on this floor. */
  seen: number;
  steps: number;
  /** 0 exploring, 1 heading out happy, 2 running for it. */
  leaving: 0 | 1 | 2;
  goal: number;
  lost: number;
  /** Gold they are carrying out. */
  loot: number;
  /** What this party has earned you. */
  earned: number;
  foes: number[];
  helpAt: number;
  stuck: boolean;
  /** Politely waiting for a lair that's busy. */
  waiting: boolean;
  nerve: number;
  queuedAt: number;
  shopped: boolean;
  facts: Facts;
}

// ---------------------------------------------------------------------------------------------
// Building and tenants
// ---------------------------------------------------------------------------------------------

export interface Room {
  dug: boolean;
  fix: string;
  lvl: number;
  on: boolean;
  charges: number;
  /** Treasure still in the bait: 0 or 1. */
  full: boolean;
  tenant: number;
  /** Takings on the floor, waiting to be collected. */
  pile: number;
  pileRent: number;
  drops: Gear[];
  /** Tick the flood drains, or 0. */
  flood: number;
  spent: number;
  kills: number;
  fired: number;
}

export interface Floor {
  zone: number;
  rooms: Room[];
  /** Goes up whenever rooms connect differently, so cached routes know to refresh. */
  rev: number;
}

export interface Tenant {
  id: number;
  name: string;
  species: string;
  level: number;
  xp: number;
  traits: string[];
  rent: number;
  /** Rent share they first offered. Going above it costs goodwill. */
  offered: number;
  floor: number;
  cell: number;
  hp: number;
  maxHp: number;
  atk: number;
  mood: number;
  target: number;
  /** Tick they are back on their feet, or 0. */
  ko: number;
  /** Party being fought, or 0. */
  fight: number;
  next: number;
  kills: number;
  paid: number;
  sore: number;
  glee: number;
  since: number;
  /** Tick they move out, or 0. */
  notice: number;
}

export interface Applicant {
  id: number;
  name: string;
  species: string;
  level: number;
  traits: string[];
  rent: number;
  previous: string;
  reason: string;
  /** Tick the application is withdrawn. */
  expires: number;
}

// ---------------------------------------------------------------------------------------------
// Records
// ---------------------------------------------------------------------------------------------

export type LogKind = 'raid' | 'death' | 'tenant' | 'shop' | 'event' | 'news' | 'legend';

export interface LogEntry {
  id: number;
  tick: number;
  kind: LogKind;
  text: string;
  gold?: number;
  fame?: number;
  /** Floor code, for example B2. */
  where?: string;
  /** Compact result such as "2 dead, 1 escaped". */
  result?: string;
}

export interface Review {
  id: number;
  tick: number;
  name: string;
  cls: string;
  stars: number;
  text: string;
  topic: string;
  hint: string;
  floor: number;
}

export interface Ledger {
  /** Totals by category for this run. */
  inn: Record<string, number>;
  out: Record<string, number>;
  /** Current minute. */
  minIn: Record<string, number>;
  minOut: Record<string, number>;
  /** Last finished minutes, newest last. */
  history: { inn: Record<string, number>; out: Record<string, number>; fame: number }[];
  /** Smoothed income per minute. */
  rate: number;
  fameRate: number;
  minFame: number;
}

export interface Contract {
  id: number;
  def: string;
  n: number;
  /** Counter value when it was signed. */
  from: number;
  pay: number;
  favours: number;
  fame: number;
  /** Tick it lapses: the offer itself, then the deadline once signed. */
  ends: number;
  seconds: number;
  state: 'offer' | 'active' | 'done';
}

export interface Boost {
  label: string;
  effects: { stat: StatKey; pct?: number; mul?: number; add?: number }[];
  ends: number;
}

export interface ActiveEvent {
  id: string;
  ends: number;
}

export interface Legend {
  name: string;
  level: number;
  visits: number;
  kos: number;
  next: number;
  /** Best depth so far, as floors cleared plus the share of the next one. */
  best: number;
  bestFloor: number;
  history: number[];
  appeals: number;
  /** He has reached the office. The run is over once the papers are signed. */
  atDoor: boolean;
  here: boolean;
}

export interface Shop {
  stock: Record<string, number>;
  /** Level the Shop Clerk keeps each item topped up to. */
  target: Record<string, number>;
  markup: Record<ItemKind | 'used', number>;
  rack: Gear[];
}

// ---------------------------------------------------------------------------------------------
// The whole thing
// ---------------------------------------------------------------------------------------------

export interface Run {
  n: number;
  name: string;
  charter: string;
  gold: number;
  fame: number;
  peakFame: number;
  favours: number;
  fee: number;
  floors: Floor[];
  queue: Party[];
  parties: Party[];
  tenants: Tenant[];
  applicants: Applicant[];
  listingAt: number;
  shop: Shop;
  upgrades: Record<string, number>;
  unlocked: Record<string, number>;
  goals: string[];
  contracts: Contract[];
  contractAt: number;
  event: ActiveEvent | null;
  eventAt: number;
  lastEvents: string[];
  boosts: Boost[];
  legend: Legend;
  regulars: Regular[];
  reviews: Review[];
  log: LogEntry[];
  stats: Record<string, number>;
  ledger: Ledger;
  /** 1 for each recent hero who died, 0 for each who didn't. */
  outcomes: number[];
  recentStars: number[];
  spawnAt: number;
  /** Doorman on or off. Only matters once there is one. */
  autoGates: boolean;
  staffOff: AutoId[];
  startedAt: number;
}

export interface Meta {
  deeds: number;
  deedsEarned: number;
  perks: Record<string, number>;
  runs: { n: number; name: string; charter: string; ticks: number; deeds: number; gold: number; fame: number; floors: number; how: string }[];
  stats: Record<string, number>;
  achievements: string[];
  curios: Record<string, number>;
  /** Fixtures met in any run. Later runs get them as soon as the floor is open. */
  known: string[];
  tips: string[];
  /** Set between runs, while the player is spending Deeds. */
  between: boolean;
  keepsake: { tenant: Tenant | null; gear: Gear[] };
}

export interface GameState {
  v: number;
  seed: number;
  rng: Record<Stream, number>;
  /** Ticks since the save began. Never resets, so every stored tick stays comparable. */
  tick: number;
  nextId: number;
  run: Run;
  meta: Meta;
}

// ---------------------------------------------------------------------------------------------
// Runtime wrapper: things that can be rebuilt from the state and are never saved
// ---------------------------------------------------------------------------------------------

export interface Line {
  label: string;
  op: '=' | '+' | 'x';
  value: number;
  /** How the value reads: plain number, gold, or a share shown as a percentage. */
  as?: 'n' | 'g' | '%';
}

export interface Mods {
  /** Missing means 1. */
  mul: Partial<Record<StatKey, number>>;
  /** Missing means 0. */
  add: Partial<Record<StatKey, number>>;
  src: Partial<Record<StatKey, Line[]>>;
  auto: Partial<Record<AutoId, number>>;
  banKinds: FixtureKind[];
  banItems: string[];
  deathFame: number;
  alwaysHelp: boolean;
}

/** Things that happened, for the renderer, the sound and the toasts. The sim never reads them. */
export type SimEvent =
  | { t: 'act'; side: 'hero' | 'tenant'; party: number; id: number; at: number; skill?: 'heal' | 'cleave' | 'drink' }
  | { t: 'hit'; side: 'hero' | 'tenant'; party: number; id: number; n: number; how: 'hit' | 'crit' | 'miss' | 'heal' | 'poison' }
  | { t: 'die'; party: number; id: number; floor: number; cell: number; cls: string; big: boolean }
  | { t: 'ko'; tenant: number; floor: number; cell: number }
  | { t: 'trap'; floor: number; cell: number; fix: string; how: 'fire' | 'disarm' | 'spot' }
  | { t: 'gold'; n: number; floor: number; cell: number; why: string }
  | { t: 'pile'; floor: number; cell: number }
  | { t: 'steal'; floor: number; cell: number; n: number }
  | { t: 'bait'; floor: number; cell: number; party: number }
  | { t: 'buy'; party: number; hero: number; item: string; price: number }
  | { t: 'use'; party: number; floor: number; cell: number; fix: string }
  | { t: 'say'; party: number; hero: number; text: string }
  | { t: 'fame'; n: number; floor: number; cell: number }
  | { t: 'enter'; party: number }
  | { t: 'leave'; party: number; how: 'dead' | 'fled' | 'out' }
  | { t: 'help'; tenant: number; party: number }
  | { t: 'level'; tenant: number }
  | { t: 'movein'; tenant: number }
  | { t: 'moveout'; floor: number; cell: number }
  | { t: 'unlock'; key: string; name: string; what: string }
  | { t: 'goal'; id: string; title: string }
  | { t: 'achievement'; id: string; name: string }
  | { t: 'curio'; id: string; name: string; fresh: boolean }
  | { t: 'letter'; id: string }
  | { t: 'contract'; id: number }
  | { t: 'review'; stars: number; text: string; name: string }
  | { t: 'legend'; what: 'arrive' | 'ko' | 'fled' | 'clear' | 'door' }
  | { t: 'log'; entry: LogEntry }
  | { t: 'build'; floor: number; cell: number; what: 'dig' | 'build' | 'upgrade' | 'sell' | 'rearm' | 'stock' }
  | { t: 'floor'; floor: number }
  | { t: 'prestige' };

export interface Sim {
  s: GameState;
  mods: Mods;
  out: SimEvent[];
  /** False while catching up, so nobody builds events that will never be drawn. */
  live: boolean;
  offline: boolean;
  tenants: Map<number, Tenant>;
}

export type Result = { ok: true; note?: string } | { ok: false; why: string };
