# Hold My Loot — changelog

Build numbers match `<meta name="hml-build">` and `window.HML_BUILD`. The game auto-updates
players to the newest build on load and when the tab regains focus.

## Build 1-4 (prototype)
- Core loop: single-file canvas tower defence. Gary asleep on his loot pile; monsters walk the road,
  grab loot, wear it. Tap or swipe loot to snatch it back; otherwise it auto-collects.
- 5 maps, 4 crew: Dazza (The Chuckery), Big Marg (Bonk Booth), Nan Beryl (Nan's Porch),
  Uncle Tony (Sausage Sizzle). Three upgrade tiers.
- Loot rarities Junk / Alright / Decent / Mint / Grouse, stash, combos, wave bonuses, bonus-card
  draft after each wave, Gary's pile as the health bar.
- Deterministic sim (fixed step, seeded RNG) separate from renderer; headless balance bots.

## Build 5
- Bev and the bin chickens (ibises, pigeons at tier 2).
- Synthesised sound effects (Web Audio, no files), rainbow crits, damage numbers, confetti.

## Build 6
- Tier 4 ULTIMATE for every crew member (skill level 5). Uncle Tony's global Sizzle buff.
- Pad mistap fixes.

## Build 7
- Gary's Dreams (player ultimate, 5 dreams x 5 levels, Dream Shards), tower abilities with
  cooldowns, 8 synergies and a codex, 3 new maps, new enemies, random events (merchant, treasure
  goblin, blood moon, casserole, double rainbow), modifiers, Gary level with unlocks, trinket slots,
  banners, landscape layout.

## Build 8
- Self-updating: fetches its own index.html, reads the build number, reloads to ?v=N.
- "What's new" changelog card.

## Build 9
- DJ Brendo's Doof Ute (economy and aura buff). Tier 5 ELITE for every crew (skill level 8):
  golden stage, cape, crown, transformation effects.

## Build 10
- Long Peter (telekinesis: lift, hold, slam, yeet). Big Barry the Barramundi.

## Build 11
- Chapter 2, The Road Trip: 10 maps with auto-generated pallet layouts, multi-boss finals.

## Build 12
- Chapter 3, Out of Bounds: 10 maps with mechanics (magnet, blackout, conveyor belts, ice, gusts,
  sinkholes, trampolines, sprinklers, swing bridge, Eclipse finale), 10 summoner bosses and their
  minions, Banjo the Banana (7 gestures then Banana Split), bonus build spots and the Extra Pallets
  shed upgrade.

## Build 13
- Medieval tavern soundtrack, fully synthesised: menu jig, gameplay tune, boss theme, victory
  fanfare, defeat sting, Banjo's kazoo sting. Separate music and SFX volumes, crossfades, ducking,
  pauses when backgrounded, catch-up protection, mobile unlock.

## Build 14
- Bulletproof saves: main save + last-good backup + best-ever backup, automatic recovery, unreadable
  saves set aside instead of overwritten, storage self-test, warnings for in-app browsers and blocked
  storage, deliberate reset and save-code load replace the backups, navigator.storage.persist().

## Build 15
- Crew screen: tap to meet each character (portrait, reaction, sound, quip), pick up to 6 or use a
  per-level Recommended crew; locked crew as silhouettes.
- Portrait build menu (6 cards, no scrolling).
- Learn-by-doing coach marks for Level 1 (TAP HERE -> pick -> hire -> START -> loot -> upgrade ->
  dream), beginner's grace in a first run, locked pallets hidden for the first runs.
- New results screen (LEVEL COMPLETE, stars, loot, rewards, NEXT LEVEL, details folded) and
  defeat screen (SO CLOSE, wave, one diagnosis, one tip, Change crew).
- First-win moment, returning-player NEXT LEVEL button on the home screen.
- Speech bubbles above crew, Gary's sleep-talk.
- PostHog analytics through one fail-silent trackEvent (key configured in build 20).

## Build 16
- "Up next" goals on the home screen (next crew, next Gary unlock, next shed upgrade).
- Crew unlock reveal screen; aspiration teases on level and defeat screens ("Win this and JEZZA
  joins"); boss drop teases; level-card "NEW:" chips; mastery goals on beaten levels.
- Synergy chips in the crew picker. Today's Nap card with rules, rewards and streak (daily streak
  bonus rocks). PNG share cards built from game art. Gary's pyjamas as earnable cosmetics.
- Supporter-tip path built and switched off (link + code). Boss-death slow motion.
- Day-number and session-count analytics.

## Build 17
- Human-style balance pass: first-run grace extended through Level 1; guaranteed early drop and
  longer loot window in a first run; wave-clear gold pops; optional speed hint.
- Nan trimmed and Dazza buffed (reverted for Nan in 18). The Beer Garden softened.
- New loss diagnoses: ran out of damage late, everything in one corner.
- Up next moved under NEXT LEVEL; Shed button red dot; unlock cards say the new crew is in your next
  crew; Gary mutters after boss kills; perfect-wave gloats.
- Home-screen supporter card (5 wins, 3 sessions, never after a loss, dismissible) when configured.

## Build 18
- Chapters 2 and 3 retuned for humans: chapter HP multipliers cut, flank entrances open from wave 3,
  Chapter 3 wave-6 spike trimmed, six levels adjusted. Nan restored to full power.
- Bev's bin-chicken lines. Repeated-loss escalation (same reason three times -> blunt hint,
  Change crew becomes primary). level_fail carries the diagnosed reason; chapter and nan_in_crew
  properties.

