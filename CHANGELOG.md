# Changelog

Notable changes, newest first. Dates are when the work was committed. The `version` in `package.json` moves
only when somebody decides to call something a release, but the web version updates on every push to
`main`, so "Unreleased" work that is on `main` is already live.

## Unreleased

A new game, Freehold, took the place of Dungeon Landlord on 2026-12-23. Entries for it come first. Saves from the old game are
left alone but don't carry over.

### Added
- Messages that say what would help, and take you there. The advice walks back along the chain, so that nobody's told to build a bakery
  when it's the mill that's slow, and if you've built one before, pressing the message puts the pencil in your hand. (2026-12-25)
- Once an island's yours, the steward says when the valuer has started to go off it, and the Crown page says what the most was that he'd
  ever have given. (2026-12-25)
- Playing without the internet. After the first visit the whole game is on the player's device. The page still comes fresh whenever
  there's a connection, so an update is there on the next visit, and *Settings* has a button to install it where the browser makes the
  offer. (2026-12-25)
- The lid of the box, name and all, from the first moment. There used to be an empty table until the game had come down the line.
  (2026-12-25)
- The island shows its news: over thirty pictures, from a fair with a bear to a queue of people who can't sleep. They find somewhere
  empty near the square, move over for whatever you build, and say what they are when pressed. (2026-12-24)
- Weather: cloud, rain, snow, blossom and falling leaves, blizzards in a harsh winter, and an island gone yellow in a dry spell. It never
  touches a rule. (2026-12-24)
- Money you can see. Whatever comes or goes all at once is rung up beside the purse, with coins to follow if it's coming in, and every
  season's turn says what the last one came to. (2026-12-24)
- The inside of the Hall, before anybody's been given a seat in it. (2026-12-25)
- The sound of the place itself: sea, wind and rain, birds in season, and sheep, hammers and a chapel bell if you have them. It has a
  switch of its own, there's one for silence, and so does M. (2026-12-24)
- Building one after another with a finger, without going back to the list for each. (2026-12-24)
- A button that buys whatever you're short of, wherever a price asks for goods: buildings, improvements, repairs and contracts.
  (2026-12-24)
- Dust and bits of paper when something's finished, and for a charter, a great work, the freehold or the handing over, a good deal more
  paper and a party on the green. Buttons give a little when they're pressed. (2026-12-24)
- People come to the Hall wanting an answer: forty-four of them, from the last landlord, who's back for his boots, to a bear. They wait
  outside and never interrupt, apart from the King's collector and news of plague. Each answer says what it costs and what comes of
  it. (2026-12-24)
- A liberty with each of the first three charters: one of three, for good. (2026-12-24)
- Seats at the Hall, one more with each charter, and twelve people who'd like one. Three come looking each season. (2026-12-24)
- Patrons remember. Keep somebody's contracts and they'll do you favours; their rival takes it personally. (2026-12-24)
- Great works: a minster, a guildhall or a lighthouse, in three stages. An island has room for one, and the King won't sign the Royal
  Charter without it. (2026-12-24)
- Three days' notice of whatever's coming, and more with a tavern. (2026-12-24)
- New Year resolutions: three to choose from, and something for keeping one. (2026-12-24)
- Faces for everybody who comes, and for everybody at court. (2026-12-24)
- Settlers are each born to a trade: quicker at it, and quicker to learn it. They find their way to it by themselves, a pair a day.
  Masters teach whoever's beside them, and the first in each trade makes something for the Hall. (2026-12-24)
- A reason to finish, and something to take. Once an island's yours you can hand over the keys: the Crown's valuer puts a figure on it, it
  goes in the records with a map of how you left it, and you choose one of three things to bring to the next. There are twelve.
  (2026-12-24)
- Small print, for anybody who has won: seven clauses that make an island harder and its valuation higher. (2026-12-24)
- Every island is known for something, from herring to an abbey in ruins, and the title says what before you sign. (2026-12-24)
- More reasons to care where things go: brewhouses like farms, weavers like sheep, and a smithy likes a mine and a woodcutter.
  (2026-12-24)
