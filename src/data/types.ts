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
  /** The charter you need before anybody writes to ask you for it. Nobody asks a village for anvils. */
  asked?: number;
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
  | 'brewhouse' | 'weaver' | 'smithy' | 'well' | 'tavern' | 'chapel' | 'market' | 'yard' | 'counting' | 'minster' | 'guildhall' | 'lighthouse';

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

export type BuildGroup = 'homes' | 'food' | 'materials' | 'crafts' | 'trade' | 'comfort' | 'great';

/** The next thing to do to something that takes years. */
export interface StageDef {
  name: string;
  marks: number;
  goods: Bundle;
  crew: number;
}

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
  /** What somebody who works there is called. */
  folk?: string;
  /** What the first of them to master it makes, to prove that they have. It goes on show in the Hall. */
  masterpiece?: { name: string; text: string };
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
  /** What it does for the whole colony, while there's somebody in it. */
  effects?: Effect[];
  /** A great work goes up a stage at a time, and does nothing until the last is done. The first is what it costs to begin. */
  stages?: StageDef[];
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

/** Everything about the rules that something else can change. Each is asked about in one place in the sim. */
export type Stat =
  | 'work' | `work.${BuildingId}` // how fast people work, everywhere or in one trade
  | 'learning' // how fast they get better at it
  | `demand.${GoodId}` | `supply.${GoodId}` // in every market
  | 'trade' // how much your own market gets through
  | 'cut' // what the merchants keep, each way
  | 'stalls' // what a stall pays
  | 'fuel' // firewood everyone needs
  | 'supper' // food everyone needs
  | 'mood'
  | 'wages' // what people expect to be paid
  | 'illness' // the chance of falling ill
  | 'arrivals' // how many new settlers come
  | 'rent' // what rents bring in
  | 'room' // what the stores hold
  | 'building' // marks to put something up, improve it or mend it
  | 'crews' // how fast that goes
  | 'upkeep'
  | 'road' // time on the road
  | 'loads' // what a caravan carries
  | 'duty' // what the towns take
  | 'robbery' // chance of a caravan being robbed
  | 'visits' // how often other people's caravans call
  | 'dues' // what the Crown takes each season
  | 'rewards' // what a contract pays
  | 'standing' // what the Crown thinks of you for keeping one
  | 'interest'
  | 'seats' // at the Hall
  | 'omens'; // days' notice of what's coming

/** Something that changes the rules, for as long as whatever brought it is about. */
export interface Effect {
  stat: Stat;
  mul?: number;
  add?: number;
}

export type EventId =
  // What the world does
  | 'harvest' | 'frost' | 'drought' | 'tax' | 'plague' | 'embargo' | 'bandits' | 'murrain' | 'fire' | 'wedding' | 'fair'
  // What comes of something else
  | 'quarantine' | 'mourning'
  // What comes of whoever called
  | 'talk' | 'almanac' | 'ballad' | 'barber' | 'bees' | 'blue' | 'closedshop' | 'drill' | 'foulwater' | 'ghost' | 'goslow' | 'holiday' | 'horse'
  | 'kingsroad' | 'newwheat' | 'philosophy' | 'pilgrims' | 'ram' | 'sleepless' | 'smoke' | 'thistles' | 'undercount' | 'windows';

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
  /** What people say when it's on its way. */
  omen?: string;
  /** Whoever comes with it, wanting an answer. */
  brings?: CallerId;
}

// ---------------------------------------------------------------------------------------------
// People who want an answer
// ---------------------------------------------------------------------------------------------

export type CallerId =
  | 'landlord' | 'bard' | 'pardoner' | 'alchemist' | 'wreck' | 'spokesman' | 'census' | 'miller' | 'bear' | 'ram' | 'seedsman' | 'hedge' | 'monk'
  | 'tinkers' | 'surveyor' | 'shipwright' | 'bishop' | 'pot' | 'players' | 'couple' | 'rats' | 'deserters' | 'comet' | 'travellers' | 'pepper'
  | 'spice' | 'map' | 'well' | 'guild' | 'glazier' | 'almanac' | 'knight' | 'basket' | 'mother' | 'birthday' | 'philosopher' | 'archery'
  | 'smuggler' | 'beekeeper' | 'barber' | 'refugees' | 'tax' | 'plague' | 'newyear';

/** So much money and so much of some goods. */
export interface Price {
  marks: number;
  goods: Bundle;
}

/**
 * What comes of an answer. Everything in it happens at once. Marks, goods and people taken ill are what they'd be in a colony
 * of ten, and grow with yours: see `scale` in src/sim/outcome.ts. A loss takes what there is, and no more.
 */
export interface Outcome {
  marks?: number;
  goods?: Bundle;
  /** This share of everything the colony is worth goes to the Crown. */
  levy?: number;
  standing?: number;
  /** What patrons think of you. */
  favour?: Partial<Record<PatronId, number>>;
  /** Everybody's mood, now and for as long as they go on talking about it. */
  mood?: number;
  /** People who come to stay, beds or no beds. */
  settlers?: number;
  /** People who take to their beds. */
  ill?: number;
  /** Hexes that turn out to have been in your lease all along. */
  land?: number;
  /** Somebody who takes a seat at the Hall, if there's one free. */
  hires?: OfficerId;
  /** Something that begins. It's over when whatever was asking is, if that's still going on. */
  starts?: EventId;
  /** Somebody who comes about it later, and in how many days. */
  later?: { who: CallerId; days: number };
  /** What there is to say about it afterwards. */
  says: string;
}

