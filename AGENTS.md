# Start here

For any AI agent or developer picking up Dungeon Landlord. This page says where things are written down
and how to work; it doesn't repeat them.

**What it is:** an idle tycoon for the browser, in TypeScript and Preact, with no server and no accounts.
The live game is at https://nxt549.github.io/dungeon-landlord/.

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

Open http://localhost:5173/?debug=1 and the running game is on `window.dungeon`. To jump ahead, set
both `gold` and `earned` on `dungeon.game.sim.s.run` from the console: most things open on gold earned.

To follow one feature through the code, take buying a business: `src/data/businesses.ts` (the numbers),
`src/sim/business.ts` (the rule), `src/sim/actions.ts` (the way in), `src/ui/panels/BusinessPanel.tsx`
(the button).

## Easy to get wrong

- **A push to `main` is a release.** It republishes the live game within minutes, if the checks pass. Work on a
  branch: `.github/workflows/checks.yml` runs the same checks on every push there.
- **Players have saves.** Changing the shape of `GameState` needs a version bump, a migration and a test.
  Renaming an `id` in `src/data` breaks saves too, because saves store ids.
- **`src/sim` is pure.** No DOM, `Date` or `Math.random`.
- **Content is data.** Most new things belong in `src/data`, with a drawing to match.
- **The art is meant to be rich.** New drawings should be as detailed as their neighbours. Look at them full
  size, on desktop and phone.
- **Version 1 was a different game.** Commits up to and including tag `v1.0` describe a room-building tycoon
  whose systems no longer exist.

## Before you finish

1. Run `npm run typecheck`, `npm run lint` and `npm test`.
2. If you touched the interface, run `npm run test:e2e` and look at the screenshots in
   `test-results/screens/`. Off Windows, set `PW_CHANNEL` (see CLAUDE.md). If the
   machine's Chromium isn't the one the pinned Playwright expects, as in some cloud containers, use a config
   outside the repository that spreads this one, with `channel: undefined` and `launchOptions.executablePath`.
3. If you touched balance, run `npm run sim -- 600 30` and compare it with "Pacing" in DESIGN.md.
4. Update the documents your change makes untrue:

| You changed | Update |
|---|---|
| Anything a player or developer would notice | CHANGELOG.md, under "Unreleased" |
| Rules, content or balance | DESIGN.md, whose tables are written by hand |
| Something listed as a limit or an idea | ROADMAP.md |
| Structure, commands or conventions | CLAUDE.md |
| What players see or do | README.md |
