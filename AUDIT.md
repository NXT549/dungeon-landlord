# Audit

What was wrong with Freehold when the overhaul began, in order of how much it matters, and what became of each. A box is ticked when
the fix is in the game and tested. [REFINE_REPORT.md](REFINE_REPORT.md) says how it went; [DESIGN.md](DESIGN.md) says how the game
works now.

## Where it started

Commit `13b1ff4`, with a clean tree. Everything passed, so nothing below was found by the existing checks.

| Check | Result |
|---|---|
| `npm run typecheck` | 0 errors |
| `npm run lint` | 0 errors, 0 warnings |
| `npm test` | 19 files, 244 tests, all pass, 12.5 s |
| `npm run test:e2e` | 25 tests, all pass, 97 s of browser time |
| `npm run build` | 117 modules, no warnings. JS 481 kB (171 kB gzipped), CSS 33.9 kB (8.7 kB), font 26.6 kB |
| `npm audit`, via `npm ci` | 0 vulnerabilities |
| Console errors while testing | 0 |
| An hour of game time | 0.08 ms with 19 settlers, 0.15 ms with 96. The worst single hour took 2.8 ms |
| Turning a page, phone size, CPU slowed 6× | 69 to 718 ms to first paint the first time, 36 to 147 ms after that |
| A save | 39 kB after a year, 101 kB after nine |

How games went before the overhaul, on the balance players that were already there:

| Player | Lease | Freehold | When | Settlers | Notes |
|---|---|---|---|---|---|
| `bot`, 12 games of 9 years | Peppercorn | 12 of 12 | year 4.8 to 7.5 | | Ends with 9,500 to 56,000 marks |
| | Fair | 12 of 12 | year 5.3 to 7.4 | 91 to 106 | Ends with 8,500 to 56,000 marks |
| | Hard | 12 of 12 | year 6.3 to 9.1 | 68 to 96 | Ends with 2,300 to 50,000 marks |
| `steward`, 12 games of 8 years | Peppercorn | 12 of 12 | year 6.2 to 7.6 | | |
| | Fair | 10 of 12 | year 6.9 to 8.6 | about 62 | |
| | Hard | 0 of 12 | | | All 12 reach borough |
| `nobody`, 8 games of 6 years | All three | 0 of 24 | | 0 | Every colony is empty or broke by year 3.9 |

What a year holds, over 12 games of the bot on the fair lease:

| Year | Events | Questions asked of the player | Days with nothing in them, of 48 | Treasury at the end |
|---|---|---|---|---|
| 1 | 1.6 | 0.0 | 24 | 550 |
| 3 | 2.8 | 0.8 | 27 | 1,556 |
| 5 | 2.6 | 0.8 | 28 | 2,741 |
| 7 | 2.8 | 0.8 | 30 | 11,777 |
| 10 | 2.3 | 0.8 | 38 | 50,309 |

## P0: broken

Each was made to happen before it was written down.

- [x] **P0-1. A caravan's purse can wipe out the treasury.** `send` takes a purse of `NaN`: every check compares against it and none
      fails, so the treasury becomes `NaN` and the game is over without saying so. A negative purse makes the trip look cheaper than it is.
      **Fixed:** a trip is refused unless its purse is a finite number, 0 or more.
- [x] **P0-2. An order can make a game impossible to open.** `order` takes any finite number to keep, up to `1e300`. The save's own check
      then calls it damaged, and so is the backup five minutes later.
      **Fixed:** a storekeeper keeps 9,999 of anything at most, and a save with a sillier number in it opens with that.
- [x] **P0-3. A damaged save can be opened and then crash.** The check looks at each field alone. A job at a building that isn't there,
      two buildings with one number, or a batch on a recipe that doesn't exist all pass, and stop the game within the day.
      **Fixed:** `save/mend.ts` makes the parts of a save agree with each other, and one with two things of the same number is refused.
- [x] **P0-4. When a rule throws, nobody is told.** The clock carries on from half-way through an hour, and saves the result over the last
      good game.
      **Fixed:** the clock stops, the game goes back to its last good copy, and a dialog says so and offers the save code. A state that
      doesn't add up is never written over a good save.
