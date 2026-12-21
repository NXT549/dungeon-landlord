# Dungeon Landlord: notes for future sessions

A 2D tycoon game for the browser: you run a dungeon as a business. Heroes are customers, monsters are
tenants, traps are fixtures. Design lives in [DESIGN.md](DESIGN.md), player-facing docs in
[README.md](README.md).

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server on http://localhost:5173 (`?debug=1` shows the debug panel and exposes `window.dungeon = { game, ui }`; `&play=1` skips the title screen when there's a save) |
| `npm run build` | Static build into `dist/`, all paths relative |
| `npm run preview` | Serves `dist/` on http://localhost:4173 |
| `npm test` | Vitest unit tests (`tests/unit`) |
| `npm run test:e2e` | Playwright smoke test (`tests/e2e`): builds, serves `dist/` from a sub-folder with `tools/serve.ts`, plays a raid at desktop and phone widths, fails on console errors, writes screenshots to `test-results/screens/`. Uses installed Edge (`PW_CHANNEL=chrome` to change) and reuses a server already on port 4173 |
| `npm run exe` | Windows only: builds the game, compiles `release\DungeonLandlord.exe` with it inside, then runs the exe's `--self-test` (see [Windows exe](#windows-exe)) |
| `npm run sim` | Balance bot: plays the first run and part of the second for 3 seeds, prints pass/fail per pacing target, writes `tools/sim/last-report.md`. `-- --seeds 5 --quick` for a wider, faster pass |
| `npm run docs` | Rewrites the generated tables in DESIGN.md from `src/data` and the last sim report |
| `npm run raidlog -- [seed] [minutes]` | Prints a seeded raid log as text |
| `npm run lint` / `npm run typecheck` | ESLint; `tsc` over the app, sim and tools configs |

Other tools in `tools/sim/`: `probe.ts` (one strategy, resource curves and layouts every N minutes),
`lab.ts` (fixed layouts against fixed hero levels: death rate, fame, gold per hero), `gaps.ts`
(longest wait for an unlock in the first hour, per seed), `perf.ts` (times twelve hours of offline
catch-up on a late-game save; `--profile` writes `test-results/catchup.cpuprofile`). `tools/serve.ts`
is a plain static server for `dist/` under `/games/dungeon-landlord/`, like itch.io.

On Windows PowerShell, if `npm` is blocked by the script policy, use `npm.cmd` (e.g. `npm.cmd run dev`).

## Pinned versions

Phaser **4.3.0** (pinned exactly in package.json), Preact 11.3.0, lz-string 1.5.0. TypeScript is
**6.0.3**, not 7: typescript-eslint 8.76 supports `<6.1.0`. Vite 8 (Rolldown), Vitest 5, ESLint 10,
Playwright 1.66. If Phaser 4.3 misbehaves, try 4.2.1 and note it here.

Phaser 4 differs from 3 in ways that bite: `setTintFill` is gone (use `setTint(c).setTintMode(Phaser.TintModes.FILL)`),
DynamicTexture/RenderTexture need `.render()`, `roundPixels` defaults to false, `Geom.Point` and Mesh
are gone, masks and FX became filters (null under Canvas), `group.children` is a native Set.
Preact 11: numeric style values get no automatic `px`; `useRef` needs an initial value.

## Architecture

```
src/data/    content and balance numbers, typed (src/data/types.ts). No logic, no imports from sim
src/sim/     every game rule, pure TypeScript. Runs headless in Node
src/render/  Phaser: the dungeon map, actors, effects, procedural art
src/ui/      Preact: top bar, panels, dialogs, tooltips
src/audio/   Web Audio synth for sound effects
src/app/     glue: game loop, autosave (localStorage), settings, debug panel
tools/       balance bot, docs generator
tests/unit   Vitest; tests/e2e Playwright
```

- **State** is one plain JSON object (`GameState`: `v, seed, rng, tick, nextId, run, meta`). `run` is
  this building, `meta` survives prestige. The runtime wrapper `Sim` adds derived things that are
  rebuilt on load (`mods`, a tenant map) and an output event list (`sim.out`) the renderer drains.
- **Input** goes through `dispatch(sim, action)` in `src/sim/actions.ts`, which returns
  `{ ok: true } | { ok: false, why }`. The UI shows `why` as-is, so write it for players.
- **Time** moves through `step(sim, ticks)` at 10 ticks a second. Parties sleep until their next
  event, so stepping 12 hours offline is cheap. `sim.live = false` suppresses log noise;
  `sim.offline = true` applies the offline rate.