## Build 19
- Big Marg's reach raised from 60 to 72 (she could not reach the road from 102 of 428 pallets); the
  build menu greys out crew who are too far from the road.
- Australian quips (VB longneck, "You can't park there, mate", "Nek minnit", "Not happy, Jan").

## Build 20
- PostHog project key connected (US). Build bumped so cached copies start reporting.

## Build 21
- Self-healing renderer (a thrown frame resets canvas state instead of corrupting the screen),
  protected game loop, rate-limited client_error reporting, canvas memory released when menus close,
  roundRect fallback for older iPhones.

## Build 22
- Picture-first crew cards (per-character colour, spotlight, name banner, icon chips) in the crew
  screen, build menu, info card and reveal.
- First draft skipped for a new player's first two waves; first draft explained; cards show the
  crew they help; shorter tap-protection with early taps remembered.
- Louder first-pallet hint after 7s. ?ref= source tracking. Open Graph / Twitter preview tags,
  favicon.

## Build 23
- One-tap start: first visitors land straight in Level 1, wave 1 starts after the first crew member.
- Add to Home Screen card after the first win (manifest + icons), Tell the dev (emoji rating + text
  to PostHog), Brag to a mate at big moments with ?ref=share, wave_complete event, storage warning
  only after a wave if saving fails.
- Fixed: a win that unlocked crew paid out twice (double rocks, XP, loot and win count).

## Build 24
- Sir Pantsalot takes pants: crew every ~9s (boxers, embarrassed, +1 armour per pair), Gary's if he
  gets close; Long Peter wasn't wearing any. pants_stolen analytics.

## Build 25
- First 60 seconds: Dazza pre-placed, shorter first level (5 waves), big tap area with a tapping
  hand, welcome banner. Daily gift from Gary and the Tomorrow preview. Funny-moment share cards
  (heists, pants) including on losses.
- Weekly Long Nap: same waves for everyone per map, exponential difficulty, personal weekly bests,
  global leaderboard client (Supabase, switched off), nickname prompt.

## Build 26
- The Wardrobe: 16 pyjama sets for Gary and ~20 crew outfits, Common to Legendary, with animated
  legendaries (Molten Nap, Molten Marg's lava cape, Molten Core Rocco, Dreamweaver, Nan of the
  Nebula), live previews, two-tap purchase, Up next suggests affordable outfits.
- Trinket stars ★1-★5 using spare copies plus rocks (up to 2x effect, slots unchanged).
- Big Rocco, the Lava Wombat (lava lob / wombat stomp, Eruption, Big Stomp, weak to flyers).
- Crew-screen PLAY button pinned at the bottom.

## Build 27
- Smeary-screen fix: the frame is wiped every draw, the background layer is checked and rebuilt if
  the browser drops it (Android memory pressure), context-loss listeners, bg_lost reporting.

