/**
 * Shapes for everything in src/data. Content files hold plain values only, so adding a tenant,
 * trap, item or upgrade is a data edit. The sim reads the numbers, the renderer reads `art`.
 */

// ---------------------------------------------------------------------------------------------
// Effects and conditions
// ---------------------------------------------------------------------------------------------

/** Every number that upgrades, perks, charters, events and collections can change. */
export type StatKey =
  // customers
  | 'fee'
  | 'demand'
  | 'queueCap'
  | 'patience'
  | 'partySize'
  | 'occupancy'
  | 'heroLevel'
  | 'heroWealth'
  | 'vip'
  // fame and buzz
  | 'fameGain'
  | 'stars'
  | 'spectacle'
  | 'buzzWidth'
  | 'buzzShift'
  // property
  | 'digCost'
  | 'buildCost'
  | 'roomLevel'
  | 'walk'
  | 'upkeep'
  // hazards
  | 'trapDamage'
  | 'trapCharges'
  | 'rearmCost'
  | 'stealth'
  // tenancy
  | 'tenantHp'
  | 'tenantAtk'
  | 'tenantXp'
  | 'lairLevel'
  | 'rent'
  | 'happiness'
  | 'hatred'
  | 'recovery'
  | 'watch'
  | 'listingSlots'
  | 'listingSpeed'
  | 'listingLevel'
  // retail
  | 'wholesale'
  | 'stockCap'
  | 'sales'
  | 'gearValue'
  | 'wear'
  | 'infamy'
  | 'souvenirs'
  | 'baitCost'
  | 'lure'
  // everything else
  | 'goldGain'
  | 'curio'
  | 'eventRate'
  | 'contractSlots'
  | 'contractReward'
  | 'legendGrowth'
  | 'appealCost'
  | 'deeds'
  | 'offlineCap'
  | 'offlineRate'
  | 'staffSpeed';

/**
 * One change to one stat. Values are per level of whatever grants them.
 * `pct` adds up within its source (+0.2 at level 3 is x1.6), `mul` compounds, `add` is flat.
 */
export interface Effect {
  stat: StatKey;
  pct?: number;
  mul?: number;
  add?: number;
}

/** A test the sim can run against a save. Used for unlocks, goals, achievements and tips. */
export type Condition =
  | { run: string; gte: number } // a counter for this run, e.g. 'kills.wizard'
  | { life: string; gte: number } // the same counter across every run
  | { fame: number }
  | { gold: number }
  | { floors: number }
  | { rooms: number }
  | { tenants: number }
  | { minutes: number }
  | { upgrade: string; lvl?: number }
  | { perk: string }
  | { goal: string }
  | { unlocked: string }
  | { all: Condition[] }
  | { any: Condition[] };

// ---------------------------------------------------------------------------------------------
// World
// ---------------------------------------------------------------------------------------------

/** What a room feels like. Tenants have opinions about these. */
export type RoomTag = 'damp' | 'dark' | 'warm' | 'posh' | 'loud';

export interface ZonePalette {
  wall: string;
  wallDark: string;
  wallLight: string;
  floor: string;
  rock: string;
  rockDark: string;
  accent: string;
  light: string;
}

export interface ZoneDef {
  id: string;
  code: string;
  name: string;
  tagline: string;
  /** Lowest hero level that will ride the lift here. */
  minLevel: number;
  /** Level at which tenants move in and traps are rated. */
  baseLevel: number;
  openCost: number;
  openFame: number;
  perk?: string;
  /** Ticket price before the player's fee setting. */
  ticket: number;
  /** Cost multiplier for anything built on this floor. */
  price: number;
  tags: RoomTag[];
  /** Entrance on the right instead of the left, so stacked floors join up. */
  mirror: boolean;
  /** Cells already dug when the floor opens. */
  dug: number[];
  palette: ZonePalette;
  pattern: 'brick' | 'fungus' | 'crypt' | 'pipes' | 'waves' | 'panel';
}

