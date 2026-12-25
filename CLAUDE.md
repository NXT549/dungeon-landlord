# Freehold: notes for future sessions

A medieval colony management game for the browser, with an economy that means it. You hold an island by lease from the
Crown, make it pay, and buy it. [DESIGN.md](DESIGN.md) has the rules, the numbers and the reasons. This file is how the
code works and how to change it.

It replaced an idle game called "Dungeon Landlord", which is in the history up to `8b573d4`. The repository, the package,
the web address and the Windows program keep that name, because the deploy and players' folders depend on them.

The repository is public (github.com/NXT549/dungeon-landlord), and **every push to `main` republishes the web version**
at https://nxt549.github.io/dungeon-landlord/ through `.github/workflows/pages.yml`, once `checks.yml` (typecheck, lint,
unit and browser tests) passes. The same checks run on every other branch and on pull requests.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server on http://localhost:5173. Add `?debug=1` for the game on `window.freehold` |
| `npm run build` | Static build into `dist/`, all paths relative, with what a phone needs to install it and open it offline |
| `npm test` | Vitest (`tests/unit`): the rules, saves, the clock, and whole games checked every day. About 10 s |
| `npm run test:e2e` | Playwright (`tests/e2e`): builds, serves `dist/` from a sub-folder with `tools/serve.ts`, plays it, and writes screenshots to `test-results/screens/`. Uses installed Edge (`PW_CHANNEL=chrome` or `chromium` to change). A server already on port 4173 is reused, and then nothing is built |
| `npm run sim -- 12 9 fair bot` | Plays 12 games of 9 years on the fair lease and prints how they went. `3,` plays seed 3 alone, season by season; `-v` adds events. Instead of `bot`, who can play, there's `steward`, who only does what the game's own list says, and `nobody` |
| `npm run soak` | Plays 116 games as 22 kinds of people, in about a minute, and fails if anything breaks or if the game isn't the one under "Balance" in DESIGN.md. `-- 2` for half as many islands, `-- --md` for tables to paste |
| `npm run docs` | Writes the tables in DESIGN.md from `src/data`. A unit test fails until you do |
| `npm run exe` | Windows only: builds the game, compiles `release\DungeonLandlord.exe` with it inside, then runs the exe's `--self-test` |
| `npm run lint` / `npm run typecheck` | ESLint; `tsc` over the app, sim and tools configs |

On Windows PowerShell, if `npm` is blocked by the script policy, use `npm.cmd`.

## Pinned versions

Preact 11.3.0, lz-string 1.5.0, Jost (`@fontsource-variable/jost`) 5.3.0, Vite 8, Vitest 5, ESLint 10, Playwright 1.66. TypeScript is
**6.0.3**, not 7: typescript-eslint 8.76 supports `<6.1.0`. Preact 11: numeric style values get no
automatic `px`; `useRef` needs an initial value.

## Architecture

```
src/data/    content and balance, typed, no logic. balance.ts holds the constants
src/sim/     every game rule, pure TypeScript. Runs headless in Node. step.ts is the order of the day,
             actions.ts everything a player can do, force.ts whatever's changing the rules, record.ts islands that are finished
             with, save/ the format, its checks and its migrations
src/render/  everything drawn, from props alone. art/: inks, textures, goods, portraits. board/: the island and all on it.
             press.ts prints it
src/ui/      Preact controls: App.tsx is the table, Board.tsx the island, pages/ the ledger, Inspector.tsx the files, Dialogs.tsx and
             Records.tsx whatever comes up over them
src/audio/   Web Audio synth: effects (sfx.ts), music, and the place itself (hear.ts says what there is to hear, place.ts makes it)
src/app/     glue: game.ts (clock, autosave), store.ts (what the player is looking at), settings, storage, open dialogs, offline.ts (the copy)
tools/       the people who play it headless (sim/: players.ts lists them, bot.ts can play, steward.ts does as it's told, monkey.ts presses
             anything, watch.ts looks over their shoulders, soak.ts judges), DESIGN.md's tables (docs.ts), Windows launcher (exe/), static server,
             the icon (icon.ts), and what a phone needs to keep the game (offline.ts, worker.js)
tests/unit   Vitest; tests/e2e Playwright
```

**A game** is a `Sim`: `sim.s`, the `GameState`, plain JSON and the only thing saved; `sim.plan`, looked up from it (what's on
each hex, how far to the stores) and rebuilt by `refresh`; and `sim.out`, news for the interface. `create` starts one, `wake`
opens a saved one, `step(sim, hours)` moves it on, and `dispatch(sim, action)` answers `{ ok: true }` or
`{ ok: false, why }`, in words a player can read. `canPlace`, `canBorrow` and the like give the same answer without doing it.

**Anything that changes a rule is an `Effect`** in `src/data`: a stat, and what to multiply it by or add. `times(sim, stat, lines)` and
`plus` in `force.ts` add up everything in force (news, liberties, officers, friends, buildings, the lease, the island, clauses, an heirloom),
with a line for each. `inWords`, `sentence` and `inFull` write effects out, so no button or card says it twice. A new stat needs a rule
that asks for it, and `force.test.ts` fails until there's one.