- The whole simulation, without a screen yet: an island from a seed, settlers with purses and moods, 21 buildings, 12
  goods, five markets on one supply-and-demand engine, caravans both ways, loans, contracts, charters, seasons, 12 kinds
  of trouble and luck, and saves that survive being damaged. (2026-12-22)
- An island to play on: a board of 120 hexes that turns with the seasons, a drawing for each building at each size,
  settlers walking to work, and pencil marks that say what a building would make on every hex it could go on. Pages for
  building and for people, files on everything you can press, and a lid for the box. (2026-12-22)
- The market, the towns, the Crown and the accounts: prices with their histories, standing orders, stalls and tolls,
  caravans that can be loaded for you, letters to sign, charters to petition for, books by day and by season, a balance
  sheet, charts and three lenders. A picture for every town and every charter. (2026-12-23)
- What every workplace clears in a day, on its file, on the People page and before you build it, and a warning when the
  treasury won't last the season. (2026-12-23)
- A steward's list that wins the game if you do nothing else, and a player for the balance tool who does exactly that:
  `npm run sim -- 12 8 fair steward`. (2026-12-23)
- Placing a building that nothing on your land will take shows where one could go, what the deeds cost and which to buy
  first. On a phone the board scrolls clear of the bar, so nothing's hidden under it. (2026-12-23)
- A layout for phones held sideways, and room round the edges for a notch. Pages are laid out by the width of their own
  panel, so upright tablets and small windows get them right too. (2026-12-23)
- Browser tests that play the core loop with a mouse, a finger and a keyboard, trade, borrow, keep a contract, win, lose
  and open a damaged save. (2026-12-23)
- `npm run sim`, a bot that plays whole games and prints how they went, and soak tests that check every number in years
  of play, idle and active. (2026-12-22)
- Tests that press anything at random for two years, and that send every action every number it shouldn't get. (2026-12-23)
- Tests of the clock: what each speed is worth, and the same life lived however fast the browser draws. A ring that shows on
  any ground round whatever the keyboard has hold of, and buttons that look pressed with the pointer still on them. (2026-12-23)
- `npm run docs` writes the tables in DESIGN.md from `src/data`, and a unit test fails when they're out of date.
  (2026-12-22)
- `npm run soak`: 116 whole games in about a minute, as 22 kinds of people, from nobody at all to somebody who presses anything. Every
  number is checked every day, and at the end it says whether the game's still the one DESIGN.md describes. The checks on GitHub run it.
  (2026-12-24)
- [AUDIT.md](AUDIT.md), everything found wrong with the game on 2026-12-24, and what became of it. (2026-12-24)
- Wells put fires out, if they're within two hexes. (2026-12-24)
- A dialog for when one of the game's own rules breaks. The clock stops, the colony goes back to its last good copy, and there's a
  save code to send to somebody. It used to carry on from half-way through an hour, and save that. (2026-12-24)

### Changed
- Building something takes two or three presses, down from five. The best place for it is picked out already, and the pencil's put down
  once whoever sent you has what they wanted. (2026-12-25)
- Jobs are sorted by trade, a line to each, with all its hands on one button. Press it for each place in it, and to improve the next of
  them. (2026-12-25)
- Hold down + or − to go on pressing it. (2026-12-25)
- The steward's suggestions say how far along they are, a charter's says what you're still short of, and each opens the right part of its
  page. (2026-12-25)
- A big town runs as smoothly as it did before there was any weather in it, and a season turns without a hitch. Pages with a lot of
  people on them open at once, and the faces follow. (2026-12-25)
- A workplace says it's short of something when it's spent more time waiting than working, and its file says how much of its time it's
  had something to do. It used to say so for an hour at a time. (2026-12-25)
- The steward explains himself once. After that he's a line you can press. (2026-12-25)
- The button for your next charter comes straight after what the Crown wants for it, and what it brings is a list. On a phone held
  sideways the picture goes beside it. (2026-12-25)
