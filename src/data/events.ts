import type { EventDef, EventId } from './types';

/** What the world does to you. The numbers inside `text` are filled in by hand, so keep them true. */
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
  },
  tax: {
    id: 'tax', name: 'War tax', tone: 'bad', weight: 3, seasons: [0, 1, 2, 3], year: 2, days: 16,
    effects: [
      { stat: 'demand.tools', mul: 1.5 },
      { stat: 'demand.bread', mul: 1.3 },
      { stat: 'demand.ore', mul: 1.3 },
    ],
    text: 'The King is having a war and would like you to contribute. Tools, ore and bread are dear for 16 days.',
    choices: [
      { label: 'Pay it', text: 'Hand over 8% of what the colony is worth.', then: { levy: 0.08 } },
      { label: 'Decline', text: 'Keep the money and lose 15 standing. The King has a long memory, and a list.', then: { standing: -15 } },
    ],
  },
  plague: {
    id: 'plague', name: 'Plague', tone: 'bad', weight: 2, seasons: [0, 1, 2, 3], year: 2, days: 10,
    effects: [
      { stat: 'mood', add: -8 },
      { stat: 'visits', mul: 0.5 },
    ],
    text: 'A fifth of the colony is ill already. It lasts 10 days, and spreads.',
    choices: [
      { label: 'Close the gates', text: 'It spreads half as fast. For 10 days no caravan and no settler comes or goes.', then: { starts: 'quarantine' } },
      { label: 'Carry on', text: 'Trade as usual. More will fall ill, and somebody may not get up.' },
    ],
  },
  quarantine: {
    id: 'quarantine', name: 'Gates closed', tone: 'mixed', weight: 0, seasons: [], year: 1, days: 10,
    text: 'Nobody comes in and no caravan goes out until the plague has passed.',
  },
  embargo: {
    id: 'embargo', name: 'Trade embargo', tone: 'bad', weight: 3, seasons: [0, 1, 2, 3], year: 2, days: 18,
    text: '{town} has closed its gates to foreign trade for 18 days. What it usually sells is dearer everywhere else.',
  },
  bandits: {
    id: 'bandits', name: 'Bandits on the road', tone: 'bad', weight: 3, seasons: [0, 1, 2], year: 1, days: 12,
    effects: [
      { stat: 'robbery', add: 0.26 },
      { stat: 'visits', mul: 0.6 },
    ],
    text: 'For 12 days, 30 caravans in 100 are robbed unless they have guards.',
  },
  murrain: {
    id: 'murrain', name: 'Murrain', tone: 'bad', weight: 2, seasons: [0, 2], year: 1, days: 12,
    effects: [
      { stat: 'work.sheepfold', mul: 0.4 },
      { stat: 'supply.wool', mul: 0.45 },
    ],
    text: 'The sheep are unwell. Sheepfolds give 40% of the usual wool for 12 days, and everyone else’s do the same, so wool is dear.',
  },
  fire: {
    id: 'fire', name: 'Fire', tone: 'bad', weight: 2, seasons: [0, 1, 2, 3], year: 1, days: 0,
    text: 'It started in the {building}. Nobody is hurt and nobody is saying anything. It’s shut until you have it repaired.',
    saved: 'It started in the {building}, which is near a well. So there’s a smell, a puddle and a hero, and nothing to repair.',
  },
  wedding: {
    id: 'wedding', name: 'Royal wedding', tone: 'good', weight: 3, seasons: [0, 1, 2, 3], year: 1, days: 12,
    effects: [
      { stat: 'demand.ale', mul: 1.8 },
      { stat: 'demand.cloth', mul: 1.7 },
      { stat: 'demand.bread', mul: 1.2 },
    ],
    text: 'The whole kingdom needs a new coat and a drink. Cloth and ale are dear everywhere for 12 days.',
  },
  fair: {
    id: 'fair', name: 'Charter fair', tone: 'good', weight: 3, seasons: [1], year: 1, days: 8,
    effects: [
      { stat: 'trade', mul: 1.6 },
      { stat: 'mood', add: 6 },
      { stat: 'visits', mul: 1.8 },
    ],
    text: 'Eight days of stalls, visitors and a bear. Your market gets through 60% more, and everyone is in a better mood.',
  },
  refugees: {
    id: 'refugees', name: 'Refugees', tone: 'mixed', weight: 3, seasons: [0, 1, 2, 3], year: 2, days: 0,
    text: 'Five people are at the gate with everything they own, which is each other.',
    choices: [
      { label: 'Let them in', text: 'Five more settlers, beds or no beds. The Crown approves: 3 standing.', then: { settlers: 5, standing: 3 } },
      { label: 'Send them on', text: 'Nothing changes, except what people say about you. Mood falls for a while.', then: { mood: -8 } },
    ],
  },
  mourning: {
    id: 'mourning', name: 'Mourning', tone: 'bad', weight: 0, seasons: [], year: 1, days: 6,
    effects: [{ stat: 'mood', add: -5 }],
    text: 'Somebody has died, and people are asking why.',
  },
};

export const EVENT_LIST = Object.values(EVENTS);
