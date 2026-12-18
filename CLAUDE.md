# Granny's Spin Splash — Poki Edition

**Status (2026-11-27, end of day):** Playable build with **six worlds** (Garden, Workshop, Kitchen, Funfair, Disco and, new today, the Pirate Ship), **twenty-four guns** and **five grannies**. The **"Granny's Grand Tour" transformation** is largely built: the orchestra on real instruments, a ladder of eight gigs per venue, one coin currency, and a band for each venue (Garden chamber orchestra, Kitchen jazz combo, Workshop garage rock, Funfair brass band, Disco funk band and the Pirate Ship's sea-shanty band, each in its own room with its own fanfare and chimes). **Built on 2026-11-26** after his play-test (commits `b3aa058` to `4b4cd4e`): magnetic aim and faster water, a venue strip on Home, a painted instrument on every spinner (36 pictures), the reward loop (every spinning instrument throws coins, a groove multiplier you can lose, stars from the coin total, a three-beat results screen, a "saving for" strip on Home), a note fountain and gun upgrade levels. **Built on 2026-11-27 morning** after his play-test ("where's the jeopardy… can you lose?", "the end just suddenly finishes"; commits `ceda261` to `9d9fed9`): painted **visitors** from a venue's first gig (coin thieves that steal from the gig total, blockers that silence two or three instruments, treats; 24 of them now), higher star targets (a gig under one star is not passed: "Almost!" and TRY AGAIN), the **Big Finish**, a rebuilt results screen ("Double coins" removed), a band **count-in** after which the water fires by itself, **Jam mode**, balance read with a bot, and the gun ladder with its reveal (a short product film on purchase, or SEE IT BLAST for a gun not yet owned). **Built later the same day** after the owner played and after he watched children on a trackpad (commits `4d44943` to `98e5ac0`): the six starter guns repainted as one sheet and the white cut out of enclosed gaps in every gun, **free aim with a soft snap** and then an aim clamped into the band (§6.2), a reticle and landing splash for free aim, Space no longer switching the water off, big on-wall messages shown one at a time, and **gigs that are buttons** (Home's gig card and the results screen) with PLAY steering to a gig that still has stars to win. **Built last** (commits `fe598f1` to `150dccd`): **world six, the Pirate Ship** (opens at 110 stars; eight gigs, a rolling deck from gig 4, a sea-shanty band in D minor at 104 BPM, six painted pirate visitors, his painted deck), **six Mythic guns** (19 to 24; past MEGA CANNON each gun costs and pays 25% more than the last), **granny talents** with three new grannies (Nana Joy painted and switched on in `150dccd`; Nani Priya painted and switched on after it, in the working tree and not yet committed when this was written; Grandma Mei written but not painted) and grannies that **join at star milestones instead of costing coins**, and "The Squirt Sister" renamed **Nana Storm**. The wake/sleep framing is gone: the goal is to **keep the band playing**. **Confirmed by the owner:** he and his seven-year-old son played builds from earlier on 2026-11-27; the son reached gun 17 in about two hours and, in the owner's words, "has enjoyed every minute because he's able to get new guns quite frequently, so I wouldn't want to slow that down", so the fast gun pace stays (§14); the owner's reports from that play (the aim, navigation, overlapping text, white edges on guns) are what the commits from `4d44943` to `98e5ac0` answer. **Not confirmed:** nothing from `fe598f1` onward (the Pirate Ship and its music, the Mythic guns, granny talents, Nana Joy, Nani Priya, the pirate visitors) has been played or heard by him; the fixes in `4d44943` to `98e5ac0` and the rest of the 2026-11-27 batch were checked on screen by Claude with the sound off and are not recorded as confirmed by him; the 2026-11-26 audio changes (rooms, per-band set pieces, the reworked Workshop) are unheard. **Balance** is bot-measured only: the five original worlds were measured before free aim, the aim clamp and granny talents existed (the starting granny's "Steady hands" makes everything slightly easier), and the Pirate Ship was measured once (its first two gigs sit on the edge of three stars). The bot also under-estimates a real child's income: in its economy a child-speed player cannot afford the expected guns from the Funfair on, yet the owner's son reached gun 17 in two hours (`docs/REWARD_LOOP.md`). **Open:** Grandma Mei is not painted; Jam mode does not apply talents; the "Big tank" talent does almost nothing because every tank already outlasts a gig (a swap was offered, no answer yet); the Disco mirror-ball spinner still looks like a grey checkered disc; worlds seven to ten (Jungle, Castle, Beach, Space) are planned, not built (§14). **Before Poki submission:** a rewarded-ad placement to replace "Double coins" has to be designed; `ADS_ENABLED` is still `false`; the two test links (`?venue=&gig=` and `?jam=`) must be removed and the studio name chosen. Not yet submitted to Poki — see `BACKLOG.md` for live status and submission blockers.
**Update 2026-11-30 (session following `docs/NEXT_SESSION_BRIEF.md`; details in `BACKLOG.md`):** there are now **thirty-two guns**. Guns 25 to 31 were designed by the owner's seven-year-old son (Snake, Chicken Egg, Pineapple, Peacock, Hover Suck, Crystal and Stretch Blue Blasters), and the **Macaron Blaster**, painted faithfully from his drawing, is the most powerful gun: it is always the last on the ladder (`LAST_GUN` in `gun.data.ts`) and alone in a sixth rarity, **ultimate** (Mint Green). No "Designed by" line (owner's decision). Also built: the Golden Spinner takes the aim like a visitor, with a gold ring, and a treat within 110 px of the pointer takes the aim before an instrument (`pickAimLock` in `src/utils/shotLock.ts`); leftover white was cut out of 13 visitor pictures (`holes` seeds in `tools/visitor-sheets.json`; the slicer has `--only <sheet>`). **Grannies (Job 1, same day):** there are **six** (Grandma Mei is painted and in the game; the lines below that say she is not are out of date). A granny who joins takes the results screen's "what next" slot with a USE HER button that plays her **entrance** (`src/ui/GrannyEntrance.ts`, `src/ui/entrance/`); on Home a tap on Granny opens a **picker** of all six (`src/ui/GrannyPicker.ts`), with a NEW badge after a join and the next granny named under her; Jam mode applies talents; Nana Storm's talent is now **Downpour** (instruments spin up 15% faster), replacing "Big tank". **Star guidance (Job 2, same day):** `recommendedStop` in `Progress.ts` looks across every open world (an unplayed gig where the player is, else the gig with the fewest stars anywhere, earliest world first); Home's PLAY and the results screen's main button follow it ("GARDEN · GIG 3", "7 more stars open the Pirate Ship. 2 to win here."), and world tiles show a tick, a gold dot or "7 more". This supersedes the per-world steering described in §4 "Picking a gig". **Screen shape (Job 3 step 1, same day):** screens are still designed in a 1280x720 box, always centred, but on a screen wider than 16:9 the view grows to as much as 1560 logical px so a phone held sideways is filled (`src/utils/view.ts`: use `view.left` / `view.right` for anything pinned to an edge, `COVER_WIDTH` for full-screen fills; `GAME_WIDTH` means the design box). §3 rule 1's "16:9 only" is superseded. **Upright play (steps 2 and 3, same day) is on for everyone:** a screen taller than wide gets a 720-wide view, 1280 to 1560 tall, about the same centre (`view.top` / `view.bottom`, `PORTRAIT_ENABLED = true` in `src/config.ts`), and the "turn your phone" gate is gone from `index.html`. Every screen has an upright layout in a pure, unit-tested module (`gigLayout.ts`, `homeLayout.ts`, `portraitResultsFrame`, `grannyPickerLayout.ts`, `shopLayout.ts`, `tourLayout.ts`); the results screen and the gun reveal are the sideways design shown smaller by the scene's camera (`setSceneCameraFit`, `ui/reveal/revealCamera.ts`); six tall backdrops (`<id>_bg_tall.webp`) load in place of the wide ones. Turning the phone re-lays a menu screen and restarts a gig from its count-in. **Upright measured harder with the bot** (Garden: child 1.31 stars against 1.63 sideways, keen 2.03 against 2.44), so, on the owner's word ("Yes, match them"), **every star target is 0.75 of the sideways one when the phone is upright** (`UPRIGHT_TARGET_SCALE` in `src/entities/world/starTargets.ts`, where the star targets now live; Garden upright then reads child 1.55, keen 2.39; `docs/REWARD_LOOP.md`). The Shop's swirl frame has a tall painting for upright phones (`title_flourish_tall.webp`, cut by `tools/cut-frame.py`). Seen by Claude in the browser pane at phone sizes with the sound off, never on a real phone. **World art loads on demand (Job 4's first step, same day):** start-up loads every world's small picture (`<id>_thumb.webp`, `npm run thumbs`) and only the backdrop and visitors of the world the player lands in; the rest are fetched when their world is opened (`worldBackgrounds.ts`, `visitorArtLoader.ts`; `tools/initial-art.json` tells the size checks what counts). Initial download 6.22 MB, 1.78 MB under the cap. **World seven, the Jungle (same day):** opens at 130 stars, a percussion ensemble in A major at 112 BPM (`scores/jungle.ts`), six painted visitors (`visitor.jungle.data.ts`), the owner's wide and tall backdrops; there are now **seven worlds and thirty visitors**, and the lines below that say six and twenty-four are out of date. None of this has been played by the owner.
**Update 2026-12-04 (overnight run; details in `BACKLOG.md`):** the art queue is now run by Claude in the owner's Google Flow project (his request: "I don't have time to do this"), and **all twenty-five worlds are built**: the Castle (150 stars; `scores/castle.ts`, `visitor.castle.data.ts`) and then seventeen more from the Beach (170) to the Mountains (490), 20 stars apart. From world nine a world is **one row** in `src/entities/world/laterWorlds.data.ts` plus six ids in `src/entities/visitor/visitor.later.ids.ts` (shared sizes and behaviour in `visitor.later.data.ts`, one stand-in per kind in `genericDrawings.ts`), a score in `src/audio/scores/<id>.ts` (all written for recorded instruments, no new download) and its art (`npm run backdrops -- <id>`, `npm run visitors -- --only sheet-<id>`). There are **138 visitors**. Lines below that say six, seven or eight worlds, or twenty-four, thirty or thirty-six visitors, are out of date. The owner has not looked at any Flow-made picture, nor played or heard any world from the Castle on.
**Update 2026-12-05, later (music and the light show):** the first five bands (Garden, Workshop, Kitchen, Funfair, Disco) were **enhanced, not replaced**, on the owner's word: countermelodies, a walking bass, guide tones, twin-lead harmony, richer chords, and the Funfair's own Splash Frenzy (`docs/BANDS.md`). **The light show** (`src/scenes/game/LightShow.ts`, `lightShowRules.ts`) makes the music visible so a gig reads with the sound off: an instrument at full speed stands in a turning golden halo that swells on the beat, a quiet one is dimmer than before (`sleepBrightness` 0.56), Granny bobs to the beat (`Granny.setBeatBob`), the screen's edges glow in the venue's colour with the band's energy, an instrument reaching full speed throws a ring, and when the band is nearly full (the 80% mark) the instruments still missing are ringed in Mint Green. It keeps the beat from the orchestra, or from the score's tempo when no sound is running. It runs in gigs and in Jam mode. This relaxes §5.6's "never animate more than 3 things simultaneously" and §5.7's stillness for the halos and the glow only (the backdrop itself still never moves). Seen by Claude sideways and upright with the sound off; nothing here has been heard, seen or played by the owner.
**Update 2026-12-05 (the guns; details in `docs/REWARD_LOOP.md`):** there are now **eighty guns**. The forty-eight themed blasters of gun sheets 5 to 12 (Banana Blaster to OMEGA SOAKER) were painted by Claude in Flow, cut by `npm run guns` and sit after the seven the owner's son designed and before his Macaron Blaster, which stays last. They are one row each in `src/entities/gun/gunThemed.data.ts` (who they are, barrels, colours) and one row in `src/entities/waterParticle/projectiles/kit/kitShots.data.ts` (what they fire: bananas, ghosts, fish, footballs, bowling pins; forty drawn things in `kit/things*.ts`, nine trails, drawn by `kitRenderer.ts`). Three rarities sit above mythic: **fabled** (12 guns), **cosmic** (12, topped by SUPERNOVA) and **titan** (24, topped by OMEGA SOAKER). **The ladder's step past MEGA CANNON is 1.2, not 1.25** (price, coin boost and POWER; the pace is unchanged because price and boost still rise together, and the last gun costs 160 billion, not trillions). **Each later world expects three guns** (gigs 1 to 3, 4 to 6, 7 and 8), carrying on from the Unicorn Sparkler at the Beach (`FIRST_LATER_GUN`), so the first pass ends near gun 70 and the last ten are prizes beyond it. **Gun pictures load on demand** (`gunArtLoader.ts`, `gunArtPlan.ts`): start-up loads the guns owned and the next three; the Shop fetches the rest page by page; `tools/initial-art.json` names the five a first launch loads. Initial download 5.87 MB (2.13 MB under the cap). Lines elsewhere in this file that say thirty-two guns, a 25% step or two expected guns a later world are out of date. Seen by Claude: every shot in a gallery, the Shop's rack and card, a reveal, one gig; bot-read on five worlds. Not seen or played by the owner.
**Update 2026-12-04, later (the music; details in `docs/BANDS.md`):** on the owner's request ("like a composer did it. Big variety. Delightful."), twenty bands were recomposed by hand: the Pirate Ship (now D dorian), the Castle and all seventeen later worlds, plus the Jungle's Splash Frenzy. Each has its own mode, groove, tune, chord progression, finale and Splash Frenzy; the first five bands (heard and approved by him) were left alone. `theory.ts` now knows eight modes (major, minor, dorian, mixolydian, lydian, phrygian, harmonic minor, hijaz) and sixth, suspended-second and diminished chords; keys and tempos quoted for those bands elsewhere in this file are out of date (the table is in `docs/BANDS.md`). `tests/unit/bandVariety.test.ts` keeps the bands distinct. **`?listen` is a third test link** (`src/scenes/ListenScene.ts`): one button per world that plays its band from three musicians up to Splash Frenzy; remove it before submission with the other two. Loudness is measured and levelled; **nobody has heard any of it**.
**Update 2026-12-06:** `?guns=all` is a fourth test link (`src/systems/testSave.ts`, the `allGuns` option in `SaveManager.ts`): it plays from a separate test save in which every gun is owned and lands on Home, and never reads or writes the player's own save; it combines with the others (`?guns=all&venue=stadium&gig=1`, `?guns=all&jam=garden`). Remove it before submission with the other three. **`?unlock=all` is a fifth** (same files): its own test save owns every gun and holds three stars on every gig of every world, so all 25 worlds, every gig and every Jam are open and all six grannies have joined; Home opens on the last world.
**Update 2026-12-06, later (the menus rebuilt for 4 to 8 year olds; owner-approved mock-ups in `_mockups/`, not in git):** after using the menus on his phone the owner found them far too fiddly (tiny buttons, two gun selectors, no swiping, Home and Shop overlapping) and said the audience is 4 to 8. **Home** now shows only Granny with her gun in the world, three big cards (GRANNY, GUN, WORLD; `src/ui/ChoiceCard.ts`) and one giant PLAY (`Button` size `xl`). **Each card opens a picker, and all three pickers are the same screen** (`src/ui/menu/menuFrame.ts`: `pickerFrame`): a round back button, a title and a readout; a big panel for the thing shown (the hero); and a grid of big tiles that scrolls by swiping (`src/ui/SwipeGrid.ts`, maths in `src/ui/swipe/swipeScroll.ts`). Upright the hero is on top, sideways it is a column on the left. **Guns** is `ShopScene` (key unchanged; `GunHero.ts`, `GunTile.ts`): tapping an owned gun uses it, the one button is UPGRADE or BUY (with SEE IT BLAST). **Worlds** is `TourScene` (key unchanged; `WorldHero.ts`, `WorldTile.ts`, `BigGigButton.ts`): tapping a world chooses it and shows its eight gigs as big buttons that start the gig, with JAM under them once it is open. **Grannies** is a new `GranniesScene` (`GrannyHero.ts`, `GrannyTile.ts`). Nothing a finger must hit is under `MIN_TAP` (96 px), and an upright phone's top 56 px and bottom 40 px are kept clear (`menuTop`, `menuBottom`) for the notch and the browser's bars. **Gone:** Home's gig card and row of gig numbers, Granny's request band, the saving-for strip, the world strip, the ALL GIGS / SHOP / JAM buttons and the talent tag; the Shop's stage, arrow selectors, gun rack, granny chooser, DONE and the "watch an ad for a free gun" button (no rewarded placement is on screen now); the tour map; the granny picker overlay. Granny's request still counts and pays (a toast on the results screen) but is no longer shown before it is done. Lines below that describe those removed pieces, and §10, are out of date. Built by cheaper helper models from Claude's spec; seen by Claude in the browser pane at phone, tablet and desktop sizes with the sound off; not yet used by the owner on his phone.
**Update 2026-12-06, last:** on the owner's word the on-screen word is **"blaster", never "gun"** ("to make it less frightening"): the Home card BLASTER, the picker's title BLASTERS, NEW BLASTER!, "Starter blaster". Code names (`gun.data.ts`, `GunHero`, the `?guns=all` link) are unchanged, and names such as Drip Pistol and the Cannons were not asked about. A `menuBody` type tier (26 px) is the smallest text on a menu screen, so the menus read at Poki's smallest size, 640x360. The gun reveal has a **SKIP button** from its first frame (`src/ui/reveal/SkipButton.ts`; the owner: "it's a bit boring to have to wait"), which jumps to the numbers and buttons; a tap on the film still skips only after the pull-back. The owner also decided the first Poki test needs **no rewarded ad**, and that blaster names with Pistol or Cannon in them stay.
**Update 2026-12-06, tablet and first screen:** the owner's photo of an upright tablet showed the game as a narrow strip, off-centre. Two causes, both fixed: the canvas was centred twice (index.html's flex box and Phaser's `autoCenter`, now `NO_CENTER`), which pushed it off-centre whenever it was letterboxed; and an upright view was always 720 wide. **An upright view on a screen squarer than a phone now widens to fill it** (1280 tall, up to `MAX_PORTRAIT_WIDTH` 1040 wide; `viewSizeFor` in `src/utils/view.ts`), so upright layouts must read `view.left` / `view.right` and never assume x runs from 280 to 1000. A tablet held sideways is still the 16:9 box with bars above and below. **Every launch now opens on Home**, a first-ever one included (the owner: "I want to open on the home screen, not straight in the game"); lines that say a first launch goes straight into Garden gig 1 are out of date.
**Update 2026-12-07 (made ready for Poki; nothing submitted):** **ads are on** (`ADS_ENABLED = true` in `AdManager.ts`): a `commercialBreak()` is offered before every gig after the first (Poki paces them itself), with audio faded and **every key press swallowed while an ad runs**. **The one rewarded ad is TRY IT** (`src/ui/gunTrial.ts`): at the end of a SEE IT BLAST preview of a blaster the player cannot afford yet, a gold TRY IT button sits beside the green OK; after the video, one gig is played with that blaster (it is never added to the save). It follows the rules Poki's reviewers applied to the owner's earlier game: a **clapperboard icon** (`drawClapperIcon`, `showClapperIcon` on `Button`), never green, the standard button beside it and the same size, and **nothing at all happens when no video was shown**. `poki.rewardedBreak` uses the callback form Poki documents. ESC pauses and resumes, acting on key release. **Test links are a build option:** they exist in development and in a build made with `VITE_TEST_LINKS=1` (the play-test site, `.github/workflows/pages.yml`); a plain `npm run build`, which is what is zipped for Poki, has none (`TEST_LINKS_ENABLED`, `pageSearch()` in `src/systems/testSave.ts`). Lines below that say ads are off, that the test links must be removed, or that no rewarded placement exists are out of date.
**Poki status, 2026-12-07:** the build was run in Poki's Inspector from the play-test site's address (the Inspector takes a URL, so nothing has to be uploaded to test): SDK initialised, loading finished, gameplay start on GO, stop on pause and at the whistle, start again on resume, a commercial break before the next gig, a rewarded break from TRY IT, and no two starts or stops in a row. Its Scaling Tests (Max, 1031x580, 836x470, 640x360, iPhone upright and sideways) pass. They first showed the canvas one size behind after the Inspector resized its frame; `src/main.ts` now sizes the game's box in plain pixels (not `100vw` / `100dvh`), fits the canvas at once on every resize and reads the size again shortly after. The zip for Poki is made by a plain `npm run build` and zipping `dist/` (kept in `_poki/`, not in git). It is attached to Poki for Developers' Add your game page with the title typed, and **Add Game has not been pressed** (that sends the build to Poki's moderators): it waits for the owner's word. Still to do before a review is requested: fresh thumbnails, the studio name, and the owner's own play of the ad build.
**Update 2026-12-07, what would make a Poki player stop (owner's request: "find the things that will make them stop playing"):** the balance bot showed that a child who never buys a blaster hit a wall: on the starter pistol a child-speed player passed the Garden's fourth gig one run in eight, because every star target assumed the blaster a first pass is *expected* to hold. Now **the first star, the one that passes a gig, follows the blaster actually held** when that is weaker than the expected one (`heldBoost` in `starTargets`, passed by `RewardLoop` and `bankGig`); the second and third stars still take the expected blaster. A weak blaster now means one star, not a failed gig, and the stars that open worlds are the reason to buy. The Garden's first-star ease went from 0.7 to 0.55. Bot, child on the pistol, 16 runs a gig: Garden passes 88 to 100% (was 13% at gig 4), Workshop 94 to 100%; with the expected blasters nothing changed (100%). Home's BLASTER card shows a NEW sticker and bounces while a new blaster can be bought. Numbers in `docs/REWARD_LOOP.md` that give first-star targets or pass rates for a weaker blaster are out of date. Bot-measured; not played by the owner. **On the results screen, while a new blaster can be bought, the big green button is GET IT!** and the way on (NEXT GIG and the like) is a smaller white button beside it (the owner's choice, 2026-12-07; `resultsButtons.ts`, `affordableBlaster` in `Rewards.ts`); it buys, plays the reveal and the row goes back to normal. A low-power mode for slow devices was put off until Poki's own play-test reports a frame rate (his choice).
**Update 2026-12-07, the performance and engagement pass (owner: "maximum effort"; lessons taken from his Snake Island notes and Poki's own guide):** **Performance.** Measured by stepping a rendered Disco Grand Concert with the bot: shapes drawn in code were about 85% of a frame's work, because Phaser re-traces a Graphics object every frame it is on screen. A spinner's blades, glow, backing disc, flash and warning ring, the instrument disc and the flying coins are now **baked** once into textures (`src/utils/bake.ts`, `src/entities/spinner/spinnerArt.ts`; the wall's textures are dropped when the next wall is built), and the Frenzy rings and halo discs, which do change every frame, are traced with far fewer points (`src/utils/cheapShapes.ts`). Frame work on the owner's Mac: Disco gig 8 4.65 ms to 1.61 ms, Garden gig 1 2.18 ms to 1.28 ms; not measured on a slow device. **Any new shape that sits on screen during a gig should be baked, not left as a Graphics object.** **What Poki measures** (its guide): the player fit test passes at an average play time over 3 minutes with at least 25% of plays over 3 minutes; the web fit test scores click-through (the thumbnail), time on page and the share of visitors who reach the first `gameplayStart`. **Engagement.** (1) The Garden Hose costs 2,500, not 6,000, so a child's first gig (about 3,500 coins) buys the first new blaster and its reveal inside the first minute. (2) Home's BLASTER and WORLD cards carry a progress bar (coins to the next blaster, stars to the next world) and the BLASTER card counts the collection ("2 / 80"): a forward goal always in sight. (3) After a failed gig, a gold TRY IT (clapperboard, a rewarded video) sits beside the bigger green TRY AGAIN and replays the gig with the next blaster (`trialBlaster` in `Rewards.ts`). (4) `src/systems/funnel.ts` reports gig start / pass / fail, blaster purchases and trials to Poki through `PokiSDK.measure`, under a short fixed list of names (the Garden's gigs one by one, later worlds as buckets), so the dashboard shows where players stop. (5) Sound is asked to start on every pointer release, key release and click (`main.ts`), because an iPhone only allows it from inside a gesture. Known and left: Poki's play-time clock stops 60 s after the last press or SDK event and does not count pointer movement, so a mouse player in Jam mode (no presses) stops being counted after a minute; gigs are under 60 s and are bracketed by SDK events, so they are safe. The thumbnails in `thumbnails/` predate the art and Poki now wants a square one (628 px or more, no text). Seen by Claude on screen with the sound off; bot and unit tests; not played by the owner.
**Update 2026-12-07, afternoon (owner's requests):** a **first-ever launch goes straight into Garden gig 1** again (he reversed the day before's Home-first: "get them blasting from the beginning"); returning players land on Home. **The daily gift is gone from Home** ("always felt a bit pointless"; `DailyGift.ts` remains, unused). **The first blaster a player buys is the Shark Soaker** (2,500 coins); the Garden Hose is now the second free starter and The Squirter sits fifth. The first nine rungs were reordered so that each rung keeps its price, coin boost, POWER and shooting numbers and only who stands on it changed: pistol, hose, shark_soaker, bubble_blitz, squirter, slime_slinger, splashjr, hydro_blaster, soaker3000 (`gunLadderBase.data.ts`, `gunMechanics.data.ts`, `FIRST_PASS_GUNS`); an older save is given whatever now costs nothing. **Every blaster is shown in the gallery** (no mystery silhouettes: locked ones wear a padlock and a price) and any can be watched with SEE IT BLAST. **TRY IT is offered only for the next blaster up the ladder, and once per blaster** (`canTryBlaster`, the save's `triedGuns`): a trial of a far blaster would pay its coin boost for a gig and buy everything. **The game is now called Granny Spin Splash** (no "'s"): the page title, the fallback titles and the wordmark, which was edited from the painted one (the 'S removed, GRANNY re-centred, the outline redrawn; `public/sprites/ui/wordmark.webp`), not repainted. **Text was cut** (many Poki players do not read English): the first gig has no captions, goal plate or instrument name labels (the ghost finger teaches it), the results screen shows only the number the new stars paid, the line of words above its buttons and the Jam hint in Worlds are gone, and `TutorialSequence.ts` / `TutorialCaption.ts` were deleted. **A first launch shows PLAY (was TAP TO START) with a pulsing loudspeaker above it** (`drawSpeakerIcon`, `CountIn.ts`): turn the sound on, said without a word. **Buttons speak in pictures** (`ButtonIcon` in `Button.ts`: play, retry, home, tick, cross, skip, coin, up, note, clapper; a button with `label: ''` is its icon alone): PLAY, NEXT GIG, RESUME and SEE IT BLAST are a play triangle, TRY AGAIN a retry arrow, USE IT / OK a tick, Later a cross, SKIP a skip mark, BUY a coin and the price, UPGRADE an up arrow and the price, JAM a note, TRY IT the clapperboard alone; the results main button carries a gig's number only when it leads to a particular gig (`MainPlan.icon`). POWER is a lightning bolt and a number, coin multipliers a coin and a number; Home's cards have no ribbons; SAVING FOR is gone and NEW BLASTER! is NEW; the granny panel has no sentence. **Words left on purpose:** names (grannies, blasters, worlds, talents), the screen titles BLASTERS / WORLDS / GRANNIES, NEW, NEXT, Almost! and the stage shouts in a gig.
**Update 2026-12-07, the mouse crosshair and who gets touch controls (owner: "quite hard to see where your cursor is if you're using the mouse"):** the OS cursor is hidden while a mouse steers and the small reticle only showed on bare wall, so over an instrument there was no cursor at all. **A mouse now has a crosshair the whole time it steers** (`FreeAimMarker.ts`: a ring with four ticks, Cloud on a thick Ink outline with a Heat Orange centre, baked; sizes `CROSSHAIR_*` in `config.ts`), at the point the hand is on (after the reach boost and the clamp into the band); the Mint Green ring still marks the instrument it has snapped to. A finger keeps the small reticle on bare wall only. **The pause button no longer follows "the browser reports touch"** (`src/ui/touchControls.ts`, pure and unit-tested): it shows on a handheld device (its OS, or a touchscreen whose main pointer is coarse), in an upright phone-width frame (Poki's mobile preview on a desktop) or while the latest pointer was a finger, and hides again when a mouse takes over; its art is loaded for everyone. Aiming always followed each pointer event (`InputManager.isTouchAim`: no reach boost and a visible cursor for a finger). Known and left: Poki's phone preview turned sideways on a desktop is the same shape as a desktop size, so it gets desktop controls (ESC to pause). **Turning the phone on the results screen** showed it cropped (it is built for one way up); it now starts again with the same result (`RESTARTED_ON_TURN` in `main.ts`), and Granny's request is not counted or paid twice (`_shownFor` in `ResultsScene.ts`). Left: a phone turned while the pause overlay is up is not re-laid. **Poki's Inspector, build `c5170a0`, from the test save (`?guns=all`):** Home, the Blasters and Worlds pickers, a gig with the crosshair and the results screen at 640x360; the results screen at 836x470 and 1031x580 and Home at Max; the Galaxy J5 preview upright (Home, a gig with the pause button and the crosshair, results) and rotated (results re-laid); the iPad Mini preview, which this Mac's window is too short to show upright, so it was only seen as a sideways frame. Not tried on a real phone, tablet or touchscreen laptop.
**Update 2026-12-07, later (owner's play): the water bar is the clock, upgrades are gone, the crosshair is free.** (1) **The water bar in a gig is the gig's timer**: full at GO, empty at the whistle (`buildHudData` in `hudSnapshot.ts`; the owner: "it reduces in fullness at a different rate to the timer"). The tank itself is unchanged and still outlasts every gig; the number in the corner stays; Jam mode's bar still shows the tank. (2) **Blaster upgrades are removed from the game** (the owner: "very confusing... given we have so many guns"): an owned blaster's panel shows its power and coin multiplier and a greyed tick, with no up-arrow button, no level pips and no "Lv" tag on tiles (`gunCardState.ts`, `GunHero.ts`, `GunShopping.ts`); `affordableUpgrade` is deleted. `gunLevels.ts` and `UnlockManager.upgradeGun` remain, unused by any screen, so a level bought in an older save still counts. Lines above that describe UPGRADE buttons, level pips or upgrade prices are out of date. (3) **The mouse crosshair is drawn where the hand is, not clamped into the band** (the owner: "you're kind of stuck on the same horizontal line where the spinners are"): it moves freely up and down, so a treat or visitor off the row can be reached (they take the aim when the crosshair is near them); the water itself is still kept inside the band, so an overshoot lands on the nearest row. Seen by Claude in the browser pane (Garden gig 1 at 1280x720, the Blasters panel); not played by the owner.
**Update 2026-12-07, free aim (the owner: "the snapping to the spinners is feeling too awkward and restrictive"):** **the water goes exactly where the crosshair or finger is.** It no longer snaps to an instrument's centre and is no longer clamped into the band (`resolveFreeAim` in `src/utils/softAim.ts`, `AIM_BODY_EDGE` in `config.ts`; `resolveSoftAim`, `aimBox` and `clampToBox` remain, unused by the game). A pointer on an instrument, or within its capture radius, still names it as the target (the Mint Green ring, and the shot counts); only a pointer in the outer rim is drawn in a few px so the water lands on the body. A pointer above or between instruments is free, so a treat there can be shot. Visitors, treats and the Golden Spinner still take the aim when the pointer is on or near them. This supersedes §6.2's soft snap and aim clamp and the sentence above about the water being kept inside the band; an overshoot above the top row now goes into the sky, where the crosshair shows it. Seen by Claude in the browser pane on Garden gig 1 with a mouse; not played by the owner, and the balance bot was not re-run.
**Update 2026-12-07, green means play (the owner: "the green buttons seem a bit misleading and not single minded enough"):** on the results screen **the big green button is always the way on** (the next gig or retry, a play or retry icon); the GET IT swap of earlier the same day is removed (`resultsButtons.ts`). It also had a fault: after buying from the card, the green button kept the price and a tap replayed the reveal of the blaster already bought. **Buying on the results screen is the blaster card's own button: a coin and the price on white** (`NextRewardCard.ts`). The paragraph above that says the big green button is GET IT is out of date. The Blasters screen's BUY and the reveal's BUY are still green with a coin and the price. Seen by Claude on the results screen at 1280x720.
**Submitted to Poki, 2026-12-07:** on the owner's word ("Yes, press it") Add Game was pressed with the zip built at commit `83f7e02` and the title Granny Spin Splash. The game is in Poki for Developers under Unreleased Games (team Snake Island, game id `19631bd1-d5e7-4f11-b2d3-7b6ea43861d3`), Level 1 "Add your game" ticked, status **Content moderation pending** (Poki's team works Monday to Friday; settings and testing are locked until the upload is processed and passes the first content check). Lines above that say the game is not submitted, or that Add Game has not been pressed, are out of date. Still owed for the later levels: the square and animated thumbnails, the studio name, and a play on a real phone. A new build is uploaded from the game's Versions page, not by adding the game again.
**Poki, later on 2026-12-07:** the game **passed content moderation** the same day and Level 2, "Get player feedback", opened. Done there on the owner's word: the preview opened (the uploaded zip runs on Poki's own page, straight into Garden gig 1; preview link `https://poki.com/en/preview/19631bd1-d5e7-4f11-b2d3-7b6ea43861d3`), "Prepare your game for web" marked covered, "The game doesn't use external resources" confirmed, and the categories saved: main genre **Skill Games**, additional **Arcade Games**, theme **Music Games** (no mechanic or mode fitted; Gun Games and Shooting Games were left out on purpose, to match "blaster, never gun" and to avoid drawing players who expect a shooter). **Not done: Start Playtests** has not been pressed; after it, ten playtest recordings must be watched to reach Level 3 (the Player Fit Test).
**Poki, 2026-12-07, before the first playtest:** the Start new playtest dialog refused the uploaded version until the Inspector's SDK Basics were ticked **for that version** (the game's own Inspector link, `inspector.poki.dev/?game=poki-<version id>`, not the play-test site's address). Run there on the uploaded zip: SDK initialised, loading finished, `gameplayStart` on GO, `gameplayStop` at the whistle, and the funnel's measure events (`gig garden-1 start / pass`); those four checks are ticked, the pause and no-duplicates checks are not (they were only verified on the play-test site's build). **The thumbnail is uploaded** in Settings, General (`thumbnails/thumbnail-square-draft.png`, 1024 square, no text: Granny with the Rainbow Rocket soaking a trumpet); the owner has not said whether he likes it and it can be replaced there. Game engine set to phaser. **Start Playtest is the owner's to press** (Claude's click was refused).
**Poki's first ten playtest recordings, 2026-12-07 (five desktop, five phone; one watched by Claude, nine by a cheaper model from 24-frame sheets):** sessions ran 14 to 65 seconds with 0 to 2 gigs each. **What real first-time players did:** they earned **125 to 650 coins on the first gig** (one reached 1,531 with a Splash Frenzy), a fifth to a half of what the balance bot's child earns, so the bot must not be trusted for a newcomer's income; three of them **failed the first gig** ("Almost!"); nobody took a second star; nobody reached the 2,500-coin first blaster (the best had 2,059 after two gigs); **phone players' water flew past the instruments** (15 to 150 coins a gig) on the build with free aim; desktop players with a star **sat on the results screen for 12 to 34 seconds and left** without pressing play; one phone player never pressed the start button in 28 seconds; on two phones **the count-in stalled** (a "3" for about 8 seconds, a "2" for 4 or more), cause unknown. **Changed in answer:** (1) **a finger gets the aim help back**: held inside the band and snapped to an instrument within a wider capture (`AIM_TOUCH_CAPTURE_SCALE` 1.5, `AIM_TOUCH_CAPTURE_EXTRA` 30); a mouse stays free (`FireControl.ts`). (2) **The Garden's first four gigs ask for what those players earned**: every star target is 0.35 / 0.45 / 0.6 / 0.8 of the old one (`NEWCOMER_SCALE` in `starTargets.ts`), so gig 1 is 80 / 570 / 1,150 coins sideways and 60 / 430 / 860 upright. (3) **The first blasters cost what they earn**: Shark Soaker 600 (was 2,500), Bubble Blitz 3,000, The Squirter 8,000, Slime Slinger 18,000, Splash Jr 40,000; from the Hydro Blaster (80,000) on nothing changed. (4) **The results screen's green button swells and settles** until pressed (`resultsButtons.ts`). Numbers elsewhere for those targets and prices are out of date. Not done: the count-in stall and the unpressed start button are unexplained and need a real phone; gigs five on still assume the bot's income. Unit tests and one look at the results screen; the finger aim was not tried on a touch device; the bot was not re-run.
**Poki, 2026-12-07, second playtest:** on the owner's word ("upload it and send it out for another playtest. You can do this autonomously") the build at commit `00ed253` was uploaded from the game's Versions page as `granny-spin-splash-poki-2026-12-07b.zip` (version id `7623629c-f69f-48bd-980c-6014a9ae0aad`; update types Bug Fixes and Content Update), run in that version's Inspector (SDK initialised, loading finished, gameplay start and stop, the Shark Soaker at 600 on the results screen; the same four SDK Basics checks ticked), and **a second playtest of ten recordings was started at 17:18** with the first batch's settings (Desktop, Mobile and Tablet; both orientations; "New players only" and "Use Game Thumbnail" off) so the two batches can be compared. How to read a batch cheaply: open each recording, tile 24 moments of its video into one sheet in the page and read that; a cheaper model did nine of the first ten. To compare with batch one: first-gig coins (125 to 650), first-gig fails (3 of 10), phone coins a gig (15 to 150), idling on the results screen, whether anyone buys the Shark Soaker, and the count-in stall on phones.
**Poki's second playtest (eleven recordings on build `00ed253`, 2026-12-07) and the opening rebuilt around it.** Against the first ten: average session 44 s (was 39), gigs a player 1.8 (was 1.3), two players reached 1:48; **nobody failed the first gig** (three had); first-gig coins 238 to 2,740 (were 125 to 650) and about half saw a Splash Frenzy in it; phone players' water now landed on the instruments; players pressed the green button within 1 to 4 seconds of the results screen. **What did not move:** only two of eleven got past the second gig. Three left during the first gig (two phone recordings stop animating about 12 s in, most likely the player leaving the page), three during the second (a laundry or gnome blocker over its instruments with the coins stalled; a mouse parked on the grass under the wall; a finger never moved), one on the loading bar after 6 s. **Four players had the 600 coins for the Shark Soaker on screen and none pressed its button: across twenty-one recordings nobody has ever seen a blaster reveal.** The owner's reading, which the recordings support: "it's not exciting enough at the very beginning... pow, pow, pow... quickly rewarded, upgraded". **Changed:** (1) **A blaster is handed over, not bought, on the results screen** (`src/scenes/results/blasterHandover.ts`, `blasterToHandOver` in `Rewards.ts`): 1.7 s after the screen opens, or the moment play is pressed if sooner, the next blaster on the ladder is bought when the coins are there (else, while Granny still holds the starter pistol, the free Garden Hose is put in her hands), equipped, and its reveal plays; play then goes on. One hand-over a results screen. The card's white price button remains for a player who gets there first. (2) **The game's opening gig** (Garden gig 1) is 15 s, not 20, and its three instruments hold full speed for 3 s and wind down at half the rate (`OPENING_GIG` in `gigs.data.ts`), so pointing at each once sets off a Splash Frenzy; its targets are 60 / 430 / 860. (3) **Only treats visit the Garden's first three gigs** (`treatsOnlyVenue`, `treatsOnlyUntilGigIndex` in `VISIT_SCHEDULE`; `castForGig`). (4) **A mouse cannot aim below the band** (`keepOffGround` in `softAim.ts`); up and sideways stay free. Seen by Claude from a fresh save at 1280x720: Frenzy in the first gig, three stars, the Shark Soaker's reveal playing by itself and the blaster equipped. Not tried by touch; the bot was not re-run. Still open: load time (one player left on the loading bar), the stretch after the second gig, and whether sound is on (recordings are silent).
**Poki, 2026-12-07, third playtest and Level 3:** on the owner's word the build at commit `8fe7f2e` was uploaded as `granny-spin-splash-poki-2026-12-07c.zip` (version id `d8821991-c212-4960-a686-ebea6aa7902e`), run in its Inspector (start and stop events; after the gig the Shark Soaker's reveal played by itself and the log showed the `blaster first bought` measure event; the same four checks ticked) and **a third playtest of ten was started at 18:33** with the same settings as the first two. **Level 2 is now ticked and Level 3, the Player Fit Test, is open** (it opened once ten recordings had been watched; the page shows an enabled "Start New Player Fit Test" button). Its bar, from the page: an average playtime over 3 minutes with at least 25% of players at 3 minutes or more, and **at most two test requests a day**. It has not been started: the second batch averaged 44 seconds. A recording page left open blocks leaving with a "Leave site?" prompt; use the sidebar link and press Skip on the assessment.
**Poki's third playtest (nine recordings on build `8fe7f2e`, 2026-12-07) and the surgery after it.** It was the worst batch: every session one gig, average 18 s, longest 34 s. Watched directly by Claude (a hidden video element on the Playtests page fed from `storage.googleapis.com/poki-playtest-recordings/<id>.webm`, twelve to eighteen frames tiled into one canvas: far cheaper than opening each recording, and no assessment prompt). **Phones:** both upright phone recordings **froze 2 to 4 seconds into a Splash Frenzy** (the last four frames identical, coins and water stuck), as two had in batch two: four phone recordings in four. Not reproduced on a desktop browser at 310x640 with touch events and no error was thrown there, so the cause is unproven; the working theory is a weak phone overloaded in its first 15 seconds (a 2x canvas of about 1440 x 3000 px, three audio sprites decoding and being cut up, then the Frenzy's effects). **Desktop:** two players pressed start and never moved the mouse (the water sat on the middle instrument, where their click had landed, and they left 4 to 7 s after GO); one aimed well and left 7 s after GO; one played a perfect gig, sat through the whole hand-over film and left on the results screen; a tablet player left 2.7 s into the film. **Changed:** (1) **Phones:** the canvas is capped at 1.5x on a touch device with a coarse pointer (`HANDHELD_MAX_RENDER_SCALE`); the Kitchen and kit sprites load only when a venue other than the Garden is played or after a minute (`SampleBank.hurryBands`); cutting a sprite into notes yields between instruments. (2) **The first-ever gig starts on the tap, with no count-in** (`CountIn` `instant`). (3) **New players hold the Shark Soaker from the first second** (it is free and the default; `DEFAULT_GUN_ID`), and the next four cost 600 / 2,500 / 8,000 / 30,000 (Bubble Blitz, The Squirter, Slime Slinger, Splash Jr). (4) **The opening gig's instruments take water 2.5 times as fast** (`OPENING_GIG.fill`, through the talents' `fillPower`). (5) **The hint hand visits each instrument in turn** until two are playing (`FirstRunGuide`), not one tap on the middle one. (6) **The hand-over no longer plays the film**: the blaster is bought and equipped with a chime, confetti and a "NEW!" toast, and the next gig is its reveal. (7) **The results screen walks on to the next gig by itself** 4.2 s after a passed gig unless the player touches it first (`armWalkOn`), with no commercial break on that path. (8) The on-wall countdown is the last 5 seconds, not 10. Seen by Claude from a fresh save at 1280x720: GO on the tap, a Frenzy within 6 s, Bubble Blitz handed over, and the second gig starting by itself. The phone changes cannot be checked here. Statements above that the hand-over plays the reveal, that the Shark Soaker costs 600, or that a first gig has a count-in are out of date.
**Poki, 2026-12-07, fourth playtest:** the owner put Claude in a standing cycle ("keep optimizing and playtesting. You're in a cycle"): review a batch, change the game, upload, start the next playtest, without asking each time; the Player Fit Test still needs his word. Build `486a6ca` went up as `granny-spin-splash-poki-2026-12-07d.zip` (version id `94ccd6e1-e5df-4dcb-af3a-c932be214c8f`), was run in its Inspector (start and stop events; a hand-over logged) and **the fourth playtest of ten was started at 19:02**, same settings. To compare with batch three: session length (18 s average, all one gig), whether upright phones still freeze during a Splash Frenzy, whether mouse players who press start go on to move, and whether players go on into a second and third gig now that the results screen walks on.
**Tap to blast (2026-12-07, built while the fourth playtest ran; in no uploaded build yet).** The owner asked what the best Poki games do that this one does not. Poki's own guide (developers.poki.com/guide/engagement) says: design for the first session ("make the first minutes brilliant before making the tenth hour deep"), congratulate at every milestone, set clear short and long goals ("Stickman Hook dangles a new character at the end of every level"), start easy and ramp without walls, and **"games where the player can constantly perform an action outperform games with waiting and downtime"**; and on reading recordings, "stuck means a difficulty problem, while drifting away means it's time for a reward or a new challenge". The game's weakness against that list was its verb: the water fires by itself, so the player only steered, and a click or a tap did nothing. **Every press is now a blast** (`src/scenes/game/TapBlast.ts`; `InputManager` emits `blast` on each pointer press): on or beside an instrument it adds 55 speed (two fill a stopped one), with a splash, a gold ring and sparks, a kick of the camera and the instrument's note; anywhere else it splashes where it was aimed. The stream goes on as before, so steering alone still works. 110 ms between blasts. Not in Jam mode yet; the balance bot does not tap, so every star target is now easier than its numbers say. **The Garden's ladder starts at four instruments** (4, 5, 6, 7, 8, 9, 10, 12; it was 3, 4, 5, 6, ...). Seen by Claude at 1280x720: clicks taking instruments to full speed. Still to do from that guide: a long-term goal kept in sight during play (the next blaster shown in the gig), and more congratulation at milestones.
**The next blaster in sight, and a bigger hand-over (2026-12-07, with tap-to-blast in the build after `486a6ca`; in no uploaded build yet).** During a gig a small plate shows the next blaster's picture and a bar that fills with the coins held plus this gig's coins (`src/ui/NextBlasterGoal.ts`; top-left sideways, between the timer and the pause button upright, `goalBadgePoint` in `gigLayout.ts`); full, the bar turns Mint Green and the picture bounces. On the results screen the handed-over blaster's picture bursts in over the card for about a second and a half (`POP` in `blasterHandover.ts`). Seen by Claude sideways at 1280x720 and upright at 414x896 from a fresh save. No new painted art was needed for any of this: the plate, bars and rings are drawn in code and the pictures are the blasters' own.
**Poki's fourth playtest (nine recordings on build `486a6ca`, 2026-12-07) and the build after it.** Average 39 s (batch three: 18 s), 1.7 gigs a player, with sessions of 1:31 on a phone (four gigs) and 1:07 on a desktop (three): the instant start, the Shark Soaker and the results screen walking on helped. What still went wrong: one desktop player **sat on the start button for 34 seconds and never pressed it**; one upright phone **froze again a few seconds into a Splash Frenzy** (another phone played through one, so it is some phones, not all, and the smaller canvas alone did not cure it); a desktop player with a three-star gig **left two seconds after the results screen opened**, before it could walk on; another left mid-way through the third gig. **Built in answer (with tap-to-blast and the next-blaster plate, all in the build uploaded next):** (1) **A passed gig runs straight into the next with no results screen** (`src/scenes/game/walkThrough.ts`, `GameScene._bankAndLeave`): the Big Finish has shown the stars, any blaster earned is handed over (`handOverNow`), and the next gig starts after a 650 ms beat with no count-in, its new blaster shouted on the wall ("NEW! ..."). The results screen still comes after a failed gig, at the end of a venue, when the stars open a world and when a granny joins. No commercial break is asked for on that path, so inside a venue ads now come only at those screens: to be revisited before release. (2) **Moving the mouse over the game counts as the first input** (`InputManager`), so nothing waits for a press; sound still needs a click or key, as browsers require. (3) **`LOW_POWER`** (`config.ts`: a touchscreen with a coarse pointer): the canvas cap is 1.25x, there is no light show (`NO_LIGHT_SHOW`), the Frenzy has no camera flash, punch or confetti, and the progress rings redraw every third frame. Seen by Claude at 1280x720 from a fresh save: gig one running straight into gig two. The phone mode cannot be seen here. Lines above about the results screen walking on after 4.2 s now apply only where that screen still shows.
**Poki, 2026-12-07, fifth playtest:** build `79b40d8` (tap-to-blast, the next-blaster plate, gig into gig with no results screen, mouse movement as first input, the phone light mode) went up as `granny-spin-splash-poki-2026-12-07f.zip` (version id `3de7a698-0dc3-4c5e-aabc-286105ca8111`). In its Inspector a passed gig ran straight into the next with Poki's events in order (gameplay start, stop, then start again, with the gig and blaster measure events between). The fourth playtest was stopped at 9 of 10 (a running playtest blocks a new one) and **the fifth, of ten, was started at 19:28**, same settings. Batch averages so far: 39 s, 44 s, 18 s, 39 s; gigs a player 1.3, 1.8, 1.0, 1.7.
**Poki's fifth playtest (ten recordings on build `79b40d8`, 2026-12-07) and the build after it.** The best batch so far: **average 50 s, 2.8 gigs a player** (batches one to four: 39, 44, 18, 39 s and 1.3, 1.8, 1.0, 1.7 gigs), four sessions over a minute (1:42, 1:29, 1:10, 1:07), and two upright phones that played four and five gigs. Tap-to-blast and gig-into-gig are doing their work: players now reach the fourth and fifth gig. **Where they then stop:** between 60 and 100 seconds, in the same Garden with the same band and one more instrument each time (one phone player simply stopped touching the screen at the start of the fifth gig); the best player (1:42) left on the first results screen they met, the one announcing the Workshop; another left mid-way through the fourth gig with a gnome and then a laundry blocker over the instruments. Poki's guide: "drifting away means it's time for a reward or a new challenge." **Built in answer:** (1) **Worlds open far sooner**: 0 / 6 / 14 / 22 / 30 / 40 / 50 / 60 stars for the first eight (they were 0 / 12 / 30 / 54 / 80 / 110 / 130 / 150) and 12 stars apart from the Beach at 72 (they were 20 apart from 170), so a player with three stars a gig reaches the Workshop after two gigs and a new world about every three after that. (2) **A world the stars have just opened is walked straight into** (`walkThroughStop` returns its first gig and its name, shouted on the wall as "NEW! Workshop"); a granny joining no longer stops play (she is on Home with her NEW badge). The results screen now comes only after a failed gig and at the end of a venue. (3) **Only treats visit the Garden and the Workshop** (`treatsOnlyVenues`); thieves and blockers begin in the Kitchen. (4) The other bands' recordings start loading when the first gig has been passed, so the Workshop's band is ready when it opens. Seen by Claude at 1280x720 from a fresh save with taps on every instrument: two three-star gigs in the Garden, then the Workshop with The Squirter in hand about 40 seconds in. Lines above giving the old star thresholds, or saying the results screen shows when a world opens or a granny joins, are out of date. Not done: tap-to-blast does not hit visitors; the first pass now skips most gigs of each world (they stay open on the Worlds screen).
**Poki, 2026-12-07, sixth playtest:** build `0e49755` went up as `granny-spin-splash-poki-2026-12-07g.zip` (version id `bd85c5f4-5f04-4ab3-8f99-30223edd5127`); in its Inspector a passed Garden gig walked straight into the Workshop, events in order. **The sixth playtest of ten was started at 20:00**, same settings. To read against batch five (50 s, 2.8 gigs): how many players reach a second world, whether sessions pass 100 seconds, and where they stop now.
**Poki's sixth playtest (ten recordings on build `0e49755`, 2026-12-07) and the build after it.** **Average 84 s, 3.4 gigs a player** (batch five: 50 s, 2.8), sessions of 3:06 (a phone, seven gigs: the first past three minutes), 2:31, 2:02, 1:50 and 1:26. Worlds opening sooner and being walked into is the biggest single gain so far. **What ended sessions:** (a) **a frozen game**: a desktop player's first gig ended on "Superstar!" and the picture then did not change for eleven seconds until they left. Phaser's frame runs its callback and only then asks for the next frame (`RequestAnimationFrame.step`), so **one uncaught error in a frame freezes the game for good**; that fits this and every earlier "frozen" recording, phones in a Splash Frenzy included. The error itself is unknown: it does not reproduce here, and Poki's Errors page for the game had no data yet (it can take 24 hours; look there). (b) **Failing**: the best desktop player failed a Workshop gig with 1,727 coins at 1:55 and left on "Almost!". (c) Players switching away mid-gig between 100 and 140 seconds (Poki's recorder then shows "Game tab in background"). **Built in answer:** (1) **`src/systems/loopGuard.ts`**: every frame runs inside a guard, so an error ends that frame only; the first three in a session are reported to Poki (`measure('error', 'frame', <error name>)`) and shown for nine seconds as one small line in a corner of the game, **so the next recordings show what threw. That on-screen line is a playtest diagnostic and must come out before release.** (2) The hand-off to the next gig falls back to the results screen if anything in it throws (`GameScene._walkOn`). (3) **The first star is easy well beyond the Garden** (`FIRST_STAR_EASE` 0.35 for the Workshop and Kitchen, rising to 0.6 by the Castle and 0.65 after) and every star in the Workshop and the Kitchen asks 0.6 and 0.8 of what it did (`EARLY_VENUE_SCALE`): Workshop gig 1 is 270 / 2,900 / 5,810. Verified here: an error thrown on purpose inside a frame left the game running with the line on screen.
**Poki, 2026-12-07, seventh playtest:** build `1afe617` (the loop guard with its on-screen error line, the hand-off fallback, the easy first star in the early worlds) went up as `granny-spin-splash-poki-2026-12-07h.zip` (version id `f7c8f836-4c0c-4cae-bf8d-ebf1be7d255b`); its Inspector run logged no `error` measure event. The sixth playtest was stopped with its last slot open and **the seventh, of ten, was started at 20:33**, same settings. Batch averages so far: 39, 44, 18, 39, 50, 84 s. In batch seven look first for the small error line in a corner of any recording that would have frozen, and at Poki's Errors page for the game.
**Reading playtests from their data files (2026-12-07, the owner's prompt: "can't you... see the error logs as the player plays?").** Each recording page has a "show console" switch, and behind it a public file: **`https://storage.googleapis.com/poki-playtest-recordings/<recording id>.json`**, a list of timed entries (`offset` in ms from the recording's start): `console` (level and message, including Poki's own `PokiSDK.measure(...)` lines), `sdk-event`, `fps` (a line a second) and `skipped-frames`. Fetched in the Playtests page for every row at once, it gives each player's whole path in one line (which gigs started, passed or failed, which blasters were handed over, the frame rate, the last thing that happened) for almost nothing; frames are only needed to see why. **What it showed:** (a) the recording that froze on "Superstar!" has **no error in its console**; its log stops at the whistle and its frame-rate lines go stale at 16.5 s, when the verdict lands. Uncaught errors are not console calls, so they are not in this file; the loop guard's `console.error('[loop guard]', ...)` is, and none appeared in the first eight recordings of batch seven. The cause of that freeze is still unknown. (b) **Batch seven so far (eight of ten, build `1afe617`): 4:26 with 13 gigs and 4:09 with 11, both phones, each through the Garden, Workshop and Kitchen into the Funfair; average about 96 s.** (c) **Four of those eight left 5 to 12 seconds into the second gig**, and batches five and six show the same share stopping at two gigs; nearly everyone who gets through gig two stays for minutes. **Built:** the Garden's second, third and fourth gigs now step down from the opening gig's feel (`GARDEN_RAMP` in `gigs.data.ts`: fill 2.5 / 2.1 / 1.7 / 1.35, hold 3.0 / 2.6 / 2.2 / 1.8 s, wind-down 0.5 / 0.6 / 0.7 / 0.85 of the usual) where the second used to drop straight to normal. In no uploaded build yet.
**Poki, 2026-12-07, batch seven in full and the eighth playtest.** Batch seven (ten recordings, build `1afe617`): **average 85 s, 4.3 gigs a player, two of ten past four minutes** (4:26 and 4:09), no `[loop guard]` error in any console. Five of the ten left in the second gig and two more at the start of their second Workshop gig; the two long sessions each ended in the Funfair at about 4:10 to 4:30. Batch averages: 39, 44, 18, 39, 50, 84, 85 s; gigs a player 1.3, 1.8, 1.0, 1.7, 2.8, 3.4, 4.3. Build `dd8a002` (the Garden ramp) went up as `granny-spin-splash-poki-2026-12-07i.zip` (version id `cf2cb6df-fd8d-4a5a-b15a-d019eeca2947`), passed its Inspector run, and **the eighth playtest of ten was started at 21:02**. The number to read in batch eight: the share of players who leave during the second gig (half, in batches five to seven).
**The owner's first play of the continuous game on his phone (2026-12-07, build `dd8a002`, in the Kitchen) and what was built from it.** His words: the plate counting toward the next blaster showed no blaster ("maybe the gun kind of sprite hasn't loaded"); "the worlds switch kind of nicely, seeming randomly. There's no announcement about why you've switched... it's hard to see what the progression is between worlds. Like, am I trying to unlock certain worlds? No idea"; "I don't imagine people will ever go to the home... they just stay in this game mode until they get bored"; "I don't see any reason or opportunity to switch granny. Like, do we need to make a bigger deal of that?" **Built (in no uploaded build yet):** (1) **Two goal plates in the gig** (`src/ui/GoalPlates.ts`, replacing `NextBlasterGoal.ts`): the next blaster (picture, coin, bar of coins) and **the next world (its small picture, a star, a bar of stars held against the stars it opens at)**; a blaster's picture is fetched if it is not loaded (that was the empty plate). Stacked top-left sideways, side by side under the score plate upright (`goalBadgePoint(width, height, slot)`). (2) **What is new is announced in pictures as the next gig begins** (`src/scenes/game/NewsCard.ts`): a card each for a world just opened, a granny just joined and a blaster just handed over, with its picture, a NEW flag and its name, for about a second and a half while the gig waits (`NEWS_BEAT_MS`); the "NEW! name" stage banner is gone. (3) **A granny who joins takes the stage at once** (`GameScene._walkOn` selects her), as blasters do; with stars coming fast, grannies now arrive at 20, 40, 70 and 100 stars inside ordinary play. Since nobody is expected to visit Home, everything a player wins has to arrive inside play. Seen by Claude at 1280x720: arriving in the Workshop with both cards and both plates.
**Poki's own advice on the owner's earlier game, Snake Island (shared by him 2026-12-07 as principles, not instructions), read against this game.** Their points and where this game stands: (1) *Make the main action explicit and active, "click/tap to attack", with a tiny first level that teaches it*: tap-to-blast and the gentle opening gig. (2) *Make the goal visible from the start*: only partly; the stars and bars show progress, but nothing says "get the whole band playing" before the first Frenzy shows it. (3) *No reward choices; a simple coin reward and visible progress to the next character, as Stickman Hook does*: the hand-over and the two goal plates. (4) *New characters can also be had by watching a rewarded ad*: not built; today the only rewarded ad is TRY IT after a failed gig, which is now rare. **To decide before release.** (5) *Show only the minimum: shop, pause, play, level, coins; in the shop just the picture, power and name*: the menus already do this. In the gig, **the timer number is gone** (the water bar is the clock) and **the coin figures under the three stars are gone** (`HUDScene.ts`, `ScoreBar.ts`; `TimerDial.ts` remains, unused). (6) *Mouse only, no keyboard play*: already so; keys only start the game and pause it. (7) *No pauses between levels: reward and move on with as few clicks as possible; after a loss show retry and "automatically start the level again after a few seconds"*: gig into gig was built from the playtests, and **the results screen now goes on by itself after a failed gig too**, back into that gig (`armWalkOn` is unconditional in `ResultsScene.ts`). (8) *The icon should show a real, strong, late-game character*: the square thumbnail uses the game's own Granny and the Rainbow Rocket.
**Get it now, the goal on the instruments, and a taste of the next blaster (2026-12-07, on the owner's word; in the build after `a183847`).** (1) **Get it now:** the gold clapperboard button now hands the next blaster over for keeps after a rewarded video (`getGunAfterAd` in `src/ui/gunTrial.ts`): beside TRY AGAIN on a failed results screen, in a blaster's preview, and on the Blasters screen as the second button of the next blaster up the ladder while it cannot be afforded (`canGetByAd` in `gunCardState.ts`, `GunShopping.getByAd`). Only ever the next blaster, and one offer every two and a half minutes (`AD_BLASTER_COOLDOWN_MS`, `adBlasterReady`), so the ladder cannot be emptied by watching videos (the owner: "some sensible limit"). The earlier one-gig trial is gone. (2) **The gig's goal is on the instruments** (`src/ui/FrenzyMeterUI.ts`, `hintsMissing` in `lightShowRules.ts`): every instrument wears an empty ring from the first frame, it fills as the instrument spins up and becomes a thick gold band at full speed, and once half the band is at full the ones still missing pulse in Mint Green. A separate row of lights was built first and removed on the owner's steer ("use the color of the spinners or some effects around the spinners... rather than adding separate lights"). (3) **A taste of the next blaster** (`src/scenes/game/BlasterTaste.ts`, rules in `blasterTasteRules.ts`). The owner, watching his seven-year-old: "he got super excited about the guns... the anticipation and the big reveal... You kind of get a preview. We don't want to interrupt the game, but we need to find ways of getting people excited about the blaster that lies ahead." From a player's second gig on, 30% of the way through a gig, a pink bubble carrying the next blaster drifts across the wall for seven seconds; when the aim comes within 95 px of it Granny holds that blaster for six seconds (its picture, its own shots; the pay clock keeps the blaster she owns, and nothing is saved), a copy of the bubble shrinks over her head, then flies to the goal plate that counts toward it and her own blaster is back. It never sets off with under ten seconds left. Seen by Claude at 1280x720 and 414x896 with a mouse: the rings, the bubble caught, Bubble Blitz in her hands, the Shark Soaker back; the Blasters screen with the clapper button. Not tried by touch, no video was played (dev build), and not played by the owner.
**Poki's eighth playtest (ten recordings on build `dd8a002`, the Garden ramp) and the ninth started, 2026-12-07.** Batch eight: **average 53 s, 2.6 gigs a player**, longest 1:35; no session past two minutes (batch seven's 85 s average came from two sessions over four minutes; **the median of both batches is about 50 s**, so the two are the same within the noise of ten players). What moved: **one of ten left during the second gig** (five of ten in batch seven). Where they left instead: two desktop players within 6 and 9 seconds of a game that had started by itself on mouse movement; one phone whose page stalled for 13 to 21 seconds at a time from five seconds in (a 15-second gig was still running 38 seconds later; the only such device in twenty recordings); and five between 41 and 95 seconds, at or just after the walk into the Workshop. **Two things learned about the data files:** on a phone, `PLAYTEST: resize <width> 1` is the moment the player leaves (the frame collapses 4 to 5 seconds before `visibility change hidden`); and frame-rate lines carry numbers only on desktop (`stats`), so on a phone a stall shows as missing lines, not low numbers. No `[loop guard]` line in any of the twenty. Build `861a2ce` (the taste of the next blaster, the goal rings on the instruments, Get It Now, and from the commits before it the two goal plates, the news cards, a granny who joins going on stage, auto-retry and the trimmed HUD) went up as `granny-spin-splash-poki-2026-12-07j.zip` (version id `a7d5876c-5971-4ae1-a007-6c5dde1c7e6b`), ran in its Inspector (start, stop and start again in order, the bubble seen in the gig; the same four checks ticked) and **the ninth playtest of ten was started at 21:26**, same settings. Batch averages: 39, 44, 18, 39, 50, 84, 85, 53 s; gigs a player 1.3, 1.8, 1.0, 1.7, 2.8, 3.4, 4.3, 2.6. To read in batch nine: whether sessions carry on past the Workshop's first gigs, and how many players catch the bubble (it sets off about six seconds into the second gig; a caught one shows as a different blaster in Granny's hands, there is no measure event for it yet).
**Poki's ninth playtest (ten recordings on build `861a2ce`) and the overnight build of 2026-12-07 to 08.** The owner's standing note first: **playtests are for seeing where players struggle, not for numbers** ("Do not use them for like quantitative testing. That's the whole point of the player fit test"), so batches are no longer compared by duration. **What batch nine showed.** (1) **Phones were never freezing.** In every phone recording Poki's own frame-rate figures (`stats` on each `fps` line) stop changing one to two seconds before `PLAYTEST: resize <width> 1`, whatever the game is doing: on Poki's mobile site the game stops being drawn about a second before its frame is closed, so the last seconds of a phone recording are always still frames. The "freezes in a Splash Frenzy" read from batches two, three, four and nine were players leaving; the low-power phone mode and the loop guard were built on a wrong reading (both stay: phones measured 35 to 46 frames a second, and the guard costs nothing). (2) **Players left at the game's best moment.** Three of the four watched had just filled the whole band, SPLASH FRENZY was on the wall, and the instruments were then locked gold for five seconds with nothing to do. **Built in answer, and on the owner's requests of the same evening:** (a) **A full band wins the gig** (`FULL_BAND_WINS`, `FULL_BAND_FINALE_MS` 2600 in `config.ts`; `GameScene._onFullBand`): Splash Frenzy plays for 2.6 seconds, the time left on the clock is paid as coins as if the band had gone on at full speed (`waterBonus` in `bigFinishRules.ts`), all three stars are held (`GigScore.lockAllStars`) and the Big Finish runs at once, so play goes straight on to the next, bigger band. A blast that lands during a Frenzy pays coins on the spot (`RewardLoop.frenzyTap`). A gig where the band is never full runs its clock and scores by coins as before. Set the constant to false for the old rule. (b) **The prizes stand on the score bar** (`src/ui/BarPrizes.ts`, rules in `src/scenes/game/prizeRules.ts`; `GoalPlates.ts` deleted): the owner found the two small plates "very unclear, very small. It didn't feel like they were filling up. It wasn't clear what would happen when they filled up." The bar is thicker with a cap that jumps as coins land; the next blaster hangs from it at the coins it needs, in a ring that fills with what is saved; the next world sits at its right-hand end with the number of stars it still needs, and each star won flies into it. The "N to go!" line is gone. (c) **The blaster is won with a celebration** (`src/scenes/game/BlasterPrize.ts`): the moment the counter reaches it, mid-gig, it bursts off the bar to the middle of the screen over turning rays with a NEW flag and its name, then flies into Granny's hands and she fires it for the rest of the gig; when the coins only arrive with the end-of-gig bonuses, the same celebration plays as the next gig starts. The purchase is still made when the gig is banked; one blaster a gig. (d) **The tour beat** (`src/scenes/game/TourBeat.ts`): the owner asked for progress between gigs "on a progress bar that moves in increments" and "some kind of dramatic world reveal". As a walked-on gig opens, a strip of stepping stones (one a star, from the last world opened to the next) lies across the wall, Granny hops one stone for each star just won, and when she reaches the world's picture it swells over the whole screen with the world's name and clears to show the world she is now in. About a second and a half, never waiting for a tap; a granny who joins still gets her card, under the strip. The world and blaster cards of `NewsCard.ts` are no longer shown. (e) **The hint hand is painted** (`public/sprites/ui/hint_hand.webp`, a yellow washing-up glove made in the owner's Flow project and cut with a one-off script; `GhostFinger.ts` keeps the drawn hand as a fallback): he found the drawn one "really weird". (f) "20 SECONDS!" is gone (it landed on the first second of most gigs, over whatever was being announced), and the loop guard's on-screen error line is out (the report to Poki and the console stay). **Consequences not yet measured:** gigs are much shorter when the band is filled (the opening gig can be over in five seconds), so coins and stars come faster than any earlier figure in this file or in `docs/REWARD_LOOP.md` says, and the star targets only matter in gigs where the band is never full. `GameScene.ts` is about 700 lines, well over the 300-line rule, and needs splitting. Seen by Claude at 1280x720 and 414x896 from a fresh save with a mouse: a full-band win, the stones, both blaster celebrations, the Workshop reveal, the painted hand. Not tried by touch; not played by the owner, who has not seen the Flow-made hand.
**Poki, the night of 2026-12-07 to 08: the tenth playtest and the first Player Fit Test.** Build `df9ccb4` went up as `granny-spin-splash-poki-2026-12-08a.zip` (version id `7daf673e-3711-42b1-ba80-83acb66d42ea`) and a tenth playtest (eleven recordings) was read only for anything broken, as the owner asked: none was. The blaster celebration, the full-band finish, the stepping stones and the Workshop reveal all appear in real sessions; no error line in any console; one phone player went through seven gigs in three minutes; the bubble was caught four times and missed four times. Two players left in the second or two after passing a gig, while the stones were on screen: the stretch between a gig completing and the next starting is the one to read in the fit test's funnel. **Poki's Game Events page works** (Game Events, Progress Events: a table of each event with Started / Completed / Failed / Left, filterable by version and device; about 500 plays were already in it from the day's playtests). It counts the actions `start`, `complete` and `fail`, and the game had been sending `pass`, so Completed was empty: `funnel.ts` now sends `complete`, and a full-band win is reported as `band / <gig> / full`. That fix went up as `granny-spin-splash-poki-2026-12-08b.zip` (commit `c86ea1d`, version id `f1786e88-26c7-4556-b005-ac16dd2858ce`; its Inspector run logged `gig workshop complete`; the same four checks ticked). **The Player Fit Test was started at 00:02 on 2026-12-08 on `08b`**, on the owner's word ("run a player fit test overnight"), with Any device and Both orientations; the start dialog asks only for the version, device and orientation, and Poki's notice said **500 gameplays have been requested**. One of the day's two requests is used. The bar is an average playtime over three minutes with a quarter of players at three minutes or more; this run is for the data, not expected to pass. To read in the morning: the fit test's result on the Overview, then Game Events filtered to version `08b` (where players stop, gig by gig; how many full-band wins; bubble caught or missed; blasters handed over), and Poki's Errors page. Not read: Poki's terms PDF could not be turned into text here, so nothing is known from it about automated use of the developer site or about failing a fit test.
**The first Player Fit Test, read at 07:20 on 2026-12-08 (build `08b`, commit `c86ea1d`).** Seven hours after it was started the Player Fit Tests page still said **Running**, with no pass or fail: 500 gameplays requested, **average playtime 1m 30s** (the bar is 3 minutes), median 47 frames a second, "Engaged players 0%" (probably not worked out until it ends). Game Events for the version held **533 plays** (146 desktop, 336 phone, about 50 tablet). **Where they stopped** (share of all plays that started each): loading finished 92% (desktop 86%, phone 95%); Garden gig 1 started 89% (desktop 79%, phone 93%); gig 2 77%; the Workshop 41%; Garden gig 3 20% (players short of six stars); the Kitchen 14%; the Funfair 4.9%; the Disco 2.3%. Of plays that started Garden gig 2, 72% completed it and 16% left in it: the largest single loss. Two-thirds of those who reach the Workshop never reach the Kitchen, and the Workshop is one bucket in the funnel, so which of its gigs loses them cannot be seen. **How fast it goes:** gig 1 starts 7 s into a play and takes a median 14 s; gig 2 starts at 23 s; the Workshop at 40 s. Poki shows no start time for the Kitchen (under 100 plays); at that pace a player arriving there is probably between one and a half and two minutes in (an inference), and only 14% of plays get that far. **Other events:** a full band in gig 1 in 254 plays, gig 2 in 198, the Workshop in 153; first blaster handed over in 412 plays, second 270, third 176; **the bubble was caught in 293 plays and missed in 77**; a rewarded video was watched in one play, and almost nobody fails a gig (0 to 1.4%), so the build shows next to no ads. **Errors page:** no frame error; `Texture key already in use: gun_splashjr` in 118 plays and `gun_hydro_blaster` in 46 (the score bar's prize in `HUDScene` and the prize and bubble in `GameScene` each fetch the same picture through their own scene's loader; harmless, the picture shows, but to be fixed), and `Cannot resume an interrupted AudioContext` in 9. Nothing was uploaded or started after reading it.
**The first Player Fit Test's verdict and the assessment written from it (2026-12-08, later that morning).** The test **completed and failed**: 500 plays, average 1m 30s, **9% of players at 3 minutes or more** (the bar is 25%). Playtime: under 1 minute 246 plays, 1 to 2 minutes 150, 2 to 3 minutes 61, 3 to 4 minutes 19, 4 to 5 minutes 10, over 5 minutes 14. Of the players still there at the start of each minute, 49% left in the first, 59% in the second, 59% in the third: the loss gets worse after the first minute, not better. Players leave **during** gigs they are winning (417 plays completed Garden gig 1 and 411 started gig 2, so almost nobody leaves between gigs; under 2% of gigs are failed; in the 20 latest recordings nearly everyone left 4 to 15 seconds into a gig). The reading: nothing pushes back, every gig is the same gig, nothing builds up that can be lost, the full band plays for 2.6 seconds, and Poki's audience is not the four-to-eight-year-old the game was tuned for; the playtest cycle of 2026-12-07 removed friction step by step and left a game that is used up in a minute. **The full assessment, with five big bets (one growing band per show in place of eight tiny gigs; a race against a rival granny; an opening that lends the best blaster and takes it away; one new thing to do in every world, brought forward; tapping on the beat) and fifteen smaller changes, is in [`reports/Granny Spin Splash retention levers.md`](reports/Granny%20Spin%20Splash%20retention%20levers.md)**, with the research notes behind it in `research_notes/`. Nothing in it is built; the owner has not yet chosen. How the fit test's chart was read: the bars' heights in the page's SVG are in proportion to the plays (the six heights sum to 500).
**The Dry Spell rebuild, begun 2026-12-08 on the owner's word ("do all of this... build everything autonomously... using the most cost-effective models"; he checks in from his phone at milestones).** [`docs/DRY_SPELL_PLAN.md`](docs/DRY_SPELL_PLAN.md) **is the plan of record and wins over everything above and below where they disagree.** In short: a Dry Spell has faded the world to a pencil sketch and silenced it, and Granny's water brings the colour and the music back; one **show** per place with a band that grows through three acts and a wetness meter that can run dry, in place of the eight-gig ladder; a tall painted **map** of the 25 places that colours in as they are restored; a rescued bandleader from each place and a Grand Finale; a music engine with synthesised instruments, other metres, effects, water that sounds like what it hits and one theme played in 25 styles. Built by cheaper helper models from that plan, checked by Claude. Nothing in it goes to Poki without the owner's word.
**The Dry Spell rebuild, first day (2026-12-08; commits `edeb162` to `eda6680`).** Built by Sonnet helpers from the plan, merged and checked by Claude. **The music engine** now plays other metres (`Score.stepsPerBar` 12 with `stepsPerBeat` 3, 4 or 6: 12/8, 3/4, 6/8), chords that stay suspended until the band is full (`suspendUntilFull`, `AudioOrchestra.setResolved`), a filter that opens as the band fills (`fx.fullness`, `setFullness`) and per-score effects (`fx.duck`, `delay`, `chorus`, `crush`, `wobble`); **31 synthesised instruments** (`syn_*`, `src/audio/orchestra/synth/`, no download; a 40-voice cap); **water that sounds like what it hits** (`WaterSound.impact`, materials in `src/audio/asmr/`) and **spinners that hum** up to a note of the chord (`SpinnerHum`), both driven from `WaterCollisions`. The engine files were split to stay under 300 lines (`Harmony.ts`, `StepClock.ts`, `SquirtDirector.ts`, `effects.ts`, `metre.ts`, `instrumentPlayer.ts` and others). **Granny's theme** (`src/audio/scores/theme.ts`) is the Garden's flute tune; **two flagship scores** play it: the Space Station (French house in A minor, 124 BPM, all synths, a robot voice on the tune, the band ducking under the kick) and the Pirate Ship (a 6/8 shanty in D dorian with a synthesised squeezebox, tin whistle and crew shouts). Levels were read with `window.__renderSynths()` and `__renderBands()` (the robot voice, shouts and clap were raised; both bands sit in the Garden's loudness range, no clipping). **Nobody has heard any of it.** **The Show** (`src/scenes/ShowScene.ts`, `src/scenes/show/`, test link `?show=<place>`): three acts with a growing band (`ShowWall`, `Spinner.adoptMotion`), wetness that can run dry (`showRules.ts`), Splash Frenzy for 8 seconds at the end, and **colour returning** (`ColourBloom.ts`: the backdrop is copied once to a pencil sketch, and wet blots erase it around each playing musician; each completed act leaves a share of the picture in colour, `GROUND_SHARE_BY_ACTS`). It banks coins but does not yet save stars. Seen by Claude in the browser pane, sideways at 800x450, with the sound off: the Garden through act 1 into act 2, the Space Station to act 3, the Pirate Ship into act 2. Not played by hand, by touch or by the owner. **The world map** was painted in the owner's Flow project twice: tall for upright screens (`public/sprites/map/map_<n>.webp`, 1080 x 7335) and, after he asked how it would look on desktop and Poki's wide frame, wide for sideways screens (`mapwide_<n>.webp`, 7335 x 1080, the journey left to right); `npm run map` (`tools/stitch-map.py`) joins the panels in `_art_inbox/map/`, and `src/entities/world/mapPlaces.data.ts` holds each place's position on both. **Twelve instruments were painted in Flow** (sheets 7 and 8: synthesiser, drum machine, keytar, robot singer, theremin, turntable, accordion, tin whistle, banjo, ship's bell, spoons, speaking trumpet; 48 pictures now). The owner has seen previews of the two maps and none of the instrument pictures. **In progress when this was written:** the map screen, saving of each place's stars (`showStars`) and the `?dry=1` switch for the whole new flow. **Not started:** the three gestures, visitors and a boss in the show, bandleaders, the chest, the other 23 scores, the economy rescale. Flow's settings were put back to Pro, 9:16, x4 each time. One oddity: `.git/logs/HEAD` once carried a second hard link (its origin not found), which stops the app creating a helper's worktree; rewriting the file as a plain copy cleared it.
**The Dry Spell is now the game (2026-12-08, later; commits to `main` after `eda6680`).** `DRY_SPELL_ENABLED` is `true` (`src/dryFlag.ts`): a first-ever launch plays the Garden's show and every other launch opens on the map; `?dry=0` (test links only) still plays the old gig game, which is otherwise untouched. **The owner played the Space Station and Pirate Ship shows on his phone** ("it was great") and the map ("looks great, and it's nice to explore"); what he asked for is recorded in `docs/DRY_SPELL_PLAN.md` ("Changed after the owner first played it") and built: **the show** has a scramble (short holds, faster wind-down by act, `ACT_DECAY_SCALE` and `crowdFactor` in `showRules.ts`), an act won by keeping the band playing (`stepProgress`; the star fills with gold; the whole band at full at once is a bonus), each act opening cool (`COOL_START_S`), three gestures (`src/scenes/show/gestures.ts`: hold, tap with a PERFECT on the beat, sweep; rings in `ShowRings.ts`; the painted hand teaches each), visitors from act two (`ShowVisitors.ts` over `VisitorDirector`), a chest with the next blaster when a place is first restored (`ShowChest.ts`), an Encore rewarded video on a dry-out (`ShowEncore.ts`), a burst when a musician joins (`ShowFx.ts`) and its sound (`src/audio/orchestra/entrance.ts`, `EntranceDirector.ts`: the band dips while the newcomer calls; `pollEntrances`); **the map** (`src/scenes/MapScene.ts`, `src/scenes/map/`) is home: two paintings (tall and wide), the painted landmarks as the places, Granny walked by tap, hold or keys (`MapWalker.ts`, `walkRules.ts`), a mist line past the next unrestored place, a peek at the world beyond (`MapPeek.ts`), coins to walk over, bands heard near their places (`MapBand.ts`, `mapMusic.ts`), and the advance after each show (`MapReveal.ts`); stars per place are saved (`showStars`, `src/systems/Journey.ts`). **Music:** 45 synthesised instruments, per-seat `tremolo` and `detuneCents`; the Pirate Ship was rewritten twice on his ear (a 6/8 jig "didn't sound much like a sea shanty", a split call and response had "zero tune, it just sounds like chaos") and is now one tune sung right through and doubled by the band; that rule (one tune, always there; no `suspendUntilFull` except the Space Station) is rule 7 of `docs/BANDS.md`, and **all twenty-three worlds other than the Garden and the Kitchen are now written to it** (the last ten, Toy Shop, Funfair, Haunted House, Under the Sea, Disco, Wild West, Speedboat, Beach, Jungle and Antarctica, merged later on 2026-12-08). Outside the first bar most of them use a tune of their own in the style, not the whole of Granny's theme. Keys were spread again with the transposer (eleven tonics). Loudness of every band was read with `__renderBands` on a quiet machine: all within about a quarter of the Garden's level with peaks under 1 after the Beach and the Jungle were trimmed; the Beach, Jungle and Cricket open quieter than the Garden. `tools/transpose-score.py` moves a score to another key. **Checked by Claude in the browser pane, sound off, driven by debug commands, not by hand:** a first launch through the Garden's three acts, finale, chest and the map's advance to the Kitchen; the map sideways (fresh, three restored, all restored) and upright (all restored, before the walking was added). **Not checked:** touch, a real phone, any sound, the frame rate of the per-musician rings, the balance of any act by a person. **Known oddity:** the app refuses to make a helper's worktree while `.git/logs/HEAD` has a second hard link (something re-links it seconds after each commit); worktrees are made by hand with `git worktree add .claude/worktrees/<name> -b <name> main`.
**Update 2026-12-08, Jam mode removed (the owner: "We don't need jam mode. Unnecessary and too complicated and not fun."):** `JamScene`, `src/scenes/jam/`, the `?jam=` test link, `isJamUnlocked` and Home's and the Worlds screen's JAM button are gone; mentions of Jam mode elsewhere in this file are out of date.
**Bandleaders, Dry-lings and the Grand Finale (2026-12-08; built by Claude on the `leaders` branch from the painted pictures of the `art` branch, in three commits after `2c240c5`; `docs/DRY_SPELL_PLAN.md` section 8 item 4).** **Bandleaders:** each place's bandleader (`public/sprites/bandleaders/<id>.webp`, `bandleader.data.ts`) stands left of Granny on the strip between the wall and the wetness bar, 150 px tall (squeezed to as little as 100 where a world's wall comes low; `leaderRules.ts`, tested at every view size). A place never restored shows it as a pencil sketch (the show's `addSketchTexture`, made once) over its colour copy; each act completed fades a third of the sketch away, the third pops it into colour with a hop and a burst (`ShowFx.burstAt`), and from then on it bobs on the beat; in a restored place it is in colour and bobs from the start (`ShowLeader.ts`). The first restoring introduces it for 1.5 s before the end card (its picture large, NEW, its name; `ShowLeaderIntro.ts`, no extra tap). On the map the rescued bandleaders trail Granny along her own path (`breadcrumbs.ts`, `paradeRules.ts`, `MapParade.ts`): at most the six most recently rescued are drawn, 45% of her height, 50 px apart, bobbing while she walks; a new one hops out of its place after a first restoring (`MapReveal`, about 0.65 s added); a band counter pill ("N / 25" with the newest's face, `MapBandCounter.ts`) sits beside the stars pill. The painted chest (`ShowChest`), watering can (the wetness bar's end) and map coin replace their drawn stand-ins; the pictures load on demand (`utils/onDemandArt.ts`, `show/showPictures.ts`). **Dry-lings** (`src/entities/dryling/`, `ShowDrylings.ts`, `Dryling.ts`, `drylingArt.ts`; every number in `dryling.data.ts`): the boss is now "Sir Blowdry". Act two: a small one (sponge, hairdryer, sun lamp or towel by the place's position on the journey) arrives 8 s into the act, settles beside the fastest instrument, which then winds down 3 times as fast and cannot hold full speed (`Spinner.decayScale`, `Spinner.dried`) until 1.5 s of water or three taps soak it. Act three: Sir Blowdry arrives at 16 s or when the star reaches 90% (whichever is first, so he always comes), hovers over the fastest instrument and moves to the next fastest every 3.5 s, blows a baked warm cone and dries (2.5 times as fast) every instrument within 1.6 spinner spacings, and holds the act's star at 90% until soaked; health 2.5 s of water at the first place to 6 s at the last, halved in a first-ever show; both pay a share of the visitors' yardstick (0.03 and 0.12 of `visitorScale`). A shot aimed at one flies over the instruments to it (it is added to the aim points) and a press on one counts as 0.5 s of water (`TapBlast.takeTap`); visitors hold back while one is out. **Grand Finale:** when all 25 places are restored a gold stage button (`FinaleButton.ts`, 112 px, baked) shows under the coin pill with three chimes the first time (`finaleSeen` in the save, default false; `allRestored`, `finaleFanfareDue` in `Journey.ts`) and stays; it starts the show of id `finale` (`?show=finale` also works; `?unlock=all` shows the button). `FINALE_WORLD` (`finale.data.ts`) is the Garden's world with a wider wall: 25 seats in four rows of seven sideways, five rows of five upright (`bandMaxPerRow`, `tests/unit/finaleWall.test.ts`), each hub wearing its bandleader (`SpinnerDef.pictureKey`), the Garden's painting in full colour under a dusk tint with baked spotlights (`FinaleStage.ts`). Acts as usual (`actSizes(25)` is 4, 15, 25); the gentle floor holds in all three, no visitors, no Dry-lings, Splash Frenzy 12 s; the end pays the coins and returns to the map (`FinaleEnd.ts`), no stars, no chest. The score is `src/audio/scores/finale.ts` (G major, 112 BPM, the Garden's chords, Granny's theme whole on the frog's flute with the others doubling it, one seat per bandleader on the instrument its picture holds, journey order; kept out of `SCORES` and joined to it as `ALL_SCORES`, so every general score test covers it while the variety tests that forbid shared chords name it as an exception; `CURTAIN_ROOM`). Measured with `__renderBands`: opening four RMS 0.129 (Garden 0.147), whole band 0.200 (0.187), Frenzy 0.201 (0.199), peaks under 0.91, no clipping. Seen by Claude in headless Chrome with the sound off at 1280x720 and 414x896: the sketched and freed bandleader, the introduction, a small Dry-ling and Sir Blowdry with his cone and ring, the map with the parade, counter and button, and the finale's wall, Frenzy and end; `reports/leaders-check.png`. **Not seen or heard:** any of it by the owner, anything by touch or on a real phone, the finale's music, the cone's look at a distance, the frame rate of the extra pictures on a slow device; the balance of Sir Blowdry's health was not played by a person.
**Update 2026-12-08, the water bar is the act clock and the bandleaders are caged (the owner played a show: "the timer didn't seem to count down in the worlds I was in... it should still be like a time limit counting down", then "seems confusing to have a wetness indicator and a timer. I liked the idea that there is a water level indicator that indicates time left"; and on the bandleaders: "unclear why they're there... locked in a cage... gradually show them getting released and then leap out at the end", then "the creatures are behind the cage not inside it"; commits `fe7c6e0`, `465c594`, `af95308`).** **One indicator:** the water bar along the bottom of a show is each act's clock (`src/scenes/show/showClock.ts`, pure and unit-tested). It starts each act full, drains steadily, never rises, and empty before the star fills ends the show as a dry-out did (same ending, same Encore, which now pours `ENCORE_TIME_S` 20 seconds of water back in). Limits `ACT_TIME_S` 50 / 55 / 80 s (the helper's first figure was 35 / 30 / 45, 1.6 times a driven player's time; lengthened before any upload because Poki's newcomers have always been far slower than a driven player, and the time bonus cut to 0.6 of a tick a second to keep a first journey under 9,999,999; a caged bandleader also starts half in colour, `CAGED_COLOUR_SHARE`, because a pale sketch behind grey bars could hardly be seen). The driven player keeps two thirds of the band at full (Garden 20.7 / 14 / 21.6 s, Pirate Ship 20.7 / 18.3 / 35.5, Space Station 20.6 / 18.1 / 26.6); the limits are 1.5 times as long in a first-ever show, 1.25 after two run-outs in a place (`isEased`), none in the Grand Finale. The debug player is idealised, so real players are probably slower: retune the one constant from Poki's data. In a first show's acts one and two the bar waits at a floor and breathes instead of running out. A won act pours the water left out as coins, one full-band tick a second without the groove (`TIME_BONUS_TICKS_PER_S`, so a first journey stays under 9,999,999: `tests/unit/showEconomy.test.ts`), flying from the bar to the coin counter (`showWater.ts`), and the bar refills with a splash as the next act begins. The last 5 seconds turn the bar Heat Orange, pulse once a second and play the orchestra's `tick()`. **Wetness as a separate life is gone** (`wetnessRate`, `heat`, `GAIN`, `DRAIN`, `COOL_START_S`, `ACT_WETNESS_BONUS`, `LOW_WETNESS`, the PERFECT nudge): the colour bloom (`bloomRules.ts`, `ColourBloom.ts`) now reads the band's mean charge where it read the wetness; `__showDebug.state()` reports `water`, `timeLeft` and `timeLimit`, and `__showDebug.setTime(seconds)` sets the clock. `TimerDial.ts` is untouched and unused. **The cage** (`ShowCage.ts`, `cageRules.ts`, `cageArt.ts`; the leader's code in `ShowLeader.ts`): a place with fewer than three stars has its bandleader in a two-layer painted cage (`cage_back`, the creature standing on its floor at `CAGE_FIT`, `cage_front` with three golden padlocks; baked stand-ins if a picture does not load) beside Granny. As a show opens the cage rattles and the padlocks glint in turn as the HUD's stars pulse; each act won flies a spark from its star to its padlock, which pops and falls while the creature jumps; when the show is won for the first time the cage bursts (its halves fly) and the creature leaps to the middle of the stage into the introduction. A show that ends early leaves it caged; a place with three stars has no cage (`isFreed` in `Journey.ts`; the intro and the chest follow it, the chest still on the first star). On the map the next place's bandleader stands small and sketched in its cage by the landmark and rattles (`MapCaptive.ts`). **Poki's funnel** (`funnel.ts`): `show/<bucket>/start|complete|fail`, `act/<bucket>-<1..3>/start|complete|fail`, `leader/rescued/complete`, `dryling/small|boss/start|complete`, `encore/watched/complete`, with buckets garden, kitchen, workshop, toyshop, later, finale; gameplay start and stop were seen alternating strictly through acts, the introduction, the chest, a time-out and an Encore. Seen by Claude in headless Chrome driven by the debug hooks, sound off, at 1280x720 and 414x896 (`reports/cage-clock-check.png`); not tried by touch, on a real phone, or by the owner.
**Poki's first playtest of the show (eight recordings on build `08c`, version `60c6405f-6555-43ad-8f49-91da1fd96cd6`, 2026-12-08) and the easing after it.** Read from the recordings' data files (the new `show/...` and `act/...` events make each player's path one line). **Nobody finished act two of the first show.** Two phone players spent 50 and 110 seconds in act one, one or two of the four instruments going at any moment, and the star never filled; three desktop players won act one in 10 to 22 seconds and then worked at act two's seven instruments for 15 to 48 seconds, the band dying behind them as fast as they revived it, and left; three of the four who met the small Dry-ling never squirted it. No error in any console; phones ran at 33 to 52 frames a second. The cause was the show's rules, tuned by a driven debug player and by the owner's own play: the star filled only while more than 55% of the band was playing and DRAINED below that; a plain stream gave a struck or swept instrument 0.35 or 0.25 of its fill (three of the Garden's first four are struck or swept, and newcomers only point); the wind-down was 1.7 / 2.7 / 1.8 times the gig game's. **Changed (commit after `b3d8557`):** any music fills the star in proportion to how much of the band is playing, and it never drains (`STAR_MIN_MEAN` 0.1, `stepProgress`), so the clock is the only thing to lose to; the stream gives struck and swept instruments 0.7 (`STREAM_FILL`), so the right gesture is quicker, not required; holds 2.0 / 1.6 / 1.3 s and wind-down 1.2 / 1.8 / 1.5 (`ACT_HOLD_MS`, `ACT_DECAY_SCALE`); the small Dry-ling comes from the third place of the journey and Sir Blowdry from the second (`fromPlace` in `dryling.data.ts`, `smallDue` / `bossDue`), so a first show has neither. The lesson, again: a driven player and the owner both overstate a newcomer several times over; tune the first show from recordings. Unit tests only; not yet seen in new recordings.
**The journey ramp (2026-12-08, the owner: "We want players to advance through a few worlds to begin enjoying the map and get hooked. Rapid advancement at first and gradually slow to keep them grinding?").** `src/scenes/show/journeyRamp.ts` (pure, unit-tested) paces a place's show by where it stands on the journey: the Garden's star fills 1.7 times as fast, its instruments wind down at 0.7 of the plain rate and its last act seats 8 musicians, not 12 (acts of 4, 5 and 8); the next two places step toward plain (1.5 / 0.8 / 9, then 1.3 / 0.9 / 10); the fourth place has its whole band; and from there the star's fill falls in a straight line to 0.65 and the wind-down rises to 1.5 at the last place, so shows grow longer and more of a scramble. The Grand Finale is untouched. `ShowState.fillScale` carries the fill; `gigForBand` applies the wind-down. Driven from a fresh save in the browser pane: acts of 4, 5 and 8, no Dry-ling, the show won. Not yet in an uploaded build when this was written.
**Poki's second playtest of the show (ten recordings on build `08d`, version `024fb602-aec1-4f91-8915-e73c4e90e097`, 2026-12-08) and the build after it.** With the easing, eight of ten finished act one (8 to 26 s) and three finished the whole first show (53 to 69 s); nobody had in the first batch. No error in any console. **Where they then left: at the pauses.** Two of the three who finished left on the end-of-show card 3 and 7 seconds after it appeared; the third pressed on, was shown a commercial break before the second show and left 11 seconds into it. The owner's steers the same afternoon: rapid advancement first and slower later (the journey ramp, above), and "make the dry-lings negative impact more obvious... a big red flash or shake or danger icons... show coins being removed... when killed the player gets coins back... Same with the other creatures that block the water". **Built (commits `cb9c103` to `3804c7e`, merged):** (1) **the journey flows on by itself** (`src/systems/autoAdvance.ts`, `src/ui/CountdownBar.ts`, `EndCountdown.ts`): the end card goes on 2.5 s after its last element lands (3 s and a replay after a show with no star; an Encore button gets 3 s on screen first and touching it stops the countdown), the map colours the place in, walks Granny on and starts the next show 1.5 s after she arrives, any touch or key on the map cancelling that for the visit; the automatic path never asks for a commercial break, and a pressed start asks only after three finished shows and 150 s since the session's first `gameplayStart` (`breakAllowed`). (2) **Menace** (`src/scenes/show/menace/`, `COLOUR.danger`): a Dry-ling, blocker or thief arrives with a red flash, an edge pulse and a shake (not on `LOW_POWER`), wears a pulsing danger badge, puts a red ring on every instrument it hurts and takes coins from the show's total every half second (`ShowPay.steal`), a count growing over its head; soaked away, what it held bursts back with its bonus and the hurt instruments spring to full; an act won returns it, a show that ends loses it. (3) A Dry-ling untouched for 3 s gets the hint hand; the gesture hand shows only after 2.5 s with no instrument rising (`hintRules.ts`), one hand at a time. (4) The end card lays out stars, blaster, coins and buttons in their own rows (`endCardLayout.ts`). (5) The map's caged bandleader stands on the far side of the landmark from Granny (`captiveRules.ts`). Seen by Claude from a fresh save in the browser pane, driven: Garden show, card, map and the Kitchen's show starting by themselves, no error. Build `08e` for Poki is this state.
**Poki's third playtest of the show (ten recordings on build `08e`, version `93f12d8a-1553-4851-8620-9f2ad759a50f`, 2026-12-08) and build `08f`.** Nine of ten finished act one (6 to 28 s), seven won the whole first show (in 30 to 56 s), two went on through a second, and one phone player restored four places (Garden, Kitchen, Workshop, Toy Shop) in 3 minutes 50, soaking Sir Blowdry three times in 3 to 6 seconds each. The automatic hand-over worked in every recording that reached it; the one commercial break seen came at 160 s on a pressed start, as the rule allows. No error in any console. **Where they left:** four of the seven who won the first show went in the stretch between winning act three and the next show starting, which measured 23 to 27 seconds (two during the 8-second Splash Frenzy, two as the map opened). Phones were slow: 5, 17, 21, 37 and 58 frames a second in the five phone recordings (the show's rings, colour bloom and menace effects have not been measured on a slow device). **Changed for `08f`:** Splash Frenzy at the end of a show is 4 s, not 8 (`FINALE_FRENZY_MS`); the end card goes on after 1.5 s, not 2.5 (`END_CARD_AUTO_MS`); the map's reveal is quicker (`GROW_MS` 700, `PEEK_AHEAD_MS` 700, `STARS_HOLD_MS` 400 in `MapReveal.ts`) and the next show starts 0.7 s after Granny arrives (`MAP_AUTO_START_MS`). The Player Fit Test runs on `08f`.
**Update 2026-12-08, one clock for the whole show (the owner: "It's super confusing that the water level goes up and down... the player has no idea why the water level is going up and down nor how long they have left"):** the water bar was a clock per act, emptying into coins and refilling between acts. **It is now one clock for the whole show and it only goes down**: full at GO, draining only while an act is being played (it holds still between acts, introductions, cards and a pause), never rising except for one Encore pouring `ENCORE_TIME_S` (20 s) back in. The show's time is `SHOW_TIME_S` 110 s divided by the square root of the place's `fill` (`journeyRamp`), rounded to 5 s (`showSeconds` in `showClock.ts`): 85 s for the Garden, 105 for the fourth place, 135 for the last, then 1.5 times in a first-ever show and 1.25 times when eased. The first show's floor (15% of the whole time) holds the bar in acts one and two; in act three it can run out (same dry-out and Encore as before). **One payoff:** the third star pours the water left out as coins once (`pourWater`, now one pour with no refill) on the whole show's seconds left. The last `URGENT_SECONDS` (now 10) turn the bar orange and tick. Per-act limits, `actLimitMs`, the refill splash between acts and `ShowHud.release` are gone; `startShowClock` and `setActFloor` live in `showWater.ts`. The economy test models one clock per show and passed with no retuning. Seen by Claude in headless Chrome (water logged through a Garden show with `__showDebug.step`: never rose, held through waves, held at the floor in the first show, ran out in act three, Encore poured back to 20 s; `reports/one-clock-check.png` at 1280x720 and 414x896); not played by the owner, not tried by touch.
**The map made clear, and the whole of it open to explore (2026-12-08).** The owner, opening the map: "it looks like you are being directed to the second world and that the first is complete and you have already earned the stars. Make it clear which world you are being directed to but you can peek ahead. Also allow the player to explore more of the worlds ahead... or allow full map exploration for fun?" **Built (in no uploaded build yet):** every place is exactly one of three states (`src/scenes/map/placeStates.ts`, pure and unit-tested): **done** (colour, a green tick, the stars earned in gold and the missing ones small and pale), **next** (the only gold ring, a big bouncing arrow, its caged bandleader, no star pill, and a marching dotted trail from Granny along the journey's road whenever she is not at it: `trailRules.ts`, `MapTrail.ts`) and **later** (pencil sketch with a padlock on every one, no stars; a tap only wobbles the padlock). The bottom plate names the next place with no stars unless Granny has walked up to a done one (then its Cloud ring and stars show; walking away goes back to the next place); PLAY starts the selected place wherever she stands. **The mist line and the peek are removed** (`MapMist`, `mistRules`, `MapPeek`, the walker's limit: the pencil sketch is the only lock; the reveal no longer glides ahead to a peek), so she walks the whole map either way up and coins are sprinkled along all of it. Near a place for later its caged bandleader fades in, sketched, and rattles once (`MapTease.ts`, `teaseRules.ts`: at most 3, pictures fetched when first wanted). A round compass "take me back" button (`BackButton.ts`, 112 px, needle toward the next place) shows whenever the next place is off screen; it hurries Granny back at 3.2 times her speed. **Panels load on demand** (`MapPanels.ts`, `panelRules.ts`, `initialPanels` in `mapLoading.ts`): only the panels around where she starts load with the scene (the tall map also its first, for the sky colour), and the rest are fetched once as they come within three quarters of a window of the view; until then the page colour shows. Granny now starts beside the next place. Seen by Claude in headless Chrome at 1280x720 and 414x896 with the sound off (fresh save, Garden done, walked far ahead, the far end, the back button, the advance after a show: `reports/map-clear-check.png`); not tried by touch, on a real phone or by the owner. The commits are one code commit rather than two, as the two changes share files.
**Holding music (2026-12-08; the owner: "There is also no audio upon game start, only after 3,2,1... need a nice soundtrack for menu and holding music in worlds before you start blasting?"; details in `docs/BANDS.md`).** Found first: before this the map was silent except within earshot of a place's band, the pickers and the pause screen were silent, and a show was silent until the count-in's "3" (or the first tap of a first show), because the orchestra was only started by `CountIn`. **Now:** (1) **Granny's travelling theme** (`src/audio/scores/travelling.ts`, id `travelling`: G major, 90 BPM, music box on the whole theme over harp, viola, bass, shaker, kalimba and flute) plays through its own `AudioOrchestra` instance on its own bus (`src/audio/MenuMusic.ts`, `menuMusic`, `audioBus.bus('menu')`): on the map whenever no place's band is the music (`placeIsHeard` in `mapMusic.ts`: a place takes over within about 200 px and gives back beyond about 250; the places are only 200 to 350 px apart, so on a fully restored map the theme is mostly heard off the path, and for a new player, whose later places have no band, for most of the walk), cross-faded over 600 ms with the place's band; at 60% under the Blasters, Grannies and Worlds pickers and the pause screen; and it is never restarted by moving between them (checked: its step counter only climbs). A show releases it as it opens. (2) **A show hums its tune from the moment its scene opens** (`src/scenes/show/showMusic.ts` starts the show's orchestra in `ShowScene.create`; `CountIn` carries on instead of restarting): the bed plus the place's tune, whole, on a pale music box through a closed low-pass (`HumDirector`, `humRules.ts`), fading out as the band fills (gone at a mean charge of 0.3 of the whole band) and coming back, slowly, if the whole band stays quiet for 1.8 s; the Grand Finale hums Granny's theme. (3) The place bands' own level moved off the master gain onto `audioBus.bus('band')`, so the map's fades no longer scale the sound effects. (4) `main.ts` now calls `audioBus.init()` as well as `resume()` on every press, release and key, so the first press of any scene starts what is waiting (the audio context is made early and stays suspended until then; a browser plays nothing before the first press, so the very first frame is still silent). Ads and mute: everything reaches the speakers through `audioBus.master`, so `AD_MUTE_HOOKS` and `mute()` silence both buses (checked: RMS 0 during a fade-out and when muted). **Levels, read offline** (`__renderBands(['travelling'])`, `__renderHum()`): travelling 0.086 to 0.088 RMS (about 60% of the Garden's opening four, 0.143), peak 0.52; the show's pale opening 0.045 (Garden), 0.036 (Pirate Ship), 0.039 (Space Station), 0.046 (Finale) = 25 to 32% of it, peaks under 0.33, no clipping. Seen by Claude in headless Chrome over DevTools (scene by scene: the theme's level and step, the hum's level as the band was filled, pause, ads); **nobody has heard any of it**.
**The climax and the rescued band (2026-12-08, on the owner's words after playing: "It's not very visible when the [padlocks] are removed... It feels like there's no climax when you achieve the goal, which is when you earn the third star and release the creature. That should be a big moment... 3rd padlock break, game climax, water turn to money, animal leap out, cage shatter", and "tucked at the bottom like a collection that grows").** New in `src/scenes/show/climax/` (timings, sizes and caps in `climax.data.ts`; pure parts in `climaxRules.ts`, unit-tested in `tests/unit/climaxRules.test.ts`). **A padlock breaking** (acts one and two, inside the 1.5 s wave): the star swells, flies as a golden comet with a trail to its padlock, a 120 ms hit-stop (`ShowClimax.frozen`: `ShowScene.update` returns early; tweens and effects play on), the padlock swells 3.4 times, cracks white and bursts into gold shards and a ring (`padlockBreak.ts`), pays `padlockBonus` (a treat visitor's pay, `VISIT_PAY.treatFraction` of `visitorScale`) through `ShowPay.payBurst`, clangs (`WaterSound.impact('metal')`) and the orchestra cheers; the cage rattles, the leader hops, the locks left glint in turn. **The third star** is one sequence (`climaxTimeline`, ms after the star fills, caged leader): flash, hit-stop and every instrument gold (`ClimaxGold`) at 0; the comet at 150; the big padlock breaks at 630 (hit-stop, swell, crack, burst by about 1,120); the cage shatters into a grid of cropped pieces (`CageShatter.ts`, shockwave ring, camera shake) at about 1,180; the leader leaps in an arc to the stage beside Granny (`leaderMoves.ts`, `ShowLeader.leapToStage`) and dances on the beat through the Frenzy; at 1,500 the water turns gold and pours out as a fountain while the time bonus is paid in eight chunks, a gold coin shower rains over the stage and Granny's stream fires gold (`ClimaxMoney.ts`); when the Frenzy ends the band and the leader bow (`ShowClimax.bow`). The sequence still ends when the Frenzy does (the leap used to come after it, so third star to end card is about 0.65 s shorter on a first rescue). A replay of a freed place keeps the flash, the leap, the money and the bow; the Grand Finale keeps the flash and the gold shower. `__showDebug.state().climax` names the beat. The old spark, `ShowCage.burst` and `ShowLeader.breakOut` are gone; `pourWater` became `pourPlan`. **Caps:** 120 pooled particles (coins, shards, trail dots), 24 cage pieces, 6 rings and glows; on `LOW_POWER` 41 particles, 8 cage pieces, no camera shake or full-screen flash, no per-instrument glows. **The rescued band** (`src/scenes/show/row/`, `rescuedRules.ts` pure and tested): the leaders already freed stand in a row of 58 px figures just above the water bar on Granny's free side (right), newest nearest her, 48 px apart, up to 8 sideways, 5 upright, 4 on a phone, ending in a "+N" pill when there are more; the place's own leader and the Grand Finale have none. They bob on the beat with a staggered phase, hop when a padlock breaks, lean and shiver when a Dry-ling or blocker arrives, and dance through the Frenzy; the newly freed leader runs to the front spot under the band's bow (`ShowClimax._joinRow`) and the others shuffle along. Pictures of at most the shown leaders are fetched with the show's (`queueRescuedPictures`). Purely for show. Seen by Claude in headless Chrome (software GL, screencast) sideways at 1280x720 and upright at 414x896 from a fresh save and from a save with eleven freed (`reports/climax-check.png`), a replay of a freed place and a dry-out ran without error; no sound heard, no touch, no real phone, not played by the owner.
**Jeopardy and a real shop (2026-12-08, the owner after playing the Dry Spell build: "It feels like you can't fail. There is no jeopardy. No almost... They just autoadvance through worlds and they don't get any harder... the guns don't feel earned... No one will ever visit the shop. There is no transaction moment"; "30 seconds felt like a good duration to try to get three stars then either try again or proceed"; "The stars go up from 1 complete to 2, then... goes back to 1 star").** Built in six commits on branch `jeopardy`, not merged; see `docs/REWARD_LOOP.md` ("Jeopardy and a real shop") for the numbers. (1) **The star bug:** the act's progress of 1 was still held when the HUD moved to the next star, so star two showed full gold for the wave and fell to empty when the next act began; star fills now come from the acts done (`starShare` in `src/scenes/show/showHudRules.ts`), an earned star is solid gold, the star in hand is an outline filling with gold. The HUD's coin counter now starts at 0 and shows only this show's haul; the end card shows the haul ("+N") and the bank counted up. (2) **Every show is one 30-second run** (`SHOW_TIME_S`; the first-ever show keeps its 1.5x clock and floor, the eased 1.25x and the Encore's 20 s stay, the Grand Finale has no clock). Difficulty is how fast the star fills (`journeyRamp.ts`: 2.5 / 2.2 / 1.57 for the first three places, then `LATER_FILL_KNOTS`) and the blaster held. The last 5 seconds count down in big numbers on the wall with a pulse at the screen's edges and the caged bandleader shaking (`ShowCountdown.ts`; no edge pulse on `LOW_POWER`). (3) **You only move on by freeing the bandleader:** from the third place a place is passed only with all three stars (`isPassed`, `starsToPass` in `Journey.ts`; the first two take any star); with fewer the end card says "Almost!" with the padlocked cage and the same place replays; the map keeps it as Next with the stars so far; saves keep `openedPlaces` so an older save loses nothing; the funnel reports an Almost! as `show/<bucket>/fail` and `almost/<bucket>/complete`. (4) **Blasters are bought, and a stronger one is how you win:** each place has a stride of ladder rungs (1, 2, 3, 4 by position) and an expected rung (`src/systems/blasterNeed.ts`: places 0, 2, 3, 7, 8, 16, 17, 24 expect rungs 0, 2, 4, 12, 15, 39, 43, 71); the star fills at 0.55 with the previous place's blaster or weaker, 1 with the expected one, linear between, +0.08 a rung above to 1.3. The map plate shows the bolts the place asks for (green when enough, red and pulsing when short; the BLASTER card bounces then and whenever the next blaster can be bought; `PowerReadout.ts`). Chests give coins (a third of a middling show), never a blaster. When the next blaster can be bought a gold BUY shows on the end card and the Blasters screen: the bank's coins pour into the blaster (`src/ui/CoinPour.ts`), then the reveal plays. **A winning run never waits** (the owner's correction, same day, from Poki's fit test: 44% of players who won the first show left before the second began): on a passed place's card the offer, the chest and the bank count-up play beside the automatic move-on, which is as fast as before (third star to the next show's first playable frame: 18.9 s before these changes, 15.8 to 15.9 s after, first Garden show from a fresh save); on an Almost! card the replay waits up to 6 s for a BUY and starts straight after the reveal with the new blaster. The map's card has no BUY: pressing it opens the Blasters screen. (5) **Economy** (`showEconomy.ts`, `ladderPricing.ts`, `gunPrices.data.ts`): each rung costs about 85% of what one middling attempt at its place pays with the rung before; the first twelve rungs cost 0, 0, 0, 4,200, 6,700, 6,700, 9,400, 9,400, 15,000, 15,000, 18,000, 18,000; the last eight are prizes rising to 5,000,000. **Seen by Claude** in headless Chrome at 1280x720 and 414x896 with the sound off, driven by debug commands (`reports/jeopardy-check.png`); the show was timed with a driven player who keeps two thirds of the band at full speed. **Not seen:** touch, a real phone, any sound, a human play, Poki; the balance bot was not re-run; the timing is one run per cell and varies by about a second.
**The white screen on arriving at a new place, and the economy retuned (2026-12-08, later; the owner on his phone).** (A) "After completing a place, I advance to the next place and then seem to appear on kind of a blank white screen": `ShowScene` fetched its backdrop and pictures in `preload` with nothing drawn, so a place whose pictures were not cached showed bare page colour until they arrived (reproduced in headless Chrome with the cache off and the network throttled to 200 KB/s and 300 ms: blank frames between the map and the next show), and the map opened over panels not yet fetched. Now a show prefetches the next place's backdrop, visitors and pictures and the map panels around the next place in the background (`utils/artGate.ts`, `scenes/show/placeArt.ts`, `placeArtFor.ts`), a scene leaving for a show or the map holds on its last frame until they are in (8 s, one retry, then it carries on with the drawn backdrop; `artGateRules.ts`), the map preloads the panels around where Granny walks to, and a show that still has to load shows the loading bar. (B) The owner had "a huge amount of money" in the Bowling Alley: buying is now strictly the next rung (`UnlockManager.nextGunId`; the rewarded grant too), a save with no `economyVersion` has its bank cut once to 1.5 times the price of its next rung (`systems/economyMigration.ts`), and from rung 5 a rung costs twice an attempt's pay, tuned with a simulated journey test (`tests/unit/journeySim.test.ts`: a middling player now needs 3.0 attempts a place from the fourth, it was 1.05); the prices quoted in the Jeopardy paragraph above are out of date (`docs/REWARD_LOOP.md` has the new ones). Seen by Claude in headless Chrome with the sound off; the white screen was checked on a throttled desktop-size page only, not on a phone.
**The map waits, the blaster offer, a two-second reveal, map coins (2026-12-08; the owner after playing on his phone: "When you complete a place, you then move to the next place automatically before you've had a chance to decide... So no one ever ends up buying a new gun... it feels more empowering for the player to click to enter the new world"; "this kind of gun reveal is a bit slow and a bit boring. It probably needs a skip button, and... this strange kind of white pill"; "in the gun shop we have this play button next to the gun... a strange extra feature"; "coins scattered on the map far ahead... What have you done to earn those coins?").** Five commits on branch `map-choice`, not merged. (1) **The map waits**: after a show the end card still goes on to the map by itself and the map still colours the place in and walks Granny to the next place, but **the next show starts only when play is pressed or the place tapped** (`MAP_AUTO_START_MS` and the map's countdown bar are gone; the play button swells and settles, `PULSE_SCALE` 1.12; the pressed-start commercial-break rule is unchanged). (2) **A BUY offer rises over the BLASTER card** whenever the next blaster can be afforded (`src/scenes/map/MapOffer.ts`, `OfferHost.ts`, pure `offerLayout.ts`): a 304 x 300 panel with the blaster's picture 150 px, a NEW flag, a gold BUY of 97 px (coin and price) glowing and bouncing, a close cross (96 px zone) that puts it away for the visit; if the selected place's power readout is red the red bolts are echoed on it and it pulses faster. Sideways it stands above both cards, its right edge 8 px past the BLASTER card's (the map keeps its places clear of that); upright it stands above the place's plate and power row and the map opens with the next place above it (`offerLayout().focus`). BUY pours the bank's coins into the picture, buys and equips, plays the reveal, then the map restarts (`afterPurchase`) so the cards update; a follow-up offer rises after 700 ms. (3) **The reveal is a slam** (`src/ui/GunReveal.ts`, `reveal/`): a flash and camera shake at the first frame, pan 360 to 560 ms by rarity, the shot, the name, the targets, about 2 s to the numbers (common about 2.0 s, legendary about 2.2 s), POWER counting up, then the reveal **closes by itself 1 s later with the blaster equipped** (`CLOSE_AFTER_NUMBERS_MS`; a tap anywhere or SKIP closes it at once); there is no USE IT / Later and no rows. The SKIP button is at the bottom centre of what the screen shows, at least 96 screen px tall at any zoom, from the first frame (`SkipButton.ts`, `skipRules.ts`; it was cut off at the right edge upright). (4) **The Blasters screen has no preview button and no "see it blast" anywhere** (preview mode, `buildPreview*`, `GunRevealRows.ts` deleted); an owned blaster is tapped to use; the next one has one BUY over a bar of coins held (greyed when short) and, when the rewarded video is ready, the gold clapperboard beside it. (5) **Map coins are what the passed places pay** (`mapCoinRules.ts`, `walkExtras.coinSpots`, `MapCoins.ts`; the old sprinkling and `MAP_COIN_VALUE` are gone): at most 8 (`MAP_COINS_MAX`), 2 by each of the last 4 passed places (`isPassed`), none before a place is passed and never in the sketch world ahead, drawn 1.4 times bigger with a glow and a slow bob, together worth 30% of the next blaster's price (`MAP_COINS_SHARE_OF_NEXT`, split evenly, each tidied to 2 significant figures; with every blaster owned, 30% of the last place's pay); a pickup pops "+N" and flies to the counter and, if that makes the next blaster affordable, the BUY offer rises at once. **A fresh set is minted after every show, win or lose** (`bankShow`), kept in the save (`mapCoins`: serial, count, value, taken), so reopening the map or coming back from the Blasters screen never mints more. Model (`tests/unit/showEconomy.test.ts`): a first journey pays about 4.08M; one set at every place adds about 0.44M, three shows a place about 1.3M, so the total stays under the 9,999,999 cap. **Seen by Claude** in headless Chrome at 1280x720 and 414x896 (and 820x1180 for the reveal) with the sound off: the map after a first Garden win waiting with the offer, the pour, the reveal frames with SKIP on screen, the Blasters screen, the coins by the passed places and a pickup (`reports/map-choice-check.png`); Poki's gameplay events alternated strictly through show, map, purchase and a pressed start in two clean runs. **Not done / not seen:** the sixth item (a twinkling parcel lending an advanced blaster for one show) was not built; the "+N" frame is in the picture only as the coin leaving; touch, a real phone and sound were not tried; the owner has not played it.
**The second Player Fit Test (build `08f`, version `6fc285b7-bb69-40ce-886f-c7838784ffad`, started 17:02 on 2026-12-08; read at 486 of 500 plays, still Running, so no verdict or playtime chart yet) and where the game stood at the end of 2026-12-08.** Average playtime **1m 31s** (the gig game's test: 1m 30s): the show game in its easy form did not move it. Game Events (page `/playerfit` for the tests, `/game-events/progress-events` for the table; all versions together, but the `show/...` events are almost all `08f`): 514 plays started the Garden show; act one was won by 87%, act two by 87% of those who started it, act three by 81% (about 307 plays, 60% of starters; `leader/rescued` 267); **only 173 started the Kitchen's show**, so about 44% of the plays that won the Garden left in the hand-over (end card, map, about 13 s without play); about 104 won the Kitchen and 66 started the Workshop (the same loss again). Almost nobody failed (0 to 3%). Sir Blowdry was soaked in 93% of the plays that met him, the small Dry-ling in 52% (before the menace treatment). The Errors page was not read. **The owner's direction after playing that evening** (all built and merged by `a0383a7`, each with its own dated paragraph above): one water clock per show; a loading backdrop; clear map states and a fully walkable map; holding music; the padlock comet and the climax with a row of rescued bandleaders; jeopardy (30-second shows, three stars to pass from the third place, "Almost!"), blasters bought with a pour and a quick reveal, each place a climb of one to four blasters, an economy checked by a simulated journey; the map waits for a press and offers the affordable blaster; map coins only by passed places, worth 30% of the next blaster a set; late art held for (the white screen). He chose the map as a stop the player presses through, knowing it goes against the hand-over figure above ("it's more empowering"). **Not built:** the twinkling parcel that lends an advanced blaster for one show (specified; the helper ran out of room). **Not uploaded:** the zip of this state is `_poki/granny-spin-splash-poki-2026-12-09a.zip` (SHA-256 `df0df12f...462934`); weekly usage stood at 59% against the owner's 60% line, so the upload, a playtest and the third fit test wait for his word (Poki's two fit-test requests for 2026-12-08 are both used).
**Poki, the night of 2026-12-08: build `09a`, its playtest, the second fit test's verdict and the third fit test started.** On the owner's word ("Yes, go to 61%") the zip of `a0383a7` went up as `granny-spin-splash-poki-2026-12-09a.zip` (version id `39bb8620-5d81-4314-908f-05252832287c`); in its Inspector the map waited for a press, a Kitchen show ran as one 30-second bar, start and stop alternated, no error (the helper, clicking deliberately, lost the Kitchen's third act to the clock while soaking Sir Blowdry, and play went on with two stars). **Its playtest (eight recordings read from the data files, no error in any):** all eight won the Garden's show with three stars in 14 to 37 s; three went on to win the Kitchen (Sir Blowdry soaked in 2 to 12 s); **one desktop player bought three blasters from the map's offer** (26 s, 31 s and 72 s in: the first purchases ever seen in a recording); nobody reached the third place, so the jeopardy was not seen. **Nobody left during a show**: every one of the eight left at an ending or on the waiting map (three phones 2 to 6 s after winning the Garden, during the climax or the introduction; three on the map after 9 to 16 s without pressing play; one a second after winning the Kitchen; one after its third act). **The second fit test (`08f`) completed and failed:** 500 plays, average 1m 31s; playtime read from the chart's bars (now two bars a bucket, `08b` then `08f`): under 1 minute 251 plays, 1 to 2 minutes 136, 2 to 3 minutes 56, 3 to 4 minutes 22, 4 to 5 minutes 10, over 5 minutes 25, so **11% at 3 minutes or more** (`08b`: 9%; the bar is 25%). **The third fit test was started on `09a` at 22:58 on 2026-12-08** (Any device, Both orientations; Poki accepted it although two had been requested that calendar day; started by Claude from the Player Fit Tests page, `/playerfit`, "New Player Fit Test"). To read when it completes: the average and the chart; Game Events for `show/...`, `act/...`, `almost/...` and `blaster/...` (how many reach the third place, how many meet "Almost!", how many buy); the share that start the Kitchen after winning the Garden (56% on `08f`, with the automatic hand-over; `09a` waits for a press).
**One blaster a show, slower money, harder stars (2026-12-09; the owner after playing: "Too many guns won at once after each place", "you underestimated how many stars earn each place"; branch `econ-stars`, details in `docs/REWARD_LOOP.md`).** (1) Buying is locked after a purchase until the next show is finished (`systems/purchaseLock.ts`, save field `purchaseLockShows`); the Blasters screen shows a greyed BUY with a padlock, and map or end-card offers do not rise while it holds. (2) `PAY_SCALE` 0.6 (`scenes/show/payScale.ts`) multiplies everything a show pays by scaling the played blaster's coin boost; the chest is a tenth of a win; prices were re-derived (rung 3 is 3,600, rung 8 22,000, rung 43 about 130,000). (3) From the second place the star fills 0.8 times as fast, never below 1.3 (`journeyRamp.ts`). (4) The first time the bank reaches the next blaster's price during a show a NEW celebration bursts off the coin counter and leaves a badge (`AffordCue.ts`); nothing is bought. A simulated journey needs about 3.7 attempts a place from the fourth place. Bot and unit-tested only; not seen in a browser or played by the owner.
**The blaster in your hands (2026-12-14, from `reports/PFT diagnosis 2026-12-14.md`; commits `3f4bdd2` to the one after `ae2b2a1`).** Built by Claude, not played by the owner, not tried by touch. **D1:** a painted FIRE button (Flow, `public/sprites/ui/buttons/fire.webp`; baked fallback) at the right edge with a ring of pressure pips, on desktop and phone (`src/scenes/show/pressure/`); every press (button, click, finger, Space held) is a blast and adds pressure (`pressureRules.ts`: it drains, 12 presses reach a 2 s MAX surge that fattens the jet and the fill; idle water is exactly as strong as before, so doing nothing is never harder than it was), a faint dotted aim line (`AimLine.ts`) thickens when over an instrument. **D3:** a hit chain (`juice/`: a link is a hit on a different instrument within 1 s, words NICE / WOW / SPLASH at 3 / 5 / 8, a small coin pay from the third link, a fizzle with no penalty), a 60 ms hit-stop, droplets and "+N" when an instrument reaches full. **A (helpers):** each rescued bandleader throws a drop of water at the quietest free instrument every 1.2 s from its spot in the rescued row, from the Kitchen on, at most 6 (`helpers/`, `HELPER_FILL` 14 is the one constant to retune); the rescued row holds 7 figures sideways (was 8) to leave room for the button. **D2 (first pass):** a dip (free shots droop 4% of their distance in the Garden, 10% later, flattened by pressure; the aim line shows it), depth (the far top row is drawn 12% smaller in the Garden, 25% later, and takes a little less fill), moving instruments (two in the Garden's last act, a quarter of the band from the Toy Shop on), all in `skill/skillRules.ts`. Funnel: `control/<wall|button>/fire`, `pressure/max/start`, `helpers/<n>/start`. **Leftovers built the same day:** a touch aim dial (`AimDial.ts`, a thumb-stick as in mobile shooters: a ring with eight ticks at the left edge, a knob that follows the thumb, direction sets the aim and deflection sets the reach (light touch near, full far, a dead zone that keeps the reach), a gold arrow on the rim that always shows where the water is going, the ring lights gold while held, and a touch zone 1.5 times the ring; the bandleader's cage stands 140 px, not 250, left of Granny upright to clear it), gold lead markers over moving instruments (`DepthShadows.ts`) and ground shadows that are smaller and lighter for far rows, an edge glow on chain words, and a cap of 24 paying chain links a show (`CHAIN_PAY_MAX_LINKS`). **Also built:** a painted hand that presses the FIRE button once in a first-ever show (`FireHint.ts`), a gold BULLSEYE star and small pay for hits near an instrument's centre (20 a show), and sparks at the nozzle on every press. **Feel and layout:** the hiss rises up to a fifth in pitch with pressure (`WaterSound.setPressure`), every press kicks the blaster back 14 px (`Gun.kick`), and the two thumb controls (aim dial 104 px, FIRE 112 px) sit 16 px from the screen edges and clear of the water bar (the bar stays a thin passive strip at the bottom; it was not moved or resized). **Desktop is mouse or trackpad only (owner, 2026-12-14: arrow-key aiming was "super slow... non-responsive"; removed).** The SPACE keycap under FIRE lights while Space is held, and **holding Space blasts every 130 ms as if tapped over and over**, so pressure builds (`InputManager`, `SPACE_REPEAT_MS`; checked in Chrome: pressure 0.54 to 1 in about a second). The gold stage button with a star at the top left of a test save is the Grand Finale button (all 25 places restored). Far rows also wear a thin cloud-coloured veil (`DepthShadows.ts`; not seen on screen, since the walls checked had one row). **Aim assist** now shrinks by place (`assistFor`: whole in the Garden, 4% less each place, never under half; `FireControl.assist`). **Aiming within 70 px of any visitor widens the jet by 30%** (`VISITOR_JET_BOOST` in `showFrame.ts`; not gold-tinted, no extra pay). **Barrel view (stage 2, now in every place after the owner said it "feels a lot better"; owner: "looking down the barrel... over the shoulder"):** a painted rear view of Granny's two hands on the blaster (Flow sheet `_art_inbox/rig/sheet-rig.png`, cut by `tools/cut-rig.py` into `public/sprites/rig/{pistol,soaker,cannon}.webp`) replaces Granny and the side-on blaster in the Garden's show (`src/scenes/show/rig/`: `BarrelRig`, `rigRules`; `barrelViewFor`); it stands at the bottom centre, turns toward the aim, kicks back on a blast and the water leaves from its muzzle; the jet now tapers to a thin tip. One generic picture by rarity (pistol, soaker, cannon) and, since the same day, **a painted rear view for each of the first 18 blasters** (Flow sheets `sheet-rig-A/B/C.png`, listed in `tools/rig-sheets.json`, cut by `npm run`-less `python3 tools/cut-rig.py`, which also writes `rigMuzzles.data.ts`); a blaster with no picture of its own uses the generic one. About 62 blasters still need sheets (6 a sheet). The aim line is faint so the water is the hero, the beat ring is smaller, and a press makes the jet fatter than the idle trickle. Seen in Chrome in a Garden show; not on a phone, not played by the owner. **Seen working:** moving instruments with lead chevrons and a smaller far row in a Toy Shop show; a camera nudge now also lands when an instrument reaches full speed. **Still not built from the report:** a wider core-lit jet scaled by POWER, squash-and-stretch on the hit instrument, a bigger impact splash, sweep across a visitor counting as a link, the `sweep/…` funnel event, "N helpers" on the map and the freed helper hopping to the end card. **Not built:** a Flow repaint of the instruments (only if the cues look flat). A Poki playtest of build `14a` (D1 and D3 only) was started on 2026-12-14 at about 10:47 and deliberately not read; the owner wants the big plan finished first.
**Current plan of record:** [`docs/UPLIFT_PLAN.md`](docs/UPLIFT_PLAN.md) (the orchestra, juice and assessment phases), [`docs/ENGAGEMENT_DESIGN.md`](docs/ENGAGEMENT_DESIGN.md) (round structure, economy and navigation — **authoritative over §4 and §11 where they conflict**, except for scoring, stars, earning and prices), [`docs/REWARD_LOOP.md`](docs/REWARD_LOOP.md) (**authoritative for scoring, stars, coin earning, the groove, gun coin boosts and upgrade levels, and prices; it supersedes `ENGAGEMENT_DESIGN.md` §3's star rule and §4's earning table and prices**) and [`docs/BANDS.md`](docs/BANDS.md) (one musical style per venue). This file's other sections are the original spec; where it disagrees with the code, the code and those four docs win.
**Target platform:** [Poki](https://poki.com) (100M+ MAUs, hand-curated)
**Tech:** TypeScript + Vite + Phaser 3 (bundled, not CDN)
**Mode:** Single-player only
**Launch scope:** 6 grannies, 80 guns, 25 worlds (Garden, Workshop, Kitchen, Funfair, Disco, Pirate Ship, Jungle, Castle, Beach, Wild West, Haunted House, Toy Shop, Under the Sea, Dinosaur Valley, Space Station, Football Stadium, Antarctica, Desert, Speedboat, Office, Cricket Pitch, Bowling Alley, In the Car, On the Train, Mountains).
**Sprite pipeline:** Google Nano Banana (Gemini 2.5 Flash Image) for transparent PNG generation.
**Timeline:** Focused 8–9 weeks to Poki submission.
**Reference prototype:** `/mnt/user-data/outputs/granny-spin-splash.html` — **read-only design artefact, not source code**

---

## Table of Contents

1. [Origin Story](#1-origin-story)
2. [Using the Prototype as a Reference](#2-using-the-prototype-as-a-reference)
3. [Poki Platform Requirements](#3-poki-platform-requirements)
4. [The Game in One Page](#4-the-game-in-one-page)
5. [Visual Design System](#5-visual-design-system)
6. [Easy Controls System](#6-easy-controls-system)
7. [Project Architecture](#7-project-architecture)
8. [Sprite Asset Pipeline](#8-sprite-asset-pipeline)
9. [ASMR Orchestra Audio](#9-asmr-orchestra-audio)
10. [Splash Screen Design](#10-splash-screen-design)
11. [Monetization Design](#11-monetization-design)
12. [Pre-Submission Checklist](#12-pre-submission-checklist)
13. [Product Backlog](#13-product-backlog)
14. [Open Questions](#14-open-questions)
15. [The North Star](#15-the-north-star)

---

## 1. Origin Story

A working HTML prototype was built in a single design session to prove the core loop. It accomplished three things:

1. **Validated the core mechanic** — squirting water at spinners is genuinely satisfying
2. **Generated playtest data** — a 6-year-old confirmed it's play-every-day fun
3. **Surfaced the design priorities** — what to keep, what to cut, what to amplify

What the playtest told us:
- **Favourite moment:** Splash Frenzy
- **Biggest problem:** waiting too long for it
- **Visual focus:** eyes only watch the spinners
- **HUD verdict:** too much competing info
- **Replay intent:** "Every single day!"

The prototype is now retired as a source of code. **This document is the build spec.** All work starts fresh from this brief.

### What v1 includes
- **5 grannies** (painted by David; each has one talent that changes play a little, and she joins the band when the player's total stars reach her milestone, never for coins; §4, §8.1): Classic Granny and Nana Storm (the former "Squirt Sister", renamed 2026-11-27) from the start, Punk Granny at 20 stars, Nana Joy at 40 and Nani Priya at 70. One more is written but not painted: Grandma Mei (100)
- **24 guns** (painted by David, one side-on picture each, turned in code to face the aim; ladder in `src/entities/gun/gun.data.ts`): Drip Pistol, The Squirter, Garden Hose, Bubble Blitz, Splash Jr, Hydro Blaster, Slime Slinger, Soaker 3000, Shark Soaker, Blizzard Blaster, Thunder Soaker, Inferno, Rainbow Rocket, Turbo Tornado, Dragon Drencher, Neptune's Trident, Galaxy Blaster and MEGA CANNON, then six Mythic guns (Volcano Blaster, Unicorn Sparkler, Kraken Cannon, Star Pony, Robo-Rex, Phoenix Fury), in five rarities (common, rare, epic, legendary, mythic) with a POWER rating. Each multiplies coins (x1 up to x45.8) and fires its own projectile, and can be upgraded to level 5 with coins
- **6 worlds** (called *venues* since the 2026-11-25 redesign), opened by total stars earned as a rating (never spent): Garden (free), Workshop (12★), Kitchen (30★), Funfair (54★, moving targets), Disco (80★, frequent Golden Spinner), Pirate Ship (110★, a deck that rolls from the fourth gig). Each venue is a ladder of eight gigs — see §4 and `docs/ENGAGEMENT_DESIGN.md`
- 8 spinner types (procedurally drawn)
- 5 power-ups
- 24 **visitors** (`src/entities/visitor/`, painted by David): surprise blockers (park over two or three instruments), coin thieves (sit on one and steal from the gig total) and treats (fly across and pay when popped), each venue with its own cast (the Pirate Ship's six are the sail, the fishing net, the parrot, the crab, the treasure chest and the golden compass), from the venue's very first gig. They replaced the fixed cat, umbrella and duck obstacles (2026-11-27)
- **Jam mode** — a venue's whole band with no timer, score, coins, stars or visitors, opened when its last gig has been passed (2026-11-27, §4)
- Golden Spinner — a timed bonus spawn (own lifetime, outside the grid), more frequent in Disco
- ASMR spinner orchestra on real instruments (§9)
- Coin bank (the "vault") for buying guns and upgrading them (upgrades in the Shop only); grannies are not bought: they join at star milestones. Stars are the gig rating, set by the gig's coin total
- Splash Frenzy when the whole band is at full speed at once (the 60% and 80% mini-frenzies were removed 2026-11-26; the 80% mark now only cues the music's lean-in)
- The groove: a x1 to x5 multiplier on every coin, lost when an instrument falls out of full speed
- 20 to 30 second gigs, opened by a band count-in and closed by the Big Finish

### What v1 explicitly does not include
- ❌ Two-player mode
- ❌ Granddad character
- ❌ Ninja Granny, GOLDEN GRANNY (post-launch). *Superseded 2026-11-27: the roster is Classic Granny, Nana Storm, Punk Granny, Nana Joy, with Nani Priya and Grandma Mei written (§8.1); Beach is now a planned world (§14), not a granny.*
- ❌ Aqua Seeker, Lightning Rod, Ice Queen (post-launch). *Superseded 2026-11-27: Hydro Blaster, Neptune's Trident and MEGA CANNON are on the twenty-four-gun ladder (§8.2).*
- ❌ Daily challenges, leaderboards, cloud save (post-launch)

---

## 2. Using the Prototype as a Reference

The prototype is open in another tab. Read it, don't port it. Specifically:

### Extract these data values verbatim into `src/entities/*/*.data.ts`

| Value | Source location in prototype | Target file |
|---|---|---|
| Spinner stats (decay/power/stars/r/blades/style/colors) | `const ST = { … }` | `src/entities/spinner/spinner.data.ts` |
| World configs (grid/types/obs/time) | `const WORLDS = { … }` | `src/entities/world/world.data.ts` |
| ~~Granny level thresholds~~ | `const GRANNY_LEVELS = [ … ]` | Extracted originally to `src/entities/progression/levels.ts`; **removed 2026-11-25** with the score rank ladder (replaced by star ratings in `src/systems/Progress.ts`) |
| Power-up effects | `const PU = { … }` | `src/entities/powerup/powerup.data.ts` |

> **Correction (Sprint 1):** `game prototype/granny-spin-splash.html` — the actual prototype file in this repo — has no `WEAPON_DEFS` or `GRANNY_CHARS` constant. It's single-player with one default water gun and no granny selection; guns and the 3-granny roster are original v1 designs with no prototype source. `src/entities/gun/gun.data.ts` and `src/entities/granny/granny.data.ts` carry placeholder gameplay numbers (cost/tier values are locked by CLAUDE.md §8.1/§8.2) — tune tank/drain/pump/interval/power once Sprint 2 story 2.8's playtest pass runs.

### Read these for behavioural reference (rewrite cleanly)

- **Spinner state machine** — `STOPPED → SLOW(40) → MEDIUM(80) → FULL(100)` thresholds
- **Frenzy trigger** — all spinners at FULL simultaneously
- **Mini-frenzy thresholds** — 60% and 80%
- **Combo decay** — 2-second window for combo to persist
- **Water tank** — drains while firing, 2-second pump refill
- **Aim snap radius** — 65px to nearest spinner

### Lift these one-shot SFX synth recipes from `AudioManager`

The Web Audio synth tones for splash, hit, frenzy fanfare, combo dings, pump click — these are 5-10 lines each and they sound right. Copy them as a starting point for `src/audio/SFX.ts`, then refine.

### Ignore everything else

The architecture, the rendering code, the HUD layout, the Granny drawing, the audio orchestra (there isn't one yet), the splash screen — all being built fresh from this doc.

---

## 3. Poki Platform Requirements

Source: https://sdk.poki.com/new-requirements.html

### Hard rules — game is auto-rejected if any fail

| # | Rule | Notes |
|---|---|---|
| 1 | **16:9 aspect ratio**, scales to 640×360 / 836×470 / 1031×580 | Game logical size: 1280×720 on 16:9. Since 2026-11-30 the view follows the screen so a phone is filled either way up: up to 1560 wide sideways, 720 x 1280 to 1560 upright (`src/utils/view.ts`); desktop 16:9 is unchanged |
| 2 | **Under 8 MB initial download** | `npm run budget` checks `dist/` and counts the initial download: it leaves out the gun `hero.webp` pictures, which are fetched only when a reveal opens, and prints them separately. Measured 2026-11-27 on a build made at `150dccd`: **6.47 MB initial download (1.53 MB under the cap)**, plus 1.34 MB fetched on demand. Art is WebP, the orchestra sprite is about 955 KB, Kitchen 363 KB, kit 200 KB, and the 36 painted instruments are about 0.6 MB; see `BACKLOG.md` and `docs/BANDS.md` §Size |
| 3 | **No external requests** — no Google Fonts, no CDNs, no jsDelivr | Bundle Phaser locally; bundle Fredoka WOFF2 locally |
| 4 | **Incognito support** — localStorage wrapped in try/catch | Single `SaveManager` class enforces this |
| 5 | **Desktop + mobile + tablet support** | Touch + mouse + keyboard |
| 6 | **No splash screens, outgoing links, studio logos** | No studio branding in-game |
| 7 | **No external ads** — only Poki SDK ads | |
| 8 | **No in-game purchase UI** for currency/ad-removal | Coins (the vault) are earn-only |
| 9 | **Works with ad blockers** — core gameplay never gated | |
| 10 | **Page-scroll prevention** for arrow keys / space | `preventDefault` in `InputManager` |

### SDK integration — required for review

```html
<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>
```

Required event firing order:
1. `PokiSDK.init()` — at game start, await before showing menu
2. `PokiSDK.gameLoadingFinished()` — when assets ready
3. `PokiSDK.gameplayStart()` — **on first player input**, NEVER on scene load (since 2026-11-27: on GO of the count-in, which starts after a real click; a launch with no click shows TAP TO START first)
4. `PokiSDK.gameplayStop()` — on game over, pause, menu navigation
5. `PokiSDK.commercialBreak()` — between runs after intent shown
6. `PokiSDK.rewardedBreak({size:'medium'})` — optional reward boosts

All SDK calls go through `src/poki.ts`. No exceptions. Mute audio + disable input during ads.

### Quality bar

**Poki rejects:** low quality, AI-slop, unsafe content (violence/scary themes/gambling), IP clones, text-heavy UX.

**Poki loves:** originality, web-first design, polished presentation, wholesome family-friendly content, accessible controls.

---

## 4. The Game in One Page

> **Redesigned 2026-11-25.** The round structure, scoring and economy below were reworked in the "Granny's Grand Tour" transformation: each venue is a **ladder of eight gigs** (band sizes grow from a trio to the full wall, authored in `src/entities/world/gigs.data.ts`); **stars are the rating** (1–3 per gig, never spent) and **open venues**; **coins are the single currency** (the save's `vault`), earned in every gig and spent on guns (and, until 2026-11-27, grannies, which now join at star milestones); the old score rank ladder is gone. **`docs/ENGAGEMENT_DESIGN.md` is authoritative where it conflicts with this section.** Built so far: the gig ladder, star rating, results screen and coin economy (slice 1); Home, Tour map and Shop (slice 2 — the first screen is Home, or gig 1 on a first-ever launch); Granny's request and the daily gift (slice 3, part). **Scoring, stars, coin earning, the groove, guns and prices were reworked again on 2026-11-26 and are now governed by `docs/REWARD_LOOP.md`; the paragraphs below describe the current rules and point there for the numbers.**

> **The purpose the game communicates (rewritten 2026-11-26):** *keep the band playing — get as many instruments going at once as you can, and keep them going.* David on 2026-11-26: "I don't think waking the band is the right term… It's getting everything playing, create as much music as possible." Every spinner is a musician carrying a painted instrument; a spinning one plays and pays coins, a stopped one is quiet, and a spinner at full speed pays most. The words are **playing**, **quiet** and **full band**; the "asleep / awake" words and the drifting "z z z" are gone. Three things say it on screen: the HUD **score bar** (`src/ui/ScoreBar.ts`: the gig's coin total as the largest text on screen, a bar under it with a star at each of the three coin targets) with the **groove badge** (`src/ui/GrooveBadge.ts`: the x1 to x5 multiplier and a ring filling toward the next level), which replaced the band meter (`BandMeter.ts`, deleted); coins flying from each paying instrument to the counter (`CoinFountain.ts`); and a **YOUR GOAL** line (`src/scenes/game/GoalCard.ts`; since 2026-11-27 one line, "Keep the band playing!", on a small plate beside Granny while the count-in plays, leaving on GO) while the coin total each star takes stands in small type under that star on the score bar (the coin total, star bar and groove badge share one plate). An instrument about to drop out of full speed rocks side to side inside a pulsing Heat Orange ring, so the player can see which one needs them next.

A tiny old granny wields a custom water gun. The wall in front of her is covered in spinning targets — pinwheels, cogs, fans. Squirt them to make them spin faster. Get them all spinning at maximum simultaneously and trigger **SPLASH FRENZY!** — a 5-second bonus burst worth bonus stars.

**Round structure:** a *gig* — 20 to 30 seconds depending on its place on the ladder (20 s for gigs 1–2, 25 s for 3–4, 30 s for 5–8; `SECONDS_BY_GIG`). The clock is everything. Every 500 ms each spinning instrument pays coins by its speed (slow 1, medium 2, full 4), multiplied by the groove; stars are locked in as the gig's coin total passes three targets (`starTargets` in `gigs.data.ts`, shown on the goal card before the gig). One star passes the gig (a gig under one star is not passed: "Almost!" and TRY AGAIN); three takes a good run with the groove built up. Since 2026-11-27 the targets are 0.8 / 3.0 / 6.0 of "par" (the whole band at full speed all gig with no groove), and par is scaled by the coin boost of the gun a first pass is expected to hold at that gig (`FIRST_PASS_GUNS`, so buying the next gun early makes a gig easier) and by small per-gig and per-venue factors (the formula, constants and bot measurements are in `docs/REWARD_LOOP.md`), and the last ten seconds show "N to go!" for the next star. The whole band at full speed at once triggers Splash Frenzy, which adds a groove level and doubles coins for its window. The 60% / 80% / 100% star rule and the hit-streak combo of 2026-11-25 are gone (`docs/REWARD_LOOP.md`).

**Gig shape (2026-11-27):** every gig opens with a **band count-in** ("3, 2, 1, GO!" on the beat at the venue's tempo, `src/scenes/game/CountIn.ts`, `countInTiming.ts`); it starts by itself after any click, and a first-ever launch or the review link shows TAP TO START first. The clock, the pay tick, visitors and `poki.gameplayStart()` begin on GO, and **the water fires by itself** from GO (no click, no hold and no off switch: Space used to toggle it and children pressed it by accident, so it no longer does), so the player only aims. **Visitors** (`VisitorDirector`, `visitorSchedule`) come from a venue's first gig, whose first visitor is always a treat: **treats** pay coins when popped; **thieves** (cat, squirrel, seagull, pigeon, and the Pirate Ship's parrot and crab) land on one instrument, silence it and steal coins from the gig total every half second until squirted off (they give the coins back) or about 6 s pass (they leave with them); **blockers** park over two or three instruments (never more than half of a small band), silence them and cost groove unless washed away with sustained water. At the whistle comes the **Big Finish** (`BigFinish.ts`, `bigFinishRules.ts`): each instrument still playing takes a bow from left to right and pays a bonus, doubled if the whole band is at full speed, then the stars land on the wall and the results screen opens. A shot fired while the aim is on a visitor flies over the instruments in the way and is tested only against visitors (`src/utils/shotLock.ts`), because a blocker parked over the wall's outer columns could not be reached otherwise. The crab is painted holding a gold coin, so squirting it off pays a larger bonus than other thieves (5% of the third-star target, not 2%; `CRAB_COIN_FRACTION` in `visitor.ship.data.ts`). Big messages on the wall (the count-in, SPLASH FRENZY, the final count-down, a star earned, a cheer, the Big Finish and its verdict) go through one stage, one at a time by priority (`src/scenes/game/BigMessageStage.ts`, `stageRules.ts`), so they no longer overprint each other (owner, watching gigs end: "overlapping text, Splash Frenzy and all the other words"); "TIME'S UP!" was removed. The numbers are in `docs/REWARD_LOOP.md`.

**Picking a gig (2026-11-27):** the owner: "it's easy to just keep playing the same gig again and again, even if you've already captured all 3 stars." The eight gigs on Home's gig card and on the results screen's path are now buttons (`src/ui/GigButton.ts`, `GigPicker.ts`): an open gig can be tapped, a locked one wobbles and says nothing, a finished one is ticked, and the recommended one pulses under a pointer. PLAY and the results screen's main button follow `recommendedGig` in `Progress.ts` (the first open gig with no stars, else the open gig with the fewest), and the results screen steers away from replaying a finished gig when another has stars to win (`src/scenes/results/resultsPlan.ts`). Checked on screen by Claude; not yet played by the owner.

**Jam mode (2026-11-27, `JamScene.ts`, `src/scenes/jam/`, `JamTile.ts`):** a venue's whole band, laid out as its last gig lays it, with no timer, score, coins, stars or visitors and no way to fail; the instruments wind down at half the last gig's rate and hold full speed twice as long (`JAM_DECAY_FACTOR`, `JAM_HOLD_FACTOR` in `jamRules.ts`), Splash Frenzy still celebrates and pays nothing, and nothing is written to the save. It has a Home button and a button that cycles through the guns the player owns. A venue's Jam opens when its last gig has been passed with one star or more (`isJamUnlocked` in `Progress.ts`); there is a JAM button beside PLAY on Home, a tile on the Tour map, and a `?jam=<venue>` test link that bypasses the lock (to be removed before submission with the `?venue=&gig=` link). The owner has not played it.

**Audio system:** every spinner is a musician with a written part; spinning spinners bring musicians in, and squirting plays the instrument. By Frenzy, you're conducting a full band. This is the headline feature — see §9. Each note the band plays is also drawn (the note fountain, `src/scenes/game/NoteFountain.ts`): strings throw ribbons, brass bursts, drums rings, more as an instrument spins faster, gold in Frenzy, so what is heard and what is seen match.

**Progression:** coins earned go into a persistent bank (the "vault"). Spend coins on guns and on upgrading them; **grannies are not bought** (below). There are **twenty-four guns** costing 0 / 0 / 6,000 and rising to 2,000,000 at MEGA CANNON (gun 18), then six Mythic guns from 2,500,000 to 7,600,000. Beyond MEGA CANNON the ladder is a rule, not a table: each gun costs 25% more and pays 25% more coins than the one before (`LADDER_PRICE_STEP` and `LADDER_BOOST_STEP` in `gun.data.ts`), so a new gun keeps arriving at the same pace however long the ladder grows. The ladder, with each gun's rarity (common, rare, epic, legendary, mythic), `coinBoost` from x1 to x45.8 and POWER rating, is in `gun.data.ts` and `docs/REWARD_LOOP.md`; big numbers print compactly ("125K", "2.5M", `src/utils/formatCount.ts`). Each gun multiplies every coin it earns and each owned gun can be **upgraded to level 5** **in the Shop only**: a level adds 15% of the gun's base coin boost and 8% fill power, and an upgrade costs the larger of 1,500 and 30% of the gun's price, doubling per level (`gunLevels.ts`, stored per gun in the save's `gunLevels`). Venues are not bought: they open at 0 / 12 / 30 / 54 / 80 / 110 total stars (`starsToOpen` in `world.data.ts`). Guns are bought in the Shop (`ShopScene.ts`, `GunShopping.ts`); buying a gun plays a full-screen reveal, a short product film (`GunReveal.ts`, `src/ui/reveal/`): from black, a close-up pan along the gun with a sheen of light, a charge-up and muzzle burst at the nozzle in the gun's own style, a pull-back to a hero shot with the name, then the gun shrinks and fires its real projectile at target discs, then POWER, the stat rows and USE IT / Later. **SEE IT BLAST** (on the Shop's gun card; the picture on the results card and Home's strip does the same) plays the film as a preview of a gun not yet owned, with BUY when it is affordable; guns far up the ladder stay a mystery (`scenes/shop/mystery.ts`). Home has one large PLAY, a strip of venue tiles (five at a time; it pages with arrows when there are more worlds than that, `venueStripPaging.ts`) to switch venue, and a "saving for" strip naming the next gun not yet owned (never an upgrade, and never a granny since 2026-11-27, `Rewards.ts`); the results screen shows the same, a NEW WORLD card when the gig's stars open a venue, and its main button follows the gig picking above. A first-time star pays 200 coins (`COINS_PER_NEW_STAR`). Granny's request (one rolling mission at a time, `Missions.ts`, rewards 1,000 to 2,400 coins) pays coins, and a daily gift (`DailyGift.ts`, 800 coins plus 400 per consecutive day, growing for up to a week) rewards coming back. The tables and the reasoning are in `docs/REWARD_LOOP.md`; do not duplicate them here.

**Grannies and talents (2026-11-27):** the owner, on the roster: "they're all white, so we need to show more racial diversity", and "what's the point of a different granny? How does it affect the gameplay?" So there are now six written grannies, each with **one talent** (a named multiplier on one mechanic, `src/entities/granny/talents.ts`, strengths in `granny.data.ts`), and a granny **joins the band when the player's total stars reach her milestone** (`src/systems/GrannyJoining.ts`; a toast on the results screen says who has joined). Stars are a rating and are never spent, so a granny is never bought; a save that already owns a granny keeps her. The Shop shows a granny's talent and, while she is locked, "Joins at N stars" (`GrannyTalentCard.ts`); Home names the chosen granny's talent under her feet. A granny with no painting is left out of the game entirely (`GRANNY_ART_READY`).

| Granny | Joins at | Talent | What it does |
|---|---|---|---|
| Classic Granny | start | Steady hands | Instruments hold full speed 20% longer |
| Nana Storm (was the Squirt Sister; id `squirt`) | start | Big tank | Her water tank is 30% bigger (does almost nothing today: every tank already outlasts a gig) |
| Punk Granny | 20 stars | Loud | Splash Frenzy lasts 30% longer |
| Nana Joy | 40 stars | Crowd-pleaser | Treats pay double |
| Nani Priya | 70 stars | Sharp eye | Thieves and blockers need 35% fewer hits |
| Grandma Mei (not painted) | 100 stars | Big finish | The Big Finish bow bonus is 50% bigger |

Talents apply in gigs, not in Jam mode. Balance was measured without any talent, and the starting granny's Steady hands makes every gig slightly easier. Not played by the owner.

**Difficulty curve (v1):** authored per gig. Each venue's band grows over eight gigs (Garden 3 · 4 · 5 · 6 · 8 · 9 · 10 · 12; Workshop 4 → 15; Kitchen and Funfair 4 → 16; Disco 5 → 20, plus the mirror-ball feature spinner on the last gig; Pirate Ship 5 · 6 · 8 · 10 · 12 · 14 · 16 · 18). Instruments hold full speed for less time and wind down faster than before (2026-11-26: David asked for "a bit more of a rush to go back and re-spin it"), most of all in small bands, and visitors and moving targets arrive through the ladder (visitors from gig 1, two at once from gig 6). Across venues: Garden (12 spinners) → Workshop (15) → Kitchen (16) → Funfair (16, moving targets) → Disco (20, frequent Golden Spinner) → Pirate Ship (18, the deck rolls and the whole wall sways together from gig 4: a few pixels, one roll every seven seconds, `deckRoll.ts`). The star targets were retuned on 2026-11-27 against the dev bot (a child-speed bot passes 92% or more of runs on every gig of the five original venues; the Pirate Ship was measured once; see `docs/REWARD_LOOP.md`), which is a measurement, not a human play-test, and it was done before free aim, the aim clamp and granny talents existed. The bot under-estimates a real child's income: it says a child-speed player is short of the expected guns from the Funfair on, yet the owner's seven-year-old reached gun 17 in about two hours (`BACKLOG.md`).

**Long-tail unlocks (post-launch, not built):** GOLDEN GRANNY (originally 10,000 coins). *Superseded 2026-11-27: GRANNY'S MEGA CANNON at 100,000 coins is now the gun MEGA CANNON at 2,000,000 coins, with six Mythic guns after it (§8.2); a granny can no longer be bought with coins, so a GOLDEN GRANNY would be a star milestone.* These exist to keep retention alive for weeks once added.

---

## 5. Visual Design System

The visual brief: **premium, kid-friendly, calm, confident**. Think Ghibli warmth × Apple polish × Animal Crossing comfort. Avoid: emoji clutter, busy backgrounds, mismatched fonts, harsh edges, over-decoration.

> **Update 2026-11-25 (UI pass, direct feedback: text hard to read, a button half off its panel, screens basic).** The canvas was 1280 px wide and stretched by the browser (about 2048 device pixels on a laptop), which blurred every glyph. It is now created at the density it is shown at, up to 2x (`RENDER_SCALE` in `src/config.ts`), and every scene's camera zooms to match (`fitCameraToLogicalSize`); layout stays in 1280x720 logical units. Text outlines dropped from about a fifth of the type size to about a tenth, tracking opened, and outlines in the text's own colour (which fattened every button label into its neighbours) were removed — see `src/utils/typography.ts`; this supersedes the 3–6 px outline note in §5.2. Buttons are one component (`Button.ts`): a face on a darker lip with a shadow and highlight, pressing down when tapped, in three sizes plus a gold `reward` look for rewarded-ad buttons. Cards use the shared `Panel.ts`, optionally with a ribbon — **the ribbon is the only element allowed to cross a panel's edge**.

### 5.1 Colour palette

Five hero colours + three neutrals. Used consistently. No exceptions.

| Role | Name | Hex | Usage |
|---|---|---|---|
| Primary | **Granny Pink** | `#FF6BA8` | Granny dress, CTAs, hero accents |
| Secondary | **Water Blue** | `#4DB3E5` | Water, brand, links |
| Accent | **Sunny Gold** | `#FFC93C` | Stars, Frenzy, rewards, success |
| Energy | **Heat Orange** | `#FF8A3D` | Mini-frenzy, fire weapons, urgency |
| Cool | **Mint Green** | `#7FD9A8` | Confirm buttons, unlock success |
| Neutral Dark | **Ink** | `#1F2138` | Text, outlines, deep shadow |
| Neutral Mid | **Soft Slate** | `#6B6F8C` | Secondary text, tertiary UI |
| Neutral Light | **Cloud** | `#F5F2E8` | Backgrounds, cards, paper |

**Rules:**
- Backgrounds use Cloud or muted variants (≤30% saturation)
- Hero objects use full-saturation hero colours
- Never use pure black `#000` — always Ink
- Never use pure white — always Cloud
- Max 3 saturated colours visible at once outside the spinner wall

### 5.2 Typography

**One font family**: [Fredoka](https://fonts.google.com/specimen/Fredoka) — **bundle locally as WOFF2** (Google Fonts is blocked by Poki).

| Style | Weight | Size | Use |
|---|---|---|---|
| Display XL | 700 | 64 px | Title, FRENZY banner |
| Display L | 700 | 48 px | Score reveal, level names |
| Display M | 600 | 32 px | Section headers |
| Body L | 500 | 20 px | Primary UI text, buttons |
| Body M | 500 | 16 px | Secondary text, labels |
| Caption | 400 | 12 px | Hints, attribution |

- Headers tracked at -0.5%, body at 0%
- Line-height: 1.2 for headers, 1.5 for body
- Stroke Ink outlines on all in-game text (3-6px depending on size)

### 5.3 Spacing scale

**8px grid.** Only use these values: `4, 8, 16, 24, 32, 48, 64, 96, 128`. No magic numbers.

### 5.4 Shape language

- **Corner radius:** 16px standard, 24px for cards, 999px (pill) for chips/CTAs
- **No sharp corners** anywhere in the UI
- **Stroke widths:** 2px fine detail, 4px emphasis, 8px hero outlines
- **Single light source:** upper-left, casts shadow lower-right at 4px blur, 25% opacity
- **No drop shadows on text** — use stroke outlines instead

### 5.5 Iconography

- **Custom SVG icons only, no emoji in production UI** — emoji renders inconsistently across OS/browser
- 24px and 32px sizes
- Same stroke weight as text (2px)
- Single-colour fills, no gradients
- Recommended set: Phosphor Icons or Lucide (both permissive licences — bundle as SVG sprite sheet)

### 5.6 Animation language

- **Standard ease:** `Quad.Out` entrances, `Quad.In` exits
- **Bouncy ease:** `Back.Out` (overshoot 1.6) for celebratory moments only
- **Durations:**
  - Hover/press feedback: 100ms
  - State changes: 200ms
  - Scene transitions: 300ms
  - Celebrations: 600ms
- **Never animate more than 3 things simultaneously**
- **Granny idle:** slow 2s breath cycle (scale 1.0 ↔ 1.02)
- **Spinner wobble near max:** 6% scale oscillation at 8Hz when speed > 75

### 5.7 Background rules

Backgrounds must **never compete with the action**. The spinners are the visual hero.

- 1-2 muted colours with subtle texture
- Saturation ≤30%
- Use parallax sparingly — slow drift, large objects only
- Never animate the background during play
- Ground plane: warm wood tone or grass, never busy patterns

### 5.8 Composition

- **Spinners cover ~60% of the visible area** — they earn the space
- **Granny:** bottom-centre, ~12% of vertical real estate
- **HUD:** 8% top (timer), 8% bottom (water bar) — that's it during play
- **Negative space matters** — never fill every corner
- **Upright phone (2026-11-30):** the score plate across the top with the timer and pause under it, the band in a narrower, taller wall (`gigLayout.ts`), Granny bottom centre, the water bar along the bottom

### 5.9 What "premium kid-friendly" means concretely

Premium signals:
- Single coherent palette (not rainbow chaos)
- Consistent corner radius and stroke weight
- Confident typography hierarchy
- Smooth animations with proper easing
- Sound design responding to every action

Kid-friendly signals:
- Big, round, soft shapes
- Friendly smiling faces
- Bright but not harsh colours
- No reading required during gameplay
- Forgiving controls (auto-aim, generous hitboxes)
- Always-celebratory feedback (no harsh failures)

Avoid:
- ❌ Emoji as primary UI (use custom icons)
- ❌ Multiple fonts (one family, three weights max)
- ❌ Stock asset packs (looks generic)
- ❌ Gradient soup
- ❌ "Edgy" or sarcastic tone
- ❌ Red flashing UI until the very end of the run

---

## 6. Easy Controls System

The game must be **playable with one finger on a phone**, **one hand on a laptop**, or **mouse only on desktop**.

### 6.1 Control principles

1. **One primary input does everything** — move, aim, fire
2. **Auto-aim assists every shot** — generous snap-to-spinner
3. **No precise drag** — tolerance is the player's friend
4. **No chords or combos** — never require holding two things
5. **No menus during play** — pause via a visible button (touch) or ESC (desktop) only
6. **Tap commits, never navigates** — every tap does something visible

### 6.2 Desktop controls

| Input | Action |
|---|---|
| **Mouse move** | Aim: the water goes where the pointer is, and snaps to an instrument's centre when the pointer is close to it (free aim with a soft snap, below) |
| **Left click / hold** | Does nothing extra: the water fires by itself from GO (a click only starts the count-in when TAP TO START is showing) |
| **A / D** or **← / →** | Move Granny left/right |
| **Space** | Nothing in play (it is captured so the page does not scroll, and counts as a key for TAP TO START and for skipping the Big Finish). It no longer switches the water off |
| **[** / **]** | Cycle weapon (only if unlocked) |
| **ESC** | Pause |

**Auto-fire (2026-11-27).** The water fires by itself from GO of the count-in (`FireControl.ts`); the player only aims. Space used to switch it off and on as an accessibility toggle; after David watched children play ("sometimes kids press the space bar, which turns the jet off") the toggle was removed, so the water is always on.

**Aim (2026-11-27; supersedes the 2026-11-26 magnetic aim, below).** David, after playing the magnetic aim: the aim seems to "get stuck on one predetermined point of each of the spinners rather than giving you free aim, which makes it harder to hit the treats or hit the barriers". So the water now goes where the pointer is (`resolveSoftAim` in `src/utils/softAim.ts`): only within an instrument's capture radius (a little bigger than the instrument: `AIM_CAPTURE_SCALE` 1.2 or radius + `AIM_CAPTURE_EXTRA` 14 px, whichever is larger, in `src/config.ts`) does it snap to that instrument's centre and show the ring, holding until the pointer is `AIM_MAGNET_MARGIN` (28 px) beyond it. In a gap the aim is free: a reticle marks it (a Cloud ring with an Ink outline and a centre dot, on mouse and touch), the water flies over instruments on the way and stops where it was aimed (it may only hit an instrument whose body contains the aim point, `shotLock.ts`), and the landing point shows a pulsing splash (`src/scenes/game/FreeAimMarker.ts`, after the owner watched a trackpad: "where the end of the projectile hits the cursor, there's a bigger visual impact, so that it is clear that the player needs to scroll down a little bit"). A visitor under the pointer takes the aim before anything else and the shot flies over the instruments to it; a power-up pickup near the aim point takes it before the snap. **The aim is clamped into the band's box** (`aimBox` and `clampToBox`, grown by `AIM_BOX_GROW` of an instrument's radius) before the snap, so an overshoot lands on the nearest row instead of empty sky (David, watching children on a trackpad: "they often end up pushing a bit too high"). A **mouse or trackpad** also gets a **reach boost** of 1.15 (`AIM_REACH_GAIN`, `scaleAboutPivot`; it was 1.3, lowered when the clamp arrived because a big boost made small hand movements sloppy for little fingers): the pointer is pushed away from the wall's bottom-centre, so the top row needs less hand travel; touch stays 1:1. Water flies 1.6x faster (`WATER_SPEED_BOOST`) so it keeps up with the hand. Before the pointer has moved, the aim starts on the instrument nearest the wall's bottom-centre. Checked on screen by Claude; not yet confirmed by David.

**The 2026-11-26 magnetic aim (superseded 2026-11-27 where it differs).** David: "the actual gameplay of aiming isn't very fun… quite hard work to reach the spinners at the top." The water was made to go always to a musician: the **nearest instrument to the aim point, with no distance limit** (`resolveMagneticAim` in `utils/math.ts`; it is still used before the pointer has moved), the current target kept until another was nearer by 28 px so the choice did not flicker, a ring showing the target, a 1.3x reach boost for a mouse and the 1.6x faster water. The reach boost and the faster water survive; the no-gaps magnetism is what free aim replaced.

### 6.3 Mobile controls

```
┌──────────────────────────────────────┐
│           [spinner wall]             │
│                                      │
│         Tap wall to fire             │
│         Drag to aim                  │
│                                      │
│                                      │
│   [◀]              [▶]    [💧 50%]   │
└──────────────────────────────────────┘
```

| Input | Action |
|---|---|
| **Touch or drag the spinner area** | Aim toward the touch point (the water fires by itself from GO) |
| **◀ / ▶ buttons** (bottom edges) | Move Granny |
| **Pause button** (visible, `ui/PauseButton.ts`) | Pause |

Move buttons at the **edges**, not the centre — leaves the entire middle as the aim/fire zone.

> **Upright (2026-11-30):** the game also plays with the phone held upright (no rotate prompt): the same one-thumb aim, with the wall above and Granny at the bottom centre. The diagram above is the sideways layout.

> **Changed 2026-09-12 (owner request):** the two-finger-tap pause gesture was removed — it paused the game by accident (any second touch) and was the direct cause of a run-soft-locking bug. Touch devices get a visible pause button (`ui/PauseButton.ts`, shown only where `ui/touchControls.ts` says the device has touch controls); desktop keeps ESC.

### 6.4 Auto-aim implementation (superseded 2026-11-26)

Generous snap radius — 96px desktop, scaled equivalent on mobile. Visual feedback: crosshair changes to Mint Green and grows slightly when snapped.

> **Superseded 2026-11-26, and again 2026-11-27:** the snap radius and the code below are the original spec. The game now uses free aim with a soft snap (§6.2, `resolveSoftAim` in `src/utils/softAim.ts`). `resolveAim` and `AIM_SNAP_RADIUS` remain in the code.

```typescript
const SNAP_RADIUS = 96;

function resolveAim(rawX: number, rawY: number, spinners: Spinner[]): AimResult {
  let nearest = null;
  let nearestDist = SNAP_RADIUS;
  for (const s of spinners) {
    const d = distance(rawX, rawY, s.x, s.y);
    if (d < nearestDist) { nearest = s; nearestDist = d; }
  }
  return nearest
    ? { x: nearest.x, y: nearest.y, target: nearest, snapped: true }
    : { x: rawX, y: rawY, target: null, snapped: false };
}
```

### 6.5 Tutorial design

**No tutorial screen.** Instead:
- First-time splash says: *"Tap the wall to soak the spinners!"*
- Subtle ghost-finger animation taps a spinner once
- Within 3 seconds of play, the first spinner reaches FULL — players learn by doing
- Frenzy meter visibly fills — goal is understood without text

In-game text limited to: score numbers, "FRENZY!" banner, weapon/granny names. Everything else is visual.

> **Update 2026-11-26, revised 2026-11-27:** every gig opens with a one-line **YOUR GOAL** plate (`src/scenes/game/GoalCard.ts`): "Keep the band playing!"; the coin total each of the three stars takes stands under that star on the score bar. A count-in ("3, 2, 1, GO!") plays first. On a player's very first run, `TutorialSequence.ts` adds two captions tied to what just happened: "Point at an instrument to make it play!" ("Tap" on touch) at GO (with the ghost finger), and "Spinning instruments throw coins. Keep them all going!" the first time a spinner reaches FULL. (The 2026-11-25 wording, "Wake the whole band!" and "Squirt a sleepy musician to wake it up!", went with the wake/sleep framing.)

---

## 7. Project Architecture

### 7.1 Folder structure

> **Re-plan (Sprint 2, 2026-09-11):** the original `objects/` + `data/` +
> per-entity `types/` split (still visible in git history) grouped files by
> *technical layer*. Restructured to group by *feature/entity* instead — a
> `spinner/` folder holds `Spinner.ts`, its data, its types, and its
> renderer together, same for `granny/`, `gun/`, `world/`, `powerup/`,
> `obstacle/`, `waterParticle/`, `progression/`. `scenes/`, `systems/`,
> `ui/`, `audio/`, `utils/` stay as cross-cutting layers — they aren't
> "entities" and forcing them into entity folders would just scatter
> orchestration code across folders it doesn't belong to. `types/` now
> holds only the genuinely shared contracts nothing entity-specific owns
> (`save.ts`, `input.ts`, `hud.ts`) — CLAUDE.md §7.3 rule 12 already said
> module-internal types live alongside their code; this just applies that
> consistently. Every file's *responsibility* is unchanged, only its
> address — see §7.2 for what still does what.
>
> **Update 2026-11-25:** `progression/` (the score rank ladder) was deleted
> and replaced by `systems/Progress.ts` (star and venue rules);
> `audio/themes/` and `audio/synthPrimitives.ts` were deleted when the
> orchestra was rebuilt (§9); `GameOverScene` became `ResultsScene`. The tree
> and tables below show the current layout.

```
granny-spin-splash/
├── README.md                          # Setup + run commands
├── CLAUDE.md                          # This file (source of truth)
├── package.json
├── tsconfig.json
├── vite.config.ts                     # CRITICAL: bundle Phaser, no externals
├── .eslintrc.json
├── .prettierrc
├── index.html                         # Minimal shell, SDK script, canvas div
│
├── thumbnails/                        # Poki dashboard deliverables — NOT shipped in the game bundle (re-plan below)
│   ├── thumbnail-static.png           # 512×384 — Poki required
│   └── thumbnail-animated.webm        # 5s loop, no audio — Poki required
│
├── public/                            # Static assets, copied to dist/
│   ├── fonts/
│   │   └── fredoka.woff2              # Bundled locally, NOT from Google
│   ├── sprites/
│   │   ├── grannies/                  # per-granny subfolder, 3 poses each (the first three delivered 2026-09-11, Nana Joy 2026-11-27, Nani Priya after it; cut by `npm run grannies`)
│   │   │   ├── classic/
│   │   │   │   └── front.webp / back.webp / back_firing.webp   # front = Shop / Home / results portrait; back/back_firing = actual gameplay sprites
│   │   │   ├── squirt/  … (same 3 filenames; Nana Storm)
│   │   │   ├── punk/    … (same 3 filenames)
│   │   │   ├── joy/     … (same 3 filenames; Nana Joy)
│   │   │   └── priya/   … (same 3 filenames; Nani Priya; Grandma Mei has no folder yet)
│   │   ├── guns/
│   │   │   ├── pistol/
│   │   │   │   ├── 0.webp             # ONE side-on picture, nozzle pointing right; Gun.ts turns it in code (the eight pre-turned angle pictures were removed 2026-11-27)
│   │   │   │   ├── anchor.json        # the nozzle's {x, y} in picture pixels, found by `npm run guns`
│   │   │   │   └── hero.webp          # three times the size of 0.webp, same framing; loaded only when a gun reveal opens (`ui/reveal/HeroArt.ts`), left out of the start-up cap in `sprite-optimise.sh` (the whole-build budget still counts it); about 1.4 MB for the twenty-four
│   │   │   └── … (24 guns, one folder each)
│   │   ├── worlds/                    # one illustrated background per world (WORLD_BACKGROUND_BRIEF.md, delivered 2026-09-11)
│   │   │   └── garden_bg.webp / workshop_bg.webp / kitchen_bg.webp / funfair_bg.webp / disco_bg.webp / ship_bg.webp   # the Pirate Ship's deck painted by David, 2026-11-27
│   │   ├── instruments/               # The 36 painted instruments, one square WebP each, worn on the spinners (`INSTRUMENT_ART_BRIEF.md`; cut from David's sheets by `npm run instruments`)
│   │   ├── visitors/                  # The 24 painted visitors, one WebP each (cut from David's sheets by `npm run visitors`; sheet 4 is the pirates)
│   │   ├── ui/                        # splash-screen title lockup (delivered 2026-09-11)
│   │   │   └── wordmark.png / title_flourish.png
│   │   └── icons/
│   │       └── ui.svg                 # Single sprite sheet for all icons
│   └── audio/
│       ├── orchestra.mp3              # The instrument sprite (VSCO-2 CE, CC0) — built by `npm run samples`
│       ├── orchestra.json             # Sprite index: per-instrument sample offsets, measured pitch
│       ├── bands/                     # One extra sprite per non-orchestral band: kitchen.{mp3,json} (16 instruments, 363 KB) and kit.{mp3,json} (13 shared rhythm-section instruments, about 200 KB, used by Workshop and Disco)
│       └── sfx/                       # Currently empty — one-shots are synthesised
│
├── src/
│   ├── main.ts                        # Phaser config, SDK init, scene registration
│   ├── poki.ts                        # PokiSDK wrapper — single source of truth
│   ├── config.ts                      # Game constants, scale config
│   │
│   ├── dev/                           # Dev-only; loaded only when import.meta.env.DEV
│   │   ├── botSim.ts                  # The balance harness (window.__bot): plays gigs headless, far faster than real time
│   │   ├── botProfiles.ts             # CHILD / KEEN / EXPERT players
│   │   ├── botCases.ts                # The cases a venue run plays: the expected gun at each gig, and the gun two rungs above
│   │   ├── botVisitors.ts             # How the bot sees and shoos thieves, clears blockers and chases treats
│   │   ├── botHelpers.ts / botRandom.ts / botStats.ts / botTypes.ts  # Finish bonus and yielding, seeded randomness, the numbers it prints, its types
│   │   └── revealDebug.ts             # window.__revealGun(id, opts): opens the gun reveal for any gun without buying it
│   │
│   ├── scenes/
│   │   ├── BootScene.ts               # Loads assets, fires gameLoadingFinished; first-ever launch goes straight to Garden gig 1, otherwise to Home
│   │   ├── HomeScene.ts               # First screen for returning players: venue strip, Granny, next-gig card, "saving for" strip, one PLAY button; ALL GIGS and SHOP buttons, a JAM button once the venue's last gig is passed, the daily gift button
│   │   ├── TourScene.ts               # Venue/gig map: stars held, eight gig nodes with best ratings, a Jam tile per venue, locked venues say what they need
│   │   ├── JamScene.ts                # Jam mode: a venue's whole band, no timer, score, coins, stars or visitors (composes the pieces GameScene uses, minus the scoring ones)
│   │   ├── ShopScene.ts               # Grannies and guns bought with coins, gun card with level pips and BUY / UPGRADE (was SplashScene); DONE returns to Home, starts no gig
│   │   ├── GameScene.ts               # Main gameplay — now an orchestrator over the modules in game/
│   │   ├── HUDScene.ts                # Overlay (score bar with groove badge, timer, water bar, Frenzy rings)
│   │   ├── PauseScene.ts              # Pause overlay (ESC on desktop, visible button on touch)
│   │   └── ResultsScene.ts            # End of a gig: coin total and stars ("Almost!" and TRY AGAIN on a miss), a NEW WORLD card or what to save for next, the venue's path; NEXT GIG / Retry / Home. No rewarded option (replaced GameOverScene)
│   │
│   │   └── jam/                       # JamControls.ts (the JAM tag and the Home and gun-cycle buttons), jamRules.ts (the wall, the gentler wind-down and the gun cycle: pure, unit-tested)
│   │   └── results/                   # ResultsBackdrop.ts, resultsButtons.ts (the action row), resultsLayout.ts (where everything sits, pure numbers, unit-tested), resultsPlan.ts (what the main button says and where it goes: steers to a gig with stars to win, pure, unit-tested)
│   │   └── home/                      # homeDecor.ts: the wordmark, Granny, and the tag under her naming her talent
│   │
│   │   └── game/                      # What GameScene used to do itself (split out 2026-11-25; each file one concern)
│   │       ├── GigScore.ts            # Coins from the pay clock, stars locked in as the total passes each target (no Phaser dependency)
│   │       ├── RewardLoop.ts          # The in-gig reward loop from the scene's side: pay tick, groove, drop-out warnings, coin fountain
│   │       ├── CoinFountain.ts        # Pooled coins flying from each paying instrument to the HUD counter
│   │       ├── NoteFountain.ts        # Draws each note the band plays, in its section's colour and shape
│   │       ├── NoteEffects.ts         # Short-lived extras of the fountain: the fan on a squirt, drum strikes, hub rings, sparks
│   │       ├── NotePool.ts            # The fountain's one capped pool of reusable images
│   │       ├── noteFountainRules.ts   # What each section throws, how many notes get a visual (no Phaser, unit-tested)
│   │       ├── noteMotion.ts          # Where a fountain visual is, how big and how visible over its life (pure maths)
│   │       ├── MusicReactions.ts      # Spinner pulses on notes, musician names, the gig intro
│   │       ├── FrenzyController.ts    # SPLASH FRENZY from the scene's side: start, window, per-hit flourish
│   │       ├── PowerUpEffects.ts      # Active power-up windows and applying a pickup
│   │       ├── VisitorDirector.ts     # Decides when a visitor comes and which, owns the live ones, turns what happens to them into coins, groove drops and feedback
│   │       ├── CountIn.ts             # The band count-in "3, 2, 1, GO!" that opens every gig (and TAP TO START when nothing has been clicked); countInTiming.ts holds the numbers
│   │       ├── BigFinish.ts           # The ending on the wall at the whistle: each instrument still playing bows and pays; bigFinishRules.ts holds the rules (no Phaser)
│   │       ├── hudSnapshot.ts         # The per-frame payload GameScene hands the HUD
│   │       ├── WaterCollisions.ts     # Particles against visitors and spinners: power, splash, sound, Frenzy flourish (coins are not paid here)
│   │       ├── FireControl.ts         # Free aim with a soft snap and its ring, the clamp into the band, mouse reach boost, gun, cannon (fires by itself from GO), pump cycle and jet hiss
│   │       ├── FreeAimMarker.ts       # The reticle at a free aim point and the pulsing landing splash where free-aimed water ends
│   │       ├── BigMessageStage.ts     # The one stage in the wall's centre for big messages (count-in, Frenzy, count-down, stars, cheer, Big Finish): one at a time by priority
│   │       ├── stageRules.ts          # Who gets the stage (pure, unit-tested)
│   │       ├── stageMessages.ts       # The looks of the stage's messages: the banner and the count-down number
│   │       ├── FirstRunGuide.ts       # First-run ghost finger and scripted captions
│   │       ├── GoalCard.ts            # The one-line YOUR GOAL plate beside Granny while the gig opens
│   │       ├── LevelUpFlair.ts        # Chanced extras on level-ups: spoken cheer, easter egg
│   │       ├── CountdownUrgency.ts    # Final-countdown tick and shake
│   │       ├── pauseHandlers.ts       # Pause and resume handlers, removed again on shutdown (shared by GameScene and JamScene)
│   │       ├── levelUpAccent.ts       # The accent a level-up plays (shared by GameScene and JamScene)
│   │       └── bankGig.ts             # Banks a finished gig into the save, builds the results payload
│   │   └── shop/
│   │       ├── GunShopping.ts         # The Shop's gun transactions: BUY / UPGRADE
│   │       ├── mystery.ts             # Which guns are still a silhouette with no preview (pure over the save)
│   │       ├── gunCardState.ts        # What the gun card says: next level before → after, or what a gun does and costs
│   │       ├── shopItems.ts           # The carousel items for grannies, guns and the venue on the stage
│   │       └── shopTitle.ts           # The Shop's backdrop and title
│   │
│   ├── entities/                      # one folder per game entity — its class, data, types, and renderer travel together
│   │   ├── spinner/
│   │   │   ├── Spinner.ts             # Procedural Phaser.Graphics state machine
│   │   │   ├── spinnerRenderers.ts    # Per-style draw routines (module-internal)
│   │   │   ├── InstrumentMount.ts     # A painted instrument on the spinner's hub: the disc turns behind it, it stays upright and bounces on its notes
│   │   │   ├── instrumentArt.data.ts  # Which instrument pictures have been painted and shipped (only these are loaded)
│   │   │   ├── mountGeometry.ts       # Pure maths of the mount: size, lean when stopped, bounce on a note
│   │   │   ├── instrumentBadge.ts     # The drawn badge, kept as the fallback for an instrument with no painting
│   │   │   ├── spinner.data.ts        # SPINNER_DEFS, state thresholds, Frenzy constants, instrument-mount constants
│   │   │   └── spinner.types.ts       # SpinnerState enum, SpinnerDef, SpinnerStyle
│   │   ├── granny/
│   │   │   ├── Granny.ts              # Sprite-based player character
│   │   │   ├── granny.data.ts         # GRANNY_LADDER_DEFS (all six, with talents and star milestones), GRANNY_ART_READY (a granny with no painting is left out of the game), GRANNY_DEFS, the talent strengths
│   │   │   ├── talents.ts             # Turns a granny's id into the multipliers the mechanics read (`talentsFor`, `shooHits`)
│   │   │   ├── roundIntro.ts          # The round-opening turn: Granny lands facing the camera, then turns to the wall
│   │   │   └── granny.types.ts        # GrannyDef, GrannyTalent, GrannyTalents
│   │   ├── gun/
│   │   │   ├── Gun.ts                 # Sprite-based: one picture turned in code to the aim
│   │   │   ├── gun.data.ts            # The twenty-four-gun ladder (the hand-set eighteen plus six Mythic guns from the 25% rule: cost, coinBoost, rarity, POWER), GUN_ART_READY, the upgrade-level constants
│   │   │   ├── gunLadderBase.data.ts  # The hand-set first eighteen guns: order, id, name, rarity, cost, coinBoost, powerRating
│   │   │   ├── gunMechanics.data.ts   # How each gun shoots (tank, drain, interval, power, streams) and its projectile style
│   │   │   ├── gunMechanics.mythic.data.ts  # The same for the six Mythic guns
│   │   │   ├── gunLevels.ts           # Pure upgrade maths: the gun at a level, the cost of the next level
│   │   │   └── gun.types.ts           # GunDef, AnchorJSON shape, GunTier, GunRarity, ProjectileStyle
│   │   ├── world/
│   │   │   ├── world.data.ts          # WORLD_DEFS (incl. starsToOpen per venue)
│   │   │   ├── world.types.ts         # WorldDef
│   │   │   ├── gigs.data.ts           # The gig ladder: GIGS_PER_VENUE, band size / seconds / decay / moving targets / deck roll per gig, the star targets and the gun a first pass is expected to hold
│   │   │   ├── deckRoll.ts            # The Pirate Ship's rolling deck: from gig 4 the whole wall sways together
│   │   │   ├── wallBuilder.ts         # Lays the wall out for the band size
│   │   │   └── worldBackgrounds.ts    # Painted backdrop registry + procedural fallbacks
│   │   ├── powerup/
│   │   │   ├── PowerUp.ts             # Floating pickup
│   │   │   └── powerup.data.ts        # POWERUP_DEFS
│   │   ├── visitor/                   # The 24 visitors (replaced the fixed cat, umbrella and duck obstacles, 2026-11-27)
│   │   │   ├── Visitor.ts             # What every visitor shares: slides in with a peek, wobbles when hit, tryBlock()
│   │   │   ├── BlockerVisitor.ts / BalloonsVisitor.ts / ThiefVisitor.ts / TreatVisitor.ts  # The kinds; createVisitor.ts builds the right one
│   │   │   ├── VisitorBody.ts         # The painted picture (or the drawn stand-in) and its swell, shrink and fade
│   │   │   ├── blockerCluster.ts / BlockerMeter.ts / sitterShadow.ts / theft.ts  # Where a blocker parks, its drain ring, a sitter's warning shadow, what a thief steals
│   │   │   ├── visitorSchedule.ts     # When a visitor comes and which (pure, unit-tested)
│   │   │   ├── visitor.data.ts        # Who they are, each venue's cast, VISIT_SCHEDULE
│   │   │   ├── visitor.ship.data.ts   # The Pirate Ship's six visitors (sail, fishing net, parrot, crab, treasure chest, golden compass)
│   │   │   ├── visitorTuning.data.ts  # Every timing, size and payout of a visit (VISIT_MOTION, VISIT_PAY, SITTER_HITS, BLOCKER, THIEF)
│   │   │   ├── visitorArt.data.ts     # Which pictures are painted and shipped
│   │   │   └── visitor.types.ts / visitorDrawings.ts / classicDrawings.ts / treatDrawings.ts / drawKit.ts / pirateDrawings.ts  # Ids and kinds, and the drawn stand-ins (now only a fallback: every visitor is painted)
│   │   └── waterParticle/
│   │       ├── WaterParticle.ts       # Pooled particle
│   │       ├── WaterCannon.ts         # Fire cadence, stream geometry, tank, pump
│   │       ├── WaterJet.ts            # Draws the shots as one tapering ribbon, in the gun's own projectile style
│   │       ├── fireDensity.ts         # How dense a gun's stream is and how far apart twin barrels sit (shared by the cannon and the reveal's demo range)
│   │       ├── impactPool.ts          # The one pool, capped at 120 pieces, for every impact extra (splash, each projectile's burst, sparks, confetti)
│   │       ├── projectiles/           # One renderer per projectile style (water, bubbles, slime, shark, ice, lightning, flame, rainbow, tornado, dragon, trident, laser, mega, and the Mythic lava, glitter, kraken, starpony, vortex, phoenix; the files are grouped as waterJets, blobJets, beamJets, fireJets, moltenJets, seaJets, roarJets) and impacts.ts
│   │       └── splashVFX.ts           # Impact burst and ripple ring
│   │
│   ├── audio/
│   │   ├── AudioOrchestra.ts          # Real-time clock + game-facing orchestra API — CORE (§9)
│   │   ├── WaterSound.ts              # Spray / splash / droplet noise layer
│   │   ├── ResultsMusic.ts            # Star chimes on the results screen
│   │   ├── SFX.ts                     # Mechanical / menu one-shots kept outside the music
│   │   ├── AudioBus.ts                # Master volume, mute, fade
│   │   ├── orchestra/                 # Engine: Conductor, OrchestraGraph (with rooms), SampleBank, pattern, theory, setPieces, palette (who plays the set pieces), icons (instrument → painted picture), families, score.types
│   │   └── scores/                    # One written score per world (garden, workshop, kitchen, funfair, disco, ship) + shared.ts + rooms.ts (the room each band plays in) + index.ts resolver
│   │
│   ├── types/                         # ONLY genuinely cross-cutting contracts — nothing entity-specific lives here
│   │   ├── save.ts                    # SaveData v1 schema + migration types
│   │   ├── input.ts                   # AimResult, InputEvent union
│   │   └── hud.ts                     # HudRefreshData, HudSpinnerSnapshot (GameScene → HUDScene)
│   │
│   ├── assets/
│   │   └── keys.ts                    # SPRITE_KEYS / AUDIO_KEYS / ICON_KEYS constants
│   │
│   ├── systems/
│   │   ├── SaveManager.ts             # localStorage with try/catch
│   │   ├── InputManager.ts            # Unified keyboard/mouse/touch
│   │   ├── UnlockManager.ts           # Coin bank, gun purchases and upgrades, selection (a granny counts as unlocked once she has joined)
│   │   ├── GrannyJoining.ts           # Grannies join at star milestones, never for coins (pure over the save): who has joined, the "Joins at N stars" line, the toast
│   │   ├── Progress.ts                # Pure tour rules: stars per gig, venue opening, recordGig, nextStop, recommendedGig (the gig PLAY starts)
│   │   ├── Missions.ts                # Granny's request: one rolling mission, ten written, pure over the save
│   │   ├── DailyGift.ts               # Daily gift: coins for coming back, more for consecutive days, pure over the save
│   │   ├── startRound.ts              # The one gate that starts a round behind the between-runs ad
│   │   ├── FrenzyMeter.ts             # 60/80/100% thresholds
│   │   ├── Groove.ts                  # The groove: the x1–x5 multiplier, its ring, and the level lost when an instrument drops out (pure)
│   │   ├── Rewards.ts                 # "What are you saving for": the cheapest next gun not yet owned (never an upgrade, never a granny), whether an upgrade is affordable, and the next locked venue (pure over the save)
│   │   └── AdManager.ts               # Wraps poki.ts with game logic
│   │
│   ├── ui/
│   │   ├── Button.ts                  # The button: a face on a lip, three sizes, gold `reward` look
│   │   ├── IconButton.ts              # Round version of the button carrying a drawn icon (home, retry, back)
│   │   ├── Panel.ts                   # The shared card, optional ribbon astride its top edge
│   │   ├── ScoreBar.ts                # HUD score bar: coin total, star bar with each target under its star, groove badge, "N to go!" (replaced BandMeter.ts)
│   │   ├── GrooveBadge.ts             # The groove badge: x1–x5 with a filling ring; shakes on a drop-out, gold JACKPOT in Frenzy
│   │   ├── ResultsScore.ts            # Results beat one: the coin total counting up, stars landing, NEW BEST
│   │   ├── NextRewardCard.ts          # Results beat two: the next thing to save for, a bar or a BUY button
│   │   ├── TourPath.ts                # Results beat three: the venue's eight gigs as buttons with stars, and the next venue at the end
│   │   ├── SavingForStrip.ts          # Home's "saving for" strip (the same reward as the results card)
│   │   ├── RewardParts.ts             # Shared pieces of the above: the picture of the gun or granny, the progress bar
│   │   ├── joinsLine.ts               # The line under NEXT GIG: who joins the band at the next gig
│   │   ├── VenueStrip.ts              # The strip of venue tiles along the bottom of Home: five at a time, with arrows when there are more worlds (venueStripPaging.ts holds the maths)
│   │   ├── VenueTile.ts               # One venue tile: backdrop thumbnail, name, stars held or padlock
│   │   ├── GunCard.ts                 # The Shop's gun card: five level pips, the perk in words, one BUY / UPGRADE button with its price and before → after
│   │   ├── GunRack.ts                 # The Shop's paged gun rack: rarity frames, POWER, silhouettes for guns far ahead; gunRarity.ts holds rarity colours and the POWER number
│   │   ├── GunReveal.ts               # The gun reveal, a product film, after a purchase or as a SEE IT BLAST preview (GunRevealRows.ts; gunPurchase.ts is the glue every purchase goes through)
│   │   ├── reveal/                    # The film's parts: filmMaths.ts (camera, pure), revealTiming.ts (beats, pure), FilmRig.ts, Sheen.ts, HeroArt.ts (loads the hero picture on demand), MuzzleBurst.ts / muzzleBits.ts / muzzleStyles.data.ts (the burst, one style per projectile), CloseUpFire.ts, HeroShot.ts, DemoRange.ts / DemoTarget.ts (the target discs), ImpactBeat.ts, RevealPanels.ts, RevealEnding.ts, RevealTracker.ts
│   │   ├── JamTile.ts                 # A venue's Jam on the Tour map: a JAM button, or a padlocked plate saying what opens it
│   │   ├── DailyGiftButton.ts         # Home's daily gift: a gold, breathing button only when there is a gift to take
│   │   ├── NewWorldCard.ts / NextVenueTile.ts / resultsLines.ts  # Results: the NEW WORLD card with GO THERE, the venue at the end of the path as a button, the words under the score
│   │   ├── GigCard.ts                 # Home's next-gig card: venue, the eight gigs as buttons, who joins
│   │   ├── GigButton.ts / GigPicker.ts  # One gig as a small round button (gold with stars to win, ticked when done, padlocked when locked, a pointer on the recommended one), and Home's row of eight; gigButtonLayout.ts, gigCardLayout.ts and tourPathLayout.ts hold the pure geometry, gigLines.ts the short words about a gig's stars
│   │   ├── GrannyTalentCard.ts        # The card under the Shop's granny selector: her talent, and the stars she joins at while locked
│   │   ├── GigMissionBand.ts          # Granny's request as a band along the bottom of the gig card
│   │   ├── MissionCard.ts             # Granny's request as a card on the results screen
│   │   ├── TourNode.ts                # One gig on the tour map: round button or padlocked disc, best stars
│   │   ├── Carousel.ts                # ◀ item ▶ pattern — Granny/World/Gun selectors
│   │   ├── Toast.ts                   # Floating notification
│   │   ├── Banner.ts                  # FRENZY banner, level reveal
│   │   ├── WaterBar.ts                # Water tank UI
│   │   ├── TimerDial.ts               # Top-of-screen timer
│   │   ├── FrenzyMeterUI.ts           # On-wall progress rings per spinner
│   │   ├── noteShapes.ts              # The note fountain's drawn shapes (five notes, ribbon, ring, starburst, streak, spark), painted once into textures
│   │   ├── stageBounds.ts             # Where the stage's big message is, so small texts keep out of its way
│   │   ├── PauseButton.ts             # Visible pause control for touch devices (§6.3)
│   │   ├── StatPill.ts                # Icon + number readout pill (coins, stars)
│   │   ├── touchControls.ts           # Does this device get on-screen touch controls? (move buttons, pause button)
│   │   └── …                          # Plus ScoreCounter, FloatingText, UrgencyOverlay, LoadoutStage, ThumbnailSelector, tutorial and icon helpers — see `ls src/ui`
│   │
│   └── utils/
│       ├── math.ts                    # distance, clamp, lerp, pillRadius, resolveAim, resolveMagneticAim, scaleAboutPivot
│       ├── softAim.ts                 # Free aim with a soft snap (resolveSoftAim, captureRadius) and the clamp into the band's box (aimBox, clampToBox): pure, unit-tested
│       ├── formatCount.ts             # Compact counts so a number never outgrows its button: 12,345, then 125K, 2.5M
│       ├── shotLock.ts                # What a shot may hit, decided when it is fired: a shot locked onto a visitor flies over the instruments (pure, unit-tested)
│       ├── tween.ts                   # Durations/easing constants
│       ├── colour.ts                  # Palette accessors + shade()
│       ├── typography.ts              # Fredoka type scale
│       ├── grid.ts                    # Even grid layout math
│       └── EventEmitter.ts            # Dependency-free pub/sub for Systems/ (no Phaser import)
│
├── tools/
│   ├── budget-check.ts                # Asserts the initial download of dist/ is under 8 MB after build (`npm run budget`); the on-demand gun hero pictures are reported separately, not counted
│   ├── build-orchestra-samples.ts     # Builds each band's sprite from approved CC0 repositories (`npm run samples -- <band>`)
│   ├── bands/                         # <band>.manifest.json — which instruments and notes go in each sprite (orchestra, kitchen, kit)
│   ├── generate-thumbnail.ts          # Renders Poki thumbnails (run from the browser console — see its header)
│   ├── slice-instrument-sheet.py      # `npm run instruments` / `npm run visitors` / `npm run guns`: cuts David's JPG/PNG sheets into transparent pictures (sheets listed in instrument-sheets.json, visitor-sheets.json, gun-sheets.json); `npm run guns` also writes each gun's hero.webp, and `npm run guns -- --hero-only` writes only those. A gun sheet may hold any number of pictures (the slicer works out the grid), an id of `_` skips a spare picture, and a `holes` option in gun-sheets.json makes enclosed white see-through (the hose's coil, trigger guards, handles)
│   ├── cut-granny.py                  # `npm run grannies`: cuts a granny's three poses (front, back, back with arms out; one picture each on pure white, in `_art_inbox/grannies/`, named in granny-sheets.json) into public/sprites/grannies/<id>/ and prints the id to add to `GRANNY_ART_READY`
│   ├── granny-sheets.json             # Which inbox files are which granny's poses
│   └── sprite-optimise.sh             # `npm run optimise`: converts PNGs dropped into public/sprites/ to WebP (verifies SSIM, lossless fallback, removes the source PNG); its start-up size cap leaves hero.webp out
│
└── tests/
    ├── unit/                          # SaveManager, FrenzyMeter, Groove, GigScore, Rewards, UnlockManager, AdManager,
    │                                  # Progress, Missions, granny (talents and joining), gigs, deckRoll, gunLevels, gunLadder, gunStats, magneticAim, softAim, aimBox, bigMessageStage, resultsPlan, gigCardLayout, venueStripPaging, visitors, thievesAndBlockers, bigFinishRules, countIn, resultsLayout, jam, shotLock, impactPool, filmMaths, revealTiming, noteFountain, instrumentIcons, families, pattern, theory, scores, startRound, reviewLink
    └── integration/
        └── ad-flow.test.ts            # SDK event ordering
```

> **Re-plan (2026-09-12, thumbnails):** the two Poki thumbnails originally
> sat in `public/`, which Vite copies verbatim into `dist/` — so 742 KB of
> files the game never requests were counted against §3 rule 2's 8 MB
> *initial-download* cap, cutting headroom from 1.71 MB to 998 KB the moment
> they were produced. They're uploaded to the Poki for Developers dashboard,
> not fetched by the page, so they now live in a top-level `thumbnails/`
> folder outside the build. `budget-check.ts` still measures all of `dist/`
> honestly — nothing was excluded to make a number look better; the files
> simply aren't part of the download.

### 7.2 File-by-file responsibilities

#### Top level

| File | Responsibility | Lines target |
|---|---|---|
| `index.html` | Empty body with `<div id="game">`, Poki SDK script tag, no game code | <30 |
| `src/main.ts` | Phaser.Game config, scene registration, Poki SDK init | <80 |
| `src/poki.ts` | Wrap all `PokiSDK.*` calls; expose typed API | <100 |
| `src/config.ts` | Game constants (W=1280, H=720, scale config) | <40 |

#### Scenes (each scene is one responsibility)

| File | Responsibility |
|---|---|
| `BootScene.ts` | Load all sprites + audio, fire `PokiSDK.gameLoadingFinished()`, then go to HomeScene — or, on a first-ever launch (`save.hasPlayed === false`), straight into Garden gig 1 |
| `HomeScene.ts` | First screen for returning players: current venue, Granny (with her talent named under her), one card saying what is next with its eight gigs as buttons, one PLAY button (it starts the recommended gig); small Tour and Shop buttons off the path to play |
| `TourScene.ts` | Venue/gig map: one venue per page, stars held, eight gig nodes with best rating; open gigs are tappable, locked venues say how many stars they need |
| `ShopScene.ts` | The loadout carousels: guns priced in coins, grannies shown with their talent and the stars she joins at (never bought), stage previews the loadout; DONE returns to Home and nothing in it starts a gig. Renamed from SplashScene |
| `JamScene.ts` | Jam mode: a venue's whole band, no timer, score, coins, stars or visitors; Home and gun-cycle buttons; composes the modules in `scenes/game/` (wall, aim and fire, orchestra, note fountain, Frenzy, count-in, pause) without the scoring ones; rules in `scenes/jam/jamRules.ts` |
| `GameScene.ts` | Core gameplay loop — orchestrates systems and the modules in `scenes/game/`: the count-in, visitors, the reward loop, the Big Finish |
| `HUDScene.ts` | Renders over GameScene — score bar with groove badge, timer dial, water bar, Frenzy rings |
| `PauseScene.ts` | Overlay on pause — Resume, Settings, Quit. Fires `PokiSDK.gameplayStop()` |
| `ResultsScene.ts` | End of a gig (rebuilt 2026-11-27, one layout; the Big Finish has already played on the wall): the coin total counting up with the stars landing (and NEW BEST; "Almost!" and TRY AGAIN under one star), then ONE "what next" slot (a NEW WORLD card with GO THERE when these stars opened a venue, otherwise the next gun not owned: a bar, or a BUY button when affordable, with a full-screen reveal on purchase), the venue's eight gigs as a path of buttons with the next venue as a button, who joins at the next gig, and the action row: the main button (NEXT GIG, TRY AGAIN, or a named gig with stars to win, chosen by `scenes/results/resultsPlan.ts`; the only green button), Retry, Home. **No rewarded option** ("Double coins" removed). Starts the next round through `startRoundAfterAdGate()`; helpers in `scenes/results/` |

#### Entities (one folder per game entity — class + data + types + renderer together)

| Folder | File | Responsibility |
|---|---|---|
| `spinner/` | `Spinner.ts` | Procedural spinner — state machine, decay, redraw on state change |
| | `spinnerRenderers.ts` | Per-style draw routines (module-internal, not imported outside this folder) |
| | `spinner.data.ts` | `SPINNER_DEFS: { type, decay, power, stars, r, blades, style, colors }[]`, state thresholds, Frenzy constants, instrument-mount constants |
| | `InstrumentMount.ts` | The painted instrument on a spinner's hub: the disc turns behind it, it stays upright, bounces on its notes and leans when stopped |
| | `instrumentArt.data.ts` | Which instrument pictures have been painted and shipped; only these are loaded and mounted |
| | `mountGeometry.ts` | Pure maths of the mount (size, lean, bounce), unit-tested |
| | `spinner.types.ts` | `SpinnerState` enum (`STOPPED`/`SLOW`/`MEDIUM`/`FULL`), `SpinnerDef`, `SpinnerStyle` |
| `granny/` | `Granny.ts` | Render selected granny sprite, handle movement, swap to firing pose, breath idle |
| | `granny.data.ts` | `GRANNY_LADDER_DEFS: { id, name, spriteKey, starsToJoin, talent }[]` (all six), `GRANNY_ART_READY`, `GRANNY_DEFS` (the painted ones), the talent strengths |
| | `talents.ts` | `talentsFor(id)`: the multipliers each mechanic reads (hold, tank, Frenzy length, treat pay, shoo hits, Big Finish bonus) |
| | `granny.types.ts` | `GrannyDef`, `GrannyTalent`, `GrannyTalents` |
| `gun/` | `Gun.ts` | Render the selected gun's one picture turned to the aim (mirrored top to bottom when pointing left), expose nozzle position |
| | `gun.data.ts` | The twenty-four-gun ladder `GUN_LADDER` (`order, id, name, rarity, cost, coinBoost, powerRating`; the first eighteen are hand-set in `gunLadderBase.data.ts`, the six Mythic guns follow from `LADDER_PRICE_STEP` and `LADDER_BOOST_STEP`, 25% each), `GUN_ART_READY` (a gun with no painted picture is left out of the game), `GUN_DEFS`, and the upgrade-level constants |
| | `gunMechanics.data.ts` | Per gun: `tier, tank, drain, pump, interval, power, streams, sz, type, projectile` — how it shoots and what its shots look like (the Mythic six in `gunMechanics.mythic.data.ts`) |
| | `gunLevels.ts` | Pure upgrade maths: the gun at a given level, the cost of the next level |
| | `gun.types.ts` | `GunDef`, `AnchorJSON` (the nozzle's pixel in the one picture), `GunTier`, `GunRarity`, `ProjectileStyle` |
| `world/` | `world.data.ts` | `WORLD_DEFS: { id, name, bg, grid, types, time, starsToOpen, … }[]` (six worlds; the ship has `deckRolls`) |
| | `world.types.ts` | `WorldDef` |
| | `gigs.data.ts` | The gig ladder: `GIGS_PER_VENUE`, `gigFor(world, index)`, `newMusicianCount` — band size, seconds, wind-down scale, hold time, moving targets and deck roll per gig, `starTargets` (0.8 / 3.0 / 6.0 of par) and `FIRST_PASS_GUNS` |
| | `deckRoll.ts` | The Pirate Ship's rolling deck: from the fourth gig the whole wall sways together (9 px across, 4 px up and down, one roll every 7 s) |
| | `wallBuilder.ts` | Lays out the wall for the gig's band size |
| `powerup/` | `PowerUp.ts` | Floating pickup, collision, applies effect to GameScene |
| | `powerup.data.ts` | `POWERUP_DEFS: { id, label, name, duration, effect }[]` |
| `visitor/` | `Visitor.ts` and kinds | The 24 visitors that replaced the fixed cat, umbrella and duck (2026-11-27): `BlockerVisitor` (parks over two or three instruments, silences them, takes water), `ThiefVisitor` (sits on one and steals coins), `TreatVisitor` (flies across, pays when popped), `BalloonsVisitor`; each exposes `tryBlock()` for water particles. `visitorSchedule.ts` decides when and which (pure), `visitor.data.ts` who and each venue's cast, `visitorTuning.data.ts` every timing and payout, `visitor.ship.data.ts` the Pirate Ship's six |
| `waterParticle/` | `WaterParticle.ts` | Pooled — physics, collision check, splash on impact |
| | `WaterCannon.ts` | Fire cadence, stream geometry, tank, pump refill |
| | `WaterJet.ts` | Joins the shots in flight into one tapering ribbon with a darker rim and bright core, drawn in the gun's projectile style |
| | `projectiles/` | One renderer per `ProjectileStyle` (water, bubbles, slime, shark, ice, lightning, flame, rainbow, tornado, dragon, trident, laser, mega) plus impact effects |
| | `splashVFX.ts` | Impact burst and ripple ring (throttled) |
| | `impactPool.ts` | The one pool, capped at 120 pieces, for every impact extra: splash, each projectile's burst, sparks, confetti; a piece that finds it busy is dropped |
| | `fireDensity.ts` | How dense a gun's stream is and how far apart twin barrels sit, shared by the cannon and the reveal's demo range |

#### Audio (the headline differentiator)

| File | Responsibility |
|---|---|
| `AudioOrchestra.ts` | Real-time clock and the game-facing orchestra API (§9) |
| `orchestra/` | Engine: `SampleBank`, `Conductor`, `OrchestraGraph`, `pattern`, `theory`, `setPieces`, `palette`, `icons`, `families`, `score.types` |
| `scores/` | One written score per world (six), `shared.ts` builders, `rooms.ts` (each band's room), `index.ts` resolver |
| `WaterSound.ts` | Spray, splash and droplet noise layer |
| `ResultsMusic.ts` | Star chimes on the results screen |
| `SFX.ts` | Mechanical / menu one-shots kept outside the music |
| `AudioBus.ts` | Master mute, fade-out on ad break, fade-in on resume |

#### Types (only genuinely cross-cutting contracts — everything entity-specific lives in `entities/`)

| File | Responsibility |
|---|---|
| `save.ts` | `SaveData` v1 schema (`vault` = coins, `gigStars` = best stars per gig, `hasPlayed`, …), version tag for future migration |
| `input.ts` | `AimResult`, `InputEvent` union (`fire`/`aim`/`move`/`pause`) |
| `hud.ts` | `HudRefreshData`, `HudSpinnerSnapshot` — GameScene's per-frame payload into HUDScene |
| `sceneData.ts` | `GameSceneData`, `GigResultData` — payloads between scenes |

#### Assets (string-key registry)

| File | Responsibility |
|---|---|
| `assets/keys.ts` | All asset string keys as `as const` objects — `SPRITE_KEYS`, `AUDIO_KEYS`, `ICON_KEYS`. No raw strings in `load.*()` or `setTexture()` calls anywhere in the codebase. |

#### Systems (game logic, no rendering)

| File | Responsibility |
|---|---|
| `SaveManager.ts` | All localStorage I/O — try/catch wrapped, JSON serialisation |
| `InputManager.ts` | Unified pointer/keyboard input, emits semantic events |
| `UnlockManager.ts` | Coin bank (the vault), unlocked sets, gun levels, validates purchases and upgrades, deducts coins |
| `Progress.ts` | Pure tour rules over `SaveData`: stars per gig, total stars, venue opening, `recordGig` (best coin total kept), `nextStop` |
| `startRound.ts` | The one gate that starts a round behind the between-runs commercial break (shared by Home PLAY and the results screen) |
| `FrenzyMeter.ts` | Watches spinner states, emits events for thresholds (60/80/100) |
| `Groove.ts` | The groove multiplier (1–5), its ring, and the level lost when an instrument drops out of full speed |
| `Rewards.ts` | The cheapest next gun not yet owned (never an upgrade or a granny) and the next locked venue, for the results screen, Home and the Shop |
| `GrannyJoining.ts` | Grannies join at star milestones, never for coins: who has joined, stars to go, the "Joins at N stars" line and the "has joined!" toast (pure over the save) |
| `AdManager.ts` | High-level "show ad between runs" — handles audio muting, input disabling |

#### UI components (visual, no game logic)

| File | Responsibility |
|---|---|
| `Button.ts` | Primary/secondary/tertiary button factory — applies palette, radius, hover/press |
| `Carousel.ts` | Generic ◀ item ▶ selector |
| `ScoreBar.ts` | HUD plate: coin total, bar with a star at each of the three targets and the coin each takes under it, groove badge beside it, "N to go!" in the last seconds |
| `GrooveBadge.ts` | The x1–x5 badge with a ring filling toward the next level |
| `VenueStrip.ts` / `VenueTile.ts` | Home's strip of venue tiles, five at a time and paged with arrows when there are more; a locked tile says how many stars it needs |
| `GigButton.ts` / `GigPicker.ts` | One gig as a round button, and Home's row of eight; the same button is on the results path |
| `GrannyTalentCard.ts` | The Shop's card for a granny's talent and the stars she joins at |
| `NextRewardCard.ts` / `SavingForStrip.ts` | "What now?" on the results screen and the same on Home: the next gun not owned, never an upgrade or a granny |
| `GunCard.ts` | The Shop's gun card: level pips, perk in words, one BUY / UPGRADE button with its price and before → after |
| `GunRack.ts` / `GunReveal.ts` | The Shop's paged gun rack (rarity frames, POWER, silhouettes for guns far ahead) and the full-screen reveal, a short product film (close-up pan, muzzle burst, hero shot, the gun firing its real projectile at target discs, then the numbers), after a purchase or as a SEE IT BLAST preview; its parts are in `ui/reveal/` |
| `JamTile.ts` / `DailyGiftButton.ts` | A venue's Jam on the Tour map (a JAM button or a padlocked plate); Home's daily gift button |
| `NewWorldCard.ts` / `NextVenueTile.ts` | Results: the NEW WORLD card with GO THERE, and the venue at the end of the path as a button |
| `noteShapes.ts` | The drawn shapes of the note fountain |
| `PauseButton.ts` | Visible pause control for touch devices |
| `StatPill.ts` | Small icon-and-number readout pill for coins and stars, so the two always look like a pair |
| `Toast.ts` | Floating text notification with fade |
| `Banner.ts` | FRENZY/level reveal banners with Back.Out scale-in |
| `WaterBar.ts` | Water tank UI with shimmer + pumping state |
| `TimerDial.ts` | Top-of-screen timer with countdown drama at <10s |
| `FrenzyMeterUI.ts` | The "on-wall" frenzy meter bar + per-spinner status dots |

#### Utilities (pure functions)

| File | Responsibility |
|---|---|
| `math.ts` | `distance`, `clamp`, `lerp`, `easeOut`, `resolveAim`, `resolveMagneticAim`, `scaleAboutPivot`, etc. |
| `shotLock.ts` | What a shot may hit, decided when it is fired: a shot aimed at a visitor flies over the instruments and is tested only against visitors |
| `tween.ts` | Pre-built tween configs — `BOUNCE_IN`, `FADE_OUT`, etc. |
| `colour.ts` | Palette as `{ pink: 0xFF6BA8, ... }` — accessed by name |

### 7.3 Architectural rules (non-negotiable)

1. **No file over 300 lines.** If it grows past that, split it.
2. **No `any` types.** TypeScript strict mode on.
3. **No magic numbers.** All constants live in an entity's `*.data.ts` or `config.ts`.
4. **One responsibility per file.** Spinner.ts doesn't talk to localStorage. SaveManager doesn't render.
5. **Data flows one way:** Systems → Scenes → Entities/UI. No backwards calls.
6. **No direct `PokiSDK.*` calls outside `poki.ts`** — single source of truth.
7. **No direct `localStorage.*` calls outside `SaveManager.ts`** — must be wrapped.
8. **No emoji in TS source as user-facing UI** — only in code comments. UI uses SVG icons.
9. **Every public class method has a JSDoc comment** explaining intent.
10. **Tests cover Systems/, not Scenes/** — game logic is testable, rendering is visual QA.
11. **No string literals for asset keys** — every `load.image()`, `load.audio()`, `sound.play()`, and `setTexture()` call references a constant from `src/assets/keys.ts`. Typos become compile errors, not runtime "missing texture" placeholders.
12. **Shared types live in `src/types/`**, module-internal types stay alongside the code that uses them. If two files import the same type, it belongs in `types/`.

### 7.4 Data flow diagram

```
            ┌────────────────────────────────────────────┐
            │              SaveManager                   │
            │  (localStorage I/O, try/catch wrapped)     │
            └─────────────────────┬──────────────────────┘
                                  │ reads/writes
            ┌─────────────────────▼──────────────────────┐
            │     UnlockManager  ·  FrenzyMeter  ·       │
            │     Groove · Rewards · AdManager         │
            │            (game logic, no UI)             │
            └─────────────────────┬──────────────────────┘
                                  │ exposes API
            ┌─────────────────────▼──────────────────────┐
            │  Scenes  (BootScene → HomeScene → GameScene │
            │   → ResultsScene → next gig / Home;        │
            │   Tour and Shop hang off Home)             │
            │   Orchestrates objects + systems            │
            └──────┬───────────────────┬─────────────────┘
                   │ adds to scene      │ adds to scene
        ┌──────────▼──────────┐   ┌─────▼──────────────┐
        │  Entities/          │   │  UI/ components    │
        │  (Granny, Gun,      │   │  (Button, Toast,   │
        │   Spinner, etc.)    │   │   FrenzyMeterUI)   │
        └─────────────────────┘   └────────────────────┘
                   │                       │
                   └───────────┬───────────┘
                               ▼
                  ┌──────────────────────────┐
                  │  Utils + Audio + Data    │
                  │  (pure helpers)          │
                  └──────────────────────────┘
```

### 7.5 Coding conventions

- **Files:** PascalCase for classes (`Granny.ts`), camelCase for utilities (`math.ts`), `kebab-case.ts` for tooling
- **Classes:** PascalCase
- **Constants:** UPPER_SNAKE_CASE
- **Variables/functions:** camelCase
- **Private members:** prefix `_` (e.g., `_internalState`)
- **No default exports** — named exports only
- **Imports ordered:** Phaser → external libs → local absolute → local relative
- **`const` by default; `let` only when reassigned; never `var`**

### 7.6 Build & run

```bash
# Initial setup
npm create vite@latest granny-spin-splash -- --template vanilla-ts
cd granny-spin-splash
npm install phaser
npm install -D pngquant vitest @types/node

# Development
npm run dev          # vite dev server, http://localhost:5173
npm run test         # vitest unit tests
npm run lint         # eslint + prettier check

# Production
npm run build        # outputs dist/, gzipped
npm run budget       # node tools/budget-check.ts — fails if dist > 8 MB
npm run samples      # tools/build-orchestra-samples.ts — rebuild the instrument sprite (needs ffmpeg + lame)
npm run optimise     # tools/sprite-optimise.sh — drop a PNG into public/sprites/, run this, reference the .webp (verifies SSIM, removes the PNG)
npm run instruments  # cut the instrument sheets in _art_inbox/instruments/ (tools/slice-instrument-sheet.py)
npm run visitors     # the same for the visitor sheets in _art_inbox/visitors/
npm run guns         # the same for the gun sheets in _art_inbox/guns/ (one picture, anchor.json and hero.webp per gun)
npm run grannies     # tools/cut-granny.py — a granny's three poses from _art_inbox/grannies/
npm run preview      # local preview of production build

# Pre-submission
npm run build && npm run budget && npm run preview
# Then upload dist/ to https://inspector.poki.dev/
```

---

## 8. Sprite Asset Pipeline

> **Correction (Sprint 1, 2026-09-11):** the user is personally creating the custom granny + gun art rather than having it generated through §8.3.1's automated Nano Banana pipeline. Sizes, filenames, the 8-angle/anchor.json convention, and the art-direction brief below still apply — they're the delivery spec either way. Treat §8.3.1 as a fallback path, not the default: don't autonomously generate final granny/gun sprites without checking in first. Everything else in this section (roster, unlock costs, why-these-N reasoning) is unchanged.

### 8.1 Grannies (five painted, one more written)

> **[ART_BRIEF.md](ART_BRIEF.md)** is the full, copy-paste-ready generation spec (2026-09-11) — palette table, per-pose filenames, generation order, character prompt seeds. This section stays the summary/roster source of truth; that file is what you actually work from in Nano Banana.

> **Re-plan (2026-09-11, delivered art):** §14's camera re-plan (player stands behind Granny, looking at the same wall she is) landed *after* ART_BRIEF.md's original 5-pose turnaround spec was written, and made most of it moot — gameplay only ever renders her from behind, so the 3/4-turn and side poses have no use. Each character ships **3 poses** instead: `front` (splash-carousel portrait only), `back` (gameplay idle), `back_firing` (gameplay firing — arms extended, gun-ready). All transparent PNGs, generated at a padded working canvas then content-tight-cropped (+4% margin) before shipping so runtime sprite-fitting (`frame.height`-based scaling in `Granny.ts`) has no dead space to account for.

**Roster (updated 2026-11-27; supersedes the three-granny launch roster and its coin and star prices below):** a granny **joins the band when the player's total stars reach her milestone**; stars are a rating and are never spent, and coins never buy a granny (`src/systems/GrannyJoining.ts`). Each has one **talent** (`src/entities/granny/talents.ts`; the table with what each does is in §4).

| Joins at | Name | Vibe | Art |
|---|---|---|---|
| start | **Classic Granny** | Pink dress, white curls, glasses | painted |
| start | **Nana Storm** (was "The Squirt Sister"; id `squirt` unchanged) | Yellow rain mac, pigtails, freckles | painted |
| 20 stars | **Punk Granny** | Mohawk, leather, attitude | painted |
| 40 stars | **Nana Joy** | | painted by David, switched on 2026-11-27 |
| 70 stars | **Nani Priya** | | painted, switched on in the working tree after `150dccd` (not yet committed when this was written) |
| 100 stars | **Grandma Mei** | | written, **not painted**, so not in the game |

**How a granny is made now:** three single paintings on pure white (front, back, back with arms out) saved in `_art_inbox/grannies/`, named in `tools/granny-sheets.json`; `npm run grannies` (`tools/cut-granny.py`) removes the white (including large enclosed gaps such as between an arm and her body), crops each tight and writes `public/sprites/grannies/<id>/{front,back,back_firing}.webp`; then add her id to `GRANNY_ART_READY` in `granny.data.ts`. A granny not listed there is left out of the game: no Shop slot, no milestone, no texture loaded.

**Why the roster grew:** the owner, 2026-11-27: "they're all white, so we need to show more racial diversity", and "what's the point of a different granny? How does it affect the gameplay?" The first answered by Nana Joy, Nani Priya and Grandma Mei (Mei is not yet painted), the second by a talent each. "The Squirt Sister" was renamed for "something that sounds less inappropriate and more like an empowering granny name"; he confirmed **Nana Storm**.

**Superseded (original plan, kept as history):** the launch roster was Classic Granny and The Squirt Sister from the start and Punk Granny for 500★ (later 30,000 coins), to validate the unlock loop within 3–5 play sessions. Post-launch drops were Beach Granny, Ninja Granny, GOLDEN GRANNY (10,000★ hero unlock), then Queen, Disco, Santa, Astro, Pirate, Cyber.

### 8.2 Guns (twenty-four, one picture each)

> **Superseded 2026-11-27.** The original spec below (six guns, eight angled pictures each, an `anchor.json` per angle, and the table of star unlocks) was replaced. There are now **twenty-four guns**: David painted twelve more on top of the six (two sheets, one picture each), then six Mythic guns (`sheet-4-guns`, 2026-11-27: Volcano Blaster, Unicorn Sparkler, Kraken Cannon, Star Pony, Robo-Rex, Phoenix Fury). Each gun ships **one** side-on picture with the nozzle pointing right (`public/sprites/guns/<id>/0.webp`) and one `anchor.json` with the nozzle's `{x, y}` in picture pixels; `Gun.ts` turns it in code, so the eight pre-turned angle pictures and the per-angle anchors are gone. `npm run guns` cuts the sheets (`tools/gun-sheets.json`, `_art_inbox/guns/`) and prints the ids to add to `GUN_ART_READY` in `src/entities/gun/gun.data.ts`; a gun not listed there is left out of the game. The ladder (order, price in coins, coin boost x1 to x45.8, rarity, POWER rating) is in `gun.data.ts` (the hand-set first eighteen in `gunLadderBase.data.ts`) and set out in `docs/REWARD_LOOP.md`; **beyond MEGA CANNON the ladder is a rule**: each gun costs 25% more and pays 25% more coins than the last (`LADDER_PRICE_STEP`, `LADDER_BOOST_STEP`), prices and ratings rounded to two significant figures; how each gun shoots and looks is in `gunMechanics.data.ts` (and `gunMechanics.mythic.data.ts`), with a drawn projectile per style in `src/entities/waterParticle/projectiles/`. Rarities are common, rare, epic, legendary and mythic (Heat Orange). The guns are super-soaker power fantasies that get "bigger and more powerful"; **they are not music-themed** (David rejected music-themed guns on 2026-11-27). Not yet played or heard by David; the shark, ice, trident and Inferno shots were not looked at on screen. Each gun also has a large **hero picture** (`public/sprites/guns/<id>/hero.webp`, three times the size of `0.webp` with the same framing, 42 KB for the Drip Pistol and about 1.4 MB for the twenty-four) cut by the same slicer (`npm run guns`; `npm run guns -- --hero-only` rewrites only the hero pictures, from the sheets or, for the six original guns, from `_reference/guns/<id>_0_raw.jpg`). It is loaded only when a gun reveal opens (`src/ui/reveal/HeroArt.ts`, which falls back to the small picture if it is late) and freed when the reveal closes; `tools/sprite-optimise.sh` and `npm run budget` both leave `hero.webp` out of the start-up cap (the budget prints it separately as fetched on demand). **Repainted 2026-11-27:** the six original guns (pistol, squirter, hose, splashjr, soaker3000, inferno) were repainted by David as `sheet-3-guns` in the style of the twelve new ones, replacing the older pictures (two of which had a fake-transparency checkerboard baked into the tank). The sheet came out with a seventh, spare blaster, which `tools/gun-sheets.json` skips with the id `_`; the slicer takes a sheet with any number of pictures, and its `holes` option (seed points per gun in `tools/gun-sheets.json`) makes enclosed white see-through: the hose's coil, and, after the owner saw white edges, the trigger guards, handles and gaps on the other guns (`cf7396c`). **The Mythic guns** each shoot their own way (the Volcano Blaster slow and heavy lava, the Unicorn Sparkler glitter, the Kraken Cannon three tentacle streams, the Star Pony twin ribbons, Robo-Rex one very wide vortex beam, the Phoenix Fury the widest sweep of flame), with a gentle rise in damage and a steep rise in coins (`gunMechanics.mythic.data.ts`). Not played by David; none of the six Mythic projectiles has been seen in play by him. Unlock costs are in coins, not the "★" figures in the table below.

**Original spec (history):** each gun: 8 angled sprites at 192×128 px, transparent PNGs, angles `0°, 45°, 90°, 135°, 180°, 225°, 270°, 315°`, plus an `anchor.json` per gun declaring nozzle XY per angle.

| Tier | Unlock | Name | Visual cue |
|---|---|---|---|
| 1 | Start | Drip Pistol | Tiny plastic neon toy |
| 1 | Start | The Squirter | Classic '90s super-soaker |
| 2 | 200★ | Garden Hose | Coiled hose, brass nozzle |
| 2 | 500★ | Splash Jr | Two-handed kid blaster |
| 3 | 1,200★ | Soaker 3000 | Twin-barrel, retro-futuristic |
| 4 | 5,000★ | Inferno | Red flame-painted (fire weapon) |

**Post-launch content drops (original plan):** Aqua Seeker, Hydro Blaster, Lightning Rod, Ice Queen, Neptune's Wrath, MEGA CANNON (100,000★ hero unlock). Hydro Blaster, Neptune's Trident and MEGA CANNON are now on the ladder.

**Why these six (original):** covers tiers 1–4, gives two start guns + four unlocks.

### 8.3 Art direction brief

- **Style:** Hand-painted watercolour with thick black outlines. Ghibli warmth × Animal Crossing comfort
- **Resolution:** Generate at 2× target size, downscale clean
- **Format:** WebP with alpha is the shipped format (every picture under `public/sprites/`: 129 WebP files at `150dccd`; the first 65 were converted 2026-11-25 by `tools/sprite-optimise.sh`, and the art cut since comes out as WebP already). Today art is made by the owner painting sheets on pure white and the slicer scripts cutting them (`npm run instruments`, `visitors`, `guns`, `grannies`; sheets wait in `_art_inbox/`), see the dated notes at the top of the three art briefs. PNG is the authoring format: drop it into `public/sprites/`, run `npm run optimise`, and reference the `.webp`. The original spec was PNG with `pngquant` (~25 KB per sprite).
- **Palette:** Pull only from the 8-colour palette in §5.1
- **Lighting:** Single light source upper-left, shadow lower-right
- **Outlines:** 4px Ink on edges, none on transparent boundaries
- **Consistency:** All sprites share outline weight, lighting, shadow

### 8.3.1 Nano Banana generation workflow

Google Nano Banana (Gemini 2.5 Flash Image) is the chosen tool. Its key strength is image-conditioned generation — passing a reference image holds character/style consistency far better than text-only prompts.

**Process (run in order, do not parallelise):**

1. **Lock the style template.** Generate Classic Granny standing pose first. Iterate on this *one image* until palette, outline weight, scale, and lighting are exactly right. Save the final PNG as `_reference/granny_template.png`. This is the source of truth for all 5 other granny sprites.
2. **Lock the firing template.** Generate Classic Granny firing pose using the standing PNG as image reference. Iterate until the hand position is consistent and gun-ready. Save as `_reference/granny_firing_template.png`.
3. **Batch the other grannies.** Generate Squirt Sister + Punk standing/firing using both reference images, changing only character description in the prompt. 4 PNGs.
4. **Lock the gun template.** Generate Drip Pistol at 0° (pointing right). Iterate on outline weight, palette, lighting at this single angle until perfect. Save as `_reference/gun_template_0deg.png`.
5. **Generate the 8 angles for Drip Pistol.** Use the 0° reference + explicit angle prompt for each of the other 7. Manually correct anchor positions in `anchor.json`.
6. **Batch the other 5 guns.** For each new gun, redo step 4 (one reference angle) then step 5 (the other 7).

**Do not skip step 1.** Generating all sprites in parallel will produce 54 inconsistent images. The reference-image chain is what holds the style.

**Manual cleanup expected:** plan for 20–30% of generated sprites to need touch-up in a vector/raster tool (Affinity Designer, Figma, or Photopea free in-browser). Outline weight inconsistency is the most common defect to fix.

**anchor.json authoring:** after each gun's 8 angles are generated, open each PNG, identify the nozzle pixel coordinate, and record it. A small HTML tool (drag PNG into browser, click nozzle, copy coordinates to clipboard) is worth 30 minutes to build before doing this 48 times.

### 8.4 Asset budget

| Asset | Count | Avg size | Total |
|---|---|---|---|
| Granny standing | 3 | 30 KB | 90 KB |
| Granny firing | 3 | 30 KB | 90 KB |
| Gun angles | 48 | 12 KB | 576 KB |
| Audio loops | 12 | 30 KB | 360 KB |
| Audio SFX | ~15 | 8 KB | 120 KB |
| Phaser bundle (gz) | 1 | 1.2 MB | 1.2 MB |
| Game code (gz) | 1 | 150 KB | 150 KB |
| Font (woff2) | 1 | 40 KB | 40 KB |
| Thumbnails | 2 | 200 KB | 400 KB |
| Icon SVG sprite | 1 | 8 KB | 8 KB |
| **Total** | | | **~3.0 MB** |

Well under Poki's 8 MB cap. ~750 KB cheaper than the original 6-granny/12-gun roster, which gives runway for richer audio stems or higher-quality thumbnails if needed.

---

## 9. ASMR Orchestra Audio

The headline feature. **Rebuilt 2026-11-25** (commit `8b36957`, plan in `docs/UPLIFT_PLAN.md` Phase A); this section describes the engine as built. The earlier designs are kept at the end as history only.

### 9.1 Concept

Every spinner on the wall is a **musician** with a written part in a real piece of music. Waking a spinner brings that musician in; a full wall is the full orchestra; squirting a spinner plays its instrument on the spot. Stop firing and the musicians fade out — soothing, satisfying, ASMR. By Splash Frenzy you are conducting a full orchestra.

### 9.2 The engine (`src/audio/`)

| Part | File | What it does |
|---|---|---|
| **Instruments** | `orchestra/SampleBank.ts` | Loads the orchestra sprite (`public/audio/orchestra.mp3` + `orchestra.json`), then one sprite per band after it (`BAND_SPRITES`, today `['kitchen', 'kit']`, from `public/audio/bands/`; each loads in the background and fails independently, and a score may mix its band's instruments with the orchestra's), decodes each with an `OfflineAudioContext` (allowed before any user gesture), slices per-note buffers, retunes by playback rate using each sample's *measured* pitch. Fire-and-forget from `BootScene`, never blocks play. |
| **Sprite builder** | `tools/build-orchestra-samples.ts` (`npm run samples`) | Reads `tools/bands/<band>.manifest.json` (`npm run samples` builds every bank, `npm run samples -- kit` one), downloads from the approved CC0 repositories only (`APPROVED_SOURCES` — VSCO-2 CE, VCSL and the Karoryfer repos; any other repository is refused) into `.cache/` (gitignored), trims, normalises, resamples to mono 32 kHz, measures real pitch (YIN), prepends a sync marker so notes land on the grid in every browser, packs one MP3 + JSON index. Needs `ffmpeg` and `lame` on PATH. Orchestra sprite: 37 instruments, 119 notes, about 955 KB; Kitchen sprite: 16 instruments, about 363 KB; `kit` sprite: 13 instruments (kick, snare, rimshot, hats, crash, toms, conga, electric bass, electric piano, clavinet), about 200 KB, from VCSL and the Karoryfer repositories. The orchestra bank writes `public/audio/orchestra.*`, any other bank `public/audio/bands/<bank>.*`. |
| **Conductor** | `orchestra/Conductor.ts` | Pure scheduling: given a sixteenth-note index, an audio time and each musician's charge, schedules exactly what plays. Knows nothing about clocks or game objects, so tests and offline renders drive it step by step. Also plays spray notes and stingers. |
| **Signal path** | `orchestra/OrchestraGraph.ts` | One fader and pan per musician, a generated hall reverb, a tone control that opens across the round (the last third sounds brighter, not just louder), and a limiter. Each band plays in its own room (`Room`, set per round with `setRoom`): a share of the hall reverb and an opening tone cutoff, so the Kitchen is a small club and the Disco a big ballroom. Built on `BaseAudioContext` so the same graph renders offline. |
| **Notation** | `orchestra/pattern.ts` | The small language every part is written in (token table below). |
| **Theory helpers** | `orchestra/theory.ts` | Pure chord, scale and pitch maths — chord parsing, stacked and windowed voicings, slash-chord bass, scale degrees, `isInScale`, playback-rate retuning. Unit-tested (`tests/unit/theory.test.ts`). |
| **Score types** | `orchestra/score.types.ts` | `Score`, `Part`, `Line`, `InstrumentId`. |
| **Set pieces** | `orchestra/setPieces.ts`, `orchestra/palette.ts` | The lean-in before Frenzy, the Frenzy fanfare, the closing chord and the feedback accents are written once as roles (the crash, the roll, the held chord, the rising call, the chime); each score's `palette` names the instruments that fill those roles, so a rock band's Frenzy lands on a kit and a guitar and the brass band's on snare, tuba and trombone. A score with no palette (Garden) gets the orchestra's. |
| **Scores** | `scores/{garden,workshop,kitchen,funfair,disco,ship}.ts`, `scores/index.ts`, `scores/shared.ts`, `scores/rooms.ts` | One score per world, resolved by world id (an unknown id borrows Garden's). `shared.ts` holds the builders (`struck`, `held`, `line`) and the shared `drivingFinale` / `tuttiFrenzy` arrangements; `rooms.ts` holds the five rooms other than the Garden's hall. |
| **Game-facing API** | `AudioOrchestra.ts` | Owns the real-time clock (a 25 ms scheduler with 110 ms lookahead) and the API GameScene calls: `start`, `stop`, `finish`, `updateMix`, `setRoundProgress`, `onSpinnerHit`, `onFrenzyNear`, `onFrenzyStart`, `onFrenzyEnd`, `accent`, `tick`, `pollNotes`, `beatPhase`, `seatName`. |
| **Water** | `WaterSound.ts` | See §9.5. |
| **Results chimes** | `ResultsMusic.ts` | A chime note per star (a cymbal on the third) played straight from the instrument bank after the closing chord, on the instrument the gig's band names in its palette (the glockenspiel in the orchestra). |
| **One-shots** | `SFX.ts` | Only the mechanical and menu sounds deliberately kept *outside* the music. |
| **Master** | `AudioBus.ts` | Shared `AudioContext`, master volume, mute, fade (ads). Unchanged role. |

**A score** (`Score`) is a short real piece: a key (`tonic` + `mode`), `bpm`, an eight-bar chord progression, a `swing` amount, a quiet always-on `bed`, the `seats` (one written `Part` per musician, each with a stable `id`, a display `name`, an optional `light` version, `with` companion lines, an `ornament`, and a short percussive `spray` instrument for squirts), a `lineup`, the `finale` and `frenzy` lines, and optionally a `room` and a `palette` (below). Keys and tempos today: Garden G major 96 BPM, Workshop A minor 136 (straight eighths, a backbeat), Kitchen C major 116 (swung, triplet feel), Funfair F major 120 (oom-pah), Disco D minor 118 (four on the floor), Pirate Ship D minor 104 (a sea shanty with a lilt). A part can carry `drive` (0–1), which runs its seat through a guitar amp (a soft-clip waveshaper and speaker-cabinet filters in `OrchestraGraph`); that is how the clean recorded jazz guitar becomes the Workshop's rock guitars at no download cost. **Rooms** (2026-11-26, `scores/rooms.ts`, `OrchestraGraph.ts`), each against the hall's reverb: Garden is the hall itself; Kitchen a small club (half the reverb); Workshop a dry, bright garage (a quarter of the reverb, tone open at 7 kHz from the start); Funfair an open bandstand (two thirds); Disco a big glossy ballroom (1.2 times, tone open at 6 kHz); Pirate Ship an open deck (0.3 times, tone open at 6.5 kHz, `DECK_ROOM`). A score with no `room` plays in the hall.

**Line-up order.** `Score.lineup` lists seat ids in the order musicians join as gigs grow (`docs/ENGAGEMENT_DESIGN.md` §3): a gig with a band of five seats the first five. The first three must already sound like music — a bass, a harmony instrument and a tune. The wall is laid out for the band size and the orchestra seats exactly that band, panned by each spinner's x position.

**Notation.** Parts never name absolute pitches; they name a note's *role* in the harmony, so one written part stays consonant over the whole progression and no combination of musicians can clash. A bar is a string of space-separated tokens that divide the bar evenly (1, 2, 4, 8 or 16 tokens). Malformed input throws, so a typo fails the test suite, not the mix.

| Token | Meaning |
|---|---|
| `.` | rest |
| `-` | hold the previous note (sustained instruments) |
| `r t f s o` | root, third, fifth, seventh (octave on triads), octave |
| `a b c d` | low, middle, high tone of the close voicing; `d` is `a` plus an octave |
| `z` | the chord's bass note (differs from the root on slash chords such as `D/F#`) |
| `1`–`7` | scale degree of the key, for written melodies |
| `x` | unpitched hit (percussion) |

Suffixes: `'` up an octave, `,` down an octave (repeatable), `!` accent, `?` ghost note. Join tones with `+` to sound them together (`a+c`).

### 9.3 The three behaviours

1. **Spinning a spinner up brings its musician in — tiers, not just volume.** A spinner's charge (speed as a fraction of `MAX_SPINNER_SPEED`) is its fader. Below the MEDIUM threshold the musician plays the thinned outline of the part (`light`, by default only the notes that fall on a beat); from MEDIUM they play the full part (and any `with` companions); from FULL they add the `ornament`. A stopped spinner is silent. Let it wind down and the musician fades back out.
2. **Squirting plays the instrument, in its own voice.** Water landing on a spinner sounds that seat's instrument on the next sixteenth, stepping through the current chord (root, third, fifth, octave, fifth, third) in the part's own register. A held (bowed or blown) instrument answers in its own sustained voice, held about two and a half sixteenths; a struck one answers with its `spray` instrument if the score names one (a drum kit on its snare) and from `sprayFloor` if given (a bass an octave up). The first splash on a sleeping musician plays a **wake-up call** instead: a struck instrument runs up the chord (root, fifth, octave), a held one sings two notes, short then long. While water keeps landing on a spinner it holds the **spotlight** for 0.6 s: its musician is boosted and plays the whole written part, and the rest of the band ducks. At most one spray note per spinner per eighth and three per step across the wall, so a wide gun never clumps; once a musician is playing their own part the spray notes step back so the part stays the hero. (`Conductor.spray` / `wakeCall`; spotlight and wake-up pacing in `AudioOrchestra.onSpinnerHit`.)
3. **The round has a shape.**
   - **Finale:** from two-thirds of the round, driving spiccato strings, a timpani pulse and tambourine join regardless of wall state.
   - **Splash Frenzy:** a timpani roll and cymbal swell lean in when the wall is nearly full (`onFrenzyNear`); on the drop a fanfare lands (in the Garden: crash, bell tree, timpani, held horn, rising trumpet; every other band plays the same roles on its own instruments, see its `palette`) and the tutti plays for the whole window while every seat plays as if at full charge.
   - **Closing chord:** at the final whistle `finish()` lands a closing chord on the next beat and lets it ring instead of cutting the music dead.

### 9.4 Orchestra-voiced feedback

Level-ups, combos, pickups, golden spinners, refills and the cheer are played by the gig's own band (its `palette`, the orchestra's in the Garden) via `AudioOrchestra.accent()`: on the next sixteenth and in the current chord, so feedback is part of the score rather than a beep laid over it. The accents are `wake`, `spin`, `full`, `combo` (climbs the chord with the groove level; the name predates the groove), `powerup`, `golden`, `goldenMissed`, `refill` and `cheer`. The final-countdown `tick` is deliberately unquantised so it agrees with the on-screen clock.

### 9.5 The water sound layer

`WaterSound.ts` gives the water itself a sound, all shaped noise and sine so it costs no download: a continuous **spray** hiss while the cannon fires (its colour drifts slightly so it never sounds like a held tone), a soft **splash** where each shot lands (throttled, panned to where it lands) and an occasional rising **droplet**. It sits well under the orchestra — texture to be felt, not a layer to compete with the music.

### 9.6 Fallback

If the sprite fails to load, `SampleBank` falls back to a plain synthesised pluck for every note: the game is never silent and never waits on audio.

### 9.7 Bands per venue

The engine separates the mechanic (each spinner is a musician with a written part) from the style (which recordings, which score). A new band is a new score plus a new set of recordings — no engine change. The per-venue plan (Garden chamber orchestra, Kitchen jazz combo, Workshop garage rock, Funfair fairground band, Disco funk/disco), the sample sources and the size budget live in **`docs/BANDS.md`**; do not duplicate them here. Status today (2026-11-27): all six bands are built, each in its own room and with its own set pieces (see §9.2); the sixth, the Pirate Ship's, is new today and unheard. **Garden** (chamber orchestra) is the reference. **Kitchen** is a jazz combo (C major, 116 BPM, swung; walking bass, ride, piano and tenor sax as the opening quartet, then brushes, vibraphone, guitar, muted trumpet and the rest). **Workshop** is a garage rock band (A minor, **136 BPM** since 2026-11-26, straight eighths, 15 seats; a backbeat of kick, a hard snare on two and four and eighth-note hats, palm-muted power chords, bass locked to the kick and a pentatonic lead hook; **drums, bass, rhythm guitar and lead guitar** first, then organ, tambourine, claps, cowbell, toms, cymbals, anvil, and the soft piano, sax, horns and clean guitar last). **Funfair** is a fairground brass band (F major, 120 BPM, oom-pah, 16 seats, no strings: tuba, clarinets, fairground organ and snare first). **Disco** is a funk/disco band (D minor, 118 BPM, four on the floor, 21 seats: bass guitar, kick, hi-hats and rhythm guitar first, the mirror ball last). **Pirate Ship** (2026-11-27, `src/audio/scores/ship.ts`) is a sea-shanty band (D minor, 104 BPM, a lilt of a twelfth of a bar of swing on the off-beats, 18 seats for the 18 spinners of its Grand Concert): the stomp is on one and three, snare and tambourine answer on two and four, and the tune is call and answer, the fiddle singing a two-bar phrase and the tin whistle answering it, twice round the eight bars. It is written **only for instruments already recorded** (the orchestra's sprite), so it costs no download: double bass, squeezebox (the organ's reeds), fiddle, stomping drum, snare and tambourine, tin whistle, guitar, tuba, shaker, clarinet, ship's bell (glockenspiel), cello, trombone, French horn, a cannon drum (timpani), cymbal, harp and trumpet. Line-up: **bass, squeezebox and fiddle first** (a root, a harmony and a tune), then the stomp and the snare, so five already sound like a shanty. Its room is an open deck and its palette (snare roll, sleigh bells, tambourine, timpani, bass drum, pizzicato bass, French horn, violin, flute, harp, glockenspiel, xylophone) fills the set pieces. Checked by unit tests (in key, 18 seats, bass-harmony-tune first), **not heard by David**. Scores are `src/audio/scores/<venue>.ts`. Workshop and Disco share the `kit` rhythm-section sprite. **The set pieces (lean-in, fanfare, closing chord), the feedback accents and the results chimes are now per band** (a `palette` on each score; Garden keeps the orchestral one). Funfair's and the Pirate Ship's frenzy lines are still the shared `tuttiFrenzy` arrangement, though their fanfares and chimes use their own bands' palettes. **Planned, not built:** four more worlds (Jungle, Castle, Beach, Space; §14), each of which would need a band of its own. No style or recordings have been chosen for any of them; a band is a new score plus, where the instruments are not already recorded, a new sample bank from approved CC0 sources. Space needs new synthesised sounds the engine does not have today (it plays recordings; the only synthesised music voice in the code is the fallback pluck). All three sample sources were approved 2026-11-25: VCSL and the Karoryfer repositories verified CC0 from their LICENSE files, VSCO-2 CE already in use; FreePats is not yet re-checked at source and not yet used.

### 9.8 Verification

Unit tests cover the notation, theory helpers and scores (scores stay in key in every tier, add music as musicians join the mix, seat every spinner in every world). Offline renders check peak, RMS and clipping. **Limit stated plainly: we can measure audio but not hear it.** David listened on 2026-11-25: "the music sounds good, sounds really delightful". His one note was that hitting a spinner did not obviously play that instrument, and that spinners looked unrelated to instruments; the wake-up call, spotlight, louder squirt notes and section badges (commit `149d0ea`) answer that and are awaiting his second listen. His second note was that the instruments were "different tones of the same sound" and not distinct enough; commit `9707eee` answers it (each held instrument answers a squirt in its own sustained voice, the wake-up call and a stronger spotlight) and `f04ef3c` added the three new bands (offline renders put every band within the Garden's loudness range with no clipping; full-band RMS Garden 0.189, Workshop 0.165, Disco 0.176, Funfair 0.158). **On 2026-11-26 David confirmed the instruments are now "distinct enough"; he has given no notes yet on the Workshop, Funfair and Disco bands themselves.** **2026-11-26 audio changes, none yet heard by David:** rooms per band, per-band set pieces and chimes, and the reworked Workshop (136 BPM, new line-up order). Offline renders (commit `b409eaf`): Workshop's opening four 0.142 RMS against the Garden's 0.144, full band 0.166, Frenzy 0.207, no clipping; the other venues unchanged. The balance bot played gig 1 of every venue through Frenzy with no errors. His request behind them: "Could the rock band sound more rocky?"

### 9.9 History (decisions superseded by the above)

- **Original concept (2026-05):** 12 perfectly-synced, loopable stems (bass+kick, hi-hat, pluck, bell, pad, arpeggio, vocal oohs, strings, brass swell, choir, drop bass, cinematic hit) at one BPM and key, triggered by aggregate thresholds ("25% of spinners FULL" and so on). Sourcing options considered: royalty-free stem packs, Suno/Udio with stem separation, a commission, or placeholder loops. All needed David's time or money before a note could exist.
- **Each spinner IS an instrument (2026-09-11):** the mapping became direct and continuous per spinner — a spinner's own speed is its layer's gain — with the bass always on and drop bass / cinematic hit reserved for Frenzy. This survives in the current design, minus stems.
- **Synthesised placeholder (2026-09-12):** option 4 taken, synthesised in Web Audio (`orchestraVoices.ts`), then generalised the same day into per-world oscillator **themes** (`src/audio/themes/`, plus `synthPrimitives.ts`). Zero asset cost, but every instrument was a raw sine/triangle/saw looping one bar over one unchanging chord, and hitting a spinner only moved a volume fader — nothing musical happened at the moment you squirted, and there was no sound of water.
- **Replaced 2026-11-25** by the engine above: real recorded instruments, written scores, squirt-plays-the-instrument, and a round shape. `themes/` and `synthPrimitives.ts` were deleted. The old "implementation pattern" pseudo-code (loop N stems, `updateMix` sets gains) and the "production options" brief (OGG stems at 96 kbps, A minor, 2.5 s loop) no longer describe anything in the code.

---

## 10. Splash Screen Design

> **Note (2026-11-25):** this is the screen as originally specced. It is superseded: slice 2 (`e6ab381`) built `HomeScene.ts` (one big PLAY button) as the first screen, and the carousel layout described here now lives in `ShopScene.ts`, with `TourScene.ts` as the venue map (`docs/ENGAGEMENT_DESIGN.md` §5). In this mock-up, read "stars in vault" as **coins**: grannies and guns are bought with coins, venues open on total stars.

```
┌─────────────────────────────────────────────────────────┐
│                                                         │
│              GRANNY'S SPIN SPLASH                       │
│                                                         │
│              🏦 12,450 stars in vault                   │
│                                                         │
│  ┌──────────────┐                  ┌──────────────┐   │
│  │              │                  │              │   │
│  │   ◀  👵  ▶  │                  │   ◀  🔫  ▶  │   │
│  │              │                  │              │   │
│  │ Punk Granny  │                  │   Inferno    │   │
│  │   ★★★★      │                  │   ★★★★      │   │
│  └──────────────┘                  └──────────────┘   │
│                                                         │
│                                                         │
│          ┌─────────────────────────────┐              │
│          │       ▶  PLAY               │              │
│          └─────────────────────────────┘              │
│                                                         │
│       🎬 Watch ad → unlock random gun                  │
└─────────────────────────────────────────────────────────┘
```

### Behaviour
- **Arrows step through unlocked items** — locked items greyed with star cost
- **Tapping a locked item** shows cost + "Earn more ★" prompt
- **PLAY button** — huge, Mint Green, centred
- **Rewarded ad** unlocks a random tier ≤ player's current tier
- **No nested menus** — settings opens as overlay
- **Worlds unlock by progression** within gameplay, not selected here

---

## 11. Monetization Design

> **Redesigned 2026-11-25.** The economy changed after this section was written: **coins are the single currency** (the save's `vault`), earned in every gig and spent on guns (grannies are not bought: they join at star milestones, 2026-11-27); **stars are the rating** (never spent) and open venues; the results screen is the "end screen" for ad purposes. Prices today (rescaled 2026-11-26 to the new coin totals): the old six-gun ladder of 0 / 0 / 6,000 / 20,000 / 60,000 / 200,000 coins was replaced on 2026-11-27 (see below); each owned gun can also be upgraded to level 5, the first upgrade costing the larger of 1,500 and 30% of the gun's price and doubling per level (`gunLevels.ts`). Earning and prices are set out in `docs/REWARD_LOOP.md`, which is authoritative for them. **"Double coins" at results was removed on 2026-11-27** (David: "how have I earned that?"), so the results screen has no rewarded option; a replacement placement has to be designed before submission. The planned "more time once per failed gig" and "try a locked gun for one gig" are not built; today the only rewarded option is the Shop's "free gun" ad, which draws from guns of tier 3 or below (never epic, legendary or mythic). Prices today: twenty-four guns from 0 to 7,600,000 coins (ladder in `gun.data.ts`, `docs/REWARD_LOOP.md`); no granny costs coins (the Punk Granny's old 30,000 price is gone). **`docs/ENGAGEMENT_DESIGN.md` §4 and §6 are authoritative where they conflict.** The Poki rules in §11.2–11.4 are unchanged. `ADS_ENABLED` is still `false` for testing and must be `true` before submission (`BACKLOG.md`).

### 11.1 Ad placement plan

| When | Type | Rationale |
|---|---|---|
| First load → GO of the first count-in | none | Let SDK preload; `gameplayStart()` fires on GO after a real click, never on scene load |
| Every 2nd round start (NEXT GIG / PLAY AGAIN / PLAY) | `commercialBreak()` | Natural break; one shared gate, `systems/startRound.ts` |
| ~~Results screen → "Double your coins"~~ | ~~`rewardedBreak({size:'medium'})`~~ | Removed 2026-11-27; a replacement is to be designed |
| ~~Mid-run → "Watch ad to refill water"~~ | ~~`rewardedBreak({size:'small'})`~~ | Never built |
| Shop → "Watch an ad for a free gun" | `rewardedBreak({size:'large'})` | Acquisition (in the Shop, not the results screen) |

### 11.2 SDK rules

```typescript
// ✅ CORRECT
async function onPlayAgainTap() { // now startRoundAfterAdGate() in systems/startRound.ts
  await PokiSDK.commercialBreak(() => audioBus.mute());
  audioBus.unmute();
  PokiSDK.gameplayStart();
  scene.start('GameScene');
}

// ❌ WRONG: auto-restart with no input
this.time.delayedCall(2000, () => PokiSDK.gameplayStart());
```

### 11.3 Reward button UI rules

Poki has strict rules — get them wrong and you're rejected:
- Standard continue button: **Mint Green, larger or equal**, **next to or above** rewarded
- Rewarded button: **cannot be green**, must include 🎬 icon prominently
- Both visible **simultaneously**
- One reward per ad

### 11.4 Currency rules

- Coins (the vault) **earned only through gameplay** — never purchasable
- Rewarded ads grant **content** (skins, unlocks, multipliers). *Note:* "Double your coins" re-added the gig's coins as a multiplier and was removed on 2026-11-27; any replacement must be checked against Poki's reading of "never raw currency"
- No "buy 5000 stars for $5" UI — Poki bans this

---

## 12. Pre-Submission Checklist

### Must-fix (rejection grade)

1. ☐ Bundle Phaser locally (no CDN)
2. ☐ Add PokiSDK script + init + all events
3. ☐ `preventDefault` for arrows + space
4. ☐ `gameplayStart()` on first input, not scene load
5. ☐ `commercialBreak()` between runs after intent shown
6. ☐ Audio mutes during ads
7. ☐ Test in incognito mode
8. ☐ `PokiSDK.movePill(0, 24)` on mobile
9. ☐ Static + animated thumbnails
10. ☐ No studio splash screens

### Should-fix (quality grade)

11. ☐ Test at 640×360, 836×470, 1031×580
12. ☐ ESC and Space pause handlers
13. ☐ All cutscenes skippable
14. ☐ No text-heavy explanations
15. ☐ Profanity filter (if text input added later)

### Nice-to-have

16. ☐ Localisation framework
17. ☐ Fullscreen support
18. ☐ A/B thumbnail testing

---

## 13. Product Backlog

Sized **S** (≤1 day), **M** (2-3 days), **L** (1 week), **XL** (2+ weeks).

### 🏗 Sprint 0 — Foundation (1 week)

Get the project skeleton up. Empty scenes, working SDK, build pipeline.

| # | Story | Size | Acceptance |
|---|---|---|---|
| 0.1 | Scaffold Vite + TypeScript + Phaser 3 project | S | `npm run dev` boots empty Phaser canvas at 1280×720 |
| 0.2 | Bundle Phaser locally (no CDN) — `vite.config.ts` | S | Network tab shows zero external requests on load |
| 0.3 | Set up build size budget (`tools/budget-check.ts`) | S | `npm run build && npm run budget` exits 0 |
| 0.4 | Create empty file skeleton matching §7.1 folder structure | M | All files exist with one-line JSDoc describing purpose |
| 0.5 | Implement `src/poki.ts` SDK wrapper + integrate in `main.ts` | M | All 5 SDK events fire correctly in Poki Inspector |
| 0.6 | Extract balance data from prototype into `src/data/*.ts` | M | All `data/` files populated from prototype constants per §2 |
| 0.7 | Set up ESLint + Prettier + strict TypeScript | S | `npm run lint` passes on empty skeleton |
| 0.8 | Set up Vitest with one example test | S | `npm run test` runs `SaveManager.test.ts` and passes |

**Sprint 0 exit criteria:** Empty Phaser game boots in browser, SDK initialises, all data files populated, lint/test/build pipeline working. No gameplay yet.

### 🎮 Sprint 1 — Walking Skeleton (1 week)

Build the core loop with placeholder graphics. Make it playable end-to-end before any polish.

| # | Story | Size | Acceptance |
|---|---|---|---|
| 1.1 | Implement `SaveManager` with localStorage try/catch | S | Unit test passes; survives incognito mode |
| 1.2 | Implement `Spinner.ts` with state machine (procedural draw) | M | 4 states render distinctly; decay + hit increase work |
| 1.3 | Implement `Granny.ts` as a placeholder coloured rectangle | S | Moves left/right via `InputManager` |
| 1.4 | Implement `WaterParticle.ts` with arc physics + collision | M | Pooled (max 50), hits register on spinners |
| 1.5 | Build `GameScene` to wire spinners + Granny + water together | M | Click/tap to fire works, spinners go SLOW→FULL |
| 1.6 | Implement `FrenzyMeter` system + trigger | S | All spinners FULL triggers frenzy event |
| 1.7 | Add `preventDefault` for arrows + space in `InputManager` | S | No page scroll in Poki Inspector |
| 1.8 | Wire `PokiSDK.gameplayStart()` to first input + `gameplayStop()` to game over | S | Verified in Inspector logs |

**Sprint 1 exit criteria:** Game is playable. Ugly, but functional. Spinners spin, water flies, Frenzy triggers. SDK events fire correctly.

### 🎨 Sprint 2 — Visual Design System (1 week)

Apply the design system. Game looks premium and kid-friendly with procedural graphics.

| # | Story | Size | Acceptance |
|---|---|---|---|
| 2.1 | Bundle Fredoka WOFF2 locally; apply typography scale | S | All text uses Fredoka, sizes match §5.2 |
| 2.2 | Implement `src/utils/colour.ts` palette + apply across UI | S | No hardcoded hex outside `colour.ts` |
| 2.3 | Build `Button.ts` component with primary/secondary/tertiary variants | M | Used everywhere; consistent hover/press behaviour |
| 2.4 | Build SVG icon sprite system + replace all emoji UI | M | Zero emoji in user-facing UI |
| 2.5 | Strip in-play HUD to timer + water + frenzy meter | M | Score hidden during play, revealed at game over |
| 2.6 | Build `FrenzyMeterUI` integrated into the wall background | M | Meter feels part of the world, not floating UI |
| 2.7 | Apply 8px spacing grid + 16px radius across all UI | S | Visual review confirms consistency |
| 2.8 | Tune spinner counts/decay so Frenzy arrives in ~50% of normal runs | S | Playtest confirms pacing |

**Sprint 2 exit criteria:** Game looks premium. Visually cohesive. Plays the same as Sprint 1 but feels professional.

> **Re-plan (2026-09-12):** story 2.5's "score hidden during play" was reversed by direct user feedback — see §14's "Live score tally during play" row. The in-play HUD now includes a running score tally; timer/water/frenzy meter are unchanged.

### 🎨 Sprint 3 — Sprite Pipeline (1.5 weeks)

Replace placeholder Granny + Gun with custom Nano Banana sprite art. **See §8.3.1 for the generation workflow — do not parallelise the reference-image chain.**

| # | Story | Size | Acceptance |
|---|---|---|---|
| 3.1 | Lock Classic Granny's 5-pose set (front/front_firing/3-quarter/side/back) as style template — see [ART_BRIEF.md](ART_BRIEF.md) | M | 5 reference PNGs in `_reference/`, palette/outline/scale exactly right |
| 3.2 | Generate remaining 2 Grannies' 5-pose sets from template — see [ART_BRIEF.md](ART_BRIEF.md) | M | 10 PNGs delivered, visual consistency review passes, all in `public/sprites/grannies/<id>/` |
| 3.3 | Lock Drip Pistol 0° as gun style template | S | 1 reference PNG, outline weight and palette matched to grannies |
| 3.4 | Generate 8 angles for Drip Pistol + author `anchor.json` | M | 8 PNGs + correct nozzle XY per angle |
| 3.5 | Build small HTML anchor-picker tool (click nozzle, copy coords) | S | Tool in `tools/anchor-picker.html`, used for stories 3.4 and 3.6 |
| 3.6 | Generate remaining 5 guns × 8 angles + anchor data | L | 40 PNGs + 5 `anchor.json` files delivered, all in `public/sprites/guns/{id}/` |
| 3.7 | Implement `Granny.ts` sprite-based rendering | M | Correct sprite renders per selection; idle breath; firing pose swap |
| 3.8 | Implement `Gun.ts` with 8-angle rotation logic | M | Smoothly snaps to nearest cardinal angle following aim |
| 3.9 | Optimise all PNGs through pngquant | S | Total sprites < 1 MB |
| 3.10 | Stress-test at 640×360 — sprites crisp | S | Visual review at all three Poki canonical sizes |

**Sprint 3 exit criteria:** Game looks like a finished product. Sprite art carries the visual identity. All 54 launch sprites delivered.

### 🎵 Sprint 4 — ASMR Orchestra (1.5 weeks)

The headline feature. Layered music that builds with player progress.

| # | Story | Size | Acceptance |
|---|---|---|---|
| 4.1 | Audio source decision + procure 12-layer ASMR loop pack (see §9.3) | L | 12 OGG files, same BPM, same length, same key |
| 4.2 | Implement `AudioOrchestra.ts` mixing class | M | Smooth gain tweening; no clicks/pops at layer change |
| 4.3 | Wire orchestra to spinner state via `FrenzyMeter` events | M | Layers fade in/out as spinners progress |
| 4.4 | Implement `AudioBus` master mute + fade on ad | S | Audio mutes within 100ms of `commercialBreak()` |
| 4.5 | Port one-shot SFX from prototype synth code into `SFX.ts` | S | Hit/splash/unlock/frenzy SFX sound right |
| 4.6 | Playtest: does it feel like ASMR? | S | 5-person test, ≥4/5 say "satisfying" |

**Sprint 4 exit criteria:** Game sounds incredible. The audio is the differentiator.

### 🚀 Sprint 5 — Splash Screen + Unlocks (1 week)

Build the new SplashScene with Granny + Gun carousel.

| # | Story | Size | Acceptance |
|---|---|---|---|
| 5.1 | Implement `UnlockManager` system | S | Vault total, unlocked sets, validation logic — unit tested |
| 5.2 | Build `Carousel.ts` reusable component | M | Used for Granny, World, and Gun selectors |
| 5.3 | Build `SplashScene` matching §10 mockup | M | Three carousels, PLAY button, vault display |
| 5.4 | Wire unlock thresholds to vault total | S | Locked items show cost + unlock at threshold |
| 5.5 | Add `rewardedBreak()` for random gun unlock | M | Random tier ≤ current grants only on success |
| 5.6 | World-select carousel (re-planned 2026-09-11 — all 5 launch worlds, see §14) | M | Every world purchasable from vault stars; Garden free from run one |
| 5.7 | Create static + animated thumbnails | M | Meets Poki spec |

**Sprint 5 exit criteria:** Full game loop: splash → game → game over → splash. Unlocks feel rewarding.

### 💰 Sprint 6 — Monetization Polish (1 week)

Get the ads right. Poki rejects games that get this wrong.

| # | Story | Size | Acceptance |
|---|---|---|---|
| 6.1 | Wire `commercialBreak()` to "Play Again" button | S | Ad shows before run start; events fire correctly |
| 6.2 | Add "Watch ad → 2× score" `rewardedBreak()` on game over | M | Optional, never gates the standard "Play Again" |
| 6.3 | Add "Watch ad → refill water" mid-run when tank empty | M | Only player-initiated when water = 0 |
| 6.4 | Verify all reward buttons follow Poki UX rules | S | Mint Green standard ≥ rewarded; 🎬 icon present |
| 6.5 | Implement `AdManager` to centralise ad logic + audio mute | S | All ad flows route through this; audio guaranteed muted |
| 6.6 | Build `PauseScene` with ESC / two-finger trigger (two-finger removed 2026-09-12; see §6.3) | M | Fires correct SDK events on pause/resume |

**Sprint 6 exit criteria:** All ad flows work correctly per Poki rules. Game is technically submission-ready.

### ✨ Sprint 7 — Launch Polish (1 week)

Final QA pass and submission.

| # | Story | Size | Acceptance |
|---|---|---|---|
| 7.1 | Test all canonical sizes in Poki Inspector | S | No breakage at 640×360 / 836×470 / 1031×580 |
| 7.2 | Cross-browser smoke test (Chrome, Firefox, Safari, iOS, Android) | M | All pass; no console errors |
| 7.3 | Incognito mode test — no crashes | S | localStorage failures handled gracefully |
| 7.4 | Performance pass — 60fps on mid-range mobile | M | Profile and optimise particle pool sizes |
| 7.5 | Run full pre-submission checklist (§12) | S | All 10 must-fix rules pass |
| 7.6 | Submit to Poki for Developers | S | Game uploaded to Inspector, review requested |

**Sprint 7 exit criteria:** Game is submitted to Poki. Ready for player-fit testing.

### 📊 Post-launch backlog (v1.1+)

**Cut from v1 launch — first content drop targets:**

| # | Idea | Notes |
|---|---|---|
| C3 | Beach Granny | 1,500★ unlock |
| C4 | Ninja Granny | 4,000★ unlock |
| C5 | GOLDEN GRANNY | 10,000★ hero unlock |
| C6 | Aqua Seeker gun | Tier 3, 2,500★ |
| C7 | Hydro Blaster gun | Tier 4, 10,000★ |
| C8 | Lightning Rod gun | Tier 5, 20,000★ |
| C9 | Ice Queen gun | Tier 5, 35,000★ |
| C10 | Neptune's Wrath gun | Tier 6, 60,000★ |
| C11 | MEGA CANNON | Tier 7, 100,000★ hero unlock |
| C12 | **Space Bubble world** 🧪 | Granny in a bubble, spinning through space, blasting objects — see note below. Requested by the user's kid, 2026-09-11 |

*(C1 Workshop world and C2 Disco world shipped into v1 launch scope 2026-09-11 — see §14 — and are no longer post-launch items.)*

**C12 note — this one is not like the others.** C1–C11 are new content on the existing 2D engine (art + data + a config entry). C12 asks for real 3D (Granny "spinning around" in a bubble, blasting objects in a 3D space) — Phaser 3 has no native 3D. Before this becomes a real sprint, it needs its own design/tech spike to pick one of:
- **Three.js/Babylon.js side-mode** — a genuinely 3D scene running alongside Phaser for this one world only, switched to like any other world. Biggest scope, most flexible, doubles the render-tech surface area of the whole project.
- **Pseudo-3D in Phaser** — a fixed-camera "bubble in a starfield" with parallaxed/scaled sprites simulating depth (objects grow as they approach, Granny's aim rotates 360° instead of the current left/right slide). Reuses everything — Spinner-style state machine, the water-hit loop, Frenzy — just with a different wall shape (a sphere-ish field instead of a flat grid) and a repainted background. Much closer to a reskin than a rebuild.
- **A genuinely separate mini-game/mode**, not sharing GameScene at all, built once the core game has shipped and there's room for an experiment.

Recommendation when this gets picked up: prototype the pseudo-3D route first — it's the only option that doesn't put a second rendering engine into an 8 MB budget game, and the "spinning in a bubble blasting things" feel is achievable without true 3D geometry (think Missile Command / Star Fox-style fixed-point aiming, not a free-roam 3D camera).

**Platform / retention features:**

| # | Idea | Notes |
|---|---|---|
| P1 | Daily challenges | Drives DAU |
| P2 | Cloud save via Poki Accounts SDK | Cross-device |
| P4 | Localisation (FR, ES, DE, PT, NL, BR) | After web-fit test passes |
| P5 | Seasonal Granny variants | Halloween, Christmas |
| P6 | Speedrun leaderboards | Poki Accounts |
| P7 | Additional grannies (Queen, Disco, Santa, Astro, Pirate, Cyber) | Content drops |
| P8 | A/B thumbnail tests | Built-in Poki tool |

---

## 14. Decisions Log

Open scope questions are closed. Recorded here for posterity and for Claude Code session context.

| Decision | Resolution | Date |
|---|---|---|
| Sprite art pipeline | Google Nano Banana (Gemini 2.5 Flash Image) — reference-image chain workflow per §8.3.1 | 2026-05-27 |
| Launch scope | 3 grannies, 6 guns, 1 world (Garden). All other content moves to post-launch C1–C11 | 2026-05-27 |
| Audio pipeline | Decision deferred until Sprint 4 start — see §9.3 for shortlist (royalty-free / Suno+Udio / commission / placeholder) | 2026-05-27 |
| Studio name | New name to be chosen specifically for this game — needed before Poki Developers profile creation (Sprint 7) | 2026-05-27 |
| Timeline | Focused 8–9 weeks, priority 1 project | 2026-05-27 |
| **World scope re-plan** | User asked ("I hope you will be building the different worlds... like in the prototype") whether to pull C1/C2/P3 into v1. Chose "add all 4 remaining worlds now": Workshop/Kitchen/Funfair/Disco ship in v1 alongside Garden, unlocked by vault stars (500★/1,000★/1,500★/2,000★) via a new 3rd SplashScene carousel. Brought obstacles (cat/umbrella/duck — previously an empty stub) and the Golden Spinner (previously spec'd but unwired) fully online as part of this, since Workshop/Kitchen need obstacles and Disco needs the Golden Spinner to mean anything. C1/C2/P3 struck from post-launch backlog accordingly. | 2026-09-11 |
| **Unlock-purchase flow** | Found live-testing the new world carousel: `UnlockManager.unlockGranny/unlockGun` existed and were unit-tested but were never called from any UI — tapping a locked item only ever showed an "earn more" toast, so grannies/guns (and the new worlds) had no real way to be purchased with vault stars outside the 0★ starter set and the gun rewarded-ad grant. Fixed for all three carousels: a tap now attempts an unlock-and-select, spending vault stars on success. | 2026-09-11 |
| **Granny pose re-plan** | ART_BRIEF.md's original 5-pose-per-granny spec (front/front_firing/3-quarter/side/back, a splash-carousel turnaround set) was written before §14's camera re-plan (player stands behind Granny). Delivered art ships 3 poses instead: `front` (carousel portrait only), `back`/`back_firing` (the only views gameplay ever needs, since her body never turns toward camera). See §8.1. | 2026-09-11 |
| **Audio approach** | Took §9.3's own option 4 (placeholder for v1), synthesised in Web Audio rather than sourced from loop packs. Reason: all four shortlisted paths blocked on the user's time or money, and the headline feature (§15, "the audio is the differentiator") was an empty stub in the meantime. 11 layers written to §9.3's brief verbatim — 96 BPM, 2.5 s bar, A minor — mixed per §9.1.1's each-spinner-is-an-instrument model. Zero asset-budget cost. Superseded the same day by the per-world themes row below — see that row for where the single voice set now lives. | 2026-09-12 |
| **Gun rotation via mechanical rotation, not re-prompting** *(superseded 2026-11-27: one picture per gun, turned in code; the eight pre-turned pictures are gone)* | Tested asking Nano Banana to rotate a locked 0° gun image to 45° via text prompt — result was nearly identical to 0°, unreliable for precise angles. Switched to generating one locked 0° image per gun and mechanically rotating it through the other 7 angles with PIL (`Image.rotate`), with nozzle anchors computed automatically per angle (extremal alpha pixel along the aim direction) instead of hand-picked. Reliable and used for all 6 launch guns. | 2026-09-11 |
| **Per-world orchestra themes** | §9.3's single synthesised voice set (`orchestraVoices.ts`, one row above) played the same instruments in every world. Direct user request: "a different orchestra tune for each world... so there's lovely music to unlock in each world." Generalised §9.1.1's mixing model to a theme-agnostic slot system (`foundation` + `spinner0..spinner8` + `dropBass`) and wrote five distinct per-world instrument palettes matching each world's setting — birdsong in Garden, real four-on-the-floor disco in Disco, a metallic/steel-band feel in Workshop, and so on — under `src/audio/themes/`. `AudioOrchestra.start(worldId)` resolves the theme once per round instead of using one hardcoded voice set; `orchestraVoices.ts` deleted, fully superseded. | 2026-09-12 |
| **Splash-screen selector: thumbnail carousel over inset-arrow pill** | `CompactSelector.ts`'s Granny/Gun pills were first redesigned with inset arrows to fix a z-order bug — a component's own arrow calls happening before its opaque background was added meant arrows could paint under a neighbour's, hiding or misrouting clicks (caught live, twice, by direct user observation of missing arrows). Direct user feedback then asked for something more visual regardless: "let players scroll through a carousel of different thumbnails for guns and grannies... a more visual selector with the beautiful composite visual in centre." Replaced with `ThumbnailSelector.ts` — thumbnail + arrows on one row, name on its own row below, which also incidentally fixed a long-name text-clipping bug the inset-arrow layout had introduced. `CompactSelector.ts` deleted. | 2026-09-12 |
| **Live score tally during play** | Sprint 2 story 2.5 called for the score hidden during play, revealed only at game over. Direct user feedback reversed this: "I'm also not seeing a point and gold tally add up as I'm playing, I want to see that currency get earned and be excited about how much gold I'm earning." Added `ScoreCounter.ts` to HUDScene — an exponential catch-up counter with a gold-flash pop on each gain — running alongside, not replacing, the existing per-hit floating "+N ★" combat text and the GameOverScene count-up reveal. | 2026-09-12 |
| **Wake/sleep framing dropped ("keep the band playing")** | David: "I don't think waking the band is the right term… It's getting everything playing, create as much music as possible." The 2026-11-25 words (asleep, awake, the "z z z", the band meter counting musicians awake) were removed everywhere; the goal is now to keep the band playing, with the words playing, quiet and full band. The band meter was replaced by the score bar and groove badge (see the reward loop row). | 2026-11-26 |
| **Painted instruments on the spinners** | David found the drawn instrument badges "pretty unconvincing". Each spinner now wears a painted instrument on its hub (the disc turns behind it, the instrument stays upright and bounces on its notes). David painted 36 pictures from Nano Banana sheets (`INSTRUMENT_ART_BRIEF.md`), cut by `npm run instruments` into `public/sprites/instruments/` (about 0.6 MB); every seat in every venue has one, and the drawn badge remains only as a fallback. | 2026-11-26 |
| **Magnetic aim, reach boost and faster water** | David: "the actual gameplay of aiming isn't very fun… it's quite hard work to reach the spinners at the top." *(Superseded 2026-11-27 by the free-aim row below: the reach boost, now 1.15, and the faster water survive.)* The water now goes to the nearest instrument with no distance limit (kept until another is 28 px nearer); a mouse gets a 1.3x reach boost about the wall's bottom-centre, touch stays 1:1; water flies 1.6x faster. Supersedes §6.4's snap radius. Instruments also hold full speed for less time and wind down faster, since the quicker aim makes that affordable. | 2026-11-26 |
| **The reward loop: coins, groove, score-based stars** | David, after playing: no visible reward, "at the end it says full band, three stars, but you get that every time", and "where is the jeopardy… how do you play it badly?" Every spinning instrument now throws coins to one large counter (1 / 2 / 4 per half second by speed); the groove multiplier (x1 to x5) builds while the band is kept going and drops when an instrument falls out of full speed; stars come from the coin total against three targets shown before the gig, not from the share of the band at full; the hit-streak combo and the 60% / 80% mini-frenzies were removed; the results screen became three beats (score, what to save for, the path) and Home gained a "saving for" strip. Prices, missions, the daily gift and the first-star bonus were rescaled to the new coin totals. Specified in `docs/REWARD_LOOP.md`. Bot-tested on Garden only; not yet played by David. | 2026-11-26 |
| **Note fountain: music you can see** | David: "more animations with procedurally generated music notes… match the visual feedback with the audible feedback." Each note the band plays now throws a drawn visual from its instrument, in its section's colour and shape (ribbons for strings, bursts for brass, rings for drums), more as the instrument spins faster, a fan on the squirted one and gold in Frenzy. `NoteGlyph.ts` was deleted. | 2026-11-26 |
| **Gun upgrade levels** | David: "We probably also need lots more guns." Painting more guns costs art time, so each of the six guns can instead be upgraded to level 5 with coins (each level adds 15% of its base coin boost and 8% fill power; the cost is the larger of 1,500 and 30% of the gun's price, doubling per level), giving about thirty purchases with no new art, the first within reach after one gig. More painted guns are still wanted and not built. | 2026-11-26 |
| **Rooms and per-band set pieces** | David asked "could the rock band sound more rocky?" and approved giving each band its own fanfare, closing chord and chimes. Each band now plays in its own room (Kitchen a small club, Workshop a dry garage, Funfair a bandstand, Disco a ballroom, Garden the hall); the Frenzy lean-in, fanfare, closing chord, accents and results chimes are written as roles that each score's `palette` fills with its own instruments; Workshop was reworked at 136 BPM with a backbeat and power chords. Measured by offline renders, not yet heard by David. | 2026-11-26 |
| **Visitors** | After his 2026-11-26 play-test the fixed cat, umbrella and duck were replaced by 18 surprise visitors painted by David (`src/entities/visitor/`, `ceda261`): blockers, sitters and treats, each venue with its own cast. Not played by David. | 2026-11-27 |
| **Real jeopardy and a gig you can fail** | David, after playing on 2026-11-27: "where's the jeopardy… can you lose?" Sitters became coin thieves (they steal from the gig total each half second, give it back if squirted off, leave with it after about 6 s); blockers park over two or three instruments, silence them and need sustained water; a groove drop shows at the badge; star targets rose to 0.8 / 3.0 / 6.0 of par and a gig under one star is not passed ("Almost!", TRY AGAIN) (`cd20e22`). Specified in `docs/REWARD_LOOP.md`. Not played by David. | 2026-11-27 |
| **The Big Finish** | David: "the end just suddenly finishes." At the whistle each instrument still playing takes a bow and pays a bonus (doubled for a full band), then the stars land on the wall and the results screen opens; "N to go!" chases the next star in the last ten seconds (`BigFinish.ts`, `bigFinishRules.ts`). Not played or heard by David. | 2026-11-27 |
| **"Double coins" removed from results** | David, on the results screen: "how have I earned that?" The rebuilt results screen has one layout, a NEW WORLD card, a failed gig that says "Almost!", and no rewarded option; a replacement rewarded-ad placement is still to be designed before Poki submission. | 2026-11-27 |
| **Guns are super-soaker power fantasies, not music-themed** | David rejected music-themed guns: "they're meant to be more like super soaker vibes, getting bigger and more powerful." Every gun fires its own projectile, in four rarities with a POWER rating. | 2026-11-27 |
| **Eighteen guns from one picture each** | David painted twelve more guns (two sheets, `npm run guns`) on top of the six; each ships one picture turned in code, replacing the eight pre-turned angle pictures and per-angle anchors; the ladder, prices and rarities are in `gun.data.ts` and `docs/REWARD_LOOP.md`; the Shop has a paged rack and buying a gun plays a full-screen reveal (`1e5da49`). Supersedes the six-gun rows above. The shark, ice, trident and Inferno projectiles were not looked at on screen. Not played by David. | 2026-11-27 |
| **Visitors from the first gig** | David: "you only get one chance to make it fun from the beginning." Visitors come from a venue's first gig, whose first visitor is always a treat, and a blocker never hides more than half of a small band (`dd6b821`). | 2026-11-27 |
| **Count-in and auto-fire** | Every gig opens with a band count-in "3, 2, 1, GO!" on the beat that starts by itself after any click; a first-ever launch and the review link show TAP TO START first; the clock, pay, visitors and `poki.gameplayStart()` begin on GO, and the water fires by itself from GO (`d2c87af`). Space toggled it until later the same day, when children kept pressing it by accident and it was made to do nothing (`98e5ac0`). Heard by nobody: the dev build was muted. | 2026-11-27 |
| **The gun reveal is a product film** | David asked for "a big impact moment… show it blasting", then for "an Apple-esque" reveal: "start with the gun even bigger… pan across the whole of the gun… when you reach the nozzle, show it blasting, and then it shrinks down." The reveal (`GunReveal.ts`, `src/ui/reveal/`, `ca0d0ed`, `29fb6cf`, `9d9fed9`) is now a short film: from black, a close-up pan along the gun with a sheen of light, a charge-up and a muzzle burst at the nozzle in each gun's own style, a pull-back to a hero shot with the name, then the gun shrinks and fires its real projectile at target discs, then POWER, the stat rows and USE IT / Later. Each gun has a large hero picture (`hero.webp`, three times the in-game size, about 1 MB for the eighteen), loaded only when a reveal opens and left out of the start-up size cap (the whole-build budget still counts it). SEE IT BLAST previews a gun not yet owned from the Shop's gun card, the results card and Home's strip; guns far up the ladder stay a mystery. Checked by Claude in the browser with the sound off; not seen by David. The six older guns were repainted the same day (`sheet-3-guns`), which removed a fake-transparency checkerboard two of them showed in the reveal. | 2026-11-27 |
| **Star targets follow the gun a player is expected to hold** | After 2026-11-27's jeopardy changes the targets (0.8 / 3.0 / 6.0 of par) followed the guns only through a per-venue gain (1 / 1.25 / 1.6 / 2 / 2.6) that nobody had measured. Par is now also multiplied by the coin boost of the gun a first pass is expected to hold at that gig (`FIRST_PASS_GUNS`), a per-gig scale and a small per-venue correction, with the Garden's first star eased; the balance bot learned to play visitors, was given CHILD / KEEN / EXPERT profiles and a batch runner, and all five venues were read (`b16d1d6`). A child-speed bot passes 92% or more of runs on every gig; a child-speed player is short of the expected guns from the Funfair on, and prices were not changed. The formula, constants and measurements are in `docs/REWARD_LOOP.md`. Bot-measured, not human-tested. | 2026-11-27 |
| **Jam mode, built as specified** | `docs/ENGAGEMENT_DESIGN.md` §6 specified a per-venue Jam unlocked by its Grand Concert: no timer, no score, the whole band. Built as `JamScene.ts` (`9d9fed9`): no coins, stars or visitors either, instruments that wind down at half the last gig's rate and hold twice as long, Splash Frenzy celebrating and paying nothing, a Home button and a button that cycles the owned guns; opens when the venue's last gig is passed; a JAM button on Home, a tile on the Tour map, and a `?jam=<venue>` test link to be removed before submission. Not played by David. | 2026-11-27 |
| **Shots fly over instruments to a locked visitor** | A blocker parked over the wall's outer columns could not be cleared: water was absorbed by the first instrument on the line to it (`29fb6cf`). A shot fired while the aim is on a visitor now flies over every instrument and is tested only against visitors (`src/utils/shotLock.ts`); a shot locked onto an instrument is tested only against that instrument, as before. Impact effects also share one pool capped at 120 pieces, and pause, resume and Big Finish listeners are removed on shutdown. | 2026-11-27 |
| **The fast gun pace stays** | The owner's seven-year-old played for two hours (reaching gun 17) and, in his words, "has enjoyed every minute because he's able to get new guns quite frequently, so I wouldn't want to slow that down". Claude had recommended slowing the top of the ladder; he overruled it. The ladder is extended instead, at the same pace: beyond MEGA CANNON each gun costs and pays 25% more than the last (`LADDER_PRICE_STEP`, `LADDER_BOOST_STEP`), and six Mythic guns (19 to 24) were added. Note: the balance bot said a child-speed player could not afford the expected guns from the Funfair on, so the bot under-estimates a real child's income (`docs/REWARD_LOOP.md`). | 2026-11-27 |
| **More worlds instead of an encore tour** | The owner: "What about building more worlds instead of the encore tour? That would be more fun." (The encore tour was a harder second lap of the same venues.) World six, the Pirate Ship, is built (opens at 110 stars; a deck that rolls from gig 4; a sea-shanty band; six pirate visitors; his painted deck; `fe598f1`, `150dccd`). Planned next, not built: Jungle, Castle, Beach and Space (Space needs new synthesised sounds). Home's venue strip pages through any number of worlds. | 2026-11-27 |
| **Grannies: diversity, talents, star milestones** | The owner: "they're all white, so we need to show more racial diversity", and "what's the point of a different granny? How does it affect the gameplay?" Three new grannies (Nana Joy and Nani Priya, painted and switched on; Grandma Mei, written and not yet painted), one talent each that changes play a little (`talents.ts`), and grannies now join at total-star milestones (0 / 0 / 20 / 40 / 70 / 100) instead of costing coins, so the "saving for" strip names only guns (`be88590`, `150dccd`). Open: "Big tank" does almost nothing (every tank outlasts a gig; a swap was offered, no answer yet), and Jam mode does not apply talents. Not played by the owner. | 2026-11-27 |
| **"The Squirt Sister" becomes Nana Storm** | The owner wanted "something that sounds less inappropriate and more like an empowering granny name"; he confirmed **Nana Storm**. Only the display name changed; the id `squirt` and the saved data are untouched (`150dccd`). | 2026-11-27 |
| **Free aim with a soft snap, then the clamp** | After his own play ("they seem to just get stuck on one predetermined point of each of the spinners rather than giving you free aim") the aim became free with a snap only inside an instrument's capture radius (`a2e7cdf`); after he watched children on a trackpad ("they often end up pushing a bit too high") the aim is clamped into the band's box, the reach boost fell from 1.3 to 1.15, free aim got a bigger reticle and a landing splash, and Space stopped switching the water off (`98e5ac0`). Full account in §6.2. Not yet confirmed by him. | 2026-11-27 |
| **Gigs are buttons, and the game steers to stars still to win** | The owner: "it's easy to just keep playing the same gig again and again, even if you've already captured all 3 stars." The eight gigs on Home's gig card and the results path are tappable buttons (`GigButton.ts`, `GigPicker.ts`); PLAY and the results screen's main button follow `recommendedGig` and `resultsPlan.ts` toward a gig with stars to win (`98e5ac0`). Not yet confirmed by him. | 2026-11-27 |

**Remaining decisions blocking submission (not blocking dev):**
1. Studio name — needed by Sprint 7
2. A rewarded-ad placement to replace "Double coins" (equal-or-larger free alternative beside it, §11.3), `ADS_ENABLED` back to `true`, and removal of the two test links (`?venue=&gig=`, `?jam=`) — see `BACKLOG.md`

---

## 15. The North Star

> **"Every decision should ask: does this get the player to Splash Frenzy faster, or does it slow them down?"**

The 6-year-old playtest gave us the design rule. Poki gives us the production rule:

> **Originality + Polish + Wholesome + Web-first.**

If a feature passes both filters, it ships. If not, it doesn't.

---

**Total estimated build time:** ~8 weeks of focused development from Sprint 0 start to Poki submission (revised down from 8.5 weeks with the cut scope).

**Next action:** Sprint 0, story 0.1 — scaffold the Vite + TypeScript + Phaser 3 project.

**Update 2026-12-14, late (barrel view everywhere; build `14b` uploaded for a playtest and a fit test on the owner's word):** the barrel view is in every place; the equipped blaster's own rear view loads on demand (`rigArtFor`, `public/sprites/rig/<id>.webp`, `tools/cut-rig.py`, sheets in `tools/rig-sheets.json`; 53 painted so far, the rest use a generic one by rarity until Flow sheets J to N are cut; the budget counts `sprites/rig/` as on demand). A mouse aims freely up and down (`AIM_BELOW_BAND_PX` 300) with a soft magnet (`AIM_MOUSE_MAGNET` 0.35 times the place's assist); the aim line is faint so the water is the hero. Hand-over: `reports/Handover 2026-12-14 barrel view and uploads.md`. Not played on a phone; the playtest and fit test of `14b` are unread.
**Poki, 2026-12-14:** build `14c` (barrel view in every place, all 80 rear views, free vertical mouse aim; `_poki/granny-spin-splash-poki-2026-12-14c.zip`, version id `3bf64cdc-ac6e-480d-b4a2-68e561fd0401`) passed its Inspector SDK Basics (6 of 6); a playtest of ten was started about 12:55 and a Player Fit Test about 12:57 on 2026-12-14, on the owner's word. Neither is read yet.

**Update 2026-12-14, afternoon (the owner's phone and desktop play of the barrel-view build; commits after `ae2b2a1`; none uploaded to Poki, build `14c` has none of it; not played on a real phone, touch logic checked only in the browser pane with mouse events).** **Fire:** in the show the water flows **only on the trigger** on every device (`FireControl.holdToFire`, set in `showKit.ts`; trigger = mouse button held, Space, or FIRE; a tap squirts for 320 ms): the owner found auto-fire plus a FIRE button pointless. FIRE stays held until the finger lifts wherever it slid (`FireButton`: scene-level pointerup by pointer id), is 160 px, has no pip ring and no MAX! pop-up (pressure still works). The press slug takes the blaster's `particleColour` (it was always blue next to a coloured stream). The water jet is drawn at depth 20 and impact splashes at 21 (`IMPACT_DEPTH`), over the instruments. **Thumb stick:** a floating stick (`src/ui/FloatingStick.ts`) plants under the thumb anywhere in the lower left (rest ring faint at bottom left) and tracks the finger by id across the whole screen; **the knob's place sets the crosshair's place from where the touch began** (`AimDial.ts`, `RANGE` 0.9, eased; steering by speed was "delicate"), the crosshair is kept inside the band, leans toward the nearest instrument (`STICK_MAGNET` 0.75, `STICK_SNAP_DRAW` 0.7 in `FireControl.ts`) and aims like a mouse otherwise. The same stick walks Granny on the map (`MapStick.ts`, `addMapStick`, no resting ring, kept above the bottom cards; `MapInput.stickRegion` stops those touches also being map taps). **Crowded walls:** `denseReach` (`softAim.ts`) widens every capture to half the closest spacing so no point between rows is dead. **Blasters:** no buying mid-show (`maybeAffordCue` only celebrates); **the end card's BUY is offered only after an "Almost!"**; after a win the **map** raises a big popup (`src/scenes/show/BlasterPopup.ts`: rays, picture, NEW!, name, one gold coin-and-price BUY, a cross) via `OfferHost`, and buying plays the reveal and restarts the map; one blaster a show (`purchaseLock`). **No chest scene** after a first win (chest coins are still banked, counted up on the card); the climax's gold shower is the reward and is about three times heavier (`MONEY.rainPerSecond` 95, `fountainPerChunk` 12, `CAPS.particles` 240). **Easier stars:** every star fills 1.4x faster (`PLAY_EASE` in `showFrame.ts`, the economy model untouched) and the mercy at the clock's end is 90%. **Map coins are off** (`MAP_COINS_ON = false` in `buildWalk.ts`; the code stays). **Loading:** the HTML screen and the between-places bar creep, flow in stripes and carry Granny at the bar's end; a touch-device crash (a blank cream page: `live.kit` read before it existed) is fixed. **Left:** startup is not trimmed (2.2 MB script, other grannies' poses); the 14c playtest and fit test are unread; a first-ever show now needs a press to squirt (the hint hand shows FIRE; unchecked with new players); desktop fire-on-click not played by the owner.

**Update 2026-12-15 (six small to-dos from the barrel-view report; built by a helper, commits `c7a57ec` and `b682b49`; not played by the owner, not tried by touch).** (1) **The jet** is drawn a little wider with POWER (`powerWidth` in `src/entities/waterParticle/jetLook.ts`: 1 at POWER 100, +7% a tenfold, capped at 1.5) and every stream has a thin white core stroke over it (`CORE_SHARE`, `CORE_ALPHA`); seen on screen in a Toy Shop count-in (the core shows), unit-tested for the width. (2) **Squash-and-stretch**: water or a blast landing on an instrument squashes its picture 10% for 120 ms (`juice/HitSquash.ts`, called from `ShowJuice.hit`; skipped on `LOW_POWER` and while a strike's bigger jump is running); not seen. (3) **A bigger landing splash** (`splashVFX.ts`: nine droplets (six on phones), a wider ring, droplets fly farther); still the one capped pool; not seen. (4) **Sweeping the held aim across a visitor, treat or Dry-ling links the hit chain** (`sweepId`, `SWEEP_PX` 70 in `chainRules.ts`, `ShowJuice._sweep`) and reports `sweep/<2..8>/start` once a show (`sweepStarted` in `funnel.ts`); unit-tested, not seen. (5) **The map's band counter shows "N helpers"** under the pill (`MapBandCounter`, N from `helperCount(1, freed)`, cap 6); not seen. (6) **A bandleader freed in a show hops from the stage's middle to the end card's front-left and bobs there** (`src/scenes/show/EndCardHelper.ts`, built in `ShowEndCard` when `introduceLeaderOf` is set); not seen.

**Update 2026-12-15, the climax can be skipped and is a quarter shorter (Poki playtests: 3 of 8 phone and 4 of 10 desktop players left in the 8 to 15 s between the third star and the next screen).** A press (pointer or Space) from 2 s after the third star (`SKIP_UNLOCK_MS` in `climax.data.ts`, after the cage has shattered and the leader has landed) fast-forwards to the end card (`ShowClimax.skip`, `SkipTrigger.ts`): the water-to-coin pour's unpaid chunks are paid at once (`ClimaxMoney.finishNow`, `pourOwed`), the Frenzy's remaining pay is paid as if it had run (`FrenzyController.remainingMs`, one `ShowPay.update`), the Frenzy ends and the bow is skipped, so the same coins and stars are banked (unit tests in `tests/unit/climaxRules.test.ts`). Splash Frenzy at the end of a show is 3 s, not 4 (`FINALE_FRENZY_MS`); the economy model keeps 4 s (`FRENZY_PAY_MODEL_MS`) so no price moves, which leaves it about a second of double pay generous. Seen by Claude in headless Chrome driven by debug hooks (a press at 2.1 s ends the Frenzy and the show goes to its finish with coins paid); not tried by touch, a phone or the owner.

**Update 2026-12-15, touch ease (Poki fit test of build `14d`: Kitchen show completed 42% on mobile against 72% on desktop, Sir Blowdry soaked 33% against 78%).** A player on a finger (`LOW_POWER` in `config.ts`: touchscreen with a coarse pointer) gets, from the second place of the journey on (index 1 or more), Dry-ling health (small one and Sir Blowdry) 0.6x, the star's fill 1.25x as fast (`state.rampFill` and `fillScale`, on top of `PLAY_EASE` and the economy model, which are untouched) and the show clock 1.2x as long (`state.timeScale`). Numbers in `src/scenes/show/touchEase.data.ts`, pure rule `touchEaseFor(worldId, fingerPlayer)` in `touchEase.ts`; the Garden, the Grand Finale and mouse players are exactly unchanged (`tests/unit/touchEase.test.ts`). Unit-tested only; not seen in a browser or on a phone.

**Update 2026-12-18, the Never-Ending Concert (ConcertScene; built by helper lanes, merged by Claude; nothing here played by the owner, heard, or tried on a real phone).** **Flag:** `CONCERT_ENABLED = true` in `src/concertFlag.ts`, so a launch plays the Concert (a first launch the Garden's, a returning player the current place); in test-link builds `?concert=0` plays the old Show and Map flow and `?concert=1` the Concert (`concertOn` in `src/systems/testSave.ts`; `?dry=0` still plays the gig game). **Code:** `src/scenes/ConcertScene.ts` (under 300 lines, other lanes hook in with one or two lines) and `src/scenes/concert/` (state in `concertState.ts` over the save's `concert` map of seats and padlocks per place, `concertEconomy.ts` / `.data.ts` / `.types.ts` for every price and income, `concertRules.ts`, `concertSim.ts`, `ConcertBank`, `BuyBar`, `buyOffers.ts`, `ConcertPadlocks`, `ConcertClimax`, `ConcertEventDriver`, `Gramophone`, `TourBus` and `bus/`, `prizePath.ts`, `teach/`, `events/`, `variants/`, `wallBuy/`, `concertDebugHooks.ts`). **Economy targets (simulated, not played):** the first seat arrives at 3.75 s, purchases by 60 / 120 / 240 / 480 s are 6 / 13 / 21 / 38, the first blaster at 47 s, the Garden restored at 113 s; the owner's old Show saves are migrated once by `migrateConcert` (`economyMigration.ts`, wired into `SaveManager._readFromStorage`: every place with a show star counts as complete with its whole band and all padlocks broken, the bank is cut once to `CONCERT_BANK_CAP_RUNGS` times the next blaster's Concert price and never raised, and no blaster or owned gun is touched; a fresh save is stamped `concertMigrated: true` and an older one without the field reads as false). **Prize path:** a step is a padlock, free first step, a Gold Record every `PRIZE_EVERY` steps (`prizePath.data.ts`; paints and prizes in `prizePath.ts`). **Tour bus:** after a place is freed the bus rides the painted map to the next one, drawn from the top-down bus pictures (`bus_top` and the banking pair, cut by `tools/cut-bus-top.py`; the layered side bus from `tools/cut-bus.py` is the older art). **Weather fronts** (rain, rainbow, heatwave, golden hour) are driven by the single big-event scheduler (`events/`, `__concertDebug.weather`) and enter the economy as scales. **Musician variants** (shiny, wet, rainbow, gold) pay 2x / 2x / 3x / 5x (`variants/`). **Buying:** with a mouse the wall is the button (ghost seat, rig and helper bubble); corner buy buttons show only for a finger; targets are phone-sized (F2), safe margins 32 px; the painted button set, gramophone and offer card, chest and padlocks are cut by `tools/cut-ui.py`, and the painted Granny Spin Splash gold coin set by `tools/cut-coin.py` (baked fallbacks stay). **First purchase** is taught by a hand and an empty-chair ghost seat. **Coins sing:** the coin ladder is in the band's key and a purchase plays the `full` accent, a padlock the `combo` accent at level 5. **Experiments** (`src/systems/experiments.ts`, `experiments.data.ts`; `?arm=colour:A|B` where test links work; the colour arm B opens each place fully in colour). **Ads are called by events, never by internal timers** (S1 and F8: `ConcertAds.ts`, `rewardedAsk.ts`; a commercial break or rewarded offer asks at natural stops only). **Debug:** `window.__concertDebug` (`src/dev/concertDebug.ts`, `concertDebugHooks.ts`: `state()`, `give()`, `buy()`, `offer`, `weather` and more). **Test links added 2026-12-18:** `?unlock=all` now marks every Concert place complete (`concertTestState` in `src/systems/concertTestSave.ts`), and `?concertplace=<placeId>` (test-link builds only; its own test save) opens the Concert at that place with every earlier place complete, the place fully seated with no padlock broken, and 100,000 coins, so a tester can jump anywhere. **Housekeeping the same day:** files over 300 lines were split (GameScene into GameSceneState / Build / Run / GameScene layers, config.ts into `aimConfig.ts` and `actorConfig.ts`, spinner shapes, FireControl's deps, ring and floor, and others) with no change in behaviour; `payFor` and `PAY_TICK_MS` moved to `src/scenes/game/gigPay.ts` so the saves can read the Concert's prices without loading Phaser. **Not verified:** touch on a real phone, any sound (coins that sing, bands, the Concert's music), the owner's play, the economy against real players, and Poki's response to a Concert build; the `?concertplace=` link and the migration were unit-tested only, not seen in a browser.
