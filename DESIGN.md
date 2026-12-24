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
5. **Deadpan.** The voice is property management. It's a tenancy with sheep.

## Format and look

- **A hex board beside a ledger.** The colony is a board of 120 hexes, 10 by 12, drawn as cardboard tiles in the sea.
  Beside it (or below, as tabs, at 820 px and under) is the ledger: Build, People, Trade, Crown, Accounts.
- **Written as SVG, printed on canvas.** Every drawing is a Preact component made of SVG. Icons are shown as they are. The
  island and the bigger pictures are printed once and kept (decision 22). Above the island is a thin sheet of small
  moving pieces, animated by the browser's compositor.
- **Mid-century board game:** flat colour, square corners, no outlines or gloss. Light from the left, a darker plane
  on the right, a hard shadow falling up and to the right, fine engraved lines inside flat shapes. This is the look
  the owner asked for, so new drawings match the detail of the old ones.
- **The board turns with the year.** Ground and leaves take their inks from the season: blossom, green, rust, snow.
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
tools/       balance bot (sim/), tables for this file (docs.ts), static server, Windows launcher (exe/)
tests/unit   Vitest, soak tests included; tests/e2e Playwright
```

`src/sim` may import only `src/data`. ESLint and `tsconfig.sim.json` (no DOM library) enforce it. The interface reads
state and calls `dispatch(sim, action)`, which answers `{ ok: true }` or `{ ok: false, why }` in words for players.

## Time and chance

- **A tick is an hour.** 24 to a day, 12 days to a season, 48 days to a year. 1× is 4 ticks a second, so a day is
  6 s and a season 72 s. 2× and 3× run more ticks, never longer ones. Pause runs none, and a new game starts paused.
- **Daylight** is when work happens: 12 hours in spring, 15 in summer, 11 in autumn, 8 in winter.
- **Each day,** in this order. *Midnight:* markets move, upkeep is paid, interest accrues, debts and deadlines fall
  due; on the first of a season dues are paid, the accounts are closed and the season's event is drawn. *Dawn:*
  newcomers arrive, homes and jobs are shared out, caravans call and set off. *Daylight:* every hour things are built
  and made. *Noon:* standing orders trade. *Eight in the evening:* wages are paid, then settlers pay rent, shop, eat,
  warm up and make up their minds. Caravans, events and goals are looked at every hour.
- **Chance** is mulberry32, with a separate stream each for land, people, markets, events, offers and the road, all kept
  in the save. The same seed and the same actions give the same game, to the last coin.

## State

One plain JSON object, typed and commented in `src/sim/types.ts`:

| Part | Fields |
|---|---|
| The game | `v seed rng tick name lease next count goal broke over won` |
| The colony | `land[] buildings[] settlers[] gate coin stock wear policy` |
| Markets | `markets` (stock, flow and drift of each good in each of five markets), `prices` (96 days each), `orders stalls` |
| The road | `caravans visit nextVisit goodwill` |
| The Crown | `rank standing gifts contracts nextOffer events coming question` |
| Money | `loans blacklist ledger` (books for the day, the season and 40 seasons past, and daily charts), `flows pace` |

The runtime wrapper `Sim` adds a plan of the board (what's on each hex, walks to the nearest store, room in the stores)
and an outbox of events for toasts and sounds. Neither is saved.

## The start

An hour before dawn on the first day of spring: a Hall, a cottage, a woodcutter, eight settlers with 30 marks each, and
in the store 40 timber, 12 stone, 40 firewood, 72 bread, 24 fish, 4 tools, 2 cloth and 6 ale. That's 12 days of food.
The lease sets the money, and how hard the Crown is:

<!-- table:leases -->
| Lease | Marks | Dues | Charter fees | Trouble, a season |
|---|---|---|---|---|
| Peppercorn lease | 900 | ×0.5 | ×0.75 | 50% |
| Fair lease | 600 | ×1 | ×1 | 70% |
| Hard lease | 400 | ×2 | ×1.5 | 90% |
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
| Tavern | Village | 130 | 14 timber, 6 stone | 4 | 1 | 1 | serves ale within 3 |
| Chapel | Market | 260 | 12 timber, 28 stone | 7 | 1.2 | 1 | mood +7 within 4 |
| Market square |  | 90 | 12 timber | 3 | 1 |  | full-sized market, stalls, visiting caravans |
| Caravan yard | Village | 190 | 20 timber | 4 | 1.5 | 2 | one caravan of 60 loads |
| Counting house | Market | 480 | 16 timber, 30 stone, 4 tools | 8 | 2.5 | 2 | interest ×0.75, stalls ×1.5, the Goldsmiths |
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
| Brewhouse | Water | +10% | +10% |
<!-- /table -->

## Work

Every daylight hour each staffed workplace gains worker-hours:

`Σ hands (0.6 + 0.5 × mood) × (1 + 0.2 × skill) × season × site × cartage × level × tools × events`

- Seasons are in the table of buildings.
- Skill grows from 0 to 1 over 48 days in the same trade, and starts again in a new one.
- Without tools in the store everyone works at 80%. Working wears out one tool per 40 worker-days.
- A batch takes its inputs when it starts and gives its output when its hours are done. It won't start without room.

At usual prices a worker adds about 9 to 14 marks a day and is paid 5, before upkeep, winter and bad temper.

## Settlers

Each has a name, a face, a purse, a home, a job, a skill, a coat, and food, warmth and mood from 0 to 100.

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
`4 × (wage − 5)` up to ±14, minus `10 × (rent − 0.4)`, plus tavern and ale 8, chapel 7, two kinds of food 4, and
minus unpaid 14, idle 8, slate 6, gruel 6, ill 6, no coat 5, plus 5 for half-price provisions or 9 for free ones, and
whatever is going on.

**Coming and going.** `pull = (mood − 40) / 60 + 0.08 × (wage − 5) + 0.06 × vacancies (to 0.3) − 0.12 × jobless + 0.12 ×
charter`. Each day `0.5 × pull × min(1, free beds / 3)` of a settler arrives. After six days under 25 mood somebody
leaves, and so does anyone without a job who has gone two nights without supper because their credit has run out: a tenth
of the colony a day at most. From the second day with nothing in them, or frozen, a settler has a 60% chance a day of
leaving instead, and on the fourth they die of it. A death puts the colony in mourning: mood −5 for 6 days.

**Fire** starts in anything with timber in it, and shuts it until it's mended. A burnt home turns people out of doors, and a burnt
storehouse loses whatever there's no longer room for. A well within two hexes puts it out first.

**Illness.** 0.4% a day, 1.6% if cold or hungry, half as likely by a well. It lasts four days, without work or wages.

**Jobs.** You set how many hands each workplace wants; idle settlers fill the places, best-suited first, and
workplaces marked "first pick" go first. You can also give any settler any job by name.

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

**Their caravans** call every 10 to 16 days if you have a square, `1 / (1 − 3 × tariff)` times as long between visits and
half as long again in winter. They stay three days with `40 + settlers` loads. They trade with your merchants wherever
the price gap beats the tariff and 10% carriage, and with you at their own prices, 10% carriage each way.

## Money

| In | Out |
|---|---|
| Sales to settlers, to merchants, abroad | Wages |
| Contracts and goals | Upkeep |
| Rent | Goods bought |
| Toll on merchants' sales | Haulage and guards |
| Tariff on visiting caravans | Interest |
| Stalls, 2 a day each | Crown dues, war tax, penalties |

<!-- table:policies -->
| Policy | From | To | Starts at |
|---|---|---|---|
| Wage, a day | 2 | 10 | 5 |
| Rent, a settler a day | 0 | 2 | 0.4 |
| Toll on merchants’ sales | 0% | 25% | 5% |
| Tariff on visiting caravans | 0% | 30% | 8% |
| Provisions, against the market price | free | full | full |
<!-- /table -->

- **Operating profit** is the two columns. Building, land, charters and loans are shown apart, as investment.
- **What a workplace clears** in a day is what it makes, less what goes into it, both at your own market's prices, less
  wages and upkeep. Every workplace's file, the People page and the Build page show it.
- **Toll** shrinks trade by three times its rate, so it earns most near 17% and costs you prices well before that.
- **Crown dues** are `2 × hexes × (1 + 0.25 × charter) × lease` each season.
- **Net worth** is coin, goods at local prices, goods and coin on the road, buildings at 60% and deeds at 80% of cost,
  less debts.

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

**Standing** runs from 0 to 100 and starts at 20. A contract kept is worth 4 to 8, a season's dues paid 1, a gift at
court 5 for 100 marks, half as much again each time. A contract broken costs 8, a loan defaulted on 15.

**Contracts** come from the Exchequer and four patrons, every 5 to 10 days, and an offer stays open for 6. Three can be
signed at once. They ask for goods worth `(60 + 12 × settlers) × 0.7 to 1.6`, and 1.4 times that for a borough, within
12 to 24 days, for 1.35 to 1.85 times the usual price, more with more standing. Goods can be handed over in parts. Late
means no pay, a penalty of 35% of the reward, and lost standing.

<!-- table:charters -->
| Charter | Settlers | Standing | Fee | Gives |
|---|---|---|---|---|
| Lease |  |  |  | Fourteen hexes and the benefit of the doubt |
| Village charter | 14 |  | 200 | Sheepfolds, weavers, brewhouses and taverns. Caravan yards. First improvements. Loans from Bardolf & Sons |
| Market charter | 26 | 25 | 800 | Iron mines and smithies. Townhouses and a chapel. A counting house, and loans from the Goldsmiths. A third market stall. Second improvements |
| Borough charter | 42 | 40 | 2,500 | A fourth market stall. Bigger contracts. An audience about the Royal Charter |
| Royal Charter | 60 | 60 | 10,000 | The freehold |
<!-- /table -->

The lease multiplies the fees.

**Winning:** buy the Royal Charter, or be worth 30,000 marks and be called a Merchant Prince. You can play on.
**Losing:** 12 days insolvent, or nobody left.

## Seasons and shocks

After the first two seasons, each may bring one of these: 50%, 70% or 90% of them do, depending on the lease. Which one
goes by weight, and the day is drawn in advance. Those with a choice wait three days for an answer, then take the first.

<!-- table:events -->
| Event | Weight | When | Days | Does |
|---|---|---|---|---|
| Bumper harvest | 3 | summer, autumn | 12 | Farms grow half as much again for 12 days. So do everyone else’s, so grain is cheap everywhere. |
| Harsh winter | 6 | winter | 10 | Homes burn 60% more firewood for 10 days. Roads are slower, the mere is freezing over, and firewood is dear. |
| Dry spell | 3 | summer | 12 | Farms grow half as much for 12 days, and grain is dear everywhere. Ale is selling well. |
| War tax | 3 | any season, from year 2 | 16 | The King is having a war and would like you to contribute. Tools, ore and bread are dear for 16 days. **Pay it:** Hand over 8% of what the colony is worth. **Decline:** Keep the money and lose 15 standing. The King has a long memory, and a list. |
| Plague | 2 | any season, from year 2 | 10 | A fifth of the colony is ill already. It lasts 10 days, and spreads. **Close the gates:** It spreads half as fast. For 10 days no caravan and no settler comes or goes. **Carry on:** Trade as usual. More will fall ill, and somebody may not get up. |
| Trade embargo | 3 | any season, from year 2 | 18 | One town has closed its gates to foreign trade for 18 days. What it usually sells is dearer everywhere else. |
| Bandits on the road | 3 | spring, summer, autumn | 12 | For 12 days, 30 caravans in 100 are robbed unless they have guards. |
| Murrain | 2 | spring, autumn | 12 | The sheep are unwell. Sheepfolds give 40% of the usual wool for 12 days, and everyone else’s do the same, so wool is dear. |
| Fire | 2 | any season |  | One building, never the Hall, is shut until it’s mended |
| Royal wedding | 3 | any season | 12 | The whole kingdom needs a new coat and a drink. Cloth and ale are dear everywhere for 12 days. |
| Charter fair | 3 | summer | 8 | Eight days of stalls, visitors and a bear. Your market gets through 60% more, and everyone is in a better mood. |
| Refugees | 3 | any season, from year 2 |  | Five people are at the gate with everything they own, which is each other. **Let them in:** Five more settlers, beds or no beds. The Crown approves: 3 standing. **Send them on:** Nothing changes, except what people say about you. Mood falls for a while. |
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
| See out a winter | 80 |
| Improve something | 60 |
| Send a caravan | 80 |
| Weave 20 cloths | 100 |
| Open a tavern | 100 |
| Become a market town | 200 |
| Forge 20 tools | 200 |
| Become a borough | 400 |
| Buy the freehold |  |
<!-- /table -->

**Alerts** are worked out from the state, never stored: food and firewood in days, money that won't last the season at
the rate it's going, idle hands, short-handed or starved workplaces, full stores, homeless settlers, people who can't pay
for supper, deadlines, debts due, insolvency. Each one opens the page that fixes it.

**The board says one thing at a time,** the most pressing: trouble, then the steward's suggestion, then whatever's only worth
knowing. A number beside it says how many more there are, and opens them. The suggestion is explained, with what it pays, at the
top of the page it's about, and there the building it wants is already open.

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
the left, the top bar is one line, and files open at the right. The ledger's pages are laid out by the ledger's own width, not
the window's, and nothing you'd press goes under a notch.

| Page | A line for each | Behind it, and beside it |
|---|---|---|
| Build | Building, in six groups: what a day's work makes, or what it's for, and what it costs | What it needs, uses, clears and goes on, and the button that builds it, or why not |
| People | Workplace: what's wrong, if anything is, and how many hands it gets | Its file. Then a list of the settlers and theirs, and the terms: wages, rent, and what you charge for food and fuel |
| Trade | Good: how much there is, and the price | Buying, selling, standing orders, its pace and a year of its price. Then towns and caravans, stalls and tolls, and a visiting caravan while there is one |
| Crown | Letter: who it's from, what they want, and how long there is | The contract, signed or not. Below, standing, dues and gifts. Then the next charter, and the other way to win |
| Accounts | Kind of income or cost: what it came to, by season or by day | What it's all worth. Then the charts, and three lenders, a line each with the terms behind it |

- **Building.** Pick a building and the board is pencilled with what it would make on every hex it could go on. A click
  puts it there; a tap shows it first and a button confirms. If nothing in the lease will take one, the board shows the
  ground that would, what each deed costs, and which to buy first to get there.
- **Files.** Press a building, a hex or a settler for everything about them, and everything you can do to them.
- **Buttons.** Anything that costs or pays marks has the sum on its button. If it can't be done now the button goes pale, and
  says why not when it's pressed.
- **News** comes up at the edge for a few seconds. What you did yourself is only a sound, and so are people moving in, once
  there are twenty.
- **Charts** are drawn from the histories in the save. One axis each, never more than two lines, told apart by a key as
  well as a colour (`#00809c` and `#c93a22`, checked for colour blindness). A finger, a mouse or the arrow keys read any
  day, and the same figures are in a table folded away underneath.
