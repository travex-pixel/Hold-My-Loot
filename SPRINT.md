# Quality sprint: build 35

Branch `ccr-e0e37c62-g8o1qe`, on top of build 34. Nothing here is live until the PR into `main` is approved.

**Status: release candidate.** All 23 test suites pass on the final code, including the performance checks. `main` and the live site are still build 34.

No real people tested this build. Every "playtest" below is a scripted browser session or a bot, and is labelled
as such. The two things only a person can confirm are listed under "Not verified".

## How it was done

1. **Play first.** Before touching code, the live game was played in a real browser on phone and desktop sizes and
   filmed frame by frame, 3,900 bot runs were made across every mode, and a phone profile was taken under CPU
   throttle. All three came back with findings the test suite had never caught.
2. **Three passes**, each ending in a commit: entertainment, polish, reliability.
3. **Independent checks.** Separate reviewers, who had not written the code, did a line-by-line review of the
   sprint's diff and a side-by-side playtest of this build against build 34. Their findings were fixed, and each fix
   has a check that was shown to fail without it.
4. **Hard rules kept:** one HTML file, no bundler, no new server, no new tracking, no paid services, Nan untouched,
   saves from build 30 onward still load (tests/saves.mjs).

## What the evidence said

| Source | What it found |
|---|---|
| Frame-by-frame audit of the live game | A theft, the game's whole premise, had almost no feedback: the item count ticked down and the thief vanished. In the first levels nothing ever reached Gary, so a new player never saw the premise at all. Boss kills were upstaged by "PERFECT DEFENCE" and the results screen. The Kevin fight was a long health bar. Toasts and the boss bar sat on top of Gary and the road. Gary's Dream was a quiet flash. Every kill printed "+12 Chucking". Jokes vanished in under a second at 2x speed. The first-game coach suggested three Dazzas. |
| 3,900 bot runs (campaign, Long Nap, Raid, Long Weekend) | Strong crews could stall the Long Nap forever: a late wave held at the entrance, never finished, so the run never ended. Gav had the worst damage per gold. Banjo and DJ Brendo were better than the crew the game recommended on all 8 levels tested. Raid medal numbers in DESIGN.md were stale. No degenerate strategy beat normal play. |
| Phone profile (CPU-throttled, 320 to 1280 px) | Closing the app while the bonus cards were up lost the pick. Picture quality dropped under load and never came back that session. At 320 px the wave label was cut to "W…". Reduced motion still looped animations. Long-press selected HUD text. Memory was flat and input latency fine. |

## What changed

### Pass 1: entertainment
- **Thefts are an event.** A red "-1 ITEM!", the thief hops and runs off with a gem, Gary mutters in his sleep,
  and one running count ("3 items nicked this wave.") replaces a stack of toasts.
- **Bosses get their moment.** "X is down!" plays out before PERFECT DEFENCE or the results. Kevin calls for
  backup at two-thirds health and has a second line at one-third.
- **Gary's Dream lands**: a held frame, a shake, and the Dream's name across the board.
- **Kills show the gold they paid**, not skill XP. Level-ups pop over the crew member who earned them.
- **Jokes can be read**: speech bubbles last at least two real seconds at any game speed, in bigger type.
- **The first game teaches variety**: the coach suggests Big Marg, then Nan, with the label on the glowing card.
- **Floating labels no longer stack** on top of each other.

### Pass 2: polish, replay and sharing
- **Dares.** A Long Nap, Raid or Long Weekend result shares as a link. Opening it shows "Gaz dares you" on the
  home screen, with the same waves they got. Beating it mid-run gets a banner; the results show both scores and
  send a dare back. No server is involved, so it is a dare between mates, not a verified record.
- **The Long Nap can't stall.** A wave that drags past 150 game-seconds sends the next one, with no early-call
  gold. The two stuck runs from the study now end at waves 40 and 56.
- **Gav lays strips about 15% more often.** Hard-mode wins with him went from 81% to 87% (70 bot runs each).
- **Banjo and DJ Brendo are recommended more often.**
- **Gary has eight waking lines** and something to say when he's cleaned out. The HUD says "Boss next!".
- **The boss bar moved off the road** to a slim strip on the top edge, and the theft count sits at the top.

