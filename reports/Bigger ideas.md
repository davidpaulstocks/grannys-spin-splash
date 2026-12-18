# Bigger ideas for Granny Spin Splash

18 December 2026. The owner chose The Never-Ending Concert (`reports/Breakthrough strategy.md`) and asked for an Archero-style prize path. He then asked whether we have pushed hard enough on creative thinking and best-in-class references, and what bigger ideas could change the game's fortunes. This report answers that.

**What it is built from:**
- the Breakthrough strategy, `reports/Success plan 2026-12-18.md`, `reports/Video review 2026-12-18.md` and the dated paragraphs of `CLAUDE.md`;
- the Concert code merged today in `src/scenes/concert/`: B1's economy and simulation, B2's rules and prize path, and B3's scene (screenshot `reports/lane-b3-check.png`);
- a run of B1's simulation to time every padlock. A scratch script replayed `simulateConcert`'s purchase log; it is not in the repo, and task P1 adds the same timings to the simulation test;
- the painted art in `public/sprites` and `_art_inbox`;
- new research (sources at the end).

Nothing here is built. **The Concert stays the core.** Every idea below adds to a loop that already works; none of them can rescue a loop that does not.

---

## 1. The short answer

- **Yes, our thinking has been too narrow,** in five ways (section 2). The biggest gap is the references we compared against. We used Poki's top ten and mobile hybrid-casual games, and missed three games:
  - the two most-played children's games of 2025, **Grow a Garden** (about 21 million players at once) and **Steal a Brainrot** (the first game past 25 million at once);
  - the closest precedent of all, **My Singing Monsters**. In it, each monster adds a line to its island's song, and it has more than 150 million players.

  All three run on something the Concert does not have yet: **surprise**. Weather can turn a crop into a rarer, richer one. A character can have a one-in-many rainbow version. Some creatures come for a season only. The Concert as specified is fully predictable: the next seat, the next padlock, the next place. Nothing happens that you did not expect.
- **The prize path as built in B2 would be seen by almost nobody.** One step per freed bandleader puts the first BIG PRIZE at **16 min 33 s** for B1's middling model player and **31 min 32 s** for its slow one. Make a step **one padlock**. The first BIG PRIZE then lands at **2 min 17 s** for the middling player. That is 24 seconds after the first bus, exactly where today's players leave. Section 5 specifies it.
- **Build four additions right after the Concert** (section 8):
  1. The prize path, rebuilt on padlocks. It gets a **Gold Record** reveal, and grannies and water colours become prizes. This is the owner's request, corrected.
  2. **Weather fronts and musician variants.** A rain shower can make a musician glossy and rich for good; rare fronts bring a rainbow or a golden hour, and heatwaves bring danger. This is the Grow a Garden lesson, applied to a game that is literally about drought.
  3. **Guest stars.** Twelve absurd celebrity musicians drop in for a 15-second solo and a signed photo. This is My Singing Monsters' celebrity monsters, made wholesome.
  4. **Water paints** (rainbow, gold or galaxy water). This is the cleanest thing to offer for a rewarded video.

  Together with the quick wins below, that is about 13 helper-days and 2 days of Opus time in Flow, or 6 calendar days in two waves.
- **Three cheap wins:**
  - a cliffhanger on every bus ride: the next town's sad bandleader in its cage, with Sir Blowdry hovering (part of task P4);
  - coins that sing in the band's key, Peggle's trick (task S1, half a day);
  - three text-free thumbnails for Poki's Web Fit Test (task T1, a day in Flow).
- **Honest odds:** the Breakthrough gave the Concert a 35 to 40% chance of passing within two weeks. With both waves my estimate is 45 to 55%. Most of the gain is in the five-to-fifteen-minute players, who decide Poki's average. This is judgement, not measurement; section 11 says what would prove it wrong.

---

## 2. Has our thinking been too narrow?

**Yes, in five ways.**

**1. We compared ourselves with the wrong games.** Every reference so far came from Poki's top ten and mobile hybrid-casual games (Archero, Tiny Fishing, Monkey Mart, Sprunki). We missed three games that matter more:
- **Grow a Garden**, on Roblox: about 21.3 million players at once in June 2025.
- **Steal a Brainrot**, also on Roblox: the first game past 25 million at once, in October 2025.
- **My Singing Monsters** (Big Blue Bubble, 2012): "each new Monster adds a line to the island's song", and it has more than 150 million players (May 2026). This is the closest precedent of all.

The first two were the most-played children's games of 2025, and both are active-idle collection games. The Breakthrough says it found no *browser* game in which each hired musician adds a layer to the song. That is true, but the loop has been proven on phones, at huge scale, for fourteen years.

That lowers the risk of the Concert. It also shows what such games add once the loop works:
- rare and epic versions of the same creature;
- monsters that come for a season only;
- statues you wake by filling them before a timer runs out (our padlocks, in effect);
- collaborations with real musicians (bbno$, "Weird Al" Yankovic);
- music that people leave playing while they study.

**2. We only ever removed friction or added structure; we never added surprise.** Nine fit tests changed the seams, the clocks, the controls, the prices and the order of things. None of them gave the player a reason to wonder what would happen next. The big games of 2025 run on exactly that:
- In Grow a Garden, rain gives each crop a 50% chance of a "Wet" mutation worth twice as much, so players wait for the weather.
- In Steal a Brainrot, Rainbow, Galactic and Diamond traits multiply a character's income.
- In Brawl Stars, a Starr Drop climbs in rarity as you tap it.
- In Cookie Clicker, a golden cookie appears in a random spot for about 13 seconds.

In the Concert, the 40th purchase feels like the 4th, and minute 9 feels like minute 3. Poki's guide to reading recordings already says what this means: "drifting away means it's time for a reward or a new challenge".

**3. We designed the first three minutes and nothing beyond the first session.** Nothing brings a player back tomorrow, nothing is worth telling a friend at school, and nothing is worth showing someone. Poki surveyed 2,000 web players in June 2026:
- 37% play several times a day;
- a typical session lasts 11 to 20 minutes and covers two or three games;
- 51% have played a game that plays on an internet meme.

The Player Fit Test is the gate. After it, returning players and the thumbnail decide everything, and neither has had a day of work.

**4. For money, we have only added ad placements; we have never offered the player anything new.** Every rewarded idea so far (double coins, the Encore, the golden gramophone, Get It Now, "next one now") swaps a video for more of what the player is already getting: coins, time, or the next blaster a little sooner. Poki's own quality guide names customisation as a good thing to offer for a video. A child will watch a video for something they then see every second (rainbow water) far more readily than for something they would have in a minute anyway.

**5. We read the owner's prize path as "the whole tour", when it has to be "the next few minutes".** B2 built one step per freed bandleader, with a BIG PRIZE every fifth step. B1's simulation frees the fifth bandleader at 993 seconds for the middling player and 1,892 for the slow one. My rough tail model then says: on today's playtime curve, about one player in three hundred would ever see a BIG PRIZE. Even on a curve good enough to pass, about one in sixty would. A step must be a padlock (section 5). The first prize then arrives at 2 min 17 s, which on the passing curve about two players in five reach.

**Where we were not too narrow.** The Breakthrough's diagnosis holds: the game has a pull problem, not a funnel problem. The precedents above confirm the Concert's shape, an idle stage that grows and plays. Some ideas that sound big are traps for this game (section 10). And nothing that follows helps if the Concert's own minutes 1 to 6 do not hold players.

---

## 3. What the best games do that we have not used

| Game | What holds players, beyond the obvious | What we take |
|---|---|---|
| **My Singing Monsters** (more than 150 million players) | Each monster adds a line to its island's song. Rare and epic versions of the same monster. Seasonal monsters. Wublin statues, woken by "zapping" eggs into them before a timer runs out. Collaborations with real musicians (bbno$, "Weird Al" Yankovic). Players stream the music while they study. | Variants (4.1, 4.2), guest stars (4.3), Tour Radio (4.13) |
| **Grow a Garden** (about 21.3 million at once, June 2025) | Weather mutates crops at random (fan guides: in rain, a 50% chance of Wet, worth 2x). Shops restock every 5 minutes. Pets hatch from eggs and give passive boosts. Crops grow while you are away. | Weather fronts (4.1), Drizzle (4.7) |
| **Steal a Brainrot** (first past 25 million at once) | Characters earn money every second, by rarity. Rainbow, Galactic and Diamond traits multiply income. "Rebirth" resets and multiplies. | Variants (4.1, 4.2), Encore Tour (4.15) |
| **Brawl Stars Starr Drops** (2023) | A reward that climbs in rarity as you tap it (base odds 50 / 28 / 15 / 5 / 2%). | The Gold Record reveal (5.5) |
| **Archero, Survivor.io, Capybara Go** (Habby) | A one-button start. The reward loop resets each chapter. Features unlock gradually over days. Idle progress "assures the player that eventually you progress". | Prize path segments (5), a gradual drip of features |
| **Peggle** | Extreme Fever (slow motion, rainbows, Ode to Joy). Peg hits climb a scale that follows the music's harmony. | Coins that sing (4.11), the path's rising notes (5.4) |
| **Vampire Survivors** | Chests from strong enemies open with lights and a jingle (its designer came from gambling software). | The reveal's pacing, without reels (5.5, section 10) |
| **Monkey Mart** (4.6 from 3,831,276 votes on Poki) | Over 20 hats bought with diamonds. Five daily quests. Helpers tire and fall asleep, so you wake them. | Cosmetics (4.19), crowd requests (4.6) |
| **Incredibox** (106 million web players since 2009) | A saved mix is a link others can play and vote for. A Top 50 chart. Three hidden bonus combinations per style. | Share my band (4.18), the secret band (4.4) |
| **Sprunki** | A hidden "horror mode" (a black hat on one character) set off countless videos. | A silly secret instead (4.4) |
| **Wordle** | Grew from 90 players (1 Nov 2021) to 300,000 (2 Jan 2022) to over 2 million a week later, after the share grid arrived. Most grids were shared in private chats. | Sharing spreads through adults; children spread a game by telling each other (4.4, 4.18) |
| **Crazy Cattle 3D** (itch.io, April 2025) | Absurd and simple; memed on TikTok and installed on school computers. | Absurd characters (4.3), secrets (4.4) |
| **Cookie Clicker, AdVenture Capitalist, Egg, Inc.** | Golden cookies (random, about 13 s, "Frenzy" 7x for 77 s). Prestige currency grows with the square or cube root of lifetime earnings. | Weather timing (4.1), Encore Tour (4.15) |
| **Duolingo** | Learners who reach a 7-day streak are 2.4 times as likely to come back the next day. | A gentle stamp card (4.14) |
| **Crossy Road** | Coins feed a prize machine that gives characters. Video offers appear only now and then. Over $1 million from ads. | Guest stars as collectibles; video offers kept scarce |
| **Poki's own guidance** | The thumbnail is "the single most important factor for click-through rate"; players prefer thumbnails without text; bright, colourful art gets more plays. | The three thumbnails (4.20) |

