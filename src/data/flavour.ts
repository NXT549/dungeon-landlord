/** Names, log lines and review text. Pure flavour: nothing here changes a number. */

export const FIRST_NAMES = [
  'Doris', 'Martin', 'Percival', 'Anne', 'Gareth', 'Beatrix', 'Humbert', 'Sandra', 'Osric', 'Mildred', 'Wilf', 'Agnes', 'Tarquin', 'Joan',
  'Barnaby', 'Ethel', 'Roland', 'Pru', 'Dunstan', 'Maud', 'Cedric', 'Hilda', 'Fergus', 'Norma', 'Alaric', 'Bridget', 'Clement', 'Gretchen',
  'Hugo', 'Ingrid', 'Jasper', 'Kitty', 'Leofric', 'Mabel', 'Neville', 'Olga', 'Phineas', 'Quentin', 'Rosalind', 'Steve', 'Thora', 'Ulric',
  'Verity', 'Walter', 'Winifred', 'Yorick', 'Zelda-May', 'Bernard', 'Constance', 'Derek', 'Edith', 'Franklin', 'Gwen', 'Horatio', 'Iris', 'Jocelyn',
];

export const EPITHETS = [
  'the Unready', 'the Punctual', 'the Damp', 'the Bold', 'the Fairly Bold', 'the Lactose Intolerant', 'the Overdressed', 'the Seventh',
  'the Loud', 'the Reasonable', 'the Uninsured', 'the Brave (Self-Described)', 'the Moist', 'the Optimist', 'the Second Cousin', 'the Tall-ish',
  'the Easily Led', 'the Well-Meaning', 'the Barely Qualified', 'the Unpaid', 'the Recently Divorced', 'the Untested', 'the Gluten-Free',
  'the Late', 'the Early', 'the Confident', 'the Wrong', 'the Near-Sighted', 'the Beige', 'the Adequate', 'the Allegedly Great', 'the Replacement',
  'of the North', 'of the Other North', 'of Nowhere in Particular', 'of Lower Dribbling', 'of Much Wailing', 'of Upper Sock', 'of Little Hope',
  'Two-Swords', 'One-Boot', 'Half-Pint', 'Strongarm', 'Slightly-Less-Strongarm', 'Ironfoot', 'Softhands', 'Goosefeather', 'Nettlebed', 'Crumpet',
];

export const ROYAL_NAMES = ['Prince Alfonse the Ninth', 'Princess Philippa', 'The Duke of Somewhere', 'Lady Arabella Quince', 'The Margrave of Wend', 'Prince Rupert (Spare)'];

export const INSPECTOR_NAMES = ['Inspector Pratt', 'Inspector Mimsy', 'Inspector Ledbetter', 'Inspector Crabbe', 'Inspector Tuttle'];

/** There is always a Kevin. */
export const KEVINS = [
  'Kevin', 'Kevin (No Relation)', 'Another Kevin', 'Kevin the Younger', 'Kevin Who Isn’t That Kevin', 'Kevin Again', 'Kevin, Regrettably', 'Kevin, Son of Kevin',
];

/** `{k}` is the name this run's Kevin goes by. */
export const KEVIN_TITLES: { at: number; title: string }[] = [
  { at: 1, title: '{k}, 14, brought his own lunch' },
  { at: 5, title: '{k} from the farm' },
  { at: 10, title: '{k} the Keen' },
  { at: 16, title: '{k} the Capable' },
  { at: 23, title: 'Sir {k}' },
  { at: 30, title: '{k} the Bold' },
  { at: 37, title: '{k} Dungeonsbane' },
  { at: 45, title: '{k}, the Legend' },
  { at: 60, title: '{k}, Twice the Legend' },
];

export const DUNGEON_NAMES = [
  'Grimhollow Court', 'The Dripping Arms', 'Shady Acres', 'Dreadnought House', 'Lower Doom Mansions', 'The Gallows View', 'Mildew Heights',
  'Wraith Gardens', 'Ossuary Place', 'The Sunken Lodge', 'Perilous Point', 'Cold Comfort Towers', 'Bleakstone Rise', 'Hangman’s Mews',
];