- [x] **P0-5. Two windows overwrite each other.** Play 20 days in one and look at the other, and the older game is saved on top. The 20
      days are gone.
      **Fixed:** the window that opened the game last has it. Any other stops, saves nothing more, and offers to take it back.
- [x] **P0-6. The test for odd numbers never sends a caravan.** Its yard has no drivers, so every trip is refused before its numbers are
      looked at. That's how P0-1 got through.
      **Fixed:** the yard has its drivers, and every question is first asked with a sensible number, which has to be accepted.
- [x] **P0-7. Settings are read back without being looked at.** A volume of `"loud"` goes straight to the browser's
      mixer, which throws, and goes on throwing.
      **Fixed:** each setting is checked, and one that makes no sense goes back to how it came.
- [x] **P0-8. The map settles itself after it's gone.** Turn the wheel and go back to the title within a fifth of a second, and there's an
      error in the console. A program pressing anything it could reach found it, after 25,000 presses.
      **Fixed:** it stops waiting when it's put away.

## P1: design, fun and balance

The game is well made and good to look at. What it lacks is reasons. These come from the figures above and from playing it.

- [x] **P1-1. There's one way to play.** Charters are a ladder with one rung at a time. No choice made in year one changes what year four
      is like, so every colony ends as the same colony.
      **Fixed:** a liberty with each charter, one of three, for good; seats at the Hall for four of twelve people; and one great work out
      of three. Each changes the rules for the rest of the game.
- [x] **P1-2. It hardly ever asks anything.** Three events have a question in them, and one comes up less than once a year. On more than
      half of all days nothing happens at all, so the game is played at triple speed, waiting.
      **Fixed:** forty-four people come to the Hall wanting an answer, one every week or so, and wait outside for it. Three resolutions
      to choose from each New Year.
- [x] **P1-3. Trouble is dice.** What a season will bring is drawn on its first night and kept secret until it lands. Guards, a woodpile
      and a full barn are all in the game, and there's never a reason to pick a day for them.
      **Fixed:** you hear of it three days before, or six with a tavern.
- [x] **P1-4. Money stops meaning anything.** From year seven it piles up by 12,000 marks a year with nothing to buy.
      **Fixed:** wages and dues go up with what the place is worth, a freeholder can put up all three great works, and the valuer takes off for
      every year you stay. Until it's yours, about a fifth of the place's worth is in the treasury at any time. It still piles up if you
      stay long after that, and by then the game's telling you to hand over the keys.
- [x] **P1-5. Winning is the end of the ideas.** The freehold comes in year five or six. "Keep playing" leads nowhere, nothing is
      remembered about a finished game, and the next island plays like the last.
      **Fixed:** hand over the keys and the island's valued, kept in the records, and sends something on to the next one. After the first,
      there's small print to agree to for a higher figure.
- [x] **P1-6. Settlers are interchangeable.** They have names, faces and trades, but nobody is better suited to anything than anybody else,
      and somebody who has mastered a trade is never mentioned.
      **Fixed:** everybody's born to a trade and drifts into it, masters teach, and the first of each makes something for the Hall.
- [x] **P1-7. So are patrons.** Keep faith with the Baron for five years or let him down every spring: his letters are the same.
      **Fixed:** each has a favour for you and a rival, writes more often to people they like, and does something for a friend.
- [x] **P1-8. Leases differ only in how much they cost.** Same rules, bigger numbers.
      **Fixed:** a hard lease is a busier place with more to be made in it, and a peppercorn one is quiet and content. And every island,
      whatever the lease, is known for something.
- [x] **P1-9. The later trades don't care where they stand.** The weaver and the smithy get nothing from their neighbours, and the bakery
      and brewhouse want one thing each, so laying out a town stops being a puzzle just as there's a town to lay out.
      **Fixed:** every trade that makes something wants something beside it, and the brewhouse and the smithy want two things.
- [x] **P1-10. Fire only ever takes a workplace.** DESIGN.md says any building but the Hall. Homes, stores and the market have never burnt.
      **Fixed:** anything with timber in it burns: homes, stores, the market. A well within two hexes puts it out, which gives wells a
      second reason to be somewhere.
