import type { CurioDef, CurioSetDef, TipDef } from './types';

/** Odd things heroes leave behind. Each set belongs to a floor and gives a small permanent bonus. */
export const CURIO_SETS: CurioSetDef[] = [
  { id: 'cellar', name: 'Pockets, Emptied', zone: 0, bonus: [{ stat: 'goldGain', pct: 0.08 }], bonusText: 'All income +8%' },
  { id: 'flats', name: 'Grown Attached', zone: 1, bonus: [{ stat: 'fameGain', pct: 0.1 }], bonusText: 'Fame +10%' },
  { id: 'crypt', name: 'Grave Goods', zone: 2, bonus: [{ stat: 'rent', pct: 0.12 }], bonusText: 'Rent +12%' },
  { id: 'boiler', name: 'Slightly Singed', zone: 3, bonus: [{ stat: 'trapDamage', pct: 0.12 }], bonusText: 'Trap damage +12%' },
  { id: 'depths', name: 'From the Deep', zone: 4, bonus: [{ stat: 'deeds', pct: 0.12 }], bonusText: 'Deeds +12%' },
];

export const CURIOS: CurioDef[] = [
  // Cellar
  { id: 'sandwich', set: 'cellar', rarity: 1, name: 'Half a Sandwich', blurb: 'The other half is on the hero.' },
  { id: 'letter', set: 'cellar', rarity: 1, name: 'Unsent Letter to Mum', blurb: '“Dear Mum, it’s going really well.”' },
  { id: 'sock', set: 'cellar', rarity: 1, name: 'A Single Damp Sock', blurb: 'Enchanted, possibly. Damp, definitely.' },
  { id: 'coin', set: 'cellar', rarity: 2, name: 'Lucky Coin', blurb: 'Two tails.' },
  { id: 'map', set: 'cellar', rarity: 2, name: 'Map of a Better Dungeon', blurb: 'It has a café.' },
  { id: 'key', set: 'cellar', rarity: 3, name: 'Key to Something Else', blurb: 'Somewhere, a door is furious.' },
  // Mushroom Flats
  { id: 'jam', set: 'flats', rarity: 1, name: 'Jar of Suspicious Jam', blurb: 'The label says “jam?”.' },
  { id: 'glasses', set: 'flats', rarity: 1, name: 'Somebody’s Reading Glasses', blurb: 'That explains the sign.' },
  { id: 'guide', set: 'flats', rarity: 1, name: 'Mushroom Guide', blurb: 'Blank after page four.' },
  { id: 'dice', set: 'flats', rarity: 2, name: 'Glow-in-the-Dark Dice', blurb: 'Every side is a one. Every side glows.' },
  { id: 'diary', set: 'flats', rarity: 2, name: 'Mossy Diary', blurb: '“Day 3. I think the wall likes me.”' },
  { id: 'tinyhat', set: 'flats', rarity: 3, name: 'A Very Small Hat', blurb: 'Whoever wore this had big plans.' },
  // Crypt
  { id: 'obituary', set: 'crypt', rarity: 1, name: 'Own Obituary (Draft)', blurb: '“Beloved by all” is crossed out and written back in.' },
  { id: 'stake', set: 'crypt', rarity: 1, name: 'Wooden Stake', blurb: 'Medium rare.' },
  { id: 'garlic', set: 'crypt', rarity: 1, name: 'Garlic Bread', blurb: 'Two birds, one loaf.' },
  { id: 'invite', set: 'crypt', rarity: 2, name: 'Wedding Invitation', blurb: '“Plus one (living).”' },
  { id: 'candle', set: 'crypt', rarity: 2, name: 'Candle That Won’t Go Out', blurb: 'We’ve asked. We’ve shouted.' },
  { id: 'rib', set: 'crypt', rarity: 3, name: 'Spare Rib', blurb: 'In case.' },
  // Boiler Room
  { id: 'glove', set: 'boiler', rarity: 1, name: 'Left Oven Glove', blurb: 'The right one had a point.' },
  { id: 'trophy', set: 'boiler', rarity: 1, name: 'Melted Trophy', blurb: '“World’s B”' },
  { id: 'manual', set: 'boiler', rarity: 1, name: 'Instructions, Last Page Only', blurb: '“...and above all, don’t do that.”' },
  { id: 'love', set: 'boiler', rarity: 2, name: 'Singed Love Letter', blurb: '“My heart burns for” and then it’s true.' },
  { id: 'marsh', set: 'boiler', rarity: 2, name: 'Bag of Marshmallows', blurb: 'An optimist. Toasted, like the marshmallows.' },
  { id: 'coal', set: 'boiler', rarity: 3, name: 'Coal, Engraved', blurb: '“To the best dad.” Nobody’s sure if it’s sweet.' },
  // Depths
  { id: 'bottle', set: 'depths', rarity: 1, name: 'Message in a Bottle', blurb: '“Hello? Is this thing on?”' },
  { id: 'novel', set: 'depths', rarity: 1, name: 'Waterlogged Novel', blurb: 'The ending has run.' },
  { id: 'pearl', set: 'depths', rarity: 2, name: 'A Pearl', blurb: 'Or a tooth. Don’t look into it.' },
  { id: 'monocle', set: 'depths', rarity: 2, name: 'Gold Monocle', blurb: 'For people who are only half interested.' },
  { id: 'portrait', set: 'depths', rarity: 2, name: 'Signed Portrait of You', blurb: 'You never sat for this.' },
  { id: 'contract', set: 'depths', rarity: 3, name: 'A Contract With Your Name on It', blurb: 'It’s in your handwriting. It’s dated tomorrow.' },
];

