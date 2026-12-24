import type { ClauseDef, ClauseId, HeirloomDef, HeirloomId } from './types';

/** What you can take with you when you hand over the keys. One goes to each new island. */
export const HEIRLOOMS: Record<HeirloomId, HeirloomDef> = {
  mule: {
    id: 'mule', name: 'The mule', effects: [{ stat: 'loads', mul: 1.2 }, { stat: 'road', mul: 0.9 }],
    text: 'It wasn’t asked. It was already on the boat when you got there, looking at Merrowport.',
  },
  bell: {
    id: 'bell', name: 'The dinner bell', effects: [{ stat: 'mood', add: 4 }],
    text: 'It’s cracked, and it only does one note. People come out of their houses smiling, and don’t know why.',
  },
  seeds: {
    id: 'seeds', name: 'A chest of seed', effects: [{ stat: 'work.farm', mul: 1.15 }],
    text: 'The best of every harvest, in labelled drawers. One of them says “not this one”.',
  },
  toolbox: {
    id: 'toolbox', name: 'A box of good tools', brings: { goods: { tools: 14 } }, effects: [{ stat: 'work.smithy', mul: 1.1 }],
    text: 'Everything’s been sharpened, and everything’s been signed by somebody who’s sorry to see it go.',
  },
  letter: {
    id: 'letter', name: 'A friend at court', brings: { standing: 15 }, effects: [{ stat: 'standing', mul: 1.15 }],
    text: 'He owes you a favour, and he’s high enough up to be embarrassed about it.',
  },
  purse: {
    id: 'purse', name: 'A purse', brings: { marks: 260 },
    text: 'It was in your other coat. It’s been in there for the whole of the last island.',
  },
  starter: {
    id: 'starter', name: 'A jar of leaven', effects: [{ stat: 'work.bakery', mul: 1.2 }, { stat: 'supper', mul: 0.95 }],
    text: 'It’s older than you are. It has to be fed twice a day, and it’s better company than some.',
  },
  boots: {
    id: 'boots', name: 'The last landlord’s boots', effects: [{ stat: 'crews', mul: 1.35 }, { stat: 'building', mul: 0.92 }],
    text: 'You’re the last landlord now. Builders hear them coming, and pick something up.',
  },
  ledger: {
    id: 'ledger', name: 'The old ledger', effects: [{ stat: 'dues', mul: 0.75 }, { stat: 'interest', mul: 0.85 }],
    text: 'All your mistakes are in it, in order. So are some of the Exchequer’s.',
  },
  survey: {
    id: 'survey', name: 'A generous map', brings: { land: 4 },
    text: 'The King’s surveyor drew it after lunch. It has more of the next island on it than it ought to.',
  },
  chair: {
    id: 'chair', name: 'The good chair', effects: [{ stat: 'seats', add: 1 }],
    text: 'There’s always been one chair too few at the Hall. This is the one.',
  },
  lantern: {
    id: 'lantern', name: 'The steward’s lantern', effects: [{ stat: 'omens', add: 3 }, { stat: 'illness', mul: 0.75 }],
    text: 'He says he only went out to look at the weather. He was gone all night, and he knew everything by morning.',
  },
};
export const HEIRLOOM_LIST = Object.values(HEIRLOOMS);

/** Small print. Nobody has to have any of it. */
export const CLAUSES: Record<ClauseId, ClauseDef> = {
  dry: {
    id: 'dry', name: 'The dry clause', bans: ['brewhouse', 'tavern'], worth: 0.2,
    text: 'No ale is to be made or served. People will ask you about it. They’ll ask you about it every evening.',
  },
  winter: {
    id: 'winter', name: 'The long winter', effects: [{ stat: 'fuel', mul: 1.5 }, { stat: 'work.farm', mul: 0.88 }], worth: 0.2,
    text: 'The island is further north than it looks on the map. The map was drawn in July.',
  },
  road: {
    id: 'road', name: 'The restless road', effects: [{ stat: 'robbery', add: 0.25 }, { stat: 'road', mul: 1.15 }], worth: 0.15,
    text: 'The way to anywhere goes through a wood. The people in the wood know that.',
  },
  share: {
    id: 'share', name: 'The Crown’s share', effects: [{ stat: 'dues', mul: 2.5 }], worth: 0.15,
    text: 'The King has worked out what you made last time.',
  },
  opinions: {
    id: 'opinions', name: 'Strong opinions', effects: [{ stat: 'mood', add: -8 }], worth: 0.25,
    text: 'Everybody who comes has left somewhere else, and can tell you what was wrong with it.',
  },
  forest: {
    id: 'forest', name: 'The King’s forest', effects: [{ stat: 'work.woodcutter', mul: 0.6 }, { stat: 'building', mul: 1.15 }], worth: 0.15,
    text: 'The trees are his. You may have any that fall over, if you’re quick, and you can prove that you didn’t push.',
  },
  silence: {
    id: 'silence', name: 'A quiet office', effects: [{ stat: 'seats', add: -4 }], worth: 0.2,
    text: 'Nobody gets a seat at the Hall. There’s you, a desk, and a hole in the floor.',
  },
};
export const CLAUSE_LIST = Object.values(CLAUSES);