### Pass 3: reliability
- **A bonus pick survives closing the app.** It comes back as the same three cards, with the same rerolls, and
  opens straight away.
- **Picture quality recovers** one stage at each new level.
- **320 px phones**: the wave label fits; menu button is 40 px.
- **Reduced motion** stops looping animations. Long-press can't select HUD text. The greyed Start button is readable.
- **The update reload keeps `?ref=`**, so share links keep their source.

### From the independent code review (all fixed)
| Finding | Fix | Check |
|---|---|---|
| A dare that was dismissed or beaten came back on every reload | The link is used once: `?dare=` is removed from the address | dare.mjs |
| "Play again" dropped the dare, so the rematch counted for nothing | A dare that still stands rides into the next go | dare.mjs |
| Gary's Dream shook the screen with "Screen shake" off | It respects the setting | sprint.mjs |
| Continue dealt a fresh hand of bonus cards every time: unlimited free rerolls | The offer and reroll count are saved | sprint.mjs |
| "Save and quit" in the pause after the last kill threw the win away | A finished run always gets its results and payout | sprint.mjs |
| "DARE BEATEN" was announced again after Continue | Announced once | dare.mjs |
| The owed bonus pick opened half a second after Continue, so Start wave could get in first | It opens immediately | sprint.mjs |
| Gary's waking line lower-cased "I"; the Weekend share button said "Dare a mate" with no link to send | Both fixed | by reading |

Each of the first seven fixes (eight code changes, counting the saved rerolls separately) was reverted on its own
and the suite re-run. All eight reverts were caught by the check named above, so the checks test the fix and not
something next to it.

### From the side-by-side playtest against build 34
A scripted browser playtest (iPhone 13, iPhone SE and desktop sizes; not people) compared ten of the sprint's
changes with build 34, frame by frame. Nine were better outright. One was a regression the sprint had introduced:

| Finding | Fix |
|---|---|
| **Regression.** Moving toasts to the top hid the entrance, the next-wave label and a boss walking in, and on level 2 the intro toast sat under the "LEAVE THE GATE SHUT" coach | Tips are back low on the board. Only the theft count stays at the top, and tips fade out for two seconds while a theft plays out |
| "DARE BEATEN" was on screen for about half a second before the bonus cards covered it | The cards wait 2.5 s when a dare falls. Tapping Start wave brings them forward |
| Five thefts at once smeared into a pile of "-1 ITEM!" | One growing "-5 ITEMS!" |
| Gary's bubbles stacked; his sleepy mutter showed under his waking line | One bubble per speaker; no mutter once the run is over |
| The coach label covered the suggested card's trait pills | It sits on the card's top edge |
| "Tap Start wave when ready" hung over the fight | It goes when the wave starts |
| The Dream coach said "TRY THIS!" as a wave began, and the swing hit nothing | It waits until a monster is near Gary |

Each fix has a check, and each check was shown to fail with the fix reverted (twelve reverts, twelve caught).

Reported by the playtest and not changed: the Kevin fight is about 24 seconds with nothing to do once the crew
is placed (the two new beats made it 4 seconds longer); Sir Pantsalot's tip is 30 words in a 3.4-second toast; a
treasure-goblin banner is replaced by the boss banner after a second; once the dare toast fades nothing on screen
shows the target; tapping loot that lies on the Paddock gate also toggles the gate; the "Tap to upgrade" coach
covers the HUD when the tower is on the top row. They are in the list at the end.

## Tried and thrown away
- **Rat Mum capped at 14 babies, and Pete's lift tiring.** The first diagnosis of the Long Nap stall blamed these
  two. Tested: the cap changed nothing, and a second stalled run had no Pete in it. Both were reverted for the
  general 150-second rule.
- **A scripted theft in the first game**, so every newcomer sees the premise. Declined: it would take an item
  from a new player through no fault of theirs. The theft staging makes real thefts readable instead.

## Looked at and left alone, on purpose
- **Nan.** Untouched.
- **Mushroom Maze wave 5 and Sinkhole Street wave 7** cost a bot more than 1.5 items, but both levels are still
  won. They read as intended spikes.