// ---------------------------------------------------------------------------------------------
// Fighting
// ---------------------------------------------------------------------------------------------

/** Combat quirks, shared by heroes and tenants. All shares and chances are 0-1. */
export interface Skills {
  /** Share of each hit that also lands on everyone else. */
  cleave?: number;
  crit?: number;
  dodge?: number;
  guard?: number;
  lifesteal?: number;
  /** Extra damage over the victim's next three actions, as a share of the hit. */
  poison?: number;
  /** Delays the victim's next action by this share. */
  slow?: number;
  /** Makes heroes lose their nerve sooner. */
  fear?: number;
  thorns?: number;
  /** Extra attack below half health. */
  rage?: number;
  /** Heals an ally for this multiple of attack instead of hitting. */
  heal?: number;
  /** Raises the whole party's attack. */
  aura?: number;
  firstStrike?: boolean;
}

// ---------------------------------------------------------------------------------------------
// Heroes
// ---------------------------------------------------------------------------------------------

export interface HeroDef {
  id: string;
  name: string;
  plural: string;
  blurb: string;
  /** Shown on the Guild Board so the player can plan around them. */
  habit: string;
  hp: number;
  atk: number;
  /** Seconds between actions. */
  interval: number;
  front: boolean;
  wealth: number;
  /** Party health share at which they want to leave. 0 never leaves. */
  nerve: number;
  weight: number;
  skills: Skills;
  disarm?: number;
  detect?: number;
  lootBonus?: number;
  fame: number;
  speed?: number;
  /** Rooms they like to see before heading out. */
  curiosity: number;
  /** Pull towards room types when choosing a route. */
  tastes: { bait: number; lair: number; trap: number };
  /** How keen they are to buy each kind of item. */
  buys: { weapon: number; armor: number; trinket: number; consumable: number };
  minLevel?: number;
  perk?: string;
  art: CreatureArt;
}

// ---------------------------------------------------------------------------------------------
// Tenants
// ---------------------------------------------------------------------------------------------

export type NeedId =
  | 'damp'
  | 'dark'
  | 'warm'
  | 'posh'
  | 'quiet'
  | 'company'
  | 'treasure'
  | 'traps'
  | 'space';

export interface TenantDef {
  id: string;
  name: string;
  plural: string;
  blurb: string;
  zone: number;
  hp: number;
  atk: number;
  interval: number;
  /** Range of rent offers, as a share of each purse. */
  rent: [number, number];
  tags: string[];
  needs: { id: NeedId; weight: number }[];
  /** Species ids or tags. */
  likes: string[];
  hates: string[];
  skills: Skills;
  /** Boosts armed traps in neighbouring rooms. */
  trapBuff?: number;
  /** Extra share of the purse found on the body. */
  pickpocket?: number;
  /** Pulls treasure-minded heroes like bait does. */
  lure?: number;
  recovery?: number;
  names: string[];
  previous: string[];
  reasons: string[];
  unlock?: Condition;
  perk?: string;
  art: CreatureArt;
}

export interface TraitDef {
  id: string;
  name: string;
  blurb: string;
  hp?: number;
  atk?: number;
  xp?: number;
  rent?: number;
  /** Own mood. */
  mood?: number;
  /** Mood of each neighbour. */
  neighbours?: number;
  /** Mood of every tenant on the floor. */
  floorMood?: number;
  recovery?: number;
  evict?: number;
  need?: { id: NeedId; weight: number };
  weight: number;
}

// ---------------------------------------------------------------------------------------------
// Rooms
// ---------------------------------------------------------------------------------------------

export type FixtureKind = 'trap' | 'bait' | 'lair' | 'shop' | 'amenity';

export interface TrapSpec {
  damage: number;
  target: 'front' | 'all' | 'random';
  hits?: number;
  charges: number;
  /** Re-arm cost as a share of the build cost. */
  rearm: number;
  poison?: number;
  /** Seconds the party is stuck. The next fight starts with them flat-footed. */
  hold?: number;
  fear?: number;
  /** Sends the party back to the entrance. */
  loop?: boolean;
}

