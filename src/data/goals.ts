import type { GoalDef } from './types';

/** One at a time, in order. Each is something worth doing anyway. */
export const GOALS: readonly GoalDef[] = [
  { id: 'food', title: 'Find something to eat', hint: 'There are 12 days of food in the store. A fishery beside the water feeds eight, starting straight away.', done: { built: 'fishery' }, reward: 30, page: 'build' },
  { id: 'farm', title: 'Plant something', hint: 'Fish won’t feed a village. A farm on good soil gives grain from spring to autumn.', done: { built: 'farm' }, reward: 30, page: 'build' },
  { id: 'beds', title: 'Make up some beds', hint: 'Nobody new comes without a bed to come to, or stays long without a job. Build another cottage.', done: { built: 'cottage', n: 2 }, reward: 30, page: 'build' },
  { id: 'sale', title: 'Sell something', hint: 'The merchants will take whatever you have too much of. Sell a little at a time: every sale brings the price down.', done: { count: 'sales', n: 1 }, reward: 20, page: 'trade' },
  { id: 'square', title: 'Open a market', hint: 'A market square more than doubles what the merchants will take, and brings caravans from other towns.', done: { built: 'market' }, reward: 50, page: 'build' },
  { id: 'stall', title: 'Let a stall', hint: 'A guild pays you rent for a stall and brings more trade in its own goods. Choose the one whose goods you sell.', done: { count: 'stalls', n: 1 }, reward: 30, page: 'trade' },
  { id: 'orders', title: 'Leave instructions', hint: 'Work stops when the stores are full. Open a good on the Trade page and say how many to keep: the storekeeper sells the rest at noon, unless the price is insulting.', done: { count: 'orders', n: 1 }, reward: 30, page: 'trade' },
  { id: 'stone', title: 'Cut some stone', hint: 'A mill, a bakery and a well all want stone, and a quarry finds work for three. Put it in the hills, away from anybody’s bedroom window.', done: { built: 'quarry' }, reward: 40, page: 'build' },
  { id: 'fuel', title: 'Lay in firewood', hint: 'In winter each settler burns nearly one a night. Get 80 in the store while it’s cheap, or tell a woodcutter to chop some.', done: { stock: 'firewood', n: 80 }, reward: 40, page: 'trade' },
  { id: 'bread', title: 'Bake 50 loaves', hint: 'Farm, mill, bakery. Bread takes more building than fish, and feeds far more people.', done: { made: 'bread', n: 50 }, reward: 80, page: 'build' },
  { id: 'order', title: 'Do the Crown a favour', hint: 'Contracts pay well over the market price. Take one you can fill, and mind the date on it.', done: { count: 'kept', n: 1 }, reward: 60, page: 'crown' },
  { id: 'land', title: 'Buy some land', hint: 'Fourteen hexes fill up. Press any land that touches yours, outside the red line, and the Crown will name a price. It goes up every time you ask.', done: { count: 'deeds', n: 1 }, reward: 40, page: 'build' },
  { id: 'village', title: 'Become a village', hint: 'Fourteen settlers and {fee} marks buys a village charter, and that opens the wool trade. Beds and work bring settlers, so build both.', done: { rank: 1 }, reward: 80, page: 'crown' },
  { id: 'winter', title: 'See out a winter', hint: 'Firewood, food and a little credit. Everything gets easier in spring, including being optimistic.', done: { season: 4 }, reward: 80, page: 'people' },
  { id: 'better', title: 'Improve something', hint: 'With a village charter a workplace can be made better: room for another hand, and a little more out of everybody in it. Press one on the board.', done: { count: 'improved', n: 1 }, reward: 60, page: 'build' },
  { id: 'caravan', title: 'Send a caravan', hint: 'What’s cheap here is dear somewhere. A caravan yard will take it there and bring back what isn’t.', done: { count: 'caravans', n: 1 }, reward: 80, page: 'trade' },
  { id: 'cloth', title: 'Weave 20 cloths', hint: 'Sheepfold, then weaver. Cloth is light, dear, and wanted in Merrowport.', done: { made: 'cloth', n: 20 }, reward: 100, page: 'build' },
  { id: 'tavern', title: 'Open a tavern', hint: 'A brewhouse, and a tavern near the houses. People are happier with somewhere to go, and their wages come back to you by the jug.', done: { built: 'tavern' }, reward: 100, page: 'build' },
  { id: 'town', title: 'Become a market town', hint: 'Twenty-six settlers, 25 standing and {fee} marks. Contracts bring standing, and new workplaces bring settlers. Merchants only want so much of anything, so keep starting new trades.', done: { rank: 2 }, reward: 200, page: 'crown' },
  { id: 'tools', title: 'Forge 20 tools', hint: 'A mine in the mountain, which you may have to buy your way to, and a smithy. Tools are the dearest thing you can make.', done: { made: 'tools', n: 20 }, reward: 200, page: 'build' },
  { id: 'borough', title: 'Become a borough', hint: 'Forty-two settlers, 40 standing and {fee} marks. A townhouse sleeps eight. Everybody in it wants work, so look at what each trade clears in a day before adding to it.', done: { rank: 3 }, reward: 400, page: 'crown' },
  { id: 'freehold', title: 'Buy the freehold', hint: 'Sixty settlers, 60 standing and {fee} marks, and the island is yours. Save up: a second caravan and fewer building sites will get you there sooner than a bigger village.', done: { rank: 4 }, reward: 0, page: 'crown' },
];
