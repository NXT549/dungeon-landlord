# Roadmap

Where the game stands, what's limited, and what might come next. Last checked against the code on
2026-12-22.

## Current state

**Version 2 is complete and live.** It plays from the first ale tap to holding the whole map. No feature is
half-built, and there are no `TODO`s in the code.

| Area | State |
|---|---|
| Inn, town, guild, dungeon and quests | Done: 20 businesses, 44 upgrades, 47 goals |
| Rivals, price wars, buyouts, war, raids | Done: 24 regions counting home, 5 rivals |
| Abdication, perks, achievements, ending | Done: 15 perks, 17 achievements |
| Saves | Done: format version 6, migrations from 1 to 5, backup, export and import |
| Offline earnings | Done |
| Board-game look | Done, in full detail, on every screen |
| Desktop and phone layouts | Done: tested at 1280, 375 and 320 px |
| Web version | Live, republished on every push to `main` |
| Windows program | Done in 2.0.0. Not rebuilt or checked since the new look, because it needs Windows |

On the date above, typecheck, lint, all 59 unit tests and all 3 browser tests passed, and the balance bot
matched "Pacing" in DESIGN.md.

## Planned

The owner approved all nine items on 2026-12-22. None is started. The order is a suggestion: safety first, then
what players feel, then the releases. Approval covers the goal, and the steps can change as you learn more.
**Three need an answer from the owner first**, marked below. Do one item per branch.

