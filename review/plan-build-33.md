# Plan after build 32

Written 2 December 2026. The owner chose A1, B1 and C; all three shipped in build 33 (see review/build-33-report.html
and CHANGELOG.md). Track A2-A4 and B2 still wait on the owner's uploads, posts and Supabase project.

## Where things stand

Build 32 has been live since 20 November. In its first 11 days (PostHog, raw counts, so players who chose
"No thanks" on the stats card are missing):

| | Count |
|---|---|
| Visitors (browser ids) | 22 |
| Tapped or clicked anything | 6 |
| Won the first game | 2 |
| Started level 2 | 1 |
| Came from a portal | 0 |
| Came from a video ref link | 0 |

Referrers: almost all direct, two from Facebook, one from Google.

What this says:
- The game is not the bottleneck. Six people played in eleven days. No change to the game can be measured at that
  volume, and more polish will not be seen by anyone.
- The CrazyGames build has not been uploaded and the videos have not been posted. Both are waiting on the owner.
- 16 of 22 visitors never tapped. That is either crawlers or people leaving on the first screen. Nobody has checked
  which.

So the plan puts reach first, one big reason to come back second, and quality work third.

## Hard rules (unchanged)

- One file. No bundler, no `src/` split.
- Every release bumps `hml-build` and `HML_BUILD` together, with a CHANGELOG entry and a "What's new" line.
- Nan is overpowered on purpose. Tune levels around her, never her.
- Art style stays. Alcohol jokes stay. No ads.
- No backend beyond Supabase. Say what anything costs before switching it on.
- Work on `ccr-e0e37c62-g8o1qe`. Release only by a pull request into `main`.
- DESIGN.md and CHANGELOG.md are the truth. Update them with every change.

## How to work

- Measure before changing balance (`tests/balance.mjs`, `tests/balance-matrix.mjs`, the veteran bot).
- Every fix gets a check, and the check must fail when the fix is reverted.
- `node tests/run-all.mjs` must pass in full before any release.
- Use independent agents for playtests and code review. They found the best problems in builds 31 and 32.
- Block analytics in any test against the live site.

## Track A: reach

### A1. Is the first screen losing people?
- Split the 16 non-tappers into crawlers and people using the user agent each event now carries.
- If people are leaving: play the first ten seconds on a slow phone, find why, fix it, add a check.
- If they are crawlers: record that in DESIGN.md and move on.
- Also find where the four players who tapped but did not win left the first game. Add a leave event if the
  existing events cannot answer it.

### A2. Upload packs, ready in five minutes each
- CrazyGames: rebuild the zip from the current build, rerun `tests/portal.mjs`, refresh the covers.
- itch.io: zip, page text, screenshots, a cover and a short GIF.
- Newgrounds: the same, to their sizes.
- Poki: their SDK is required (`gameplayStart`, `gameplayStop`, `commercialBreak`). Build it behind
  `HML_PORTAL = 'poki'`. Their docs cannot be reached from the sandbox, so this one ships marked untested.
- One short checklist per portal in LAUNCH.md.
- Owner's part: create the accounts and upload.

### A3. Clips for build 31 and 32
- Six to eight vertical clips, 10 to 15 seconds, MP4: changing aim mid-wave, Overtime, the head start, Pantsalot,
  Nan's rainbow crits, the bin chickens.
- A caption and a ref link for each channel, so the dashboard can tell where players came from.
- Owner's part: post them.

### A4. "Beat my wave" challenge links
- A Long Nap result makes a link that carries the map, the week and the wave reached.
- Opening it shows "Your mate lasted to wave 47. Beat it." and starts the same weekly waves.
- No server is needed. The score travels in the link, so it is a dare, not a verified record.
- Checks: the link round-trips, a stale week says so, a made-up score cannot break anything.

## Track B: a reason to come back

### B1. Gary's Long Weekend (the Gauntlet)
The top item in DESIGN.md section 11. A run across 6 to 8 maps with relics that combine, one life, permanent
unlocks and its own weekly best.

1. Write the design into DESIGN.md first: run structure, relic list, rewards, what is saved. Stop and show the
   owner before building.
2. Build it in the sim, with tests, then the screens.
3. Tune with bots: a new player's crew, a mid-game crew and a maxed crew should each get a different distance.
4. Two independent playtests, phone and laptop. Fix what they find.
5. Release as build 33.

This is the largest item and where most of the credits go.

### B2. Leaderboard, ready to switch on
- Cost: $0 on Supabase's free plan. A free project pauses after a week with no visits.
- Reduce the setup to: create the project, paste one SQL file, paste two values into the game.
- Owner's part: create the project. About ten minutes.

## Track C: quality, run alongside

- C1. Rerun the full balance matrix on build 32 (about 45 minutes) and update `review/balance.md`. The Paddock
  and Big Kev both changed.
- C2. New-player playtests of levels 4 to 10, the same way levels 1 to 3 were done. Fix what they find.
- C3. Make The Paddock's gate rule clear in the level itself.
- C4. Update the review page, DESIGN.md and README.

## Order

1. A1 and C1 first. Both are measurements and both can change what follows.
2. A2, A3 and A4 next, in parallel. Release A4 with any A1 fix as build 33.
3. B1 design, then a pause for the owner's yes.
4. B1 build, with C2 and C3 running alongside. Release as build 34.
5. B2 and C4 last.

## Decisions for the owner

1. Which tracks to run. The default is all three in the order above.
2. Whether a build may be released as soon as every test passes, or each release waits for a yes.
3. Whether the owner will do the uploads and posts this week. If not, Track A stops at "ready to upload".
4. The Ko-fi link, if the tip button should go in.
