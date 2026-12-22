# Dungeon Landlord: notes for future sessions

An idle "automation empire" game for the browser: inn, town, guild, dungeon, rivals, wars and
abdication, on an SVG kingdom map. Design lives in [DESIGN.md](DESIGN.md), player-facing docs in
[README.md](README.md), current state and what might come next in [ROADMAP.md](ROADMAP.md), history in
[CHANGELOG.md](CHANGELOG.md). [AGENTS.md](AGENTS.md) says which to update when.

This is version 2, on `main`. The repository is public (github.com/NXT549/dungeon-landlord), and **every push to `main` republishes the web version** at
https://nxt549.github.io/dungeon-landlord/ through `.github/workflows/pages.yml`, once
`checks.yml` (typecheck, lint, unit and browser tests) passes. The same checks run on every other branch and on pull requests. Version 1, a room-building dungeon
tycoon on Phaser, is git tag `v1.0`; nothing of its rules or saves carries over.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server on http://localhost:5173 (`?debug=1` exposes `window.dungeon = { game, ui }`; `&play=1` skips the title screen when there's a save) |
| `npm run build` | Static build into `dist/`, all paths relative |
| `npm test` | Vitest (`tests/unit`), about a minute and a half because one test plays a whole game |
| `npm run test:e2e` | Playwright smoke test (`tests/e2e`): builds, serves `dist/` from a sub-folder with `tools/serve.ts`, visits every screen at 1280, 375 and 320 px wide, fails on console errors or anything off the side, writes screenshots to `test-results/screens/`. Uses installed Edge (`PW_CHANNEL=chrome` or `chromium` to change) and reuses a server already on port 4173 |
| `npm run sim -- 600 30 1` | Balance bot, on seed 1: plays 600 minutes, abdicating as it goes; prints events, a curve, and the longest wait between purchases in the first 30 minutes |
| `npm run exe` | Windows only: builds the game, compiles `release\DungeonLandlord.exe` with it inside, then runs the exe's `--self-test` |
| `npm run lint` / `npm run typecheck` | ESLint; `tsc` over the app, sim and tools configs |

On Windows PowerShell, if `npm` is blocked by the script policy, use `npm.cmd`.

## Pinned versions

Preact 11.3.0, lz-string 1.5.0, Jost (`@fontsource-variable/jost`) 5.3.0, Vite 8, Vitest 5, ESLint 10, Playwright 1.66. TypeScript is
**6.0.3**, not 7: typescript-eslint 8.76 supports `<6.1.0`. Preact 11: numeric style values get no
automatic `px`; `useRef` needs an initial value.

## Architecture

```
src/data/    content and balance numbers, typed (types.ts). No logic, no imports from sim
src/sim/     every game rule, pure TypeScript. Runs headless in Node
src/ui/      Preact: top bar, panels, dialogs. art/: inks, textures, badges, card pictures. map/: the board
src/render/  art/: hero and monster portraits drawn on canvas
src/audio/   Web Audio synth: effects (sfx.ts) and music
src/app/     glue: game loop, autosave and backup (localStorage), settings, UI state
tools/       balance bot (sim/), Windows launcher (exe/), manifest, icon and service worker (web/), static server
tests/unit   Vitest; tests/e2e Playwright
```

- **State** is one plain JSON object (`GameState`: `v, seed, rng, tick, run, meta`). `run` is this
  reign, `meta` survives abdication (Crowns, perks, achievements, past reigns). The runtime wrapper
  `Sim` adds `mods` (rebuilt on load) and an output event list (`sim.out`) the UI drains into toasts
  and sounds.
- **Input** goes through `dispatch(sim, action)` in `src/sim/actions.ts`, which returns
  `{ ok: true } | { ok: false, why }`. The UI shows `why` as-is, so write it for players.
