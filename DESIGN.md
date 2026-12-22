# Dungeon Landlord: design

An idle tycoon that starts as one ale tap and ends as the whole map. Full game: about 8 to 10 hours
of play. The numbers below are printed from `src/data`; where this and the data disagree, the data
is right.

What's finished, limited or proposed is in [ROADMAP.md](ROADMAP.md); what changed is in [CHANGELOG.md](CHANGELOG.md).

## Pillars

1. **Grindy, then not.** Tapping by hand gives way to managers, managers to stewards, and each reign
   runs through the last one far faster.
2. **One loop.** Buy, automate, hit a milestone, open the next thing. Every system feeds that.
3. **Always a next step.** Mort's list names one goal at a time, and in the first half hour something
   can be bought every minute or so.
4. **Deadpan.** It's property management. The monsters are staff.

## The loop

Tap a bar to fill it and be paid. Buy more of a business to be paid more. Hire its manager and it
runs itself. Owned counts of 10, 25, 50, 100 (then every 50) are
milestones that alternately multiply speed by 2 and pay by 2. Getting every business in a
district to the same milestone multiplies the whole district by 2. A steward (offered once a whole
district is staffed) buys levels costing under 10% of your gold. Once you've taken 12 regions, all the
stewards together spend at most a third of what comes in, so there's something left to save for the next.

The next level costs `first × growth^owned`. A business pays `revenue × owned × multipliers` each cycle.

## Pacing

Targets, and what the balance bot (`npm run sim`) does on seed 1:

| Milestone | Target | Bot |
| --- | --- | --- |
| First manager | about 3 min | 1 min |
| Town opens | about 12 min | 12 min |
| Guild opens | about 25 min | 25 min |
| Dungeon opens | about 40 min | 37 min |
| Rivals notice you | about 60 min | 54 min |
| War opens | about 90 min | 1 h 27 |
| Abdication worth doing | about 2 h | 1 h 47 |
| Longest wait to buy something, first 30 min | under 90 s | 73 s |
| Whole map held | 8 to 10 h, 5th to 7th reign | 8 h 16, 6th reign |

The bot's reigns lasted 2 h 19, 89 min, 56 min, 40 min, 2 h 02 and then 48 min for the last. They got to 14, 16, 19,
20, 22 and all 23 regions beyond home. It abdicates when the map has stopped growing for 20 minutes (or after 3 hours)
and doing so would at least double its Crowns. Seeds 3, 7 and 11 also won in the 6th reign, at 8 h 57, 8 h 38 and
8 h 51. The last region took about 30 minutes on all four. It never sleeps and taps once a second, so a person's times
will differ. `tests/unit/wholegame.test.ts` fails if the length leaves the target.

## Businesses

### The Leaky Flagon (Inn)

| Business | First | Cost × | Pays | Every | Opens at earned | Manager |
| --- | --- | --- | --- | --- | --- | --- |
| Ale Tap | 8 | 1.14 | 1 | 1 s | start | Brenda, 500 |
| Stew Pot | 200 | 1.15 | 12 | 4 s | 80 | Gorm, 8.00K |
| Guest Rooms | 6.00K | 1.16 | 450 | 9 s | 2.50K | Mildred, 150K |
| Minstrel Stage | 180K | 1.17 | 11.0K | 18 s | 40.0K | Pip, 2.20M |

Steward: Wilbur, 40.0M.

### Flagon’s End (Town)

| Business | First | Cost × | Pays | Every | Opens at earned | Manager | Inn boost, each |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Market Stalls | 2.00M | 1.13 | 90.0K | 6 s | 5.00M | Nettie, 20.0M | Stew Pot +4% |
| Smithy | 9.00M | 1.14 | 550K | 10 s | 20.0M | Bram, 100M | Ale Tap +4% |
| Apothecary | 80.0M | 1.15 | 4.50M | 15 s | 150M | Sister Fennel, 900M | Guest Rooms +4% |
| Bank | 700M | 1.16 | 130M | 24 s | 900M | Ignatius, 12.0B | whole inn +2% |

Steward: Alderman Puce, 15.0B.

### The Adventurers’ Guild (Guild)

| Business | First | Cost × | Pays | Every | Opens at earned | Manager | Might each |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Knights | 1.00B | 1.13 | 150M | 8 s | 2.00B | Sir Dudley, 20.0B | 1 |
| Rogues | 25.0B | 1.14 | 3.00B | 12 s | 30.0B | Vix, 300B | 5 |
| Clerics | 400B | 1.15 | 50.0B | 18 s | 300B | Brother Ambrose, 5.00T | 25 |
| Wizards | 6.00T | 1.16 | 700B | 26 s | 3.00T | Magister Yew, 80.0T | 125 |
| Paladins (perk) | 80.0T | 1.16 | 9.00T | 32 s | 30.0T | Dame Honor, 1.00Qa | 600 |
| Dragon Slayers (perk) | 20.0Qa | 1.17 | 3.00Qa | 40 s | 30.0Qa | Old Scorch, 300Qa | 3.00K |