## Build 28
- Heat (+8% monsters, +12% rewards per level, win +1 / loss -1, after 5 wins).
- Hard and Nightmare tiers with separate stars and Nightmare-only legendary outfits.
- Monster traits: Speedy, Armoured, Splitter, Healer, shown in the wave preview.
- 3x speed and auto-start next wave for veterans. Smooth mode (manual and automatic), cached shading
  gradients (65-75% fewer gradient creations per frame), background check interval tuned.

## Build 29
- Weekly Raid Boss (Landlord / Council Ranger / Alarm Clock): 3-minute damage race, phases,
  mechanics, Bronze/Silver/Gold medals, weekly best, leaderboard hook.
- Mastery Paths for all 13 crew (choose at skill level 6, switch between levels).
- Three new crew: Big Kev the Cassowary, Gav the Tradie, Aunty Val the Psychic (curses, card
  rerolls).
- Empty pallets baked into the background; staged automatic quality (smooth mode -> lower
  resolution -> 30 fps drawing); renderer-error check added to the release process.
- Fixed before release: Gav and Val blanked the screen (hair passed as a colour instead of a
  drawing function); raids stopped their clock when the boss was alone; a startup variable
  declared after first use; slow-frame detection ignored very slow frames.

## Build 30
- A brand-new player's first game is a 3-wave taster (two warm-ups, then Kevin with a smaller
  escort) at 2x speed with auto-starting waves and progress banners; about a minute to a first win.
  Coach-only, average and slow players all win in testing. Speed resets after the taster.
- "boss next!" on the wave counter before every final wave.

## Build 31
First ten minutes
- A brand-new player's first game is a coached three-wave taster, playable in under a minute and tuned so it
  can't really be lost (tests/taster-sim.mjs: every three-crew path wins 100%). A "GUARD GARY!" step teaches the
  third crew member; no boss loot in the taster.
- Every tap answers: a pallet that can't be built on, or a card you can't afford, shakes, buzzes and says why
  ("Need 20 more gold", "can't reach the road from here"). Empty taps ripple.
- Every loss says what to do next; unspent gold is called out first.
- Balance from tests/balance-matrix.mjs (8,400 bot games). Nan untouched.
  - The Laneways: Rat Mums stay on the long lane in wave 3; waves 2-3 softer; 310 gold. Bots win 40% -> 92%.
  - Cliff Top Gusts no longer needs Nan: stronger gusts, fewer and later seagulls. No-Nan crews 10% -> 70%.
  - Rat Kingdom stopped being a walkover on Hard.
  - Chaos waves keep up in later chapters (Swing Bridge Chaos 30% -> 73%).
- Fix: Dazza's splash ran a corrupted pasted copy of other code, so every splash ticked Gav's spikes and curse timers
  again.

Safety
- Saves: version 4 with migrations, a sanitiser for junk values, three copies (main, last good, best), unreadable
  saves set aside instead of wiped, broken runs dropped cleanly. Build 29 and 30 saves upgrade intact.
- Works offline once installed (service worker). A new build still reaches installed copies on the next online
  launch, even on a slow network.
- Startup: about 1.1 s to playable on a throttled mid-range Android over 4G (was 3.3 s). Instant splash screen.
  Pallet layout computed lazily.
- No layout shift on load (the board waits until it is sized; toasts stack without moving anything).
- Leaving mid-wave (a call, the app switcher) pauses the game.

Launch plumbing
- Cookie-free play stats consent. Nothing is stored for analytics until a player says yes; "no" sends nothing.
  Per-tap events only during a player's first five games. New privacy page.
- Global leaderboard ready to switch on: the server rules live in supabase/leaderboard.sql (plausible scores,
  rate limits, one best per player, nickname filter). The game filters nicknames too.
- Fix: Raid scores were capped at 999 before posting.
- Supporter code checked by hash, so it can't be read from the page source.
- Raid share cards and text show damage and medal; every share link carries its own ref code.

For players who've maxed everything (asked for by a player at wave 50 of the Long Nap with 30,000 gold unspent)
- Aim: tap a crew member and choose who they go for: First, Last, Strongest, Weakest or Thieves (monsters carrying
  or grabbing loot). Each one remembers it, and the next one you hire of that crew starts the same way. Nan and Aunty
  Val still default to the strongest, everyone else to the first. Play is identical if you never touch it (114 bot
  games compared before and after: no differences).
