# Dungeon Landlord: design document

> Heroes pay to get in. Getting out is extra.

This is the living design doc. The tables between `<!-- BEGIN:... -->` markers are written by
`npm run docs` from `src/data` and the balance sim, so they can't drift from the game. Everything
else is written by hand.

**Contents:** [Status](#status) · [Pillars](#pillars) · [The run](#the-shape-of-a-run) ·
[Systems](#systems) · [Formulas](#formulas) · [Content](#content) · [Pacing](#pacing) ·
[Decisions](#decisions-and-why) · [Backlog](#ideas-backlog)

---

## Status

See the milestone table. If work stops part-way, this section says exactly where to resume.

**Resume here:** all nine milestones are done and the brief's definition of done is met. Every
system has been played in the browser at desktop, tablet and phone widths: building, raids, tenants,
shop, upgrades, Guild Board, letters, offline report, eviction, Deeds, perks, Charters and a second
run, plus save export, import and hard reset. `npm run test:e2e` builds the game, serves it from a
sub-folder and plays a raid at desktop and phone widths. Next steps are in [Known issues](#known-issues)
and the [Ideas backlog](#ideas-backlog).

| # | Milestone | State |
|---|---|---|
| 1 | Design, scaffold, sim core with a text raid log | done |
| 2 | Economy, shop, gear recovery, Buzz, ledger, first bot | done: all pacing targets pass |
| 3 | Map and building: first playable in a browser | done: map, Build panel, room card, log, goals, title, settings, saves |
| 4 | Tenants: listings, needs, neighbours, happiness, rent | done, played in the browser |
| 5 | Floors, upgrade tree, automation, goals | done, played in the browser |
| 6 | Saves, migrations, export/import, offline progress | done: v3 format, 2 migrations, tests; export, import, reset and away report played |
| 7 | Regulars, Guild Board, Kevin, prestige, Charters | done: eviction to second run played in the browser |
| 8 | Events, contracts, collections, reviews, sound, juice, phone layout | done; Playwright smoke test at desktop and phone widths |
| 9 | Balance, performance, final checks, docs | done: 12 h offline in about 1.1 s, 80+ heroes at 60 fps, all pacing targets pass |

### Known issues

- **Deeds at the first prestige vary a lot** between seeds (24 to 56 in the sim), mostly with how fast
  floors 3 and 4 open. It reads as luck plus skill, but it's worth watching with real players.
- **Run two is quick:** it reaches the same depth in 37% of run one's time (target: at most 60%). The
  Charters make it play differently, but the bigger perks may make it feel too easy.
- **Kevin's timing is tuned for the bot.** A player who builds very differently could meet him early
  or late; appeals and the Legal Team perk are the safety valves.
- **The map is a canvas,** so screen readers get the panels, the room card and the live raid log, not
  the map itself.
- **Sound is synthesised effects only;** there's no music.
- **No licence** has been chosen.

---

## Pillars

1. **You're the business, not the hero.** The player never controls a hero or a fight. Every lever
   is a landlord's lever: layout, prices, stock, tenants, staff, and whether the spikes are on.
2. **Gold vs fame.** The dead pay in gold and the living pay in fame. Killing everyone starves you of
   fame, so customers stay few and poor. Sparing everyone starves you of gold, so the place never
   grows. The Buzz dial makes the middle visible.
3. **The house always wins.** Gear you sell comes back when its owner doesn't.
4. **You're a landlord.** Tenants have needs, neighbours and opinions, and pay rent from their kills.
5. **Grindy and satisfying.** One-minute raids, long chases, automation, offline earnings, and a
   prestige that changes the next run.
6. **Readable and funny.** Every number can explain itself. Most of them are sorry about it.

## Setting and tone

The dungeon is an apartment block built upside down and seen in cross-section, like a dollhouse. The
deeper you go, the posher the address: the Penthouse is at the bottom. You inherited the lease.

**Mort Gage** is your late accountant. He is a skeleton. He gives advice and is never on time.

**Voice.** Deadpan property-management prose about extreme violence. The joke is the mismatch, so the
writing never winks. Heroes complain like hotel guests. Monsters complain like tenants. Nobody in the
building thinks anything unusual is happening.

- Spike Pit: "A classic. Also a hole."
- Slime's application, previous address: "The previous tenant."
- Review: "Friendly goblins, great atmosphere. Lost Martin. ★★★★☆"

## The shape of a run

1. **The Cellar.** One path, one trap, one goblin. Learn that dead heroes leave swords behind.
2. **Going deeper.** Each new floor is a new zone with its own look, tenants, traps and customers.
   Automation arrives as each chore stops being fun.
3. **Kevin.** He is in your very first raid, aged fourteen, with a packed lunch. He can't die. He
   comes back every few minutes, a little stronger, and the Guild Board tracks him.
4. **Eviction.** Once Kevin is a Legend and clears your deepest floor, he reaches your office with a
   sword and a lawyer. You get Deeds, buy permanent perks, sign a new Charter, and start again.

---

## Systems

### Raids

- Parties of 1–4 queue on the surface, pay at the gate, and ride the lift to the deepest open floor
  that suits their level.
- If that floor has a Shop Counter they go there first. After that they explore room by room.
- **Route choice** scores each neighbouring room: unexplored rooms, treasure, signposts and grudges
  pull; spotted traps and scary lairs push; the exit pulls harder the longer they've been inside.
- **Traps** fire if armed. Rogues may disarm them, Rangers may spot them. A fired trap needs
  re-arming, which costs gold.
- **Fights** are automatic and visible: each fighter acts on its own timer. Neighbouring tenants who
  like the defender run over to help.
- **Retreat:** each class has a nerve. Below it, the party runs for the nearest way out, past
  anything still armed.
- **Outcomes:** dead (gear and purse stay here), fled (a little fame, a bad review), or escaped with
  loot (fame and a review).
- A healthy party that reaches the stairs may carry on down, paying the next floor's ticket.
- Gold and gear drop as a pile in the room. Until it's collected, the next party can pocket it.

### Buzz

Buzz is the crowd's opinion of how dangerous you are, measured as the share of the last 30 heroes who
died. It multiplies both the queue and the entry fee.

| Deaths | Label | Effect |
|---|---|---|
| under 15% | Petting Zoo | Nobody pays to be bored |
| 15–30% | Mild Peril | Fine for families |
| 30–60% | Thrilling | The sweet spot |
| 60–80% | Harrowing | The brave still come |
| over 80% | Abattoir | Word gets around, via nobody |

### Economy

- **Gold in:** tickets, shop sales, trap kills, rent, salvage, souvenirs, goals, contracts.
- **Gold out:** digging, fixtures, stock, re-arming, bait, upkeep, wages, upgrades, floors.
- **Fame** comes from survivors and scales with their level and star rating. It is never spent. It
  raises the level and wealth of who turns up and gates floors and upgrades.
- **Favours** come from contracts. They reroll listings and persuade Kevin to take a holiday.
- **No soft-lock.** The queue rate has a floor, entry is always paid, tenants heal for free, and
  upkeep takes what is there and no more.

### Shop and infamous gear

- New goods are bought wholesale and sold at your markup. Heroes weigh price against need and purse.
- Every weapon, armour and trinket sold is a tracked object. When its owner dies it comes back worn,
  with a note about how.
- After three dead owners a piece earns a nickname, sells for more and gets better at its job.
- Recovered gear goes on the second-hand rack. You can clean it, scrap it, or leave it out as is.

### Tenants

- Applicants arrive on the listings board with a species, level, rent offer and traits.
- Each species has room needs (damp, dark, warm, quiet, company, treasure nearby) and neighbours it
  likes or hates.
- Happiness drifts towards a target built from those. It scales rent and fighting. Below 20 for long
  enough, they hand in their notice.
- Beaten tenants are carried to bed and recover. Nobody's lease ends in a fight.
- The purse of a dead hero goes to whoever landed the blow. Tenants pay you a share; traps hand over
  the lot.

### Building

Each floor is a 5×4 grid. Dig rooms, then place traps, bait, lairs, counters and amenities. Rooms can
be upgraded, moved, switched off or sold. Adjacent rooms connect by themselves, so layout is about
luring people, not walling them in.

### Progression, automation and goals

- Six upgrade branches: Property, Hazards, Tenancy, Retail, Marketing, Staff.
- Staff take over chores one at a time: gates, collecting, re-arming, restocking, bait, letting.
- Mort keeps a to-do list, so there is always a next target. Contracts add side bets.

### Kevin, prestige and Charters

- Kevin gains levels on every visit. If he's knocked out, fans carry him home and he trains harder.
- He has to be a Legend *and* clear your deepest floor to end the run, so a slow start is never
  punished with an early reset. Digging deeper buys time.
- You may file up to three appeals, or sell up early for a smaller payout.
- Deeds buy perks. Perks add floors, tenants, classes and head starts.
- Charters rewrite the rules for a run, so the next one plays differently, not just faster.

### Events, collections, reviews

- Letters arrive with a choice and a deadline. Ignoring one picks the default.
- Dead heroes sometimes leave curios. Sets give small permanent bonuses.
- Reviews are built from what actually happened. The biggest complaint in the maths is the one in the
  text, so a review is always a true hint.

### Offline

The same simulation runs for the time away, up to a cap. Chores you haven't automated are done by the
intern, slowly. Kevin waits for you before finishing the job, and no letters arrive. Nobody is
watching moods while you're out, so tenant moods are worked out every 15 seconds instead of every 5,
in steps three times the size.

### Performance

Measured on the development PC (Windows 11, Node 24, Edge), with nothing else busy:

| Check | Result | Target |
|---|---|---|
| Twelve hours of offline catch-up on a late-game save (4 floors, 18 tenants, cap raised to 14 h): `npx tsx tools/sim/perf.ts` | 1.10–1.15 s for 6,750 parties | about 2 s |
| Production build, 81 heroes inside the dungeon and 3 queuing, all on one floor | 60 fps; median frame 16.7 ms, worst 17.3 ms over 5 s | smooth with dozens of heroes |

Before the offline mood change, the same catch-up took 1.5 to 2.9 s. The profile showed tenant moods
at a quarter of the time, so they're now worked out a third as often while away; the result barely
moved (6,750 parties against 6,700).

---

## Formulas

All constants live in `src/data/balance.ts`. `src/sim` computes each number through a small
calculator that can also return its own breakdown, which is what the tooltips show.

| Thing | Formula |
|---|---|
| Health, attack | class base × 1.09^(level − 1) |
| Purse | 15 × 1.12^(level − 1) × class wealth × random 0.7–1.4 |
| Guild level (the top level of who turns up) | 1 + 5.2 × log2(1 + fame ÷ 12) |
| A hero's level | 1 + (guild level − 1) × random^0.62, so most are near the top |
| Queue rate | 1.75 parties a minute × (1 + 0.5 per extra floor) × Buzz × (1 ÷ fee setting)^1.3 × marketing, never below 0.75 |
| Buzz | share of the last 30 heroes who died: 0.6 at none, rising to 1.3 at 30%, flat to 60%, falling to 0.35 at all of them. Neutral (1) until 12 heroes have been through |
| Fame per survivor | 0.3 × 1.07^(level − 1) × class fame × stars factor × thrill × fame upgrades |
| Thrill | from the lowest health a survivor reached: under 30% ×1.5, under 50% ×1.2, under 75% ×0.75, under 90% ×0.3, otherwise ×0.08. Watching a friend die counts as 60% |
| Stars | 3 + excitement + loot + variety + service − lost friends − waiting, clamped to 1–5. Star factor −0.35, 0.15, 1, 1.7, 2.6 for 1–5 stars, so a 1-star review costs fame |
| Rent | the purse of whoever a tenant kills × their rent share × happiness. Traps hand over the whole purse but cost a re-arm |
| Trap re-arm | per spent charge: build price × floor price × the trap's re-arm rate ÷ charges × 1.15^(level − 1) |
| Kevin | +1 level a visit, every 270 s; double on a new depth, +40% if he was knocked out. A Legend at 45; ends the run once he clears the deepest floor |
| Deeds | (gold earned ÷ 100K)^0.35 + (peak fame ÷ 500)^0.5 + 2 × (floors − 1), ×1.25 if Kevin evicts you |

---

## Content

<!-- BEGIN:content -->
_Generated by `npm run docs` from `src/data`. Edit the data, not this table._

| Content | Brief minimum | In the game |
|---|---|---|
| Floors | 4 | 6 |
| Hero classes | 6 | 10 |
| Tenants | 8 | 17 |
| Tenant traits | – | 16 |
| Traps and fixtures | 8 | 24 |
| Shop items | 12 | 22 |
| Upgrades | 30 | 58 |
| Prestige perks | 12 | 20 |
| Charters | – | 7 |
| Events | 8 | 15 |
| Achievements | 20 | 38 |
| Goals | – | 41 |
| Contracts | – | 15 |
| Curios | – | 30 in 5 sets |

### Floors

| # | Floor | Tagline | Opens at | Heroes from level | How |
|---|---|---|---|---|---|
| 1 | The Cellar | Garden level, if you garden downwards. | start | 1 | base game |
| 2 | Mushroom Flats | The mould is load-bearing. | 250 gold, 14 fame | 8 | base game |
| 3 | The Crypt | Quiet neighbours. Very long leases. | 9000 gold, 170 fame | 20 | base game |
| 4 | The Boiler Room | Heating included. Constantly. | 90K gold, 1100 fame | 33 | base game |
| 5 | The Waterfront | Sea views on all sides, including inside. | 2M gold, 8000 fame | 48 | perk: Waterfront Permit |
| 6 | The Penthouse | The lowest floor money can buy. | 60M gold, 60000 fame | 63 | perk: Penthouse Permit |

### Heroes

Plus three specials: Kevin the Legend, the Health & Safety Inspector, and visiting royalty.

| Class | Health | Attack | Wealth | What they do |
|---|---|---|---|---|
| Knight | 30 | 5 | 1.1 | Believes in honour, duty and standing at the front. |
| Barbarian | 27 | 7.5 | 0.8 | Has read the safety notice. Has eaten the safety notice. |
| Rogue | 18 | 5 | 0.9 | Technically a customer. |
| Ranger | 20 | 5.5 | 0.95 | More comfortable outdoors. Says so every few minutes. |
| Wizard | 15 | 7 | 1.4 | Forty years of study. Eleven seconds of stamina. |
| Cleric | 21 | 3.5 | 1 | Offers thoughts, prayers and 14 hit points. |
| Treasure Hunter | 18 | 4.5 | 1.8 | It belongs in a museum, or failing that, their bag. |
| Bard | 17 | 1.6 | 1.2 | Here for the content. |
| Speedrunner | 16 | 4 | 1.6 | Skips the cutscenes, the corridors and, where possible, you. |
| Necromancer | 22 | 7 | 2.2 | A people person, just not about timing. |

### Tenants

| Tenant | Floor | Health | Attack | Rent | Likes | Hates | Blurb |
|---|---|---|---|---|---|---|---|
| Goblin | The Cellar | 40 | 4.6 | 34–48% | goblinoid, rat | posh | Enthusiastic. Sticky. Comes with cousins. |
| Sewer Rat | The Cellar | 27 | 3.2 | 40–55% | goblin, sporeling, slime | bones, vampire | Pays in full and, when short, in cheese. |
| Slime | The Cellar | 64 | 3 | 28–42% | sporeling, kraken | fire | No furniture needed. No furniture survives. |
| Weaver Spider | Mushroom Flats | 42 | 5.6 | 36–50% | banshee, skeleton | fire, minotaur | Eight legs, one deposit. |
| Sporeling | Mushroom Flats | 58 | 4.2 | 30–44% | slime, rat | fire, vampire | Grew here. Technically a sitting tenant. |
| Kobold Handyman | Mushroom Flats | 40 | 4.8 | 32–46% | goblin, golem | posh, minotaur | Fixes things that weren’t broken. They are now. |
| Mimic | Mushroom Flats | 66 | 7.4 | 44–60% | kobold, dragon | rat | Applied as a chest of drawers. Got the flat. |
| Retired Skeleton | The Crypt | 46 | 5.8 | 42–56% | undead | beast | No appetite, no visitors, no skin in the game. |
| Banshee | The Crypt | 40 | 6 | 36–50% | undead, imp | golem | Nobody has the heart to complain. Several have lost other organs. |
| Vampire | The Crypt | 60 | 6.6 | 50–66% | undead, lich | goblinoid, rat, noisy | Pays on time, for centuries. Do not mention the mirror. |
| Imp | The Boiler Room | 42 | 5.6 | 40–55% | fire, banshee | slimy, beast | Reads every contract. Adds clauses. |
| Boiler Golem | The Boiler Room | 118 | 7 | 34–48% | kobold, minotaur | noisy, slimy | Strong, silent, and covered by the building insurance. |
| Minotaur | The Boiler Room | 88 | 8.8 | 38–52% | golem, pirate | kobold, spider | Wants a maze. Will settle for an L-shape. |
| Drowned Pirate | The Waterfront | 68 | 7.2 | 44–58% | undead, kraken | fire, posh | Down on their luck, and also just down. |
| Kraken (Part) | The Waterfront | 128 | 6.6 | 36–50% | slime, pirate | fire, noisy | You’re renting to one tentacle. The rest is subletting. |
| Lich | The Penthouse | 92 | 9.4 | 50–62% | undead | beast, goblinoid | Rent-controlled since before rent. |
| Dragon | The Penthouse | 210 | 11.5 | 55–70% | – | goblinoid, undead, noisy | Wants a room with a view of its own money. |

### Traps, bait, lairs and amenities

| Fixture | Kind | Floor | Price | Says |
|---|---|---|---|---|
| Spike Pit | trap | The Cellar | 25 | A classic. Also a hole. |
| Dart Wall | trap | The Cellar | 45 | Four tiny complaints, delivered at once. |
| Glue Floor | trap | The Cellar | 40 | Please don’t run. |
| Swinging Blade | trap | The Cellar | 95 | Fitted by a clockmaker with unresolved issues. |
| Spore Vent | trap | Mushroom Flats | 70 | Smells like a gym bag with ambitions. |
| Haunted Mirror | trap | The Crypt | 80 | Shows heroes who they’d be with better choices. |
| Boulder Run | trap | The Crypt | 150 | We only had the one idea, but it’s a big one. |
| Flame Jet | trap | The Boiler Room | 120 | Central heating, in the sense that you are the centre. |
| Flood Chamber | trap | The Waterfront | 140 | Comes with a complimentary eel. |
| Revolving Door to Nowhere | trap | Mushroom Flats | 130 | Heroes go round until they learn something. |
| Suspicious Chest | bait | The Cellar | 20 | Nobody ever asks why it’s unlocked. |
| Golden Idol | bait | Mushroom Flats | 80 | Solid gold, apart from the inside. |
| Lair | lair | The Cellar | 35 | One room, no windows, original dungeon features. |
| Shop Counter | shop | The Cellar | 60 | Last chance to buy. Often literally. |
| Helpful Sign | amenity | The Cellar | 15 | “Treasure this way.” It doesn’t say whose. |
| Healing Fountain | amenity | The Cellar | 70 | The water is blessed. The price is not. |
| Leaky Pipe | amenity | The Cellar | 18 | Turns any room into waterfront property. |
| Break Room | amenity | The Cellar | 85 | Contains a kettle, a sofa and a strongly worded note. |
| Photo Spot | amenity | The Cellar | 90 | Stand here. Look brave. Mind the stain. |
| Vending Machine | amenity | Mushroom Flats | 75 | Takes exact change and desperate change. |
| Good Curtains | amenity | The Crypt | 40 | There are no windows. It’s the principle. |
| Old Boiler | amenity | The Crypt | 40 | It clanks. That’s how you know it’s working, or about to stop. |
| Toll Gate | amenity | Mushroom Flats | 110 | You’ve paid to get in. This is for through. |
| Statue of You | amenity | The Crypt | 260 | Slightly larger than life. Much larger than you. |

### Shop

| Item | Kind | Tier | Price | Blurb |
|---|---|---|---|---|
| Pre-Rusted Sword | weapon | 1 | 6 | Saves you the trouble. |
| Sensible Axe | weapon | 2 | 25 | No engraving, no name. Just an axe with a job. |
| Halberd of Adequate Length | weapon | 3 | 110 | Nobody has complained. Twice. |
| Flaming Sword (Lit) | weapon | 4 | 520 | Comes with a warning about trousers. |
| Harpoon, Barely Used | weapon | 5 | 2600 | One careful owner. One careless whale. |
| Blade of Final Notice | weapon | 6 | 13000 | Opens letters, doors and negotiations. |
| Saucepan Helmet | armor | 1 | 6 | Doubles as lunch. |
| Leather Jerkin | armor | 2 | 25 | Protects against wind and compliments. |
| Chainmail Vest | armor | 3 | 110 | Mostly holes, but the good kind. |
| Fireproof Plate | armor | 4 | 520 | The plate is fireproof. Read that again. |
| Diving Plate | armor | 5 | 2600 | Heavy where it counts, which is downwards. |
| Imitation Dragonscale | armor | 6 | 13000 | No dragons were harmed. One laughed. |
| Lucky Rabbit’s Foot | trinket | 2 | 18 | Not lucky for the rabbit. |
| Ring of Mild Protection | trinket | 3 | 95 | Guards against scrapes, draughts and eye contact. |
| Amulet of Second Thoughts | trinket | 4 | 480 | Whispers “are you sure?” in a parent’s voice. |
| Red Potion | consumable | 1 | 3 | It’s red. We stopped asking. |
| Redder Potion | consumable | 2 | 20 | Now with more red. |
| Reddest Potion | consumable | 4 | 300 | Legally a colour, not a medicine. |
| Vintage Red | consumable | 6 | 5200 | Notes of cherry, oak and waking up. |
| Ten-Foot Pole | consumable | 1 | 5 | For touching things you wouldn’t touch. |
| Smoke Bomb | consumable | 2 | 22 | Vanish in a cloud. Cough your way out. |
| Life Insurance | consumable | 1 | 4 | Pays out on death. Read the small print: it pays out to you. |

### Upgrades

**Property** (8): Walls, floors and what passes for safety.

| Upgrade | Cost | Levels | Does |
|---|---|---|---|
| Better Shovels | 60 | 5 | Digging costs 10% less. |
| Velvet Rope | 120 | 4 | Two more parties can queue, and they wait 15% longer. |
| Fire Code Exemption | 340 | 3 | One more party can raid each floor at once. |
| Load-Bearing Optimism | 150 | 6 | Building and renovating cost 6% less. |
| Express Lift | 520 | 4 | Heroes get around 8% faster, so raids turn over quicker. |
| Lift Music | 15K | 3 | Heroes wait 30% longer in the queue before giving up. |
| Renovation Permits | 900 | 5 | Rooms can be upgraded two levels further. |
| Council Tax Dispute | 1500 | 5 | Upkeep falls by 12%. |

**Hazards** (8): Sharp things, and the care of sharp things.

| Upgrade | Cost | Levels | Does |
|---|---|---|---|
| Sharper Everything | 80 | 12 | Traps do 15% more damage. |
| Spare Parts Bin | 100 | 5 | Re-arming costs 10% less. |
| Maintenance Contract | 6000 | 4 | Re-arming costs 8% less. |
| Sparkle Polish | 260 | 4 | Treasure and signs lure heroes 15% harder, and refills cost 6% less. |
| Better Rugs | 280 | 4 | Heroes are 10% worse at spotting and disarming traps. |
| Second-Hand Springs | 650 | 3 | Every trap holds one more charge. |
| Showmanship | 900 | 4 | Every trap a hero survives makes a better story, worth 0.08 stars. |
| Overkill | 60K | 3 | Traps do 35% more damage again. |

**Tenancy** (10): Happy monsters hit harder.

| Upgrade | Cost | Levels | Does |
|---|---|---|---|
| Security Deposits | 90 | 8 | Rent is worth 8% more. |
| Bigger Noticeboard | 200 | 3 | One more applicant at a time, arriving 20% faster. |
| Protein Deliveries | 220 | 10 | Tenants have 12% more health. |
| Claw-Sharpening Allowance | 240 | 10 | Tenants hit 10% harder. |
| Monster First Aid | 260 | 5 | Beaten tenants recover 18% faster. |
| Communal Gym | 350 | 5 | Tenants learn 20% faster. |
| Welcome Baskets | 420 | 4 | Every tenant is 5 points happier. |
| Egg-Box Soundproofing | 700 | 3 | Bad neighbours bother tenants 22% less. |
| Tenant Screening | 3000 | 4 | Applicants arrive two levels higher. |
| Neighbourhood Watch | 8000 | 1 | Neighbours help in fights unless they actively hate each other. |

**Retail** (14): Sell it, recover it, sell it again.

| Upgrade | Cost | Levels | Does |
|---|---|---|---|
| Sales Patter | 110 | 5 | Heroes are 8% more likely to buy. |
| More Shelves | 130 | 5 | You can stock four more of everything. |
| Wholesale Contacts | 180 | 5 | Stock costs 7% less. |
| Loyalty Cards | 900 | 4 | Heroes are a little keener to buy anything. |
| Blood Remover | 320 | 4 | Recovered gear loses 15% less condition. |
| Buy-Back Scheme | 7000 | 4 | Second-hand gear is worth 10% more. |
| The Spring Catalogue | 450 | 1 | Stock tier 2: axes, jerkins, smoke bombs and lucky feet. |
| Exit Through the Gift Shop | 800 | 6 | Survivors spend 8% of what’s left in their purse on mugs. |
| Life Insurance Desk | 1200 | 1 | Sell Life Insurance. It needs no stock, and it pays you when they die. |
| Antiques Appraisal | 2500 | 4 | Infamous gear gains 30% more value per owner lost. |
| The Serious Catalogue | 9000 | 1 | Stock tier 3: halberds, chainmail and protective rings. |
| The One Behind the Counter | 210K | 1 | Stock tier 4: burning swords, fireproof plate and real medicine. |
| The Waterproof Catalogue | 6M | 1 | Stock tier 5: harpoons and diving plate. |
| The Last Catalogue | 300M | 1 | Stock tier 6: the finest things anyone has died in. |

**Marketing** (8): Getting people through the door the first time.

| Upgrade | Cost | Levels | Does |
|---|---|---|---|
| Flyers | 100 | 8 | Parties arrive 10% more often. |
| Town Crier | 160 | 10 | Survivors spread 12% more fame. |
| Brand Guidelines | 300 | 8 | Tickets cost 10% more and nobody asks why. |
| Group Discount | 380 | 4 | Parties are bigger. |
| Review Management | 700 | 4 | Every review is worth 0.15 more stars. |
| Gift Vouchers | 8000 | 4 | 6% more customers. |
| Thrill Consultant | 2000 | 3 | The sweet spot on the Buzz dial gets wider on both sides. |
| VIP Lane | 5000 | 5 | 5% more heroes turn up carrying four times the gold. |

**Staff** (10): People to do the things you used to do.

| Upgrade | Cost | Levels | Does |
|---|---|---|---|
| Doorman | 240 | 1 | Opens the gates whenever there’s room. |
| Janitor | 320 | 3 | Collects takings and gear. Each level makes the rounds quicker. |
| Trap Technician | 450 | 3 | Re-arms traps. Each level makes the rounds quicker. |
| Shop Clerk | 600 | 2 | Keeps the shelves at the levels you set. |
| Bait Manager | 700 | 2 | Refills empty treasure rooms. |
| Mort’s Overtime | 1500 | 5 | The dungeon earns 8% more while you’re away, for an hour longer. |
| Staff Coffee | 2200 | 4 | Staff work 25% faster. |
| Secretary | 4000 | 1 | Accepts contracts and files the finished ones. |
| Letting Agent | 12K | 1 | Fills empty lairs with the best match on the board. |
| Foreman | 90K | 2 | Upgrades rooms when the cost is under 4% of your gold. |

### Prestige perks

| Perk | Deeds | Levels | Does |
|---|---|---|---|
| Time Share | 1 | 1 | Unlocks 4× speed, for good. |
| Old Money | 2 | 10 | All income is 20% higher. |
| Name Recognition | 2 | 8 | Survivors spread 15% more fame. |
| Modest Inheritance | 2 | 5 | Start each run with far more gold. |
| It Precedes You | 3 | 4 | Start each run with some fame. |
| Good Bones | 3 | 2 | Start with the Cellar fitted out: extra rooms, traps, a lair and a chest. Level 2 adds a shop and more. |
| Grandfathered Staff | 3 | 3 | Start with a Doorman and Janitor. Level 2 adds the Technician and Clerk, level 3 the Bait Manager. |
| Night Porter | 3 | 4 | Earn 10% more while away, for up to four hours longer. |
| Monster Resources | 4 | 6 | Tenants hit 10% harder and have 10% more health. |
| Trade Secrets | 4 | 6 | Traps do 15% more damage. |
| Legal Team | 4 | 4 | The Legend trains 8% slower and appeals cost 20% less. |
| Sitting Tenant | 4 | 1 | Your longest-serving tenant comes with you to the next run, at half their level. |
| Heirloom Rack | 4 | 2 | Keep your two most infamous pieces of gear. Level 2 keeps five. |
| Proper Foundations | 5 | 4 | Building costs 8% less, and rooms go two levels higher. |
| Speedrunners Welcome | 5 | 1 | A new hero class that sprints for the exit. Pays well, dodges everything, tells everyone. |
| Charter Office | 5 | 1 | Three more Charters to choose from: Boutique Dungeon, Tenants’ Co-operative and Pop-Up Dungeon. |
| Exotic Listings | 6 | 1 | Mimics apply for lairs, and Necromancers join the queue. |
| Freehold | 6 | 5 | Earn 10% more Deeds. |
| Waterfront Permit | 8 | 1 | Opens a fifth floor: pirates, part of a kraken, and the sea. |
| Penthouse Permit | 30 | 1 | Opens a sixth floor, with liches and a dragon. |

### Charters

| Charter | Rules |
|---|---|
| Standard Lease | The usual terms. The usual stains. |
| All Welcome | Cheap, cheerful, and very, very full. |
| Family Attraction | Fun for all ages. Most of them make it. |
| House of Horrors | No refunds. No potions. No survivors, ideally. |
| Boutique Dungeon | By appointment. Bring references. |
| Tenants’ Co-operative | All in favour, raise whatever you’ve got. |
| Pop-Up Dungeon | Here for a good time, not a long time. |

### Letters (events)

| Letter | From | Choices |
|---|---|---|
| Notice of Inspection | Office of Health & Safety | Let them in / Leave an envelope on the desk |
| Something Is Dripping | The pipes | Call a plumber / Call it a water feature |
| Grand Opening Next Door | A leaflet, pushed under the door | Start a rumour about their rats / Half-price tickets / Rise above it |
| HeroCon Is in Town | The Guild | Welcome, delegates / Charge convention rates |
| We, the Undersigned | Your tenants | Biscuits for all / Form a committee / Use the petition as a doorstop |
| A Royal Visit | The Palace | Roll out the carpet / Say you’re closed for a funeral |
| Any Old Iron? | A merchant with a very large cart | Sell the whole rack / See what they’re selling |
| You’re in a Ballad | Every tavern at once | Sing along / Demand royalties |
| Final Demand | Infernal Revenue Service | Pay what you owe / Creative accounting |
| Regarding the Moon | The almanac | Embrace it / Issue a calm statement |
| They’re Back | The graveyard, collectively | New body, new ticket / Offer them a lease |
| The Floor Has Moved | The floor | Call it an extension / Claim on the insurance |
| Collab? | A bard with 40,000 followers, on foot | Fine. No goblin. / Reply “who is this” |
| You Are Invited | Two of your tenants | Pay for the band / Send a card |
| Found: One Child | The Janitor | Return them, with a biscuit / Offer an internship |

### Achievements

| Achievement | For |
|---|---|
| Grand Opening | Finish a raid. |
| Teething Problems | Lose your first customer. |
| Repeat Business Unlikely | Bury 100 heroes. |
| Population Control | Bury 2,500 heroes. |
| There Is a War On, Apparently | Bury 25,000 heroes. |
| Duty of Care | Let 100 heroes leave. |
| Family Friendly | Let 2,500 heroes leave. |
| Would Nearly Die Again | Earn a five-star review. |
| Critics’ Choice | Earn 250 five-star reviews. |
| We Value Your Feedback | Earn 10 one-star reviews. |
| Pre-Loved | Resell 10 pieces of gear. |
| Circular Economy | Resell 500 pieces of gear. |
| It Has a Reputation | Own a piece of infamous gear. |
| Eight Careful Owners | Have one item outlive 8 heroes. |
| Conflict of Interest | Collect on 25 life insurance policies. |
| Health and Safety | Kill 250 heroes with traps. |
| Vandalism | Have 50 traps disarmed. |
| House Full | House 10 tenants, over time. |
| Nothing Personal | Evict 5 tenants. |
| It’s Not Me, It’s the Damp | Have 5 tenants leave in a huff. |
| Good Neighbours | Have tenants help each other 100 times. |
| Pillar of the Community | Raise a tenant to level 30. |
| Going Down | Open a second floor. |
| Central Heating | Have four floors at once. |
| Sea Level | Have five floors at once. |
| Rock Bottom | Have six floors at once. |
| The Goldilocks Zone | Spend an hour Thrilling. |
| All Booked Under One Name | Wipe out 10 full parties of four. |
| Finders Keepers | Have uncollected takings stolen 10 times. |
| He’s Just a Boy | Knock out the Legend 10 times. |
| Served | Be evicted by a Legend. |
| Serial Landlord | Finish 5 runs. |
| Man of Letters | Finish 25 contracts. |
| Lost Property | Find 12 different curios. |
| The Museum of Other People | Find every curio. |
| Old Money, New Holes | Earn 100M gold in total. |
| Dear Sir or Madam | Answer 20 letters. |
| Wasn’t Like That When I Looked | Have an inspector leave alive. |
<!-- END:content -->

---

## Pacing

Targets, in real minutes. The bot plays at 1× until floor 2 unlocks 2×, then spends half its time at 2×.

| Target | Goal |
|---|---|
| First purchase | within 30 s |
| New unlocks in the first hour | every 2–5 min |
| Floor 2 | 10–15 min |
| First prestige | 2–3 h |
| Same point in run two | at most 60% of run one's time |
| Kill-everyone and save-everyone strategies | under half the balanced strategy's gold over 90 min |

### Latest sim results

<!-- BEGIN:sim -->
Balance sim: 3 seed(s), full mode, 7.1 s.
Times are real minutes: 1x until floor 2, then half the time at 2x (and a third each at 1x, 2x, 4x once Time Share is owned).

Milestones (median across seeds)
| Milestone | Time |
|---|---|
| First purchase | 6s |
| Floor 2 (Mushroom Flats) | 12m 42s |
| Floor 3 (The Crypt) | 49m 03s |
| Floor 4 (The Boiler Room) | 1h 03m |
| First prestige | 2h 23m |

Per seed: floors 2, 3, 4 | first prestige | Deeds | longest wait for something new in the first hour
- seed 1: 12m 42s, 58m 39s, 1h 13m | 2h 23m | 24 Deeds | 4m 41s
- seed 2: 13m 09s, 49m 03s, 1h 03m | 2h 46m | 56 Deeds | 4m 15s
- seed 3: 9m 36s, 36m 05s, 51m 42s | 2h 15m | 47 Deeds | 4m 48s

Pacing targets
| Target | Result | |
|---|---|---|
| First purchase within 30 s | 6s | pass |
| Something new every 2–5 min in the first hour | median gap 56s, longest 4m 41s (typical seed), 4m 48s (worst seed) | pass |
| Floor 2 at 10–15 min | 12m 42s | pass |
| First prestige at 2–3 h | 2h 23m | pass |
| Run two reaches the same depth in ≤60% of the time | 37% | pass |
| Kill-everyone earns under half the balanced gold (90 min) | 2% | pass |
| Save-everyone earns under half the balanced gold (90 min) | 0% | pass |

Run one, seed 1: every 15 minutes
| Real | Gold | Income/min | Fame | Floors | Guild lvl | Died | Kevin lvl | Kevin depth | Tenants | Permits |
|---|---|---|---|---|---|---|---|---|---|---|
| 2s | 100 | 0 | 0 | 1 | 1 | 0% | 1.0 | 0.00 | 0 | 0 |
| 15m 00s | 22 | 71 | 32 | 2 | 11 | 20% | 7.0 | 2.00 | 3 | 4 |
| 30m 00s | 1.11K | 167 | 105 | 2 | 18 | 53% | 11.8 | 2.00 | 5 | 22 |
| 45m 00s | 3.36K | 700 | 337 | 2 | 26 | 37% | 16.6 | 2.00 | 8 | 33 |
| 1h 00m | 406 | 2.05K | 1.01K | 3 | 34 | 60% | 22.8 | 2.00 | 10 | 74 |
| 1h 15m | 4.87K | 13.8K | 2.72K | 4 | 42 | 40% | 28.4 | 2.57 | 14 | 141 |
| 1h 30m | 873K | 62.6K | 5.19K | 4 | 47 | 77% | 34.0 | 2.71 | 18 | 187 |
| 1h 45m | 3.97M | 64.0K | 6.32K | 4 | 48 | 90% | 40.6 | 3.14 | 18 | 189 |
| 2h 00m | 6.78M | 86.7K | 8.46K | 4 | 50 | 57% | 45.8 | 3.14 | 18 | 190 |
| 2h 15m | 13.5M | 127K | 16.7K | 4 | 55 | 67% | 51.4 | 3.14 | 18 | 190 |
| 2h 30m | 1.29K | 860 | 43 | 2 | 12 | 30% | 6.8 | 1.00 | 7 | 18 |
| 2h 45m | 158K | 25.9K | 631 | 3 | 31 | 100% | 16.2 | 1.43 | 14 | 128 |

Deeds at first prestige: 24, 56, 47.

Unlocks in run one, seed 1, first hour:
18s fixture.chest · 1m 18s tab.tenants · 1m 18s fixture.lair · 3m 03s tab.shop · 3m 03s fixture.shop · 3m 24s tab.guild · 3m 24s fixture.darts · 4m 39s tab.upgrades · 4m 39s upgrade.shovels · 4m 39s upgrade.rope · 4m 39s upgrade.walls · 4m 39s upgrade.sharpen · 4m 39s upgrade.deposits · 4m 39s upgrade.flyers · 4m 39s upgrade.crier · 4m 59s upgrade.spares · 5m 08s fixture.sign · 6m 30s upgrade.occupancy · 6m 51s upgrade.doorman · 7m 14s fixture.pipe · 7m 14s upgrade.noticeboard · 8m 15s fixture.photo · 8m 47s fixture.glue · 9m 18s upgrade.firstaid · 10m 41s item.pole · 10m 45s tab.ledger · 10m 45s upgrade.brand · 11m 50s tab.collections · 12m 33s upgrade.technician · 12m 42s speed.2 · 12m 42s fixture.blade · 12m 42s upgrade.catalogue2 · 13m 02s upgrade.patter · 13m 05s upgrade.gym · 13m 20s upgrade.group · 13m 30s upgrade.shelves · 13m 53s upgrade.haggle · 14m 14s upgrade.clerk · 14m 50s upgrade.rugs · 15m 57s fixture.breakroom · 15m 57s upgrade.baskets · 16m 08s fixture.spores · 18m 41s upgrade.protein · 19m 42s upgrade.janitor · 19m 47s fixture.fountain · 19m 56s fixture.vending · 20m 26s upgrade.claws · 21m 08s upgrade.lift · 21m 48s upgrade.sparkle · 26m 29s fixture.toll · 28m 33s upgrade.baiter · 30m 02s upgrade.coffee · 30m 03s item.axe · 30m 03s item.jerkin · 30m 03s item.foot · 30m 03s item.potion2 · 30m 03s item.smoke · 30m 08s upgrade.loyalty · 30m 32s upgrade.polish · 32m 29s upgrade.thrill · 33m 17s upgrade.soundproof · 34m 18s upgrade.springs · 35m 41s upgrade.insurance · 36m 24s upgrade.antiques · 36m 26s upgrade.rates · 37m 03s upgrade.permits · 37m 33s fixture.idol · 41m 21s fixture.revolving · 44m 00s upgrade.vouchers · 44m 38s upgrade.showmanship · 47m 17s upgrade.vip · 49m 30s upgrade.screening · 51m 47s upgrade.derek · 52m 17s upgrade.buyback · 52m 18s upgrade.secretary · 55m 00s upgrade.giftshop · 55m 00s upgrade.reviews · 55m 12s upgrade.overtime · 58m 39s fixture.mirror · 58m 39s upgrade.catalogue3 · 58m 39s upgrade.foreman · 59m 32s item.insurance
Run two floors (real time from its start): 3m 20s, 10m 32s, 27m 06s.
<!-- END:sim -->

---

## Decisions and why

| Decision | Why |
|---|---|
| Cross-section apartment block, not a top-down maze | It sells the landlord joke at a glance, and characters read better from the side at phone size |
| 5×4 rooms per floor | 75 px rooms on a 375 px phone are comfortably tappable |
| Parties ride a lift to a suitable floor | Every floor stays busy for the whole run, and raids stay short as the dungeon gets deep |
| Adjacent rooms always connect | Layout becomes a puzzle about luring people with bait, which is funnier than walls and needs no wall editor |
| Buzz dial | Pillar 2 needs to be visible. A dial with a sweet spot tells the player which way to push |
| Tenants get knocked out, not killed | Losing a levelled tenant to one unlucky raid feels awful, and landlords don't replace furniture that way |
| Purse goes to the killer, gear goes to the house | Traps and tenants each have a point: traps pay in full and cost money, tenants pay a share and grow |
| The Legend is Kevin from raid one | The end boss is someone the player has watched grow up |
| Kevin must be a Legend before he can end a run | Slow or idle players are never reset early |
| 2× arrives with floor 2, 4× with the first perk | With 4× from the start the first run would last about 45 minutes |
| Uncollected loot can be stolen | It makes collecting a decision early on, and makes the Janitor feel earned |
| Offline runs the real simulation | Parties sleep between events, so twelve hours is cheap and nothing has to be estimated |
| One content file per kind, effects as data | New content is a data edit |
| Fame mostly comes from scared survivors (thrill) | Without it, a dungeon that never hurts anyone still levels up fast, and pillar 2 fails. Now a Petting Zoo earns almost nothing either way |
| Early heroes are frail (base health cut by a fifth) | The first floor has to be able to kill people with two spikes and a goblin, or the gold side of pillar 2 never starts |
| Spikes hit a random hero, not the front one | Knights tank everything otherwise, and a party of four never loses anyone early |
| Re-arming costs half what it first did | Re-arms ate 86% of what traps earned, so traps felt like a tax |
| Floor 2 costs 250 gold and 14 fame | The bot showed floor 2 was gated by gold, not fame, at 11–15 minutes; this lands it at about 11 |
| Mid-game unlocks keyed to play counters, not floors | The first version unlocked a dozen things at floor 2 and then nothing for 20 minutes. Counters like "150 traps fired" spread them out and reward the style you play |
| The bot reads floor traffic before it builds | Without it, it built traps on floors nobody visited and stalled. A player can see the traffic, so the bot should too |
| Preact for panels | Panels have lots of live numbers, lists and sliders. It is small and saves a home-made renderer |
| Tenant moods update a third as often while you're away | They were a quarter of the offline catch-up time. Moods drift slowly, so bigger, rarer steps give almost the same result |
| Tips have an "until" as well as a "when" | Mort kept saying "put something unpleasant in between" after you already had. A tip now retires once you've done what it suggests |
| One stack for every dialog | Escape used to close only some dialogs, so the next click hit the backdrop of the away report. Now Escape closes the top one, whatever it is |
| The smoke test serves the build from a sub-folder | That's how itch.io and GitHub Pages host it, so a root-relative path would fail the test instead of a player |
| Panels sit in an error boundary | One bad panel blanked the whole interface during testing. Now it shows "Try again" and the game keeps running |
| The Windows exe borrows Edge instead of bundling Electron | 1.9 MB against about 150 MB, and nothing to install: every Windows 10 and 11 PC has Edge, and the C# compiler that builds the launcher. The game runs unchanged in its own app window |
| The exe keeps its own copy of the save | Browsers file saves under the address, port included, so a forced change of port would look like a wiped game. The copy only wins when it's newer, so it can bring a save back but never roll one back |

## Ideas backlog

Things that were left out on purpose.

- A rival landlord with their own building across the road.
- Tenants' association meetings with votes on house rules.
- Seasonal décor for lairs, paid for by the tenants' own savings.
- Daily seed with a shared leaderboard file.
- A sprite pack: drop PNGs into `src/assets/sprites/` named after sprite ids.