- [x] **P1-11. The advice nagged without helping.** Found playing it impatiently for Phase 6. Somebody who did as the list said was
      warned about food on 24 to 37 days of every 48 from the third year, and by the sixth about people with nothing to do on nearly all of
      them. Ten or twelve a year were leaving, and nothing said what would have kept them.
      **Fixed:** each message says what would (`src/sim/advice.ts`) and goes there. The same player's now warned about food for a week a year
      at most, about idle hands for three days, and loses two people.

## P2: looks, controls and feel

- [x] **P2-1. The island doesn't show the news.** Harsh winter, dry spell, plague and fair are a line of text. The board looks the same.
      **Fixed:** a picture on the island for each of the thirty-six, weather over the top, and a set of inks for a dry spell.
- [x] **P2-2. Money arrives silently.** The day's profit floats up from the Hall for a second and a half. The figure in the top bar changes
      and nothing about it says why.
      **Fixed:** whatever comes or goes all at once stands beside the purse for a moment, with its reason, and coins follow it in.
- [x] **P2-3. Big moments are small.** A charter is a dialog. A finished building is a line in the corner. The colony never celebrates.
      **Fixed:** dust when something's finished, and for the biggest days there's paper, and a party on the green for two of them.
- [x] **P2-4. Seasons turn without a word** after the first year, though they change what everything costs.
      **Fixed:** each turn says what the last season came to, and opens the books if you press it.
- [x] **P2-5. Building three of something on a touch screen** means Build, card, map, "Build here", and back to Build, three times.
      **Fixed:** the board goes on offering another until you say you're done. If you're short of timber, the same button buys it.
- [x] **P2-6. The settlers' list is a list of the same settler.** Eighty rows, nearly all reading "Getting by".
      **Fixed:** each row says what somebody is, how good they are, and what they were born to: “Farmer, but a born miller”.
- [x] **P2-7. The steward runs out of things to say** once the freehold is bought.
      **Fixed:** things for the walls of the Hall, and then the keys. Looking into it turned up a worse one: a suggestion that couldn't
      be followed held up the rest for good. Now it's dropped after a year.
- [x] **P2-8. There's no sound of the place itself.** Music and effects, but no birds, rain, market or hearth.
      **Fixed:** sea, wind and rain by the weather, birds by the season, and sheep, hammers and bells if there are any. It has its own
      switch, there's one for everything, and M does it from the keyboard.
- [x] **P2-9. Escape didn't close a dialog** if the keyboard was on a tick box, a slider or a field in it. Found on the way.
      **Fixed**, and a browser test tries it.
- [x] **P2-10. What a look at every page at four sizes turned up.** The steward explained himself again each time you came back, over a third
      of a phone. The Hall was two lines and a void until your first charter. The button for a charter was below the bottom of the screen on
      a desktop. A phone on its side showed the castle's lawn and no castle.
      **Fixed:** he says it once, and then it's a line you can press. The Hall has an empty chair with a cat in it. The button comes straight
      after what it asks for. Pictures get smaller when there's no height for them.
- [x] **P2-11. What's just come in covers whatever's under the bar:** half the Build tab on a desk, and the top of a message on a phone.
      Found while looking at Phase 5.
      **Fixed:** it stands beside the purse, or over it on a phone, where there's nothing else.
- [x] **P2-12. An empty table until the whole game has come down the line,** and nothing at all without the internet.
      **Fixed:** the lid's in the page itself, and doesn't move when the rest comes. The build keeps a copy of itself on the device
      (`tools/worker.js`), asks for a new page first, and only makes do with the copy if there's no answer. The browser tests turn the
      internet off, play on, and publish a second edition over the first.
- [x] **P2-13. Pulling a building down promised stone and timber that the stores had no room for,** and never mentioned that a storehouse
      takes its room with it, and whatever's in there. Found writing tests for Phase 5.
      **Fixed:** the question works out what there'd really be (`remains` in `build.ts`), and a test pulls down one of each to see.
- [x] **P2-14. Two quick presses could do two different things.** Buy the last of the visitors' tools with a double click and you'd bought
      their cloth as well, because it had moved up. Answering somebody the same way skipped what they said to it. Found double-clicking
      every button there is, on a fresh copy of the same colony each time.
      **Fixed:** the second half of a double press is only ever for what the first half was on.