Steward: Old Magda, 20.0T.

### The Dungeon (Dungeon)

| Business | First | Cost × | Pays | Every | Opens at earned | Manager | Contract Might | First trap |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| The Cellar | 100B | 1.14 | 12.0B | 10 s | 900B | Snib (all floors) | 20 | 4.00T |
| Mushroom Flats | 6.00T | 1.15 | 150B | 18 s | 8.00T | Snib (all floors) | 100 | 240T |
| The Crypt | 300T | 1.16 | 2.00T | 30 s | 80.0T | Snib (all floors) | 500 | 12.0Qa |
| The Boiler Room | 3.00Qa | 1.17 | 60.0T | 45 s | 1.50Qa | Snib (all floors) | 2.50K | 120Qa |
| The Waterfront | 100Qa | 1.18 | 1.20Qa | 65 s | 30.0Qa | Snib (all floors) | 10.0K | 4.00Qi |
| The Penthouse | 4.00Qi | 1.19 | 30.0Qa | 90 s | 700Qa | Snib (all floors) | 40.0K | 160Qi |



## The dungeon and quest board

A floor's bar only fills while a quest is posted on it. You start with one quest at a time and gain
one at 6, 30, 90, 220, 500 Renown.

- **Public quest:** earns Renown, raises inn pay while it runs, and leaves gear behind that raises
  Smithy pay (up to 200 pieces, 0.5% each).
- **Guild contract:** pays 3×, but ties up that floor's Might until recalled.
- **Traps:** each level adds 25% to its floor.
- Snib (600B) reposts quests, so floors run themselves.

| Bounty | Gold kept | Renown | Crowd |
| --- | --- | --- | --- |
| Stingy | 100% | ×0.3 | ×0.5 |
| Fair | 80% | ×1 | ×1 |
| Lavish | 50% | ×3 | ×2 |

## Rivals

They notice you at 20.0Qa earned. You can only deal with a region that borders yours. The
price is `2.00Qa × 3.5^(regions taken)`, times the rival's markup; after 8 regions each
one multiplies it by 10 instead. Every region held multiplies all pay by 1.3, its terrain adds
its own bonus, and taking all of a rival's regions multiplies all pay by 2.

| Rival | Leader | Regions | Price × | Strength × | Price war first | Needs |
| --- | --- | --- | --- | --- | --- | --- |
| Gilded Goose Company | Mother Plumage | 4 | 2 | 0.7 | no |  |
| Oddwick Holdings | Baron Oddwick | 4 | 1 | 1 | 25% of the price, 45 s |  |
| Iron Ladle Guild | Big Hilde | 4 | 0.6 | 1.6 | 50% of the price, 120 s |  |
| The Night Market | Nobody, officially | 5 | 1 | 1.4 | 30% of the price, 60 s | 250 Renown |
| Heroes’ Union | Kevin | 6 | 1.5 | 2.2 | 100% of the price, 180 s | 25.0K Might |

| Terrain | Holding one | Regions |
| --- | --- | --- |
| meadow | The town earns 50% more. | Oddwick, Tollbridge, Banner Downs |
| farm | The inn earns double. | Butterby, Henfield, Valour |
| forest | The dungeon earns 50% more. | Gloomwood, Murmurwood, Sable Hollow |
| mountain | The Smithy earns triple. | Anvil Pass, Cinder Deep, Highkeep |
| hills | The guild earns 50% more. | Pennyworth, Ladleford, The Old Crown |
| marsh | The Apothecary earns triple. | Pondside, Lanternmarsh |
| coast | The Bank earns double. | Saltlick Quay, Duskport, Eel Harbour, Glory Coast |
| snow | Businesses cost 5% less. | Frostgate, Whitefell |

## War

Opens at 10.0Qi earned. Send some of your free Might at a bordering region with a tactic:
**Charge** beats sneak, **Sneak** beats siege, **Siege** beats charge.

- Defence is `8.00K × 1.2^taken` (×1.4 past 8), times the rival's strength.
- The winning tactic counts ×1.5. Odds are `a^3 / (a^3 + d^3)`, shown before you commit. Scouts
  are right 70% of the time.
- A march costs 10% of the buyout price and lasts 30 to 90 s. 20% of a winning army
  comes back hurt, 50% of a beaten one; Might heals over a few minutes.
- Raids come every 10 minutes or so, faster the more you've attacked (never under 3), with
  90 s warning. Defending your own ground counts ×1.2. Marshal Brunhild (20.0Qi) gives the orders for you.
