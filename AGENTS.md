# Start here

For any AI agent or developer picking up Freehold. This page says where things are written down
and how to work; it doesn't repeat them.

**What it is:** a medieval colony management game for the browser, with real supply and demand, in TypeScript and Preact.
No server and no accounts. The web version, published from `main`, is at https://nxt549.github.io/dungeon-landlord/.

## What to read

| File | Answers | Read it |
|---|---|---|
| [CLAUDE.md](CLAUDE.md) | How is the code laid out? What are the commands, rules and conventions? | Always, before changing code. It applies to every agent, not only Claude |
| [ROADMAP.md](ROADMAP.md) | What state is it in? What's limited or unfinished? What might come next? | Before choosing or planning work |
| [DESIGN.md](DESIGN.md) | How does the game work, what are the numbers, and why? | Before touching rules, content, balance or looks |
| [CHANGELOG.md](CHANGELOG.md) | What changed, and when? | When something looks odd or half-remembered |
| [README.md](README.md) | What are players told? | When a change affects players |

If two of them disagree, trust the code, then fix the document.

## First ten minutes

```bash
npm ci
```

```bash
npm run dev
```

Open http://localhost:5173/?debug=1, start a game, and it's on `window.freehold` in the console:

- `freehold.game.sim.s` is the whole colony, as it would be saved.
- `freehold.game.skip(12)` lives through a season.
- `freehold.game.act({ t: 'sell', good: 'bread', qty: 10 })` does anything a player could, or says why not.

To see what a rule does to whole games without opening a browser, `npm run sim -- 3, 6 fair` plays one, season by season.

To follow one feature through the code, take buying land: `DEED` in `src/data/balance.ts` (the numbers), `canBuyDeed` and
`buyDeed` in `src/sim/build.ts` (the rule), `'deed'` in `src/sim/actions.ts` (the way in), `src/ui/BuildBar.tsx` (the button),
`tests/unit/work.test.ts` and `tests/e2e/play.spec.ts` (the proof).

## Easy to get wrong

- **A push to `main` is a release.** It republishes the live game within minutes, if the checks pass. Work on a
  branch: `.github/workflows/checks.yml` runs the same checks on every push there.
- **Players will have saves,** as soon as this is on `main`. From then on, changing the shape of `GameState` needs a version
  bump, a migration and a test. Renaming an `id` in `src/data` breaks saves too, because saves store ids.
- **`src/sim` is pure.** No DOM, `Date` or `Math.random`. The same seed and the same moves must give the same game.
- **Content is data.** Most new things belong in `src/data`, with a drawing to match.
- **Small numbers have long arms.** Every price, wage and pace feeds the next, so a change that looks harmless can starve
  a colony in its second winter. Play whole games with `npm run soak` before and after.
- **The steward's list is played by a test** that does nothing else. If your change makes its advice wrong, that test loses.
- **The art is meant to be rich, and the interface plain.** New drawings should be as detailed as their neighbours. New controls
  and figures shouldn't be on show unless the screen is about them (DESIGN.md, decision 24). Look at both full size, on desktop
  and phone.
- **Older commits are other games.** Up to tag `v1.0` it was a room-building dungeon tycoon, and from `cc14015` to `8b573d4` an idle
  game. Nothing from either is needed to understand this one, except some of the drawing and all of the music.

## Before you finish

1. Run `npm run typecheck`, `npm run lint` and `npm test`.
2. If you touched the interface, run `npm run test:e2e` and look at the screenshots in
   `test-results/screens/`. Off Windows, set `PW_CHANNEL` (see CLAUDE.md, under "Testing").
3. If you touched rules or balance, run `npm run soak`. It takes a minute, and it's the only thing that notices when a change to the
   price of bread makes the hard lease easy.
4. Update the documents your change makes untrue:

| You changed | Update |
|---|---|
| Anything a player or developer would notice | CHANGELOG.md, under "Unreleased" |
| Content | DESIGN.md, with `npm run docs` |
| Rules, formulas, balance or looks | DESIGN.md, by hand, and "Decisions" there if you had to choose |
| Something listed as a limit or a plan | ROADMAP.md |
| Structure, commands or conventions | CLAUDE.md |
| What players see or do | README.md |
