import type { CharterDef, PerkDef } from './types';

/** Starting gold, fame and fittings for the perks that grant them, by perk level. */
export const PERK_START = {
  gold: [0, 300, 2000, 14000, 100000, 800000],
  fame: [0, 12, 50, 220, 900],
} as const;

export const PERKS: PerkDef[] = [
  {
    id: 'timeshare', name: 'Time Share', blurb: 'You own every fourth second.',
    desc: 'Unlocks 4× speed, for good.', cost: 1, growth: 1, max: 1,
  },
  {
    id: 'oldmoney', name: 'Old Money', blurb: 'It smells of cupboards.',
    desc: 'All income is 20% higher.', cost: 2, growth: 1.5, max: 10, effects: [{ stat: 'goldGain', pct: 0.2 }],
  },
  {
    id: 'namerec', name: 'Name Recognition', blurb: '“Oh, it’s you.”',
    desc: 'Survivors spread 15% more fame.', cost: 2, growth: 1.5, max: 8, effects: [{ stat: 'fameGain', pct: 0.15 }],
  },
  {
    id: 'inheritance', name: 'Modest Inheritance', blurb: 'An uncle. It was sudden. It was also you.',
    desc: 'Start each run with far more gold.', cost: 2, growth: 1.7, max: 5,
  },
  {
    id: 'reputation', name: 'It Precedes You', blurb: 'Mothers use your name at bedtime.',
    desc: 'Start each run with some fame.', cost: 3, growth: 1.8, max: 4,
  },
  {
    id: 'goodbones', name: 'Good Bones', blurb: 'The building has them too.',
    desc: 'Start with the Cellar fitted out: extra rooms, traps, a lair and a chest. Level 2 adds a shop and more.', cost: 3, growth: 2, max: 2,
  },
  {
    id: 'staffed', name: 'Grandfathered Staff', blurb: 'They were here when you bought it. They’re always here.',
    desc: 'Start with a Doorman and Janitor. Level 2 adds the Technician and Clerk, level 3 the Bait Manager.', cost: 3, growth: 1.9, max: 3,
  },
  {
    id: 'nightporter', name: 'Night Porter', blurb: 'Awake, in the legal sense.',
    desc: 'Earn 10% more while away, for up to four hours longer.', cost: 3, growth: 1.7, max: 4,
    effects: [{ stat: 'offlineCap', add: 4 }, { stat: 'offlineRate', add: 0.1 }],
  },
  {
    id: 'hr', name: 'Monster Resources', blurb: 'Please rate your recent maiming.',
    desc: 'Tenants hit 10% harder and have 10% more health.', cost: 4, growth: 1.6, max: 6,
    effects: [{ stat: 'tenantAtk', pct: 0.1 }, { stat: 'tenantHp', pct: 0.1 }],
  },
  {
    id: 'secrets', name: 'Trade Secrets', blurb: 'The secret is more spikes.',
    desc: 'Traps do 15% more damage.', cost: 4, growth: 1.6, max: 6, effects: [{ stat: 'trapDamage', pct: 0.15 }],
  },
  {
    id: 'legal', name: 'Legal Team', blurb: 'Three imps in a long coat.',
    desc: 'The Legend trains 8% slower and appeals cost 20% less.', cost: 4, growth: 1.8, max: 4,
    effects: [{ stat: 'legendGrowth', pct: -0.08 }, { stat: 'appealCost', pct: -0.2 }],
  },
  {
    id: 'sitting', name: 'Sitting Tenant', blurb: 'You can’t sell the building with them in it. Well, you can.',
    desc: 'Your longest-serving tenant comes with you to the next run, at half their level.', cost: 4, growth: 1, max: 1,
  },
  {
    id: 'heirlooms', name: 'Heirloom Rack', blurb: 'Passed down through the generations, quite quickly.',
    desc: 'Keep your two most infamous pieces of gear. Level 2 keeps five.', cost: 4, growth: 2, max: 2,
  },
  {
    id: 'masonry', name: 'Proper Foundations', blurb: 'A novelty in this trade.',
    desc: 'Building costs 8% less, and rooms go two levels higher.', cost: 5, growth: 1.7, max: 4,
    effects: [{ stat: 'buildCost', pct: -0.08 }, { stat: 'roomLevel', add: 2 }],
  },
  {
    id: 'speedrunners', name: 'Speedrunners Welcome', blurb: 'They’ve already left.',
    desc: 'A new hero class that sprints for the exit. Pays well, dodges everything, tells everyone.', cost: 5, growth: 1, max: 1,
  },
  {
    id: 'charters', name: 'Charter Office', blurb: 'Open Tuesdays, between the hours.',
    desc: 'Three more Charters to choose from: Boutique Dungeon, Tenants’ Co-operative and Pop-Up Dungeon.', cost: 5, growth: 1, max: 1,
  },
  {
    id: 'exotic', name: 'Exotic Listings', blurb: 'Must love boxes.',
    desc: 'Mimics apply for lairs, and Necromancers join the queue.', cost: 6, growth: 1, max: 1,
  },
  {
    id: 'freehold', name: 'Freehold', blurb: 'All the way down.',
    desc: 'Earn 10% more Deeds.', cost: 6, growth: 1.7, max: 5, effects: [{ stat: 'deeds', pct: 0.1 }],
  },
  {
    id: 'waterfront', name: 'Waterfront Permit', blurb: 'The surveyor drowned, but he’d signed it.',
    desc: 'Opens a fifth floor: pirates, part of a kraken, and the sea.', cost: 8, growth: 1, max: 1,
  },
  {
    id: 'penthouse', name: 'Penthouse Permit', blurb: 'For when money is no object and neither is light.',
    desc: 'Opens a sixth floor, with liches and a dragon.', cost: 30, growth: 1, max: 1, needs: ['waterfront'],
  },
];