- Home can't be taken, nobody raids while you're away, and you can't go bankrupt.

## Abdication

A reign is worth `14 × (earned / 10.0Sx)^0.25` Crowns, and you can abdicate from 20
(about 41.6Sx earned). Everything goes except Crowns, perks, achievements and counters.
Each Crown ever earned adds 0.5% to all pay, spent or not.

| Perk | Crowns | Gives | Needs |
| --- | --- | --- | --- |
| A Full Purse | 5 | Start each reign with 1M gold. |  |
| The Staff Stay On | 10 | Start with all four inn managers. |  |
| Night Watch | 15 | The businesses earn 80% while you’re away, not 60%. |  |
| The Long Nap | 25 | Time away counts for 24 hours, not 8. |  |
| Paladins | 30 | A new class joins the guild, worth a great deal of Might. |  |
| The Town Remembers | 40 | Start with all four town managers. | The Staff Stay On |
| A Foothold | 60 | Start each reign already holding Pondside and Butterby. |  |
| Snib for Life | 80 | Start with the quest clerk. |  |
| Old Comrades | 100 | Start with all the guild’s managers. | The Town Remembers |
| Old Money | 200 | Everything earns triple. |  |
| Veterans | 150 | The guild’s Might counts for half as much again. |  |
| Dragon Slayers | 200 | A second new class, worth more Might still. | Paladins |
| A Name That Haggles | 500 | Regions and campaigns cost half. |  |
| Dynasty | 1,200 | Everything earns five times as much. | Old Money |
| Living Legends | 1,800 | The guild’s Might counts double. | Veterans |

Holding all 24 regions at once is the ending ("Crowned"). Play can continue.

## Achievements

Kept across reigns, each adding 2% to all pay.

| Achievement | How |
| --- | --- |
| Delegation | Hire your first manager. |
| Repetitive Strain | Tap 1,000 times, all told. |
| Middle Management | Hire a steward. |
| Paperwork | Hire the quest clerk. |
| A Lot of Taps | Own 500 Ale Taps. |
| Word Gets Round | Reach 500 Renown in one reign. |
| Top Floor | Open the penthouse. |
| A Proper Army | Muster 100,000 Might. |
| Friendly Takeover | Hold a region that used to be somebody else’s. |
| Out of Business | Take every region a rival has. |
| Hostile Takeover | Win ten attacks, all told. |
| Not Today | See off ten raids, all told. |
| Chain of Command | Hire a marshal. |
| Early Retirement | Abdicate. |
| Serial Retiree | Abdicate three times. |
| Hat Collection | Earn 1,000 Crowns, all told. |
| Landlord of All | Hold the whole map at once. |

## Improvements

44 one-off upgrades, bought again each reign.

| Upgrade | Where | Cost | Does |
| --- | --- | --- | --- |
| Elbow Grease | inn | 120 | Tapping a bar pushes it twice as far. |
| Bigger Tankards | inn | 1.20K | Ale Taps earn double. |
| Actual Meat | inn | 12.0K | Stew Pots earn double. |
| A New Sign | inn | 100K | The whole inn earns double. |
| Less Water in It | inn | 60.0K | Ale Taps earn triple. |
| Sheets | inn | 180K | Guest Rooms earn double. |
| A Second Ladle | inn | 700K | Stew Pots earn double. |
| Both Hands | inn | 150K | Tapping a bar pushes it twice as far again. |
| A Tuned Lute | inn | 2.50M | The Minstrel Stage earns double. |
| A Second Storey | inn | 25.0M | The whole inn earns double. |
| One Rat per Bed | inn | 9.00M | Guest Rooms earn double. |
| A Second Song | inn | 400M | The Minstrel Stage earns double. |
| Mildly Famous | inn | 1.50B | The whole inn earns double. |
| Brass Pumps | inn | 900M | Ale Taps earn double again. |
| The Bigger Cauldron | inn | 5.00B | Stew Pots earn double again. |
| Pillows | inn | 20.0B | Guest Rooms earn double again. |
| Encores | inn | 80.0B | The Minstrel Stage earns double again. |
| A Coaching Stop | inn | 250B | The whole inn earns double. |
| An Actual Licence | inn | 2.00T | The whole inn earns double. |
| Striped Awnings | town | 25.0M | Market Stalls earn double. |
| Working Bellows | town | 80.0M | The Smithy earns double. |
| Clean Jars | town | 600M | The Apothecary earns double. |
| Honest Scales | town | 600M | Market Stalls earn triple. |
| A Vault Door | town | 6.00B | The Bank earns double. |
| An Apprentice | town | 2.00B | The Smithy earns triple. |
| A Town Charter | town | 15.0B | The whole town earns double. |
| Premium Leeches | town | 25.0B | The Apothecary earns triple. |
| Compound Interest | town | 120B | The Bank earns double. |
| Town Walls | town | 500B | The whole town earns double. |
| Whetstones | guild | 12.0B | Knights earn double. |
| Company Lockpicks | guild | 200B | Rogues earn double. |
| Better Candles | guild | 3.00T | Clerics earn double. |
| Pointier Hats | guild | 50.0T | Wizards earn double. |
| A Dental Plan | guild | 1.00T | The whole guild earns double. |
| Morning Drill | war | 1.00Qi | The guild’s Might counts for 25% more. |
| Field Surgeons | war | 8.00Qi | The hurt recover twice as fast. |
| Better Spies | war | 100Qi | Scouts are right 90% of the time. |
| Matching Banners | war | 10.0Sx | The guild’s Might counts for 50% more. |
| Enormous War Horn | war | 1.00Sp | The guild’s Might counts for 50% more. |
| A Bigger Noticeboard | dungeon | 8.00T | One more quest at a time. |
| Atmospheric Torches | dungeon | 60.0T | The whole dungeon earns double. |
| Good Cheese | dungeon | 30.0T | The Cellar earns triple. |
| Premium Compost | dungeon | 500T | Mushroom Flats earn triple. |
| A Glossy Brochure | dungeon | 5.00Qa | The whole dungeon earns double. |