- **Keys.** Space pauses; 1, 2 and 3 set the speed; B, P, T, C and A turn to a page; ? explains; Escape puts away.
  On the board the arrows move a cursor, Enter presses, and + − 0 zoom.

## Balance

Settled by playing whole games headless, with players of different kinds. `npm run sim -- 12 9 fair bot` does it again:
how many games, how many years, which lease, and who plays.

| Who | Peppercorn | Fair | Hard |
|---|---|---|---|
| `bot`, somebody who can play: 12 games of 9 years | All 12 buy the freehold, in year 4 to 7 | All 12, in year 5 to 7 | All 12, in year 6 to 9 |
| `steward`, somebody who only does what the list says: 12 games of 8 years | All 12 buy the freehold, in year 6 or 7 | 10 do, in year 6 to 8, and the other 2 have a borough | All 12 have a borough, and none the freehold yet |
| `nobody`: 8 games of 6 years | Deserted in year 2 or 3 | Deserted in year 1 to 3 | Deserted, or broke, in year 1 or 2 |

- **The opening.** There's food for 12 days, and nobody leaves before the 14th even if nothing is done. Somebody following
  the list has a village early in year 2, five minutes in at 1×. On the fair lease something happens nearly every
  day of the first hundred, and never less than once in six.
- **The list is a way to win, not the best one.** It's slower than thinking for yourself by a year or two. Given longer, the
  other two on the fair lease buy the freehold in years 9 and 10, and four of the six tried on the hard one do by year 12.
  When the list gave bad advice, the people who took it starved, so the soak tests now play by it.