/** One-off hints from Mort. Each shows once, when it becomes useful. `at` is the panel it's about. */
export const TIPS: TipDef[] = [
  { id: 'start', at: 'build', when: { minutes: 0 }, until: { run: 'built', gte: 1 }, text: 'Heroes walk from the lift to the stairs. Put something unpleasant in between.' },
  { id: 'gates', at: 'map', when: { run: 'built.spikes', gte: 1 }, until: { run: 'raids.f1', gte: 1 }, text: 'Now open the gates. They pay to come in. That’s the whole business.' },
  { id: 'pile', at: 'map', when: { run: 'kills', gte: 1 }, text: 'That pile is yours. Tap it before the next party helps themselves.' },
  { id: 'rearm', at: 'map', when: { run: 'trapsFired', gte: 2 }, text: 'Fired traps need resetting. Tap one, or press R for the lot.' },
  { id: 'tenants', at: 'tenants', when: { unlocked: 'tab.tenants' }, until: { run: 'hired', gte: 1 }, text: 'Build a Lair, then pick a lodger. They keep most of what they kill. You get rent.' },
  { id: 'shop', at: 'shop', when: { unlocked: 'tab.shop' }, until: { run: 'sold', gte: 1 }, text: 'Sell them a sword. If it works, you get fame. If it doesn’t, you get the sword.' },
  { id: 'upgrades', at: 'upgrades', when: { unlocked: 'tab.upgrades' }, until: { run: 'upgrades', gte: 1 }, text: 'Permits. I forged the first few, so act natural.' },
  { id: 'buzz', at: 'top', when: { run: 'raids', gte: 8 }, text: 'That dial is Buzz. Too safe is boring, too deadly is just a hole. Aim for the middle.' },
  { id: 'ledger', at: 'ledger', when: { unlocked: 'tab.ledger' }, text: 'The Ledger. I’ve been looking forward to this. Nobody else has.' },
  { id: 'fee', at: 'top', when: { run: 'raids', gte: 18 }, text: 'If the queue is always full, put the price up. If it’s empty, you know what you did.' },
  { id: 'guild', at: 'guild', when: { unlocked: 'tab.guild' }, text: 'Regulars, reviews and contracts are all on the Guild Board. So is Kevin.' },
  { id: 'neighbours', at: 'tenants', when: { run: 'hired', gte: 2 }, text: 'Lodgers who like each other help in fights. Lodgers who don’t write to me about it.' },
  { id: 'deadly', at: 'top', when: { run: 'tooDeadly', gte: 2 }, text: 'We’re killing nearly everyone. Sell potions, add a fountain, or switch a trap off for a bit.' },
  { id: 'safe', at: 'top', when: { run: 'tooSafe', gte: 2 }, text: 'Nobody’s dying. It’s embarrassing. Upgrade a trap or find a meaner lodger.' },
  { id: 'floor2', at: 'build', when: { fame: 14 }, until: { floors: 2 }, text: 'We’re nearly respectable enough for a second floor. The buttons are under Build.' },
  { id: 'lift', at: 'map', when: { floors: 2 }, text: 'Stronger heroes ride the lift further down. Each floor needs its own shop, traps and lodgers.' },
  { id: 'staff', at: 'upgrades', when: { run: 'raids', gte: 14 }, text: 'You can hire people to do all this clicking. Look under Staff.' },
  { id: 'letters', at: 'map', when: { run: 'letters', gte: 1 }, text: 'Letters have deadlines. Ignoring one is also an answer, just not a good one.' },
  { id: 'curio', at: 'collections', when: { run: 'curios', gte: 1 }, text: 'Somebody left something odd behind. I’ve started a box.' },
  { id: 'kevin', at: 'guild', when: { run: 'legendLevel', gte: 20 }, text: 'Kevin’s getting good. One day he’ll reach the bottom, and then we’re out. Dig deeper, earn faster.' },
  { id: 'sellup', at: 'guild', when: { floors: 3 }, text: 'You can sell up early from the Guild Board. You’ll get Deeds, and Deeds last.' },
];
