# Launch pack (build 35)

Everything needed to launch without help. Longer copy lives in `launch-posts.md`, `posts.md` and `store.md`;
this page is the short version and the order to do things in.

## The pitch

**One line:** Gary's asleep on his loot. Monsters want it. A crew of Australian misfits is all that stands between
a rat and his sword.

**Three hooks, in the order they land:**
1. The hero sleeps through the whole game, and his loot pile is your health bar.
2. Nan snipes with knitting needles and is overpowered on purpose. It's a written rule.
3. You can dare a mate: finish a Long Nap and send "Beat that".

**What it is:** a free tower defence game in one web page. Phone or laptop, no install, no ads, nothing to buy.
28 levels, 13 crew, 19 bosses, an endless mode, a weekly raid, and a six-stop weekend run with relics.

## The dare is the promotion

Build 35 turns every Long Nap, Raid and Long Weekend result into a dare link. That is the cheapest promotion
there is, so start it yourself:

1. Play a Long Nap. On the results screen tap **Dare a mate**.
2. Send it to five people who will take it personally. A group chat works better than five separate messages.
3. When someone beats you, the game gives them the same button. Reply in the chat; don't let it die.

Message to go with your first dare:

> Lasted 31 waves guarding a sleeping bloke's loot. Reckon you can't. [paste the dare link]

Links made this way arrive in PostHog with the source `dare`, so the dashboard shows whether the loop is working.

## One week, in order

| Day | Do this | Where the copy is |
|---|---|---|
| Mon | Upload the CrazyGames build (`node tools/build-portal.mjs crazygames`; steps in `LAUNCH.md`) | `store.md` |
| Mon | Send your first dare to a group chat | above |
| Tue | Post the trailer and one "Meet the crew" clip (Nan) | `posts.md` |
| Wed | Reddit r/WebGames launch post, weekday morning US time | `launch-posts.md` |
| Thu | itch.io page (same zip as CrazyGames works) | `store.md` |
| Fri | Post the Pantsalot clip; reply to every comment from the week | `posts.md` |
| Sat | Post this week's Long Weekend route as a challenge ("Who makes it to Monday?") | below |
| Sun | Look at the numbers (next section) and decide next week | |

Weekend challenge post:

> This week's Long Weekend: The Laneways → Fairy Ring Woods → Low Tide → Head Office → Sprinkler Lawn → Ice Rink.
> One pile of loot for all six. Reckon you can make it to Monday? holdmyloot.com/?ref=weekend-post

(Open the Long Weekend screen for the real route each week; it changes every Monday.)

## Screenshots worth posting

Take these on your own phone so they look real:
- The first theft: a rat legging it with a gem while Gary mutters "zzz... not me good spoon...".
- Kevin's intro card: "It's just a rat. Bit bigger. Don't make it weird."
- Nan's rainbow crit.
- A "Dare beaten!" results screen.
- A Long Weekend relic pick completing a pair ("Completes Beach Mode").

Covers and store art already made: `marketing/store/`. Videos: `marketing/video/`.

## What to measure

PostHog dashboard "Hold My Loot: launch". One week is too short to tune the game, but enough to answer:

| Question | Where | Good sign |
|---|---|---|
| Is anyone arriving? | New players by source | More than 5 real new players a day |
| Does the first game hold them? | First-ten-minutes funnel, build 35 | Most who tap also win the first game |
| Do they start level 2? | Same funnel | Over half of first-game winners |
| Is the dare loop alive? | Events `dare_open`, `dare_start`, `dare_beaten` | Any `dare_open` from someone who isn't you |

Players who choose "No thanks" on the stats card send nothing, so every number is a floor.

## Still switched off (your call)

- **Leaderboard:** free on Supabase; a free project pauses after a week with no visits. About ten minutes with
  `supabase/README.md`. Dares work without it.
- **Ko-fi:** paste your link into `window.HML_SUPPORT` at the top of `index.html`.
- **App stores:** Android first (about US$25 once; needs 12 testers for 14 days). Not started.