**Finished islands** live outside the game, under `freehold.records`. `game.ts` writes one up the moment `s.over` is set, and strikes out a lost
one if somebody goes back to before they lost it.

**When something breaks,** `game.ts` stops the clock, goes back to the last good copy and shows `FaultDialog`; so do nothing to `sim`
outside `step` and `dispatch`, or it can't. `freehold.open` in storage says which window has the game, and only that one saves.
`save/check.ts` looks at each field, and `save/mend.ts` makes them agree with each other: a new field that refers to something else
needs a line there too. Ask `game.alerts(sim)`, not `alerts(sim)`, in the interface: it's worked out once a redraw.

**A screen shows one main thing,** with one figure or two to a row, and keeps the rest a press away (DESIGN.md, decision 24, says why).
`bits.tsx` has the pieces that do it: `Seg` for the parts of a page, `Fold` for a row that opens (one at a time; `store.ts` knows
which), `Fact` for a figure inside it, `Away` for whatever only some people want, and `Press` for a button with a sum on it, of which
one is `main`.

**The interface** is drawn again three times a second by `useRefresh`, and at once after anything's pressed, straight from `game.sim`.
That's cheap because anything big is wrapped in `still()`, which skips it until a prop changes: hand it strings and numbers, not new
objects. Don't leave `''` or `0` among the children, as `{text && …}` does: Preact writes those to the page again at every redraw. Nor
an effect with no list of what it depends on, which costs a whole frame every time.
`act(action)` sends one and shows the reason if it's refused. `<Tip>` puts a tooltip on anything, and `<Sum>` sets out a rule's `lines`.

**Drawings** are components made of SVG. A browser paints an SVG again, shape by shape, each time it comes into view. That's nothing
for an icon, and it was seconds for the island, so anything big is printed instead: `press.ts` sets the component as a list of
marks and prints them on a canvas, once, a few milliseconds at a time (`spare.ts`). On a page that's `<Print name viewBox>`, and the
name has to say everything about how it looks but the season and the size. The board is `<Island>`: sharp tiles over a rough proof.

- The press refuses any element or attribute it doesn't know. `press.test.ts` holds every picture up to it: add new ones there.
- Nothing on show may be drawn live with a texture (`url(#…)`). The browser tests check every page.
- When a hex changes, only the ground round it is printed again. `changed` in `Island.tsx` says which hexes, and whatever's on one stays
  within `REACH` of its middle. So no dashed line may run from hex to hex: a change would move every dash after it.
- Canvases are asked for with `willReadFrequently`, on purpose. DESIGN.md, decision 23, says why.

**The board** is `Land`, printed; `Movers` over it, which are HTML so that the browser can slide them about by itself; and pencil marks
over both (`Marks`), live. Move things only with CSS `transform` and `opacity`. Seasons are sets of inks (`seasons.ts`), and a dry spell
is a fifth: the press looks them up, and `wear` puts them on `<html>` as CSS variables for whatever's live. `.calm` on `<html>` stops
everything that isn't the game.

**What's going on** is printed on the island too. `news.ts` says which hex each event is on (a new one needs a line in `WHERE`, and
`news.test.ts` wants a picture or a reason), `occasions.tsx` has the pictures, and `Goings.tsx` whatever moves in them. The weather is
`weather.ts`, worked out from the seed and the day, never saved, and slid over the island by `Weather.tsx` as one sheet.

**Fuss** is the interface's own, and never the rules'. `till.ts` watches the books and rings up money that comes or goes all at once; run
anything the player presses through `act`, so that it knows. `cheer()` is for the biggest days there are.

**Without the internet.** `tools/offline.ts` is a Vite plugin that adds a manifest, icons and `sw.js` to a build, and only to a build. The worker
keeps one whole edition, named after its contents. It always asks for the page first and only makes do with its copy when nobody answers in
three seconds; everything else in a build has a name that changes with its contents. So keep both of those true, or somebody will be left
with an old game: nothing but `index.html` may be fetched by a name that stays the same. The build's one script on purpose, since a page
opened before an update can't ask for a piece that's gone. A worker outlives its file: to be rid of it, publish one that unregisters
itself. `index.html` has the lid of the box in it, to look at until the script comes, and `Title.tsx` draws the same one over it.

**Stylesheets** are global, one for each part of the screen: `style` (inks, type, buttons, cards), `table` (top bar, island,
notices), `pages` (Build, People, files), `trade` (Trade, charts), `office` (Crown, Accounts), `title` (the lid, dialogs). Three
small ones in `src/render` sit beside what they're for. Look for a class name before making one up. The window's size picks the
layout (`@media`), but what's inside the paperwork goes by the paperwork's width (`@container side`), and what lies over the board by
the board's size (`@container map`). `--cut-top` and its three sisters are what a phone's notch takes off each edge.

## Testing

