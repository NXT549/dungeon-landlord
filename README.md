# Dungeon Landlord

> Start with one ale tap. End up owning the map.

**[Play it in your browser](https://nxt549.github.io/dungeon-landlord/)**

An idle tycoon for the browser. You begin by pouring drinks by hand in a failing inn. Managers take
over the pouring, the inn grows a town, the town gets a guild, the guild reopens the dungeon, and by
then the neighbours have noticed you. Buy them out, or send the guild round.

A full game takes about 8 to 10 hours of play, over several reigns.

- **Inn and town.** Buy more of a business, hire a manager so it runs itself, and hit 10, 25, 50,
  100 (then every 50) for big jumps. Town businesses also make the inn earn more.
- **Guild and dungeon.** Adventurers run errands and add Might. Six dungeon floors pay only while a
  quest is posted on them: a public quest earns Renown, a contract pays triple but ties up Might.
- **Rivals.** Five outfits hold the other 23 regions. Buy them out, after a price war if they're
  stubborn, or attack: Charge beats Sneak, Sneak beats Siege, Siege beats Charge. They raid back.
- **Abdication.** Hand it all to a cousin for Crowns, which raise everything you earn and buy perks
  for every reign after. Holding the whole map at once wins.
- Stewards, a quest clerk and a marshal so you can stop clicking, offline earnings, achievements,
  autosave with a backup, export and import, a phone layout and keyboard shortcuts.

Everything is drawn in code and the sound and music are synthesised. The only asset is the typeface,
[Jost](https://github.com/indestructible-type/Jost) (SIL Open Font License), which is bundled, so the game makes
no network calls.

## Install it, or play offline

After one visit the web version opens without a connection, and picks up new versions whenever it has one.
To put it on your home screen:

- **Android, or Chrome and Edge on a computer:** open the browser's menu and choose *Install* or *Add to Home screen*.
  Your saved game comes with you.
- **iPhone and iPad:** in Safari, tap *Share*, then *Add to Home Screen*. Apple gives the installed game storage of
  its own, so if you've already started, use Settings → *Export save code* first and import it there.

## Play it on Windows

Build the program with `npm run exe` (see [Run from source](#run-from-source)), then double-click
`release\DungeonLandlord.exe`. It's the whole game in one file (under 1 MB): copy it anywhere. The game
opens in its own window and the program quits by itself about 15 seconds after you
close it. Nothing needs installing: it uses the Edge that comes with Windows (or Chrome).

- **Saves** live in `%LOCALAPPDATA%\DungeonLandlord`. The program also keeps a copy there,
  `save-copy.txt`, and hands it back if the window's own save ever goes missing.
- **To start over,** use Settings → Hard reset.
- **Settings** also has sound effects, music, their volumes, save codes and *Restore backup*.
- **On another PC,** Windows may warn that the program isn't signed: choose *More info*, then *Run
  anyway*.

Saves from version 1 (the room-building game) don't carry over. It's still there as the git tag
`v1.0`.

### Controls

Everything works with a mouse or a finger. The keyboard adds:

| Key | Does |
|---|---|
| 1 to 6 | Tap the first, second... business on the screen |
| B | Change the buy amount (×1, ×10, next milestone, max) |
| T | Next tab |
| M | Switch the map between your inn and the kingdom |
| Esc | Close a dialog |
| ? | Help |

## Run from source

You need [Node.js](https://nodejs.org/) 20.19 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:5173. On Windows, if PowerShell says running scripts is disabled, use
`npm.cmd` instead of `npm`:

```powershell
npm.cmd install
```

```powershell
npm.cmd run dev
```

`?debug=1` puts the game on `window.dungeon` for poking from the console, and `?debug=1&play=1` also
skips the title screen when there's a save.

## Build and deploy

```bash
npm run build
```

This writes a static site to `dist/` with relative paths, so it runs from any folder: zip its contents
for itch.io, or publish it to GitHub Pages or any static host. `npm run exe` (Windows only) builds
`release\DungeonLandlord.exe` and runs its self-test.

The browser version saves to localStorage, so each address keeps its own save. Use a save code to move
a game somewhere else.

## Develop

| Command | Does |
|---|---|
| `npm test` | Unit tests (Vitest), about a minute and a half |
| `npm run test:e2e` | Browser smoke test (Playwright, uses your installed Edge) at desktop and two phone widths; screenshots go to `test-results/screens/` |
| `npm run sim -- 600` | Balance bot: plays that many minutes of game and prints when things happen |
| `npm run exe` | Builds the Windows program |
| `npm run lint`, `npm run typecheck` | ESLint and TypeScript |

[DESIGN.md](DESIGN.md) is the design document: systems, formulas, content and pacing.
[CLAUDE.md](CLAUDE.md) covers the architecture and the rules for changing the code.
[ROADMAP.md](ROADMAP.md) says where the game stands and what might come next, and
[CHANGELOG.md](CHANGELOG.md) what has changed. AI agents should start at [AGENTS.md](AGENTS.md).

## Licence

No licence has been chosen yet. All rights reserved by the author until one is.
