import type { BountyId, LayerId, QuestKind, RivalId, StatKey, Tactic } from '../data/types';

/**
 * Everything in GameState is plain JSON: no classes, maps or functions. A save is this object,
 * and the same state plus the same actions always plays out the same way.
 */

export type Stream = 'world' | 'war';

export interface Quest {
  kind: QuestKind;
  /** Only matters for public quests. */
  bounty: BountyId;
}

export interface Run {
  n: number;
  gold: number;
  /** All gold earned this run. */
  earned: number;
  /** Businesses owned, by id. Missing means none. */
  owned: Record<string, number>;
  /** Ticks into the current cycle. A key is present only while the bar is filling. */
  timers: Record<string, number>;
  /** Business ids whose manager has been hired. */
  managers: string[];
  upgrades: string[];
  /** Earned by public quests. Opens more quest slots. */
  renown: number;
  /** Pieces of gear salvaged from public quests. */
  gear: number;
  /** Posted quests, by floor. */
  quests: Record<string, Quest>;
  /** Trap level of each floor. */
  traps: Record<string, number>;
  /** Whether the quest clerk has been hired. */
  clerk: boolean;
  /** Regions bought from rivals. Home isn't listed. */
  regions: string[];
  /** Regions whose owner lost a price war and will now sell. */
  willing: string[];
  /** The price war being run, with the ticks it has left. */
  priceWar: { region: string; left: number } | null;
  /** The campaign under way, with the ticks it has left. */
  war: { region: string; might: number; tactic: Tactic; left: number } | null;
  /** A raid on its way to one of your regions. `stance` is your orders, if you've given any. */
  raid: { region: string; rival: RivalId; strength: number; left: number; stance: Tactic | null } | null;
  /** Ticks until the next raid sets off. */
  raidIn: number;
  /** Grows with every war, fades with time. The more of it, the more raids. */
  notoriety: number;
  /** Might that's hurt and still recovering. */
  wounded: number;
  /** Whether the marshal has been hired. */
  marshal: boolean;
  /** Districts with a steward hired. False means the steward has been told to stop buying. */
  stewards: Partial<Record<LayerId, boolean>>;
  /** What thrifty stewards may still spend: their share of what's come in. It's part of `gold`, not extra. */
  purse: number;
  goals: string[];
  /** Tick something first appeared, by key. */
  unlocked: Record<string, number>;
  stats: Record<string, number>;
  startedAt: number;
}

export interface Reign {
  n: number;
  ticks: number;
  earned: number;
  regions: number;
  crowns: number;
}

/** What survives abdication. */
export interface Meta {
  stats: Record<string, number>;
  /** Every Crown ever earned, and how many have gone on perks. */
  crowns: number;
  spent: number;
  perks: string[];
  achievements: string[];
  reigns: Reign[];
  /** The tick the whole map was first held, if it has been. */
  crowned: number | null;
}

export interface GameState {
  v: number;
  seed: number;
  rng: Record<Stream, number>;
  /** Ticks since the save began. */
  tick: number;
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
}

export interface Mods {
  /** Missing means 1. */
  mul: Partial<Record<StatKey, number>>;
  /** Missing means 0. */
  add: Partial<Record<StatKey, number>>;
  src: Partial<Record<StatKey, Line[]>>;
}

/** Things that happened, for the map, the sound and the toasts. The sim never reads them. */
export type SimEvent =
  | { t: 'paid'; biz: string; n: number }
  | { t: 'bought'; biz: string; n: number; auto?: boolean }
  | { t: 'hired'; biz: string }
  | { t: 'upgrade'; id: string }
  | { t: 'milestone'; biz: string; at: number; what: string }
  | { t: 'layer'; layer: LayerId; at: number }
  | { t: 'steward'; layer: LayerId }
  /** A quest finished and nobody reposted it. */
  | { t: 'quest'; floor: string; kind: QuestKind }
  | { t: 'clerk' }
  | { t: 'trap'; floor: string }
  | { t: 'pricewar'; region: string }
  | { t: 'willing'; region: string }
  | { t: 'buyout'; region: string }
  | { t: 'province'; rival: RivalId }
  | { t: 'march'; region: string }
  | { t: 'battle'; region: string; won: boolean; theirs: Tactic }
  | { t: 'raid'; region: string; rival: RivalId }
  | { t: 'defence'; region: string; won: boolean; theirs: Tactic }
  | { t: 'marshal' }
  | { t: 'perk'; id: string }
  | { t: 'abdicate'; crowns: number }
  | { t: 'achievement'; id: string }
  | { t: 'crowned' }
  | { t: 'unlock'; key: string; name: string; what: string }
  | { t: 'goal'; id: string; title: string; reward: number };

export interface Sim {
  s: GameState;
  mods: Mods;
  out: SimEvent[];
  /** False while catching up, so nobody builds events that will never be drawn. */
  live: boolean;
  offline: boolean;
}

export type Result = { ok: true; note?: string } | { ok: false; why: string };
