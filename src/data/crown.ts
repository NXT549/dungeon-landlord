import type { CharterDef, GoodId, LeaseDef, LeaseId, LenderDef, LenderId, PatronDef, PatronId } from './types';

/** What the Crown will let you be, in order. The first came with the lease, and the last is the point. */
export const CHARTERS: readonly CharterDef[] = [
  {
    name: 'Lease', settlers: 0, standing: 0, fee: 0, stalls: 2, seats: 0, wage: 5,
    gives: ['Fourteen hexes and the benefit of the doubt'],
    text: 'You are a tenant. The Crown can have the island back whenever you can’t pay for it.',
  },
  {
    name: 'Village charter', settlers: 14, standing: 0, fee: 200, stalls: 2, seats: 1, wage: 5,
    gives: ['One of three liberties', 'A seat at the Hall, for somebody useful', 'Sheepfolds, weavers, brewhouses and taverns', 'Caravan yards', 'First improvements', 'Loans from Bardolf & Sons'],
    text: 'The right to call it a village, and to be taxed as one.',
  },
  {
    name: 'Market charter', settlers: 26, standing: 25, fee: 800, stalls: 3, seats: 2, wage: 5.5,
    gives: ['One of three liberties', 'A second seat at the Hall', 'Iron mines and smithies', 'Townhouses and a chapel', 'A counting house, and loans from the Goldsmiths', 'A third market stall', 'Second improvements'],
    text: 'The right to hold a market on Thursdays. You’ve been holding one all week, but now it’s legal.',
  },
  {
    name: 'Borough charter', settlers: 42, standing: 40, fee: 2500, stalls: 4, seats: 3, wage: 6,
    gives: ['One of three liberties', 'A third seat at the Hall', 'The right to begin a great work', 'A fourth market stall', 'Bigger contracts'],
    text: 'A mayor, a seal and a set of keys. The keys don’t open anything. They’re ceremonial.',
  },
  {
    name: 'Royal Charter', settlers: 60, standing: 60, fee: 7000, great: true, stalls: 4, seats: 4, wage: 7,
    gives: ['The freehold', 'A fourth seat at the Hall'],
    text: 'The island, outright and for ever. Nobody can put your rent up but you.',
  },
];

export const LENDERS: Record<LenderId, LenderDef> = {
  abbey: {
    id: 'abbey', name: 'The Abbey', upTo: 400, rate: 0.03, term: 6, rank: 0,
    text: 'The brothers don’t charge interest, which would be a sin. They charge a gratitude.',
  },
  bardolf: {
    id: 'bardolf', name: 'Bardolf & Sons', upTo: 1500, rate: 0.05, term: 8, rank: 1,
    text: 'Quick, friendly, and very interested in where you live.',
  },
  goldsmiths: {
    id: 'goldsmiths', name: 'The Goldsmiths', upTo: 5000, rate: 0.04, term: 10, rank: 2, needs: 'counting',
    text: 'They only lend to people who don’t need it. A counting house helps you look like one.',
  },
};
export const LENDER_LIST = Object.values(LENDERS);

export const PATRONS: Record<PatronId, PatronDef> = {
  exchequer: {
    id: 'exchequer', name: 'The Exchequer', wants: ['grain', 'timber', 'stone', 'cloth', 'tools', 'firewood'],
    letters: ['The King requires {goods}. He didn’t say what for, and we didn’t like to ask.', 'Kindly supply {goods}, in triplicate.', 'An audit has found us short of {goods}. Nobody is to be told.'],
    pays: 0.9, counts: 1.4, rival: 'harbour', boon: [{ stat: 'dues', mul: 0.75 }],
    thanks: 'We’ve mislaid some of your paperwork. It was the part with the total on it.',
  },
  castellan: {
    id: 'castellan', name: 'The Castellan', wants: ['stone', 'timber', 'tools', 'ore', 'bread', 'ale'],
    letters: ['We’re under siege, or will be by spring. Send {goods}.', 'The east wall has become the east slope. We need {goods}.', 'The garrison is out of patience. {goods} would help.'],
    pays: 1, counts: 1, boon: [{ stat: 'robbery', mul: 0 }],
    thanks: 'My men will ride with your carts. They’d only be playing cards.',
  },
  abbess: {
    id: 'abbess', name: 'The Abbess', wants: ['fish', 'bread', 'wool', 'cloth', 'firewood', 'flour'],
    letters: ['The sisters ask for {goods}, and will remember you in their prayers either way.', 'It has been a cold year for the poor. Please send {goods}.', 'The Bishop is visiting. He’ll expect {goods}, and he’ll count.'],
    pays: 0.85, counts: 1.25, rival: 'baron', boon: [{ stat: 'illness', mul: 0.6 }, { stat: 'mood', add: 3 }],
    thanks: 'A sister will look in. She has a basket, and a way of making people sit up straight.',
  },
  baron: {
    id: 'baron', name: 'The Baron', wants: ['ale', 'bread', 'fish', 'cloth', 'tools', 'firewood'],
    letters: ['One’s daughter is to be married. One needs {goods}.', 'There is to be a feast. Bring {goods}. You aren’t invited.', 'One has made a bet concerning {goods}. Be quick.'],
    pays: 1.2, counts: 0.6, rival: 'abbess', boon: [{ stat: 'rewards', mul: 1.12 }],
    thanks: 'One has mentioned you. One has mentioned what one paid, too, and now everybody’s embarrassed.',
  },
  harbour: {
    id: 'harbour', name: 'The Harbourmaster', wants: ['timber', 'cloth', 'ale', 'tools', 'grain', 'wool'],
    letters: ['A ship sails with {goods} aboard, or it doesn’t sail.', 'The last supplier sank. We need {goods}.', 'The tide won’t wait for {goods}, but I’ve asked it to.'],
    pays: 1.1, counts: 0.75, rival: 'exchequer', boon: [{ stat: 'road', mul: 0.88 }, { stat: 'duty', mul: 0.7 }],
    thanks: 'Use the short way round. It isn’t on the chart, and nor are you.',
  },
};
export const PATRON_LIST = Object.values(PATRONS);
/** The first letter always asks for something that a colony which has just started can lay hands on. */
export const FIRST_ASKED: readonly GoodId[] = ['timber', 'fish', 'firewood'];

export const LEASES: Record<LeaseId, LeaseDef> = {
  peppercorn: {
    id: 'peppercorn', name: 'Peppercorn lease', marks: 900, dues: 0.5, fees: 0.75, trouble: 0.5,
    effects: [{ stat: 'mood', add: 4 }, { stat: 'wages', add: -0.5 }, { stat: 'trade', mul: 0.9 }],
    text: 'An island nobody else put in for. More money, half the dues, cheaper charters and less trouble. People are easy-going, and so are the merchants.',
  },
  fair: {
    id: 'fair', name: 'Fair lease', marks: 600, dues: 1, fees: 1, trouble: 0.7,
    text: 'The terms everybody gets who doesn’t ask, and the ordinary amount of trouble.',
  },
  hard: {
    id: 'hard', name: 'Hard lease', marks: 400, dues: 2.5, fees: 1.5, trouble: 0.9,
    effects: [{ stat: 'wages', add: 0.5 }, { stat: 'visits', mul: 1.5 }],
    text: 'The island everybody wants. Less money, dearer charters, more than twice the dues and trouble most seasons. Caravans keep calling, and people know what they’re worth.',
  },
};
export const LEASE_LIST = Object.values(LEASES);
