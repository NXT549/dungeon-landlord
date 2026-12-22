# Freehold: notes for future sessions

A medieval colony management game for the browser, with an economy that means it. **It's being rebuilt on this branch**
from the idle game "Dungeon Landlord": [DESIGN.md](DESIGN.md) is the blueprint, and its milestone checklist says what
exists yet. This file covers what already holds, and grows with the code.

The repository is public (github.com/NXT549/dungeon-landlord), and **every push to `main` republishes the web version**
at https://nxt549.github.io/dungeon-landlord/ through `.github/workflows/pages.yml`, once `checks.yml` (typecheck, lint,
unit and browser tests) passes. The same checks run on every other branch and on pull requests. The repository, package
and address keep the old name, because the deploy depends on them.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Vite dev server on http://localhost:5173 |
| `npm run build` | Static build into `dist/`, all paths relative |
| `npm test` | Vitest (`tests/unit`) |
| `npm run test:e2e` | Playwright smoke test (`tests/e2e`): builds, serves `dist/` from a sub-folder with `tools/serve.ts`, and writes screenshots to `test-results/screens/`. Uses installed Edge (`PW_CHANNEL=chrome` or `chromium` to change) and reuses a server already on port 4173 |
| `npm run exe` | Windows only: builds the game, compiles `release\DungeonLandlord.exe` with it inside, then runs the exe's `--self-test` |
| `npm run lint` / `npm run typecheck` | ESLint; `tsc` over the app, sim and tools configs |

On Windows PowerShell, if `npm` is blocked by the script policy, use `npm.cmd`.

## Pinned versions

Preact 11.3.0, lz-string 1.5.0, Jost (`@fontsource-variable/jost`) 5.3.0, Vite 8, Vitest 5, ESLint 10, Playwright 1.66. TypeScript is
**6.0.3**, not 7: typescript-eslint 8.76 supports `<6.1.0`. Preact 11: numeric style values get no
automatic `px`; `useRef` needs an initial value.

## Architecture

```
src/sim/     every game rule, pure TypeScript. Runs headless in Node
src/render/  everything drawn. art/: inks, textures, portraits. board/: the wooden pieces
src/ui/      Preact controls
src/audio/   Web Audio synth: effects (sfx.ts) and music
src/app/     glue: start-up, settings, storage
tools/       Windows launcher (exe/), static server
tests/unit   Vitest; tests/e2e Playwright
```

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