- **Randomness** is mulberry32 with four streams (spawn, fight, world, text) stored in the state.
  Never use `Math.random` or `Date` in `src/sim` or `src/data`; lint and `tsconfig.sim.json` (no DOM
  lib) enforce it.
- **Numbers explain themselves.** `mod(sim, stat, base, lines?)` applies upgrades, perks, charters
  and boosts as `(base + add) × mul`. Derived numbers take an optional `lines: Line[]` and push their
  breakdown into it; tooltips render those lines, so a tooltip can't disagree with the game.
- **Unlocks, goals, achievements and tips** are `Condition`s in data, tested by `test()` in
  `src/sim/progress.ts`. Counters come from `count(sim, key)` and are readable as `{ run: key }`.
  Tips also take an `until` condition, after which they never show.
- **Layout:** `App.tsx` switches to the stacked layout (map on top, tabs and panel below, a Log tab)
  at 900 px and below, via a `.phone` class; compact typography is a separate 760 px media query in
  `style.css`. On desktop the map takes its 960×600 shape as wide as the column allows (`cqw`/`cqh`
  units on `.main`) and the log gets the rest; floors and speed float over the sky (`.map-controls`).
  Panels render inside an error boundary (`Guard`), so one broken panel can't blank the UI.
- **Keep the screen quiet.** Show a thing only when it can be used (the floor switcher from floor two,
  speeds once unlocked, chores that need doing, one of Mort's jobs at a time) and put the detail in a
  tooltip. On the map, walls, ladders and rock stay dim; the bright cut-outs are the tenants, heroes
  and traps.
- **Art and icons** are drawn in code. Map sprites are built from `Path2D` shapes shaded by `cel()`
  and bordered by `cutOut()` (`src/render/art/draw.ts`); interface icons are inline SVG in
  `src/ui/Icon.tsx`, not emoji.
- **Dialogs** use `Modal` in `src/ui/modals/Dialogs.tsx`. Each registers in `src/ui/modalStack.ts`, so
  Escape closes the top one and keyboard shortcuts pause while any dialog is open.

## Windows exe

`tools/exe/Launcher.cs` is a small web server with `dist/` embedded as resources. It serves the game
on 127.0.0.1 (41739 first, then whatever `port.txt` remembers) to an Edge or Chrome `--app` window
with its own profile in `%LOCALAPPDATA%\DungeonLandlord`, and quits 15 s after the last window closes.
One copy serves each profile (a named mutex); a second launch brings the window forward. The compiler
is the one that ships with .NET Framework 4.8, so the C# must stay at version 5 (no `$""`, no `?.`).

`tools/exe/hook.js` is added to `index.html` by the launcher only; the web build never has it. It
keeps one quiet EventSource open per window (that's how the launcher counts windows), mirrors
localStorage to `save-copy.txt`, and drives `--self-test`. The mirror carries a timestamp, and the
copy replaces the browser's storage only when it's newer: a new port or a lost profile gets the
save back, and an old copy can never roll a game back. The game itself knows nothing about any of
this; keep it that way.

To check a change: `npm run exe` runs the self-test. For the full smoke test, serve with
`release\DungeonLandlord.exe --no-window --port 41902 --data <scratch folder>` and run
`PW_URL=http://127.0.0.1:41902/ npx playwright test`. Always pass a scratch `--data`, so tests never
touch the real saves.

## Rules

1. `src/sim` stays pure: no Phaser, Preact, DOM, timers, `Date` or `Math.random`.
2. Content stays in `src/data`. A new tenant, trap, item, upgrade, event or achievement is a data
   edit. If it needs new code, add a general mechanism (an effect stat, a condition type), not a
   special case.
3. Rendering and UI only read state and dispatch actions. They never change state directly.
4. Saves are versioned (`SAVE_VERSION` in `src/sim/create.ts`). Any change to the shape of
   `GameState` needs a migration in `src/sim/save/` and a test.
5. Before committing: `npm run typecheck`, `npm run lint`, `npm test` all pass. After balance
   changes, run `npm run sim` and `npm run docs` and commit the updated DESIGN.md.
6. Player-facing text is deadpan property-management prose. Every number needs a tooltip.
7. Colour never carries meaning alone: pair it with a word, icon or shape.

## Conventions

- Strict TypeScript, ES modules, 2-space indent, single quotes, 140-column lines.
- Sim modules export plain functions that take `sim` first. No classes in `src/sim`.
- Balance constants live in `B` (`src/data/balance.ts`); don't scatter magic numbers.
- Unlock values in `run.unlocked` are tick numbers and 0 is valid: test with `=== undefined`.
- Commit messages: imperative summary line, then what and why.