- `tests/unit/helpers.ts` has `game(seed, lease)`, `built(sim, what)`, `stock` and `days`. `run.ts` plays years and checks every
  number in the state, and the books, every day: use it for anything that might drift.
- A new action goes in two more places: `idea` in `tools/sim/monkey.ts`, which presses anything at random in the middle of a good
  game, and, if it takes a number, `asks` in `odd.test.ts`, which tries it with every number that nobody should send.
- A new way to make money goes in `tools/sim/players.ts`, as somebody who does nothing else. If `bot.ts` ought to use a new rule and
  doesn't, the soak blames the rule.
- `tests/e2e/helpers.ts` has `begin(page)`, for a new game, and `village()` with `resume(page, sim)`, for one made in Node and
  opened as a save. `turnTo` turns to a page and `partOf` to a part of it, and `PAGES` lists them all. Time in a browser test is
  `skip(page, days)`, never waiting. `drawn(page)` waits for the pictures, and
  `shoot(page, name)` takes one of the screen.
- If you touch balance, run `npm run soak`, before and after. If a sentence in it has stopped being true, either the change is wrong or
  "Balance" in DESIGN.md is.
- If the only Chromium isn't the one Playwright expects, as in some cloud containers, use a config outside the repository that
  spreads this one, with `channel: undefined` and `launchOptions.executablePath`.

## Windows exe

`tools/exe/Launcher.cs` is a small web server with `dist/` embedded as resources. It serves the game
on 127.0.0.1 (41739 first, then whatever `port.txt` remembers) to an Edge or Chrome `--app` window
with its own profile in `%LOCALAPPDATA%\DungeonLandlord`, and quits 15 s after the last window closes.
One copy serves each profile (a named mutex); a second launch brings the window forward. The compiler
is the one that ships with .NET Framework 4.8, so the C# must stay at version 5 (no `$""`, no `?.`).

`tools/exe/hook.js` is added to `index.html` by the launcher only; the web build never has it. It
keeps one quiet EventSource open per window (that's how the launcher counts windows), mirrors all of
localStorage to `save-copy.txt`, and drives `--self-test`. The mirror carries a timestamp, and the
copy replaces the browser's storage only when it's newer: a new port or a lost profile gets the
save back, and an old copy can never roll a game back. The game itself knows nothing about any of
this; keep it that way. The build leaves out the manifest, the icons and the worker, and the page's tags for them, so the game doesn't look
for them. `release\DungeonLandlord-v1.exe`, if it's there, is the first game, kept on purpose.

To run the browser tests against the exe: `release\DungeonLandlord.exe --no-window --port 41902 --data
<scratch folder>`, then `PW_URL=http://127.0.0.1:41902/ npx playwright test`. Always pass a scratch
`--data`, so tests never touch the real saves. The launcher also compiles with Mono (`mcs -langversion:5`) and passes
the same tests under it, given a display and a stand-in for `SetHandleInformation`; that says nothing about the window.

## Rules

1. `src/sim` stays pure: no Preact, DOM, timers, `Date` or `Math.random`.
2. Content stays in `src/data`. A new good, building, town, event, patron or goal is a data edit and a drawing. If it needs new
   code, add a general mechanism (an effect stat, a condition type), not a special case. Then run `npm run docs`.
3. The UI only reads state and dispatches actions. It never changes state directly.
4. Saves are versioned (`SAVE_VERSION` in `src/sim/create.ts`). Any change to the shape of `GameState` needs a line in
   `save/check.ts` (it won't compile without one), a migration in `save/index.ts`, because players have saves now, and a test.
5. Every mark in or out goes through `pay(sim, heading, n)`, so the books balance. The soak tests check that daily.
6. A rule that produces a number takes an optional `lines: Line[]` and writes its working there. Tooltips show that,
   never a second version of the sum.
7. Before committing: `npm run typecheck`, `npm run lint`, `npm test` all pass.
8. Player-facing text is deadpan property-management prose. Every number needs a tooltip, if not where it's shown then in what opens
   when it's pressed.
9. Colour never carries meaning alone: pair it with a word, icon or shape.
10. Drawings are detailed: flat colour, square corners, no outlines, light from the left, the right side a darker plane, a hard
    shadow up and to the right. Match their neighbours, and look at them full size, on a desktop and a phone.
11. Before adding anything to a screen, look at the whole of it at a phone's size. If it's crowded, take something else off, or put the
    new thing a press away. Don't say anything twice, and keep patterns, frames and shadows for the drawings.
12. Add notable changes to CHANGELOG.md under "Unreleased", and keep ROADMAP.md true. What's under "Planned" there is
    approved, except where it waits on the owner. Ask before starting anything else.

## Conventions

- Strict TypeScript, ES modules, 2-space indent, single quotes, 140-column lines.
- Sim modules export plain functions that take `sim` first. No classes in `src/sim`.
- Days and hours count from 0, and a hex is a number that can be 0: test with `=== null` or `=== undefined`.
- Commit messages: imperative summary line, then what and why.
