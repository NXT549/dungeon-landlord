# Freehold: design

A medieval colony, run at a profit. You hold an island by lease from the Crown. Settle it, feed it, sell what it
makes, and buy the place outright. One game is about ten in-game years, or 45 to 90 minutes.

This is the blueprint for the rebuild on this branch. It replaces the idle game "Dungeon Landlord", which stays in
git history. Where this and `src/data` disagree, the data is right.

## Milestones

- [ ] 1. Scaffold and legacy cleanup: old game out, an empty shell boots, every check is clean
- [ ] 2. Headless simulation: clock, chains, markets, treasury, loans, caravans, contracts, events, saves, soak tests
- [ ] 3. Playable world: board, placement, construction, jobs, needs
- [ ] 4. Interface: market, trade, contracts, loans, ledger, charts, alerts
- [ ] 5. Balance, cleanup, docs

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
- **SVG and Preact,** as before. Still layers for land and buildings, and a thin sheet of small moving pieces above
  them, animated by the browser's compositor.
- **Mid-century board game:** flat colour, square corners, no outlines or gloss. Light from the left, a darker plane
  on the right, a hard shadow falling up and to the right, fine engraved lines inside flat shapes. This is the look
  the owner asked for, so new drawings match the detail of the old ones.
- **The board turns with the year.** Ground and leaves take their inks from the season: blossom, green, rust, snow.
- **Ink:** `#22202b` ink, `#fffdf6` paper, `#f6ecd6` cream, `#f2b632` mustard, `#c93a22` tomato (affordable now, or
  trouble), `#1a6169` teal, `#1f4a3d` baize for the frame. Type is Jost, with tabular figures in tables.
- Colour never works alone: it comes with a word, an icon or a shape. Everything is drawn in code.

## Modules

```
src/data/    content and balance numbers, typed. No logic, no imports from sim
src/sim/     every rule, pure TypeScript. No DOM, no clock, no Math.random. Runs headless in Node
src/render/  everything drawn: art/ (inks, textures, goods, portraits), board/ (land, buildings, whatever moves)
src/ui/      controls: top bar, ledger pages, inspectors, dialogs, charts
src/app/     glue: game loop, speed, autosave, settings, interface state
src/audio/   Web Audio synth: effects and music
tools/       balance bot (sim/), static server, Windows launcher (exe/)
tests/unit   Vitest, soak tests included; tests/e2e Playwright
```

`src/sim` may import only `src/data`. ESLint and `tsconfig.sim.json` (no DOM library) enforce it. The interface reads
state and calls `dispatch(sim, action)`, which answers `{ ok: true }` or `{ ok: false, why }` in words for players.

## Time and chance

- **A tick is an hour.** 24 to a day, 12 days to a season, 48 days to a year. 1× is 5 ticks a second, so a day is
  4.8 s and a season just under a minute. 2× and 3× run more ticks, never longer ones. Pause runs none.
- **Daylight** is when work happens: 12 hours in spring, 15 in summer, 11 in autumn, 8 in winter.
- **Each day:** at dawn hands are shared out and carts move; by daylight things are built and made; at noon standing
  orders trade; at seven in the evening wages are paid, then settlers shop, eat, warm up and make up their minds;
  at midnight markets move, interest accrues, and offers, events and seasons turn.
- **Chance** is mulberry32, with a separate stream each for land, people, markets, events and offers, all kept in the
  save. The same seed and the same actions give the same game, to the last coin.

## State

One plain JSON object: `v, seed, rng, tick, name, lease, land[], buildings[], settlers[], stock, coin, orders, policy,
stalls, markets, towns, visit, caravans, contracts, loans, rank, standing, events, decision, ledger, history, count,
goals, broke, over, won`. The runtime wrapper `Sim` adds caches (distances, neighbours, amenities) and an outbox of
events for toasts and sounds. Neither is saved.

## Land

Pointy-top hexes. Terrain is grown from the seed: an island with a mere (small lake) near the middle, hills around a
mountain, woods, good soil and meadow. The Hall starts on the central meadow with 14 hexes leased: enough wood, soil
and water to live on. `tests/unit` checks 200 seeds for that.

| Terrain | What goes there |
|---|---|
| Meadow | Anything but a woodcutter, quarry or mine. Farms yield 65% |
| Good soil | The same, and farms yield 100% |
| Forest | A woodcutter. Clearing it costs 15 marks and gives 12 timber and a meadow |
| Hills | A quarry or a sheepfold |
| Mountain | A mine |
| Water | Nothing, but a fishery must be next to some |

**Deeds.** You can build only on land you lease. A hex next to yours costs `30 × terrain × 1.06^(owned − 14)`:
meadow 1, forest 1.1, hills 1.2, good soil 1.3, mountain 1.5, water 0.5.