/** `{h}` hero, `{t}` tenant, `{w}` floor code. */
export const DEATH_BY_TRAP: Record<string, string[]> = {
  spikes: ['{h} found the Spike Pit.', '{h} looked before leaping, then leapt.', '{h} is now part of the Spike Pit.'],
  darts: ['{h} argued with the Dart Wall and lost on points.', '{h} has been comprehensively punctured.', '{h} took it personally, four times.'],
  glue: ['{h} couldn’t leave. Ever.', '{h} is stuck here in every sense.'],
  blade: ['{h} was halved by a Swinging Blade. Both halves paid full price.', '{h} zigged.', '{h} met the Blade on its way back.'],
  spores: ['{h} took a deep, brave breath.', '{h} is now mostly mushroom.', '{h} inhaled. Bold.'],
  mirror: ['{h} saw themselves and died of it.', '{h} lost a staring contest with {h}.'],
  boulder: ['{h} is flat now.', '{h} tried to outrun a boulder in a corridor.', 'The boulder sends its regards to {h}.'],
  flames: ['{h} was served well done.', '{h} went up like a rumour.', '{h} is available in ash.'],
  flood: ['{h} had never learned to swim, in plate.', '{h} met the eel.', '{h} has gone out with the tide.'],
  revolving: ['{h} went round once too often.', '{h} left in all directions.'],
};

export const DEATH_BY_TENANT = [
  '{t} finished off {h} and wiped their feet.', '{h} knocked on the wrong door. {t} answered.', '{t} and {h} had a frank exchange of views.',
  '{h} did not care for {t}’s tone, briefly.', '{t} has {h}’s boots now.', '{h} was shown out by {t}. Not all at once.',
  '{t} asked {h} to keep the noise down.', '{h} discovered {t} was home.', '{t} made an example of {h}. A messy one.',
];

export const DEATH_BY_POISON = ['{h} said they felt fine.', '{h} walked it off, then didn’t.', '{h} succumbed to a lingering sense of poison.'];

export const REGULAR_DEATH = [
  'A moment’s silence for {h}, who came {n} times. It’s what they would have paid for.',
  '{h} is gone after {n} visits. Mort has sent flowers, and an invoice.',
  'We’ve lost {h}. {n} visits. Their loyalty card was nearly full.',
];

export const STOLEN = ['{h} pocketed {g} you hadn’t collected.', 'Uncollected takings: {g}. Collected by: {h}.', '{h} found {g} on the floor and didn’t hand it in.'];

export const TALES = {
  trap: ['Last owner: {h}. Found in the {f}, with {h}.', '{h} had it when the {f} went off.', 'Recovered from the {f}. Rinsed.'],
  tenant: ['Last owner: {h}. {t} said they were finished with it.', 'Taken back from {t}, who had taken it from {h}.', '{h} put up a fight with it. Not a long one.'],
  poison: ['{h} dropped it when the poison caught up.', 'Found beside {h}, who looked surprised.'],
};

/** Names for gear that keeps losing its owners. `{i}` is the plain item name. */
export const NICKNAMES = [
  'Widowmaker', 'Old Regret', 'The {i} of Last Resort', 'Goodbye, Norman', 'Second-to-None (Nobody’s Left)', 'The Hand-Me-Down', 'Unlucky {i}',
  'The Closer', 'Nan’s {i}', 'Everybody’s {i}', 'The Returning {i}', 'Boomerang', 'Previous Owner Unknown', 'The Landlord’s Friend', 'Sorry Again',
  'The {i} That Waited', 'Serial {i}', 'Last Thursday', 'Not Again',
];

/** Plain words for nicknames: "Nan's Sword" reads better than "Nan's Pre-Rusted Sword". */
export const SHORT_NAMES: Record<string, string> = {
  sword: 'Sword', axe: 'Axe', halberd: 'Halberd', flamer: 'Sword', harpoon: 'Harpoon', finalnotice: 'Blade', saucepan: 'Saucepan',
  jerkin: 'Jerkin', chainmail: 'Vest', fireplate: 'Plate', diving: 'Suit', dragonscale: 'Scales', foot: 'Foot', ring: 'Ring', amulet: 'Amulet',
};

export const TENANT_LEFT = [
  '{t} has moved out. They left a note, and a stain.', '{t} handed back the key. And a hand.', '{t} has gone to stay with a cousin. They didn’t look back, and they have eyes there.',
];
export const TENANT_EVICTED = ['{t} has been evicted. The door was slammed, then taken.', '{t} has been asked to leave and took it well, along with the curtains.'];
export const TENANT_IN = ['{t} has moved in. First complaint received.', '{t} has moved in and is already measuring the walls.', 'Welcome {t}. Please stop licking the door.'];
export const TENANT_NOTICE = ['{t} has handed in their notice. Cheer them up, or lose them.', '{t} is packing. Loudly.'];