- **No policy wins at its limit.** Wages of 4 or 5 beat both 3, which nobody will work for, and 7, which nobody can
  afford. Rent of 1 beats 0 and 2. Free provisions lost 2 games out of 4. Tolls and tariffs hardly matter to a
  colony that sells most of what it makes itself.
- **Carelessness loses.** Spending every mark as it comes in, or building nothing but cottages, is over by early in
  year 2.

## Saves

Browser storage under `freehold.`: `save`, `save.backup` (every five minutes) and `settings`. A save is an envelope
of game id, version, time and state. Version 1 has no history to migrate, but the steps are there: older versions run
through migrations, missing fields are filled in, and newer or foreign files are refused with a reason. Every field is checked
(`save/check.ts`), and then the parts are made to agree with each other (`save/mend.ts`): somebody with a job at a building that
isn't there is out of work, not a crash. A damaged save falls back to the backup, and the damaged text is kept aside. Codes start
`FH1:`. Old `dungeon-landlord2.` saves are neither read nor deleted.

- **One window at a time.** `freehold.open` says which window has the game. Opening it in another stops this one, which writes
  nothing more until it's asked to take the game back.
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
16. **A lost colony can be looked back at,** and its backup opened, but it doesn't stand in the way of a new one.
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

**Sub-agents consulted:** none, of at most four. No question came up that measuring couldn't settle.