export const CHARTERS: CharterDef[] = [
  {
    id: 'standard', name: 'Standard Lease', blurb: 'The usual terms. The usual stains.',
    pros: ['No surprises'], cons: ['No surprises'], effects: [],
  },
  {
    id: 'budget', name: 'All Welcome', blurb: 'Cheap, cheerful, and very, very full.',
    pros: ['80% more parties, and bigger ones', 'One more party per floor'],
    cons: ['Tickets cost 45% less', 'Heroes carry 35% less gold'],
    effects: [
      { stat: 'demand', mul: 1.8 }, { stat: 'partySize', add: 0.6 }, { stat: 'occupancy', add: 1 }, { stat: 'queueCap', add: 3 },
      { stat: 'fee', mul: 0.55 }, { stat: 'heroWealth', mul: 0.65 },
    ],
  },
  {
    id: 'family', name: 'Family Attraction', blurb: 'Fun for all ages. Most of them make it.',
    pros: ['The sweet spot moves down to about 5–35% deaths', 'Fame up 50%', 'Survivors spend 25% more on souvenirs'],
    cons: ['Every death costs you fame'],
    effects: [{ stat: 'buzzShift', add: -0.25 }, { stat: 'fameGain', mul: 1.5 }, { stat: 'souvenirs', add: 0.25 }],
    deathFame: 0.5,
  },
  {
    id: 'horrors', name: 'House of Horrors', blurb: 'No refunds. No potions. No survivors, ideally.',
    pros: ['The sweet spot moves up to about 55–85% deaths', 'Traps do 40% more damage'],
    cons: ['No potions or fountains', 'Fame down 20%'],
    effects: [{ stat: 'buzzShift', add: 0.25 }, { stat: 'trapDamage', mul: 1.4 }, { stat: 'fameGain', mul: 0.8 }],
    bans: { items: ['potion', 'potion2', 'potion3', 'potion4', 'fountain', 'vending'] },
  },
  {
    id: 'boutique', name: 'Boutique Dungeon', blurb: 'By appointment. Bring references.',
    pros: ['Heroes are 5 levels higher and carry 2.6× the gold', 'Tickets cost 60% more'],
    cons: ['Half as many parties'],
    effects: [{ stat: 'demand', mul: 0.5 }, { stat: 'heroLevel', add: 5 }, { stat: 'heroWealth', mul: 2.6 }, { stat: 'fee', mul: 1.6 }],
    perk: 'charters',
  },
  {
    id: 'coop', name: 'Tenants’ Co-operative', blurb: 'All in favour, raise whatever you’ve got.',
    pros: ['Neighbours always help in fights', 'Tenants learn twice as fast', 'Everyone is 15 points happier'],
    cons: ['No traps at all', 'Rent is worth 15% less'],
    effects: [{ stat: 'tenantXp', mul: 2 }, { stat: 'happiness', add: 15 }, { stat: 'rent', mul: 0.85 }, { stat: 'tenantAtk', mul: 1.25 }],
    bans: { kinds: ['trap'] },
    alwaysHelp: true,
    perk: 'charters',
  },
  {
    id: 'popup', name: 'Pop-Up Dungeon', blurb: 'Here for a good time, not a long time.',
    pros: ['All income ×3', 'Fame ×2'],
    cons: ['The Legend trains more than twice as fast', '20% fewer Deeds'],
    effects: [{ stat: 'goldGain', mul: 3 }, { stat: 'fameGain', mul: 2 }, { stat: 'legendGrowth', mul: 2.2 }, { stat: 'deeds', mul: 0.8 }],
    perk: 'charters',
  },
];