**Cartage.** Output walks to the nearest Hall or storehouse, `d` hexes by land: `max(55%, 100% − 7% × (d − 1))`.

## Goods

| Good | Usual price | Loads | Guild | Dear in | Cheap in |
|---|---|---|---|---|---|
| Timber | 3 | 2 | Builders | summer | winter |
| Firewood | 1.5 | 1 | Builders | winter | summer |
| Stone | 4 | 3 | Builders | summer | winter |
| Grain | 1.8 | 1 | Victuallers | winter, spring | autumn |
| Flour | 2.4 | 1 | Victuallers | winter | autumn |
| Bread | 2.5 | 1 | Victuallers | winter | autumn |
| Fish | 2.5 | 1 | Victuallers | winter | summer |
| Ale | 2.8 | 1 | Victuallers | summer | winter |
| Wool | 5 | 1 | Drapers | winter | spring |
| Cloth | 15 | 1 | Drapers | autumn, winter | summer |
| Iron ore | 5 | 2 | Smiths | winter | summer |
| Tools | 20 | 1 | Smiths | spring | winter |

The Hall keeps 100 of each good and every storehouse 100 more. A full store stops work.

## Buildings

One to a hex. Marks and materials are paid when it's placed. A site gets through one crew-day a day, plus one for
each idle settler, up to three.

| Building | Rank | Marks | Materials | Crew-days | Upkeep a day | Hands | Does |
|---|---|---|---|---|---|---|---|
| Hall | start | | | | 1 | | 4 beds, stores 100 of each |
| Cottage | 0 | 40 | 10 timber | 2 | 0.2 | | 4 beds, comfort 60 |
| Townhouse | 2 | 150 | 14 timber, 16 stone, 2 tools | 5 | 0.8 | | 8 beds, comfort 86 |
| Storehouse | 0 | 70 | 16 timber | 3 | 0.6 | | Stores 100 of each, takes deliveries |
| Woodcutter | 0 | 45 | 4 timber | 2 | 0.5 | 2 | 2 timber, or 4 firewood, per 8 h |
| Fishery | 0 | 55 | 8 timber | 2 | 0.5 | 2 | 3 fish per 9 h |
| Farm | 0 | 60 | 6 timber | 2 | 0.5 | 3 | 5 grain per 10 h; in winter 3 firewood |
| Quarry | 0 | 80 | 10 timber | 3 | 0.8 | 3 | 2 stone per 9 h |
| Mill | 0 | 130 | 14 timber, 8 stone | 4 | 1.2 | 2 | 10 grain to 10 flour per 7 h |
| Bakery | 0 | 110 | 8 timber, 10 stone | 3 | 1 | 2 | 6 flour, 1 firewood to 10 bread per 8 h |
| Well | 0 | 35 | 8 stone | 2 | 0.1 | | Comfort +12 to homes within 2 hexes, less sickness |
| Market square | 0 | 90 | 12 timber | 3 | 1 | | Full market, stalls to let, visiting caravans |
| Sheepfold | 1 | 80 | 14 timber | 3 | 0.7 | 2 | 2 wool per 12 h |
| Weaver | 1 | 160 | 14 timber, 4 stone | 4 | 1.2 | 2 | 3 wool to 2 cloth per 14 h |
| Brewhouse | 1 | 150 | 12 timber, 8 stone | 4 | 1.2 | 2 | 6 grain, 1 firewood to 8 ale per 10 h |
| Tavern | 1 | 130 | 14 timber, 6 stone | 4 | 1 | 1 | Serves ale to homes within 3 hexes |
| Caravan yard | 1 | 190 | 20 timber | 4 | 1.5 | 2 | One caravan of 60 loads |
| Mine | 2 | 220 | 24 timber, 6 stone | 6 | 2 | 3 | 2 ore per 11 h |
| Smithy | 2 | 240 | 10 timber, 18 stone | 5 | 1.8 | 2 | 3 ore, 2 firewood to 2 tools per 18 h |
| Chapel | 2 | 260 | 12 timber, 28 stone | 7 | 1.2 | 1 | Mood +7 to homes within 4 hexes |
| Counting house | 2 | 480 | 16 timber, 30 stone, 4 tools | 8 | 2.5 | 2 | Cheaper credit, bigger lenders, stall rents up |

Workplaces and stores improve twice, for 90% of their price each time: one more hand and 12% more output, or 60 more
of each good, or 30 more loads.