- Overtime: ELITE crew can keep going. Each level adds 15% of their damage; it costs 400 gold, then a quarter more
  each time, up to 20. A veteran-style bot had everyone maxed by wave 25 and died around waves 41-50 holding
  11,000-28,000 gold it couldn't spend; with Overtime it ends broke and gets 1 to 11 waves further.
- Deep sleep: a level-5 dream keeps levelling with shards. Each of 10 levels charges that dream 6% faster.
- Rock Tumbler: once the whole Shed is maxed, Clive turns 100 spare Shiny Rocks into 1 Dream Shard.
- The aim buttons appear once a player has won a level, so the first game stays uncluttered.
- From a veteran playtest of all of the above on an iPhone SE, iPhone 15 and a laptop:
  - A crew member's sheet no longer hides them on small phones, so you can watch the aim you just picked. When the
    sheet can't fit on either side, the info scrolls and the aim and buttons stay pinned.
  - Buying Deep sleep, a Shed upgrade or a tumble keeps your place in the list instead of jumping to the top.
  - Aim buttons and Close are 40px tall. The "OT" label on the board is readable on a phone.
  - The Tumbler shows your rocks next to it and what ×10 costs. The hire note reads "Nan Beryl goes for the
    strongest, like last time" and speaks up again if you change it.
- Fix (found in review before release): a save code or damaged save naming an aim like "valueOf" froze the game on
  the next wave. Only the five real aim names are accepted now, and the save sanitiser drops anything else.

Feels finished
- 200% zoom: HUD, menus and lists reflow instead of running off the screen.
- Keys: M mutes everything (remembered), Space starts a wave, 1/2/3 speed, Escape opens and closes the menu.
- Settings on the home screen; vibration toggle; the pile meter is announced to screen readers.
- Pause you can see: the board dims and a Paused card says tap to carry on.
- The coach no longer covers the words it is teaching: inside a sheet its bubble sits just outside the sheet and the
  card or button to tap glows.
- A theft shakes the pile meter red; toasts sit above Gary instead of on top of him.
- The Paddock told players to tap the gate to send monsters the long way, but the gate already starts on the long
  road, so obeying it sent them the short way. The blurb now says so, and the hint only shows when tapping helps.
- Wide screens (laptops, landscape tablets, portal iframes from 907x510 to 1920x1080): the board takes the full height
  and the side panels hug it, with how-to-play and keys on the left. The coach says CLICK to mouse players.
- Portal builds: `tools/build-portal.mjs` makes a CrazyGames (or Poki) zip with no links back to the website, no Ko-fi,
  no install card, no service worker or self-update, and its own copy of the fonts.
- Analytics tell people from crawlers: every event carries the browser's user agent, the page and the referring site,
  and `first_input` marks a player's first tap. Build 30's numbers counted link-preview bots as players.
- The first game waits for the player: the next wave starts only once they've hired the crew member the coach asks
  for, so a new player who looks away doesn't lose. Losing it gives the short coached game again (up to three tries).
- Keys: P pauses and Space carries on. Each card's main button takes keyboard focus. The wheel and scroll keys no
  longer scroll the page around the game (portal iframes).
- In short frames (907x510 and landscape phones) a card's main button stays in view while the card scrolls.
- Portal builds: play stats are strictly opt-in, Privacy opens inside the game, Share copies text instead of
  downloading a file, and "What's new" (about the website) is hidden.
- Results label rocks and shards. The menu opens on Settings mid-run. Settings gear at the top of the home screen,
  Play above "What's new", and the home-screen install card waits for a second visit.

## Build 32
Long Nap
- Head start: with a best of 25 on a map you can start its Long Nap at wave 11, and with 35 at wave 21. You get the gold
  a strong crew earns over the skipped waves (2,100 / 7,000) and half the bonus picks (5 / 10); skipped waves pay no
  rocks. Measured with the veteran bot on 3 maps x 4 seeds: it ends within a wave of a full run on average, never
  further, and saves 20-30% of the time. Wave 21 is still everyone's wave 21 that week.
- Fix: Continue on a Long Nap lost the weekly seed, so every wave after a resume was random instead of everyone's.

New players (from a playtest of the live game as a first-timer; checks in tests/newplayer.mjs)
- The coached first game no longer offers "Send next early". It was the brightest button on screen and a few taps lost
  the game in about 30 seconds.
