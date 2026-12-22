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

**Nothing is agreed yet.** The owner hasn't set a direction beyond what is built. When they do, write it here
with what "done" looks like, and move it to CHANGELOG.md once it ships. Don't treat the ideas below as
approved: ask first.

## Known limits

Facts about the game today, not promises to change them.

- **The end drags for the bot.** On seed 1 it held 22 of the 24 regions by 6 h 39 in its fifth reign and took
  no more until it won at 8 h 37. A person may play it differently, but that is two hours of waiting.
- **Publishing runs no tests.** `.github/workflows/pages.yml` only builds, so a broken rule can go live.
- **The map can't be read by a screen reader.** It is one labelled picture. Dealing with regions is done in the
  Rivals panel, which has real buttons.
- **No music,** only sound effects.
- **Saves stay in one browser.** Moving a game means copying a save code.
- **DESIGN.md's tables are kept by hand** and can drift from `src/data`.
- **The balance bot is a model.** It never sleeps and taps once a second. There is no data from real players.
- **No licence** has been chosen, though the repository is public.
- **2.0.0 has no git tag,** and the new look has no version number.

## Ideas

Suggestions from an agent's review of the code, for the owner to accept or strike out. Sizes are rough.

| Idea | Why | Size |
|---|---|---|
| Run typecheck, lint and unit tests before publishing | Every push to `main` goes live | Small |
| Rebuild and self-test the Windows program | It hasn't been checked with the new look | Small, needs Windows |
| Tag 2.0.0, and give the new look a version | So the changelog has something to point at | Small, owner's call |
| Choose a licence | Nobody can legally reuse the code until then | Owner's call |
| Shorten the wait for the last regions, or give the player something to do in it | See "The end drags" | Medium, balance |
| Generate DESIGN.md's tables from `src/data` | Version 1 did this; it stops them drifting | Medium |
| Music, synthesised like the effects, with its own volume | The game is quiet between events | Medium |
| Install to a phone's home screen and play offline | It is static and makes no network calls, so it suits it | Medium |
| More to do after the ending | Play can continue, but there is nothing new to aim for | Large, design first |

Version 1 had its own backlog (`git show v1.0:DESIGN.md`). It was written for a different game, so it isn't
carried over.
