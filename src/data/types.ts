/**
 * Shapes for everything in src/data. Content files hold plain values only, so adding a business,
 * upgrade, goal or region is a data edit. The sim reads the numbers, the UI reads the rest.
 */

/** A number that upgrades (and later perks and regions) can change. */
export type StatKey =
  | 'profit'
  /** Extra quests that can be posted at once. */
  | 'slots'
  | 'cost'
  | 'tap'
  /** Multiplies the guild's Might. */
  | 'might'
  /** Share of all Might that recovers each second. */
  | 'healing'
  /** How often the scouts are right. */
  | 'scout'
  /** Multiplies what regions cost. */
  | 'deal'
  | 'offlineCap'
  | 'offlineRate'
  | `profit.${string}`
  | `layer.${string}`
  | `speed.${string}`;

/** One change to one stat. `mul` compounds, `add` is flat. */
export interface Effect {
  stat: StatKey;
  mul?: number;
  add?: number;
}

/** A test the sim can run against a save. Used for unlocks and goals. */
export type Condition =
  | { run: string; gte: number } // a counter for this run, e.g. 'taps'
  | { earned: number } // gold earned this run
  | { owned: string; gte: number }
  | { manager: string }
  | { steward: LayerId }
  | { might: number }
  | { renown: number }
  | { clerk: true }
  | { marshal: true }
  | { life: string; gte: number } // a counter across every reign
  | { reigns: number } // times abdicated
  | { crowns: number } // earned in all
  | { crowned: true }
  | { regions: number } // bought from rivals
  | { provinces: number } // rivals bought out entirely
  | { upgrade: string }
  | { all: Condition[] };

export type LayerId = 'inn' | 'town' | 'guild' | 'dungeon';

export type QuestKind = 'public' | 'contract';
export type Tactic = 'charge' | 'sneak' | 'siege';

export interface TacticDef {
  id: Tactic;
  name: string;
  desc: string;
  /** The tactic this one gets the better of. */
  beats: Tactic;
}
export type BountyId = 'stingy' | 'fair' | 'lavish';

export interface BountyDef {
  id: BountyId;
  name: string;
  desc: string;
  /** Share of the floor's takings you keep. */
  gold: number;
  /** Multiplies the renown earned. */
  renown: number;
  /** Multiplies how much the quest helps the inn. */
  draw: number;
}

export interface LayerDef {
  id: LayerId;
  name: string;
  /** The panel's heading. */
  title: string;
  /** Buys levels for you once every business in the district has a manager. Not every district has one. */
  steward?: ManagerDef;
}

export interface ManagerDef {
  name: string;
  title: string;
  blurb: string;
  cost: number;
  art: CreatureArt;
}

export interface BusinessDef {
  id: string;
  layer: LayerId;
  name: string;
  /** What a tap does, for the button's label. */
  verb: string;
  blurb: string;
  /** Price of the first one. Each one after costs `growth` times more. */
  cost: number;
  growth: number;
  /** Gold each one brings in per cycle. */
  revenue: number;
  /** Seconds per cycle. */
  seconds: number;
  color: string;
  /** The picture on its card: its wares, or else the creature in `art`, standing in a `scene`. */
  icon?: 'mug' | 'pot' | 'bed' | 'lute' | 'stall' | 'anvil' | 'flask' | 'vault';
  art?: CreatureArt;
  scene?: 'hall' | 'cellar' | 'cave' | 'tomb' | 'boiler' | 'dock' | 'suite';
  /** Pays more for every piece of gear salvaged from public quests. */
  salvage?: boolean;
  /** Only joins once this perk is owned. */
  perk?: string;
  /** Might each one adds. */
  might?: number;
  /** Set for dungeon floors, which only pay while a quest is posted. */
  floor?: { tier: number; might: number; trapCost: number; trapGrowth: number };
  /** Every one you own also raises what another business, or a whole district, pays. */
  boost?: { target: string; per: number };
  /** Shows up once this holds. Missing means from the start. */
  opens?: Condition;
  /** Floors have none: the quest clerk does their reposting. */
  manager?: ManagerDef;
}

export interface UpgradeDef {
  id: string;
  /** Whose list it shows up in. War ones sit with the rivals. */
  layer: LayerId | 'war';
  name: string;
  blurb: string;
  desc: string;
  cost: number;
  effects: Effect[];
  /** Appears once this holds. */
  needs?: Condition;
}

