# Dungeon Landlord

> Heroes pay to get in. Getting out is extra.

A tycoon game for the browser. You own a dungeon and run it as a business. Heroes are your
customers: they pay at the gate, buy gear at your counter, and go looking for loot. When they die,
you keep the gear and sell it to the next one. Monsters are your tenants and pay rent out of what
they kill. Traps are fixtures. Survivors brag, which brings richer, tougher customers.

Somewhere in your very first raid is a farm boy called Kevin with a packed lunch. He can't die, and
he gets a little stronger every visit. When he becomes a Legend and clears your deepest floor, he
arrives at your office with a sword and a lawyer. You're evicted, you collect Deeds, and you start
again with permanent perks and a new Charter.

- **Gold vs fame.** The dead pay in gold, the living pay in fame. Kill everyone and nobody worth
  robbing turns up; spare everyone and you go broke. The Buzz dial shows the sweet spot.
- **The house always wins.** Every sword you sell is tracked. When its owner dies it comes back,
  worn, with a story. After three dead owners it gets a nickname and a higher price.
- **You're a landlord.** Tenants have needs, neighbours they like or hate, moods and rent offers.
  Happy tenants hit harder. Unhappy ones hand in their notice.
- Six floors, ten hero classes, 17 tenants, 24 traps and fixtures, 22 shop items, 58 upgrades,
  20 prestige perks, 7 Charters, 15 letters, 38 achievements, contracts, curios, and reviews that
  tell you what to fix.
- Offline earnings, automation staff, autosave, export/import, phone layout, keyboard shortcuts.

Everything is drawn in code and the sound is synthesised, so the game has no asset files and makes
no network calls. It runs fully offline.

## Play it

You need [Node.js](https://nodejs.org/) 20 or later.

```bash
npm install
npm run dev
```

Then open http://localhost:5173. Add `?debug=1` to the address for the debug panel (add gold and
fame, skip time, spawn parties, trigger letters, summon Kevin). `?debug=1&play=1` also skips the
title screen when there's a save, which is handy while editing code.

On Windows, if PowerShell says running scripts is disabled, use `npm.cmd` instead of `npm`:

```powershell
npm.cmd install
```

```powershell
npm.cmd run dev
```

### On Windows, as one program

```powershell
npm.cmd run exe
```

This builds `release\DungeonLandlord.exe` (about 2 MB): the whole game in one file. Copy it anywhere
and double-click it. The game opens in its own window, with no tabs or address bar, and the program
quits by itself about 15 seconds after you close the window. Nothing needs installing: it uses the
Edge that comes with Windows (or Chrome), and it never goes online.

- **Saves** live in `%LOCALAPPDATA%\DungeonLandlord`, apart from your usual browser. The program also
  keeps a copy there, `save-copy.txt`, and hands it back if the window's own save ever goes missing.
- **Double-clicking it again** while the game is open brings the window to the front instead of
  opening a second one.
- **To start over,** use Settings → Hard reset in the game. Deleting that folder removes everything.
- **On another PC,** Windows may warn that the program isn't signed: choose *More info*, then *Run
  anyway*. On the PC that built it, it just runs.

### Controls

| Key | Does |
|---|---|
| Space | Pause and resume |
| 1, 2, 3 | Speed 1×, 2×, 4× (once unlocked) |
| B T S U G L C | Build, Tenants, Shop, Upgrades, Guild Board, Ledger, Collections |
| Page Up / Page Down | Floor up / down |
| Esc | Close a dialog or cancel a placement |
| ? | Show the shortcuts |

Everything also works with a mouse or a finger. Tap a number to see where it comes from.

## Build and deploy

```bash
npm run build
```

This writes a static site to `dist/` with relative paths, so it runs from any folder:

- **itch.io:** zip the *contents* of `dist/` (so `index.html` is at the top of the zip) and upload it
  as an HTML game.
- **GitHub Pages:** publish `dist/` (for example with an Action that uploads it as the Pages
  artifact). It works from a project subpath like `https://you.github.io/dungeon-landlord/`.
- **Anywhere else:** any static file server. `npm run preview` serves the build on
  http://localhost:4173, and `npx tsx tools/serve.ts` serves it from a sub-folder
  (http://localhost:4173/games/dungeon-landlord/) the way itch.io and GitHub Pages do.
- **Windows:** `npm run exe` makes a single exe (see [On Windows, as one program](#on-windows-as-one-program)).

The game saves to the browser's localStorage, so each address keeps its own save. Use Settings → Save
tools to export a save as text and import it somewhere else.

Wrapping it for desktop (Electron, Tauri) or Android (Capacitor, a WebView) needs no changes: it has
no server, no network calls and relative paths only.

## Develop

| Command | Does |
|---|---|
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser smoke test (Playwright, uses your installed Edge): builds the game, serves it from a sub-folder, plays a raid at desktop and phone widths, fails on any console error, and saves screenshots to `test-results/screens/` |
| `npm run exe` | Builds `release\DungeonLandlord.exe` and runs its self-test: a new game in a hidden Edge window |
| `npm run sim` | Balance bot: plays hours of game in seconds and checks the pacing targets |
| `npm run docs` | Refreshes the generated tables in DESIGN.md |
| `npx tsx tools/sim/perf.ts` | Times twelve hours of offline catch-up on a late-game save (target: about two seconds) |
| `npm run lint`, `npm run typecheck` | ESLint and TypeScript |

[DESIGN.md](DESIGN.md) is the design document: pillars, systems, formulas, content tables, pacing
targets and the latest sim results. [CLAUDE.md](CLAUDE.md) covers the architecture and the rules for
changing the code.

## Licence

No licence has been chosen yet. All rights reserved by the author until one is.