**Neighbours.** Per adjacent hex: woodcutter +10% for forest (to 40%), farm +8% for good soil (to 24%), quarry and
mine +10% for hills and mountain (to 30%), fishery +12% for water beyond the first (to 36%), sheepfold +8% for open
grazing (to 40%), mill +10% for farms (to 30%), bakery +10% for a mill, brewhouse +10% for water. Smithies, mines and
quarries take 10 comfort off the homes beside them.

## Work

Every daylight hour each staffed workplace gains worker-hours:

`Σ hands (0.6 + 0.5 × mood) × (1 + 0.2 × skill) × season × site × cartage × level × tools × events`

- Season: farm 0.8, 1.2, 1.9, winter hedging; sheepfold 1.5, 1.2, 0.8, 0.5; fishery 1, 1.2, 1, 0.6.
- Skill grows from 0 to 1 over 48 days in the same trade, and starts again in a new one.
- Without tools in the store everyone works at 80%. Working wears out one tool per 30 worker-days.
- A batch takes its inputs when it starts and gives its output when its hours are done.

At usual prices a worker adds about 9 to 14 marks a day and is paid 5, before upkeep, winter and bad temper.

## Settlers

Each has a name, a face, a purse, a home, a job, a skill, a coat, and four needs from 0 to 100.

| Need | A day's worth | Going without |
|---|---|---|
| Food | 1 bread or fish, or 1.5 grain as gruel | −22, against +25 when fed |
| Warmth | firewood 0.25, 0.1, 0.35, 0.8 by season; half as much again if homeless | up to −10, 0, −14, −30 |
| Shelter | the comfort of their home, wells and neighbours included | 0 |
| Clothes | 1 cloth per 40 days, 24 in winter | 30% more firewood, mood −5 |

They buy from your store at the local price, times your **provisions** policy (full, half or free). If you're out,
they buy from the merchants, and the money leaves. Out of money, they run up a **slate** of up to 20 marks with you,
and it comes out of their wages.

**Mood** moves a quarter of the way each day towards `28 × food + 20 × warmth + 20 × shelter` (as shares of 100), plus
`4 × (wage − 5)` up to ±14, minus `10 × (rent − 0.4)`, plus tavern and ale 8, chapel 7, two kinds of food 4, and
minus unpaid 14, idle 8, slate 6, gruel 6, no coat 5, and whatever is going on.

**Coming and going.** `pull = (mood − 40) / 60 + 0.08 × (wage − 5) + 0.06 × vacancies (to 0.3)`. Each day
`0.5 × pull × min(1, free beds / 3)` of a settler arrives. Six days under 25 mood and one leaves. Four days with
nothing in them, or four frozen, and one dies.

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
- **Your market's flow** is `(0.5 + settlers / 40) × (1 − 3 × toll)`, and 35% of that until there's a Market square.
  Each stall let to a guild adds 60% to its goods.
- **Standing orders** per good: keep so many, sell the rest at noon while the price is over 70% of usual, or buy up to
  that many while it's under 150%.
- The last 96 days of every price are kept, and that's what the charts draw.

| Town | Days | Size | Duty | Cheap | Dear |
|---|---|---|---|---|---|
| Ashby Fen | 2 | 2 | 12% | grain 0.65, flour 0.7, ale 0.85 | stone 1.5, timber 1.35, tools 1.3 |
| Cragfast | 3 | 2 | 12% | ore 0.6, stone 0.65, tools 0.85 | bread 1.5, ale 1.5, flour 1.45 |
| Wether Down | 3 | 1.8 | 12% | wool 0.6, cloth 0.85 | firewood 1.5, tools 1.35, bread 1.35 |
| Merrowport | 4 | 3.2 | 12% | fish 0.55 | timber 1.5, cloth 1.45, tools 1.4 |

**Your caravans** carry 60 loads to a town, sell along its curve, buy what you listed with the takings and any coin
you sent, and walk back. Duty is 12% less 0.1% per point of goodwill, which trade earns. The road costs 4 marks a
day, takes 1.4 times as long in winter, and 4 trips in 100 are robbed of 40% unless you pay 15 for guards.

**Their caravans** call every 10 to 16 days if you have a square, less often in winter and at high tariffs, and stay
three days. They trade with your merchants wherever the price gap beats the tariff and 10% carriage, and with you at
their own prices less 10%.

## Money

| In | Out |
|---|---|
| Sales to settlers, to merchants, abroad | Wages, 5 a day by default (2 to 10) |
| Contracts | Upkeep |
| Rent, 0.4 a settler a day by default (0 to 2) | Goods bought |
| Toll on merchants' sales, 5% (0 to 25%) | Cartage and guards |
| Tariff on visiting caravans, 8% (0 to 30%) | Interest |
| Stalls, 2 a day each | Crown dues, war tax, penalties |

