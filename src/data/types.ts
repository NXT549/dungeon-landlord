/**
 * Shapes for everything in src/data. Content files hold plain values only, so adding a good, a building, a town or an
 * event is a data edit. The sim reads the numbers, the interface reads the words, and src/render has a drawing for
 * every id, which the type checker insists on.
 */

/** One value for each season: spring, summer, autumn, winter. */
export type BySeason = readonly [number, number, number, number];
export type Season = 0 | 1 | 2 | 3;

export type GoodId = 'timber' | 'firewood' | 'stone' | 'grain' | 'flour' | 'bread' | 'fish' | 'ale' | 'wool' | 'cloth' | 'ore' | 'tools';
/** So much of some goods. */
export type Bundle = Partial<Record<GoodId, number>>;

export type GuildId = 'victuallers' | 'builders' | 'drapers' | 'smiths';

export interface GuildDef {
  id: GuildId;
  name: string;
  /** What letting a stall to them is like. */
  text: string;
}

export interface GoodDef {
  id: GoodId;
  name: string;
  /** What it costs when nobody is short of it and nobody is swimming in it. */
  price: number;
  /** Units a market of size 1 gets through in a day. */
  flow: number;
  /** How hard its price answers to shortage and glut, from 0 (not at all) to just under 1. */
  elasticity: number;
  /** Room one unit takes on a cart. */
  loads: number;
  guild: GuildId;
  demand: BySeason;
  supply: BySeason;
  text: string;
}

export type TerrainId = 'meadow' | 'soil' | 'forest' | 'hills' | 'mountain' | 'water';

export interface TerrainDef {
  id: TerrainId;
  name: string;
  /** What a deed to it costs, against meadow. */
  deed: number;
  text: string;
}

export type BuildingId =
  | 'hall' | 'cottage' | 'townhouse' | 'storehouse' | 'woodcutter' | 'fishery' | 'farm' | 'sheepfold' | 'quarry' | 'mine' | 'mill' | 'bakery'
  | 'brewhouse' | 'weaver' | 'smithy' | 'well' | 'tavern' | 'chapel' | 'market' | 'yard' | 'counting';

export interface RecipeDef {
  name: string;
  /** Worker-hours for one batch. */
  hours: number;
  uses?: Bundle;
  makes: Bundle;
  /** How the season changes the pace. A recipe at 0 gives way to the next one that isn't. */
  season?: BySeason;
}

/** What a workplace gets from the hexes beside it. */
export interface NearDef {
  terrain?: TerrainId;
  building?: BuildingId;
  /** Any land with nothing built on it that a sheep could stand on. */
  open?: boolean;
  /** Extra output for each. */
  per: number;
  /** The most it can come to. */
  max: number;
  /** This many don't count, because it couldn't have been built without them. */
  free?: number;
  text: string;
}

export type BuildGroup = 'homes' | 'food' | 'materials' | 'crafts' | 'trade' | 'comfort';

export interface BuildingDef {
  id: BuildingId;
  name: string;
  group: BuildGroup;
  /** The charter it takes: see charters.ts. */
  rank: number;
  marks: number;
  goods: Bundle;
  /** Days one crew needs to put it up. */
  crew: number;
  /** Marks a day, whether or not anybody turns up. */
  upkeep: number;
  /** Jobs in it. */
  hands: number;
  beds?: number;
  /** How well its residents live, out of 100. */
  comfort?: number;
  /** How much of each good it holds. Anything that stores also takes deliveries. */
  store?: number;
  /** How far its good influence reaches, in hexes. */
  reach?: number;
  /** Comfort it takes off homes next door. */
  nuisance?: number;
  recipes?: RecipeDef[];
  /** Whether the player picks the recipe, or the calendar does. */
  pick?: boolean;
  terrain: TerrainId[];
  /** Has to have one of these beside it. */
  beside?: TerrainId;
  near?: NearDef[];
  /** Ground it will stand on but doesn't thrive on. */
  poor?: { on: TerrainId; mul: number; text: string };
  /** Whether it can be improved, twice. */
  improves?: boolean;
  /** One is all you'll ever need. */
  single?: boolean;
  /** What it's for in a few words, if none of its figures says so. */
  does?: string;
  text: string;
}