export const HERO_SAYS = {
  enter: ['Smells authentic.', 'Is there a guided tour?', 'I’ve read about this place!', 'Stay close. I forgot the map.', 'After you.', 'I left the oven on.'],
  trap: ['Ow.', 'That was signposted?', 'Every time!', 'I’m fine. I’m FINE.', 'Who puts that there?'],
  loot: ['Ooh!', 'Finders keepers.', 'For my collection.', 'This can’t be a trap.', 'Mine!'],
  flee: ['Nope!', 'I have a dinner thing!', 'RUN!', 'We’ll come back!', 'Every hero for themselves!'],
  shop: ['Is this new?', 'Do you take heirlooms?', 'Lovely stain on this one.', 'I’ll wear it out.'],
  win: ['Too easy!', 'Did you see me?', 'Put that in a song.', 'Next!'],
  kevin: ['Hello, mister!', 'I brought sandwiches.', 'Mum says hi.', 'I’ve been practising!', 'This time!'],
};

export interface ReviewLine {
  text: string;
  /** Lowest and highest star rating it suits. */
  stars: [number, number];
}

/**
 * Reviews by topic. The topic is whichever factor moved the rating most, so the joke is also true.
 * `{f}` last scary fixture or tenant, `{w}` floor name, `{d}` a fallen friend, `{c}` the hero's class.
 */