One more thing I noticed: no music game is in Poki's "popular this week" row today (18 December), and the only idle-style game in it is Monkey Mart. The shelf is open, and also unproven.

---

## 4. Twenty-one ideas that are not in the Breakthrough strategy

**How to read the entries:**
- **Cost** is days of Sonnet or Haiku helper work from a spec, not counting review.
- **Effects** are my estimates on top of a Concert that works. "3-min share" means percentage points added to the share of plays that last three minutes or more. "Tail" means the players who stay 5 to 15 minutes, who decide the average.

### A. Surprise

**4.1 Weather fronts and mutations**
- **Hook:** every minute and a half the sky changes, and a musician might stay shiny for good.
- **In seconds:** blue-grey clouds roll across the top of the screen and rain falls over the stage. Instruments fill half as fast again, and colour spreads across the whole backdrop (the Dry Spell breaking). A musician that reaches full speed in the rain may turn **Wet**: glossy blue blades, droplets and a droplet badge, and it pays double from then on.
  - Rare fronts: a rainbow arcs over the stage, and the musicians playing under it turn **Rainbow** (3x). A golden hour turns one musician **Gold** (5x).
  - From the Kitchen on, a heatwave: an orange glow at the edges of the screen, instruments wind down faster, and a Dry-ling turns up.
- **Reuses:**
  - the water particles and splashes (for the rain);
  - `ColourBloom`, so the colour opens everywhere for the length of the shower;
  - the `spinnerArt.ts` pictures, redrawn for variant blades;
  - `ShowDrylings`, `ShowPay`, the light show and `waterSound`.
- **Cost:** 3.75 helper-days (tasks W1 to W5).
- **Risk:** clutter on phones (`LOW_POWER` halves the rain). Inflation, so the simulation must include variants. A heatwave must never feel like a punishment: keep it short and end it with a bonus.
- **Fit test:** +2 to +4 points at three minutes. The first front is always rain, at 50 s, which falls in the quiet stretch between the Garden's first and second padlocks. The effect is stronger on the tail, because something new happens every 80 to 110 s for the whole session.
- **Revenue:** medium. A gold rain cloud floats across now and then: watch a video, and it rains (W5, at most every 3 minutes).

**4.2 Shiny musicians**
- **Hook:** any musician you buy might arrive shiny.
- **In seconds:** one purchase in twelve pops in with a burst of stars, gold-rimmed blades and a twinkle badge, and pays double for good. Every player gets one by their sixth purchase, so everyone learns that shinies exist.
- **Reuses:** the entrance burst (`ShowFx.burstAt`), `EntranceDirector`, `spinnerArt.ts`.
- **Cost:** 0.75 day (part of W3). **Risk:** low.
- **Fit test:** +1 to +2. The most frequent action, buying, becomes a small lottery. **Revenue:** small.

**4.3 Guest stars**
- **Hook:** a famous, ridiculous musician drops in. Book them for a solo.
- **In seconds:** a spotlight beam and a drum roll, and a yeti with a four-metre alphorn floats down at the edge of the stage. Spray it for one second and it plays a 15-second solo over your band. Every coin pays three times. Then it bows, and its signed photo flies into your pocket.
  - There are twelve of them, and none repeats one of the 25 bandleaders: a yeti, an elephant on trumpet, a sloth DJ, a whale at a pipe organ, a hippo in a tutu with a tiny violin, a giraffe with a fully stretched trombone, a capybara with a ukulele, a snail at a drum kit, a kangaroo with cowbells in its pouch, a moose with an antler-shaped horn, a walrus with a tuba, and an alien with a harp made of light.
- **Reuses:**
  - the aim capture visitors already use (`pickAimLock`);
  - the light show and the climax coin shower;
  - recorded and synthesised instruments, so nothing new to download;
  - Granny's theme (`scores/theme.ts`), moved into each band's key for the solo.
- **Cost:** 2.75 helper-days, plus half a day of art in Flow (two sheets, Appendix A).
- **Risk:** clutter, so only one big event at a time (W1). The solos must meet the owner's music bar: they are built from the theme and their loudness is checked offline.
- **Fit test:** +1 to +3, mostly in minutes 3 to 12.
- **Revenue:** small to medium. An "Encore!" video keeps the star for 15 s more.
- **Spread:** medium. Absurd characters are what children describe to each other.

**4.4 Secret silly band**
- **Hook:** every town hides a secret that makes the band silly.
- **In seconds:** spray the hidden thing five times (the Garden's weathervane, the Kitchen's kettle). For 20 seconds the same song plays on kazoo, rubber duck, slide whistle and "boing", every musician wears joke glasses, and you earn a secret sticker.
- **Reuses:** the synth engine (45 voices; add four comedy voices built with its existing tools), the score's own notes, invisible visitor targets for the secrets, and the light show.
- **Cost:** 2 days.
- **Risk:** nobody finds it (fix: the secret wiggles after two minutes). It must still meet the owner's music bar: silly, but musical.
- **Fit test:** 0 to +0.5.
- **Spread:** the highest of any idea here for its cost, because secrets are what children tell each other (Sprunki's black hat). Build it after release.

### B. Anticipation and goals

**4.5 A cliffhanger on every bus**
- **Hook:** on the bus, you see who is locked up in the next town.
- **In seconds:** as the bus pulls into the next stop, that town's bandleader sits sad in its cage (all 25 have a `_sad` picture), with Sir Blowdry hovering over it. He sees the bus coming and whooshes away, and the cage rattles.
- **Reuses:** `bandleaders/<id>_sad.webp`, the cage layers, `drylings/boss.webp`, the bus overlay (B7), and the map's rattling captive (`MapCaptive.ts`).
- **Cost:** 0.5 day (part of P4). **Risk:** low.
- **Fit test:** +1 to +2, at the first bus ride, the Concert's most fragile seam. A child wants to rescue the sad crab. **Revenue:** none.

**4.6 Crowd requests**
- **Hook:** the caged bandleader asks for a song.
- **In seconds:** a speech bubble from the cage shows one instrument's picture. Get that instrument to full speed and keep it there for 4 s: the bandleader cheers, coins burst out and the bubble pops. The next request comes about 25 s later.
- **Reuses:** the cage and bandleader, the instrument pictures, the Mint Green pulse (`hintsMissing`) and `ShowPay`. Granny's request (`Missions.ts`) was an older version of this idea.
- **Cost:** 1 day. **Risk:** one more thing to read on a busy screen.
- **Fit test:** +1 to +2: a 20-second goal for a player who is drifting. **Revenue:** none.

**4.7 Drizzle the cloud pet**
- **Hook:** hatch a baby rain cloud that grows up with your tour.
- **In seconds:** a raindrop egg cracks. A little smiling cloud floats over the band and drizzles on whichever instrument is about to drop out. It grows up at prize steps: puff, cloud, raincloud, a thundercloud that zaps thieves, and finally a rainbow cloud.
- **Reuses:** the helper throw (`ShowHelpers`, `quietest`), the water particles and the weather's rainbow.
- **Cost:** 1.5 days, plus one Flow sheet. **Risk:** it overlaps the helpers' job.
- **Fit test:** +0.5 to +2 if it hatches from a BIG PRIZE. **Revenue:** small (a "Downpour" video). It is next in line for the prize table.

**4.8 The Crowd**
- **Hook:** your band draws a crowd, and the crowd follows you on tour.
- **In seconds:** silhouettes of fans along the bottom edge on both sides of the blaster wave lights on the beat. More arrive as the band grows. On the bus, a convoy of little cars follows behind.
- **Reuses:** the light show's beat, simple pre-drawn silhouettes in each place's colours, and the bus overlay.
- **Cost:** 2 days.
- **Risk:** the bottom of the screen already belongs to the blaster in Granny's hands, and phones may lose frame rate.
- **Fit test:** +0.5 to +1.5: it finally looks like a concert. **Revenue:** none. A "fans" count could become the prestige currency of 4.15.

### C. Feel and character

**4.9 Granny Cam**
- **Hook:** Granny's face reacts to everything you do.
- **In seconds:** a round picture of Granny's face in one corner. She laughs when the band is full, gasps when a thief steals, cheers at a padlock and winks at a shiny.
- **Why:** in the barrel view, Granny is two hands. The character on the thumbnail and the loading screen has left the game.
- **Reuses:** the barrel view, unchanged. New art: six expressions of the current granny (one Flow sheet per granny; start with Classic).
- **Cost:** 1 day, plus art. **Risk:** corners are scarce on an upright phone.
- **Fit test:** +0.5 to +1.5. Feedback has feeling, and a thief is announced by a face, not by text. **Revenue:** none. The mascot is back on screen.

**4.10 Super Splash**
- **Hook:** fill the splash meter, then unleash a wave.
- **In seconds:** a water-drop meter near the coin counter fills as you hit instruments, and glows when full. A tap anywhere sends a wave across the stage: every instrument jumps to full speed and a short Frenzy plays.
- **Reuses:** the Frenzy, `ShowFx`, and the pressure code from the shows.
- **Cost:** 1 day.
- **Risk:** it is a new control, and the Concert removed controls on purpose. It must not break a padlock by itself: the wave fills the band, but the player has to keep it full.
- **Fit test:** +1 to +2: a big moment whenever the player wants one. **Revenue:** none. Test it after the Concert's first fit test, not before.

**4.11 Coins that sing**
- **Hook:** every coin plays a note.
- **In seconds:** nothing new to see. With the sound on, coins landing in the bank climb the band's own scale (Peggle's peg hits); a purchase lands a chord, and a padlock lands a closing cadence.
- **Reuses:** `accent('combo')` and the music-theory helpers.
- **Cost:** 0.5 day. **Risk:** a cluttered mix, so at most one note every 0.25 s.
- **Fit test:** 0 to +1 (players with sound on). **Revenue:** none.

### D. Coming back

**4.12 Tour Scrapbook**
- **Hook:** collect them all.
- **In seconds:** a book opened from the pause menu, holding:
  - the 25 bandleaders, in bronze, silver and gold frames, earned by returning to a freed town and filling its band again;
  - 138 visitor stickers (soak a visitor to stick it in);
  - 12 guest-star photos, the secrets and the paints.
  A full page pays a Gold Record.