| # | Item | Size | State |
|---|---|---|---|
| 1 | [Checks before publishing](#1-checks-before-publishing) | Small | Ready |
| 2 | [Stewards that let you save](#2-stewards-that-let-you-save) | Medium | Ready |
| 3 | [Generated tables in DESIGN.md](#3-generated-tables-in-designmd) | Medium | Ready |
| 4 | [Music](#4-music) | Medium | Ready |
| 5 | [Install and play offline](#5-install-and-play-offline) | Medium | Ready |
| 6 | [Windows program, rebuilt](#6-windows-program-rebuilt) | Small | Ready, needs a Windows PC. Best after 4 and 5 |
| 7 | [Version numbers and tags](#7-version-numbers-and-tags) | Small | **Owner to confirm the numbers** |
| 8 | [A licence](#8-a-licence) | Small | **Owner to choose** |
| 9 | [Life after the ending](#9-life-after-the-ending) | Large | **Owner to pick a direction** |

When an item ships, delete its section here and record it in CHANGELOG.md.

### 1. Checks before publishing

Every push to `main` goes live, and `.github/workflows/pages.yml` only builds.

- Run typecheck, lint and unit tests in the workflow, and make `deploy` depend on them.
- Run the same checks on pull requests, without deploying. Consider the browser test there too: it needs
  `PW_CHANNEL=chromium` and a browser installed.

**Done when** a deliberately failing test on a pull request shows red, and a failure on `main` can't deploy.

### 2. Stewards that let you save

The last region can take two hours to win, because the stewards spend what you're saving. Each buys anything
costing under 10% of your gold, over and over (`runStewards` in `src/sim/steward.ts`), so late in a reign gold
hardly grows. Measured on seed 1, from 6 h 42 with one region left and a win near certain:

| Stewards | Time to save for the last march |
|---|---|
| Buying | 116 min |
| Told to stop | 12 min |

A player can already stop them by hand, but nothing says that they should.

- Find a rule that keeps levels coming but lets gold build up. Candidates: a cap on how much of recent income a
  steward may spend, or a "save for this" mark on a region or upgrade that stewards respect.
- Anything the player sets must be saved: that means a `SAVE_VERSION` bump, a migration and a test.
- Have the bot use it, then compare seeds 1, 3 and 7. `tools/sim/run.ts` only plays seed 1, so give it a seed
  argument first.

**Done when** a test covers saving with stewards on, the last region takes no more than about 30 minutes on all
three seeds, the early targets in DESIGN.md still hold, and its "Pacing" and steward text are updated. A faster
ending may bring the whole game under the 8 to 10 hour target. If it does, ask the owner which matters more.

### 3. Generated tables in DESIGN.md

The tables are typed by hand and can drift from `src/data`.

- Add `npm run docs`, writing the content tables between marker comments. Version 1 had one to borrow from:
  `git show v1.0:tools/docs.ts`.
- Leave "Pacing" by hand, since it needs a long bot run.
- Add a check mode that fails when the file is out of date, and run it with item 1's checks.

**Done when** running it on a clean checkout changes nothing, and editing a price in `src/data` fails the check.

### 4. Music

- Synthesise it in `src/audio`, like the effects: no files. Quiet and unhurried, to suit a board game played for
  hours, with enough variation not to grate. Perhaps a different mood for war.
- Give it its own switch and volume in Settings. These live in `src/app/settings.ts`, not the save, so no
  migration is needed.
- Start only after the player's first tap, as browsers require, and stop when the page is hidden.
- Schedule on the audio clock, and measure that it costs a slow phone next to nothing.

**Done when** it can be turned off apart from the effects, loops without a seam, and the owner has listened to it.

### 5. Install and play offline

- Add a web manifest and icons, with relative paths, because the game is served from a sub-folder. Installing
  needs PNG icons: draw them in code at build time, as `tools/exe/build.ts` does, so none are checked in.
- Add a service worker that keeps the built files. A new version must reach players on their next visit; one
  stuck on an old build is the main risk.
- Don't register it in the Windows program, which has its own server, or under `npm run dev`.
- Teach `tools/serve.ts` and `tools/exe/Launcher.cs` the `.webmanifest` type.

**Done when** the browser test loads the game, goes offline, reloads and still plays, and a second build replaces
the first. Saves must be untouched throughout.

### 6. Windows program, rebuilt

It hasn't been built since the new look, and its icon still has the old gold house on a dark tile.

- Redraw the icon in `tools/exe/build.ts` to match the favicon in `index.html`.
- Run `npm run exe` on Windows, then the browser test against the program (see "Windows exe" in CLAUDE.md).
- Decide with the owner whether to attach the program to a GitHub release. `release/` isn't in git.

**Done when** its self-test and the browser test pass on Windows, and an existing save still opens.

### 7. Version numbers and tags

Proposed: tag `cc14015` as `v2.0.0`, and call the new look 2.1.0.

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

### 9. Life after the ending

After holding the whole map, play can continue but there's nothing new to aim for. Directions to choose from:

- **Challenge reigns:** optional rules for a reign, such as no buyouts or double raids, each with its own reward.
  Suits "effects as data", reuses everything built, and is the suggested one.
- **A second map:** new regions and rivals. The most new content, and the most drawing.
- **Endless ranks:** rivals return stronger each time. The cheapest, and the least fresh.

Write the chosen one up in DESIGN.md before any code. It will probably change the save, so it needs a migration.

**Owner:** which direction?

## Known limits

Facts about the game today, not promises to change them.

- **The end drags,** because stewards spend what you're saving. Planned as item 2.
- **Publishing runs no tests.** `.github/workflows/pages.yml` only builds, so a broken rule can go live. Planned as item 1.
- **The map can't be read by a screen reader.** It is one labelled picture. Dealing with regions is done in the
  Rivals panel, which has real buttons.
- **No music,** only sound effects. Planned as item 4.
- **Saves stay in one browser.** Moving a game means copying a save code.
- **DESIGN.md's tables are kept by hand** and can drift from `src/data`. Planned as item 3.
- **The balance bot is a model.** It never sleeps and taps once a second. There is no data from real players.
- **No licence** has been chosen, though the repository is public. Planned as item 8.
- **2.0.0 has no git tag,** and the new look has no version number. Planned as item 7.

## Ideas

Nothing waiting. Add new ones here, and ask the owner before moving any to "Planned".

Version 1 had its own backlog (`git show v1.0:DESIGN.md`; run `git fetch origin tag v1.0` first if the tag is
missing). It was written for a different game, so it isn't carried over.
