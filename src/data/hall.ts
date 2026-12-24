import type { LibertyDef, LibertyId, OfficerDef, OfficerId } from './types';

/** People who'd take a seat at the Hall. There are never enough seats, which is the idea. */
export const OFFICERS: Record<OfficerId, OfficerDef> = {
  herbalist: {
    id: 'herbalist', post: 'Herbalist', name: 'Dame Ysolde Crake', wage: 3,
    effects: [{ stat: 'illness', mul: 0.35 }, { stat: 'mood', add: 2 }],
    text: 'She knows what’s good for you. It’s usually bitter.',
  },
  almoner: {
    id: 'almoner', post: 'Almoner', name: 'Brother Hob', wage: 5,
    effects: [{ stat: 'mood', add: 6 }],
    text: 'He gives away your money, a little at a time, and you get the credit.',
  },
  ratcatcher: {
    id: 'ratcatcher', post: 'Ratcatcher', name: 'Old Perkin', wage: 3,
    effects: [{ stat: 'room', mul: 1.3 }],
    text: 'There’s more room in a store than you’d think, once it’s only yours.',
  },
  marshal: {
    id: 'marshal', post: 'Marshal', name: 'Sir Guy de Bray', wage: 5,
    effects: [{ stat: 'robbery', mul: 0.2 }, { stat: 'road', mul: 0.85 }],
    text: 'He fought in two wars, on both sides. The road’s been very quiet.',
  },
  mason: {
    id: 'mason', post: 'Mason', name: 'Wat Stonor', wage: 5,
    effects: [{ stat: 'building', mul: 0.85 }, { stat: 'crews', mul: 1.5 }],
    text: 'He taps a wall, listens, and shakes his head. Then it’s cheaper.',
  },
  reeve: {
    id: 'reeve', post: 'Reeve', name: 'Agnes Furlong', wage: 5,
    effects: [{ stat: 'work.farm', mul: 1.18 }, { stat: 'work.sheepfold', mul: 1.18 }],
    text: 'She’s up before the sheep, and they resent it.',
  },
  overseer: {
    id: 'overseer', post: 'Master of works', name: 'Crispin Holt', wage: 6,
    effects: [{ stat: 'work', mul: 1.08 }, { stat: 'mood', add: -4 }],
    text: 'He believes in an early start. It’s everybody else’s, and he’ll knock.',
  },
  chapman: {
    id: 'chapman', post: 'Chapman', name: 'Silas Penny', wage: 5,
    effects: [{ stat: 'cut', mul: 0.4 }, { stat: 'visits', mul: 1.35 }],
    text: 'He knows everybody in four towns, and is owed lunch in all of them.',
  },
  herald: {
    id: 'herald', post: 'Herald', name: 'Fulk Trumpington', wage: 5,
    effects: [{ stat: 'standing', mul: 1.5 }, { stat: 'rewards', mul: 1.08 }],
    text: 'He announces you. He does it at breakfast as well.',
  },
  cook: {
    id: 'cook', post: 'Cook', name: 'Mother Gammon', wage: 5,
    effects: [{ stat: 'supper', mul: 0.85 }, { stat: 'mood', add: 2 }],
    text: 'She can make soup of anything, and doesn’t always say of what.',
  },
  clerk: {
    id: 'clerk', post: 'Clerk', name: 'Brother Anselm', wage: 4,
    effects: [{ stat: 'dues', mul: 0.6 }, { stat: 'interest', mul: 0.7 }],
    text: 'He writes very small, and the Exchequer gets tired.',
  },
  teacher: {
    id: 'teacher', post: 'Schoolmistress', name: 'Mistress Quill', wage: 4,
    effects: [{ stat: 'learning', mul: 2.5 }],
    text: 'She’s teaching them to count. The wages have come up twice.',
  },
};
export const OFFICER_LIST = Object.values(OFFICERS);

/** Three come with each of the first three charters, and you claim one. The other two are nobody's fault but yours. */
export const LIBERTIES: Record<LibertyId, LibertyDef> = {
  pasture: {
    id: 'pasture', name: 'Common of pasture', rank: 1,
    effects: [{ stat: 'work.farm', mul: 1.15 }, { stat: 'work.sheepfold', mul: 1.25 }],
    text: 'The right to graze sheep on everybody’s land, including your own. The sheep weren’t consulted.',
  },
  estovers: {
    id: 'estovers', name: 'Estovers', rank: 1,
    effects: [{ stat: 'work.woodcutter', mul: 1.25 }, { stat: 'fuel', mul: 0.75 }],
    text: 'The right to pick up wood. People have been doing it for years, but now they’ve stopped being furtive.',
  },
  sanctuary: {
    id: 'sanctuary', name: 'Sanctuary', rank: 1,
    effects: [{ stat: 'arrivals', mul: 1.5 }, { stat: 'mood', add: 3 }],
    text: 'Anybody who holds on to the Hall’s front door can’t be arrested. We may need a second door.',
  },
  piepowder: {
    id: 'piepowder', name: 'Court of pie powder', rank: 2,
    effects: [{ stat: 'trade', mul: 1.25 }, { stat: 'cut', mul: 0.6 }],
    text: 'It settles market quarrels the same day, while both sides are still cross enough to spend.',
  },
  assize: {
    id: 'assize', name: 'Assize of bread and ale', rank: 2,
    effects: [{ stat: 'work.bakery', mul: 1.25 }, { stat: 'work.brewhouse', mul: 1.25 }, { stat: 'supper', mul: 0.92 }],
    text: 'The right to say what a loaf weighs. It weighs slightly less than it did.',
  },
  murage: {
    id: 'murage', name: 'Murage', rank: 2,
    effects: [{ stat: 'building', mul: 0.75 }, { stat: 'upkeep', mul: 0.75 }],
    text: 'A tax for building a wall, which you may spend on whatever’s nearly a wall. Nobody has asked to see it.',
  },
  quittance: {
    id: 'quittance', name: 'Quittance of toll', rank: 3,
    effects: [{ stat: 'duty', mul: 0.25 }, { stat: 'loads', mul: 1.25 }],
    text: 'Your carts pay next to nothing at any gate in the kingdom. They’ve begun to go through some of them twice.',
  },
  frankpledge: {
    id: 'frankpledge', name: 'View of frankpledge', rank: 3,
    effects: [{ stat: 'work', mul: 1.08 }],
    text: 'Everybody answers for nine of their neighbours. It’s done wonders for punctuality.',
  },
  burgage: {
    id: 'burgage', name: 'Free burgage', rank: 3,
    effects: [{ stat: 'rent', mul: 1.6 }, { stat: 'mood', add: 4 }],
    text: 'Anybody may hold a plot for a rent, and no questions. People elsewhere are paying for ones they’ve never seen.',
  },
};
export const LIBERTY_LIST = Object.values(LIBERTIES);