- **Time** moves through `step(sim, ticks)` at 10 ticks a second. Production is worked out from the
  ticks passed, never cycle by cycle, so a night away costs the same as a second. `catchUp` in
  `offline.ts` sets `sim.offline`, which applies the offline rate, stops stewards and raids, and
  returns what happened (events aren't shown for it).
- **Randomness** is mulberry32 with separate streams stored in the state. Never use `Math.random` or
  `Date` in `src/sim` or `src/data`; lint and `tsconfig.sim.json` (no DOM lib) enforce it.
- **Numbers explain themselves.** `mod(sim, stat, base, lines?)` applies upgrades, regions, perks,
  Crowns and achievements as `(base + add) × mul`. Pass `lines` to collect the breakdown a tooltip
  shows, so it can't disagree with the game. Call `refreshMods(sim)` after changing what feeds it.
- **Unlocks, goals and achievements** are `Condition`s in data, tested by `test()` in
  `src/sim/progress.ts`, once a second. Counters come from `count(sim, key)` and are readable as
  `{ run: key }` (this reign) or `{ life: key }` (every reign).
- **Perk-locked businesses** (`BusinessDef.perk`) don't exist until the perk is owned: filter by
  `available()` anywhere you list or count businesses.
- **Layout:** at 820 px and below, `App.tsx` swaps the side panel for bottom tabs, with the map as
  one of them. On a portrait screen the Kingdom view scrolls sideways (`.map-scroll.whole`).
  Panels render inside an error boundary (`Guard`), so one broken panel can't blank the UI.
- **Art** is all drawn in code, never emoji or image files:
  - `src/render/art`: portraits, on canvas. `creatures.ts` has bodies and clothes, `props.ts` what they hold,
    `weaves.ts` the patterns of the cloth.
  - `src/ui/art`: the printer's inks `C` (`palette.ts`), generators for scallops and flecks (`strokes.ts`), patterns
    shared by every drawing (`Textures.tsx`: fill with `url(#t-…)`, or `<Print>` for a card's band), colour
    pictograms (`Badge`), the pictures on the cards (`scenes.tsx`), and `print/*.svg`, the borders and linings the
    CSS uses. One-colour interface icons are in `src/ui/Icon.tsx`.
  - `src/ui/map`: `pieces.tsx` is the box of wooden pieces, each drawn once and stamped with `<Piece>`.
    `Inn`, `Town`, `seats` and `sights` are the buildings. `Banner` (page headings), `Postcard` (regions) and `Lid`
    (the title) are made from the same pieces.
- **Pictures come from the data.** A business has an `icon`, or `art` standing in a `scene`; a rival has `art`; a region
  has a `sight`, its landmark, with a name and a line of text. New content needs its drawing too: `tsc` notices a missing card
  picture, but not a missing landmark.
- **Still or moving, never both.** The interface is drawn again ten times a second (`BEAT_MS` in `game.ts`), so big
  pictures are wrapped in `still()` and take plain values, not fresh objects. Whatever moves on the map is a small
  `Bit` in `Bustle.tsx`, on a sheet above the board, animated by CSS `transform` or `opacity`. The cards' bars are
  Web Animations, put right when they drift from the game. Don't move anything from a script frame by frame: Chrome
  then sorts through every picture on the page for each frame, which took most of a phone's time. List new CSS
  animations under `.calm` in `style.css`, which is the "Reduce motion" setting.
- **Slow things go second.** `useSoon` shows the page first and the map a moment later. `sitFor` draws portraits in
  spare moments, before a page asks for them. `once` puts off working out the map until it's shown.
- **House style** is a mid-century board game: flat colour, square corners, no outlines, gloss or drop shadows, and
  fine engraved lines within the flat shapes. Light comes from the left, the right side is a darker plane, and a hard
  shadow falls up and to the right (`Shade` in `pieces.tsx`; portraits use `cel` in `draw.ts`). Tokens are at the top
  of `src/ui/style.css`. A `color` in `src/data` is a deed's band with ink type printed on it, so keep it light.
  Textures stop short of type. White type goes only on tomato, teal and ink. Tomato means "affordable now".
- **Buttons and tickets** draw their own rule and torn ends, so colour one with `--face` (and `--rim`), not `background`.
- **Music:** `score.ts` composes, a bar at a time, and knows nothing of the browser, so it's unit tested. `music.ts`
  plays each bar two seconds ahead on the audio clock. `context.ts` holds the one `AudioContext` it shares with the
  effects, and puts it to sleep when the page is hidden or all sound is off. `tune()` in `control.ts` passes on the
  settings and the mood.
- **Dialogs** use `Modal` in `src/ui/modals/Dialogs.tsx`. Each registers in `src/ui/modalStack.ts`, so
  Escape closes the top one and keyboard shortcuts pause while any dialog is open.
- **Offline copy:** `tools/web/plugin.ts` adds a manifest, icons and `sw.js` to builds. The page comes from the network,
  or from the copy if that fails or takes over three seconds; hashed files come from the copy first. A copy is one whole
  build, never a mixture. `src/app/offline.ts` registers it only if the page links a manifest, which `npm run dev` never
  does and the Windows launcher's `hook.js` removes. `tests/e2e/offline.spec.ts` turns the server off for real.
- **Saves:** the key is `dungeon-landlord2.save` (plus `.backup`), export codes start `DL2:`. A backup
  is taken every ten minutes, and before abdicating or importing.

## Balance

Constants live in `B` (`src/data/balance.ts`). Check a change with `npm run sim`, on seeds 1, 3
and 7: they differ. A whole game takes a minute or two, and seeds can run side by side. The targets are in DESIGN.md "Pacing"; its tables are
not generated, so update them when content or balance changes. The bot is a
model, not a player: it never sleeps, taps once a second, and abdicates when the map stops growing.
`tests/unit` holds the targets that must not drift (when rivals and war arrive, the first
abdication, no whole map in one reign, 8 to 10 hours in all).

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
this; keep it that way. `release\DungeonLandlord-v1.exe` is the old game, kept on purpose.

To run the smoke test against the exe: `release\DungeonLandlord.exe --no-window --port 41902 --data
<scratch folder>`, then `PW_URL=http://127.0.0.1:41902/ npx playwright test`. Always pass a scratch
`--data`, so tests never touch the real saves.

## Rules

1. `src/sim` stays pure: no Preact, DOM, timers, `Date` or `Math.random`.
2. Content stays in `src/data`. A new business, region, upgrade, perk or achievement is a data edit.
   If it needs new code, add a general mechanism (an effect stat, a condition type), not a special
   case.
3. The UI only reads state and dispatches actions. It never changes state directly.
4. Saves are versioned (`SAVE_VERSION` in `src/sim/create.ts`). Any change to the shape of
   `GameState` needs a migration in `src/sim/save/` and a test.
5. Before committing: `npm run typecheck`, `npm run lint`, `npm test` all pass.
6. Player-facing text is deadpan property-management prose. Every number needs a tooltip.
7. Colour never carries meaning alone: pair it with a word, icon or shape.
8. Add notable changes to CHANGELOG.md under "Unreleased", and keep ROADMAP.md true. What's under "Planned" there is
   approved, except where it waits on the owner. Ask before starting anything else.

## Conventions

- Strict TypeScript, ES modules, 2-space indent, single quotes, 140-column lines.
- Sim modules export plain functions that take `sim` first. No classes in `src/sim`.
- Unlock values in `run.unlocked` are tick numbers and 0 is valid: test with `=== undefined`.
- Commit messages: imperative summary line, then what and why.