export type TownId = 'ashby' | 'cragfast' | 'wether' | 'merrowport';
export type MarketId = 'home' | TownId;

export interface TownDef {
  id: TownId;
  name: string;
  /** Days on the road, one way. */
  days: number;
  /** How much it trades, against a small colony's market. */
  size: number;
  /** Local prices against the usual ones. Anything not listed is 1. */
  bias: Bundle;
  text: string;
}

/** Something an event does for as long as it lasts. */
export interface Effect {
  stat:
    | 'work' | `work.${BuildingId}` // how fast people work, everywhere or in one trade
    | `demand.${GoodId}` | `supply.${GoodId}` // in every market
    | 'trade' // how much your own market gets through
    | 'fuel' // firewood everyone needs
    | 'road' // time on the road
    | 'robbery' // chance of a caravan being robbed
    | 'visits' // how often other people's caravans call
    | 'mood';
  mul?: number;
  add?: number;
}

export type EventId =
  | 'harvest' | 'frost' | 'drought' | 'tax' | 'plague' | 'quarantine' | 'embargo' | 'bandits' | 'murrain' | 'fire' | 'wedding' | 'fair' | 'refugees'
  | 'mourning';

/** What comes of an answer. Everything in it happens at once. */
export interface Outcome {
  /** This share of everything the colony is worth goes to the Crown. */
  levy?: number;
  standing?: number;
  /** Everybody's mood. */
  mood?: number;
  /** People who come to stay, beds or no beds. */
  settlers?: number;
  /** Something that begins. It's over when whatever was asking is, if that's still going on. */
  starts?: EventId;
}

export interface ChoiceDef {
  label: string;
  text: string;
  then?: Outcome;
}

export interface EventDef {
  id: EventId;
  name: string;
  /** Good news, bad news, or a matter of opinion. */
  tone: 'good' | 'bad' | 'mixed';
  /** How likely it is, against the others. 0 never comes up by itself. */
  weight: number;
  seasons: Season[];
  /** The first year it can happen. */
  year: number;
  /** Days it lasts. 0 is over at once. */
  days: number;
  effects?: Effect[];
  /** What's in the announcement. {town} and {building} are filled in. */
  text: string;
  /** What's said instead, if something you built stopped it. */
  saved?: string;
  choices?: [ChoiceDef, ChoiceDef];
}

export interface CharterDef {
  name: string;
  settlers: number;
  standing: number;
  fee: number;
  /** Stalls your market can let. */
  stalls: number;
  gives: string[];
  text: string;
}

export type LenderId = 'abbey' | 'bardolf' | 'goldsmiths';

export interface LenderDef {
  id: LenderId;
  name: string;
  upTo: number;
  /** Interest a season. It compounds daily. */
  rate: number;
  /** Seasons until all of it is due. */
  term: number;
  rank: number;
  /** A building they insist on. */
  needs?: BuildingId;
  text: string;
}

export type PatronId = 'exchequer' | 'castellan' | 'abbess' | 'baron' | 'harbour';

export interface PatronDef {
  id: PatronId;
  name: string;
  wants: GoodId[];
  /** One is picked for each offer. {goods} is what they want. */
  letters: string[];
}

export type LeaseId = 'peppercorn' | 'fair' | 'hard';

export interface LeaseDef {
  id: LeaseId;
  name: string;
  marks: number;
  /** Multiplies Crown dues. */
  dues: number;
  /** Multiplies what charters cost. */
  fees: number;
  /** Chance of something happening in a season. */
  trouble: number;
  text: string;
}

/** A test the sim can run against a game. */
export type Condition =
  | { settlers: number }
  | { built: BuildingId; n?: number }
  | { made: GoodId; n: number }
  | { stock: GoodId; n: number }
  | { count: string; n: number }
  | { rank: number }
  | { season: number };

export interface GoalDef {
  id: string;
  title: string;
  /** Your steward's advice. {fee} is what the charter costs on this lease. */
  hint: string;
  done: Condition;
  reward: number;
  /** The page that helps. */
  page: 'build' | 'people' | 'trade' | 'crown' | 'accounts';
}