export const REVIEWS: Record<string, { hint: string; lines: ReviewLine[] }> = {
  tame: {
    hint: 'Too easy. Upgrade traps or find a stronger tenant.',
    lines: [
      { stars: [1, 3], text: 'Walked in, walked out. My nan’s hallway is scarier and she has a rug.' },
      { stars: [1, 3], text: 'A pleasant stroll. I was told there would be peril.' },
      { stars: [1, 3], text: 'Took my children. They asked if we could go somewhere dangerous.' },
      { stars: [2, 4], text: 'Very safe! I don’t mean that as a compliment.' },
      { stars: [1, 3], text: 'One goblin said “boo”. I said “boo” back. We left it there.' },
      { stars: [2, 4], text: 'Nice enough. Nobody tried to eat me, which felt personal.' },
    ],
  },
  scare: {
    hint: 'They loved the near miss. This is the sweet spot.',
    lines: [
      { stars: [4, 5], text: 'Nearly died twice. Cannot recommend it enough.' },
      { stars: [4, 5], text: 'Saw my whole life flash before me. Better here than when I lived it.' },
      { stars: [3, 5], text: 'The {f} is a work of art. I have some of it in my leg.' },
      { stars: [4, 5], text: 'Left with one boot and no regrets.' },
      { stars: [4, 5], text: 'Screamed so loudly I met the neighbours. 10/10, would scream again.' },
      { stars: [3, 5], text: 'Doctor says it’ll grow back. Booked for Tuesday.' },
    ],
  },
  loot: {
    hint: 'Treasure makes survivors happy. Keep the chests full.',
    lines: [
      { stars: [4, 5], text: 'Found a chest. Nobody stopped me. Is the owner all right?' },
      { stars: [3, 5], text: 'Came home richer than I left. My spouse has stopped asking questions.' },
      { stars: [4, 5], text: 'The treasure was real! Last place it was painted on.' },
      { stars: [3, 5], text: 'Great value. The trip has paid for the trip, and for the leg.' },
    ],
  },
  noloot: {
    hint: 'Nothing to take home. Add or refill some treasure.',
    lines: [
      { stars: [1, 3], text: 'No treasure. I checked. I checked the goblin.' },
      { stars: [1, 3], text: 'Paid to get in and left with a rash. The rash was free.' },
      { stars: [2, 3], text: 'An empty chest is not “minimalism”.' },
      { stars: [1, 3], text: 'Came for gold. Went home with a pamphlet.' },
    ],
  },
  empty: {
    hint: 'Too many empty rooms. Fill them with something.',
    lines: [
      { stars: [1, 3], text: 'Mostly corridor. If you love corridors, five stars.' },
      { stars: [1, 3], text: 'Spent ten minutes in an empty room thinking about my choices.' },
      { stars: [2, 3], text: 'Lots of potential. Potential isn’t furniture.' },
      { stars: [1, 3], text: 'It echoes. I said hello and it was the best chat I had all day.' },
    ],
  },
  variety: {
    hint: 'They liked the mix of rooms.',
    lines: [
      { stars: [4, 5], text: 'A bit of everything! Spikes, shopping, a nice sit down, terror.' },
      { stars: [3, 5], text: 'Each room was a new and different mistake.' },
      { stars: [4, 5], text: 'Never knew what was coming next. Neither did {f}.' },
    ],
  },
  samey: {
    hint: 'Every room felt the same. Mix up traps, tenants and amenities.',
    lines: [
      { stars: [1, 3], text: 'If you’ve seen one {f}, you’ve seen this dungeon.' },
      { stars: [1, 3], text: 'Room one: {f}. Room two: guess.' },
      { stars: [2, 3], text: 'Feels like they bought one idea in bulk.' },
    ],
  },
  friends: {
    hint: 'Losing friends costs stars. Potions and fountains keep parties together.',
    lines: [
      { stars: [1, 3], text: 'Lost {d}. Staff were helpful but couldn’t say where the rest of {d} was.' },
      { stars: [2, 4], text: 'Friendly goblins, great atmosphere. Lost {d}.' },
      { stars: [1, 3], text: 'Went in as a group booking. Left as an individual.' },
      { stars: [1, 3], text: 'Asked for a refund on {d}’s ticket. Was told {d} was still using it.' },
      { stars: [2, 4], text: '{d} would have loved it, and for a moment did.' },
    ],
  },
  dear: {
    hint: 'The shop felt like a rip-off. Lower the markup.',
    lines: [
      { stars: [1, 3], text: 'The scariest thing in there is the price of a potion.' },
      { stars: [1, 3], text: 'Was robbed twice, once by a goblin. The goblin was cheaper.' },
      { stars: [2, 3], text: 'Sword was second-hand and so was the hand.' },
    ],
  },
  service: {
    hint: 'Amenities and fair prices are paying off.',
    lines: [
      { stars: [4, 5], text: 'Lovely little shop. Bought a sword from a man who looked familiar with it.' },
      { stars: [3, 5], text: 'A fountain AND a chair. You don’t get that at the bigger dungeons.' },
      { stars: [4, 5], text: 'Reasonable prices, clean-ish floors, courteous screaming.' },
    ],
  },
  queue: {
    hint: 'They waited too long. Open the gates sooner, or let more parties in at once.',
    lines: [
      { stars: [1, 3], text: 'Queued for so long that I levelled up.' },
      { stars: [1, 3], text: 'The queue has a queue. I grew up in it.' },
      { stars: [2, 4], text: 'Great dungeon once you’re in. I have grandchildren now.' },
    ],
  },
  toll: {
    hint: 'The Toll Gate annoys people. It may still be worth it.',
    lines: [
      { stars: [1, 3], text: 'Paid to get in, then paid to get further in. I’m told leaving is extra.' },
      { stars: [1, 3], text: 'There is a toll gate. Indoors. Think about that.' },
    ],
  },
  fled: {
    hint: 'They ran. A little less danger, or a potion, and they’d have stayed longer.',
    lines: [
      { stars: [1, 3], text: 'Ran the whole way out. Great cardio. Would not return for the rest.' },
      { stars: [1, 3], text: 'Two stars: one for {f}, one for the exit.' },
      { stars: [1, 2], text: 'I’m not saying I was scared. I’m saying I was fast.' },
      { stars: [1, 3], text: 'Left early to beat the traffic. The traffic was {f}.' },
    ],
  },
  plain: {
    hint: 'A solid visit.',
    lines: [
      { stars: [3, 4], text: 'It’s a dungeon. It does what it says on the skull.' },
      { stars: [3, 4], text: 'Fine. I’ve been to worse. I’ve been to {w} on a Monday.' },
      { stars: [3, 5], text: 'Would come again. Will probably have to, I left my shield.' },
    ],
  },
};

export const RESULT_QUIPS = {
  wipe: ['Nobody left to complain.', 'A clean sweep. The Janitor disagrees.', 'They’re all regulars now, in a sense.'],
  out: ['They’ll tell everyone.', 'Waved cheerfully on the way out.', 'Left a tip. It was “watch out”.'],
  fled: ['The door is still swinging.', 'They left a shoe.', 'They did not stop for a mug.'],
  walkout: ['{n} gave up on the queue and went to the pub.', 'A party of {n} left the queue. They’d packed lunch and eaten it.'],
};