export interface AmenitySpec {
  /** Heals the party by this share of health, for a price. */
  heal?: number;
  /** Price of using it, as a share of the floor's ticket. */
  price?: number;
  sellsPotions?: boolean;
  /** Extra fame share for survivors who passed through. */
  fame?: number;
  stars?: number;
  /** Mood for every tenant on the floor. */
  mood?: number;
  /** Gives neighbouring rooms this tag. */
  gives?: RoomTag;
  toll?: number;
}

export interface FixtureDef {
  id: string;
  name: string;
  kind: FixtureKind;
  blurb: string;
  desc: string;
  cost: number;
  /** First floor it can be built on. */
  zone: number;
  perFloor?: number;
  lure?: number;
  trap?: TrapSpec;
  /** Gold value of the contents, before the floor's multiplier. */
  bait?: number;
  amenity?: AmenitySpec;
  unlock?: Condition;
  perk?: string;
}

// ---------------------------------------------------------------------------------------------
// Shop
// ---------------------------------------------------------------------------------------------

export type ItemKind = 'weapon' | 'armor' | 'trinket' | 'consumable';

export interface ItemDef {
  id: string;
  name: string;
  kind: ItemKind;
  tier: number;
  price: number;
  blurb: string;
  atk?: number;
  hp?: number;
  skills?: Skills;
  nerve?: number;
  /** Health restored when drunk. */
  heal?: number;
  /** Halves the next trap. */
  pole?: boolean;
  /** Guarantees a clean getaway. */
  smoke?: boolean;
  /** Pays the landlord this multiple of the hero's typical purse on death. */
  insurance?: number;
  unlock?: Condition;
  art: { shape: string; main: string; alt: string };
}

// ---------------------------------------------------------------------------------------------
// Progress
// ---------------------------------------------------------------------------------------------

export type Branch = 'property' | 'hazards' | 'tenancy' | 'retail' | 'marketing' | 'staff';

export type AutoId =
  | 'gates'
  | 'collect'
  | 'rearm'
  | 'restock'
  | 'bait'
  | 'letting'
  | 'contracts'
  | 'foreman';

export interface UpgradeDef {
  id: string;
  branch: Branch;
  name: string;
  blurb: string;
  desc: string;
  cost: number;
  growth: number;
  max: number;
  effects?: Effect[];
  auto?: AutoId;
  needs?: Condition;
  /** Weekly wage, loosely. The Ledger multiplies it by your dearest ticket. */
  wage?: number;
}

export interface PerkDef {
  id: string;
  name: string;
  blurb: string;
  desc: string;
  cost: number;
  growth: number;
  max: number;
  effects?: Effect[];
  needs?: string[];
}

export interface CharterDef {
  id: string;
  name: string;
  blurb: string;
  pros: string[];
  cons: string[];
  effects: Effect[];
  perk?: string;
  bans?: { kinds?: FixtureKind[]; items?: string[] };
  /** Fame lost per dead hero, as a share of what they'd have given alive. */
  deathFame?: number;
  /** Neighbours help in fights whether or not they get on. */
  alwaysHelp?: boolean;
}

export type Outcome =
  | { do: 'gold'; minutes: number } // minutes of recent income, may be negative
  | { do: 'fame'; pct: number }
  | { do: 'favours'; n: number }
  | { do: 'boost'; label: string; seconds: number; effects: Effect[] }
  | { do: 'party'; kind: PartyKind; n?: number }
  | { do: 'flood'; rooms: number }
  | { do: 'dig' }
  | { do: 'mood'; n: number }
  | { do: 'sellRack'; mult: number }
  | { do: 'gift'; tier: number }
  | { do: 'applicant' }
  | { do: 'chance'; p: number; win: Outcome[]; lose: Outcome[]; winText: string; loseText: string };

