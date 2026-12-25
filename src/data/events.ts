import type { EventDef, EventId } from './types';

/**
 * What the world does to you, and what goes on for a while afterwards. The numbers inside `text` are filled in by hand, so
 * keep them true. An `omen` is what people say a few days before.
 */
export const EVENTS: Record<EventId, EventDef> = {
  harvest: {
    id: 'harvest', name: 'Bumper harvest', tone: 'good', weight: 3, seasons: [1, 2], year: 1, days: 12,
    effects: [
      { stat: 'work.farm', mul: 1.5 },
      { stat: 'supply.grain', mul: 1.8 },
      { stat: 'supply.flour', mul: 1.4 },
      { stat: 'supply.bread', mul: 1.25 },
    ],
    text: 'Farms grow half as much again for 12 days. So do everyone else’s, so grain is cheap everywhere.',
    omen: 'The scarecrows have started to lean on things. It’s going to be a very good harvest, and everybody will have one.',
  },
  frost: {
    id: 'frost', name: 'Harsh winter', tone: 'bad', weight: 6, seasons: [3], year: 1, days: 10,
    effects: [
      { stat: 'fuel', mul: 1.6 },
      { stat: 'road', mul: 1.4 },
      { stat: 'demand.firewood', mul: 1.7 },
      { stat: 'work.fishery', mul: 0.6 },
    ],
    text: 'Homes burn 60% more firewood for 10 days. Roads are slower, the mere is freezing over, and firewood is dear.',
    omen: 'The geese have gone early, and they didn’t say goodbye. There’s real cold coming. Buy firewood before everybody else thinks of it.',
  },
  drought: {
    id: 'drought', name: 'Dry spell', tone: 'bad', weight: 3, seasons: [1], year: 1, days: 12,
    effects: [
      { stat: 'work.farm', mul: 0.5 },
      { stat: 'supply.grain', mul: 0.5 },
      { stat: 'supply.flour', mul: 0.7 },
      { stat: 'demand.ale', mul: 1.3 },
    ],
    text: 'Farms grow half as much for 12 days, and grain is dear everywhere. Ale is selling well.',
    omen: 'There’s not been a cloud for a week. The farmers have stopped complaining, which is how you can tell. Grain will be dear.',
  },
  tax: {
    id: 'tax', name: 'War tax', tone: 'bad', weight: 3, seasons: [0, 1, 2, 3], year: 2, days: 16, brings: 'tax',
    effects: [
      { stat: 'demand.tools', mul: 1.5 },
      { stat: 'demand.bread', mul: 1.3 },
      { stat: 'demand.ore', mul: 1.3 },
    ],
    text: 'The King is having a war. Tools, ore and bread are dear for 16 days, and he’d like a word about money.',
    omen: 'The King’s been buying flags. He’ll want somebody to pay for them, and what goes with them.',
  },
  plague: {
    id: 'plague', name: 'Plague', tone: 'bad', weight: 2, seasons: [0, 1, 2, 3], year: 2, days: 10, brings: 'plague',
    effects: [
      { stat: 'mood', add: -8 },
      { stat: 'visits', mul: 0.5 },
    ],
    text: 'A fifth of the colony is ill already. It lasts 10 days, and spreads.',
    omen: 'There’s something going round in Ashby Fen. It’s mostly people running. A well near every bed wouldn’t hurt.',
  },
  quarantine: {
    id: 'quarantine', name: 'Gates closed', tone: 'mixed', weight: 0, seasons: [], year: 1, days: 10,
    text: 'Nobody comes in and no caravan goes out until the plague has passed.',
  },
  embargo: {
    id: 'embargo', name: 'Trade embargo', tone: 'bad', weight: 3, seasons: [0, 1, 2, 3], year: 2, days: 18,
    text: '{town} has closed its gates to foreign trade for 18 days. What it usually sells is dearer everywhere else.',
    omen: 'One of the towns has been rude to another one, in writing. There’ll be gates shut over it. Get your caravans home.',
  },
  bandits: {
    id: 'bandits', name: 'Bandits on the road', tone: 'bad', weight: 3, seasons: [0, 1, 2], year: 1, days: 12,
    effects: [
      { stat: 'robbery', add: 0.26 },
      { stat: 'visits', mul: 0.6 },
    ],
    text: 'For 12 days, 30 caravans in 100 are robbed unless they have guards.',
    omen: 'Three men have been seen in the wood, not cutting any of it. I’d pay for guards for a while.',
  },
  murrain: {
    id: 'murrain', name: 'Murrain', tone: 'bad', weight: 2, seasons: [0, 2], year: 1, days: 12,
    effects: [
      { stat: 'work.sheepfold', mul: 0.4 },
      { stat: 'supply.wool', mul: 0.45 },
    ],
    text: 'The sheep are unwell. Sheepfolds give 40% of the usual wool for 12 days, and everyone else’s do the same, so wool is dear.',
    omen: 'The sheep on Wether Down are coughing, and ours have started listening. Hold on to any wool you’ve got.',
  },
  fire: {
    id: 'fire', name: 'Fire', tone: 'bad', weight: 2, seasons: [0, 1, 2, 3], year: 1, days: 0,
    text: 'It started in the {building}. Nobody is hurt and nobody is saying anything. It’s shut until you have it repaired.',
    saved: 'It started in the {building}, which is near a well. So there’s a smell, a puddle and a hero, and nothing to repair.',
    omen: 'The thatch is dry enough to argue with. If anything isn’t near a well, this would be the week for one.',
  },
  wedding: {
    id: 'wedding', name: 'Royal wedding', tone: 'good', weight: 3, seasons: [0, 1, 2, 3], year: 1, days: 12,
    effects: [
      { stat: 'demand.ale', mul: 1.8 },
      { stat: 'demand.cloth', mul: 1.7 },
      { stat: 'demand.bread', mul: 1.2 },
    ],
    text: 'The whole kingdom needs a new coat and a drink. Cloth and ale are dear everywhere for 12 days.',
    omen: 'The Princess has said yes to somebody, or stopped saying no. Everybody will want a coat and a drink. I’d keep some back.',
  },
  fair: {
    id: 'fair', name: 'Charter fair', tone: 'good', weight: 3, seasons: [1], year: 1, days: 8,
    effects: [
      { stat: 'trade', mul: 1.6 },
      { stat: 'mood', add: 6 },
      { stat: 'visits', mul: 1.8 },
    ],
    text: 'Eight days of stalls, visitors and a bear. Your market gets through 60% more, and everyone is in a better mood.',
    omen: 'There are carts coming with poles on them. It’s a fair. If you’ve anything to sell, it’s nearly time to have it ready.',
  },
  mourning: {
    id: 'mourning', name: 'Mourning', tone: 'bad', weight: 0, seasons: [], year: 1, days: 6,
    effects: [{ stat: 'mood', add: -5 }],
    text: 'Somebody has died, and people are asking why.',
  },

  // --- What comes of whoever called -------------------------------------------------------------------------------------
  talk: {
    // However much it was: see `by` on a Happening.
    id: 'talk', name: 'What people are saying', tone: 'mixed', weight: 0, seasons: [], year: 1, days: 10,
    effects: [{ stat: 'mood', add: 1 }],
    text: 'It’s about you. It’ll be about something else in a few days.',
  },
  almanac: {
    id: 'almanac', name: 'The almanac', tone: 'good', weight: 0, seasons: [], year: 1, days: 96,
    effects: [{ stat: 'omens', add: 5 }],
    text: 'It’s pinned up by the door. The picture for next week is smudged.',
  },
  ballad: {
    id: 'ballad', name: 'A ballad about you', tone: 'good', weight: 0, seasons: [], year: 1, days: 24,
    effects: [{ stat: 'arrivals', mul: 1.4 }, { stat: 'visits', mul: 1.25 }],
    text: 'People are coming to see how much of it’s true.',
  },
  barber: {
    id: 'barber', name: 'A barber in the square', tone: 'good', weight: 0, seasons: [], year: 1, days: 36,
    effects: [{ stat: 'illness', mul: 0.6 }],
    text: 'Nobody’s ill. They’ve all seen what he does about it.',
  },
  bees: {
    id: 'bees', name: 'Bees', tone: 'good', weight: 0, seasons: [], year: 1, days: 36,
    effects: [{ stat: 'work.farm', mul: 1.12 }, { stat: 'mood', add: 2 }],
    text: 'They’re in the clover, the beans, and the good chair.',
  },
  blue: {
    id: 'blue', name: 'A recipe for blue', tone: 'good', weight: 0, seasons: [], year: 1, days: 36,
    effects: [{ stat: 'work.weaver', mul: 1.3 }],
    text: 'The weavers have blue hands and a high opinion of themselves.',
  },
  closedshop: {
    id: 'closedshop', name: 'A closed shop', tone: 'bad', weight: 0, seasons: [], year: 1, days: 20,
    effects: [{ stat: 'trade', mul: 0.75 }],
    text: 'The guild is seeing to it that nobody else sells anything. Nor do they, much.',
  },
  drill: {
    id: 'drill', name: 'Archery on Sundays', tone: 'mixed', weight: 0, seasons: [], year: 1, days: 36,
    effects: [{ stat: 'robbery', mul: 0.4 }, { stat: 'work', mul: 0.97 }],
    text: 'Nobody would rob a road with these people aiming near it.',
  },
  foulwater: {
    id: 'foulwater', name: 'Something in the well', tone: 'bad', weight: 0, seasons: [], year: 1, days: 10,
    effects: [{ stat: 'illness', mul: 4 }],
    text: 'It’s a hat, or it was.',
  },
  ghost: {
    id: 'ghost', name: 'A ghost at the mill', tone: 'mixed', weight: 0, seasons: [], year: 1, days: 30,
    effects: [{ stat: 'work.mill', mul: 1.35 }, { stat: 'mood', add: -2 }],
    text: 'It’s good at the job. It’s just that people can hear it adding up.',
  },
  goslow: {
    id: 'goslow', name: 'A go-slow', tone: 'bad', weight: 0, seasons: [], year: 1, days: 7,
    effects: [{ stat: 'work', mul: 0.8 }],
    text: 'Everybody’s at work. You can watch them being there.',
  },
  holiday: {
    id: 'holiday', name: 'A holiday', tone: 'mixed', weight: 0, seasons: [], year: 1, days: 2,
    effects: [{ stat: 'work', mul: 0.5 }],
    text: 'There’s a certain amount being done. It’s mostly singing.',
  },
  horse: {
    id: 'horse', name: 'A knight’s horse', tone: 'good', weight: 0, seasons: [], year: 1, days: 96,
    effects: [{ stat: 'road', mul: 0.8 }],
    text: 'It pulls a cart as though it were a joust. The mule rides on top.',
  },
  kingsroad: {
    id: 'kingsroad', name: 'The King’s road', tone: 'good', weight: 0, seasons: [], year: 1, days: 144,
    effects: [{ stat: 'road', mul: 0.8 }, { stat: 'visits', mul: 1.4 }],
    text: 'It’s straight, and dry, and there’s a milestone. It says “not far”.',
  },
  newwheat: {
    id: 'newwheat', name: 'The new wheat', tone: 'good', weight: 0, seasons: [], year: 1, days: 36,
    effects: [{ stat: 'work.farm', mul: 1.3 }],
    text: 'It’s short, it’s sure of itself, and so far it’s been right.',
  },
  philosophy: {
    id: 'philosophy', name: 'Asking why', tone: 'good', weight: 0, seasons: [], year: 1, days: 48,
    effects: [{ stat: 'learning', mul: 2 }],
    text: 'People have begun to do things for a reason. It’s catching.',
  },
  pilgrims: {
    id: 'pilgrims', name: 'Pilgrims', tone: 'good', weight: 0, seasons: [], year: 1, days: 24,
    effects: [{ stat: 'trade', mul: 1.25 }, { stat: 'visits', mul: 1.3 }],
    text: 'They’ve come to see the toe. They leave by way of the market.',
  },
  ram: {
    id: 'ram', name: 'Magnificence', tone: 'good', weight: 0, seasons: [], year: 1, days: 48,
    effects: [{ stat: 'work.sheepfold', mul: 1.3 }],
    text: 'The lambs are born with a certain look. The flock has stopped answering to “sheep”.',
  },
  sleepless: {
    id: 'sleepless', name: 'Nobody will go in the mill', tone: 'bad', weight: 0, seasons: [], year: 1, days: 10,
    effects: [{ stat: 'work.mill', mul: 0.65 }],
    text: 'They will if somebody else goes first. So far it’s a queue.',
  },
  smoke: {
    id: 'smoke', name: 'Alchemist’s smoke', tone: 'bad', weight: 0, seasons: [], year: 1, days: 8,
    effects: [{ stat: 'illness', mul: 2.5 }, { stat: 'mood', add: -3 }],
    text: 'It’s green, it smells of eggs, and it’s in no hurry.',
  },
  thistles: {
    id: 'thistles', name: 'Thistles', tone: 'bad', weight: 0, seasons: [], year: 1, days: 24,
    effects: [{ stat: 'work.farm', mul: 0.75 }],
    text: 'There’s some wheat in there as well. It’s keeping its head down.',
  },
  undercount: {
    id: 'undercount', name: 'A mistake in the census', tone: 'good', weight: 0, seasons: [], year: 1, days: 48,
    effects: [{ stat: 'dues', mul: 0.5 }],
    text: 'As far as the Exchequer knows, there’s hardly anybody here.',
  },
  windows: {
    id: 'windows', name: 'Windows', tone: 'good', weight: 0, seasons: [], year: 1, days: 96,
    effects: [{ stat: 'mood', add: 4 }],
    text: 'There’s light in every home, and most people have found their other shoe.',
  },
};

export const EVENT_LIST = Object.values(EVENTS);