- [x] **P2-15. Tab could get out of a dialog** if the last thing pressed in it was with a mouse, and go round the buttons behind it.
      **Fixed:** the dialog keeps the keyboard itself, so the arrows scroll it too.
- [x] **P2-16. If the browser wouldn't save, it was only mentioned in Settings.**
      **Fixed:** it's the first thing on the map until it's put right, and pressing it opens the save codes.
- [x] **P2-17. Five presses to put up one cottage,** twenty-eight rows of workplaces, eight of them farms, and an improvement at a time from
      each one's own file. Also from Phase 6: a goal about a charter opened the contracts, and said "1 of 2".
      **Fixed:** the best place is picked out and one press builds there, jobs are sorted by trade, and a goal opens the part of the page it's
      about and says what's missing.

## P3: code and speed

- [x] **P3-1. What a question does is written in code, one `if` for each.** A new one can't be added as data.
      **Fixed:** what comes of an answer is an `Outcome` in `src/data`, and one function carries out any of them.
- [x] **P3-2. Only events can change the rules.** The rules already ask "what does the news do to this?" everywhere. Nothing permanent can
      answer.
      **Fixed:** anything can hold effects, and `src/sim/force.ts` adds up whatever's in force. A test measures every effect in the data.
- [x] **P3-3. The balance runs print and don't judge.** There's no greedy player looking for a loop to abuse, no hostile one, and nothing
      fails if smart play stops beating idleness.
      **Fixed:** `npm run soak` plays 116 games as 22 kinds of people, 11 of whom think they've found a trick and two of whom are out to break
      it, and fails if any of 22 sentences about the game stops being true. GitHub runs it on every push. The first run said the leases were
      too alike, the list was nearly as good as thinking, and changing prices twice a day beat everything: see DESIGN.md, "Balance".
- [x] **P3-4. The list of alerts is worked out four or five times for every redraw,** ten times a second.
      **Fixed:** `game.alerts` works them out once for each redraw.
- [x] **P3-5. A town of a hundred runs slower than it did.** All the news, weather and coins cost something: at triple speed, on a browser
      slowed six times, 14 frames a second where the first version managed 22. Found while measuring Phase 4.
      **Fixed:** the same town of 68, at triple speed, is about 117 ms of work a second in both versions, and slowed six times a frame takes
      27 ms of it where the first version took 33. Three things had been waking the browser up: workplaces that ran out and restocked
      every other hour, an effect that ran at every redraw, and an hour hand that was moved by hand. The longest pause as a season turns
      went from 742 ms to 189, on the slowed browser with a profiler attached.
- [x] **P3-6. Opening a page full of people stops everything until they've all been painted.** 96 faces were half a second on a slowed
      browser before anything showed. Found while measuring Phase 5.
      **Fixed:** the page comes at once, and the faces as they dry.
- [x] **P3-7. Nobody knew what the tests didn't test.** Recording which lines they run showed that no browser test had ever mended,
      improved or pulled down a building, cleared a wood, gone back to the backup, loaded a code, moved the map with a wheel, a mouse or
      two fingers, or pointed at most of the figures. Found in Phase 5.
      **Fixed:** they do now, and one points at every figure on every page and file of a busy town, to see that it says something. The unit
      tests reach 98.8% of the statements in `src/sim`; the rest is mostly there in case an island comes out with no mountain.
- [x] **P3-8. Every game that was quit left its whole screen behind in memory,** about 2 MB of it, because the clock's hand never stops and
      the browser keeps anything that's moving. It was new in Phase 5. Kept pictures held on to the pages they'd been on as well.
      **Fixed:** the hand's stopped, the pictures are taken out of their frames, and a test plays five games and counts what's left.
- [x] **P3-9. Small print.** Putting the computer's clock back an hour stopped the autosave for an hour. A damaged save was kept if you
      went on from the backup, but not if you began again. One sort went by the alphabet of whoever was playing, so in Estonia an island
      might not have gone quite the same way. Found in Phase 6.
      **Fixed:** all three.

## Not a problem

Looked for, and not there: number drift (every mark is accounted for daily), randomness outside the seed, listeners left behind,
network calls, `any` in the source, unused modules, or time lost redrawing the board. With 83 settlers at triple speed the running map
takes 54 ms of script in each second.