export type PartyKind = 'normal' | 'legend' | 'inspector' | 'royal' | 'tour' | 'ghosts';

export interface EventChoice {
  label: string;
  hint: string;
  /** Cost in minutes of recent income. */
  costMinutes?: number;
  costFavours?: number;
  text: string;
  outcomes: Outcome[];
}

export interface EventDef {
  id: string;
  title: string;
  from: string;
  body: string;
  weight: number;
  needs?: Condition;
  /** Seconds to decide before the default is taken. */
  seconds: number;
  /** Index of the choice taken when ignored. */
  fallback: number;
  choices: EventChoice[];
}

export interface Reward {
  gold?: number;
  fame?: number;
  favours?: number;
}

export interface GoalDef {
  id: string;
  title: string;
  hint: string;
  needs?: Condition;
  done: Condition;
  reward: Reward;
}

export interface ContractDef {
  id: string;
  client: string;
  /** `{n}` is the target. */
  text: string;
  counter: string;
  n: [number, number];
  minutes: number;
  /** Reward in minutes of recent income. */
  pay: number;
  favours: number;
  fame?: number;
  needs?: Condition;
}

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  done: Condition;
  hidden?: boolean;
}

export interface CurioDef {
  id: string;
  name: string;
  blurb: string;
  set: string;
  rarity: 1 | 2 | 3;
}

export interface CurioSetDef {
  id: string;
  name: string;
  zone: number;
  bonus: Effect[];
  bonusText: string;
}

/** A panel or feature that appears during a run. */
export interface UnlockDef {
  key: string;
  name: string;
  what: string;
  when: Condition;
}

export interface TipDef {
  id: string;
  when: Condition;
  /** Once this holds the tip is old news (the player already did it), so it never shows. */
  until?: Condition;
  text: string;
  /** Panel tab or screen area the tip belongs to. */
  at: string;
}

// ---------------------------------------------------------------------------------------------
// Art descriptors: plain data the renderer turns into shapes
// ---------------------------------------------------------------------------------------------

export interface CreatureArt {
  body:
    | 'person'
    | 'stout'
    | 'small'
    | 'blob'
    | 'rat'
    | 'spider'
    | 'mushroom'
    | 'bones'
    | 'ghost'
    | 'golem'
    | 'bull'
    | 'tentacle'
    | 'dragon'
    | 'chest';
  main: string;
  alt: string;
  skin: string;
  hat?:
    | 'helm'
    | 'horns'
    | 'hood'
    | 'wizard'
    | 'mitre'
    | 'feather'
    | 'band'
    | 'crown'
    | 'tricorn'
    | 'explorer'
    | 'cap'
    | 'hardhat'
    | 'hair'
    | 'laurel';
  hatColor?: string;
  held?:
    | 'sword'
    | 'axe'
    | 'dagger'
    | 'staff'
    | 'mace'
    | 'bow'
    | 'lute'
    | 'shovel'
    | 'spoon'
    | 'wrench'
    | 'fork'
    | 'clipboard'
    | 'skull'
    | 'hook'
    | 'stopwatch';
  eyes?: 'dots' | 'angry' | 'sleepy' | 'glow' | 'many' | 'visor';
  /** Details on top of the body. `robe` replaces the legs, `runner` is headband tails and red shoes. */
  extras?: (
    | 'cape'
    | 'beard'
    | 'bowtie'
    | 'fangs'
    | 'shield'
    | 'backpack'
    | 'wings'
    | 'tie'
    | 'flames'
    | 'monocle'
    | 'plume'
    | 'mask'
    | 'quiver'
    | 'emblem'
    | 'stars'
    | 'sash'
    | 'ruff'
    | 'bonecollar'
    | 'highcollar'
    | 'warpaint'
    | 'bare'
    | 'robe'
    | 'runner'
    | 'tail'
    | 'eyepatch'
  )[];
  size?: number;
}