## Away

Managed businesses and quests earn 60% while you're away, for up to 8 hours (perks raise both).
Campaigns and price wars finish, stewards don't shop, and no raids start. On return you see the gold,
Renown, regions taken and who is now willing to sell.

## Look and sound

A mid-century property board game, printed by somebody who enjoyed it. The kingdom is the board, drawn in
SVG, with flat wooden pieces on it: little houses, rooks for the rivals' seats, pawns for travellers. Every
region has its own countryside and a landmark with a line of small print, and your own patch fills up as the
business grows: barrels by the door, washing on the line, a new wing on the inn. Tapping a building opens its
books. Each business is a title deed, with its name on a patterned band, a picture of the wares at work, a
green house for each milestone and a red hotel for every fifth. Prices are printed on tickets. The title screen
is the lid of the box, with the staff turning up one by one to be on it.

Mustard top bar, deep teal table, tomato for whatever you can press now. Flat colour, square corners, no gloss,
no outlines on the art, light always from the left, and fine engraved lines for tiles, timber, cloth and crops.
Type is Jost, a Futura revival. Portraits are drawn on canvas. Sounds are synthesised: a coin for what you
pour yourself, a thump for buying, fanfares for milestones and the ending, drums for a march, a horn
for a raid.

The music is a parlour trio that never plays the same piece twice: vibraphone, lute and double bass, with a brush.
Each piece has its own key, pace and two tunes, and lasts a minute or two: introduction, verse, verse again with small
changes, middle, verse, ending, then a few bars of silence. During a campaign or a raid the same tune turns minor,
drops an octave and gains a drum, from the next phrase.

## Decisions

Choices that look odd until you know the reason. Add to this when you make one.
Reasons marked * were worked out from the code afterwards, not written down at the time.

| Decision | Why |
| --- | --- |
| Rebuilt as a new game rather than extending version 1 * | The loop changed entirely, from building rooms to automating businesses, so its rules and saves had nothing to carry over |
| Production is worked out from the time passed, never cycle by cycle | A night away costs the same to calculate as a second |
| Randomness is seeded and stored in the save | The same state and actions always play out the same way, so tests and the bot can be trusted |
| Stewards only buy what costs under 10% of your gold | You can still save up for something yourself |
| After 12 regions, stewards spend at most a third of what comes in | By then everything is cheap next to a region, and they spent the lot: two hours of waiting for the last one. Limiting them from the start brought war half an hour early |
| Spending Crowns doesn't lower their bonus * | A perk is never a step backwards |
| Regions past the eighth cost far more | It keeps the whole map out of reach of a single reign. Starting later but steeper left most of the difficulty in the last two |
| Crowns come quickly but add little each | The game gets its length from more reigns that each gain ground. Raising prices, or only weakening Crowns, added hours of waiting at a map that had stopped growing |
| No raids while you're away, home can't be taken, and you can't go bankrupt * | Nobody should come back to a loss they couldn't have prevented |
| Regions given by a perk don't raise the next price * | Otherwise A Foothold would be a penalty |
| The music is composed as it plays, not looped | People leave the game running for hours, and any loop short enough to write would grate. No files, either |
| The page comes from the network when it can, and the offline copy is only a fallback | Players get a new version on their next visit. Opening the copy first would be a little faster, but always one version behind |
| Everything is drawn in code | No image files, no network calls, and the Windows program stays under 1 MB |
| The map is a still picture with small moving pieces on top | Redrawing it took nearly all of a slow phone's processor |