- **Reuses:** every painted picture. It builds on the Breakthrough's concept 9.
- **Cost:** 2 days.
- **Risk:** menus pull players out of play (the 15c videos showed this), so it opens only from pause.
- **Fit test:** 0 to +0.5. **Retention:** medium. **Revenue:** small.

**4.13 Tour Radio and the record shelf**
- **Hook:** your tour becomes your playlist.
- **In seconds:** a shelf of gold records, one for each freed town. Tap one and its band plays at full, with its bandleader dancing. Tour Radio plays them all in turn.
- **Reuses:** `ListenScene` and `listen/` (it already plays any band), the 25 scores, and `golden_spinner.webp`.
- **Cost:** 1.5 days. **Risk:** low.
- **Fit test:** 0, because it is not gameplay. But it raises time on the page, which the Web Fit Test measures. **Revenue:** small.
- It also finally shows the owner's first wish: "lovely music to unlock in each world".

**4.14 A gentle stamp card and a busker of the day**
- **Hook:** come back tomorrow, and someone new is playing.
- **In seconds:** a returning player finds a guest star already busking on the stage (2x coins for the session), and a card of seven stamps, one for each day played. The days need not be in a row. The seventh stamp is a Gold Record.
- **Reuses:** the guest stars and the Gold Record reveal.
- **Cost:** 1 day.
- **Risk:** the owner removed the daily gift ("always felt a bit pointless"). This one is a character, never coins, and it never punishes a missed day.
- **Fit test:** 0. **Retention:** medium (at Duolingo, a 7-day streak makes a learner 2.4 times as likely to come back the next day). **Revenue:** medium, through returning sessions.

**4.15 Encore Tour (prestige)**
- **Hook:** tour again under the stars, and everything pays more.
- **In seconds:** after the fifth town, a gold "night tour" poster appears. Accept, and the bus goes back to the Garden at dusk with the light show on. Every Gold Record from the first tour multiplies every coin.
- **Reuses:** the Grand Finale's dusk tint (`FinaleStage.ts`), the light show, and all 25 places and scores.
- **Cost:** 2.5 days.
- **Risk:** children may not want to start again, so it is offered and never forced. Nothing is lost: the records stay on the shelf.
- **Fit test:** 0. **Revenue:** medium to high in the long tail, because players who stay for hours see most of the ads.

**4.16 Big Gig every fifth town**
- **Hook:** Sir Blowdry brings his own band.
- **In seconds:** at the Funfair, the Cricket Pitch, the Jungle, Under the Sea and the Space Station, a second stage of Dry-lings honks a grumpy version of the song. Your colour pushes his pencil sketch back across the stage. Win, and they join your band as a goofy brass section.
- **Reuses:** the Dry-lings, Sir Blowdry and `ColourBloom`. New art: Dry-lings holding instruments (one sheet).
- **Cost:** 3 days, plus art.
- **Risk:** complex, and the Funfair is 16 minutes in.
- **Fit test:** 0 to +0.5. **Revenue:** medium (the boss-rescue video). Build it after release.

**4.17 Seasonal tours**
- **Hook:** snow on the stage, sleigh bells in the band.
- **In seconds:** a winter look: snowfall (built from the rain code), scarves on the bandleaders, sleigh bells in every band, and a reindeer guest star for a limited time.
- **Cost:** 1.5 days per season. **Fit test:** 0.
- **Revenue:** medium after release; Poki keeps seasonal category pages, such as its Christmas games.

### E. Telling a friend

**4.18 Share my band**
- **Hook:** send your band to a friend.
- **In seconds:** after a rescue, a paper-plane button copies a Poki link. Whoever opens it hears your band with your bandleaders, and can start their own.
- **Reuses:** the Poki SDK's `shareableURL` and `getURLParam` (documented, but not yet wrapped in `src/poki.ts`), and Tour Radio.
- **Cost:** 2 days.
- **Risk:** Poki forbids links that leave its site. A poki.com link should be acceptable, but ask Poki first. Also, children rarely have anywhere to share: Wordle's grid spread through adults' group chats.
- **Fit test:** 0. **Revenue:** small.

### F. Revenue

**4.19 Water paints**
- **Hook:** make your water rainbow.
- **In seconds:** the jet itself turns rainbow (or gold, bubblegum pink, mint, or galaxy blue with stars), every splash matches, and the colour stays.
- **Reuses:** `WaterJet`, `jetLook.ts`, `splashVFX.ts`, the blasters' particle colours and the barrel rig.
- **Cost:** 1.5 days.
- **Risk:** rainbow water must still read as water, so the jet keeps its white core.
- **Fit test:** 0 to +1. As the second BIG PRIZE, it is the most tempting silhouette on the path.
- **Revenue:** medium to high. It is something permanent and visible for one video each, and Poki names customisation as a good thing to offer for a video.

### G. The shop window

**4.20 Three thumbnails and an animated thumbnail**
- **Hook:** the shop window, which no test has ever measured.
- **In seconds (on Poki):** a square, bright picture with no text and one hero (Appendix B), in three versions:
  - A: Granny's laughing face, large, a rainbow arc of water, coins bursting, and the frog and the cat mid-tune, with the far edge still in grey pencil;
  - B: the animal band in full colour around Granny;
  - C: the tour bus with the band waving.

  On hover, five seconds of a grey fence flooding with colour as the band starts.
- **Reuses:** Flow, with the loading painting and the bandleader sheet as references, and a capture of the game in headless Chrome.
- **Cost:** 1 day. **Risk:** low.
- **Fit test:** indirect, because the thumbnail decides which players click.
- **Web Fit Test:** click-through rate, which Poki calls the thumbnail's main job, and on mobile the conversion to play, because the thumbnail shows again before play starts.
- **Revenue:** large after release, because click-through multiplies every play. Do it before the Web Fit Test: Poki lets you change the thumbnail freely until then.

### H. Long shot

**4.21 Bonus Road** (only if the bus turns out to be where players leave)
- **Hook:** spray the balloons as the bus drives.
- **In seconds:** five seconds of road seen from the side. Coin balloons and the next Gold Record float past; spray them from the top deck.
- **Reuses:** the water jet, treat visitors and coins.
- **Cost:** 2 days.
- **Risk:** high. It makes the gap between towns longer, the opposite of the Breakthrough's advice.
- **Fit test:** −1 to +2. Build it only if Concert recordings show players leaving at the bus.

---

## 5. The prize path, specified

The owner asked for the tour shown as steps, with a BIG PRIZE about every fifth step: "one more, just a few more". B2 built the rules (`src/scenes/concert/prizePath.ts`) with one step per freed bandleader. This section keeps everything that works in B2 and changes what a step is.

### 5.1 A step is a padlock

A tour is a run of shows, and in this game a show is a padlock: three in each town, and the third frees the bandleader. The times below come from B1's simulation (`concertSim.ts`), run for this report. Each cell gives the middling / slow / fast model player:

| Design | First BIG PRIZE | Second | Third |
|---|---|---|---|
| B2 as built: a step is a freed bandleader, a prize every 5 | 16m33s / 31m32s / 10m48s | 40m00s / 74m32s / 26m00s | (later) |
| **Recommended: a step is a padlock, a prize every 5, the first step free** | **2m17s / 4m23s / 1m47s** | **6m45s / 12m58s / 4m27s** | **13m47s / 26m21s / 8m58s** |
| Alternative: the first two steps free | 1m40s / 3m15s / 1m05s | 6m01s / 11m32s / 4m00s | 12m15s / 23m26s / 8m00s |

*(The simulation does not yet pay the prizes, so a real player would be a little faster after the first prize. Task P1 adds the prizes.)*

**Why one free step, not two.** With one free step, the first BIG PRIZE lands 24 seconds into the Kitchen. So at the first bus ride, the road shows the prize one step ahead: "1 more". That bus ride is the Concert's most fragile moment, where 35 to 42% of today's rescuers leave (Breakthrough section 2.2). With two free steps, the prize lands on the Garden's rescue, which is already the biggest moment, and the bus then shows a fresh 0 of 5.

The free step itself uses the endowed-progress effect, the car-wash finding: loyalty cards needing ten stamps with two already given were completed by 34% of customers, against 19% for cards needing eight stamps with none given (Nunes and Drèze, 2006).

If playtests show that the slow player's 4 min 23 s is too far away, switch to two free steps. It is one constant, `PATH_HEAD_START`.

### 5.2 The prizes

Each BIG PRIZE is a **Gold Record**: the painted golden record that already exists, `public/sprites/visitors/golden_spinner.webp`. The prize inside is fixed, and it shows on the path as a silhouette from the moment its five steps begin. Only the bonus coins vary (5.5).

| Prize | Step | Middling player | What it is | Its silhouette on the path |
|---|---|---|---|---|
| 1 | 5 | 2m17s | **Two blasters at once**: the next two rungs of the ladder, and the higher one goes into Granny's hands with its slam reveal | That blaster, in Ink |
| 2 | 10 | 6m45s | **Rainbow Water** (4.19): the jet and every splash turn rainbow | A water droplet with a rainbow rim |
| 3 | 15 | 13m47s | **Punk Granny joins** ("Loud": Splash Frenzy lasts 30% longer), and from then on she drives the bus | Her front pose |
| 4 | 20 | about 22½ min | **A golden musician**: the first seat of every town plays gold (2x) | A golden instrument disc |
| 5 | 25 | about 30 min | **Nana Joy joins** (treats pay double) | Her front pose |
| 6 | 30 | about 38 min | Two blasters at once | That blaster |
| 7 | 35 | | **Gold Water** | A gold droplet |
| 8 | 40 | | **Nani Priya joins** | Her front pose |
| 9 | 45 | | Two blasters at once | That blaster |
| 10 | 50 | | **Grandma Mei joins** | Her front pose |
| 11 on | | | Two blasters at once and a coin chest (60 s of income), taking turns | |

**About the grannies.** Grannies have joined at star milestones (20, 40, 70 and 100 stars), and the Concert has no stars. Without this table, they would never join.

**If paints are not built** when task P1 lands, prize 2 is a coin chest instead.

**Why this order:**
- **Blasters first,** because buying blasters is the one thing that has held strangers ("nobody who bought a blaster left soon after"). The owner's son played for two hours "because he's able to get new guns quite frequently".
- **Rainbow water second,** because it changes every second of play afterwards, and its silhouette is the most tempting thing a child can see on the path.
- **Grannies from the third prize,** because in the barrel view a granny is seen on the bus and in her entrance, but not during play.

