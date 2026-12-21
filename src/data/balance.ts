/** Every tuning constant in one place. `npm run sim` shows what changing one does. */
export const B = {
  // time
  TPS: 10,

  // grid
  W: 5,
  H: 4,

  // growth per level
  powerGrowth: 1.09,
  wealthGrowth: 1.12,

  // customers
  purseBase: 15,
  purseSpread: [0.7, 1.4] as const,
  guildScale: 5.2,
  guildFame: 12,
  levelSkew: 0.62,
  baseDemand: 1.75, // parties a minute at neutral Buzz
  minDemand: 0.75, // the queue never dries up completely
  feeElasticity: 1.3,
  feeSteps: [0.5, 0.75, 1, 1.25, 1.5, 2, 3] as readonly number[],
  queueCap: 4,
  patience: 150, // seconds
  occupancy: 1, // parties per floor
  sizeWeights: [34, 38, 20, 8] as const,
  regularChance: 0.3,
  regularCap: 12,

  // movement, in seconds
  walk: 2.1,
  trapPause: 1.3,
  lootPause: 1.4,
  shopPause: 2.2,
  usePause: 1.6,
  fleeSpeed: 1.7,

  // Buzz: [share of heroes who died, multiplier]. Between points it is a straight line.
  buzzWindow: 30,
  buzzLow: 0.6,
  buzzHigh: 0.35,
  buzzPeak: 1.3,
  sweetSpot: [0.3, 0.6] as const,

  // fame
  fameBase: 0.3,
  fameGrowth: 1.07,
  fledFame: 0.25,
  // [lowest health under, share of fame that gets passed on, why]
  thrill: [
    [0.3, 1.5, 'Nearly died'],
    [0.5, 1.2, 'Properly scared'],
    [0.75, 0.75, 'A bit of a fright'],
    [0.9, 0.3, 'Barely scratched'],
    [2, 0.08, 'Never in danger'],
  ] as readonly (readonly [number, number, string])[],
  // multiplier for 1, 2, 3, 4 and 5 stars
  starFame: [-0.35, 0.15, 1, 1.7, 2.6] as const,

  // building
  startGold: 100,
  digCost: 14,
  digGrowth: 1.17,
  sellBack: 0.6,
  roomUpgrade: 1.9, // cost growth per room level
  roomUpgradeBase: 1.1, // first upgrade as a multiple of build cost
  baseRoomLevel: 5,
  trapPerLevel: 1.24,
  baitPerLevel: 1.35,
  moveCost: 0.25,

  // tenants
  lairLevels: 2, // level cap gained per lair level
  moodStart: 60,
  moodDrift: 0.9, // points a second towards the target
  moodNotice: 20,
  noticeSeconds: 75,
  recoverSeconds: 26,
  helpMood: 35,
  helpDelay: 2.5,
  helpScale: 0.65, // neighbours fight at this strength away from home
  listingSeconds: 75,
  listingSlots: 3,
  rerollMinutes: 0.5,
  xpBase: 1.8,
  xpGrowth: 1.12,

  // shop
  stockCap: 6,
  wholesale: 0.55,
  markupSteps: [0.6, 0.8, 1, 1.25, 1.6, 2.2] as readonly number[],
  spendShare: 0.62, // most of a purse a hero will spend in one visit
  wearPerDeath: [0.1, 0.24] as const,
  restoreCost: 0.35, // of fair price, to bring a piece back to full condition
  scrapValue: 0.3,
  rackCap: 14, // plus whatever the shelves hold
  infamyAt: 3,
  infamyBonus: 0.28, // extra value per owner lost from the third on

  // running costs, per minute
  upkeepPerRoom: 0.55,
  freeRooms: 8,
  wageShare: 0.22, // of the dearest ticket, per member of staff

  // Kevin
  legendEvery: 270, // seconds between visits
  legendTitle: 45, // level at which he counts as a Legend
  legendPower: 1.5,
  legendGain: 1, // levels per visit
  legendSnack: 0.5, // health a sandwich gives him between floors
  legendBounty: 1.5, // minutes of income fans leave when he's carried out
  legendFame: 0.5, // what his good word is worth, next to anyone else's
  appeals: 3,
  appealMinutes: 6, // of income, doubling each time
  appealLevels: 5, // what an appeal costs him
  holidayFavours: 2,
  holidayVisits: 3,

  // contracts and letters
  contractSlots: 2,
  contractEvery: 75, // seconds between offers
  contractOffer: 260, // seconds an offer stays on the board
  letterFirst: 330, // seconds before the first letter
  letterEvery: [210, 380] as const,

  // staff rounds, in seconds, by level
  rounds: {
    gates: [1],
    collect: [10, 5, 2],
    rearm: [9, 4, 2],
    restock: [14, 6],
    bait: [10, 5],
    letting: [25],
    contracts: [5],
    foreman: [12, 5],
  } as const,
  foremanShare: 0.04,

  // prestige
  deedGold: 1e5,
  deedGoldPow: 0.35,
  deedFame: 500,
  deedFamePow: 0.5,
  deedFloor: 2,
  deedEvicted: 1.25,
  sellUpFloors: 3, // floors needed before selling up

  // offline
  offlineCap: 8, // hours
  offlineRate: 0.6,
  internSeconds: 40, // how often the intern gets round to a chore
} as const;

export const TICKS = (seconds: number): number => Math.max(1, Math.round(seconds * B.TPS));
