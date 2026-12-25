import type { BySeason, Season } from './types';

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'] as const;
export const SEASON_TEXT: readonly [string, string, string, string] = [
  'Shearing, sowing and mud. Food is dear until something grows.',
  'Long days and quick building. Firewood is as cheap as it gets.',
  'The harvest. Grain is cheap, days are shortening, and winter is next.',
  'Short days, no harvest, and everyone needs firewood at once.',
];
export const season = (n: number): Season => (((n % 4) + 4) % 4) as Season;

/** The constants behind the rules. DESIGN.md says why they are what they are. */
export const B = {
  // --- Time -----------------------------------------------------------------------------------
  /** Hours of game a second, at 1x. A day is six seconds. */
  TPS: 4,
  HOURS: 24,
  /** Days in a season. */
  DAYS: 12,
  /** First hour of light and how many there are, by season. Work happens in them. */
  DAWN: [7, 5, 7, 9] as BySeason,
  DAYLIGHT: [12, 15, 11, 8] as BySeason,
  /** When standing orders trade, and when wages are paid and spent. */
  NOON: 12,
  EVENING: 20,

  // --- The board ------------------------------------------------------------------------------
  COLS: 10,
  ROWS: 12,
  /** Hexes in the lease. */
  LEASED: 14,
  DEED: 30,
  DEED_GROWTH: 1.06,
  CLEAR_COST: 15,
  CLEAR_TIMBER: 12,

  // --- The start ------------------------------------------------------------------------------
  SETTLERS: 8,
  /** What the first settlers have put by, enough for a fortnight of looking for work, and what anybody later brings. */
  SAVINGS: 30,
  PURSE: 12,
  /** How anybody is when they get off the boat: fed, warm and content, out of 100, and how much wear is left in their coat, give or take. */
  ARRIVES: { food: 80, warmth: 85, mood: 60, coat: 0.25, luck: 0.6 },
  STOCK: { timber: 40, stone: 12, firewood: 40, bread: 72, fish: 24, tools: 4, cloth: 2, ale: 6 },
  /** The one standing order that comes with the lease: tools, bought in when there are fewer than this. */
  KEEP_TOOLS: 2,

  // --- Work -----------------------------------------------------------------------------------
  /** A worker's pace: this, plus this much of their mood. */
  PACE: 0.46,
  PACE_MOOD: 0.7,
  /** The mood a forecast is made for, out of 100. */
  ORDINARY: 65,
  SKILL: 0.2,
  /** People who can move house on one morning, and how much more comfortable it has to be, out of 100, before they'll pack. */
  MOVES: 3,
  NICER: 8,
  /** Days in one trade to master it. */
  SKILL_DAYS: 48,
  /** Somebody in the trade they were born to: their pace, how many times as fast they learn it, and how far it puts them up the list for a
      place. A master teaches whoever works beside them, and the Crown likes to hear about the first in each trade. */
  BENT: { pace: 1.15, learns: 2, first: 0.5 },
  MASTER: { teaches: 2, standing: 2 },
  /** What a hex of walking costs a workplace, and the least it can get through. */
  HAUL: 0.07,
  HAUL_MIN: 0.55,
  /** Pace with no tools in the store, and worker-days to wear one out. */
  NO_TOOLS: 0.8,
  TOOL_DAYS: 40,
  /**
   * How a workplace says it's short of something. How much of its time it's worked is reckoned over so many hours of daylight. Below one
   * share it's said to be waiting, and it isn't let off until it's above the other, or there's plenty: so many batches of whatever it was.
   */
  USE: { start: 0.45, hours: 12, waiting: 0.4, working: 0.6, plenty: 4 },
  /** Each improvement: extra output, its share of the price, of the crew-days and of the upkeep. */
  IMPROVE: 0.12,
  IMPROVE_COST: 0.9,
  IMPROVE_CREW: 0.6,
  IMPROVE_UPKEEP: 0.5,
  IMPROVE_STORE: 60,
  LEVELS: 3,
  /** Idle settlers who can lend a hand at one site. */
  HELPERS: 3,
  /** What you get back for pulling something down, and what it costs to mend. */
  SALVAGE: 0.5,
  SALVAGE_MARKS: 0.25,
  REPAIR: 0.4,

  // --- People ---------------------------------------------------------------------------------
  /** Firewood a settler needs for a night. */
  FUEL: [0.25, 0.1, 0.35, 0.8] as BySeason,
  FUEL_HOMELESS: 1.5,
  FUEL_NO_COAT: 1.3,
  /** Units of grain that make a day's gruel. */
  GRUEL: 1.5,
  FED: 25,
  HUNGER: 22,
  WARMED: 20,
  CHILL: [10, 0, 14, 30] as BySeason,
  /** Days a coat lasts. Winter wears it faster. */
  COAT: 40,
  COAT_WINTER: 24,
  ALE: 0.35,
  /** What the company store will let a settler owe, and the share of a wage that goes to paying it back. */
  SLATE: 20,
  SLATE_SHARE: 0.5,
  MOOD_STEP: 0.25,
  MOOD: {
    food: 28, warmth: 20, shelter: 20, wage: 7, wageMax: 14, rent: 14, ale: 8, chapel: 7, variety: 4, provisions: { half: 8, free: 15 },
    unpaid: 14, idle: 8, slate: 6, gruel: 6, coat: 5, sick: 6,
  },
  WELL: 12,
  /** Mood that makes someone think of leaving, and days they'll stand it. */
  LEAVE_MOOD: 25,
  LEAVE_DAYS: 6,
  /** People expect half a mark a day more for each of these that the place was worth at the end of last season. */
  WAGE_WORTH: 20_000,
  /** The daily chance of somebody taking a better offer, for each mark you pay under what's usual. It's double for a master. */
  POACHED: 0.012,
  /** Days starving or frozen before somebody dies of it, and the daily chance they get out first. */
  DEATH_DAYS: 4,
  FLEE: 0.6,
  /** How word gets round. It's what people say about the place that brings others, so wages only count for as much as they please. */
  PULL: { mood: 45, span: 50, jobs: 0.06, jobsMax: 0.3, idle: 0.12, rate: 0.5, rank: 0.12, beds: 3 },
  /** Daily chance of falling ill, more with food or warmth under `WEAK`, less by a well, and how long it lasts. */
  SICK: 0.004,
  WEAK: 30,
  SICK_WEAK: 0.012,
  SICK_WELL: 0.5,
  SICK_DAYS: 4,
  /** How a plague goes: who's down at the start, how fast it spreads, what closing the gates does to that, and a sick person's chance of
      dying each day. */
  PLAGUE: { start: 0.2, spread: 0.45, shut: 0.5, death: 0.012 },
  /** Days people take a death badly for. */
  MOURNING: 6,

  // --- Markets --------------------------------------------------------------------------------
  /** Days of trade a market keeps in hand. */
  COVER: 6,
  PRICE_MIN: 0.4,
  PRICE_MAX: 2.5,
  /** How strongly merchants answer a price. */
  ANSWER: 0.8,
  DRIFT_KEEP: 0.85,
  DRIFT: 0.09,
  /** Markets are jumpier in some seasons than others. */
  JUMPY: [1, 0.8, 1.1, 1.5] as BySeason,
  /** The most of its stock a market sells in a day, and the most and least it's ever left with, in usual stocks. */
  DRAIN: 0.6,
  GLUT: 6,
  LEFT: 0.02,
  /** The most of what a market has that it'll sell to you. */
  GIVES: 0.95,
  /** Stocks on the first day, against the usual ones, and how much more there could be. */
  OPENING: { least: 0.85, luck: 0.3 },
  /** When a town shuts its gates, whatever it sells under `cheap` of the usual price is scarce everywhere else: this much of it still comes in. */
  SHUT_OUT: { cheap: 0.9, comes: 0.6 },
  /** Merchants' cut, each way. */
  SPREAD: 0.05,
  /** Days it takes a market to grow most of the way to a new size. */
  SETTLE: 0.25,
  HOME: 0.8,
  HOME_PEOPLE: 40,
  NO_SQUARE: 0.45,
  STALL: 0.6,
  STALL_RENT: 2,
  /** Standing orders sell above this and buy below that, against the usual price. */
  ORDER_SELL: 0.7,
  ORDER_BUY: 1.5,
  /** The most you can tell a storekeeper to keep. Nobody has ever had that many of anything. */
  KEEP_MOST: 9999,
  /** Days of prices and seasons of accounts kept for the charts, and how fast averages follow the day. */
  HISTORY: 96,
  PAST: 40,
  PACE_KEEP: 0.3,

  // --- Advice ---------------------------------------------------------------------------------
  /**
   * When your steward says something: with so many days of supper left, or nights of firewood, at the rate they're going; when one in so
   * many people has nothing to do; and when there's `egg` days' loss to be had for what's lying about in the stores. Then how they decide
   * what would help. `plenty` of one thing is enough to be making another. A store that's `full` has enough. A new workplace has to have
   * this much of what it needs going spare already: `fed` if it's for supper, and `busy` if it's for the money. And there's no call for a
   * baker until there are this many `boats`.
   */
  WARN: { food: 8, fuel: 6, idle: 20, egg: 2, plenty: 20, full: 0.8, fed: 0.3, busy: 0.6, boats: 2, faded: 5 },

  // --- Policy ---------------------------------------------------------------------------------
  WAGE: { min: 2, max: 10, start: 5, step: 0.5 },
  RENT: { min: 0, max: 2, start: 0.4, step: 0.1 },
  TOLL: { min: 0, max: 0.25, start: 0.05, step: 0.01, bite: 3 },
  PROVISIONS: { full: 1, half: 0.5, free: 0 },

  // --- The road -------------------------------------------------------------------------------
  CARAVAN_LOADS: 60,
  CARAVAN_IMPROVE: 30,
  CARAVAN_DAY: 4,
  /** A yard on standing instructions waits until it has this much of the load. */
  REPEAT_LOAD: 0.6,
  /** Loading for you: days of what's being used to leave behind, loads at a time, marks a load that make it worth the lifting, and how much
      of what they ought to take they count on having to spend. */
  RESERVE: 6,
  ARMFUL: 5,
  WORTH_IT: 0.3,
  CAREFUL: 0.9,
  WINTER_ROAD: 1.4,
  DUTY: 0.12,
  GOODWILL_DUTY: 0.001,
  GOODWILL_START: 20,
  /** Marks traded for each point of goodwill. */
  GOODWILL_MARKS: 60,
  ROBBERY: 0.04,
  ROBBED: 0.4,
  GUARDS: 15,
  /** Caravans that call. Days between them, longer in winter, how long they stay and, if they can't come, days till they try again. They bring
      a few `sorts` of whatever's `cheap` at home, up to `brings` of what the town has. `carriage` is what the journey adds to a price. Each
      day they buy `keen` times their daily share, up to `takes` of what your merchants have. */
  VISIT: { min: 10, max: 16, days: 3, winter: 1.5, again: 2, loads: 40, carriage: 0.1, sorts: 4, cheap: 0.95, brings: 0.5, keen: 1.5, takes: 0.25 },

  // --- Money ----------------------------------------------------------------------------------
  BUILDING_WORTH: 0.6,
  LAND_WORTH: 0.8,
  CREDIT: 0.5,
  CREDIT_MIN: 300,
  /** The least anybody will write out a loan for. They come in lots of this. */
  LOAN: 10,
  /** What bailiffs give for goods, and seasons nobody lends for afterwards. */
  BAILIFF: 0.6,
  BLACKLIST: 4,
  DEFAULT_STANDING: 15,
  OVERDRAFT: 0.005,
  GRACE: 12,

  // --- The Crown ------------------------------------------------------------------------------
  /** Dues each season: so much a hex, a share of what the place is worth, and more on top with each charter. */
  DUES: 2,
  DUES_WORTH: 0.01,
  DUES_RANK: 0.25,
  /** What the court thinks of you: where it starts, what paying up brings, and how much of it's forgotten every season. */
  STANDING: 20,
  DUES_STANDING: 1,
  FADE: 0.1,
  GIFT: 100,
  GIFT_GROWTH: 1.5,
  GIFT_STANDING: 5,
  OFFER: { min: 5, max: 10, first: 6, open: 6, most: 3, base: 60, each: 12, low: 0.7, high: 1.6, borough: 1.4 },
  REWARD: { low: 1.3, high: 1.75, standing: 400 },
  DEADLINE: { min: 12, max: 24 },
  PENALTY: 0.35,
  BROKEN: 8,
  KEPT: { min: 3, max: 6 },
  /** What it takes to be called a Merchant Prince instead. */
  PRINCE: 30_000,

  /** What a patron thinks of you, out of `most`: where it starts, what a contract kept or broken does to it, and what keeping one does to
      their rival. It fades every season. From `friend` up they do you favours, and each point makes their letters that much likelier. */
  FAVOUR: { start: 2, most: 10, friend: 5, kept: 2, rival: 1, broken: 3, fade: 0.25, letters: 0.2 },

  // --- The Hall -------------------------------------------------------------------------------
  /** How a seat's wage grows with each charter, people to choose from each season, and days anybody works for nothing. */
  SEATS: { rise: 0.5, choice: 3, patience: 3 },
  /** Days to the first caller, days from one to the next, and how long to wait if there's somebody at the door already. `again` puts
      off anybody who's been before. The last landlord comes sooner, whatever else is happening. */
  CALL: { landlord: 3, first: 9, min: 6, max: 11, wait: 2, again: 3 },
  /** What's asked and offered is what it would be with ten people about. Goods grow with your people, and marks with them or with what
      the place is worth, whichever is more. */
  SCALE: { start: 10, per: 20, worth: 3000 },
  /** Days people go on talking about something, and the most it can do to anybody's mood. */
  TALK: 15,

  // --- Trouble --------------------------------------------------------------------------------
  /** Seasons before the first event, the first and last day of a season that one can come on, the hour, and days' notice you get of it. */
  QUIET: 2,
  COMES: { first: 3, last: 9, hour: 9 },
  NOTICE: 3,

  /** Days your steward goes on suggesting something before they take the hint. Charters, and what comes after, they never drop. */
  NAG: 48,

  // --- Handing over ---------------------------------------------------------------------------
  /** What the valuer gives for an island: for winning either way, for each charter, for each year you'd had it less than `years` (and off
      for each one more), for each settler and each point of mood, for the square root of what it's worth, for each stage of a great work, each thing on show and each contract
      kept. Then it's times something for the lease. */
  VALUE: {
    charter: 100, prince: 80, rank: 10, years: 10, year: 20, settler: 0.5, mood: 0.5, worth: 0.25, stage: 10, shown: 5, kept: 1, keptMost: 40,
    lease: { peppercorn: 0.8, fair: 1, hard: 1.3 },
  },
  /** Things to choose from when you leave, and islands to keep a record of. */
  KEEPSAKES: 3,
  RECORDS: 40,
} as const;
