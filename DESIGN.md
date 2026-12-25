# Freehold: design

A medieval colony, run at a profit. You hold an island by lease from the Crown. Settle it, feed it, sell what it
makes, and buy the place outright. That takes five to ten in-game years: an hour or so, with pauses to think.

It took the place of the idle game "Dungeon Landlord", which stays in git history. This was its blueprint before there was
any code, and has been kept true since. The tables are written from `src/data` by `npm run docs`, and a unit test fails when they're out of
date. The formulas are kept by hand, so where they and `src/sim` disagree, the code is right.

## Milestones

- [x] 1. Scaffold and legacy cleanup: old game out, an empty shell boots, every check is clean
- [x] 2. Headless simulation: clock, chains, markets, treasury, loans, caravans, contracts, events, saves, soak tests
- [x] 3. Playable world: board, placement, construction, jobs, needs
- [x] 4. Interface: market, trade, contracts, loans, ledger, charts, alerts
- [x] 5. Balance, cleanup, docs

## Pillars

1. **One loop of money.** Wages go out on payday and come back over your own counter. Profit is whatever the colony
   makes beyond what it eats, and only outsiders can pay you for that.
2. **Every price is an argument.** Prices come from stock and flow, never from a script. Sell too much and you've
   talked it down; run short and you'll pay for it.
3. **Winter is a cost.** Autumn is cheap and full, winter is short, dark and hungry. Storage, fuel and credit are
   how you cross it.
4. **Land is the board.** One building to a hex, so where it stands matters and more land is an investment.
5. **No two islands the same.** What you claim, who you seat, whom you please, whom you turn away and what you leave standing
   all change the rules, and nobody gets to have everything.
6. **Deadpan.** The voice is property management. It's a tenancy with sheep.

## Format and look

- **A hex board beside a ledger.** The colony is a board of 120 hexes, 10 by 12, drawn as cardboard tiles in the sea.
  Beside it (or below, as tabs, at 820 px and under) is the ledger: Build, People, Trade, Crown, Accounts.
- **Written as SVG, printed on canvas.** Every drawing is a Preact component made of SVG. Icons are shown as they are. The
  island and the bigger pictures are printed once and kept (decision 22). Above the island is a thin sheet of small
  moving pieces, animated by the browser's compositor.
- **Mid-century board game:** flat colour, square corners, no outlines or gloss. Light from the left, a darker plane
  on the right, a hard shadow falling up and to the right, fine engraved lines inside flat shapes. This is the look
  the owner asked for, so new drawings match the detail of the old ones.
- **The board turns with the year.** Ground and leaves take their inks from the season: blossom, green, rust, snow. A dry spell has a
  set of its own.
- **There's weather,** a couple of days of each: cloud, rain, snow, falling leaves. It's worked out from the island's seed and the day,
  and does nothing at all, except that a harsh winter is always a blizzard and a dry spell never rains. The dial says what it is.
- **Whatever's going on is out there to be seen.** Every event has a picture on a hex, or somewhere it shows: a fair with a bear on the
  green, tents along the King's Road, a barrier at the gate, a queue of people who can't sleep. They choose somewhere empty near the
  square, keep to it, and move over for anything you build. Press one and it says what it is, how long it'll be there, and what it does.
- **The place can be heard,** under the music: the sea always, wind and rain by the weather, birds by the season, crickets in summer and a
  fire in winter. There are sheep if there's a sheepfold, a bell if there's a chapel, and hammering while there's somebody to hammer
  and the clock's going. It's all made in code, like the music and the effects, and each of the three has its own switch.
- **Busy pictures, quiet pages.** Pattern, shadow and detail are for the drawings. Words sit on plain paper with a thin line
  between one row and the next, and controls are flat (decision 24).
- **Ink:** `#22202b` ink, `#fffdf6` paper, `#f6ecd6` cream (something to press), `#f2b632` mustard, `#c93a22` tomato (the one
  thing to press next, or trouble), `#1a6169` teal (how full, or how far). Type is Jost, with tabular figures.
- Colour never works alone: it comes with a word, an icon or a shape. Everything is drawn in code.

## Modules

```
src/data/    content and balance numbers, typed. No logic, no imports from sim
src/sim/     every rule, pure TypeScript. No DOM, no clock, no Math.random. Runs headless in Node
src/render/  everything drawn: art/ (inks, textures, goods, portraits), board/ (land, buildings, whatever moves), and the
             press that prints it
src/ui/      controls: top bar, ledger pages, inspectors, dialogs, charts
src/app/     glue: game loop, speed, autosave, settings, interface state
src/audio/   Web Audio synth: effects and music
tools/       everybody who plays it headless (sim/), tables for this file (docs.ts), static server, Windows launcher (exe/)
tests/unit   Vitest, with a year of everybody in it; tests/e2e Playwright
```

`src/sim` may import only `src/data`. ESLint and `tsconfig.sim.json` (no DOM library) enforce it. The interface reads
state and calls `dispatch(sim, action)`, which answers `{ ok: true }` or `{ ok: false, why }` in words for players.

## Time and chance

- **A tick is an hour.** 24 to a day, 12 days to a season, 48 days to a year. 1× is 4 ticks a second, so a day is
  6 s and a season 72 s. 2× and 3× run more ticks, never longer ones. Pause runs none, and a new game starts paused.
- **Daylight** is when work happens: 12 hours in spring, 15 in summer, 11 in autumn, 8 in winter.
- **Each day,** in this order. *Midnight:* markets move, upkeep is paid, interest accrues, debts and deadlines fall
  due; on the first of a season dues are paid, the accounts are closed, the season's event is drawn, patrons forget a little and
  new people come looking for a seat at the Hall. *Dawn:* newcomers arrive, homes and jobs are shared out, two people may change
  places, caravans call and set off, and somebody may knock. *Daylight:* every hour things are built and made. *Noon:* standing orders trade. *Eight in the
  evening:* wages are paid, then settlers pay rent, shop, eat, warm up and make up their minds, and the Hall is paid. Caravans,
  events, callers, the year's resolution and goals are looked at every hour.
- **Chance** is mulberry32, with a separate stream each for land, people, markets, events, offers, the road, callers and the Hall,
  all kept in the save. The same seed and the same actions give the same game, to the last coin.

## State

One plain JSON object, typed and commented in `src/sim/types.ts`:

| Part | Fields |
|---|---|
| The game | `v seed rng tick name lease next count goal goalSince broke over won` |
| The colony | `land[] buildings[] settlers[] gate coin stock wear policy` |
| Markets | `markets` (stock, flow and drift of each good in each of five markets), `prices` (96 days each), `orders stalls` |
| The road | `caravans visit nextVisit goodwill` |
| The Crown | `rank standing gifts contracts nextOffer favour liberties` |
| The news | `events` (what's going on, and until when) and `coming` (what's drawn, and whether you've been told) |
| The Hall | `callers nextCaller later` (who's at the door, who's next, and who said they'd be back), `household candidates resolve shown` (masterpieces) |
| The lease | `clauses heirloom trait` |
| Money | `loans blacklist ledger` (books for the day, the season and 40 seasons past, and daily charts), `flows pace` |

The runtime wrapper `Sim` adds a plan of the board (what's on each hex, walks to the nearest store, room in the stores)
and an outbox of events for toasts and sounds. Neither is saved.

## The start

An hour before dawn on the first day of spring: a Hall, a cottage, a woodcutter, eight settlers with 30 marks each, and
in the store 40 timber, 12 stone, 40 firewood, 72 bread, 24 fish, 4 tools, 2 cloth and 6 ale. That's 12 days of food.
The lease sets the money, how hard the Crown is, and what sort of place it is. A hard one isn't only dearer: people there know what they're
worth, and so do the caravans that keep calling.

<!-- table:leases -->
| Lease | Marks | Dues | Charter fees | Trouble, a season | And |
|---|---|---|---|---|---|
| Peppercorn lease | 900 | ×0.5 | ×0.75 | 50% | +4 mood, people expect half a mark a day less and your market gets through 10% less. |
| Fair lease | 600 | ×1 | ×1 | 70% |  |
| Hard lease | 400 | ×2.5 | ×1.5 | 90% | People expect half a mark a day more and other towns’ caravans call 50% more often. |
<!-- /table -->

Every island's known for something. It goes by the island's number, the title says what it is before you sign, and it's under "What you
signed" on the Crown's page afterwards. It's worth building for, and never worth so much that nothing else is.

<!-- table:traits -->
| Known for | Which means |
|---|---|
| Herring | Fisheries make 25% more. |
| Old oaks | Woodcutters make 25% more. |
| Good stone | Quarries make 35% more and farms make 6% less. |
| Sheep walks | Sheepfolds make 30% more. |
| Red streams | Mines make 35% more. |
| Wild hops | Brewhouses make 30% more. |
| A holy well | People fall ill 40% less often and other towns’ caravans call 25% more often. |
| Mild winters | Homes burn 25% less firewood. |
| Deep water | The road takes 12% less time and towns charge your caravans 20% less duty. |
| A steady wind | Mills make 35% more and bakeries make 8% more. |
| An abbey in ruins | Building costs 12% less money. |
| Passing trade | Other towns’ caravans call 50% more often and 15% more settlers come. |
<!-- /table -->

## Land

Pointy-top hexes. Terrain is grown from the seed: an island with a mere (small lake) near the middle, hills around a
mountain, woods, good soil and meadow. The Hall starts on the central meadow with 14 hexes leased: at least 3 of forest,
2 of good soil, 1 of hills, 4 of meadow, and open ground beside water. `tests/unit` checks 250 seeds for that.

<!-- table:terrain -->
| Terrain | Deed | Takes |
|---|---|---|
| Meadow | 1 | Anything but a woodcutter, quarry, iron mine |
| Good soil | 1.3 | Anything but a woodcutter, quarry, iron mine |
| Forest | 1.1 | Woodcutter only |
| Hills | 1.2 | Anything but a woodcutter, farm, iron mine |
| Mountain | 1.5 | Iron mine only |
| Water | Not for sale | Nothing |
<!-- /table -->

Farms on meadow yield 65%. Clearing a forest costs 15 marks and gives 12 timber and a meadow.

**Deeds.** You can build only on land you lease. A hex next to yours costs `30 × deed × 1.06^(owned − 14)`.

**Cartage.** Output walks to the nearest Hall or storehouse, `d` hexes by land: `max(55%, 100% − 7% × (d − 1))`.

## Goods

<!-- table:goods -->
| Good | Price | Flow | e | Loads | Guild | Demand by season | Supply by season |
|---|---|---|---|---|---|---|---|
| Timber | 3 | 4 | 0.65 | 2 | Builders | 1.2, 1.3, 1, 0.6 | 1, 1, 1, 0.9 |
| Firewood | 1.5 | 8 | 0.75 | 1 | Builders | 0.9, 0.6, 1.2, 1.9 | 1, 1.1, 1, 0.8 |
| Stone | 4 | 3 | 0.6 | 3 | Builders | 1.2, 1.3, 1, 0.6 |  |
| Grain | 1.8 | 7 | 0.75 | 1 | Victuallers |  | 0.7, 0.9, 1.8, 0.6 |
| Flour | 2.4 | 5 | 0.7 | 1 | Victuallers |  | 0.8, 0.9, 1.5, 0.8 |
| Bread | 2.5 | 5 | 0.8 | 1 | Victuallers |  | 0.85, 1, 1.35, 0.8 |
| Fish | 2.5 | 5 | 0.8 | 1 | Victuallers |  | 1.1, 1.25, 1, 0.6 |
| Ale | 2.8 | 4.3 | 0.65 | 1 | Victuallers | 1, 1.35, 1.1, 0.85 | 0.9, 1, 1.15, 0.95 |
| Wool | 5 | 2.4 | 0.6 | 1 | Drapers |  | 1.7, 1.1, 0.8, 0.6 |
| Cloth | 15 | 0.9 | 0.5 | 1 | Drapers | 0.9, 0.7, 1.3, 1.25 |  |
| Iron ore | 5 | 2.4 | 0.6 | 2 | Smiths |  | 1, 1.2, 1, 0.7 |
| Tools | 20 | 0.7 | 0.5 | 1 | Smiths | 1.3, 1, 1.1, 0.7 |  |
<!-- /table -->

Price is the usual one. Flow is units a day in a market of size 1, and `e` is how hard the price answers to a shortage.
Seasons run spring, summer, autumn, winter, and a blank is 1 all year.

The Hall keeps 100 of each good and every storehouse 100 more. A full store stops work.

## Buildings

One to a hex. Marks and materials are paid when it's placed. A site gets through one crew-day a day, plus one for
each idle settler, up to three.

<!-- table:buildings -->
| Building | Charter | Marks | Materials | Crew-days | Upkeep | Hands | Does |
|---|---|---|---|---|---|---|---|
| Hall | From the start |  |  |  | 1 |  | 4 beds, comfort 50; stores 100 of each |
| Cottage |  | 40 | 10 timber | 2 | 0.2 |  | 4 beds, comfort 60 |
| Townhouse | Market | 150 | 14 timber, 16 stone, 2 tools | 5 | 0.8 |  | 8 beds, comfort 86 |
| Storehouse |  | 70 | 16 timber | 3 | 0.6 |  | stores 100 of each |
| Woodcutter |  | 45 | 4 timber | 2 | 0.5 | 2 | 2 timber per 8 h; 4 firewood per 8 h |
| Fishery |  | 55 | 8 timber | 2 | 0.5 | 2 | 3 fish per 9 h (1, 1.2, 1, 0.6) |
| Farm |  | 60 | 6 timber | 2 | 0.5 | 3 | 5 grain per 10 h (0.8, 1.2, 1.9, 0); 3 firewood per 10 h (0, 0, 0, 1) |
| Sheepfold | Village | 80 | 14 timber | 3 | 0.7 | 2 | 2 wool per 12 h (1.5, 1.2, 0.8, 0.5) |
| Quarry |  | 80 | 10 timber | 3 | 0.8 | 3 | 2 stone per 9 h; comfort −10 next door |
| Iron mine | Market | 220 | 24 timber, 6 stone | 6 | 2 | 3 | 2 iron ore per 11 h; comfort −10 next door |
| Mill |  | 130 | 14 timber, 8 stone | 4 | 1.2 | 2 | 10 grain to 10 flour per 7 h |
| Bakery |  | 110 | 8 timber, 10 stone | 3 | 1 | 2 | 6 flour, 1 firewood to 10 bread per 8 h |
| Brewhouse | Village | 150 | 12 timber, 8 stone | 4 | 1.2 | 2 | 6 grain, 1 firewood to 8 ale per 10 h |
| Weaver’s loft | Village | 160 | 14 timber, 4 stone | 4 | 1.2 | 2 | 3 wool to 2 cloth per 14 h |
| Smithy | Market | 240 | 10 timber, 18 stone | 5 | 1.8 | 2 | 3 iron ore, 2 firewood to 2 tools per 18 h; comfort −10 next door |
| Well |  | 35 | 8 stone | 2 | 0.1 |  | comfort +12 within 2, less illness |
| Tavern | Village | 130 | 14 timber, 6 stone | 4 | 1 | 1 | serves ale within 3; you hear what’s coming 3 days sooner, while it’s staffed |
| Chapel | Market | 260 | 12 timber, 28 stone | 7 | 1.2 | 1 | mood +7 within 4 |
| Market square |  | 90 | 12 timber | 3 | 1 |  | full-sized market, stalls, visiting caravans |
| Caravan yard | Village | 190 | 20 timber | 4 | 1.5 | 2 | one caravan of 60 loads |
| Counting house | Market | 480 | 16 timber, 30 stone, 4 tools | 8 | 2.5 | 2 | interest is 25% less; stalls pay 50% more, while it’s staffed; the Goldsmiths |
| Minster | Borough | 700 | 70 stone, 30 timber | 10 | 4 |  | +8 mood; 40% more settlers come; other towns’ caravans call 40% more often, once all three stages are done |
| Guildhall | Borough | 700 | 50 stone, 50 timber | 10 | 4 |  | your market gets through 40% more; stalls pay 2.5 times as much; your merchants keep 40% less for themselves, once all three stages are done |
| Lighthouse | Borough | 700 | 80 stone, 20 timber | 10 | 4 |  | the road takes 25% less time; caravans carry 40% more; towns charge your caravans 50% less duty, once all three stages are done |
<!-- /table -->

Workplaces and stores improve twice, for 90% of their price and 60% of their crew-days each time: one more hand and 12%
more output, or 60 more of each good, or 30 more loads. Upkeep goes up by half each time. The first improvement takes a
village charter and the second a market charter. Pulling something down gives back half its materials and a quarter of
its marks, or everything if it was never finished. Mending costs 40% of the price.

**Neighbours** make a workplace faster, for each hex beside it:

<!-- table:neighbours -->
| Building | Beside | Each | At most |
|---|---|---|---|
| Woodcutter | Forest | +10% | +40% |
| Fishery | Water, past the first | +12% | +36% |
| Farm | Good soil | +8% | +24% |
| Sheepfold | Open ground | +8% | +40% |
| Quarry | Hills | +10% | +30% |
| Quarry | Mountain | +10% | +30% |
| Iron mine | Mountain | +10% | +30% |
| Iron mine | Hills | +10% | +30% |
| Mill | Farm | +10% | +30% |
| Bakery | Mill | +10% | +10% |
| Brewhouse | Farm | +10% | +20% |
| Brewhouse | Water | +10% | +10% |
| Weaver’s loft | Sheepfold | +10% | +20% |
| Smithy | Iron mine | +10% | +10% |
| Smithy | Woodcutter | +10% | +10% |
<!-- /table -->

## Work

Every daylight hour each staffed workplace gains worker-hours:

`Σ hands (0.6 + 0.5 × mood) × (1 + 0.2 × skill) × (1.15 if born to it) × season × site × cartage × level × tools × events`

- Seasons are in the table of buildings. *Events* is everything else in force: see "What changes the rules".
- Skill grows from 0 to 1 over 48 days in the same trade, and starts again in a new one. It takes half as long for somebody born to
  the trade, and half as long beside a master of it, or a quarter for both.
- Without tools in the store everyone works at 80%. Working wears out one tool per 40 worker-days.
- A batch takes its inputs when it starts and gives its output when its hours are done. It won't start without room.
- A workplace is said to be waiting, for an input or for room, once it's worked less than 40% of the last 12 hours or so of daylight. It's
  let off at 60%, or when there's enough for four batches. That's only for what's said about it: the work goes hour by hour.

At usual prices a worker adds about 9 to 14 marks a day and is paid 5, before upkeep, winter and bad temper.

**Everybody's born to something:** one of the eleven trades that make goods, and born smiths are half as common as the rest. Each
morning one pair of settlers changes places, if it puts at least one of them in the trade they were born to and wouldn't throw away more
than a trade's worth of learning between them. Masters stay where they are, and so does anybody you've placed by name. So nobody has to
shuffle jobs, and a settlement full of born weavers is a reason to keep sheep.

**Masters** have nothing left to learn, and teach whoever works beside them. The first in each trade makes something to prove it. It goes
on show in the Hall, where it's worth 2 standing once and 0.5 mood for good, so there's something in having a few of every trade.

<!-- table:masterpieces -->
| Trade | What a master of it makes |  |
|---|---|---|
| Woodcutter | A chair | Out of one tree, without a nail in it. Nobody’s allowed to sit on it. |
| Fisher | A net | So fine that it caught the smell. It’s been hung up in the Hall, over your objections. |
| Farmer | A turnip | It took four people to get it to the Hall, and it won’t go back through the door. |
| Shepherd | A sheep | It comes when it’s called. The others are watching it closely. |
| Stonecutter | A stone face | For over the Hall door. It’s a good likeness, and we’ve agreed not to say whose. |
| Miner | A lump of ore | The size of a pig. It’s been given a name, and a place by the fire. |
| Miller | A sack of flour | So white that people have been coming in to look at it. |
| Baker | A loaf | In the shape of the Hall, with you in it. Nobody can bring themselves to eat it. |
| Brewer | A barrel | Of something dark. It was going to be kept for the King. There’s about half left. |
| Weaver | A hanging | Four feet across, with the whole island on it. Everybody’s found themselves. |
| Smith | A lock | Nobody can open it. It’s on the strongroom. We’re working on it. |
<!-- /table -->

## Settlers

Each has a name, a face, a trade they were born to, a purse, a home, a job, a skill, a coat, and food, warmth and mood from 0 to 100.

| Need | A day's worth | Going without |
|---|---|---|
| Food | 1 bread or fish, or 1.5 grain as gruel | −22, against +25 when fed |
| Warmth | firewood 0.25, 0.1, 0.35, 0.8 by season; half as much again if homeless | −10, 0, −14, −30 by season, against +20 |
| Shelter | the comfort of their home, wells and neighbours included | 0 |
| Clothes | 1 cloth per 40 days, 24 in winter | 30% more firewood, mood −5 |

They buy from your store at the local price, times your **provisions** policy (full, half or free). If you're out,
they buy from the merchants, and the money leaves. Out of money, they run up a **slate** of up to 20 marks with you,
and it comes out of their wages.

**Mood** moves a quarter of the way each day towards `28 × food + 20 × warmth + 20 × shelter` (as shares of 100), plus
`7 × (wage − what's usual)` up to ±14, minus `14 × (rent − 0.4)`, plus tavern and ale 8, chapel 7, two kinds of food 4, and
minus unpaid 14, idle 8, slate 6, gruel 6, ill 6, no coat 5, plus 8 for half-price provisions or 15 for free ones, and
whatever is going on. Mood is worth having for itself: a worker's pace is `0.46 + 0.7 × mood`, so a delighted colony gets half as much
again done as a grumbling one.

**What people expect.** The usual wage goes up with each charter (they're in the table under "Crown"), by half a mark for every
20,000 marks the place was worth at the end of last season, and by half a mark on a hard lease. It's half a mark less on a peppercorn. Pay
under it and, besides the mood, each worker has a 1.2% chance a day for each mark you're short of leaving for a better offer. For a master
of their trade it's twice that. The People page says what's usual and why, and the steward says so when you fall behind.

**Coming and going.** `pull = (mood − 45) / 50 + 0.06 × vacancies (to 0.3) − 0.12 × jobless + 0.12 × charter`. Each day
`0.5 × pull × min(1, free beds / 3)` of a settler arrives. It's what people say about the place that brings others, so wages only count
for as much as they please. After six days under 25 mood somebody leaves, and so does anyone without a job who has gone two nights without
supper because their credit has run out: a tenth of the colony a day at most. From the second day with nothing in them, or frozen, a
settler has a 60% chance a day of leaving instead, and on the fourth they die of it. A death puts the colony in mourning: mood −5 for 6
days.

**Fire** starts in anything with timber in it, and shuts it until it's mended. A burnt home turns people out of doors, and a burnt
storehouse loses whatever there's no longer room for. A well within two hexes puts it out first.

**Illness.** 0.4% a day, 1.6% if cold or hungry, half as likely by a well. It lasts four days, without work or wages.

**Jobs.** You set how many hands each workplace wants; idle settlers fill the places, best-suited first, and
workplaces marked "first pick" go first. You can also give any settler any job by name, and they'll stay in it. If there's no place going,
whoever's least use there changes with them.

## Markets

Your market and four towns run on one engine. For each good a market has a stock `S`, a normal stock
`N = flow × 6 days`, and a price:

`price = usual × local bias × clamp((N / S)^e, 0.4, 2.5)`, with `e` from 0.5 (cloth) to 0.8 (bread)

Each midnight merchants bring and buy, more or less as the price suggests. With `r` the clamped part above:

`in = flow × season × events × r^0.8`, `out = flow × season × events × r^−0.8`, each nudged by a slow random drift

- **Buying or selling** walks along the curve: the bill is the area under the price between the stock before and
  after, so a big sale costs itself money and splitting it gains nothing. Merchants keep 5% each way.
- **Your market's size** is `(0.8 + settlers / 40) × (1 − 3 × toll)`, and 45% of that until there's a Market square.
  Each stall let to a guild adds 60% to its goods. A market takes a few days to grow into a new size.
- **Standing orders** per good: keep so many, sell the rest at noon while the price is over 70% of usual, or buy up to
  that many while it's under 150%.
- The last 96 days of every price are kept, and that's what the charts draw.

<!-- table:towns -->
| Town | Days away | Size | Cheap | Dear |
|---|---|---|---|---|
| Ashby Fen | 2 | 2 | grain 0.65, flour 0.7, bread 0.8, ale 0.85 | stone 1.5, timber 1.35, tools 1.3, firewood 1.3, cloth 1.15 |
| Cragfast | 3 | 2 | iron ore 0.6, stone 0.65, tools 0.85 | bread 1.5, ale 1.5, flour 1.45, fish 1.4, grain 1.4, cloth 1.2, firewood 1.15 |
| Wether Down | 3 | 1.8 | wool 0.6, cloth 0.85 | firewood 1.5, tools 1.35, bread 1.35, timber 1.35, grain 1.25, ale 1.2, fish 1.2 |
| Merrowport | 4 | 3.2 | fish 0.55 | timber 1.5, cloth 1.45, tools 1.4, iron ore 1.35, ale 1.3, stone 1.2, wool 1.2 |
<!-- /table -->

**Your caravans** carry 60 loads to a town, sell along its curve, buy what you listed with the takings and any coin
you sent, and walk back. Duty is 12% less 0.1% per point of goodwill, which starts at 20 and grows by one for every 60
marks traded. The road costs 4 marks a day, takes 1.4 times as long in winter, and 4 trips in 100 are robbed of 40%
unless you pay 15 for guards. A repeating caravan waits for 60% of its load.

**Their caravans** call every 10 to 16 days if you have a square, `1 + 3 × toll` times as long between visits and
half as long again in winter. They stay three days with `40 + settlers` loads. They trade with your merchants wherever
the price gap beats the toll and 10% carriage, and with you at their own prices, 10% carriage each way.

## Money

| In | Out |
|---|---|
| Sales to settlers, to merchants, abroad | Wages |
| Contracts and goals | Upkeep |
| Rent | Goods bought |
| Toll, on merchants' sales and on what visiting caravans trade | Haulage and guards |
| Stalls, 2 a day each | Interest |
| | Crown dues, war tax, penalties |

<!-- table:policies -->
| Policy | From | To | Starts at |
|---|---|---|---|
| Wage, a day | 2 | 10 | 5 |
| Rent, a settler a day | 0 | 2 | 0.4 |
| Toll on merchants’ sales | 0% | 25% | 5% |
| Provisions, against the market price | free | full | full |
<!-- /table -->

- **Operating profit** is the two columns. Building, land, charters and loans are shown apart, as investment.
- **What a workplace clears** in a day is what it makes, less what goes into it, both at your own market's prices, less
  wages and upkeep. Every workplace's file, the People page and the Build page show it.
- **Toll** shrinks trade by three times its rate, so it earns most near 17% and costs you prices well before that.
- **Crown dues** are `(2 × hexes + 1% of net worth) × (1 + 0.25 × charter) × lease` each season.
- **Net worth** is coin, goods for what the merchants here would give for the lot today, goods and coin on the road, buildings at 60% and
  deeds at 80% of cost, less debts. A mountain of cloth is worth what a mountain of cloth would fetch, which isn't much.

**Loans** compound: every midnight what's owed is multiplied by `(1 + rate)^(1/12)`, so the rate is what a season costs.
You can't owe more than half your net worth, or 300 if that's more.

<!-- table:lenders -->
| Lender | Up to | A season | Term | Needs |
|---|---|---|---|---|
| The Abbey | 400 | 3% | 6 seasons |  |
| Bardolf & Sons | 1,500 | 5% | 8 seasons | Village |
| The Goldsmiths | 5,000 | 4% | 10 seasons | Market, Counting house |
<!-- /table -->

A loan not repaid by its day is taken from the treasury. If that isn't enough the bailiffs take goods at 60% of their
price, standing drops 15, nobody lends for 4 seasons, and what's left puts the treasury below zero.

**Insolvency.** Below zero, nothing can be built or bought and wages stop. The overdraft costs 0.5% a day. After 12
days in a row the Crown takes the lease back.

## Crown, contracts and charters

**Standing** runs from 0 to 100 and starts at 20. A contract kept is worth 3 to 6, more for a big one, times whatever that patron's word
counts for. A season's dues paid are worth 1, and a gift at court 5 for 100 marks, half as much again each time. A contract broken costs 8,
a loan defaulted on 15. The court forgets a tenth of it at the end of every season, and one gift, so it has to be kept up: one contract a
season holds it at about 50, and two at about 90.

**Contracts** come from the Exchequer and four patrons, every 5 to 10 days, and an offer stays open for 6. Three can be
signed at once. They ask for goods worth `(60 + 12 × settlers) × 0.7 to 1.6`, and 1.4 times that for a borough, within
12 to 24 days, for 1.3 to 1.75 times the usual price, times what that patron pays. Goods can be handed over in parts. Late
means no pay, a penalty of 35% of the reward, and lost standing.

<!-- table:charters -->
| Charter | Settlers | Standing | Fee | People expect | Gives |
|---|---|---|---|---|---|
| Lease |  |  |  | 5 a day | Fourteen hexes and the benefit of the doubt |
| Village charter | 14 |  | 200 | 5 a day | One of three liberties. A seat at the Hall, for somebody useful. Sheepfolds, weavers, brewhouses and taverns. Caravan yards. First improvements. Loans from Bardolf & Sons |
| Market charter | 26 | 25 | 800 | 5.5 a day | One of three liberties. A second seat at the Hall. Iron mines and smithies. Townhouses and a chapel. A counting house, and loans from the Goldsmiths. A third market stall. Second improvements |
| Borough charter | 42 | 40 | 2,500 | 6 a day | One of three liberties. A third seat at the Hall. The right to begin a great work. A fourth market stall. Bigger contracts |
| Royal Charter | 60 | 60 | 7,000 | 7 a day | The freehold. A fourth seat at the Hall |
<!-- /table -->

The lease multiplies the fees. The Royal Charter also takes a finished great work: see below.

**Liberties.** Three come with each of the first three charters, and you claim one. It's for good, and so is not having the others.
A sensible island has claimed for what it already does; an interesting one, for what it's about to.

<!-- table:liberties -->
| Liberty | With a | Does |
|---|---|---|
| Common of pasture | Village | Farms make 15% more and sheepfolds make 25% more. |
| Estovers | Village | Woodcutters make 25% more and homes burn 25% less firewood. |
| Sanctuary | Village | 50% more settlers come and +3 mood. |
| Court of pie powder | Market | Your market gets through 25% more and your merchants keep 40% less for themselves. |
| Assize of bread and ale | Market | Bakeries and brewhouses make 25% more and a supper takes 8% less food. |
| Murage | Market | Building costs 25% less money and upkeep is 25% less. |
| Quittance of toll | Borough | Towns charge your caravans 75% less duty and caravans carry 25% more. |
| View of frankpledge | Borough | Everybody gets 8% more done. |
| Free burgage | Borough | Rents bring in 60% more and +4 mood. |
<!-- /table -->

**Patrons.** The five who write aren't alike. The Baron pays best and nobody at court cares what he thinks; the Exchequer pays worst and
everybody does. So an offer's worth looking at for who it's from, and what you want at the moment, money or a charter.

Each has a favour for you, from 0 to 10, starting at 2. A contract kept adds 2, and takes 1 off with that patron's rival. A broken one
takes 3. It fades by a quarter each season, and somebody who thinks well of you writes more often: 20% likelier for each point. At 5
they're a friend, and do this for as long as they stay one:

<!-- table:patrons -->
| Patron | Pays | Standing | Rival | For a friend |
|---|---|---|---|---|
| The Exchequer | ×0.9 | ×1.4 | The Harbourmaster | Crown dues are 25% less. |
| The Castellan | ×1 | ×1 | Nobody | Your caravans are never robbed. |
| The Abbess | ×0.85 | ×1.25 | The Baron | People fall ill 40% less often and +3 mood. |
| The Baron | ×1.2 | ×0.6 | The Abbess | Contracts pay 12% more. |
| The Harbourmaster | ×1.1 | ×0.75 | The Exchequer | The road takes 12% less time and towns charge your caravans 30% less duty. |
<!-- /table -->

**Winning:** buy the Royal Charter, or be worth 30,000 marks and be called a Merchant Prince. You can play on.
**Losing:** 12 days insolvent, or nobody left.

## What changes the rules

There's one mechanism. An **effect** names a stat, and multiplies it or adds to it. The news, liberties, officers, friends at
court, staffed buildings, finished great works, what's on show in the Hall, the lease, what the island's known for, heirlooms and
clauses each hold a list of them, and nothing else in the game can change a rule. A rule that can be changed asks for its stat once (`times` and `plus` in `src/sim/force.ts`), so everything in
force is counted, in one place, with a line in the tooltip for each. The words on every button and card are written from the
same figures, and a test measures what each effect in the data does to the rule it names.

The stats are: work (everybody's, or one trade's), learning, crews, what building and upkeep cost, room in the stores; mood,
illness, arrivals, what people burn and eat, rent; the size of your market, the merchants' cut, what stalls pay, demand for and
supply of any good; the road, loads, duty, robbery, visits; dues, contracts' pay and standing, interest, warning of what's coming,
and seats at the Hall.

## The Hall

**Seats.** Charters bring one, two, three and then four. Each season three people come looking for a place, and wait until the next.
They're paid every evening, half as much again with each charter after the first, and leave if they haven't been for three days.
There are twelve of them and never enough chairs, which is the idea. Some answers to callers are only there if the right one's at
the table.

<!-- table:officers -->
| Who | Post | Marks a day | Does |
|---|---|---|---|
| Dame Ysolde Crake | Herbalist | 3 | People fall ill 65% less often and +2 mood. |
| Brother Hob | Almoner | 5 | +6 mood. |
| Old Perkin | Ratcatcher | 3 | Stores hold 30% more. |
| Sir Guy de Bray | Marshal | 5 | Caravans are robbed 80% less often and the road takes 15% less time. |
| Wat Stonor | Mason | 5 | Building costs 15% less money and crews work 50% faster. |
| Agnes Furlong | Reeve | 5 | Farms and sheepfolds make 18% more. |
| Crispin Holt | Master of works | 6 | Everybody gets 8% more done and −4 mood. |
| Silas Penny | Chapman | 5 | Your merchants keep 60% less for themselves and other towns’ caravans call 35% more often. |
| Fulk Trumpington | Herald | 5 | Contracts bring 50% more standing and contracts pay 8% more. |
| Mother Gammon | Cook | 5 | A supper takes 15% less food and +2 mood. |
| Brother Anselm | Clerk | 4 | Crown dues are 40% less and interest is 30% less. |
| Mistress Quill | Schoolmistress | 4 | People learn a trade 2.5 times as fast. |
<!-- /table -->

**Callers** come to the door wanting an answer. The last landlord comes on the third day, the next on the ninth or after, and then
somebody every 6 to 11 days, one at a time, and nobody while the gates are shut. Whoever comes is drawn by weight from everybody
whose conditions are met, and is a quarter as likely once they've been. They wait outside for a few days, and never interrupt:
silence is an answer too, and they say which. Only the King's collector and news of plague stop the clock.

What they ask and offer grows with the colony: goods with its people, over ten, and marks with its people or with what it's worth,
whichever is more. Every button says what it costs and exactly what comes of it, or how often, and is written from the figures
that the rule uses. Some start things (a ballad, pilgrims, a holiday, a smell) that are effects like any other for as long as
they last. Being talked about changes everybody's mood for 15 days, less as the days go by.

<!-- table:callers -->
| Caller | Weight | Comes | Waits | Answers |
|---|---|---|---|---|
| The last landlord |  | when there’s a reason | 6 days | 3 |
| A bard | 3 | 10 settlers | 5 days | 4 |
| A pardoner, with a box | 3 | 12 settlers | 5 days | 3 |
| An alchemist | 3 | a village charter | 5 days | 3 |
| A fisherman, out of breath | 3 | a fishery | 3 days | 3 |
| A settler, with a list | 3 | 18 settlers | 4 days | 4 |
| A clerk from the Exchequer | 3 | 14 settlers | 4 days | 3 |
| Three families of tinkers | 3 | 9 settlers | 4 days | 3 |
| A settler, with a pot | 3 | 10 settlers | 4 days | 3 |
| A company of players | 3 | 12 settlers | 4 days | 3 |
| A settler, holding somebody’s hand | 3 | 12 settlers | 6 days | 3 |
| Brother Wilfrid, looking up | 2 | 10 settlers; once | 3 days | 4 |
| An old woman with a map | 3 | 1 deed bought | 4 days | 2 |
| A philosopher | 2 | 16 settlers | 5 days | 2 |
| A barber | 2 | 12 settlers | 4 days | 3 |
| A glazier | 2 | 16 settlers; once | 5 days | 3 |
| A man with an almanac | 3 | 2 seasons | 4 days | 2 |
| The Castellan’s sergeant | 2 | a village charter | 5 days | 3 |
| A man who isn’t here | 3 | a village charter | 3 days | 3 |
| Nobody, and a basket | 2 | 16 settlers; once | 3 days | 2 |
| A lady in a very good coat |  | when there’s a reason | 5 days | 2 |
| A settler, rather pale | 3 | a mill | 5 days | 3 |
| A man with a ram | 3 | a sheepfold | 4 days | 4 |
| A seed merchant | 4 | a farm; spring | 4 days | 3 |
| A settler, on a chair | 3 | a storehouse | 3 days | 3 |
| A bear | 3 | 15 bread; autumn or winter | 2 days | 4 |
| A shipwright, in a hurry | 3 | 45 timber | 2 days | 3 |
| A settler, with a bucket | 3 | a well | 3 days | 4 |
| A delegation from the guild | 3 | a stall let | 5 days | 3 |
| A knight, on foot | 3 | a caravan yard | 4 days | 3 |
| A beekeeper | 3 | a farm; spring or summer | 4 days | 2 |
| A man with one sack | 2 | a market square; once | 4 days | 3 |
| A spice merchant |  | when there’s a reason | 5 days | 2 |
| The Baron’s agent | 3 | 2 deeds bought | 5 days | 3 |
| A monk, running | 3 | 12 settlers and without a clerk; once | 3 days | 3 |
| The King’s surveyor | 3 | a village charter; once | 6 days | 3 |
| The Bishop’s chaplain | 3 | a village charter | 5 days | 4 |
| Four soldiers, out of uniform | 3 | 4 seasons | 3 days | 4 |
| Nine people and a goose | 5 | 10 settlers; winter | 2 days | 3 |
| A royal messenger | 3 | 4 seasons | 6 days | 3 |
| Five people, and what they own | 4 | 4 seasons | 3 days | 3 |
| The King’s collector |  | with the news, and stops the clock | 3 days | 2 |
| Your steward, from across the room |  | with the news, and stops the clock | 3 days | 2 |
| Your steward, with a clean sheet |  | when there’s a reason | 11 days | 1 |
<!-- /table -->

**Resolutions.** On the first night of spring your steward has three to choose from, or none. One that's kept in the year pays, in
marks that grow like a caller's and in standing. One that isn't costs nothing but the look on their face. Nobody's offered one
they've kept already.

<!-- table:resolutions -->
| Resolution | Pays | Standing |
|---|---|---|
| Bake 100 + 18 a settler loaves | 70 | 3 |
| Brew 60 + 6 a settler of ale | 75 | 2 |
| Weave 50 + 2 a settler cloths | 85 | 3 |
| Forge 40 + 1.4 a settler tools | 95 | 3 |
| Cut 60 + 3 a settler of stone | 70 | 3 |
| Keep 3 + 0.03 a settler contracts | 90 | 5 |
| Send 3 + 0.1 a settler caravans | 85 | 2 |
| Improve 2 + 0.05 a settler buildings | 80 | 3 |
| Buy 3 + 0.05 a settler more hexes | 75 | 3 |
| Take in 5 + 0.12 a settler settlers | 70 | 4 |
| Get everybody 78% content | 90 | 3 |
| Put by 300 + 35 a settler marks | 60 | 4 |
| Get to next New Year without burying anybody | 80 | 5 |
<!-- /table -->

## Great works

At Borough you can begin one great work, on its own hex, and only one until the island's yours. Then you can have the set. Each goes up in
three stages over a couple of years, takes more stone than a Hall can hold, and does nothing at all until it's done. The King won't sign the Royal Charter without one, so it's
the bill at the end of the middle game, and choosing which is choosing what sort of place this is.

<!-- table:works -->
| Great work | To begin it | Then | And last | When it’s done |
|---|---|---|---|---|
| Minster | 700 marks, 70 stone, 30 timber, 10 crew-days | The walls: 1,100 marks, 110 stone, 40 timber, 6 tools, 14 crew-days | The spire: 1,500 marks, 60 stone, 60 timber, 10 tools, 12 cloth, 16 crew-days | +8 mood, 40% more settlers come and other towns’ caravans call 40% more often. |
| Guildhall | 700 marks, 50 stone, 50 timber, 10 crew-days | The arcades: 1,100 marks, 90 stone, 60 timber, 8 tools, 14 crew-days | The belfry: 1,500 marks, 50 stone, 50 timber, 12 tools, 14 cloth, 16 crew-days | Your market gets through 40% more, stalls pay 2.5 times as much and your merchants keep 40% less for themselves. |
| Lighthouse | 700 marks, 80 stone, 20 timber, 10 crew-days | The tower: 1,100 marks, 130 stone, 30 timber, 6 tools, 14 crew-days | The lamp: 1,500 marks, 40 stone, 30 timber, 16 tools, 8 cloth, 60 firewood, 16 crew-days | The road takes 25% less time, caravans carry 40% more and towns charge your caravans 50% less duty. |
<!-- /table -->

## Handing over

Winning isn't the end. You can stay for as long as you like, and when you've had enough you can hand over the keys (`retire`). The
Crown's valuer puts a figure on the island (`valuation` in `src/sim/record.ts`), which is the sum of:

- 100 for the freehold, or 80 for a Merchant Prince, and 20 for each year you'd had it less than ten, or 20 off for each year more
- 10 for each charter, half of one for each settler, half the average mood, and a quarter of the square root of what it's all worth
- 10 for each stage of every great work, 5 for each thing on show in the Hall, and 1 for each contract kept, up to 40

and then all of it times 0.8 on a peppercorn lease or 1.3 on a hard one, and more for any small print. The best an island can do is
open-ended, so there's always a better. But it gives up 20 for every year you hang on, so there's a best day to go as well, a couple of
years after it's yours, when you've put up what you want to be remembered for. The valuer looks in at the end of every season (`value` in
the books), so once his figure has slipped by 5 the steward mentions it, and when it was at its best.

<!-- table:valuers -->
| From | The valuer calls it |
|---|---|
| 0 | a rock, with weather |
| 100 | some land, in need of attention |
| 200 | a going concern |
| 300 | a very desirable property |
| 400 | one of the best in the kingdom |
| 525 | better than the King’s |
| 700 | more than there is in the kingdom to pay for it |
<!-- /table -->

**The records** keep the last 40 islands, lost ones included: a map, a few figures and the valuation. They're under `freehold.records`,
apart from the game, so that a new game doesn't touch them. A page that's been damaged is dropped and the rest are kept. The same
island won once is in there once, however many times somebody goes back to an old copy and hands it over again, and going back to before
you lost one takes it out.

**Heirlooms.** Each island you hand over brings a choice of three things, none of which you've got. You keep what you choose for good, and
can take one of them to each new island:

<!-- table:heirlooms -->
| Heirloom | Brings |
|---|---|
| The mule | Caravans carry 20% more and the road takes 10% less time. |
| The dinner bell | +4 mood. |
| A chest of seed | Farms make 15% more. |
| A box of good tools | You start with 14 more tools. Smithies make 10% more. |
| A friend at court | You start with 15 more standing. Contracts bring 15% more standing. |
| A purse | You start with 260 more marks. |
| A jar of leaven | Bakeries make 20% more and a supper takes 5% less food. |
| The last landlord’s boots | Crews work 35% faster and building costs 8% less money. |
| The old ledger | Crown dues are 25% less and interest is 15% less. |
| A generous map | You start with 4 more hexes of land. |
| The good chair | 1 more seat at the Hall. |
| The steward’s lantern | You hear what’s coming 3 days sooner and people fall ill 25% less often. |
<!-- /table -->

**The small print** is for anybody who has won once. Tick as many clauses as you like when you sign. Each makes the island harder and
its valuation higher, and they multiply:

<!-- table:clauses -->
| Clause | Means | Valued at |
|---|---|---|
| The dry clause | No brewhouses or taverns. | 20% more |
| The long winter | Farms make 12% less and homes burn 50% more firewood. | 20% more |
| The restless road | 25 more caravans in 100 are robbed and the road takes 15% longer. | 15% more |
| The Crown’s share | Crown dues are 2.5 times as much. | 15% more |
| Strong opinions | −8 mood. | 25% more |
| The King’s forest | Woodcutters make 40% less and building costs 15% more money. | 15% more |
| A quiet office | No seats at the Hall. | 20% more |
<!-- /table -->

If a clause rules out something that the steward's list would have suggested, the list goes past it.

## Seasons and shocks

After the first two seasons, each may bring one of these: 50%, 70% or 90% of them do, depending on the lease. Which one
goes by weight, and the day is drawn in advance. **You hear of it three days before,** whatever it is; a staffed tavern hears three
days sooner than that, and an almanac five. That's time to fill the stores, hire guards, or sell the wool. War tax and plague
bring somebody to the door, who waits three days for an answer.

<!-- table:events -->
| Event | Weight | When | Days | Does |
|---|---|---|---|---|
| Bumper harvest | 3 | summer, autumn | 12 | Farms grow half as much again for 12 days. So do everyone else’s, so grain is cheap everywhere. (farms make 50% more, grain, flour and bread are cheaper) |
| Harsh winter | 6 | winter | 10 | Homes burn 60% more firewood for 10 days. Roads are slower, the mere is freezing over, and firewood is dear. (fisheries make 40% less, homes burn 60% more firewood, the road takes 40% longer, firewood is dearer) |
| Dry spell | 3 | summer | 12 | Farms grow half as much for 12 days, and grain is dear everywhere. Ale is selling well. (farms make 50% less, grain, flour and ale are dearer) |
| War tax | 3 | any season, from year 2 | 16 | The King is having a war. Tools, ore and bread are dear for 16 days, and he’d like a word about money. (tools, bread and iron ore are dearer) |
| Plague | 2 | any season, from year 2 | 10 | A fifth of the colony is ill already. It lasts 10 days, and spreads. (−8 mood, other towns’ caravans call 50% less often) |
| Trade embargo | 3 | any season, from year 2 | 18 | One town has closed its gates to foreign trade for 18 days. What it usually sells is dearer everywhere else. |
| Bandits on the road | 3 | spring, summer, autumn | 12 | For 12 days, 30 caravans in 100 are robbed unless they have guards. (26 more caravans in 100 are robbed, other towns’ caravans call 40% less often) |
| Murrain | 2 | spring, autumn | 12 | The sheep are unwell. Sheepfolds give 40% of the usual wool for 12 days, and everyone else’s do the same, so wool is dear. (sheepfolds make 60% less, wool is dearer) |
| Fire | 2 | any season |  | One building, never the Hall, is shut until it’s mended |
| Royal wedding | 3 | any season | 12 | The whole kingdom needs a new coat and a drink. Cloth and ale are dear everywhere for 12 days. (ale, cloth and bread are dearer) |
| Charter fair | 3 | summer | 8 | Eight days of stalls, visitors and a bear. Your market gets through 60% more, and everyone is in a better mood. (your market gets through 60% more, +6 mood, other towns’ caravans call 80% more often) |
<!-- /table -->

## Guidance

A list of goals leads through the game, one at a time, each with a small payment:

<!-- table:goals -->
| Goal | Pays |
|---|---|
| Find something to eat | 30 |
| Plant something | 30 |
| Make up some beds | 30 |
| Sell something | 20 |
| Open a market | 50 |
| Let a stall | 30 |
| Leave instructions | 30 |
| Cut some stone | 40 |
| Lay in firewood | 40 |
| Bake 50 loaves | 80 |
| Do the Crown a favour | 60 |
| Buy some land | 40 |
| Become a village | 80 |
| Claim a liberty | 40 |
| Fill a seat at the Hall | 60 |
| See out a winter | 80 |
| Improve something | 60 |
| Send a caravan | 80 |
| Weave 20 cloths | 100 |
| Open a tavern | 100 |
| Become a market town | 200 |
| Forge 20 tools | 200 |
| Become a borough | 400 |
| Get a great work out of the ground | 300 |
| Buy the freehold |  |
| Get six things on show |  |
<!-- /table -->

Nobody's held up by one they don't care for. A suggestion that's been ignored for a year is dropped, without its payment, unless it's a
charter or what comes after. If you've left orders to sell something the steward wants you to keep, the suggestion says so.

**Alerts** are worked out from the state, never stored: food and firewood that won't last at the rate they're made and used, money that
won't last the season, idle hands, short-handed or starved workplaces, full stores, homeless settlers, people who can't pay
for supper, deadlines, debts due, insolvency.

**An alert says what would put it right** (`src/sim/advice.ts`), and pressing it goes there. To find out, the advice walks back along
the chain from whatever's short to the first place that isn't keeping up. If the bakery is waiting for flour and the mill for grain, it's
the farm that wants another pair of hands, or a bed for them, or mending; and only if everywhere there is is busy is it another farm. If
somebody's already seeing to it, it says so, and if it's no trouble it says nothing. The steward in the soak does whatever it says, which
is how it's kept honest.

**The board says one thing at a time,** the most pressing: trouble, then the steward's suggestion, then whatever's only worth
knowing. A number beside it says how many more there are, and opens them. The suggestion is explained, with what it pays, at the
top of the page it's about, and there the building it wants is already open. The steward goes into it once. After you've turned the
page, it's a line, until he thinks of something else or you press it. If it takes a while, the line says how far along it is, and for a
charter that's whatever you're furthest from having.

**Every number has a tooltip,** and one with parts has the sum, built from the same lines the rule used, so the two can't
disagree. A row that opens is a button, so for a finger they're on the figures inside it.

## Interface

**One main thing to a screen.** A list shows a picture, a name and one figure or two to a line, and the rest is behind the line:
press it and it opens, and whatever was open closes. What's only for the curious (figures under a chart, prices in every town,
charters to come) is folded away at the bottom. Nothing's said twice on one screen, and as a rule a page has one red button.

Along the top are the date, a button to stop and start the clock and one for how fast it goes, the treasury, and four figures:
days of food, nights of fuel, settlers and mood. The board fills the left, with its one message and a button to look closer. The
ledger is on the right, five pages of it, or a file on whatever was last pressed. At 820 px and under, the board is a sixth
tab, files come up from the bottom, and a dot marks any page where there's trouble. On a phone held sideways the tabs run down
the left, the top bar is one line, the pictures are smaller, and files open at the right. The ledger's pages are laid out by the ledger's own width, not
the window's, and nothing you'd press goes under a notch.

| Page | A line for each | Behind it, and beside it |
|---|---|---|
| Build | Building, in seven groups: what a day's work makes, or what it's for, and what it costs | What it needs, uses, clears and goes on, and the button that builds it, or why not |
| People | Trade: what's wrong, if anything is, and how many hands it gets | Each place in it and its file, and a button that improves the next of them. Then a list of the settlers and theirs; the terms: wages, rent, and what you charge for food and fuel; and the Hall: who has a seat, who'd like one, this year's resolution, and what's on show |
| Trade | Good: how much there is, and the price | Buying, selling, standing orders, its pace and a year of its price. Then towns and caravans, stalls and tolls, and a visiting caravan while there is one |
| Crown | Letter: who it's from, what they want, and how long there is | The contract, signed or not. Below, standing, dues and gifts, and what each patron thinks of you. Then the next charter, your liberties, and the other way to win |
| Accounts | Kind of income or cost: what it came to, by season or by day | What it's all worth. Then the charts, and three lenders, a line each with the terms behind it |

- **Building.** Pick a building and the board is pencilled with what it would make on every hex it could go on, and the best of them is
  picked out: one press and it's done. A click puts it somewhere else; a tap shows it there first. Then it offers another, until you say
  you're done, or it was somebody else's idea and they've got what they wanted. If nothing in the lease will take one, the board shows
  the ground that would, what each deed costs, and picks out the one to buy first to get there.
- **Being short of something.** Wherever a price asks for goods you haven't got, whether it's for a building, a repair or a contract, it says
  what's missing, and if the merchants have it, one press buys the rest.
- **Callers** stand outside the Hall with a question mark, and the message over the board says who they are. Press either to see them.
  The dialog has their face, what they want, and a button for each answer with its price and what comes of it. The keyboard starts
  on the words and not on a button, so nobody pays a war tax by reaching for Space.
- **Files.** Press a building, a hex or a settler for everything about them, and everything you can do to them.
- **Buttons.** Anything that costs or pays marks has the sum on its button. If it can't be done now the button goes pale, and
  says why not when it's pressed.
- **News** comes up at the edge for a few seconds, and goes to its hex if you press it. What you did yourself is only a sound, and so are
  people moving in, once there are twenty. Each season's turn says what the last one came to.
- **Money that comes or goes all at once** stands beside the purse for a moment: how much, and what for. If it's coming in, a few coins
  follow it, from your finger, the yard or the Hall. What trickles in all day is yesterday's figure, and the Accounts.
- **Big days** are a charter, a great work finished, the freehold and handing over. There's paper, and then a party on the green for two
  days. Anything finished or mended goes up in a cloud of dust. None of it waits for you, and none of it's in the save.
- **Charts** are drawn from the histories in the save. One axis each, never more than two lines, told apart by a key as
  well as a colour (`#00809c` and `#c93a22`, checked for colour blindness). A finger, a mouse or the arrow keys read any
  day, and the same figures are in a table folded away underneath.
- **Keys.** Space pauses; 1, 2 and 3 set the speed; B, P, T, C and A turn to a page; ? explains; Escape puts away.
  On the board the arrows move a cursor, Enter presses, and + − 0 zoom. M is for not a sound.

## Balance

Settled by playing it. `npm run soak` plays 116 whole games as 22 kinds of people, on every core there is, and checks every number in
each of them every day and the books every hour. Then it says whether the game's still the one described here, and fails if it isn't, so
the checks on GitHub do too. It takes about a minute.

| Who | Peppercorn | Fair | Hard |
|---|---|---|---|
| `bot`, somebody who can play | Owns it in the middle of year 4 | Early in year 5 | Middle of year 6 |
| `steward`, somebody who only does what the list and the messages say | Late in year 5 | Early in year 7 | A borough in year 5, and not the freehold in nine years |
| `nobody` | Deserted, mostly in year 3 | Deserted late in year 2 | Deserted, or broke, early in year 2 |

What it holds the game to:

- **It can always be finished, and never by accident.** Anybody who can play owns the place on every lease. Somebody who isn't there
  loses it, though not at once. Money alone keeps a place going and gets it nowhere: two people after six years.
- **The list is a way to win, not the best one.** Following it takes two years longer than thinking. On a hard lease it isn't enough.
- **A harder lease takes longer,** for both of them.
- **There's no trick.** Eighteen people think they've found one: borrow everything, flatter the court, sell nothing till it's dear, let rooms,
  buy cheap and carry, change the prices twice a day, buy all the land, or make only one thing. None gets there sooner, or leaves an
  island worth more. A miser and a saint both lose it.
- **There's always something to spend money on,** until it's yours. About a fifth of what the place is worth is in the treasury, taking one
  year with another. After that there's a best day to go, and it's about two years later.
- **Something comes up most days.** In any of the first five years, fewer than one day in three has nothing in it.
- **Everything there is to build gets built by somebody.**

No policy wins at its limit, and there's more than one way to be right in the middle:

| On a fair lease, played well | Owns it in | Worth after seven years | To the valuer |
|---|---|---|---|
| What people expect, and everything else as it starts | year 4.8 | 60,000 | 513 |
| A mark a day less than they expect | not in seven years | 39,000 | 320 |
| A mark a day more | year 5.4 | 34,000 | 501 |
| No rent | year 4.8 | 52,000 | 509 |
| Rent of 1.5 | year 4.9 | 71,000 | 529 |
| Rent of 2 | year 6.3 | 41,000 | 453 |
| Half-price provisions | year 5.9 | 25,000 | 468 |
| No toll | year 4.9 | 55,000 | 515 |
| Toll of 25% | year 6.4 | 21,000 | 447 |

Which liberties you claim, which great work you begin and who sits in the Hall each move the day it's yours by less than half a year either
way, so they're about what sort of place it is and not about which is right.

For one kind of game rather than all of them, `npm run sim -- 12 9 fair bot` plays 12 games of 9 years and says how each went.

- **The opening.** There's food for 12 days, and nobody leaves before the 14th even if nothing is done. A village comes in the second half
  of the first year, three or four minutes in at 1×.
- **Carelessness loses.** Spending every mark as it comes in, or building nothing but cottages, is over by early in year 2.
- **When the list gives bad advice, the people who take it starve,** so the soak plays by it.

## Saves

Browser storage under `freehold.`: `save`, `save.backup` (every five minutes), `settings` and `records` (see "Handing over"). A save is an envelope
of game id, version, time and state. This is version 2. Older versions run through migrations, one step at a time (a real version 1
save is among the tests), missing fields are filled in, and newer or foreign files are refused with a reason. Every field is checked
(`save/check.ts`), and then the parts are made to agree with each other (`save/mend.ts`): somebody with a job at a building that
isn't there is out of work, not a crash. A damaged save falls back to the backup, and the damaged text is kept aside. Codes start
`FH1:`. Old `dungeon-landlord2.` saves are neither read nor deleted.

- **One window at a time.** `freehold.open` says which window has the game. Opening it in another stops this one, which writes
  nothing more until it's asked to take the game back.
- **Without the internet** the game opens from a copy that a worker keeps on the player's device (`tools/worker.js`), and saves as it always
  does. The copy is of the game and never of a save. An installed game asks the browser not to throw its storage away.
- **If a rule throws,** the clock stops and the game goes back to its last copy, at most 20 seconds old, and says so. A state that
  doesn't pass its own check is never written over one that does.

## Decisions

1. **A new name.** "Freehold" says what winning means. The repository, package and web address keep theirs, because
   the deploy depends on them.
2. **Stay on the existing stack, with no new dependencies.** Preact and SVG drew the old kingdom map at a good frame
   rate, and the whole economy costs less than a millisecond a tick.
3. **Hexes, one building each.** Bigger pieces show more detail and make thumb-sized targets, and neighbours become a
   real decision. The cost is fewer buildings, which improvements make up for.
4. **An hour is the smallest thing that happens.** Production needs no finer steps, so years of play can be tested in
   seconds.
5. **One market engine for home and abroad.** Arbitrage, shortages, seasons, stalls and caravans are all changes to the
   same stock, so they affect each other without special cases.
6. **Settlers are people, not a number.** Up to a hundred or so is cheap to run, and wages, slates and moods only make
   sense one purse at a time.
7. **You set how many hands a workplace wants,** and settlers fill the places. Assigning everyone by name after every
   arrival would be a chore; it's still possible.
8. **The company store.** Settlers spend their wages with you, so feeding them well is good business as well as good
   manners. It's also historically what happened.
9. **Overdrafts, then a clock.** Going below zero is a warning with twelve days on it, not an instant loss.
10. **The lease is the difficulty.** It changes the money you start with, the dues, the price of charters and how often
    things go wrong. The rules stay the same, so what you learn on one lease holds on the others.
11. **Hunger drives people out before it kills them.** An early version of the rule killed the whole colony on one
    night. Now most leave first, one bad week can be recovered from, and a death means something.
12. **Tables in this file are generated,** because the balance pass was going to change half of them.
13. **Work stays on `claude/laughing-brown-70vr1j`,** the branch this session was given, instead of a new
    `feat/` one. It isn't `main`, which publishes to players on every push.
14. **The steward can load a caravan,** a few loads at a time, by whatever gains most over staying at home. The interface
    and the balance bot use the same rule, so the button is as good as the bot, and a player who thinks ahead can
    still beat it: it only knows today's prices.
15. **Charts share two inks.** More lines on one plot would need a legend to be readable, so a good is compared with
    one town at a time.
16. **A lost colony doesn't stand in the way of a new one.** It goes in the records, where it can be looked back at, and its backup can
    still be opened.
17. **People come for work, not only for beds.** Spare beds used to go on bringing people there was nothing for. They ran
    out of credit and starved beside a full store. Now idle people put newcomers off, and whoever runs out of credit
    leaves.
18. **The steward's list is tested by somebody who does nothing else.** That's how it came to open as many jobs as it
    makes up beds, teach standing orders before the stores fill, and say what to do about money at the end.
19. **Say whether a thing pays.** A colony could go broke by adding farms to a market with too much grain in it, and
    nothing on the screen said so until the treasury was empty. Every workplace now says what it clears, and there's a
    warning while there's still a season's money left.
20. **Tools last 40 worker-days, not 30.** At 30 every kind of player spent half of the first two years without any, a
    fifth slower, before anybody could make or afford them.
21. **There's no such thing as nowhere to put it.** Choosing a building that nothing in the lease would take used to say
    "Choose a hex" over a board with none to choose. Now it shows what to buy, and which deed first if it's further off.
22. **Big pictures are printed once and kept.** The first person to play it live waited about twenty seconds for a page to
    turn. A browser paints an SVG again, shape by shape, each time it comes into view, and the island was nine thousand
    shapes, a thousand of them textured. In tests, Safari's engine took one to three seconds to bring the map back, and
    Chrome's two and a half. So the same drawings are now set as a list of marks and printed on canvases, a few
    milliseconds at a time: the island in tiles, and each picture on a page by itself. When a hex changes, only the ground
    round it is printed again. The map is back in a fifth of a second, or less, in the same tests. The cost is a small
    renderer of our own. It refuses whatever it doesn't know how to draw, and a test holds every picture up to it.
23. **Canvases stay in memory.** Browsers like to keep a canvas on the graphics card. Safari's engine, or at least its Linux
    build, which is what the tests had, loses what's on one when the page it's on is hidden, and that's what turning a
    page does. It's slower to print on, too. A canvas asked for as one that will be read back (`willReadFrequently`) is a
    plain picture in memory, and has neither trouble.
24. **Busy pictures, quiet pages.** The same player's next words were that there was far too much going on. There was: every
    figure, message and control was on show at once, with patterns and stitched borders round them. The map had up to four
    messages stacked on it, and each page had a banner, a suggestion and a row of tabs before anything useful. So each screen
    was given one main thing, and everything else was put behind a line that opens, folded away, or dropped if it was already
    said. In a new game on a phone, the map went from 49 words to 21, and the pages from 871 between them to 391. The drawings
    are as detailed as they were, because that's the half the owner asked for more of. The cost is a press more to reach some
    figures. No rule, figure or control was lost, and the browser tests open what's been folded away.

25. **One mechanism for anything that changes a rule.** Only the news could, and each piece of news was an `if` in the code. Now
    everything that changes a rule holds effects, in the data, and the rules ask for the lot in one place. That's what made it
    cheap to add liberties, officers, patrons, great works and forty callers at once, and why a tooltip can name each of them. The
    cost is a pass over whatever's in force each time a rule asks, which is a dozen short lists.
26. **People ask, and then they wait.** On more than half its days the game used to want nothing from anybody. The easy cure is a
    dialog every few minutes, which is how games get their players to stop reading. So callers stand outside the Hall, and say how long
    they've got and what they'll take silence for. Two in forty-four stop the clock, because for those two you'd want it to.
27. **Every answer says exactly what comes of it,** odds included. Hiding it would make the first game livelier and the third a
    matter of looking it up. What's left to wonder about is whether you can afford it, and what they'll say.
28. **You're told what's coming.** Trouble used to be drawn in secret and then land, so the only defence was to be rich. With three days'
    notice, guards, a full store and a well-timed sale are decisions, and a tavern is worth having for what's said in it.
29. **Liberties are for good, and there are two you don't get.** A choice that can be undone is a setting.
30. **The King wants to see something before he signs.** The Royal Charter used to be a matter of waiting for the money. A great work takes
    everything the colony has learnt to make, all at once, and it's still standing there when you've won.
31. **Everything that asks for more than your stores can hold says so.** A stage of a great work can need 130 stone, and a Hall holds
    100. The player who only follows the list sat beside a full store for four years, wondering. Now the reason is on the button, and the
    list says to put up a storehouse.
32. **Everybody's born to something, and the game puts them there.** Settlers had names, faces and purses, and were otherwise the same
    settler eighty times. Now who turns up says something about what to build. Matching people to places by hand would be a second job,
    and the best way to do it is always the same, so it's done for you, a pair a day. What's left to decide is what to put up for them.
33. **The first master of a trade makes something daft.** It costs nothing, it's worth little, and it's the thing people will remember
    about their island. Eleven trades, eleven pictures, and nobody gets the set without trying a bit of everything.
34. **There's a reason to leave, and something to take.** Winning used to be the end, and then there was nothing to do but watch the
    money go up. Handing over turns a finished island into a record, a number to beat and one thing for the next. Heirlooms are
    small, there are twelve, and only one goes in the boat, so they make the next island different and not easier for ever.
35. **Harder is chosen, and paid for in the valuation.** The game doesn't get harder behind anybody's back. The clauses change how a
    colony has to be run (no ale, no officers, a longer winter), and they're out of sight until you've won once, because a first lease
    has enough in it already.
36. **Islands are known for things.** The shape of the ground changed what went where, but not what was worth making. A quarter to a third
    more out of one trade is enough to start with that trade, and there's nothing to learn: it's in the same tooltips as the rest.
37. **The steward knows when to drop it.** One suggestion that somebody wouldn't take used to hold up all the rest, and one of them could
    be made impossible by a standing order. Somebody playing by the list sat on "Lay in firewood" for six years.

38. **The game's judged by playing it.** Balance used to be three players and somebody's eye. Now it's 22, most of them up to no good, and a
    list of sentences that have to stay true. It found that a hard lease took hardly longer than an easy one, that following the list was
    nearly as good as thinking, and that changing prices twice a day beat everything. Whoever changes a number finds out in a minute what
    else they changed. The cost is that the players have to be kept up with the game, because a bot that plays badly blames the rules.
39. **Standing leaks.** It used to climb to 100 and stay there, so the last two charters asked for nothing you hadn't already got, and nobody
    who'd won cared who wrote. Now a tenth goes every season, and so does one gift's worth of being used to presents. A quiet year with the
    court is something you have to make up for.
40. **People can see your carts.** A rich colony used to pay what a poor one did, and the money had nowhere to go. Expectations go up with the
    charter and with what the place is worth, which is a sink that grows by itself and that you can choose to ignore. Ignoring it is a real
    way to play: it makes a small, rich place, a Merchant Prince if you like, and the valuer doesn't care for it.
41. **Mood does the work, and money buys mood.** High rent always paid and free suppers never did, because mood hardly touched anything. A
    worker's pace now depends on it more than on turning up. So rent, wages, provisions, ale and a chapel are all prices for the same
    thing, and the right mixture depends on what you've got cheap.
42. **One toll, not a toll and a tariff.** They were two controls for one idea, and no amount of playing could find a setting of the second
    that mattered. Whoever trades here pays the toll, carts and all.
43. **Patrons pay differently.** Five people asking for sacks of grain on the same terms are one person with five hats. Now money and
    standing pull apart, and the right answer to a letter changes as the game does.
44. **The valuer counts the years.** An island used to be worth more the longer anybody sat on it, which made handing over a mistake. Time's
    worth 20 a year in either direction, against 30 for a finished great work, so staying on has to be for something.
45. **A freeholder can have the set.** Money piles up once the charters are bought. Two more great works are something to do with it, and the
    skyline's better.
46. **The island says what's going on.** Thirty-six things could be happening, and all but the snow were a line of type. Now each is a
    picture of about a hex, printed with the ground, with two or three live pieces on top. So the news costs nothing while it's
    standing there, and one hex when it comes and goes.
47. **Weather's for looking at.** Rules that changed with the rain would need a forecast, and there's one already, for things that matter.
    It comes from the seed, so it isn't saved and can't drift. It's one canvas the size of the board, painted once and slid along by
    the browser, because a hundred live drops of rain would cost more than the rest of the island.
48. **You hear what's there.** A recording of a village would have been easier, but it'd have sheep in it before you'd bought any. So one
    function says what there is to hear, from the state of the place, and another makes it out of hiss and a few oscillators, about a
    quarter as loud as the music. Hammering stops with the clock. The sea doesn't.
49. **One press buys the rest.** Being four timber short used to mean a trip to Trade, a sum, and a trip back. There was nothing to decide in
    it. The price is still on the button, and still goes up as you buy, so running out still costs you something.
50. **An empty page gets a picture.** Until the first charter there's nothing to do at the Hall, and the page was two lines and a void. A
    locked door would have said the same. An empty chair, a steward behind his paperwork and a cat on the cushion make you want to fill it.
51. **Nothing's drawn more often than anybody could read it.** The interface used to be drawn again ten times a second, mostly to move the
    hour hand. Now the browser turns the hand by itself, the clock runs on a timer, and three times a second is plenty for everything
    else, except whatever you've just pressed, which is at once. What costs a browser is things starting to move, however small they are,
    so walkers are only drawn where there's a window to see them in, as many as there's room for, and they stay the same ones.
52. **Changes on the island come first, in small pieces.** It used to go over whatever had changed all in one go, and throw away the tile it
    was half-way through. In a busy town at a season's turn that was most of a second on a slow phone. Now the tile waits its turn and is
    touched up afterwards.
53. **A mill that's waiting for a sack isn't a mill that's out of grain.** A workplace living from hand to mouth used to be fine one hour and
    starved the next, all day long, and the message, the notice over its door and the list all flickered with it. Now it says so when
    it's had nothing to do for more than half its time, and stops saying so when there's plenty.
54. **The page comes from the internet, and only then from the copy.** A game kept on a phone could open at once from its copy and look for a
    newer one afterwards. That's quicker by one question to the server, and it's how people come to be stuck on a version with a bug that
    was mended last month. So it asks first, waits three seconds at most, and uses the copy when nobody answers. An update is there the
    next time anybody opens the game, and it's all or nothing: a copy that isn't complete is never used.
55. **One file.** The game could be cut up, so that the first visit fetched less. It's 266 kB as it is, mostly drawings and what people say, it
    only comes once, and a page that's been open since before an update can't then ask for a piece that isn't there any more.
56. **Advice has to be about the thing that's wrong.** "Four days of food left" is true, and it was on the screen for most of every year
    without telling anybody what to do about it. Now it says how much supper you make, how much gets eaten, and what to put up. The proof
    is the player who only does as they're told. From the fourth year on they used to be warned about food on 30 days of every 48, and now
    it's six.
57. **The game goes first.** There's a best place for most things, and the game knew where it was and left you to press it. So it's
    chosen, and you can choose again. What's left to decide is whether to, and what, which are the parts worth anybody's time. For the
    same reason twenty-eight workplaces are a dozen trades, and "one more farmer" goes to whichever farm would make most of them.

**Sub-agents consulted:** none, of at most four. No question came up that measuring couldn't settle.