- **Operating profit** is the two columns. Building, land, charters and loans are shown apart, as investment.
- **Toll** shrinks trade by three times its rate, so it earns most near 17% and costs you prices well before that.
- **Crown dues** are `2 × hexes × (1 + 0.25 × rank)` each season.
- **Net worth** is coin, goods at local prices, goods and coin on the road, buildings at 60% and deeds at 80% of cost,
  less debts.

**Loans** compound daily at `(1 + rate)^(1/12)` a season. You can't owe more than half your net worth, or 300.

| Lender | Up to | A season | Term | Needs |
|---|---|---|---|---|
| The Abbey | 400 | 3% | 6 seasons | |
| Bardolf & Sons | 1,500 | 5% | 8 seasons | Village |
| The Goldsmiths | 5,000 | 4% | 10 seasons | Counting house |

A loan not repaid by its day is taken from the treasury. If that isn't enough the bailiffs take goods at 60% of their
price, standing drops 15, nobody lends for 4 seasons, and what's left puts the treasury below zero.

**Insolvency.** Below zero, nothing can be built or bought and wages stop. The overdraft costs 0.5% a day. After 12
days in a row the Crown takes the lease back.

## Crown, contracts and charters

**Standing** runs from 0 to 100 and starts at 20. A contract kept is worth 4 to 8, a season's dues paid 1, a gift at
court 5 for 100 marks, half as much again each time. A contract broken costs 8.

**Contracts** come from the Exchequer and four patrons, every 5 to 10 days, up to three offers at once. They ask for
goods worth `(60 + 12 × settlers) × 0.7 to 1.6`, within 12 to 24 days, for 1.35 to 1.85 times the usual price. Goods can
be handed over in parts. Late means no pay, a penalty of 35% of the reward, and standing.

| Charter | Settlers | Standing | Fee | Gives |
|---|---|---|---|---|
| Lease | | | | 2 stalls |
| Village | 14 | | 200 | Sheep, cloth, ale, caravans, 1st improvement |
| Market town | 26 | 25 | 800 | Iron, tools, townhouses, chapel, counting house, 3rd stall, 2nd improvement |
| Borough | 42 | 40 | 2,500 | 4th stall, bigger contracts |
| **Royal Charter** | 60 | 60 | 10,000 | The freehold. You win |

**Winning:** buy the Royal Charter, or be worth 30,000 marks and be called a Merchant Prince. You can play on.
**Losing:** 12 days insolvent, or nobody left.

## Seasons and shocks

Each season after the first two has a 70% chance of one of these, on a day drawn in advance. Those with a choice wait
three days for an answer, then take the first.

| Event | When | Does |
|---|---|---|
| Bumper harvest | summer, autumn | Farms ×1.5 for 12 days, grain floods every market |
| Harsh winter | winter | Firewood need ×1.6, roads ×1.4, firewood dear |
| Dry spell | summer | Farms ×0.5 for 12 days, grain dear |
| War tax | from year 2 | Pay 8% of net worth, or refuse and lose 15 standing. Tools and bread dear |
| Plague | from year 2 | A fifth fall sick. Close the gates 10 days to halve it, or carry on |
| Trade embargo | from year 2 | One town shuts for 18 days, and what it makes goes dear elsewhere |
| Bandits | spring to autumn | Robbery 30% for 12 days without guards |
| Murrain | spring, autumn | Sheepfolds ×0.4 for 12 days, wool dear |
| Fire | any | One workshop shut until repaired |
| Royal wedding | any | Ale and cloth wanted everywhere for 12 days |
| Charter fair | summer | Local trade ×1.6 for 8 days, mood +6 |
| Refugees | from year 2 | Five settlers at the gate: take them in, or don't |

## Guidance

A list of goals leads through the first two years, one at a time, each with a small payment. **Alerts** are worked out
from the state, never stored: food and firewood in days, idle hands, short-handed or starved workplaces, full stores,
homeless settlers, deadlines, debts due, insolvency. Each one opens the page that fixes it. Every number with parts
has a tooltip built from the same lines the rule used, so the two can't disagree.

## Saves

Browser storage under `freehold.`: `save`, `save.backup` (every five minutes) and `settings`. A save is an envelope
of game id, version, time and state. Version 1 has no history to migrate, but the steps are there: older versions run
through migrations, missing fields are filled in, and newer or foreign files are refused with a reason. A damaged save
falls back to the backup, and the damaged text is kept aside. Codes start `FH1:`. Old `dungeon-landlord2.` saves are
neither read nor deleted.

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
10. **Work stays on `claude/laughing-brown-70vr1j`,** the branch this session was given, instead of a new
    `feat/` one. It isn't `main`, which publishes to players on every push.

**Sub-agents consulted:** none so far, of at most four.