### 5.3 On screen during play: the path strip

- **Where:**
  - held sideways: the top-left corner (the left edge at `view.left + 24`, with the strip's centre line 48 px from the top), clear of the coin counter at the top centre;
  - held upright: centred under the coin counter.

  `pathStripLayout` takes the screen areas the HUD reserves (coin counter, pause button, cage, buy bar) and never overlaps them. In B3's screenshot the cage stands at the bottom left on the grass; B10 may move it.
- **What, from left to right:**
  - a dotted road with five pips, each 26 px across and 46 px apart;
  - a mini tour bus (48 x 26 px, the bus picture scaled down once and stored), parked on the last filled pip;
  - the Gold Record at the end, 64 px across, with the prize's silhouette bobbing 3 px above it (56 px, Ink at 80%, with a soft Cloud rim so it reads on any backdrop);
  - a smaller, faded record further along: the prize after that.
- **Pip states:**
  - empty: Cloud, with a 2 px Ink outline;
  - filled: Sunny Gold, with a small broken-padlock symbol;
  - the free first pip: Mint Green, with a small heart, because it was given, not earned.
- **Not a button.** Nothing on the strip can be tapped, so it never pulls anyone into a menu.
- **Drawn once.** Every piece is a picture made once (`src/utils/bake.ts`); nothing is redrawn live during play.

### 5.4 How the anticipation builds

1. **The prize shows from the first frame,** as a silhouette. A child knows what they are playing for before they know the rules. Brawl Stars' Trophy Road and Stickman Hook both show the next reward, and Poki's guide says to pair a short goal with a long one.
2. **The first pip is free** (5.1).
3. **Every padlock flies to the path.** When a padlock breaks at the cage, it sends a gold comet (using the climax's existing `COMET` timings) to the next pip. The pip pops (it swells to 1.7 times its size and settles back over 280 ms) and turns gold. The mini bus hops onto it (a 14 px arc over 320 ms), puffing three music notes.
4. **The record gets restless.** It shakes in short bursts every 2.2 s, harder with each pip: 0, 1.5, 3, 5 and 8 px for 0 to 4 pips filled. At 4 of 5 it also glows (a Sunny Gold halo pulsing between 1.0 and 1.15 times its size, 1.25 times a second) and sparkles every half second, and the last empty pip carries a bouncing gold arrow: "1 more".
5. **The notes climb.** Each pip plays the orchestra's `combo` accent at a level equal to the number of pips filled. That climbs the notes of the chord in the band's own key, the fifth jumping an octave up (Peggle's ladder), and the prize's fanfare follows straight after.
6. **"1 more" sits just past the most dangerous moment** (5.1), and the bus shows it at full size (5.6).
7. **A new goal appears the moment one is won.** After a reveal, the pips fly into the coin counter as sparks, and the next record slides in with its silhouette. The screen is never without a goal.

### 5.5 The Gold Record reveal

- **0 to 500 ms:** when the fifth pip fills, the record bursts free. The halo flashes, 24 shards fly (from the climax's particle pool, within its limits), and the record flies to the centre of the screen, growing to 280 px and spinning. The band keeps playing quietly underneath and coins keep coming in; only the player's input to the stage pauses.
- **500 to 1,700 ms, the rarity climb** (like Starr Drops, but no gamble):
  - The record's rim and label glow Soft Slate (common).
  - Each tap, or an automatic tap every 350 ms, may lift it one rarity: rare (Water Blue), epic (Granny Pink), legendary (Sunny Gold). These are the blasters' own rarity colours (`rarityColour` in `src/ui/gunRarity.ts`).
  - There are three taps. The chance of climbing is 55% from common, 40% from rare and 30% from epic, and a tap that does not climb does not end the reveal. Final odds: common 9.1%, rare 45.8%, epic 38.5%, legendary 6.6%.
  - Each climb flashes, sends out a ring and plays a rising chord.
  - The first record a player ever opens is scripted to climb twice, so everyone sees how it works.
- **1,700 to 2,400 ms:** the record flips (it narrows to nothing and widens again) and becomes the prize:
  - a blaster: its picture, then its short slam reveal (2 s, with SKIP from the first frame), and it is put in Granny's hands as `PlayEquip.ts` does;
  - a granny: her front pose with a NEW flag (her entrance plays on the next bus ride);
  - a water paint: a 1.5 s rainbow jet across the stage;
  - coins: they pour into the coin counter (`CoinPour`).
- **Bonus coins:** every prize also pays `PRIZE_BONUS_S` (15) seconds of the band's current income, times the rarity: 1x, 2x, 4x or 8x (3x on average).
- **Nothing like gambling:** no reels, no wheel, no "spin", no near-miss animation, and nothing is bought. The record is earned and the main prize is fixed. Poki rejects gambling content, and the players are children (section 10).
- **When it plays:** at once, if the fifth pip fills during play. If it fills with a town's third padlock, it waits for the climax and opens on the bus (5.6).

### 5.6 On the tour bus

The bus overlay (B7, planned at 1.6 s) becomes the path shown at full size:
- **A road across the middle of the screen:**
  - towns already done as round thumbnails in colour, each with a tick (`<id>_thumb.webp`, loaded at start-up);
  - the next town in pencil;
  - two pips between towns: the next town's first two padlocks (the third is the town itself);
  - Gold Records at prize steps, with their silhouettes, up to two prizes ahead.
- **The bus** (section 6) drives from this town to the next in 1.4 s: wheels turning, notes puffing from the exhaust, helpers waving from the top deck, Granny at the wheel.
- **The cliffhanger (4.5):** at the next stop, that town's bandleader sits sad in its cage, with Sir Blowdry hovering. As the bus arrives he whooshes off and the cage rattles.
- **"1 more":** when the next prize is one step away, its record pulses, its last pip bounces with the gold arrow, and the band's build-up drum roll plays.
- **A record waiting to open:** the bus stops at it, the reveal (5.5) plays, and then the bus drives on.
- **Length:** at most 2.0 s with nothing to open. A reveal adds about 2.4 s.

### 5.7 With the sound off

Nothing on the path needs sound or reading: pips, a bus that hops, a record that shakes harder and glows, an arrow at "1 more", rarity colours, flashes and the prize's picture. Sound adds the climbing notes, the drum roll at "1 more" and the fanfare.

### 5.8 The numbers (`prizePath.data.ts`)

- `PRIZE_EVERY` = 5, `PATH_HEAD_START` = 1.
- `PATH_STEPS_BEHIND` = 2 and `PATH_STEPS_AHEAD` = 7, both kept from B2.
- `PRIZE_TABLE` = the table in 5.2.
- `PRIZE_BONUS_S` = 15.
- `RECORD_TAPS` = 3, `RECORD_UP_CHANCE` = [0.55, 0.40, 0.30], `RECORD_COIN_MULT` = [1, 2, 4, 8], `RECORD_AUTO_TAP_MS` = 350, `FIRST_RECORD_SCRIPT` = [up, up, stay].
- `SHAKE_PX` = [0, 1.5, 3, 5, 8], `SHAKE_EVERY_MS` = 2200, `GLOW_AT_PIPS` = 4.

---

## 6. The tour bus: art brief and Flow prompt

### 6.1 What it looks like

An **open-top double-decker tour bus**, seen from the side and facing right, round and toy-like in the game's watercolour style:
- a Granny Pink lower deck and a cream upper deck, with a Water Blue stripe between them;
- a gold rail around the open top deck;
- four big rounded windows and a driver's window on the lower deck;
- a round headlight, a chunky bumper and a small exhaust pipe at the back;
- a painted emblem of a water droplet with a musical note inside it, and no letters;
- a golden tuba and a red bass drum roped to the back of the top deck;
- two big round wheels.

**Why open-top.** The helpers stand on the top deck, drawn *behind* the bus picture. The deck's side hides their legs, and their bodies rise above the rail, waving. That avoids any masking work, and an open-top bus is also the picture of a victory parade. Granny drives.

### 6.2 Layers, from back to front

1. **Shadow:** a soft Ink ellipse at 20%, drawn once.
2. **Helpers on the top deck:** up to four freed bandleaders, the newest at the front.
   - Each is 0.55 of the bus's height, with its feet a quarter of its height below the deck's rim, so the rim hides its legs.
   - They bob on the beat by 4 px, out of step with each other, and the newest waves (swinging 10° each way, twice a second).
   - The pictures are the bandleaders' own (`public/sprites/bandleaders/<id>.webp`).
3. **The bus body:** `public/sprites/bus/bus_body.webp`.
4. **Wheels:** `bus_wheel.webp`, laid exactly over the painted wheels and turned in code as the bus moves.
5. **The driver:** the current granny's front pose (`public/sprites/grannies/<id>/front.webp`), head and shoulders only, cut to the driver's window.
6. **Optional:** one or two helpers leaning out of the lower windows, showing only their upper bodies above each window sill.
7. **Note puffs from the exhaust:**
   - every 140 ms while driving (280 ms on `LOW_POWER`);
   - drawn with the existing music-note shapes (`noteShapes.ts`) in pale blue-white with an Ink outline, or with the painted puffs (6.5);
   - each grows from half size to 1.3 times its size and fades from 90% to nothing over 900 ms, drifting 70 px up and backwards with an 8 px wobble.
8. **Dust kicks** at the wheels on each bump: the existing splash particles in a sand colour.

**Motion:** a 3 px bob five times a second while driving. On arrival, a quick squash (95% tall and 104% wide for 120 ms) that springs back with a small overshoot.

### 6.3 Anchors

`public/sprites/bus/bus.anchor.json` records these points, in picture pixels, measured once by hand after cutting:
- `wheels`: two entries of x, y and radius;
- `driverWindow`: x, y, width and height;
- `windows`: the four lower windows' x, y, width and height;
- `deckRimY`: the height of the top deck's rim;
- `deckSpan`: x0 and x1, where helpers may stand;
- `exhaust`: x and y.

### 6.4 Scale and budget

- In the overlay the bus is 480 px wide sideways (in the 1280 x 720 box) and 560 px wide upright (in a 720-wide view).
- The shipped picture is 1,000 px wide (two pixels per on-screen pixel), about 80 KB as WebP. The wheel is 220 px, about 10 KB.
- The mini bus on the path is the same picture scaled down once to 96 x 52.
- It loads on demand with the first padlock (B7's early fetch), not at start-up, so the 8 MB limit on the first download is untouched.

### 6.5 The prompts, ready to paste

**Sheet 1: the bus** (needed)

```text
PAINTING: THE TOUR BUS
Reference: the first bandleader sheet (frog, cat, beaver, bear, monkey, flamingo). In Flow's picker,
or upload _art_inbox/bandleaders/sheet-1.jpg.
Save as: _art_inbox/bus/sheet-bus (jpg or png)
Shape: landscape 16:9 (set Flow to 16:9 for this one, then back to Pro, 9:16, x4)

----- copy everything below this line -----

Using the attached image as the exact style reference (same thick, fully closed dark navy-ink outlines
of identical weight, same soft hand-painted watercolour shading, same chunky, friendly, slightly
exaggerated round shapes and the same level of detail), paint a sheet of two objects on a perfectly
flat pure white background (#FFFFFF), with wide empty white space between them and around the edges.
Nothing touches or overlaps anything else or the edge of the image. Exactly two objects.

1. On the left, filling about two thirds of the picture's width: a cheerful vintage open-top
double-decker tour bus, seen exactly from the side, facing right. Rounded, bubbly, toy-like body.
The lower deck is pink (#FF6BA8), the upper deck cream (#F5F2E8) lightly shaded with warm grey so it
is never pure white, with a blue (#4DB3E5) stripe between them. The upper deck has no roof: a low
curved side panel with a gold (#FFC93C) rail along its top edge, and the deck above the rail is empty.
Along the lower deck, four big rounded windows in a row and one driver's window at the front; every
window is completely empty: a flat deep navy (#2A2D4A) inside with one soft pale highlight streak, no
seats, no people, no reflections of anything. A round headlight, a chunky cream and gold bumper, and a
small round exhaust pipe sticking out at the lower back corner. On the side of the lower deck, a big
painted emblem of a water droplet with a musical note inside it. On the back corner of the top deck,
tied with rope: a big golden tuba and a red bass drum. Two big round wheels with dark navy tyres and
cream hubcaps with a gold centre.

2. On the right, much smaller: one spare wheel exactly like the bus's wheels, seen flat from the side
as a perfect circle: dark navy tyre, cream hubcap, gold centre.

Style: hand-painted watercolour with thick, fully closed dark navy-ink (#1F2138) outlines of identical
weight on both objects. Simple enough to read at 120 pixels wide. Single light source from the upper
left with soft shading toward the lower right. Palette limited to: pink #FF6BA8, blue #4DB3E5,
gold #FFC93C, orange #FF8A3D, mint #7FD9A8, ink #1F2138, slate #6B6F8C, cream #F5F2E8, and tints of those.

Strictly no people, no animals, no characters, no faces on the bus, no text, no letters, no numbers,
no number plate, no road, no ground, no shadow under the bus, no sky, no scenery, no gradient
background. Only the two objects on plain white.
```

**Sheet 2: puffs from the exhaust** (optional; the code can draw notes without them)

```text
PAINTING: NOTE PUFFS
Reference: the bus sheet just made
Save as: _art_inbox/bus/sheet-puffs
Shape: landscape 3:2

----- copy everything below this line -----

Using the attached image as the exact style reference (same outline weight, same watercolour
shading), paint three small puffs of soft smoke, each shaped like a musical note: 1. a single eighth
note, 2. two eighth notes joined by a beam, 3. a quarter note. Each puff is fluffy and cloud-like,
pale blue-grey (a light tint of #4DB3E5 mixed with cream #F5F2E8, never pure white), with a thin
dark navy-ink (#1F2138) outline and a small highlight at the upper left. Laid out in a row, three
across, on a perfectly flat pure white background (#FFFFFF), each centred in its third, with wide
white space between them and around the edges. Strictly no text, no letters, no treble clef, no
faces, no gradient background.
```

### 6.6 Cutting

Write a new `tools/cut-bus.py`, modelled on `tools/cut-rig.py`:
- flood the white inwards from the border, and soften the cut edge by 1 px;
- the largest shape is the body, the smallest the wheel (the puffs come from the second sheet);
- crop each with a 4% margin, resize, and save as WebP into `public/sprites/bus/`.

The cream parts are asked to be lightly shaded so the white cut cannot eat into them. That is the lesson from earlier Flow sheets.

---

## 7. Ranking

"3-min share" is my estimate of percentage points added at three minutes, on top of a working Concert.

| Rank | Idea | 3-min share | Tail (5-15 min) | Revenue | Cost (helper-days) | Risk | When |
|---|---|---|---|---|---|---|---|
| 1 | Weather fronts and mutations (4.1) | +2 to +4 | strong | medium | 3.75 | medium | Waves 1 and 2 |
| 2 | Prize path on padlocks, with the Gold Record (section 5) | +1 to +3 | strong | small | 4.25 | low | Wave 1 (the owner's request) |
| 3 | Shiny musicians (4.2) | +1 to +2 | some | small | in W3 | low | Wave 1 |
| 4 | A cliffhanger on every bus (4.5) | +1 to +2 | — | none | in P4 | low | Wave 1 |
| 5 | Guest stars (4.3) | +1 to +3 | strong | small to medium | 2.75 + art | medium | Wave 2 |
| 6 | Crowd requests (4.6) | +1 to +2 | some | none | 1 | low to medium | Next, if players drift |
| 7 | Water paints (4.19) | 0 to +1 | some | medium to high | 1.5 | low | Wave 2 |
| 8 | Three thumbnails and an animated one (4.20) | indirect | — | large after release | 1 | low | Before the Web Fit Test |
| 9 | Granny Cam (4.9) | +0.5 to +1.5 | — | none | 1 + art | low to medium | Next |
| 10 | Drizzle the cloud pet (4.7) | +0.5 to +2 | some | small | 1.5 + art | low | Next (as prize 4 or 6) |
| 11 | Super Splash (4.10) | +1 to +2 | — | none | 1 | medium (a new control) | Test later |
| 12 | Coins that sing (4.11) | 0 to +1 | — | none | 0.5 | low | Any time |
| 13 | The Crowd (4.8) | +0.5 to +1.5 | some | none | 2 | medium | Later |
| 14 | Secret silly band (4.4) | 0 to +0.5 | — | indirect, through spread | 2 | medium | After release |
| 15 | Tour Scrapbook (4.12) | 0 to +0.5 | — | small | 2 | low | After release |
| 16 | Tour Radio and the record shelf (4.13) | 0 | — | small | 1.5 | low | After release |
| 17 | Stamp card and busker of the day (4.14) | 0 | — | medium, through returns | 1 | low to medium | After release |
| 18 | Encore Tour, the prestige loop (4.15) | 0 | long tail | medium to high | 2.5 | medium | After release |
| 19 | Big Gig every fifth town (4.16) | 0 to +0.5 | — | medium | 3 + art | medium to high | After release |
| 20 | Seasonal tours (4.17) | 0 | — | medium | 1.5 per season | low | After release |
| 21 | Share my band (4.18) | 0 | — | small | 2 | medium | Ask Poki first |
| 22 | Bonus Road (4.21) | −1 to +2 | — | small | 2 | high | Only if the bus is where players leave |

The recommended set (section 8) takes ranks 1 to 5 and rank 7, plus the quick wins at ranks 8 and 12. Rank 7 (water paints) beats rank 6 (crowd requests) because it covers monetisation and supplies a prize. Crowd requests are next in line if Concert recordings show players drifting in minutes 1 to 3.

---

## 8. Build right after the Concert: four additions, with tasks

### What to build

- **Wave 1, with the Concert, before its first fit test:**
  - the prize path on padlocks (P1 to P5), with the bus art (A1) and the cliffhanger;
  - the core of the weather: rules, the fronts on screen, and variants including shinies (W1 to W3).
- **Wave 2, after the first Concert playtests are read:**
  - weather in the economy and the rain offer (W4, W5);
  - water paints (C2, C3);
  - guest stars (G0 to G4);
  - the two quick wins: coins that sing (S1) and the three thumbnails (T1, before the Web Fit Test).

**Total:** about 12.75 helper-days, plus 2 days of Opus time in Flow (the bus, the guest stars and the thumbnails).

### Rules for every task

These are the same as the Breakthrough strategy's section 10:
- One helper per task, each in its own worktree.
- `CLAUDE.md` §7.3 holds. No file over 300 lines; `ConcertScene.ts` stays at 250 lines or fewer, so new wiring goes into the existing helper modules.
- Pure logic goes in its own module, with unit tests.
- Everything on screen during play is drawn once (baked), not as a live Graphics object.
- The on-screen word is "blaster", never "gun".
- The five checks pass: `npx tsc --noEmit`, `npx vitest run`, `npx eslint src tests`, `npx prettier --check src tests`, and `npm run build && npm run budget`.
- Browser checks with the sound off, at 1280x720 and at the mobile preset (414x896, with touch), driven by `__concertDebug`. Screenshots go to `reports/<task>-check.png`.
- Never stage `src/ui/FrenzyProgress.ts`.

**Every rewarded placement must:**
- use a gold clapperboard, never green;
- have the standard option beside it, the same size or larger (for a floating offer, simply letting it drift away);
- grant nothing without a video, and one reward per video;
- call `poki.rewardedBreak` in its callback form.

### Wave 1

**P1. A step is a padlock; prizes come in kinds** (Sonnet, 0.75 day)
- **Goal:**
  - The path counts padlocks broken across the whole tour, plus `PATH_HEAD_START`, and gives a Gold Record every `PRIZE_EVERY` steps.
  - Prizes come from `PRIZE_TABLE` (5.2) as one of several kinds: `blaster` (two rungs, both owned, the higher one equipped), `paint`, `granny`, `golden` or `coins`.
  - Each prize also pays `PRIZE_BONUS_S` seconds of income times the rarity, and claiming a prize applies its kind to the save.
- **Files:**
  - `src/scenes/concert/prizePath.ts` and `prizePath.data.ts` (`PRIZES` becomes `PRIZE_TABLE`);
  - `concertState.ts`: a new pure `padlocksBroken(save)`;
  - `src/types/save.ts`: `ownedPaints: string[]` (default `['own']`) and `paint: string` (default `'own'`); missing fields fall back to the defaults, so no migration is needed;
  - new `src/entities/waterParticle/paints.data.ts` (ids and colours only);
  - `concertSim.ts`: pay each prize at its padlock, including the two-rung blaster leap and the average rarity bonus;
  - `tests/unit/prizePath.test.ts` and `tests/unit/concertSim.test.ts`.
- **Acceptance:**
  - A fresh save is at step 1, with one pip filled. The fourth padlock makes prize 1 claimable.
  - Claiming each kind changes exactly the right save fields.
  - In the simulation, prize 1 arrives by 150 s (middling) and 280 s (slow), and prize 2 by 480 s (middling).
  - Every existing B1 target still passes with the prizes paid.
- **Browser:** none.

**P2. The path strip** (Sonnet, 1 day; after P1 and B10)
- **Goal:** sections 5.3 and 5.4. The strip and its states, the comet from the breaking padlock, the pip pop, the mini bus hop, the shake-and-glow ladder, the "1 more" arrow and the climbing `combo` accent.
- **Files:**
  - new `src/scenes/concert/path/PathStrip.ts`;
  - `path/pathStripLayout.ts` (pure: positions held sideways and upright, clear of the HUD's reserved areas);
  - `path/pathStripArt.ts` (drawn once: road, pips, symbols, halo, arrow, and silhouettes made by tinting a picture with Ink);
  - constants in `prizePath.data.ts`;
  - one call from the Concert's HUD module (B10); nothing added to `ConcertScene.ts`.
- **Acceptance:**
  - Layout tests at 1280x720, 1560x720, 720x1280 and 1040x1280: inside the screen, and no overlap with the coin counter, pause button, cage or buy bar.
  - A test that the shake follows `SHAKE_PX`.
  - Drawn-once pictures only.
- **Browser:** a fresh save with `?concert=1`; run `__concertDebug.fullBand()` through four padlocks; screenshots at 0, 3 and 4 of 5, at both sizes.

**P3. The Gold Record reveal** (Sonnet, 1 day; after P1, alongside P2)
- **Goal:** section 5.5.
- **Files:**
  - new `src/scenes/concert/path/GoldRecordReveal.ts`;
  - `path/recordRarity.ts` (pure: the three climbs with a replaceable random source, the scripted first record, the coin multiplier);
  - `path/applyPrize.ts`, which applies each kind:
    - blaster: `showGunReveal` in its short form, then equip it as `PlayEquip.ts` does;
    - granny: add her to `unlockedGrannies`; her entrance plays on the next bus;
    - paint: select it and play the demo;
    - golden: mark the seat gold (W3's field), or pay coins before W3 exists;
    - coins: `CoinPour`;
  - a debug hook `__concertDebug.prize(kind)`;
  - funnel events in `src/systems/funnel.ts`: `prize/<1..10|later>/claimed` and `prize/rarity/<common|rare|epic|legendary>`.
- **Acceptance:**
  - Unit tests for the exact final odds of the three climbs (9.1 / 45.8 / 38.5 / 6.6%; calculated, not sampled), the scripted first record, and each kind applied.
  - The prize shows within 2.4 s of the burst, and a tap after the climb skips straight to it.
- **Browser:** force each kind with the hook, at both sizes. Read the browser's performance panel while it plays (or note the pane's slowed frame rate).

**P4. The road on the bus, and the cliffhanger** (Sonnet, 1 day; after B7 and P1)
- **Goal:** section 5.6, with the bus from section 6.
- **Files:**
  - `src/scenes/concert/TourBus.ts` (from B7);
  - new `src/scenes/concert/bus/busRoadLayout.ts` (pure: stops, pips, records, and how much road the view shows);
  - `bus/BusRig.ts` (the layers of 6.2 and the anchors of 6.3);
  - `bus/Cliffhanger.ts`;
  - the art from section 6 (or B7's stand-in until it is cut).
- **Acceptance:**
  - Layout tests for the road in both orientations.
  - Poki's Inspector shows gameplay stop, then the ad break (from the second bus ride), then start, and never two starts in a row.
  - The overlay lasts at most 2.0 s when there is nothing to open.
- **Browser:** the Garden's third padlock into the Kitchen, at both sizes: once with prize 1 one step away ("1 more" showing), and once with a record waiting to open.

**P5. Grannies come from the path** (Haiku, 0.25 day; after P1)
- **Goal:** with `CONCERT_ENABLED`, a granny joins only through her path prize (Classic Granny and Nana Storm stay free). Star milestones are ignored, and `nextGrannyLine` returns null.
- **Files:** `src/systems/GrannyJoining.ts` and its tests.
- **Acceptance:** unit tests with the flag on and off.

**A1. Bus art** (Opus in Flow, 0.5 day, alongside everything; plus Sonnet, 0.25 day, for `tools/cut-bus.py`)
- **Goal:** the sheets in 6.5, cut by `tools/cut-bus.py` as in 6.6, with the anchors measured into `public/sprites/bus/bus.anchor.json`.
- **Acceptance:**
  - The body and wheel are at their sizes, with no white fringe.
  - The wheel sits exactly over the painted wheels at the anchors.
  - The first download is unchanged: the bus loads on demand, and it goes on the on-demand list in `tools/initial-art.json` if the budget check would otherwise count it.

**W1. Weather rules and the event scheduler** (Sonnet, 0.75 day)
- **Goal:** one big event at a time.
- **Fronts:**
  - The first front is always rain, at `FIRST_FRONT_S` (50 s of play) in a player's first town. After that, one every 80 to 110 s.
  - Which kinds can come depends on the town: rain anywhere; rainbow after 3 minutes of play (15%); heatwave from the Kitchen on (20%); golden hour from the Workshop on (5%).
  - Lengths: rain 18 s, rainbow 12 s, heatwave 15 s, golden hour 10 s.
- **The scheduler** also owns the golden gramophone's slot (B13) and the guest stars' slot (G1):
  - big events start at least 20 s apart;
  - no heatwave while a thief, Dry-ling or Sir Blowdry is on stage;
  - a later event waits rather than overlapping.
- **Files:** new `src/scenes/concert/events/weatherRules.ts`, `events/weather.data.ts`, `events/eventConductor.ts`, and tests.
- **Acceptance:** tests that:
  - the first front is rain at 50 s;
  - no two big events overlap in a 30-minute schedule with a fixed random seed;
  - the gaps hold;
  - no heatwave comes while a menace is on.

**W2. Fronts on screen** (Sonnet, 1 day; after W1)
- **Goal:** what 4.1 describes.
  - **Rain:** reusable pre-drawn streaks (at most 60, or 24 on `LOW_POWER`), a pre-drawn sky tint across the top, and the colour opening across the backdrop through `ColourBloom` for as long as the front lasts.
  - **Rainbow:** a pre-drawn arc over the stage.
  - **Heatwave:** a pre-drawn orange glow at the edges, and one Dry-ling.
  - **Golden hour:** a warm tint.
- **Effects,** through the existing scales: rain makes instruments fill 1.5 times faster; a heatwave makes them wind down 1.4 times faster; golden hour doubles coins.
- **Debug hook:** `__concertDebug.weather(kind)`.
- **Files:** new `src/scenes/concert/events/WeatherFront.ts` and `events/weatherArt.ts`, wired in through `concertFrame.ts`.
- **Acceptance:** drawn-once pictures only; the fill and wind-down scales unit-tested where the logic is pure.
- **Browser:** each front at both sizes, with screenshots; the frame time with rain on, read in the browser pane (noting its slowed frame rate).

**W3. Musician variants** (Sonnet, 1 day; after W1 and B4)
- **Goal:**
  - **Shiny:** one purchase in 12, with the first guaranteed by a player's sixth purchase.
  - **Wet:** a 50% chance for a musician that reaches full speed in rain.
  - **Rainbow:** every musician at full speed under a rainbow.
  - **Gold:** one random musician during golden hour, plus the prize-4 seat.
  - Multipliers are 2 / 2 / 3 / 5. A musician keeps only its best variant.
  - Shown by redrawing the blades and backing disc in the variant's colours (`spinnerArt.ts`), a 22 px badge, and a burst of stars when it happens. Saved per seat.
- **Files:**
  - new `src/scenes/concert/variants/variantRules.ts`, `variants/variant.data.ts` and `variants/variantArt.ts`;
  - `src/types/save.ts`: `concert[place].variants?: Record<number, string>`;
  - `concertBand.ts`: purchases roll for a shiny.
- **Acceptance:** tests, with a fixed random seed, for the chances, the guarantee, the best-variant rule, the multipliers and saving and loading.
- **Browser:** a shiny purchase and a Wet musician, at both sizes.

### Wave 2

**W4. Weather and variants in the economy** (Sonnet, 0.5 day; after W3)
- **Goal:**
  - `incomePerSecond` includes the band's variant multipliers.
  - `concertSim.ts` plays fronts and variants. A middling player's average multiplier should be near 1.25 by minute 6.
  - Every B1 target passes. If "the bank is never more than twice the dearest item" fails, raise the seat and blaster waits by one constant, never by hand-picked prices.
- **Funnel:** `weather/<rain|rainbow|heat|gold>/start` and `variant/<shiny|wet|rainbow|gold>/first`.
- **Files:** `concertEconomy.ts`, `concertSim.ts`, `concertEconomy.data.ts`, `src/systems/funnel.ts`, and tests.
- **Acceptance:** the simulation tests pass with variants on.

**W5. Call the rain** (Sonnet, 0.5 day; after W2 and B13)
- **Goal:**
  - When no event is on and the band has at least four musicians, a gold rain cloud drifts across the top of the screen for 10 s, at most every 3 minutes.
  - Tapped, it offers a gold clapperboard (a video brings 18 seconds of rain) beside a white close button of the same size.
  - Ignored, it drifts away.
- **Files:** new `src/scenes/concert/events/RainOffer.ts`, its timing in `eventConductor.ts`, reusing the patterns in `src/ui/gunTrial.ts`.
- **Acceptance:** timing tests; the Inspector shows the rewarded break; nothing happens without a video.

**C2. Paints in the water** (Sonnet, 0.75 day; after P1)
- **Goal:** the chosen paint colours the jet, the splashes and the muzzle flash.
  - Rainbow cycles through the five hero colours along the stream and over time.
  - Gold, bubblegum pink and mint are single colours.
  - Galaxy is deep blue with star sparkles.
  - The jet's white core stays in every paint.
- **Files:** `src/entities/waterParticle/paints.data.ts` (colours), new `paintLook.ts` (pure: the colour at a point and a moment), `WaterJet.ts`, `jetLook.ts` and `splashVFX.ts`.
- **Acceptance:** tests for `paintLook`; one drawn-once texture set per paint only.
- **Browser:** each paint in the Garden, at both sizes.

**C3. Choosing and unlocking paints** (Sonnet, 0.75 day; after C2)
- **Goal:** a row of six swatches, each at least 112 px, in the pause menu.
  - Owned paints are tapped to use.
  - Rainbow and gold show the path's record symbol (they are prizes 2 and 7).
  - The other three show a gold clapperboard: one video, one paint, kept for good.
- **Files:** new `src/ui/PaintPicker.ts` and `src/scenes/concert/paintRules.ts` (pure), and one call in `src/scenes/PauseScene.ts`. Funnel: `paint/<id>/video`.
- **Acceptance:** tests for the rules; the Inspector shows the rewarded break; nothing without a video.

**G0. Guest star art** (Opus in Flow, 0.5 day, alongside other tasks)
- **Goal:** the two sheets in Appendix A, added to `tools/visitor-sheets.json` (with `dilate` 3) and cut with `npm run visitors -- --only sheet-guests-1` and `-2`.
- **Acceptance:** twelve pictures, with no white fringe and no pale fur lost to the cut.

**G1. Guest rules** (Sonnet, 0.5 day; after W1)
- **Goal:**
  - The twelve guests (id, name, instrument, and the towns they may visit), with unseen guests first.
  - Through the scheduler: the first at 200 s of play, then one every 160 to 220 s.
  - A 6-second window to book: 1 s of water or three taps.
  - A 15-second solo at 3x coins.
  - A signed photo recorded in the save (`guestsMet`).
- **Files:** new `src/scenes/concert/guests/guestRules.ts` and `guests/guests.data.ts`, `src/types/save.ts`, and tests.
- **Acceptance:** tests for the schedule, the booking and the save.

**G2. A guest on stage** (Sonnet, 1 day; after G0 and G1)
- **Goal:**
  - The guest arrives under a pre-drawn spotlight beam, on the side of the stage away from the cage, with a drum roll.
  - The aim locks onto it as it does onto a treat (`pickAimLock`, within 110 px).
  - Once booked, the stage lights turn gold, the guest bounces on its solo's notes and coins burst out. At the end it bows, and its photo (its picture in a white frame with a gold star) flies to the pause button.
  - Not booked within 6 s, it shrugs and leaves.
- **Files:** new `src/scenes/concert/guests/GuestStar.ts` and `guests/guestArt.ts`, wired in through `concertFrame.ts`.
- **Browser:** one booked and one unbooked guest, at both sizes.

**G3. Guest solos** (Sonnet, 1 day; after G1; Opus reviews the sound)
- **Goal:** each guest's solo is Granny's theme (`src/audio/scores/theme.ts`) in the current band's key and time signature (using the music-theory helpers), played on the guest's instrument, with the band about 3 dB quieter underneath. The instruments:
  - French horn for the yeti and the moose;
  - trumpet for the elephant;
  - `syn_organ` for the whale;
  - violin for the hippo;
  - trombone for the giraffe;
  - `syn_pluck` for the capybara;
  - the drum kit for the snail;
  - `syn_cowbell` for the kangaroo;
  - tuba for the walrus;
  - `syn_theremin` for the alien;
  - `syn_keys_fm` with `syn_zap` for the sloth.
- **Files:**
  - new `src/audio/orchestra/guestSolo.ts` (pure: the solo's notes);
  - an `AudioOrchestra` method that plays a line on an instrument for a set number of steps. If a temporary seat in the band is not possible, schedule the solo note by note on the step clock instead;
  - loudness read offline, in the style of `__renderBands`.
- **Acceptance:** tests that every note of every solo is in the band's scale, in every key and time signature; in the offline render, the peak stays under 1 and the solo sits within the band's loudness range.

**G4. Encore by video, and the funnel** (Haiku, 0.25 day; after G2)
- **Goal:**
  - In the last 5 s of a solo, a gold clapperboard "Encore" appears beside the guest. Ignoring it is the standard option.
  - A video keeps the guest for 15 s more, once per guest.
  - Funnel: `guest/<id>/booked` and `guest/encore/watched`.
- **Acceptance:** tests; the Inspector shows the rewarded break.

### The quick wins

**S1. Coins that sing** (Sonnet, 0.5 day; any time after B3)
- **Goal:** section 4.11.
  - Each coin that lands in the counter plays the next note up the band's scale, in its key.
  - The ladder starts again after 1.5 s without a coin. At most one note every 0.25 s.
  - A purchase plays the `full` accent; a broken padlock plays the `combo` accent at level 5.
- **Files:**
  - `src/scenes/concert/ConcertBank.ts` (one call);
  - new `src/audio/orchestra/coinLadder.ts` (pure: the next scale step, the restart and the rate limit);
  - a small `AudioOrchestra` method that plays one scale step on the palette's `chime` role, the way `accent` does.
- **Acceptance:** tests that the ladder stays in key in every score, restarts after the pause and never exceeds the rate limit.

**T1. Three thumbnails** (Opus in Flow, 1 day; before the Web Fit Test)
- **Goal:**
  - Paint Appendix B's three thumbnails.
  - Upload A in Poki's Settings in place of the current square draft, and keep B and C for Poki's thumbnail A/B test during Soft Release.
  - Capture the five-second animated thumbnail from the game.
- **Acceptance:** the owner picks which one goes up first.

### Order and parallel lanes

```
Wave 1 (alongside the Concert's integration, before its first fit test)
Day 1   Lane 1: P1             Lane 2: W1             Lane 3: cut-bus.py      Lead: A1 bus art in Flow
Day 2   Lane 1: P2             Lane 2: P3             Lane 3: W2              Lead: review P1's prize times
Day 3   Lane 1: P4 (after B7)  Lane 2: W3 (after B4)  Lane 3: P5              Lead: integration, browser pass
Wave 2 (after the first Concert playtests are read)
Day 4   Lane 1: W4             Lane 2: C2             Lane 3: G1              Lead: G0 guest art in Flow
Day 5   Lane 1: W5 (after B13) Lane 2: C3             Lane 3: G2              Lane 4: G3
Day 6   Lane 1: G4             Lane 2: S1             Lead: T1 thumbnails, integration, browser pass at both sizes, build, playtests
```

**Review gates (Opus):**
- P1's prize times checked against the simulation before P2 and P3 start;
- the variant chances and multipliers reviewed before W4;
- G3's solos listened to offline. The owner's ear is the judge, and nobody has heard them yet;
- the whole Garden-to-Kitchen stretch played in the browser at both sizes before any upload.

---

## 9. How to read the results

**Playtests are qualitative** (the owner's rule). Read each player's data file, and watch the frames for five things:
1. **The first rain, at 50 s.** Do players keep spraying, or stop to watch and then leave?
2. **The first bus ride.** Is "1 more" on screen, and do they carry on into the Kitchen?
3. **The Gold Record.** Do they tap it? Does anyone leave while it plays?
4. **Guest stars.** Are they booked or ignored?
5. **The cliffhanger.** Does the sad caged bandleader appear in the frames just before players carry on?

**Game Events, per version and device:**
- `prize/1/claimed`, as a share of plays. On the Breakthrough's passing curve, about 42% of plays last past 2 min 17 s. Under 30% means the first prize is too far away: set `PATH_HEAD_START` to 2.
- Players carrying on across the first bus: `concert/kitchen/start` divided by `leader/rescued`. Today's best was 65%; the mark is 75%.
- `weather/rain/start`, which should be close to the share of plays still running at 50 s.
- `variant/shiny/first`.
- `guest/<id>/booked`, divided by guest appearances. The mark is half.
- Rewarded videos watched per play.

**Fit test:** Poki's bar, plus the Breakthrough's own marks (at most 35% of players gone within the first minute, at least 12% past five minutes). With these additions, aim for at least 15% past five minutes.

---

## 10. Ideas that look big but are traps here

- **Breeding or fusing musicians,** the core of My Singing Monsters. Every pair needs a new painted character, and the art bill never ends.
- **Trading, gifting, guilds, leaderboards and friend lists.** They need a server, and Poki blocks requests to other servers.
- **A separate compose or mix mode.** The owner removed Jam mode ("unnecessary and too complicated and not fun"). Incredibox works because composing is the whole game. Keep composing inside the Concert: the band you build is the song (4.13).
- **Wheels, reels and "spin to win".** Vampire Survivors' slot-machine chest is effective, and its designer came from gambling software. But Poki rejects gambling content, and the players are children. The Gold Record climbs; it never spins a reel.
- **A horror twist.** Sprunki's hidden horror mode is what made it spread, but it does not fit Poki's wholesome standard. A silly secret (4.4) borrows the same idea without the fear.
- **Selling currency.** Poki forbids it.
- **A daily calendar that punishes a missed day.** The owner removed the daily gift, and losing a streak is a punishment. If anything, stamps for any day played (4.14), later.
- **More worlds.** The Breakthrough's rule stands: today only 2% of players see a fourth place.
- **Share buttons to other sites.** Poki forbids links that leave its site. Only a poki.com link (4.18) is possible, and Poki should be asked first.

---

## 11. Honest odds and what would change my mind

- **Odds.** The Breakthrough put the Concert at about 25% at its first fit test, and 35 to 40% within two weeks. My estimates:
  - with Wave 1 (the path on padlocks with the cliffhanger, plus weather with variants): about 30% at the first test;
  - with both waves: 45 to 55% within two weeks.

  The gain is mostly in minutes 3 to 15, which is where the 16% who must stay past five minutes come from. This is judgement drawn from the precedents in section 3, not a measurement, and nothing here has been played.
- **Revenue.** Wave 2 adds three opt-in videos that do not shorten play: call the rain, paints, and guest encores. That is roughly one more rewarded video per five minutes of play, for the players who want them.
- **What would change my mind:**
  - If Concert recordings show strangers leaving in the first minute, none of this matters. Fix the first minute (Phase A and B14) before adding anything.
  - If players stop at the first rain and leave, the weather is clutter. Make it rain only, shorter, and move the first front to after the second padlock.
  - If players leave during the Gold Record, it is a stopping point. Shrink it to a one-second pop inside the strip.
  - If `prize/1/claimed` is under 30% of plays, set `PATH_HEAD_START` to 2.
  - If guest stars are ignored, they are not readable. Send the painted pointing hand to the first one.
  - If none of it moves the share of players past five minutes, the problem is the Concert's own pacing in minutes 2 to 6 (B1's waits), not a lack of surprise.

---

## Appendix A. Guest stars (two sheets)

```text
PAINTING: GUEST STARS, SHEET 1
Reference: the first bandleader sheet (in Flow's picker, or upload _art_inbox/bandleaders/sheet-1.jpg)
Save as: _art_inbox/visitors/sheet-guests-1
Shape: landscape, 3 across by 2 down

----- copy everything below this line -----

Using the attached image as the exact style reference (same thick, fully closed dark navy-ink
outlines of identical weight, same soft watercolour shading, same chunky, friendly, slightly
exaggerated round shapes and the same level of detail), paint a sheet of six cheerful animal
musicians laid out in a 3 by 2 grid (three across, two down) on a perfectly flat pure white
background (#FFFFFF). Each sits in its own cell, centred, filling about 80% of its cell, with wide
empty white space between them and around the edges. Nothing touches or overlaps anything else or
the edge of the image. Exactly six characters. Each is a show-off star musician: a big happy
expression, mid-performance, full body.

Style: hand-painted watercolour with thick, fully closed dark navy-ink (#1F2138) outlines of
identical weight on every character. Simple enough to read at 100 pixels wide. Single light source
from the upper left with soft shading toward the lower right. Palette limited to: pink #FF6BA8,
blue #4DB3E5, gold #FFC93C, orange #FF8A3D, mint #7FD9A8, ink #1F2138, slate #6B6F8C, cream #F5F2E8,
and tints of those. Shade every pale part (white fur, cream, tutus) with cream or pale blue-grey so
nothing is pure white.

Strictly no people, no text, no letters, no numbers, no weapons, nothing scary, no floor, no cast
shadows, no gradient background. Only the six characters on plain white.

The six, reading left to right, top row first:
1. A shaggy yeti with pale blue-grey fur and a striped woolly scarf, blowing a very long wooden
   alphorn that curls up at the end.
2. A grey elephant in a little red waistcoat, playing a shiny golden trumpet held in its curled trunk.
3. A relaxed sloth DJ in big pink headphones, one long claw spinning a record on a small turntable.
4. A small round blue whale in a bow tie, sitting at a tiny pipe organ, a little fountain of water
   from its blowhole.
5. A hippo in a pink tutu on tiptoe, playing a tiny violin.
6. A giraffe in a beret, playing a slide trombone stretched out to its full length.
```

```text
PAINTING: GUEST STARS, SHEET 2
Reference: sheet-guests-1 (just made)
Save as: _art_inbox/visitors/sheet-guests-2
Shape: landscape, 3 across by 2 down

----- copy everything below this line -----

[The same opening, style and "strictly" paragraphs as sheet 1, then:]

The six, reading left to right, top row first:
1. A capybara with a flower on its head, eyes half closed, strumming a ukulele.
2. A snail in sunglasses at a tiny drum kit, a gold star painted on its shell.
3. A kangaroo holding drumsticks, three cowbells peeking out of its pouch.
4. A moose blowing into a golden French horn whose curls match its antlers.
5. A walrus in a little sailor hat, cheeks puffed, playing a big golden tuba.
6. A little green alien in a round flying saucer, plucking a harp whose strings are beams of soft light.
```

## Appendix B. Three thumbnails

Follow Poki's guide:
- square, at least 628 px (make it at 2048), filling the whole frame;
- no text;
- one clear hero, the game's real characters, and a sense of motion;
- no large areas close to Poki's background teal (#83FFE7), so a warm sunset-pink and gold sky.

Make three, and keep the one that wins Poki's thumbnail A/B test during Soft Release:
- **A, "The Splash"** (start here). References: `_art_inbox/loading/ref_granny.png` and the bandleader sheet. Granny, large in the left half, seen from the knees up, laughing with her mouth open and her eyes sparkling. She fires a chunky toy water blaster in a huge glossy arc of rainbow-tinted water across the picture. It splashes over the frog playing the flute and the cat playing the saxophone, both in full colour, with gold coins and music notes bursting out. The far right edge is still a soft grey pencil sketch of the fence: the water is bringing the colour back. Big, simple shapes that read at 200 pixels.
- **B, "The Band":** the frog, the cat, the monkey and the flamingo playing in full colour around a cheering Granny, with notes and coins in the air.
- **C, "On Tour":** the open-top bus from section 6, with the band waving from the top deck, Granny at the wheel, and notes puffing from the exhaust along a rainbow road.

**The animated thumbnail:** five seconds captured from the game. A grey pencil fence, the water sweeps across, the instruments burst into colour one by one, then Splash Frenzy and gold coins. The format is set in Poki's "Your game page" guide.

---

## Sources

**Games:**
- My Singing Monsters: [Wikipedia](https://en.wikipedia.org/wiki/My_Singing_Monsters) ("each new Monster adds a line to the island's song"; collaborations); [Canadian SME, 1 May 2026](https://canadiansme.ca/from-players-to-co-creators-how-big-blue-bubble-built-a-150m-user-ecosystem/) (more than 150 million players; players stream the music while studying); [Big Blue Bubble support, Wublin Island](https://bigbluebubblesupport.helpshift.com/hc/en/4-my-singing-monsters/faq/245-how-do-i-get-monsters-on-wublin-island).
- Grow a Garden: [PCGamesN, player count](https://www.pcgamesn.com/roblox/grow-a-garden-player-count); [Insider Gaming, record](https://insider-gaming.com/roblox-grow-a-garden-shatters-all-time-player-record-for-second-week-in-a-row/); [Sportskeeda, Wet crops](https://www.sportskeeda.com/roblox-news/how-get-wet-crops-grow-garden); [Gamezebo, restocks](https://www.gamezebo.com/walkthroughs/grow-a-garden-stock/).
- Steal a Brainrot: [PocketGamer.biz, first past 25 million](https://www.pocketgamer.biz/robloxs-steal-a-brainrot-becomes-first-game-to-surpass-25m-concurrent-players); [PC Gamer](https://www.pcgamer.com/games/sim/one-of-robloxs-biggest-experiences-right-now-is-a-bizarre-italian-brainrot-character-stealing-simulator-and-lord-help-me-i-now-understand-why-its-so-popular).
- Brawl Stars Starr Drops: [Sportskeeda, drop rates](https://sportskeeda.com/esports/starr-drop-rates-brawl-stars-explained); [ClutchPoints](https://clutchpoints.com/gaming/brawl-stars-starr-drops-explained).
- Archero and Habby: [Game Developer, Archero progression](https://gamedeveloper.com/design/finding-the-fun-archero-part-2---progression); [Mobilegamer.biz, Habby's design](https://mobilegamer.biz/the-design-secrets-powering-habbys-hit-machine/); [Deconstructor of Fun, Habby](https://www.deconstructoroffun.com/blog/2025/7/31/habbys-hybridcasual-empire-the-template-that-built-a-powerhouse).
- Peggle: [Gamezebo, Extreme Fever](https://www.gamezebo.com/news/peggle-how-a-spark-started-a-fever/); [Audiokinetic, peg hits and the music system](https://blog.audiokinetic.com/en/peggle-blast-peg-hits-and-the-music-system).
- Vampire Survivors: [The Conversation](https://theconversation.com/vampire-survivors-how-developers-used-gambling-psychology-to-create-a-bafta-winning-game-203613).
- Monkey Mart and Tiny Fishing on Poki: [Monkey Mart](https://poki.com/en/g/monkey-mart) (4.6 from 3,831,276 votes, hats, daily quests, sleepy helpers); [Tiny Fishing](https://poki.com/en/g/tiny-fishing).
- Incredibox: [Wikipedia](https://en.wikipedia.org/wiki/Incredibox); [FAQ](https://www.incredibox.com/info/faq); [press page](https://www.incredibox.com/info/press) (106 million web players).
- Sprunki and Crazy Cattle 3D: [Know Your Meme, Sprunki](https://knowyourmeme.com/memes/subcultures/sprunki); [Know Your Meme, Crazy Cattle 3D](https://knowyourmeme.com/memes/subcultures/crazy-cattle-3d).
- Wordle: [Wikipedia](https://en.wikipedia.org/wiki/Wordle); [NPR](https://www.npr.org/2022/01/14/1072980440/a-simple-word-game-is-the-newest-social-media-phenomenon).
- Idle games: [Game Developer, The Math of Idle Games part III](https://gamedeveloper.com/design/the-math-of-idle-games-part-iii); [Cookie Clicker wiki, Golden Cookie](https://cookieclicker.fandom.com/wiki/Golden_Cookie); [GameAnalytics, idle benchmarks](https://www.gameanalytics.com/blog/how-to-keep-players-engaged-and-coming-back-to-your-idle-game) (D1 of the top 10% at 45.55%, sessions of about 7 minutes).
- Crossy Road: [Unity blog](https://blog.unity.com/community/crossy-road-and-unity-ads); [PocketGamer.biz](https://www.pocketgamer.biz/crossy-road-rakes-in-1-million-with-unity-video-ads).
- Streaks and progress: [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit); [Deconstructor of Fun, win streaks](https://www.deconstructoroffun.com/blog/2024/8/5/win-streak-the-gift-that-keeps-on-giving); [Nunes and Drèze, The Endowed Progress Effect (2006)](https://msbfile03.usc.edu/digitalmeasures/jnunes/intellcont/Endowed%20Progress%20Effect-1.pdf).

**Poki:**
- [Thumbnail guide](https://developers.poki.com/guide/thumbnail) ("the single most important factor for click-through rate"; players prefer thumbnails without text; at least 628 px; background #83FFE7; an animated thumbnail is required before global release; thumbnails can be changed freely during development).
- [Web Fit Test](https://sdk.poki.com/web-fit-test) (click-through rate, time on page, conversion to the first `gameplayStart`).
- [What makes a high-quality browser game](https://poki.com/blog/what-makes-high-quality-browser-game) (bright, colourful art; rewarded videos for customisation; Stickman Hook's loading time).
- [State of Web Gaming Report 2026](https://poki.com/blog/state-of-web-gaming-report-2026) (11 to 20 minute sessions across two or three games; 37% play several times a day; 51% have played a game that riffs on a meme).
- [Engagement guide](https://developers.poki.com/guide/engagement).
- [SDK for Cocos](https://developers.poki.com/guide/sdk-cocos) (`shareableURL`, `getURLParam`).
- [Requirements](https://sdk.poki.com/new-requirements) (no outgoing links).
- [Popular games, 18 December 2026](https://poki.com/en/popular-games).
- [2025 at Poki](https://poki.com/blog/2025-at-poki-a-year-in-review).

**In this repo:**
- `reports/Breakthrough strategy.md`, `reports/Success plan 2026-12-18.md`, `reports/Video review 2026-12-18.md`;
- `research_notes/Granny Spin Splash retention levers/`;
- `src/scenes/concert/` (`concertSim.ts`, `concertEconomy.data.ts`, `prizePath.ts`, `prizePath.data.ts`, `concertRules.ts`, `concertState.ts`);
- `reports/lane-b3-check.png`;
- `_art_inbox/bandleaders/contact.png` (the 25 bandleaders, the Dry-lings and the chest);
- `_art_inbox/_prompts/` (the house format for prompts).