- The Paddock's wave 3: the first mozzie swarm is 8 spaced out instead of 12 in a burst. A human-style bot lost 1.3
  items there on average and nothing elsewhere; now 0.04. Three-star wins 77% -> 98%.
- A first-timer who doesn't tap during wave 1 keeps the coach: it still points at a pallet for the second hire instead
  of vanishing while the game waits for that hire.
- Gary's Dream is pointed out ("TRY THIS!") the first time it's full during a wave, on any level, until it's used.
- The taster's 2x speed carries into level 2 instead of dropping back to 1x.
- No cursed bonus cards before a player's third win; after that they're always listed last.
- No item-steal toasts during the first game. The Paddock's teaser says to leave the gate shut.

Known bugs from DESIGN.md section 10 (checks in tests/knownbugs.mjs)
- The free Dazza on a first game now counts in play stats as a placed crew member, marked free, so
  first_tower_placed is always the player's own first hire.
- The Raid's Start button no longer offers "Send next early" mid-raid (tapping it sent in a second raid boss). When
  a Raid ends it reads "Done!", never a leftover "Start wave N".
- The level screen no longer shows "Heat 0" to players who have five wins but haven't started Heat yet.
- Opening a crew member from the "Choose a Mastery Path" goal no longer shows a Select button that did nothing.
- Big Kev's Stampede now reaches the road beside his pallet, so it still goes off when he stands back from the road.
  His tier-4 damage over a wave goes up by about 2%.
- Odd Jobs only ask for crew you can field: your own six, or anyone recommended on a level you can play. Jobs you
  already had for anyone else are swapped for new ones.

## Build 33
Gary's Long Weekend (new mode, unlocks at 6 wins)
- Six stops from Friday arvo to the Monday public holiday, each five of a real level's waves with monsters tougher
  at every stop. One pile of loot for the whole weekend (2 back between stops). Crew stay behind; half the unspent
  gold comes along. After each stop pick one of three relics; relics last the weekend and eight pairs combine.
  Further stops unlock more relics; a whole weekend unlocks the Golden Thong. Same route for everyone each week,
  weekly best, its own board key, rewards per stop. Saves mid-stop and at the relic pick.
- Tuned with a bot that plays whole weekends (tests/weekend-sim.mjs): a new crew gets about 1.6 stops in, a
  mid-game crew about 3, a maxed crew about 4.2 with roughly four in ten seeing Monday.
- Checked by an independent code review (7 bugs found and fixed before release, each now a test) and a veteran
  playtest on phones and a laptop (12 findings, fixed).

From build 32's real players
- About a quarter of "visitors" were a site scanner; it no longer counts as a player.
- The first game no longer waits forever for a third hire after wave 2: after 8 quiet seconds a mate turns up on
  the guard pallet (a player sat 20 seconds there and left). Two crew alone could still lose; with the mate, 0 in
  100 on every placement.
- Levels 2 and 3: the coach keeps going (leave the gate shut, where to hire, what to upgrade, when to start). A
  player who only follows the coach now wins The Paddock with nothing stolen; before, they lost on wave 5 or 6.
- Tapping The Paddock's gate says what it did.

Levels 4-10 (from a playtest as a newcomer)
- Wave cliffs, bot losses before -> after (150 runs): Beer Garden wave 2 2.16 -> 0.83 (3 stars 57% -> 77%); The
  Laneways wave 2 3.31 -> 0.90 and the level text says the left door skips the roundabout (3 stars 17% -> 55%);
  Fairy Ring Woods wave 1 goblins later; Gary's Big Day wave 3 seagulls 6 -> 3 (2.59 -> 0.99, 3 stars 27% -> 44%).
- Heat only applies on levels you've already won, and the level screen can switch it off.
- The Laneways, Fairy Ring Woods and Gary's Big Day show their "NEW:" line before you play them.
- A tap that lands the moment bonus cards pop up no longer picks one (most bonus cards in the playtest were picked
  by taps meant for the board, cursed ones included).
- Crew who just joined are in the next level's recommended crew. "Up next" and the crew screen list locked crew in
  the order they join.
- Bonus cards no longer undo relics: Sticky Fingers stacks, Gary Snores stacks with the Mozzie Coil.