- The whole economy, by playing it a few thousand times. (2026-12-24)
  - People expect more to be paid as the place goes up in the world. Pay less than that and some of them leave for a better offer, the
    good ones first.
  - Happy people work faster than they did, and unhappy ones slower, so rent, wages, free suppers and a tavern are all worth thinking about.
  - The court forgets a tenth of your standing every season. It also forgets presents, so they get cheaper again.
  - The Exchequer and the Abbess pay badly and count for a lot at court. The Baron and the Harbourmaster are the other way about.
  - Dues take a share of what the place is worth as well as so much a hex.
  - What you're worth counts goods for what they'd really fetch, so a cellar full of cloth isn't a fortune.
  - The valuer takes off for every year you hang on, not only before the tenth.
  - Once the island's yours you can put up the other two great works.
  - A hard lease is harder in the middle, and takes a year or two longer than a fair one.
- A mill waiting for grain is worth knowing, not trouble, so it no longer gets in front of whoever's at the door. (2026-12-24)
- Visiting caravans pay your toll. There used to be a tariff as well, and it hardly mattered what it was. (2026-12-24)
- Saves are at version 2. Older ones open as they were, with whoever was waiting for an answer at the door. (2026-12-24)
- The leases are different places, not only dearer ones. On a hard one people know what they're worth, and more caravans call. On a
  peppercorn they're easy to please. (2026-12-24)
- The steward drops a suggestion after a year of being ignored, says when your own orders are what's in the way, and still has ideas once
  you've won. (2026-12-24)
- Tooltips name everything that's changing a figure: the news, your rights, whoever's at the Hall, and friends at court. (2026-12-24)
- When something won't fit in your stores however long you save up for it, the button says so. (2026-12-24)
- There's far less on the screen at once. (2026-12-23)
  - The map shows the one message that matters most, and a number for how many more there are.
  - Lists show a picture, a name and one figure or two. Press a line and the rest opens under it.
  - Pages are in parts: Jobs, Settlers and Terms; Market, Towns and Stalls; Contracts and Charters; Books, Charts and Loans.
  - One button stops and starts the clock, and one says how fast. The map has one button instead of three.
  - The title asks for a name and a lease only when you press *New game*.
  - Patterns, frames and stitching are gone from behind the words. The drawings are as they were.
  - News you'd already know about, such as what you've just done, is a sound and not a notice.
- README, ROADMAP, AGENTS and CLAUDE.md are about Freehold. (2026-12-23)
- The Windows program has a new icon, a cottage on its hex, and its launcher passes the browser tests under Mono. It
  hasn't been built on Windows yet. (2026-12-23)

### Fixed
- Two quick presses are for the same thing twice, or not at all. The second used to land on whatever had moved up into its place, so that
  buying the last of the visitors' tools could buy their cloth as well. (2026-12-25)
- If the browser won't keep the game, the map says so, and has a save code ready. Only Settings used to mention it. (2026-12-25)
- Tab stays inside a dialog, wherever the last press was, and the arrows scroll it. (2026-12-25)
- Going back to the title and in again no longer uses up a little more memory each time. (2026-12-25)
- An error if you left the map while it was still zooming. (2026-12-25)
- The last tab's name stays on the screen if a phone's set to large letters. (2026-12-25)
- Pulling a building down says what you'd really get back, and what there'd be nowhere to keep without it. Stone and timber used to vanish
  if the stores were full, and so did whatever was in a storehouse that came down. (2026-12-25)
- A building that's being mended or improved no longer has a button for it that can't be pressed. (2026-12-25)
- A cook who made suppers go further cost you money, because people paid for what went into the pot. (2026-12-24)
- A key pressed as a dialog opened went to whatever was behind it, on a slow enough computer. (2026-12-24)
- A question that opened by itself had its first answer under the keyboard, so somebody reaching for Space to stop the clock could pay
  a war tax. (2026-12-24)
- Turning a page could take seconds, and about twenty of them for one player with a touch screen, because the browser drew
  the whole island again, shape by shape, each time it came back into view. The island and the bigger pictures are now
  printed once and kept. In Safari's engine, at a phone's size, the map comes back in 0.2 s where it took up to 2.8.
  Nothing's printed all at once, so the game answers while it's going on, and tests check that nothing slow to draw
  finds its way back onto a page. (2026-12-23)
- With the clock stopped, the page is left alone. Parts of it used to be written out again ten times a second. (2026-12-23)
- Having the game open in two windows no longer loses days of play. The last one opened has it, and the other stops and says so.
  (2026-12-24)
