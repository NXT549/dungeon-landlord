# Freehold

> A medieval colony, run at a profit.

**[Play it in your browser](https://nxt549.github.io/dungeon-landlord/)**. The address still has the name of the idle game that
Freehold replaced, Dungeon Landlord.

You hold an island by lease from the Crown. Settle it, feed it, sell what it makes, and buy the place outright. That
takes five to ten in-game years: an hour or so, with pauses to think.

- **Settlers** want supper, a bed, a fire and a reason to stay. They find their own work, get paid every evening, and
  spend it over your counter.
- **21 buildings, one to a hex.** Farms, mills and bakeries; sheepfolds and weavers; mines and smithies; taverns, chapels,
  a market and a counting house. Where you put each one matters.
- **12 goods in five markets,** yours and four towns', all on supply and demand. Sell too much of anything and you've talked
  its price down. What's cheap here is dear up the road, if the caravan gets there.
- **The Crown** sends contracts with deadlines, collects its dues every season, and grants charters to colonies it likes.
- **The books are real.** Wages, rent and tolls to set, three lenders who compound daily, and a ledger with profit
  and loss, a balance sheet and price histories. Point at any figure and it shows its working.
- **Seasons and bad luck.** Winter days are short, nothing grows, and a night takes eight times the firewood it does in
  summer. There may also be a war tax, a plague, an embargo or a wedding.

**You win** with a Royal Charter, which makes the island yours, or by being worth 30,000 marks. **You lose** if the treasury
is below zero for 12 days in a row, or if everybody leaves.

## Playing

A new game starts paused, with eight settlers, food for twelve days and, on the usual terms, 600 marks. The message on the map
says what matters most: something that's gone wrong, or your steward's idea of what to do next, which pays a little when it's
done. Press it and it takes you there. Do that and nothing else and you'll get to the freehold in the end, though not quickly.

There are no enemies to fight. Nobody attacks the island, the other towns only buy and sell, and the Crown only wants money. The
worst you'll meet is bandits, who may rob a caravan that went without guards. And winter.

Everything works with a mouse, a finger or a keyboard, on a desktop, a tablet or a phone, either way up.

| | Mouse | Finger |
|---|---|---|
| Look about | Drag, and the wheel to zoom | Swipe, and two fingers to zoom |
| Open somebody's or something's file, or a line in a list | Click it | Tap it |
| Build | Pick a building, then click a hex. Hold Shift to build more than one | Tap a hex to see it there, then *Build here* |
| See where a figure comes from | Point at it | Press it |

| Key | Does |
|---|---|
| Space | Stops and starts the clock |
| 1, 2, 3 | Speed |
| B, P, T, C, A | Build, People, Trade, Crown, Accounts |
| Arrows, then Enter | Move over the island, once you've pressed it, and pick or build there |
| +, −, 0 | Zoom |
| Esc | Puts down whatever you're holding |
| ? | How it works |

**Saves.** The game saves itself every 20 seconds and whenever you leave, in the browser. If a save is ever damaged it
opens the backup, from a few minutes before. *Settings* has a save code for moving a colony to another browser. Saves from
Dungeon Landlord don't carry over, and are left where they were.

**Without the internet.** After the first visit the whole game is on your device, and opens with or without a connection. A newer
edition comes by itself. To give it an icon and a window of its own, use *Install it* in *Settings*, or your browser's menu; on an
iPhone or an iPad, *Share*, then *Add to Home Screen*. An iPhone keeps that one's saves apart from the browser's, so take a save code
with you.

## Run from source

You need [Node.js](https://nodejs.org/) 20.19 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:5173. On Windows, if PowerShell says running scripts is disabled, use `npm.cmd` instead of `npm`.

| To | Run |
|---|---|
| Check the types and the style | `npm run typecheck` and `npm run lint` |
| Test the rules, with years of play checked day by day | `npm test` |
| Test the built game in a browser | `npm run test:e2e` (see [CLAUDE.md](CLAUDE.md) if you haven't got Edge) |
| Have a bot play 12 games of 9 years | `npm run sim -- 12 9 fair` |
| Build the game | `npm run build` |

The build is a static site in `dist/` with relative paths, so it runs from any folder on any static host. Every push to
`main` publishes it to GitHub Pages, once the checks pass.

### The Windows program

`npm run exe`, on Windows, makes `release\DungeonLandlord.exe`: the whole game in one small file, which opens in its own
window and needs nothing installed. Its saves are in `%LOCALAPPDATA%\DungeonLandlord`, with a copy beside them in
`save-copy.txt`. Windows may warn that it isn't signed: choose *More info*, then *Run anyway*.

## How it's made

TypeScript and [Preact](https://preactjs.com/), built with [Vite](https://vite.dev/). There's no server and no account, and the only thing
it ever asks the internet for is itself.

```
src/data/    the goods, buildings, towns, events and numbers
src/sim/     every rule of the game, with no browser in it. Same seed, same moves, same game
src/render/  everything you see, drawn in code
src/ui/      the pages, files and dialogs. They read the game and send it actions
src/audio/   effects and music, played by the browser's synthesiser
src/app/     the clock, saving and settings
tools/       the balance bots, the tables in DESIGN.md, the copy that opens offline, the Windows launcher
tests/       unit tests and browser tests
```

- [DESIGN.md](DESIGN.md): how the game works, its numbers and formulas, and why
- [CLAUDE.md](CLAUDE.md): how the code works, and the rules for changing it
- [ROADMAP.md](ROADMAP.md): what's limited, and what's next
- [CHANGELOG.md](CHANGELOG.md): what changed, and when

Every drawing is made in code and every sound is synthesised. The one thing not made here is the typeface,
[Jost](https://github.com/indestructible-type/Jost) (SIL Open Font License), which is bundled.