export interface PerkDef {
  id: string;
  name: string;
  desc: string;
  /** In Crowns. */
  cost: number;
  /** Another perk that has to come first. */
  needs?: string;
  effects?: Effect[];
  managers?: string[];
  regions?: string[];
  clerk?: boolean;
  /** Gold at the start of each reign. */
  gold?: number;
}

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
  done: Condition;
}

export interface GoalDef {
  id: string;
  title: string;
  /** Mort's advice. */
  hint: string;
  done: Condition;
  reward: number;
}

// ---------------------------------------------------------------------------------------------
// The kingdom
// ---------------------------------------------------------------------------------------------

export type RivalId = 'you' | 'goose' | 'oddwick' | 'ladle' | 'night' | 'union';

export interface RivalDef {
  id: RivalId;
  name: string;
  leader: string;
  /** What the leader looks like. */
  art?: CreatureArt;
  color: string;
  /** How they do business, in a line. */
  habit?: string;
  /** Their asking price, against the going rate. */
  markup?: number;
  /** How hard they fight, against the going rate. */
  strength?: number;
  /** A price war they have to lose before they'll sell: its fee as a share of the price, and how long it runs. */
  war?: { fee: number; seconds: number };
  /** What it takes before they'll talk at all. */
  needs?: { renown: number } | { might: number };
}

export interface BonusDef {
  desc: string;
  effects: Effect[];
}

export type Terrain = 'meadow' | 'farm' | 'forest' | 'mountain' | 'hills' | 'marsh' | 'coast' | 'snow';

export interface RegionDef {
  id: string;
  name: string;
  /** Centre of the region on the 1000 x 720 map. Borders are worked out from all the centres. */
  x: number;
  y: number;
  terrain: Terrain;
  owner: RivalId;
  /** Regions across a border from this one. */
  next: string[];
  /** Pushes its borders out by about this much, so there's more of it than its neighbours. */
  room?: number;
  /** Something to see: where it stands, from the region's centre, and what the guidebook says. */
  sight?: { x: number; y: number; name: string; text: string };
}

// ---------------------------------------------------------------------------------------------
// Art descriptors: plain data the renderer turns into shapes
// ---------------------------------------------------------------------------------------------

export interface CreatureArt {
  body: 'person' | 'stout' | 'small' | 'bones' | 'rat' | 'mushroom' | 'golem' | 'tentacle' | 'dragon' | 'goose';
  main: string;
  alt: string;
  skin: string;
  hat?:
    | 'band'
    | 'bonnet'
    | 'cap'
    | 'eyeshade'
    | 'feather'
    | 'hair'
    | 'helm'
    | 'hood'
    | 'horns'
    | 'laurel'
    | 'mitre'
    | 'pot'
    | 'scarf'
    | 'tonsure'
    | 'topper'
    | 'toque'
    | 'tricorn'
    | 'wizard';
  hatColor?: string;
  held?:
    | 'axe'
    | 'basket'
    | 'book'
    | 'cane'
    | 'clipboard'
    | 'dagger'
    | 'hammer'
    | 'lantern'
    | 'lute'
    | 'mace'
    | 'mug'
    | 'potion'
    | 'spoon'
    | 'staff'
    | 'sword';
  eyes?: 'dots' | 'angry' | 'sleepy' | 'glow' | 'visor';
  /** What else they wear, carry or have grown. `robe` replaces the legs, and `bare` the shirt. */
  extras?: (
    | 'apron'
    | 'backpack'
    | 'bare'
    | 'beard'
    | 'bowtie'
    | 'braids'
    | 'bun'
    | 'cape'
    | 'chain'
    | 'cravat'
    | 'earring'
    | 'emblem'
    | 'eyepatch'
    | 'flames'
    | 'freckles'
    | 'glasses'
    | 'highcollar'
    | 'hoard'
    | 'keys'
    | 'knives'
    | 'mail'
    | 'mask'
    | 'medals'
    | 'monocle'
    | 'motley'
    | 'moustache'
    | 'plume'
    | 'ponytail'
    | 'pouch'
    | 'robe'
    | 'rosary'
    | 'ruff'
    | 'sash'
    | 'scar'
    | 'shield'
    | 'soot'
    | 'stars'
    | 'tabard'
    | 'tail'
    | 'tie'
    | 'towel'
    | 'vest'
    | 'warpaint'
    | 'wings'
  )[];
  size?: number;
}
