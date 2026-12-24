# Roadmap

Where the game stands, what's limited, and what might come next. Last checked against the code on
2026-12-23.

## Current state

**Freehold is complete, and live since 2026-12-23.** It plays from eight settlers and a Hall to buying the island from the Crown.
No feature is half-built, and there are no `TODO`s in the code. It replaced the idle game Dungeon Landlord in pull request
[#1](https://github.com/NXT549/dungeon-landlord/pull/1).

| Area | State |
|---|---|
| The colony: land, 21 buildings, 12 goods, jobs, needs, illness, seasons | Done |
| Markets: yours and four towns', stalls, standing orders, caravans both ways | Done |
| The Crown and money: contracts, five charters, dues, three lenders, books and charts | Done |
| Trouble and luck: 12 events, three of which want an answer | Done |
| Two ways to win and two to lose, on three leases | Done |
| Saves | Done: format version 1, a backup, damaged saves put aside, save codes |
| Sound effects and music | Done, each with its own switch and volume. The music turns minor in lean times |
| Board-game look | Done: every building at every size, in four seasons |
| A calm interface | Done: one main thing to a screen, and the rest a press away |
| Layouts for a desktop, a tablet and a phone, either way up | Done: tested at 1280, 834, 375 and 320 px wide, and at 800 by 360 |
| Web version | Done: every push to `main` publishes it, once the checks pass |
| Windows program | Not built since the rebuild, because that needs Windows. The launcher compiles with Mono, and passes the browser tests there |

On the date above, typecheck, lint, all 244 unit tests and all 25 browser tests passed, and the balance players matched "Balance"
in DESIGN.md.

## Planned

The owner approved nine items on 2026-12-22, for Dungeon Landlord. Four have shipped, and one, on what to do after that game's
ending, went with it. These four suit Freehold just as well, and keep their numbers. Approval covers the goal, and
the steps can change as you learn more. **Some need an answer from the owner**, marked below. Do one item per branch.

| # | Item | Size | State |
|---|---|---|---|
| 5 | [Install and play offline](#5-install-and-play-offline) | Medium | Ready |
| 6 | [Windows program, rebuilt](#6-windows-program-rebuilt) | Small | Ready, needs a Windows PC. Best after 5 |
| 7 | [Version numbers and tags](#7-version-numbers-and-tags) | Small | **Owner to confirm the numbers** |
| 8 | [A licence](#8-a-licence) | Small | **Owner to choose** |

When an item ships, delete its section here and record it in CHANGELOG.md.

### 5. Install and play offline

- Add a web manifest and icons, with relative paths, because the game is served from a sub-folder. Installing
  needs PNG icons: `tools/exe/build.ts` already draws the game's icon as one, in code, so none need checking in.
- Add a service worker that keeps the built files. A new version must reach players on their next visit; one
  stuck on an old build is the main risk.
- Don't register it in the Windows program, which has its own server, or under `npm run dev`.
- Teach `tools/serve.ts` and `tools/exe/Launcher.cs` the `.webmanifest` type.

**Done when** the browser test loads the game, goes offline, reloads and still plays, and a second build replaces
the first. Saves must be untouched throughout.

### 6. Windows program, rebuilt

The icon is redrawn and the launcher still compiles, but nobody has built it on Windows since the game changed.

- Run `npm run exe` on Windows, then the browser tests against the program (see "Windows exe" in CLAUDE.md).
- Look at the window, its icon and its title.
- Decide with the owner whether to attach the program to a GitHub release. `release/` isn't in git.

**Done when** its self-test and the browser tests pass on Windows, and closing the window ends the program.

### 7. Version numbers and tags

Proposed: tag `cc14015` as `v2.0.0`, `8b573d4`, the last of the idle game, as `v2.1.0`, and call Freehold 3.0.0.

- On approval, set `version` in `package.json`, date the "Unreleased" part of CHANGELOG.md, and tag it.
- From then on: a new feature raises the middle number, a fix the last.

**Owner:** are those numbers right, and may the tags be pushed?

### 8. A licence

The repository is public, but without a licence nobody may reuse the code. The bundled typeface keeps its own
(SIL Open Font License) whatever is chosen.

- **MIT:** anyone may use it for anything, including selling it, if they keep the notice.
- **GPL 3:** the same, but whoever distributes a changed version must share its source.
- **All rights reserved:** what applies now. People may look, not reuse.

**Owner:** which? Then add `LICENSE`, set `license` in `package.json`, and update README.md.

## Known limits

Facts about the game today, not promises to change them.

- **It has been balanced by bots.** Twenty-two kinds of them, 116 games at a time. There's no data from real people.
- **Nobody has timed it on a real phone.** Safari's and Chrome's engines are quick now at a phone's size (DESIGN.md, decision
  22), but they were tested on Linux.
- **The hard lease wants thought.** Somebody who only follows the steward's list gets a borough there, and not the freehold.
- **There's a best day to go.** A couple of years after winning there's nothing left to build, and money piles up. That's what handing
  over is for.
- **The board is read out one hex at a time.** A screen reader hears whatever the arrow keys land on, but there's no list of
  where everything is. The People page does list the workplaces.
- **One colony at a time,** in one browser. Moving it means copying a save code.
- **English only.** The words are part of the rules and the pages, not in one place.
- **No licence** has been chosen, though the repository is public. Planned as item 8.
- **No version number.** Neither 2.0.0 nor what followed has a tag. Planned as item 7.

## Ideas

None of these are approved. Ask the owner before moving any to "Planned".

- **Something to do after the freehold:** leases with a condition each (no caravans, two winters a year), or a second island that
  trades with the first.
- **More letters that want an answer.** Only the war tax, the plague and the refugees ask anything yet.
- **A rival leaseholder** who sells the same goods up the road. The markets could already take one, as another stream of
  supply.