## Build 34
- Sound on iPhones. The game only asked to start its audio when a touch went down, and iPhone browsers (Safari, and
  Chrome and in-app browsers, which are Safari underneath) only allow audio to start as a tap finishes. It now asks on
  both. Found from a player report; not yet confirmed on a real iPhone (the test makes Chromium apply the iPhone rule).
- An iPhone's silent switch mutes web games. Settings now has "Play sound in silent mode" where the phone supports it
  (off by default), and a one-line note on older iPhones.
- Audio also restarts on the next tap after an interruption (a call, Siri), not only after a plain suspend.

## Build 35 (the quality sprint; evidence in SPRINT.md)
Feel (from a frame-by-frame audit of the live game)
- A theft is now an event: a red "-1 ITEM!", the thief hops and legs it with a gem, Gary mutters in his sleep, and
  one running count replaces the stack of toasts. It was the game's premise and had almost no feedback.
- The theft count sits at the top of the board, tips step aside while a theft plays out, and the boss bar became a
  slim strip on the top edge. Toasts and the bar used to cover the road in front of Gary.
- Boss kills get their moment: PERFECT DEFENCE and the results wait for "X is down!". Kevin calls for backup
  twice mid-fight. Gary's Dream lands with a held frame, a shake and its name across the board.
- Kills show the gold they paid instead of "+12 Chucking". Skill level-ups pop over the crew member.
- Jokes are readable: speech bubbles last at least two real seconds at any game speed, in bigger type.
- The first game's coach suggests Big Marg, then Nan, with its label on the glowing card. It used to coach three
  Dazzas, so a newcomer never saw a BONK or a rainbow crit.
- Gary wakes with one of eight lines, and has something to say when he's cleaned out.

Dares
- A Long Nap, Raid or Long Weekend result shares as a dare link. Opening one shows "Gaz dares you" on the home
  screen; beating it mid-run gets a banner; the results show both scores and send it back. No server, so it's
  between mates, not a record.
- Fix: the reload for a new build dropped `?ref=` from the address, so share links lost their source.

Balance (from 3,900 bot runs across every mode)
- The Long Nap can't stall: a wave that drags past 150 game-seconds sends the next one. Strong crews could hold a
  late wave at the entrance forever, so runs never ended. The same runs now end at waves 40-56.
- Gav lays strips about 15% more often (he had the worst damage per gold; hard-mode wins with him 81% -> 87%).
- Banjo and DJ Brendo are recommended more often (they beat the usual weakest slot on all 8 levels tested).

Phones (from a profile under CPU throttle)
- Closing the app while the bonus cards are up no longer loses the pick.
- Picture quality comes back up at the next level instead of staying low all session.
- 320 px wide: the wave label fits. "Boss next!" fits every phone. Menu button 40 px.
- Long-press can't select HUD text. Reduced motion stops looping animations. The greyed Start button is readable.

From an independent review of the sprint's own code (each has a check that fails without the fix)
- A dare link is used once. A dare you'd put away or beaten used to come back on every reload.
- "Play again" keeps a dare that still stands. It used to drop it.
- The owed bonus pick comes back as the same cards with the same rerolls, straight away. Continue used to deal a
  fresh hand every time, which was unlimited free rerolls.
- "Save and quit" in the pause after the last kill no longer throws the win away.
- "DARE BEATEN" is said once, not again after Continue.
- Gary's Dream respects the "Screen shake" setting.

From a side-by-side playtest against build 34 (scripted browser sessions, not people)
- Tips went back to the bottom of the board. The sprint had moved every toast to the top, where they hid the
  entrance, the next-wave label and level 2's "leave the gate shut" coach. Only the theft count stays up there.
- A rush of thefts is one growing "-5 ITEMS!" instead of a smear of "-1 ITEM!".
- One speech bubble per speaker: a new line replaces the old one. Gary doesn't mutter after he's woken up.
- "DARE BEATEN" gets its 2.4 seconds before the bonus cards cover it (it was on screen for half a second).
- Tapping Start wave while a bonus pick is owed opens the pick instead of skipping it.
- "Tap Start wave when ready" goes when the wave starts. The Dream coach waits until the Dream would hit
  something. The coach's label no longer covers the card's trait pills.