- Damaged saves are mended where nothing has to be guessed, and turned away where it does. Several used to open and then stop the
  game within a day. (2026-12-24)
- Fires can start in homes, storehouses and the market as well as workplaces. A burnt storehouse loses what there's no longer room
  for. They only ever took workplaces, by mistake. (2026-12-24)
- Amounts that aren't amounts are refused everywhere: a caravan's purse, a standing order, a corner of a loaf from visitors. Settings
  that make no sense go back to how they came. (2026-12-24)

### Removed
- The idle empire: inn, town, guild, dungeon, rivals, war and abdication, with its map, screens, saves, balance bot and
  tests. Its inks, textures, wooden pieces, portraits and music stay, and the new game is drawn with them. (2026-12-22)

Everything else since 2.0.0, which is live.

### Added
- Music, made up as it goes along, with its own switch and volume in Settings. It turns minor while a campaign or a
  raid is under way. (2026-12-22)
- Typecheck, lint, unit tests and the browser test run on every branch and pull request, and must pass before
  `main` is published. (2026-12-22)
- `AGENTS.md`, `ROADMAP.md` and this file, and a "Decisions" section in `DESIGN.md`.
- A landmark with a line of text for every region but your own, and postcards for regions. (2026-12-22)
- Buildings that grow in stages with the business, travellers, smoke, boats and takings floating off the
  roof. (2026-12-22)
- A picture at the head of each page and on each business's deed, with a green house for every milestone and
  a red hotel for every fifth. (2026-12-22)
- The Jost typeface, bundled, so the game still makes no network calls. (2026-12-22)

### Changed
- Once you've taken a dozen regions, the stewards together spend at most a third of what comes in, so you can save
  for the next. The last region used to take the balance bot about two hours, and now takes about 30 minutes.
  (2026-12-22)
- Rebalanced so the game still takes 8 to 10 hours without that wait: more reigns, each gaining ground. The opening,
  up to war, is unchanged. (2026-12-22)
  - Reigns are worth more Crowns, and each Crown adds 0.5% to all pay, from 2%.
  - Regions get steeply dearer after 8, from 12, but by 10 times each, from 12.
  - Old Money costs 200 Crowns, A Name That Haggles 500, Dynasty 1,200 and Living Legends 1,800.
- Saves move to version 8. Older ones still load, keep their perks, and are paid the extra Crowns for past reigns.
  Their bonus from Crowns is smaller than it was, and the next region may cost more. (2026-12-22)
- `npm run sim` takes a seed, and says how long the last region took. It runs about twice as fast. (2026-12-22)
- The whole look: a mid-century property board game replaces navy, gold and outlines. It was then redrawn in
  much finer detail. (2026-12-22)
- Big pictures are drawn once and left alone, and only small pieces move, by CSS. The map takes about a fifth
  of a slow phone's processor, where it used to take nearly all of it. (2026-12-22)
- "Reduce motion" now stills the decoration as well. (2026-12-22)

## 2.0.0 - 2026-12-22

A new game under the same name. Commit `cc14015`; not tagged.

### Added
- The idle empire: inn, town, guild, dungeon and quest board, rivals, price wars and buyouts, war and raids,
  and abdication with Crowns, perks and achievements.
- An SVG kingdom map, a new sound set and a phone layout.
- Unit tests, a browser smoke test and a balance bot for the new rules.
- A web version on GitHub Pages, republished on every push to `main`.

### Removed
- The room-building dungeon tycoon and Phaser. Version 1 saves and `DL1:` codes don't carry over.

## 1.0.0 - 2026-12-21

The first game: a room-building dungeon tycoon on Phaser.

- Raids, traps, tenants, a shop, upgrades, letters, contracts, prestige and offline progress.
- Saves with migrations, export and import, phone and tablet layouts, synthesised sound.
- A single-file Windows program.

The tag `v1.0` is one commit later (`0c41f80`, 2026-12-22) and includes an unfinished redraw of the art.
Its own design document is there too: `git show v1.0:DESIGN.md` (run
`git fetch origin tag v1.0` first if the tag is missing).
