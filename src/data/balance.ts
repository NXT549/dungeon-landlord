/** Every tuning constant in one place. `npm run sim` shows what changing one does. */
export const B = {
  TPS: 10,

  startGold: 0,

  // Owned-count milestones: these, then every `milestoneEvery` after the last.
  milestones: [10, 25, 50, 100] as readonly number[],
  milestoneEvery: 50,
  /** They alternate: first a speed boost, then a profit boost. */
  milestoneSpeed: 2,
  milestoneProfit: 2,
  /** Getting every business in a layer to a milestone pays this on the whole layer. */
  layerProfit: 2,

  // Tapping a bar that's already filling moves it along.
  hurrySeconds: 0.2,
  hurryShare: 0.04,

  // A steward buys a level only when it costs no more than this share of your gold, so you can
  // still save up for something yourself.
  stewardShare: 0.1,
  /**
   * That isn't enough late on, when everything is cheap next to a region: they'd spend all that comes in. Once you've
   * taken this many regions, all the stewards together get this share of it.
   */
  stewardThriftAfter: 12,
  stewardThrift: 1 / 3,
  stewardBuys: 25,

  // The dungeon. A guild contract pays this many times what a public quest does, but ties up Might.
  contractPay: 3,
  /** Each trap level adds this share to its floor's takings. */
  trapBonus: 0.25,
  /** While a public quest runs, its visitors raise inn pay by this share, times the bounty's draw. */
  publicDraw: 0.25,
  /** One quest at a time, plus one for each of these Renown totals. */
  questSlots: [6, 30, 90, 220, 500] as readonly number[],
  /** Gear off fallen visitors: each piece raises Smithy pay by this share, up to `gearMax` pieces. */
  gearPay: 0.005,
  gearMax: 200,

  // Rivals. They notice you once you've earned this much.
  rivalsOpen: 2e16,
  /** The first region's price at the going rate, and what each one taken multiplies the next by. */
  buyoutBase: 2e15,
  buyoutGrowth: 3.5,
  /** The last holdouts are a different matter: past this many regions, each one costs far more than the last. */
  lateAfter: 8,
  lateGrowth: 10,
  /** Every region held raises all pay by this much, compounding. */
  regionProfit: 1.3,
  /** Buying out a rival entirely multiplies all pay again. */
  provinceProfit: 2,

  // Wars. They open once you hold the rivals' attention and have earned this much.
  warOpens: 1e19,
  /** Might defending a region at the going rate before you hold any, and what each one you hold multiplies it by. */
  warBase: 8000,
  warGrowth: 1.2,
  warLateGrowth: 1.4,
  /** Supplies cost this share of what buying the region would. */
  marchShare: 0.1,
  battleMin: 30,
  battlePerRegion: 3,
  battleMax: 90,
  /** How steeply the odds follow the difference in strength. */
  battlePower: 3,
  tacticEdge: 1.5,
  /** Defending your own ground counts for this much more. */
  homeEdge: 1.2,
  scoutRight: 0.7,
  /** Share of those sent who come back hurt, and the share of all Might that recovers each second. */
  winHurt: 0.2,
  lossHurt: 0.5,
  healPerSecond: 0.005,
  /** Seconds between raids when nobody has heard of you, how much each point of notoriety shortens that, and the floor. */
  raidEvery: 600,
  raidPerNotoriety: 0.25,
  raidMin: 180,
  raidWarning: 90,
  /** A raiding party against a region's own defenders. */
  raidShare: 0.6,
  /** Seconds for a point of notoriety to be forgotten. */
  notorietyFade: 300,

  // Abdication. A reign is worth crownScale × (earnings / crownBase) ^ crownExp Crowns.
  crownScale: 14,
  crownBase: 1e22,
  crownExp: 0.25,
  crownsToAbdicate: 20,
  /** Every Crown ever earned adds this share to all pay, and so does every achievement. */
  crownProfit: 0.005,
  achievementProfit: 0.02,

  // offline
  offlineCap: 8, // hours
  offlineRate: 0.6,
} as const;