- **Dazza-only crews win most levels.** True. Not worth a nerf: it doesn't beat a mixed crew.
- **Elite tiers** are prestige rather than power.
- **Raid medals.** The bot always gets Bronze and never Gold. Thresholds were not moved without real player
  scores to set them against; DESIGN.md now has the measured numbers.

## Test evidence

`node tests/run-all.mjs` on the final code: **all 23 suites pass** (22 minutes), including startup and in-play
performance.

| New this sprint | Checks | Covers |
|---|---|---|
| `tests/dare.mjs` | 34 | Encoding and decoding, junk and rude links, taking a dare, beating it mid-run, results, play again, Continue |
| `tests/sprint.mjs` | 43 | Thefts, Kevin's beats, the Long Nap limit, the saved bonus pick, quitting after a win, toasts, bubbles, quality recovery, 320 px, reduced motion |

The 20 fixes that came out of the two independent checks were each reverted in turn. All 20 reverts were caught.

Two existing checks were changed, both deliberately:
- `newplayer`: the "no wave cliff" limits for levels 5-8 were loosened from about 1.2 to 1.6 items. The same code
  reads anywhere from 0.8 to 1.3 on 40 runs, and the cliffs the check guards against were 2.2 to 3.3.
- `newplayer`: the Dream hint check now puts a monster near Gary, because the hint waits for one.

Balance findings: `review/balance.md` (the 45-minute matrix, last run for build 33) and the sprint's numbers
above. Frame captures and bot logs from the sprint were working files and are not in the repo.

## Not verified
- **Sound on a real iPhone.** Build 34's fix is tested against an emulation of iPhone audio rules. This
  environment has no Safari engine. One tap on a real iPhone settles it.
- **Frame rate on a real phone.** The test machine has no graphics card, so its frame times are pessimistic.
  Game logic is about 3% of a frame; the rest is drawing, which a phone GPU handles.
- **Whether any of this is more fun.** Bots and scripts can show a theft is now visible. They can't show it's
  funny.

## Definition of done

| Asked for | State |
|---|---|
| Polished release candidate | Done: build 35 on the branch, awaiting approval |
| Improved onboarding | Done: coach suggests Marg then Nan; label on the card; 100% bot wins on all coached paths |
| More satisfying combat and feedback | Done: thefts, boss beats, Dream, gold labels, label de-overlap |
| Better-paced progression | Partly: Long Nap stall fixed, quality recovery, Gav. Campaign pacing was already tuned in build 33 and was left alone |
| Memorable comedic moments | Done: Kevin's lines, Gary's mutters and waking lines, readable bubbles |
| Improved replayability | Done: dares on three modes; Long Nap now always ends |
| Lightweight sharing | Done: dare links, no server |
| Verified mobile and desktop behaviour | Done in Chromium at 320 to 1280 px. Not on a real iPhone (see above) |
| Balance findings and test results | Done: above |
| Preserved save compatibility | Done: build 30 saves load; new fields are optional |
| Concise launch package | Done: `marketing/launch-pack.md` |
| Prioritised remaining improvements | Below |

## What's left, in order

1. **Check sound on a real iPhone.** Two minutes, and it is the one known unknown in a shipped fix.
2. **Get five real people to play the first three levels** while you watch. Everything above is inferred from
   bots and frames.
3. **The Kevin fight has 24 seconds with nothing to do.** A prompt to spend leftover gold, or a third beat.
4. **Loot lying on the Paddock gate toggles the gate when tapped.** Loot should win the tap.
5. **Show the dare target during the run**, not only at the start and when it falls.
6. **Long tips in short toasts** (Sir Pantsalot's is 30 words in 3.4 seconds), and a goblin banner that the boss
   banner replaces after a second.
7. **Landscape phones: the crew sheet is cramped.** Works, but tight. The "Tap to upgrade" coach covers the HUD
   for a tower on the top row.
8. **Raid medal thresholds**, once there are real scores. The Landlord can also end a raid early.
9. **Rat outlines** are hard to read on dark levels.
10. **Home screen is long** on a small phone once every mode is unlocked.
11. **Two unused gags** from the audit: Kevin's crown, the bin-chicken tax.
12. **Decisions that are yours**: the leaderboard and Ko-fi switches (both still off), portal uploads, posting
   videos, and whether to wrap the game for Android.