export interface ChoiceDef {
  label: string;
  /** What there is to say for it. What it costs and what it brings are worked out from the figures, so they aren't in here. */
  text: string;
  /** It's only mentioned if this is so. */
  needs?: Condition;
  /** What it costs, whatever comes of it. It grows with the colony as well. */
  pays?: Partial<Price>;
  then: Outcome;
  /** It might not go to plan: the chance that it does, and what comes of it if it doesn't. */
  risk?: { odds: number; or: Outcome };
}

export interface CallerDef {
  id: CallerId;
  /** Who's at the door. {who} is one of your settlers. */
  name: string;
  /** What they want. */
  text: string;
  /** How likely they are to be next, against the others. 0 only comes when sent for. */
  weight: number;
  /** They won't come unless all of these are so. */
  when?: Condition[];
  seasons?: Season[];
  /** Once is enough. */
  once?: boolean;
  /** Days they'll wait. */
  waits: number;
  /** They won't wait to be noticed. */
  urgent?: boolean;
  /** Which answer they go away with if they don't get one. The last, unless it says. */
  silence?: number;
  choices: ChoiceDef[];
}

// ---------------------------------------------------------------------------------------------
// The Hall
// ---------------------------------------------------------------------------------------------

export type OfficerId =
  | 'herbalist' | 'almoner' | 'ratcatcher' | 'marshal' | 'mason' | 'reeve' | 'overseer' | 'chapman' | 'herald' | 'cook' | 'clerk' | 'teacher';

/** Somebody who'd take a seat at the Hall, for a wage. */
export interface OfficerDef {
  id: OfficerId;
  /** What they do. */
  post: string;
  name: string;
  /** Marks a day, in a colony that has just started. It goes up with your charters. */
  wage: number;
  effects: Effect[];
  text: string;
}

export type LibertyId = 'pasture' | 'estovers' | 'sanctuary' | 'piepowder' | 'assize' | 'murage' | 'quittance' | 'frankpledge' | 'burgage';

/** A right that comes with a charter. You choose one of its three, and it's yours for good. */
export interface LibertyDef {
  id: LibertyId;
  name: string;
  /** The charter it comes with. */
  rank: number;
  effects: Effect[];
  text: string;
}

export interface CharterDef {
  name: string;
  settlers: number;
  standing: number;
  fee: number;
  /** The Crown wants to see a great work first. */
  great?: boolean;
  /** Stalls your market can let, and seats at the Hall. */
  stalls: number;
  seats: number;
  /** What people in a place like this expect to be paid a day. */
  wage: number;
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
  /** Multiplies what their contracts pay, and what the court makes of your keeping one. Hardly anybody does well by you both ways. */
  pays: number;
  counts: number;
  /** Whoever they aren't speaking to, and will hold it against you for obliging. */
  rival?: PatronId;
  /** What they do for their friends. */
  boon: Effect[];
  /** The same in their own way. */
  thanks: string;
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
  /** What sort of place it is. */
  effects?: Effect[];
  text: string;
}

export type ResolveId =
  | 'bread' | 'ale' | 'cloth' | 'tools' | 'stone' | 'kept' | 'caravans' | 'improved' | 'deeds' | 'joined' | 'content' | 'thrift' | 'alive';

/** Something to have done by next New Year. */
export interface ResolveDef {
  id: ResolveId;
  /** {n} is how many. */
  title: string;
  /** What your steward thinks of it. */
  text: string;
  /** What's counted: how much a tally goes up by. */
  count?: string;
  /** Or what's looked at: everybody's mood, the treasury, or that nobody died. */
  look?: 'mood' | 'coin' | 'deaths';
  when?: Condition[];
  base: number;
  each: number;
  step: number;
  /** What it's worth, in a colony of ten. */
  marks: number;
  standing: number;
}

// ---------------------------------------------------------------------------------------------
// From one island to the next
// ---------------------------------------------------------------------------------------------

export type TraitId = 'herring' | 'oaks' | 'stone' | 'downs' | 'streams' | 'hops' | 'spring' | 'mild' | 'deep' | 'wind' | 'ruins' | 'crossing';

/** What an island's known for. */
export interface TraitDef {
  id: TraitId;
  name: string;
  effects: Effect[];
  text: string;
}

export type HeirloomId = 'mule' | 'bell' | 'seeds' | 'toolbox' | 'letter' | 'purse' | 'starter' | 'boots' | 'ledger' | 'survey' | 'chair' | 'lantern';

/** Something you can take with you when you hand an island over. The next one starts with it. */
export interface HeirloomDef {
  id: HeirloomId;
  name: string;
  effects?: Effect[];
  /** What it comes to on the first morning. */
  brings?: { marks?: number; goods?: Bundle; standing?: number; land?: number };
  text: string;
}

export type ClauseId = 'dry' | 'winter' | 'road' | 'share' | 'opinions' | 'forest' | 'silence';

/** Something extra in the lease, for anybody who found the last one easy. */
export interface ClauseDef {
  id: ClauseId;
  name: string;
  effects?: Effect[];
  /** What may not be built. */
  bans?: BuildingId[];
  /** What it adds to the valuer's figure when you've finished, as a share. */
  worth: number;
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
  | { season: number }
  | { liberties: number }
  | { officer: OfficerId }
  /** Seats filled at the Hall, and whether there's one going. */
  | { household: number }
  | { seat: true }
  /** Stages done of a great work. */
  | { great: number }
  /** Things on show in the Hall. */
  | { shown: number }
  /** The island handed over, which is the last thing anybody does with one. */
  | { given: true }
  | { not: Condition };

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
