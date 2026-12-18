# Granny Spin Splash on Poki: what wins there, and a backlog to get there

18 December 2026. A Poki-specific research report and backlog. It sits beside `reports/Breakthrough strategy.md` (the Never-Ending Concert, which is being built today: B1 to B3, B8 to B12 and B14 were merged on 18 Dec) and `reports/Bigger ideas.md` (generic best-in-class loops, written in parallel). This report does not repeat that one's angle: it stays with Poki's own guidance, Poki's shelves, the numbers Poki developers have published, and how children behave on the web. Nothing in the game was changed.

**How this was built.** I read 15 pages of the Poki for Developers guide and 16 Poki blog posts and interviews. I also read 56 Poki game pages as printed on 18 Dec 2026 (rating, votes, developer, dates, loop, controls and FAQ). Two Sonnet helpers gathered them and I spot-checked them. On top of that: Poki's Popular, New, Music, Idle, Clicker and Poki Kids shelves, developer write-ups (Defold, Poki's blog, Substack), NN/g's research on children, and ad-industry benchmarks.

Three conventions apply throughout:
- A fact about a game marked † comes from my own knowledge of that game, not from its page. I did not play any game for this report.
- Effects on the Player Fit Test (PFT) are my estimates of what each change adds on top of the Concert build. They are ranges to test, not measurements.
- "Votes a month" is votes divided by months on Poki. It is only a rough popularity proxy: Smash Karts has 4 million monthly players but 1.5 million votes in total.

---

## 0. The short answer

1. **Poki's pass bar is a floor, not the norm.** Poki says the platform as a whole averages about 70% conversion to play and more than 6 minutes of playtime ([how testing works](https://developers.poki.com/guide/how-testing-works)). Its COO says successful games average 11 to 20 minute sessions and are playable within three seconds. Our nine fit tests (1m23s to 1m35s) sit at about a quarter of the platform average.
2. **Four kinds of family-friendly game hold Poki players for many minutes:**
   - tycoons and idle games with visible growth (Monkey Mart, 3.83M votes);
   - no-fail toys with a growing arsenal (Kick The Buddy, Planet Destruction, TNT Sandbox, Slice Master);
   - creative sandboxes (Vortella's Dress Up, 12m40s a session; Liz World);
   - music makers (Sprunki, 4.7, the best rating of the 56 games read).

   The three trending top-ten labels I saw this week were a cake decorator (#5), a café tycoon (#8) and a TNT sandbox (#10). Poki's other giant family, the fail-fast skill games (Stickman Hook, Level Devil, Drive Mad), runs on losing quickly, which this game's audience and brand reject.
3. **The Concert puts the game in the right family.** It joins the tycoon loop to a music-maker's pleasure, and this research supports that. What it still lacks is the one thing all the long-session family games share and this game has never had: **the player making something their own.** Vortella's developer: "Every time I did a test, the simpler version that allowed more freedom ended up with longer sessions."
4. **The first frame is still wrong for Poki.** A grey pencil world reads as muted, and Poki says games with "muted color palettes ... have a harder time standing out". On phones Poki shows the thumbnail again just before the game starts, so the first frame must look like the thumbnail.
5. **Two of our monetisation rules break Poki's own rules.** Commercial breaks are held back by the game's own counters and timers (`RUNS_BETWEEN_COMMERCIAL_BREAKS`, `MIN_SHOWS_BEFORE_BREAK`, `MIN_MS_BEFORE_BREAK`). Poki lists "internal ad cooldowns or timers meant to control ad frequency" as an anti-pattern and asks developers to "signal as many opportunities as possible". The Concert's planned rewarded offers also run on clocks (150 s, 180 s). Both should be tied to moments in play, with Poki left to decide the pace.
6. **Most players will not hear the band.** 90% of web gamers do something else while they play, and 56% listen to their own music (Poki's 2026 survey). Industry figures put muted play at about half of casual players. The music must be seen as well as heard.
7. **Phone tap targets are too small.** On a typical phone our 96 px minimum tap target is about 9 mm across; NN/g asks for 20 mm for young children. The Concert's buy buttons need to be about twice their planned size on phones.
8. **Every fit test can answer two questions at once.** Give each new player one of two variants inside the same build, then read the share still playing at 3 minutes for each variant in Game Events. Smash Room did exactly this and found that its opening object alone moved that share from 23.8% to 33.7%.
9. **The Web Fit Test needs its own work.** Click-through rate (CTR) and conversion to play make up two thirds of its score. Poki calls the thumbnail "the single most important factor for click-through rate on Poki". Ours has never been tested and there is no animated thumbnail yet. The title still names the old verb, and the game's categories were chosen for a skill game.
10. **If I were deciding alone, I would do three bold things:**
    - make the Concert colour-first and about a band the player builds and owns ("Splash Band");
    - build a seven-day sibling toy from the 80 blasters for Poki's trending "toy with an arsenal" shelf, as a hedge that comes with its own two fit tests a day;
    - ask Poki whether a gentle edition belongs on Poki Kids, so the main game can stop designing for four-year-olds.

---

## 1. Thirty-six comparable Poki games and what each teaches

Ratings, votes, developers, dates, loops, controls and FAQ facts are as printed on each game's Poki page on 18 Dec 2026. "Popular this week" and "Trending #N" are labels Poki showed that day.

### A. Idle and tycoon (the Concert's family)

| Game | Poki numbers | How it plays | Lesson for us |
|---|---|---|---|
| [Monkey Mart](https://poki.com/en/g/monkey-mart) (TinyDobbins, Nov 2022) | 4.6, 3,831,276 votes (about 78k a month); Popular this week | A tycoon you play in one long session per store. **First 30 s:** you are in the shop; your first task is to pick up bananas and shelve them ([Defold](https://defold.com/2026/11/03/Good-practices-for-web-games-on-Poki/)), and the first customer pays within seconds†. Buy-tiles on the floor unlock stands, aisles and helper monkeys every few dozen seconds†. Three upgrades to level 4. Six marts; the first takes 20 to 25 minutes, and the makers balanced it by "playtime per mart"; a rewarded ad speeds things up ([Defold](https://defold.com/2023/03/22/Monkey-Mart-is-bananas/)). Bright, chunky 3D animals; WASD, arrows or joystick. | Each purchase is a tile in the world, on the spot where the new thing will stand. Our ghost seat is exactly this. Balance by "playtime per place": on Poki's biggest family tycoon a place is a 20-minute arc, not a 40-second level. |
| [Tiny Fishing](https://poki.com/en/g/tiny-fishing) (BuyHTML5, Sep 2020) | 4.6, 716,761 (about 10k a month) | Idle fishing. **First 30 s:** drop the line, fish stick to it on the way up, sell, buy the first upgrade†. A cast takes about ten seconds†. Three priced upgrades (fish per cast, depth, offline earnings) sit on the same screen. An aquarium pays out every few minutes and there is a tile-tapping bonus game. The FAQ calls it "an idle game without a final level"; you play by tapping. | There is something to buy after nearly every ten-second action, all three choices are always in view, and money grows while you are away. |
| [Idle Spinner Factory Builder](https://poki.com/en/g/idle-spinner-factory-builder) (Airapport, Feb 2026) | 4.6, 18,455 (about 2k a month) | Click a cog to spin it, and coins roll out along tracks. Buy steam engines, belts, generators and zeppelins that raise what each coin is worth. Click or tap. | This is our verb (spin something to earn) as a plain idle game. Players rate it highly but few play it, so the verb is not the hit. Characters, music and a place are what can make ours bigger. |
| [Idle Breakout](https://poki.com/en/g/idle-breakout) (Kodiqi, 2019; on Poki since 2023) | 4.4, 47,460 | Click bricks for cash. Buy balls that break bricks for you (6 types; each repeat purchase costs more). Power-ups open after 600 and 1,200 bricks. Every 20 levels a prestige reset buys one of 5 permanent perks. | What you buy plays for you, as our helpers do. The long-term hook (prestige) comes after the first hour, not inside it. |
| [Kiwi Clicker](https://poki.com/en/g/kiwi-clicker) (Tobspr, Mar 2022) | 4.3, 184,881 | Click the kiwi, bag the kiwis and sell them, buy upgrades. Every level-up brings a king and his minions, whom you tap down for bonus coins. | A short tap-fight breaking into the idle loop keeps the player's hands busy. Our thieves and Sir Blowdry can do this job, and early. |
| [Blumgi Zoo](https://poki.com/en/g/blumgi-zoo) (Blumgi, Dec 2026) | 4.4, 5,758 (new) | Drag two identical animals together to merge them into the next one up. Merges pay coins that unlock themes. The page: "you cannot stop merging!" | Blumgi makes Poki's simplest games ("my simplest games ... make the most money") and chose a children's animal idle-merge this month. |
| [My Super Tiny Gas Station](https://poki.com/en/g/my-super-tiny-gas-station), [My Little Cafe Tycoon](https://poki.com/en/g/my-little-cafe-tycoon) (Dinobros, Tapfire, Dec 2026) | 4.4, 5,569; 4.2, 751 (Trending #8) | Tiny shops you walk around: unbox stock, serve customers, earn, buy stock and helpers. Click, tap or joystick. | The tiny-tycoon shelf is crowded this month, and Poki "may decline additional similar submissions" when a genre is crowded. Our thumbnail and first frame must make the music obvious. |

### B. No-fail toys with an arsenal

| Game | Poki numbers | How it plays | Lesson for us |
|---|---|---|---|
| [Kick The Buddy](https://poki.com/en/g/kick-the-buddy) (StoreRider, Aug 2026) | 4.5, 228,541 (about 50k a month); Trending #28 | Hit a ragdoll with a box of toys and tools. The page: "No goals, no timers, no pressure". Click or tap. | A toy with no pressure holds a broad Poki audience with no way to fail. |
| [Planet Destruction](https://poki.com/en/g/planet-destruction) (Boop Games, Dec 2025) | 4.5, 472,750 (about 39k a month) | Smash planets with lasers, rockets and monsters. The page: "Earn coins to unlock more powerful weapons by destroying more planets!" Click or tap. | Destroy, earn, buy a bigger weapon: this is exactly our soak, earn, bigger blaster. The weapons are the shop window. |
| [TNT Sandbox](https://poki.com/en/g/tnt-sandbox) (Kachki, Oct 2026) | 4.4, 170,562 (about 68k a month); Trending #10 | Place TNT, light it, watch things crumble. A sandbox with "zero rules"; number keys pick the item. | Spectacle and chain reactions are trending. Water spreading colour across a stage is our version of it, if the effect is big enough. |
| [Smash Room](https://poki.com/en/g/smash-room) (Happylander, Jun 2026) | 4.2, 34,773 | Smash 20 everyday objects with 12 weapons. The developer gave players a random opening object and read who was still playing at 3 minutes: glass 33.7%, cake 27.4%, phone 23.8% ([Game Events blog](https://poki.com/blog/game-events-new-tool-for-understanding-your-players)). | The opening alone moved the 3-minute share by 10 points, and the way to find that out was an experiment inside one build. |
| [Slice Master](https://poki.com/en/g/slice-master) (PlayCalm, Dec 2025) | 4.2, 948,114 (about 79k a month); Trending #13 | Tap to launch a spinning knife through objects. Where it lands sets a x2 to x50 multiplier on the round's cash. Cash buys 9 cosmetic knives (the first costs $5k). The FAQ: "There isn't a final level". A round lasts about 20 to 30 s†. | One tap, a multiplier finale every half minute, and something to buy: the player is always acting, with a regular payoff. |
| [Ragdoll Hit](https://poki.com/en/g/ragdoll-hit) (Ericetto, May 2024) | 4.5, 644,290 | Physics fights. Skulls buy more than 25 weapons and 20 skins, each previewed before you buy it. 80 levels; blood and screen shake can be switched off. | A collection of tools carries the game, and a preview before buying is standard. |

### C. Creative sandboxes and cosy games

| Game | Poki numbers | How it plays | Lesson for us |
|---|---|---|---|
| Vortella's Dress Up (Devortel, Dec 2024; in Poki's popular list) | 12m40s average session, 16M gameplays a month, 460k daily players ([Poki blog, May 2025](https://poki.com/blog/i-quit-my-job-to-make-a-dress-up-web-game-and-it-blew-up)) | A text box introducing a present lost half the players. A free sandbox beat scripted scenarios in every test. Walking a character between "stations" in a 3D room raised the median session from about 2 minutes to 4 or 5. Later, multiplayer and contests raised the average from about 8:30 to 10:36 and then to about 12:00. | Freedom and making something your own lengthen sessions. Never put text over the game. Other people in the world add minutes. |
| [Liz World](https://poki.com/en/g/liz-world) (PlayCap, Dec 2026) | 4.6, 73,633 in its first weeks | A cosy dress-up life sandbox: style your character, roam a house, cook, add a friend. Click or tap. PlayCap's SnapStyle Dress Up was one of Poki's two top performers of 2025. | The cosy creative shelf is where younger players are piling in right now. |
| [Sweet Bakery Cake Decoration](https://poki.com/en/g/sweet-bakery-cake-decoration) (WonderNova, Dec 2026) | 4.3, 8,808; Trending #5 | Walk between stations to build and decorate a cake, dress up, and compete with other players. WASD or joystick. | Making something, with a light contest on top. |
| [Anycolor](https://poki.com/en/g/anycolor) (Aniway, Jun 2022) | 4.2, 796,284 | Tap regions to fill a picture with colour; hundreds of pictures to choose from; download or share the result. | Watching colour fill an outline is a pleasure in itself. Colour should be what the water visibly does, not a grey place the player starts in. |

### D. Music

| Game | Poki numbers | How it plays | Lesson for us |
|---|---|---|---|
| [Sprunki](https://poki.com/en/g/sprunki) (NyankoBfLol, Mar 2026) | 4.7, 246,043 (about 26k a month); the highest rating of the 56 games read | Drag sound icons onto 20 characters (4 kinds of sound) to build a loop; mute, focus on or remove each one. A hidden 20th character switches the whole mix to a horror mode. The FAQ: no goal or ending. | Building a mix layer by layer is our band's pleasure, and Poki players rate it highest of all. The hidden secret is what makes it spread. |
| [Friday Night Funkin'](https://poki.com/en/g/friday-night-funkin) (ninjamuffin99, May 2021) | 4.4, 3,859,315; desktop only | Hit arrows in time with the music to win sing-offs; story "weeks" of songs. | Characters plus music can be enormous. But this is a rhythm-accuracy game, which fails with the sound off and on phones. |
| [Pink](https://poki.com/en/g/pink), [Music Beat Rider](https://poki.com/en/g/music-beat-rider) (Bonte Games, Art Industries) | 4.3, 42,462; 4.4, 11,776 | A music-themed puzzle game and a driving game set to music. | A music theme on its own draws few players. Poki's whole Music shelf is four games (these two, Sprunki and FNF): the shelf is open, but small. Incredibox, which is not on Poki, has had 106 million web players since 2009 ([press page](https://www.incredibox.com/info/press)). |

### E. The skill and level giants

| Game | Poki numbers | How it plays | Lesson for us |
|---|---|---|---|
| [Subway Surfers](https://poki.com/en/g/subway-surfers) (SYBO) | 4.4, 21,748,529 votes. 1.7 billion plays and 21,000 years of playtime on Poki ([PocketGamer.biz](https://www.pocketgamer.biz/poki-expands-sybo-partnership-to-bring-more-subway-surfers-titles-to-the-web)), which is about 6.5 minutes a play by my arithmetic | An endless run; deaths are prevented during onboarding ([Poki](https://developers.poki.com/guide/easy-access)). Coins buy 9 characters (up to 350,000 coins each) and 15 boards. Missions raise a permanent score multiplier; there are mystery boxes and a daily word hunt. Swipe or arrow keys. | A safe first run, then an endless ladder of things to own, with missions as short goals inside a long one. |
| [Stickman Hook](https://poki.com/en/g/stickman-hook) (Madbox) | 4.4, 8,007,038 | Hold to grapple, release to fly; most runs end in under 5 s. A new character is offered at the end of every level ([Poki](https://developers.poki.com/guide/engagement)). 23 skins, 14 of them unlocked by rewarded video. The 40 MB WebGL build converted 50% of visitors; the 6 MB HTML5 rebuild converted 72% and got 22% more plays ([Poki](https://poki.com/blog/what-makes-high-quality-browser-game)). | One input, the next character always in sight, rewarded video for cosmetics, and file size decides how many visitors start playing. |
| [Level Devil](https://poki.com/en/g/level-devil) (Unept, Dec 2023) | 4.4, 4,417,250 (about 123k a month) | A trick platformer. Retries are instant with no loading screen; new mechanics are introduced step by step ([Poki](https://developers.poki.com/guide/engagement)); a skip appears after repeated failures. | Ramp up difficulty with new tricks, never with walls. Failing must cost no time. |
| [Drive Mad](https://poki.com/en/g/drive-mad) (Fancade, Jul 2022) | 4.3, 4,098,708. Poki Score 10, 23.2% of all car-game plays, over $1 million revenue in 12 months ([Game Intelligence](https://poki.com/blog/game-intelligence-car-games)) | 365 levels; the first 10 to 15 teach the game. After 3 failures an ad lets you skip a level. Transparent on-screen arrows show the controls. Fancade: "Failing is part of the fun, and quick restarts make it easy to try again." | A player who is stuck gets a rewarded way past. Teach through level design. A simple web game can earn a million dollars a year. |
| [Drift Boss](https://poki.com/en/g/drift-boss) (MarketJS) | 4.5, 44,351 | One button, endless drifting. Coins buy 8 cars (200 to 500 coins each). After a crash: Spin to Win, and Car Insurance, which gives one extra chance. Daily rewards. | In an endless game, the moment right after a loss is the natural moment for an ad. |
| [Blumgi Slime](https://poki.com/en/g/blumgi-slime), [Plonky](https://poki.com/en/g/plonky) (Blumgi, Gametornado) | 4.3, 1,089,485; 4.3, 923,334 (about 54k a month; one of Poki's two top performers of 2025) | Blumgi Slime: hold to charge, release to jump, taught with pictures (Poki's own easy-access example). Plonky: a simple, polished platformer. | Poki's top new games are simple cores polished hard, not big systems. |
| [Slime Keyboard Escape](https://poki.com/en/g/slime-keyboard-escape) (Blasters, Aug 2026) | 4.3, 167,511; Popular this week | An "obby" built on a keyboard: speed builds up, you train, buy speed multipliers in a shop and race other players. | Children now bring Roblox habits to Poki: "train to get stronger" loops and the word "obby". |

### F. Puzzle and casual arcade

| Game | Poki numbers | How it plays | Lesson for us |
|---|---|---|---|
| [Blocky Blast Puzzle](https://poki.com/en/g/blocky-blast-puzzle) (OPlay, Apr 2024) | 4.3, 812,124; Popular this week | Place three blocks each round and clear lines for combos. When no move is left, a rewarded ad lets you continue without losing your score. | The rewarded "keep your progress" offer belongs at the one moment the player loses. |
| [Watermelon Drop](https://poki.com/en/g/watermelon-drop), [Happy Glass](https://poki.com/en/g/happy-glass) (yeqwep, Lion Studios) | 4.5, 686,245; 4.4, 635,842 | Watermelon Drop: drop fruit and merge it until it spills. Happy Glass: draw a line so water fills a glass; stars unlock more than 650 levels. | Merging, and water filling a container, are pleasures Poki players already love. |
| [Count Control Legends](https://poki.com/en/g/count-control-legends) (Jungle Tavern, Nov 2025) | 4.4, 873,925 (about 67k a month) | Lead a crowd through gates that multiply it, beat a boss, then launch a pyramid of bodies for multipliers. Drag to steer. | A number you can watch grow as bodies on screen is deeply satisfying. A growing band and audience is our version. |
| [Puffy Cat](https://poki.com/en/g/puffy-cat), [Heart Star](https://poki.com/en/g/heart-star-html5) (Indiesoft, Adventure Islands) | 4.4, 177,407; 4.2, 348,346 | Poki uses both as examples: Puffy Cat's victory screen (confetti, a happy sound and praise at each milestone) and Heart Star's buttons, introduced one at a time. | Celebrate every milestone, and add one control at a time. |
| [Satisbox Mini Games](https://poki.com/en/g/satisbox-mini-games) (Ercin, Sep 2024) | 3.9, 27,563 | Satisfying tidy-up mini-games. Game Events showed levels 1 and 2 each losing more than 15% of players. Moving the strongest mini-games earlier raised the average session from 4:50 to 5:43, then to 6:23, with no new content. | Put the best moments first, and reorder before building more. |

### G. Social and multiplayer

| Game | Poki numbers | How it plays | Lesson for us |
|---|---|---|---|
| [Smash Karts](https://poki.com/en/g/smash-karts) (Tall Team, Apr 2020) | 1,530,178 votes; 573 s per play, 72.6% above the car-game average; over 4 million monthly players | 3-minute matches against other players, with instant respawn. Characters come from challenges and a claw machine. Six years of updates and a Discord with 250,000 members. | Rivals and a living world make long sessions, but it took years of updates. |
| [Dino Simulator](https://poki.com/en/g/dino-simulator) (Mibbon, Jul 2026) | 4.2, 98,809; Trending #16 | A survival simulator. The same studio's Swarm Assault went "from like 1 minute, 2 minutes to 7 minutes" after they removed tutorial steps that playtest videos showed were losing players ([spotlight](https://poki.com/blog/developer-spotlight-mibbon)). | Every tutorial step costs minutes of playtime. |
| Sort the Court! (Graeme Borland; rebuilt for Poki in 2026) | 7 million plays on its first platforms ([spotlight](https://poki.com/blog/developer-spotlight-graeme-borland)) | Yes-or-no decisions. On phones the two buttons are "as huge and easy to reach as possible!" A rewarded ad at the end of each in-game day lets the player boost a struggling stat; this placement was Poki's suggestion. | The rewarded offer sits at the natural pause and solves the player's own problem. |
| [Paper.io 2](https://poki.com/en/g/paperio-2), [Aquapark.io](https://poki.com/en/g/aquaparkio) (Voodoo, 2026 on Poki) | 4.3, 121,121; 4.5, 271,635 (about 109k a month) | .io games in which most rivals are bots. | A world feels alive with other people even when they are not real players. |

Poki's shelves as seen on 18 Dec (the popular top 40, new, trending, idle, clicker and Poki Kids) are listed in Appendix A.

---

## 2. The twelve most transferable patterns

### Pattern 1. Playable in three seconds, with nothing in the way
- Poki's COO: successful games "load and become playable within three seconds" ([PocketGamer.biz](https://www.pocketgamer.biz/inside-pokis-vision-for-the-future-of-browser-gaming/)). The requirements page: players "tend to move to another game if loading takes more than 10 seconds" ([requirements](https://developers.poki.com/guide/requirements-quality)).
- First-time players should skip splash screens, title screens and level selects (Monkey Mart is the example). Poki: "Drop-off during loading is brutally underestimated" ([easy access](https://developers.poki.com/guide/easy-access)).
- Stickman Hook: a 29.5 s load converted 50% of visitors; after a 3.7 s rebuild, 72%. Cannon Clash shrank to 2.4 MB, skipped its start menu and removed its intro after playtests, and converted 81% ("above 80% is exceptional") ([Poki](https://poki.com/blog/how-we-made-cannon-clash-load-fast-and-boosted-conversion)). Poki's Erik: "For every extra megabyte ... you're going to lose a couple percent of players" ([Poki 2026](https://poki.com/blog/building-web-browser-games-2026)).
- **For us:** the first painted, moving, colourful frame should appear within about 3 s on a phone, and the first coin within 1 s of it. The Concert's 2-second "promise flash" spends most of that budget on something the player cannot play.

### Pattern 2. Show, don't tell; add one button at a time
- Vortella's lost half its players at a single text box ([Poki](https://poki.com/blog/i-quit-my-job-to-make-a-dress-up-web-game-and-it-blew-up)). Mibbon tripled playtime by cutting tutorial steps ([Poki](https://poki.com/blog/developer-spotlight-mibbon)).
- Poki: "Overwhelmed players end their session; eased-in players stay" (Heart Star); "Walls of text intimidate"; "English text excludes a lot of our global audience" ([easy access](https://developers.poki.com/guide/easy-access)). Erik's own example: a space-bar icon labelled "space" confused players, and a picture of a keyboard with the key lit was the fix ([Poki 2026](https://poki.com/blog/building-web-browser-games-2026)).
- Children skip instructions and expect to learn by tapping ([NN/g](https://nngroup.com/articles/childrens-websites-usability-issues)).
- **For us:** one control in the first minute (point), one button for the first purchase, the next control only when it is needed, and no words.

### Pattern 3. The player can always act
- Poki: "games where the player can constantly perform an action outperform games with waiting and downtime" ([engagement](https://developers.poki.com/guide/engagement)).
- Slice Master relaunches on every tap; Kiwi Clicker breaks into its idle loop with tap-fights; Idle Breakout lets you click bricks while your balls work.
- Our own playtests: players leave at every pause (end card, map, popups, climax, blank loading page).
- **For us:** nothing should ever stop play, and no screen should wait for a press. A purchase or reveal plays out while the water keeps flowing.

### Pattern 4. A safe start, then surprises, never walls
- Subway Surfers prevents deaths during onboarding ([easy access](https://developers.poki.com/guide/easy-access)). Poki: "Start easy, ramp gradually, and avoid sudden walls"; Level Devil introduces new mechanics step by step ([engagement](https://developers.poki.com/guide/engagement)).
- Blumgi: build on "surprises and rewards rather than just difficulty"; "challenge filters players"; players should wonder "what is the next surprise?" ([part 2](https://poki.com/blog/developer-spotlight-blumgi-games-part-2)).
- Poki's diagnosis rule: "Stuck means a difficulty problem, while drifting away means it's time for a reward or a new challenge" ([engagement](https://developers.poki.com/guide/engagement)).
- Satisbox gained 1m33s on its average session by putting its best mini-games first ([Game Events](https://poki.com/blog/game-events-new-tool-for-understanding-your-players)).
- **For us:** our players drift; they are not stuck. Something new should arrive every 45 to 90 seconds in the first five minutes. Today most of the game's surprises sit in places that 2 to 13% of players ever reach.

### Pattern 5. Always a next thing in view, as a short goal and a long one
- Stickman Hook offers a new character at the end of every level ([engagement](https://developers.poki.com/guide/engagement)).
- Run 3 unlocks characters at 2,000, 6,000, 10,000 and 12,000 energy cells (from its page). Subway Surfers prices characters up to 350,000 coins and adds missions. Tiny Fishing keeps three priced upgrades on screen.
- Defold's Poki guide: show a visible goal and an early obstacle first, then the longer-term goal, such as an unlockable character ([Defold](https://defold.com/2026/11/03/Good-practices-for-web-games-on-Poki/)).
- **For us:** the ghost seat (next musician) is the short goal, and the next blaster and the cage are the medium and long goals. All three should be visible in play, never only on a menu.

### Pattern 6. Spend often, and see what you bought
- Tiny Fishing: something to buy after nearly every cast. Monkey Mart: floor tiles unlock new stands. Planet Destruction: coins buy more powerful weapons. Idle Breakout: you buy a ball that plays for you.
- In our own data, players who bought a blaster stayed 2 to 4 minutes (15b). The owner's son: "he's able to get new guns quite frequently".
- **For us:** this is the Concert's core, and the economy simulation (B1) sets the pace. The Poki-specific addition is that each purchase must be **visible in the world**: a musician pops in, the crowd grows, colour spreads. A number going up is not enough.

### Pattern 7. Progress that compounds and never resets inside a session
- Poki's benchmark for management and simulation games is 10+ minutes on average, against 5+ for games in general ([how testing works](https://developers.poki.com/guide/how-testing-works)).
- Monkey Mart's first store takes 20 to 25 minutes. Tiny Fishing has no final level and pays offline earnings. Idle Breakout's prestige gives permanent perks. Poki's Idle shelf lists 150+ games.
- **For us:** the Concert's bank never resets and restored places pay passive income, which is right. Never reintroduce a per-show counter that drops to zero.

### Pattern 8. Freedom and self-expression beat scripted goals for long sessions
- Vortella's: "Every time I did a test, the simpler version that allowed more freedom ended up with longer sessions." Sprunki: no goal or ending. Kick The Buddy: "No goals, no timers, no pressure". TNT Sandbox: "zero rules". Blumgi on Stickman Hook: its long sessions come from the player's self-expression ([part 2](https://poki.com/blog/developer-spotlight-blumgi-games-part-2)).
- No Pressure Studios on children: "It's so important for most kids to feel that they are in a world that's alive and with other people playing it as well" ([spotlight](https://poki.com/blog/developer-spotlight-no-pressure-studios)).
- **For us:** this is the biggest gap (section 3). The band is assembled for the player in a fixed order, and nothing in it is the player's own.

### Pattern 9. Colour and a character sell the click
- Poki: "games with bright and colorful 2D or 3D object assets tend to garner more average plays"; "Games with muted color palettes, pixel art or dark colours have a harder time standing out" ([Poki](https://poki.com/blog/what-makes-high-quality-browser-game)).
- The thumbnail is "the single most important factor for click-through rate on Poki". Poki asks for one clear foreground character in its default look, in a dynamic pose, high contrast, and no text; Poki's own tests show players prefer thumbnails without text. On phones the thumbnail is shown again before the game starts, so the game must match it ([thumbnail guide](https://developers.poki.com/guide/game-thumbnail)).
- **For us:** Granny in colour, in action, in the thumbnail and in the first frame. Today's first frame is a grey sketch.

### Pattern 10. Ads as a favour at natural moments; Poki sets the pace
- Rewarded ads "Designed in from the start ... feel like a favor to the player". Use one currency. Offer dynamic opportunities, "such as a briefly appearing character or a boosted multiplier". The natural, non-rewarded option takes the primary position ([monetization](https://developers.poki.com/guide/monetization)).
- Anti-patterns Poki lists: "Internal ad cooldowns or timers meant to control ad frequency", rewarded videos as a gate, "Frequent popups that push players toward rewarded videos", misleading rewarded buttons ([requirements](https://developers.poki.com/guide/requirements-quality)). Poki: "signal as many opportunities as possible" ([SDK](https://developers.poki.com/guide/sdk-overview)). Defold's Poki guide: "Poki manages ad frequency. Don't add your own timer"; skip the ad on the player's first entry ([Defold](https://defold.com/2026/11/03/Good-practices-for-web-games-on-Poki/)).
- Placements that work on Poki: Sort the Court (end of each in-game day), Drive Mad (skip a level after 3 failures), Blocky Blast (continue without losing the score), Stickman Hook (14 skins), Drift Boss (insurance after a crash). Poki: "Games with higher engagement also tend to get more rewarded video clicks" ([how monetisation works](https://developers.poki.com/guide/how-monetization-works)).
- On mobile, 36% of casual-game daily players engage with rewarded video ([Unity 2024](https://unity.com/en/resources/mobile-growth-monetization-report-2024)). AppLovin calls under 15% poor and over 30% strong.
- **For us:** offers tied to moments and never to a clock, every natural stop signalled, and no internal timers.

### Pattern 11. Phone first, with thumb-sized targets
- About half of Poki players are on phones ([Graeme Borland](https://poki.com/blog/developer-spotlight-graeme-borland); [Defold](https://defold.com/2026/11/03/Good-practices-for-web-games-on-Poki/)). "Portrait-playable games see more players enter gameplay on average" and qualify for Gamebar Display ads ([easy access](https://developers.poki.com/guide/easy-access)).
- NN/g: young children need touch targets of at least 2 cm (1 cm for adults). Under nine, "Dragging, scrolling, and clicking small objects with a mouse or a trackpad are hard" ([NN/g](https://www.nngroup.com/articles/children-ux-physical-development/)). Blumgi notes that some young players struggle with a mouse because they grew up on tablets.
- **For us:** one finger, no stick, and buy targets about 2 cm across (section 3 has the arithmetic).

### Pattern 12. Measure where players leave, reorder, and experiment inside a build
- Game Events: Satisbox gained 1m33s by reordering levels. Smash Room ran an opening experiment (33.7% against 23.8% still playing at 3 minutes). Stickman Fury found that a "difficulty" spike was really a bug (levels replaying mirrored) ([Game Events](https://poki.com/blog/game-events-new-tool-for-understanding-your-players)).
- OnRush's playtest videos showed players accidentally clicking other games' thumbnails; locking the mouse took engagement "from 2 minutes to 10 minutes almost overnight" ([Poki](https://poki.com/blog/higher-success-rates-with-playtests)).
- Poki: "Look at your weakest metric, make one focused change, and test again" ([reading results](https://developers.poki.com/guide/reading-results)).
- **For us:** we already measure well. What we do not yet do is randomise variants inside one build, or keep each exam build to one change.

---

## 3. The honest critique

### 3.1 Pattern by pattern

The 15c column is what Poki's players actually got. The Concert column is the Concert as specified and partly built on 18 Dec.

| Pattern | Build 15c (what Poki players got) | The Concert (spec and 18 Dec build) | Verdict |
|---|---|---|---|
| 1. Playable in 3 s | Phones: a PLAY pill sat over the instruments for 4 to 8 s and the first coin came at 9 to 19 s. Desktop: water flowed only on the trigger, so 2 of 9 players never scored. 9% left during loading. | Water flows from the first frame and the first coin lands within 0.5 s. But a 2-second promise flash comes first. | 15c fail; Concert nearly there. Test the flash. |
| 2. Show, don't tell | On phones a stick, FIRE, pause and an instrument count all appeared at once. The SPACE keycap carried a word, the exact case Poki warns against. | The buy bar adds one button at a time and the hint hand taps the ghost seat. | 15c fail; Concert pass on paper. |
| 3. Always act | End card, map, BUY popup, an 8 to 15 s climax and blank loading pages. Of the 08f players who won the Garden, 44% left before the Kitchen. | No end card or map; a 1.6 s bus; but a 2 s blaster "slam" and a padlock climax remain. | 15c fail; Concert mostly pass. |
| 4. Safe start, surprises | The Garden was safe, but the Kitchen was a wall on phones (42% completed against 72% on desktop). Thieves, Dry-lings and the boss arrive where 2 to 30% of players get. | No failure; a menace from 20 s. New kinds of play are still keyed to places that 30% reach. | Partial for both. |
| 5. Next thing in view | The next blaster was on the score bar, but buying happened on the map. | Ghost seat, buy bar and prize strip. | 15c partial; Concert pass on paper. |
| 6. Spend often | One blaster per show, bought on the map; almost nobody bought. | A purchase every 4 to 15 s (simulated). | 15c fail; Concert pass on paper. |
| 7. Compounding | The coin counter reset to 0 every show. | The bank never resets; passive income. | 15c fail; Concert pass on paper. |
| 8. Freedom | None. | None: seats arrive in a fixed order, and there is no choice, no arranging and no cosmetics during play. | **Fail for both.** |
| 9. Colour and character | A grey pencil first frame. The square thumbnail has never been evaluated; there is no animated thumbnail. | 1.4 s of full colour, then a gust dries everything outside the band back to sketch. | **Fail for both.** |
| 10. Ads at moments | Breaks were gated by our own counters and timers (an anti-pattern). Rewarded offers appeared only after failures, which were rare: one rewarded view in 533 plays (08b). | Good placements, but the gramophone runs on a 150 s clock and "next one now" has a 180 s cooldown. Breaks "from the second bus". | 15c fail; Concert partial. |
| 11. Phone first | Portrait works, but a thumb stick and FIRE button; minimum targets of about 9 mm. | One finger, but buy buttons of 112 px, about 10 mm across. | Partial for both. |
| 12. Measure and experiment | An excellent funnel, but builds that changed many things at once and no experiments inside a build. | Funnel names and minute markers are in; no experiment arms yet. | Partial. |

### 3.2 Hard truths

1. **We could not tell what worked, because every test changed several things.** Nine fit tests ran in eight days, each on a build that changed several things at once (structure, economy, controls, art). The curve hardly moved, and we cannot say which change did what. Poki's rule is one focused change per test, and OnRush's is one metric per version. The Concert is a structural change, so it should ship as an exam with *one* experiment inside it, not five.
2. **The game was designed for a child Poki does not mainly serve.** It was tuned for a four-to-eight-year-old who must never fail. Poki's main site is a general-audience playground: Common Sense Media rates it 14+ ([review](https://www.commonsensemedia.org/website-reviews/poki)), although children as young as 6 use it ([5Rights](https://5rightsfoundation.com/poki-a-case-study-in-service-redesignfor-children/)). Its website rules speak directly to children, and Family-Friendly Mode, with contextual ads only, is on automatically in the UK ([website rules](https://poki.com/en/privacy/our-website-rules)). Younger children are served by a separate site, [Poki Kids](https://kids.poki.com), which is curated, ad-free and kidSAFE and COPPA certified. Its picks are much simpler games (colouring, memory, rescue games). The no-fail Concert works for both audiences. The grey sketch world, the long words in menus and the gentle pacing serve neither well.
3. **The headline feature is heard by a minority.** The orchestra is the game's best asset, yet 90% of web gamers multitask, 56% play to their own music ([Poki survey](https://poki.com/blog/state-of-web-gaming-report-2026)), and casual-game studios report that up to about half of players have the game's sound off ([Azur](https://azurgames.com/blog/how-comprehensive-sound-design-in-hyper-casual-games-influences-metrics); King at GDC 2024, reported second-hand by [Voxbooster](https://voxbooster.com/blog/mobile-game-audio-off-play-rate-statistics-2026/)). The light show is the right answer. Every musical moment must also be a visual moment, and we do not know how many players hear anything: we have never measured it.
4. **The first look works against Poki's own advice.** Poki tells developers that muted palettes struggle. Our first frame is the most muted image in the game, while the loading screen (Granny in full colour with her band) is the best. The Dry Spell is a lovely story, but as the opening frame a stranger reads it as unfinished.
5. **We built the tenth hour before the first minute worked.** 25 places, 80 blasters, 138 visitors, 6 grannies, Dry-lings, a boss, a map, cages, helpers, pressure, chains and bullseyes exist, yet 2% of players see a fourth place. Poki: "about an hour of content is usually right"; "Make the first minutes brilliant before making the tenth hour deep" ([engagement](https://developers.poki.com/guide/engagement)). Blumgi: "complexity is a no-go".
6. **Monetisation is close to zero, and partly against Poki's rules.** Our own break timers are an anti-pattern Poki names. Rewarded offers lived behind failures that almost never happen, or in menus nobody opens. The Concert's clock-driven gramophone would repeat the timer mistake in a friendlier costume.
7. **Nothing in the game is the player's own.** Poki's longest family sessions (Vortella's, Monkey Mart, Sprunki, the dress-ups) are built on agency. Ours offers none during play: the band is built for the player, and grannies and blasters sit in pickers that the 15c videos show as exits (dff5 spent two minutes in them).
8. **The store page has never been designed.**
   - The thumbnail is a draft no one has judged, and there is no animated thumbnail.
   - The title names a verb ("Spin") that is no longer the promise.
   - The game is filed under Skill and Arcade games, which tells Poki's systems and players to expect a skill game.
   - If the Player Fit Test draws its players from the game's main genre (Poki's guide says you "Choose a category" when you send a test, and I could not confirm which one our tests used), every one of our nine tests was shown to people looking for skill games, and our no-fail toy bored them. Ask Poki (Appendix B).
9. **Phone targets are small.** The design box is 720 logical px across a phone held upright. A 390-CSS-px-wide phone shows each logical px at about 0.54 CSS px, and on such a screen one CSS px is about 0.165 mm. So `MIN_TAP` (96 px) is about 8.6 mm, and the Concert's 112 px buy buttons are about 10 mm. NN/g's 2 cm for young children needs about 220 logical px. The same holds sideways, where the 720-px-tall box fills 390 CSS px.
10. **What is genuinely strong:**
    - painted art of real quality;
    - 25 distinct bands;
    - a light show that already makes music visible;
    - exemplary measurement (the recordings' data files, the funnel, the minute markers);
    - a team that can build in a day what takes others a month;
    - and, in the Concert, a loop from the right family for Poki.

    The problem was never craft. It was building for the wrong first minute and the wrong player.

---

## 4. The backlog

The effects below are on top of the Concert build (17a). They are my estimates and they do not add up: several items pull on the same minute. "Avg" is the change to the fit test's average playtime, and "3-min" is the change to the share of plays lasting 3 minutes or more, in percentage points. Costs are in helper-days for Sonnet or Haiku helpers working from a spec, not counting Opus review.

### 4.1 Summary

| ID | Type | Item | Cost (days) | Fit test: avg / 3-min | Revenue | Rank |
|---|---|---|---|---|---|---|
| F1 | Feature | Experiments inside one build, read in Game Events | 0.5 | indirect: two answers per test | none | 1 |
| S10 | Simplification | Test in the right category (Idle or Music, not Skill) | 0 | unknown, possibly +20 to +60 s | none | 2 |
| S2 | Simplification | Colour at first sight: no grey in the first minute | 0.5 | +5 to +12 s / +1 to +2 | none | 3 |
| F3 | Feature | A surprise ladder: something new every 45 to 90 s for five minutes | 1 | +10 to +25 s / +2 to +4 | indirect | 4 |
| S1 | Simplification | No internal ad timers; signal every natural stop | 0.25 | −6 to 0 s / −1 to 0 | ++ | 5 |
| F8 | Feature | Rewarded moments tied to events, not clocks (amends B13) | 1 | −3 to 0 s | ++ | 5 |
| S6 | Simplification | A purchase never stops play: the blaster slams in in under 1 s | 0.5 | +3 to +8 s / +0 to +1 | none | 6 |
| S4 | Simplification | No menus for new players until the first place is restored | 0.5 | +5 to +15 s / +1 to +2 | none | 6 |
| S7 | Simplification | One new on-screen element at a time in the Garden | 0.5 | +0 to +8 s / +0 to +1 | none | 6 |
| F2 | Feature | Phone-sized targets (about 2 cm) | 0.75 | +0 to +8 s / +0 to +1 | indirect | 7 |
| F4 | Feature | Secret band combos with bandleader solos | 2 | +5 to +15 s / +1 to +3 | none | 8 |
| F5 | Feature | Choose the next musician (an experiment) | 1.5 | −10 to +20 s / −1 to +3 | none | 9 |
| F14 | Feature | Thumbnail kit: four square concepts plus an animated thumbnail | 1 + owner | none (Web Fit CTR) | via traffic | 10 |
| P6 | Pivot | Retitle and recategorise for the Concert | 0.5 + owner | none (Web Fit CTR) | via traffic | 10 |
| F13 | Feature | Load to 2.5 MB or less, a painted first frame in under 3 s | 1.5 | +2 to +5 s / +0 to +1; Web Fit C2P +2 to +4 | + | 11 |
| F12 | Feature | Sound-off first, and measure who has sound | 0.5 | +0 to +5 s / +0 to +1 | none | 12 |
| F6 | Feature | A crowd that grows in front of the stage | 1.5 | +0 to +10 s / +0 to +2 | none | 13 |
| F7 | Feature | Everything answers a tap | 1 | +0 to +8 s / +0 to +1 | none | 14 |
| F9 | Feature | A rewarded rescue when Sir Blowdry stalls the band | 0.5 | +0 to +5 s / +0 to +1 | + | 15 |
| F10 | Feature | Welcome back: offline earnings with an optional x2 video | 1 | none (later sessions) | + | after a pass |
| F11 | Feature | Granny and stage cosmetics, some by rewarded video | 2.5 + art | +0 to +10 s / +0 to +1 | + | after a pass |
| F15 | Feature | Gamebar Display ads (portrait flag set in P4D) | 0.1 | none | + | any time |
| F16 | Feature | Cloud save with Poki accounts (if the SDK offers it) | 0.5 | none (return visits) | + | after a pass |
| F17 | Feature | "Biggest bands today" board via AUDS | 2 | none now | none | after release |
| S3 | Simplification | The promise flash as an experiment, not the default | 0.1 | −5 to +5 s | none | with F1 |
| S5 | Simplification | Pictures, not words (keyboard picture instead of "SPACE") | 0.25 | +0 to +3 s | none | any time |
| S8 | Simplification | Freeze breadth: no new worlds, blasters, visitors or art | 0 | none (saves days) | none | now |
| S9 | Simplification | One focused change per exam build | 0 | none (makes results readable) | none | now |
| S11 | Simplification | Ask Poki the eight questions in Appendix B | 0 | unknown | unknown | now |
| P1 | Pivot | A colour-first world: grey only as the villain's attack | 2.5 | +10 to +20 s / +1 to +3; Web Fit CTR + | indirect | if S2 wins |
| P2 | Pivot | Splash Band: a band the player builds and owns | 6 | +20 to +60 s / +3 to +8 | + | gate in week 5 |
| P3 | Pivot | Splash Sandbox: a sibling toy built from the 80 blasters | 7 | its own fit test (est. 15 to 25% chance to pass) | + | parallel hedge |
| P4 | Pivot | A Poki Kids edition (gentle, no ads) | 2 after Poki says yes | none here | flat fee? | ask now |
| P5 | Pivot | A living stage: rival or ghost bands | 5 | +10 to +40 s / +2 to +5 | + | later |

### 4.2 The items in detail

#### Features

**F1. Experiments inside one build, read in Game Events.**
- **Evidence:** Smash Room randomised its opening object and read 33.7% against 23.8% still playing at 3 minutes. Poki's own advice for the question "Which opening experience keeps people playing?" is to "Run an experiment and tag variants" ([Game Events](https://poki.com/blog/game-events-new-tool-for-understanding-your-players)).
- **Player sees:** nothing. Each new player is given arm A or B at first launch and keeps it.
- **Reuses:** `funnel.ts` (`measure`), the save, A6's minute markers.
- **Build:** a pure `src/systems/experiments.ts` (a seeded arm and a data file listing the live experiment) and one `exp/<name>/<arm>` event per session. Game Events then makes a funnel per arm, from `exp/x/a` to `minute/3/complete`.
- **Cost:** 0.5 day (Haiku). **Risk:** low.
- **Statistics:** with 500 plays split 250 and 250, and a 3-minute share near 20%, the difference between arms has a standard error of about 3.6 points. One test can therefore only trust differences of about 7 points or more. Game Events keeps every play of a version, so playtests and repeat fit tests add up.
- **Effect:** every fit test answers two questions.
- **Test:** the Inspector shows one `exp/...` event per session; Game Events funnels per arm.

**F2. Phone-sized targets.**
- **Evidence:** NN/g asks for 2 cm for young children. Graeme Borland made Sort the Court's two buttons "as huge and easy to reach as possible!" Phones are about half of Poki. On 14d, phone players completed the Kitchen 42% of the time against 72% on desktop.
- **Player sees:** on a phone the ghost seat's tap zone and the buy buttons are about 200 logical px (the drawn button can stay smaller inside an invisible margin), and the pause button is bigger.
- **Reuses:** `MIN_TAP`, the pure `buyBarLayout`, handheld detection.
- **Cost:** 0.75 day (Sonnet). **Risk:** crowding at 360×640 upright; check that size.
- **Effect:** +0 to +8 s average; +0 to +1 point.
- **Test:** mobile playtests: time from the first bounce of the ghost seat to the first purchase, and taps next to buttons (playtests record "the player's button inputs").

**F3. A surprise ladder: something new every 45 to 90 seconds for five minutes.**
- **Evidence:** Satisbox's reorder (+1m33s), Level Devil's step-by-step mechanics, Blumgi's "next surprise", Poki's "drifting away means ... a new challenge". In 08b, players left mid-gig while winning, when nothing new came.
- **Player sees:** for example, 0:30 a treat balloon; 0:50 the first new blaster; 1:10 a thief; 1:40 the Golden Spinner; 2:00 the first rescue, with the frog as a helper; 2:20 the bus and the Kitchen's jazz band; 3:00 a moving instrument; 3:40 a Dry-ling; 4:30 Sir Blowdry.
- **Reuses:** all of it is built (visitors, the Golden Spinner and its painted record, the Funfair's moving instruments, Dry-lings, the boss). The work is a schedule keyed to **session time and band size**, not to places, in `concertEvents.data.ts`.
- **Cost:** 1 day. **Risk:** too much for small children; keep one menace at a time, and treats first.
- **Effect:** +10 to +25 s; +2 to +4 points (the middle of the histogram).
- **Test:** an experiment (F1): this ladder against B8's schedule, reading `minute/2` and `minute/3` per arm.

**F4. Secret band combos.**
- **Evidence:** Incredibox's three animated bonuses per style (106 million web players). Sprunki's hidden 20th character, whose horror mode spread the game through reaction videos. Blumgi's surprises.
- **Player sees:** when one section of the band (all the strings, all the brass, all the drums) is at full speed together, the place's bandleader steps forward for a 4-second solo with a spotlight and a coin fountain. A row of silhouette badges in the pause menu fills as combos are found. No words.
- **Reuses:** the orchestra's sections (`families.ts`), the bandleaders, `ShowClimax`'s leap and dance, the light show, the coin fountain; the solo plays the place's own tune on the leader's instrument.
- **Cost:** 2 days. **Risk:** invisible with the sound off unless the solo is a big visual moment; never let a combo land on the same frame as a padlock.
- **Effect:** +5 to +15 s; +1 to +3 points.
- **Test:** `combo/<section>/found` events; in playtests, does anyone chase a second combo?

**F5. Choose the next musician.**
- **Evidence:** Vortella's freedom finding, Sprunki's drag-a-character, Blumgi's point about self-expression. Against it: Poki's advice on the owner's earlier game Snake Island was "no reward choices". That is why this is an experiment, not a decision.
- **Player sees:** the ghost seat shows two pictures (say, a trumpet and a banjo); one tap picks one, and the other comes next time. No words.
- **Reuses:** the 48 instrument pictures, `Score.lineup` (offer two seats with the same musical role, so the band always sounds right), the ghost seat.
- **Cost:** 1.5 days. **Risk:** a choice can slow the first purchase and freeze small children. Fallback: after 3 s, tapping anywhere takes the bouncing one.
- **Effect:** −10 to +20 s; −1 to +3 points. Genuinely uncertain.
- **Test:** an experiment: one picture against two.

**F6. A crowd that grows.**
- **Evidence:** No Pressure ("a world that's alive"), Count Control Legends' growing crowd (874k votes), Vortella's others-in-the-world gains, and sound-off readability (hard truth 3).
- **Player sees:** small painted animals gather in front of the stage as the band grows. They bob to the beat, throw their hats when a padlock breaks and scatter when a thief steals. Their number is the band's fame.
- **Reuses:** the 138 painted visitors, the bandleaders, the light show's beat, baked sprites.
- **Cost:** 1.5 days. **Risk:** frame rate on slow phones; fewer figures under `LOW_POWER`.
- **Effect:** +0 to +10 s; +0 to +2 points.
- **Test:** playtests, and the fps lines in the recordings' data files.

**F7. Everything answers a tap.**
- **Evidence:** NN/g: children "tried to tap characters and pictures", "mine-sweep the screen", and leave when something does not respond after a few tries.
- **Player sees:** tap Granny and she dances; tap a caged bandleader and it waves; tap the crowd and it cheers; props in the backdrop wobble.
- **Reuses:** baked sprites, small tweens, existing sounds.
- **Cost:** 1 day. **Risk:** low.
- **Effect:** +0 to +8 s, mostly from young players.
- **Test:** phone playtests.

**F8. Rewarded moments tied to events, not clocks (amends B13).**
- **Evidence:** Poki's dynamic opportunities, and its anti-patterns: internal ad timers and "frequent popups" pushing videos. NN/g: children cannot tell ads from content.
- **Player sees:**
  - The golden gramophone floats across only **after a milestone** (a padlock broken, a thief soaked, the first full band in a new place), at most once per place.
  - A tap opens a small card: a gold clapperboard button for double coins for 60 s, beside a white close button of equal or greater size. Without a video, nothing happens. A single tap on the floating gramophone never starts a video, which matters for children.
  - "Next one now" appears only on the item being saved for, once per item, with no timer.
- **Reuses:** `gunTrial.ts` patterns, `poki.rewardedBreak`.
- **Cost:** 1 day. **Risk:** a reviewer might read "once per place" as an ad limiter. It is a design rule; ask Poki (Appendix B).
- **Effect:** −3 to 0 s. Revenue: +0.1 to +0.3 rewarded views per play (section 4.3).
- **Test:** `rewarded/<placement>/visible` and `/interact` events (Poki's visibility-versus-interaction method), plus the Inspector.

**F9. A rewarded rescue for the stuck (B13 item 3).**
- **Evidence:** Drive Mad's skip after 3 failures, Blocky Blast's continue, Drift Boss's insurance. Poki: rewarded alternatives for struggling players "reduce drop-off".
- **Player sees:** when Sir Blowdry has stalled the whole band for 5 s, a clapperboard bubble appears by the cage. Spraying him remains the standard path.
- **Cost:** 0.5 day.
- **Effect:** +0 to +5 s; a small revenue gain.

**F10. Welcome back.**
- **Evidence:** Tiny Fishing's offline earnings. CrazyGames names "offline earning multipliers" as the idle game's rewarded placement ([CrazyGames](https://docs.crazygames.com/resources/ad-monetization-guide/)). Poki Score counts return visits ([Game Intelligence](https://poki.com/blog/game-intelligence-car-games)).
- **Player sees:** returning, coins pour in ("your bands played while you were away"), with a gold clapperboard x2 button beside the standard collect button.
- **Reuses:** passive income (B9), `CoinPour`.
- **Cost:** 1 day.
- **Effect:** none on the fit test (first sessions only). Revenue and return visits improve after release.

**F11. Cosmetics for Granny and the stage.**
- **Evidence:** dress-up is strong on Poki (SnapStyle Dress Up was a 2025 top performer; Liz World is rated 4.6; Vortella's averages 12m40s). Stickman Hook unlocks 14 of its 23 skins by rewarded video. Poki recommends "customization unlocks".
- **Player sees:** hats, glasses and outfits for Granny and lights for the stage, chosen as pictures from the pause screen. Some are earned at places, some by a video.
- **Reuses:** the Flow art pipeline and Granny's rig.
- **Cost:** 2.5 days plus Flow sheets. **Risk:** a menu is an exit; keep it on the pause screen and only after minute 5.
- **Effect:** +0 to +10 s; a revenue gain.

**F12. Sound-off first.**
- **Evidence:** Poki's survey (56% play to their own music) and studio reports of about half of casual players with the sound off.
- **Player sees:** every entrance, full band and combo as a visual moment; a small pulsing speaker on the first screen until sound starts.
- **Build:** an `audio/<on|off>/start` event once per session.
- **Cost:** 0.5 day.
- **Effect:** +0 to +5 s, and for the first time we learn how many players hear the band.

**F13. Load to 2.5 MB or less, a painted first frame in under 3 s.**
- **Evidence:** Stickman Hook; Cannon Clash (2.4 MB, 81% conversion); Drive Mad's 3.7 MB, quoted by Poki's COO; Erik's "a couple percent" per megabyte. On 14d, 9% of plays left during loading.
- **Player sees:** the painted frame sooner.
- **Cost:** 1.5 days (audio sprites only when needed, a smaller first texture set).
- **Effect:** +1 to +3 points of plays reach play; +2 to +5 s; Web Fit conversion +2 to +4 points.
- **Test:** the Inspector's initial download figure; Game Events' "left during loading" share per device.

**F14. Thumbnail kit.** Four square concepts and an animated thumbnail; see section 6.4.
- **Evidence:** Poki's thumbnail guide.
- **Cost:** 1 day in Flow plus the owner's choice.
- **Effect:** none on the fit test (it only measures playtime). It sets CTR, a third of the Web Fit score.

**F15. Gamebar Display ads.**
- **Evidence:** Poki: portrait-playable games qualify for this mobile title-bar ad, which "earns extra with no work from you" ([how monetisation works](https://developers.poki.com/guide/how-monetization-works)).
- **Build:** make sure the portrait orientation is set in P4D, and keep the top 56 px of an upright phone clear (already done by `menuTop`).
- **Cost:** 0.1 day.

**F16. Cloud save with Poki accounts.**
- **Evidence:** Drive Mad, Stickman Hook and Tall Team's Obby Roads save progress with a Poki account ([Obby Roads](https://poki.com/blog/tall-teams-launches-obby-roads-poki)). The public guide does not document how; ask Poki.
- **Cost:** 0.5 day if the SDK exposes it.
- **Effect:** return visits.

**F17. "Biggest bands today."**
- **Evidence:** AUDS, Poki's prototype backend, lists leaderboards among its intended uses, but only for games already live ([AUDS](https://developers.poki.com/guide/auds)). Rivals and community carry Smash Karts.
- **Cost:** 2 days, after release.

#### Simplifications

**S1. No internal ad timers.**
- **Evidence:** Poki's requirements list "Internal ad cooldowns or timers meant to control ad frequency" as an anti-pattern. The SDK guide: "signal as many opportunities as possible". Defold's Poki guide: "Don't add your own timer"; skip the first entry.
- **What the code does today:** `AdManager.shouldShowCommercialBreak` waits for `RUNS_BETWEEN_COMMERCIAL_BREAKS` runs since the last break and for `breakAllowed` (`MIN_SHOWS_BEFORE_BREAK` shows and `MIN_MS_BEFORE_BREAK` since the first start, in `src/systems/autoAdvance.ts`). The Concert plan breaks only "from the second bus". `AD_BLASTER_COOLDOWN_MS` (150 s) rests the "get it now" offer.
- **Change:** call `commercialBreak()` at every natural stop on the way back into play (every bus, leaving pause, returning from the map or Blasters screen), except the player's very first entry, and let Poki decide. Limit rewarded offers by the ladder, not by time.
- **Cost:** 0.25 day.
- **Risk:** some players see an ad they would not have seen. Poki paces breaks itself, and a rewarded break resets its ad timer.
- **Effect:** −6 to 0 s. Revenue: +30 to +80% commercial breaks shown per play (my estimate). It also removes a risk at final review.
- **Test:** the Inspector's event order; impressions per type in the P4D dashboard.

**S2. Colour at first sight.**
- **Evidence:** Poki's warning about muted palettes. Phones show the thumbnail again before the game, so the game must match it. Breakthrough section 2.4.
- **Player sees:** the Garden fully in colour from the first frame. The sketch appears only where a thief or Dry-ling "dries" part of the stage, and the water washes it back.
- **Reuses:** `ColourBloom` (open it fully at start; keep the blots for the attacks).
- **Cost:** 0.5 day. **Risk:** the "colour returns" reward is lost; replace it with colour bursts and confetti on each purchase.
- **Effect:** first-minute losses −2 to −5 points; +5 to +12 s.
- **Test:** an experiment (F1): the current opening against colour-first, reading `first/press`, `minute/1` and `minute/3`.

**S3. The promise flash as an experiment.**
- **Evidence:** the COO's three-second rule.
- **What it is:** `PROMISE_FLASH` gives a first-ever launch 2 s that the player cannot play.
- **Change:** default it off unless an experiment shows it helps.
- **Cost:** 0.1 day.

**S4. No menus for new players.**
- **Evidence:** Poki: skip menus for first-timers. In the 15c videos, dff5 spent two minutes in the pickers and f6bb walked the map away from play.
- **Player sees:** until the first place is restored, pause offers only resume and sound. The map, Blasters, Grannies and Home appear from the second session, or after the first rescue.
- **Cost:** 0.5 day.
- **Effect:** +5 to +15 s; +1 to +2 points.

**S5. Pictures, not words.**
- **Evidence:** Erik's "space" example; NN/g on children.
- **Change:** any remaining keycap label becomes a picture of a keyboard with the key lit; no sentence appears anywhere during play.
- **Cost:** 0.25 day.

**S6. A purchase never stops play.**
- **Evidence:** Poki's constant-action rule. The owner called the reveal "a bit slow and a bit boring". 15c players left during set pieces.
- **Player sees:** coins pour in, the new blaster slams into Granny's hands within 0.8 s with a flash and a shake, and the water never stops. The full reveal film stays in the collection screen.
- **Cost:** 0.5 day.
- **Effect:** +3 to +8 s.

**S7. One new on-screen element at a time in the Garden.**
- **Evidence:** Heart Star; "Overwhelmed players end their session".
- **Player sees:** the cage and padlocks appear when the first padlock is near; the "+N/s" rate after the second musician; the helper button after the first rescue (B4's disclosure already does part of this).
- **Cost:** 0.5 day.

**S8. Freeze breadth.**
- **Evidence:** Poki's "about an hour of content"; 2% of players see a fourth place.
- **Change:** no new worlds, blasters, visitors, scores or art until a fit test passes.
- **Cost:** none; it saves days.

**S9. One focused change per exam build.**
- **Evidence:** Poki's reading guide; OnRush.
- **Change:** an exam build carries one change; anything else rides as an experiment arm.

**S10. Test in the right category.**
- **Evidence:** Poki's guide on the Player Fit Test says you "Choose a category, set mobile orientations, and send the test out" ([PFT](https://developers.poki.com/guide/player-fit-test)). The Web Fit Test places a game in categories "to find the most balanced audience" ([WFT](https://developers.poki.com/guide/web-fit-test)).
- **Why it matters:** the game's main genre was set to Skill Games (with Arcade and Music) on 7 Dec, for the gig game. The Concert is an idle band builder. Monkey Mart and Sprunki are filed under Simulation, Tiny Fishing under Skill and Idle, Idle Spinner Factory Builder under Idle.
- **Change:** verify in P4D which category the fit test uses. Set the Concert's main genre to Idle or Simulation with Music as its theme, and keep that the same in every later test so results compare.
- **Cost:** none.
- **Effect:** unknown. If tests draw players from the main genre, this could be the cheapest large lever in the list.

**S11. Ask Poki.** The eight questions in Appendix B. **Cost:** none.

#### Pivots

**P1. A colour-first world.** The Dry Spell stops being the resting state and becomes the villains' attack. Stages are always bright. Thieves and Dry-lings creep grey in from the edges, and the water pushes it back with a burst. Bandleaders are still caged, and cages still break.
- **Evidence:** Pattern 9; Anycolor's 796k votes for filling colour in.
- **Cost:** 2.5 days (the sketch textures already exist).
- **Effect:** first-minute losses −3 to −6 points; +10 to +20 s; a more honest thumbnail.
- **Owner's call:** this reverses his plan-of-record framing. Do it if S2's experiment wins.

**P2. Splash Band: a band the player builds and owns.** See section 6.1.
- **Cost:** about 6 days, F4 and F5 included.
- **Effect:** +20 to +60 s; +3 to +8 points. It is the one change aimed at the five-minute tail (Breakthrough section 2.3) rather than the first minute.

**P3. Splash Sandbox, a sibling game.** See section 6.2.
- **Cost:** about 7 days.
- **Effect:** its own fit test (I estimate a 15 to 25% chance of passing) and its own two tests a day.

**P4. A Poki Kids edition.** See section 6.3.
- **Cost:** 2 days for a build flag, once Poki says yes.

**P5. A living stage.**
- **What:** a rival granny's band on the next stage, or "ghost" bands of other players' best runs, shown without chat.
- **Evidence:** Smash Karts; Vortella's multiplayer gains; No Pressure; Voodoo's bot-filled .io games. Poki's content rules forbid chat but suggest emoji.
- **Cost:** about 5 days.
- **Effect:** +10 to +40 s.
- **Risk:** high; Breakthrough rated a Battle of the Bands at about 8%. Later, if at all.

**P6. Retitle and recategorise.** See section 6.4.
- **Cost:** 0.5 day plus the owner's decision.
- **Effect:** none on the fit test. It sets Web Fit CTR and the audience the game is shown to.

### 4.3 What a play earns (illustrative)

Poki does not publish revenue per play. These are the inputs I used:
- **Revenue share:** an older Poki FAQ gave the split on Poki-brought players as 50/50. Today's terms say "a revenue share" and call the specifics "indicative" ([deal types](https://developers.poki.com/guide/revenue-deal-types)).
- **Ad prices (eCPM):** vendor figures for rewarded video are $15 to $28 in the US, $8 to $15 in Europe and $1 to $3 in tier-3 markets ([Playgama](https://playgama.com/blog/business-faqs/what-ecpm-is-normal-for-html5-games/)). I assume blended prices of $3 per thousand for commercial breaks and $8 per thousand for rewarded views, worldwide. The UK's Family-Friendly Mode shows only contextual ads, which probably pay less.

The model: the developer's share per 1,000 plays ≈ 0.5 × (breaks shown per play × $3 + rewarded views per play × $8).

| Build | Breaks shown per play | Rewarded views per play | Per 1,000 plays |
|---|---|---|---|
| 15c (breaks only after 3 shows and 150 s; rewarded only after rare failures) | about 0.1 | about 0.005 | about $0.17 |
| The Concert as planned (average about 2:30; breaks from the second bus; gramophone on a clock) | about 0.4 | about 0.15 | about $1.20 |
| The Concert with S1, F8, F9 and F10, at an average of about 3:30 | about 0.8 | about 0.35 | about $2.60 |

For scale: a community figure circulating among developers puts Poki at about $1 per 1,000 plays (unverified). Drive Mad earned over $1 million in 12 months. Poki's COO says some studios earn $1 million a year from ads alone. Revenue is plays × minutes × opportunities, and minutes multiply both of the others. Poki: "Games with higher engagement also tend to get more rewarded video clicks."

---

## 5. Top ten and a six-week roadmap

### 5.1 The top ten

These are ranked by expected effect × confidence ÷ cost, assuming the Concert goes ahead.

1. **F1, experiments inside a build.** Half a day, and from then on every fit test answers two questions.
2. **S10, the right category.** Free. It may decide which players our tests are shown to.
3. **S2, colour at first sight.** Cheap, aimed at the first minute, and directly in line with Poki's advice. Tested as an experiment; if it wins, P1 follows.
4. **F3, the surprise ladder.** It reorders what already exists. Satisbox-style evidence; aimed at the middle of the histogram.
5. **S1 and F8, ads on moments with Poki setting the pace.** Compliance and roughly double the revenue per play, for 1.25 days.
6. **S6, S4 and S7: no stops, no menus, one thing at a time.** Poki's easy-access rules, all inside the Concert's first minutes.
7. **F2, phone-sized targets.** Half the audience; NN/g's numbers; the phone wall seen in 14d.
8. **F4, secret band combos.** The music's own surprise, with a big visual moment.
9. **F5, choose the next musician, as an experiment.** If it wins, P2 (Splash Band) is the next big build.
10. **F14 and P6, thumbnail, title and categories** before any Web Fit Test.

Just outside the ten: F13 (load), F12 (sound-off), F10 (welcome back, after a pass) and the P3 sibling, as a parallel hedge.

### 5.2 Rules for every cycle

**One build carries:**
- one exam change, which is a structural step or a set of fixes from the last read;
- at most one experiment, with two arms;
- one category, kept the same in every test.

**Reading:**
- **Playtests** (10 desktop and 10 phone recordings) are read for *why* players leave. As the owner insists, they are qualitative: read the data files first, then watch only the early leavers and anyone who leaves within 10 s of a set piece.
- **Fit tests** are read for the histogram, plus Game Events per experiment arm: `minute/1`, `minute/3`, `buy/...` and `first/...`.

**When to trust a result:**
- Trust an experiment only when it differs by at least 7 points at 3 minutes, or by at least 20 s on average.
- Use the second fit test of a day only to replicate a surprising result, never to try a second idea.

**The holidays:**
- From 21 Dec to 3 Jan Poki's traffic will include more children home from school. Compare arms within one test, not tests across the holidays.
- Every new version passes content moderation before it can be tested, and Poki's team worked Monday to Friday on our first upload. Upload before 23 Dec and from 4 Jan; use the holidays to build.

### 5.3 Week by week

| Week | Build and test | Pass marks and decisions |
|---|---|---|
| **1 (21 to 27 Dec)**: the Concert as the exam | Finish the Concert's remaining tasks (B4 to B7; B13 rewritten as F8). Add F1, S1, S5 and S10, with S2 as the first experiment (colour-first against today's opening). The owner plays 17a on his phone on 21 or 22 Dec; upload 17a; Inspector; 10 desktop and 10 phone playtests, read the same evening. Wednesday 23 Dec: fixes go in 17b, then fit test 1 (an exam carrying the colour experiment). | Playtests (Breakthrough section 11, stage B2): median at least 2:00; at least 3 of 10 per device past 3:00; at least 8 of 10 buy a musician; everyone who touches the game buys within 10 s; at most 1 of 10 leaves within 10 s of a set piece. Fit test 1: read the average, the 3-minute share and the colour arms. |
| **2 (28 Dec to 3 Jan)**: build during the holidays | Lane 1: F3 (surprise ladder), S6, S4 and S7. Lane 2: F4 (combos). Lane 3: F2, F12 and F9. Optional lane 4: a P3 sandbox prototype from the arsenal. Upload only if moderation is open; otherwise no tests. | If fit test 1 shows colour-first ahead by 7 points or more at 3 minutes, make it the default and plan P1. |
| **3 (4 to 10 Jan)**: surprises | Build 17c: the holiday work, with F3 as the experiment (the early ladder against B8's schedule). Monday playtests; Tuesday fit test 2; Wednesday read; Thursday fit test 3 only to replicate. | Did the early ladder raise `minute/3`? Did the middle of the histogram (2 to 4 minutes) move? |
| **4 (11 to 17 Jan)**: expression | Build 17d: F5 as the experiment (one picture against two), plus F6 and F7; fit test 4. In parallel, if built: P3 in its own P4D entry, with Inspector and playtests (it has its own two fit tests a day). | If two pictures win, P2 is the next build. Does the sibling hold players in its playtests? |
| **5 (18 to 24 Jan)**: the gate | 2:45 and 22% or better: tune the gaps between purchases in minutes 2 to 6 from the minute markers, add F13, then sit exam fit tests to pass. 2:15 to 2:45: build the P2 Splash Band layer (arrange, mute and solo, combo page), then a fit test. Under 2:15: stop tuning, compare with P3's fit test, and decide with the owner which game to carry. | Poki's bar: 3:00 average and 25% at 3 minutes. Internal marks: under-1-minute at most 35%; over-5-minutes at least 12%. |
| **6 (25 to 31 Jan)**: the store page | If the fit test passed: F14 thumbnails and animated thumbnail, P6 title and categories (the owner's choice), F15, F10 and F16, then request the Web Fit Test (3 to 7 days, cannot be stopped). If it did not pass: one more experiment cycle on the leading build. | Web Fit Test: fix the weakest of CTR, time on page and conversion with one focused change (Poki's rule). The aims: CTR at or above the category average, conversion at least 65%, time on page heading for 5 minutes. |

---

## 6. The boldest pivots, and the Web Fit Test's own work

These are what I would do if the decisions were mine alone.

### 6.1 Splash Band: the Concert, colour-first, with a band the player owns

**What.** The Never-Ending Concert, changed in five ways:
1. The world starts in full colour; grey is only something the villains do (P1).
2. The player picks which musician joins from two pictures (F5), and can drag any musician to another seat.
3. A long press on a musician mutes it or makes it solo, as Sprunki does.
4. Secret combos bring out a bandleader solo (F4), and a silhouette page fills as combos are found.
5. The band the player built is saved and plays as its own on the tour poster, the map reached from pause.

The title and categories then say it (P6): Music and Idle.

**Why.**
- Poki's longest family sessions are built on agency: Vortella's, Monkey Mart, the dress-ups.
- Sprunki shows that building a mix is the pleasure Poki players rate highest of all.
- Colour sells clicks and first impressions.
- Poki's Music shelf holds four games.
- Breakthrough section 2.3 showed the bar is decided by the players who stay ten minutes. Making something your own is what gives a stranger a reason to stay that long: the progress is *theirs*, not just bigger.

**Risks.**
- The owner is attached to the Dry Spell (it is his plan of record).
- Choice is harder for four-year-olds: keep it to two pictures with a default.
- The orchestra's line-up order must still make music: offer two seats of the same musical role.
- The Music shelf is small, not just open: Sprunki does not appear in this week's popular top 60.

**Cost.** About 6 helper-days on top of the Concert, in two steps: F4 and F5 as experiments, then the rest if they win.

### 6.2 Splash Sandbox: a sibling toy built from the arsenal

**What.** A separate Poki game from the same code and art: a water toy with no goal.
- A colourful stage full of instruments and the 138 painted visitors (gnomes, seagulls, laundry, crabs), which react to water: squeaks, wobbles, pops, colour splats and notes.
- Every soak throws coins, and coins buy the next of the 80 blasters, each with its own drawn projectile.
- No clock, no failure, no menus.
- One finger or the mouse aims; a tap blasts.

**Why.**
- Toys with an arsenal are Poki's hottest family-friendly shelf this autumn: TNT Sandbox (about 68k votes a month, Trending #10), Kick The Buddy (about 50k), Planet Destruction (about 39k), Slice Master (about 79k).
- The arsenal is our most expensive and least used asset: 80 painted blasters, about 40 drawn projectile styles, 9 trails and a slam reveal.
- Blumgi's experience over 12 Poki games is that "my simplest games, often the ones I made the fastest, make the most money".
- A second game in P4D gets its own two fit tests a day, which doubles what we learn per day.
- It answers a question we cannot answer today: can the blasters carry a game on their own?

**Risks.**
- It splits focus.
- Poki may decline titles that overlap in a crowded genre; ask whether a sibling from the same assets counts (Appendix B).
- It must stay clearly water and comedy; "blaster, never gun" stands.

**Cost and odds.** About 7 helper-days, built in a parallel lane in weeks 2 to 4. I would give it a 15 to 25% chance of passing a fit test. That is lower than the Concert's, but cheap, and it is a real hedge if the Concert's tail does not appear.

### 6.3 Two audiences, two doors: ask Poki about Poki Kids

**What.** Ask Poki whether a gentle edition belongs on [Poki Kids](https://kids.poki.com): no failure, no menus, no ads, the toy the owner's son loves.

**Why.**
- Poki Kids is curated, ad-free and kidSAFE and COPPA certified, and its current picks are much simpler than our game.
- The main game could then be tuned for Poki's actual audience: children from about six years old (5Rights) to adults (Common Sense rates Poki 14+), often playing with their own music on. My inference from this week's shelves (obby games, brainrot, dress-up) is that school-age children are a large part of it; Poki publishes no age split. It would no longer be held back by the four-year-old.

**Risks.** No public developer terms for Poki Kids were found. With no ads it is probably a flat licence fee, if anything.

**Cost.** 2 days for a build flag (no ads, gentle tuning) after Poki says yes. Free to ask.

### 6.4 The Web Fit Test needs its own work

The Player Fit Test measures only playtime. The Web Fit Test scores CTR, time on page and conversion to play (the share of visitors reaching the first `gameplayStart`) equally, against the averages of the categories it is shown in ([WFT](https://developers.poki.com/guide/web-fit-test)). Two of those three have nothing to do with the loop.

**The thumbnail: four concepts.** All follow Poki's rules: square, 628 px or more, full bleed, no text, no border, Granny in her default look, a dynamic pose, strong contrast, and nothing close to Poki's mint background (#83FFE7). All must read at the smallest tile size.

1. **The Splash.** Granny in her pink dress, mid-blast, leaning back from a chunky blaster. A thick Water Blue arc hits a trumpet, which bursts into gold coins and music notes. A warm sunset-orange background. One action, readable at 100 px.
2. **The band comes alive.** Granny at the bottom centre, spraying. Three animal bandleaders mid-play around the arc (the frog on flute, a bear on drums, a cat on trumpet), notes flying, everything saturated. It shows the promise: *your* band.
3. **The biggest blaster.** Granny holding a late-game blaster twice her size (the Macaron Blaster or the OMEGA SOAKER), a splash crashing into the foreground. This follows Poki's advice on the owner's earlier game, Snake Island: show a strong late-game character.
4. **Colour splash.** A single burst where the water turns a grey corner into colour. It is the most honest about the Dry Spell mechanic, but the grey half reads as muted at small sizes. Test it only if the Dry Spell stays as the opening.

**How to choose before the test.** Put each concept at 120 px and 240 px into a screenshot of Poki's grid between Monkey Mart, Sprunki and Kick The Buddy, and pick the one the eye lands on first. Check that it matches the game's first frame, because phones show it again before loading. Poki's developer support offers to help choose between versions during soft release.

**The animated thumbnail.** Required before global release ([thumbnail guide](https://developers.poki.com/guide/game-thumbnail)): five seconds, no sound. Water hits a quiet stage; one musician pops in, then another; colour floods outward; the whole band glows gold; coins rain down.

**The title.** "Granny Spin Splash" names the old verb (spin), not today's promise (a band). Poki gives no title advice. Its big titles are two or three plain words naming the subject or the verb: Monkey Mart, Tiny Fishing, Kick The Buddy, Slice Master, Drive Mad. Options:
- **"Granny's Splash Band"** keeps the character and states the promise (my choice if Granny stays in the title).
- **"Splash Band"** is two words, like Monkey Mart: what you do and what you build.
- "Granny Band", "Soak the Band" and "Granny Splash Concert" are weaker alternatives.

The owner renamed the game once already (7 Dec). This is his decision, best made before the Web Fit Test.

**Categories and tags.** Poki takes up to four suggested categories and may add or swap some. For the Concert I would suggest:
- **Music:** an open shelf whose strong games are only Sprunki and FNF.
- **Idle:** the loop. Note that management and simulation games average 10+ minutes, which may make Idle's time-on-page bar high.
- **Clicker.**
- **Animal:** the bandleaders.

Move the main genre away from Skill (S10). Keep Shooting and Gun games out, as the owner decided on 7 Dec.

**Time on page and conversion.** Time on page follows playtime, which is the fit-test work. Conversion follows load (F13) and the first input. The Concert's water flows before any input, so some visitors may watch without touching, and only those who touch count as converted. The bouncing ghost seat at 2 to 3 s is the invitation, and pointer movement over the game is a legitimate first input: Poki's docs describe gameplay starting when "the player starts interacting".

---

## Appendix A. Poki's shelves on 18 Dec 2026

- **Popular, top 40 in page order.** These are the 12 "Popular this week" games followed by the first 28 of the popular grid; Poki shows no ratings on this page.
  1. Chess Pro, Subway Surfers, Master Chess, Real Bus Driving, Slime Keyboard Escape, Tag, Drift Boss, Retro Bowl, Stickman Hook, Monkey Mart.
  2. Blocky Blast Puzzle, Level Devil, Speedway Racing, War The Knights, Liz World, Ramp Car Chase, Dino Simulator, Ragdoll Hit, Vortella's Dress Up, Don't Drop 'Em!.
  3. Country Balls World War, BlockRP, kingsclash.io, Sweet Bakery Cake Decoration, Drive Mad, Windlings, Stickman Battle, Planet Destruction, Phone CASE DIY, Blacktop Police Chase.
  4. Magic Battleground, Paper.io 2, Car Circle, Voxel Wreck, Dragon the Dragon, Slice Master, Soccer Skills Champions League, Blumgi Zoo, Soccer REAL, War of Sticks.

  The mix, by my rough classification (I did not check every title's genre): about 10 driving or vehicle games, about 9 battle, strategy or .io games, 4 skill or platform games, 4 dress-up or decoration games, about 5 tycoon, simulator or toy games, 4 sports games, 2 chess games and 1 puzzle game. No music game appears in the top 60.
- **New this week:** Jumpy Tower, Boba Please!, Brainrot Digger, Diva Bracelet Studio, Snake 2048, Critters Evolution, Dino Survivor, Sprint Bridge, Fashion Dress up, My Little Cafe Tycoon.
- **Trending labels seen on game pages:** Sweet Bakery Cake Decoration #5, My Little Cafe Tycoon #8, TNT Sandbox #10, Slice Master #13, Dino Simulator #16, Plonky #22, Kick The Buddy #28.
- **Idle, top 10** (Poki's shelf lists "150+ idle games"): Idle Breakout, Idle Spinner Factory Builder, Idle Mining Empire, Idle Lumber Inc, Idle Success, Dwerg, Game of Farmers, Kiwi Clicker, Ant Queen, Rise Of Fish King.
- **Clicker, top 10:** Spacebar Clicker, Kiwi Clicker, Duck Merge, Idle Ants, Cat Clicker RE, Honey Money, Smash It, Idle Success, Mukbang Food Club, Snack Fling.
- **Music, the whole shelf:** Friday Night Funkin' (4.4), Pink (4.3), Sprunki (4.7), Music Beat Rider (4.4). Searches for piano, tiles and rhythm found nothing else.
- **Poki Kids, first 12 of 30 "favorite picks":** Coloring Book, Sweety Memory, Creative Puzzle, Chu Choo Cake, Baby Race Galaxy, Funny Rescue Zookeeper, Funny Pet Rescue, Funny Rescue Gardener, Funny Rescue Carpenter, Unicorns Birthday Surprise, Ollie Goes to School, My Pet Clinic.
- **Not on Poki:** Cookie Clicker (its page returns 404), Fireboy and Watergirl (every page tried returns 404), Count Masters (Count Control Legends and Count War stand in), Draw Climber, any Piano Tiles game, and Incredibox.

## Appendix B. Questions to send Poki (S11)

1. Does the Player Fit Test draw its 500 players from the game's main genre or category? Which category did our nine tests use?
2. Is playtime counted while a player watches without giving any input? Does a `measure()` call or any SDK event keep the clock running? (The owner's notes say it stops 60 s after the last press or SDK event; I could not confirm this in Poki's public docs.)
3. What does the playtest option "Use Game Thumbnail" change? Are those players recruited through the thumbnail tile?
4. Could a gentle, ad-free edition be a candidate for Poki Kids, and on what terms?
5. Can an HTML5 or Phaser game save progress to Poki accounts, as Drive Mad, Stickman Hook and Obby Roads do?
6. Would a second game built from the same studio's assets (a water-blaster sandbox) count as portfolio overlap?
7. Is "at most one rewarded offer per place, tied to milestones" acceptable, or would it read as an internal ad limiter?
8. Is the Gamebar Display ad active for us, given that portrait play is supported?

---

## Sources

**Poki for Developers guide (read 18 Dec 2026):**
- [Engagement](https://developers.poki.com/guide/engagement)
- [Easy access and onboarding](https://developers.poki.com/guide/easy-access)
- [Player fit test](https://developers.poki.com/guide/player-fit-test)
- [Web fit test](https://developers.poki.com/guide/web-fit-test)
- [Reading results](https://developers.poki.com/guide/reading-results)
- [How testing works](https://developers.poki.com/guide/how-testing-works)
- [Playtesting](https://developers.poki.com/guide/playtesting)
- [Monetization tips](https://developers.poki.com/guide/monetization)
- [How monetization works](https://developers.poki.com/guide/how-monetization-works)
- [Requirements and quality](https://developers.poki.com/guide/requirements-quality)
- [SDK overview](https://developers.poki.com/guide/sdk-overview)
- [Game thumbnail](https://developers.poki.com/guide/game-thumbnail)
- [Content and player safety](https://developers.poki.com/guide/content-player-safety)
- [Revenue and deal types](https://developers.poki.com/guide/revenue-deal-types)
- [AUDS](https://developers.poki.com/guide/auds)

**Poki blog:**
- [Game Events](https://poki.com/blog/game-events-new-tool-for-understanding-your-players)
- [Higher success rates with playtests](https://poki.com/blog/higher-success-rates-with-playtests)
- [Vortella's Dress Up story](https://poki.com/blog/i-quit-my-job-to-make-a-dress-up-web-game-and-it-blew-up)
- [Cannon Clash loading](https://poki.com/blog/how-we-made-cannon-clash-load-fast-and-boosted-conversion)
- [What makes a high-quality browser game](https://poki.com/blog/what-makes-high-quality-browser-game)
- [Building web games in 2026](https://poki.com/blog/building-web-browser-games-2026)
- [State of Web Gaming 2026](https://poki.com/blog/state-of-web-gaming-report-2026)
- [2025 year in review](https://poki.com/blog/2025-at-poki-a-year-in-review)
- [Game Intelligence: car games](https://poki.com/blog/game-intelligence-car-games)
- Developer spotlights: [Mibbon](https://poki.com/blog/developer-spotlight-mibbon), [Graeme Borland](https://poki.com/blog/developer-spotlight-graeme-borland), [No Pressure Studios](https://poki.com/blog/developer-spotlight-no-pressure-studios), [GameTornado](https://poki.com/blog/developer-spotlight-gametornado), [Blumgi part 1](https://poki.com/blog/developer-spotlight-blumgi-games-part-1), [Blumgi part 2](https://poki.com/blog/developer-spotlight-blumgi-games-part-2)
- [Obby Roads launch](https://poki.com/blog/tall-teams-launches-obby-roads-poki)

**Poki shelves and pages (18 Dec 2026):**
- [Popular](https://poki.com/en/popular-games), [New](https://poki.com/en/new), [Music](https://poki.com/en/music), [Idle](https://poki.com/en/idle), [Clicker](https://poki.com/en/clicker), [Poki Kids](https://kids.poki.com)
- The game pages linked in section 1
- [Website rules](https://poki.com/en/privacy/our-website-rules)

**Developers and press:**
- Defold: [Good practices for web games on Poki](https://defold.com/2026/11/03/Good-practices-for-web-games-on-Poki/), [Monkey Mart is bananas](https://defold.com/2023/03/22/Monkey-Mart-is-bananas/)
- [PocketGamer.biz: inside Poki's vision](https://www.pocketgamer.biz/inside-pokis-vision-for-the-future-of-browser-gaming/)
- Subway Surfers on Poki: [PocketGamer.biz](https://www.pocketgamer.biz/poki-expands-sybo-partnership-to-bring-more-subway-surfers-titles-to-the-web), [GamesBeat](https://gamesbeat.com/poki-partners-with-sybo-to-bring-subway-surfers-titles-to-new-players/)
- [Smash Karts' 573 s (secondary)](https://www.digitalcitizen.life/tall-teams-smash-karts-reaches-573-second-average-playtime/)
- [Kuyi Mobile: getting published on Poki](https://kuyimobile.substack.com/p/my-game-production-process-and-how)
- [Incredibox press page](https://www.incredibox.com/info/press)

**Children:**
- NN/g: [children's physical development](https://www.nngroup.com/articles/children-ux-physical-development/), [children's websites usability](https://nngroup.com/articles/childrens-websites-usability-issues)
- [5Rights on Poki](https://5rightsfoundation.com/poki-a-case-study-in-service-redesignfor-children/)
- [Common Sense Media on Poki](https://www.commonsensemedia.org/website-reviews/poki)

**Ads and sound:**
- [CrazyGames ad monetisation guide](https://docs.crazygames.com/resources/ad-monetization-guide/)
- [Unity Mobile Growth and Monetization Report 2024](https://unity.com/en/resources/mobile-growth-monetization-report-2024)
- [Playgama on HTML5 eCPM](https://playgama.com/blog/business-faqs/what-ecpm-is-normal-for-html5-games/)
- [Azur Games on sound in hyper-casual games](https://azurgames.com/blog/how-comprehensive-sound-design-in-hyper-casual-games-influences-metrics), [Voxbooster on sound-off play (secondary)](https://voxbooster.com/blog/mobile-game-audio-off-play-rate-statistics-2026/)

**In-repo:** `reports/Breakthrough strategy.md`, `reports/Success plan 2026-12-18.md`, `reports/Video review 2026-12-18.md`, `reports/PFT 14d analysis.md`, `reports/Granny Spin Splash retention levers.md`, `research_notes/Granny Spin Splash retention levers/`, the dated paragraphs of `CLAUDE.md`, and the code in `src/systems/AdManager.ts`, `src/systems/autoAdvance.ts`, `src/ui/gunTrial.ts` and `src/scenes/concert/`.

**Could not verify:**
- Poki's playtime clock rules.
- How the Player Fit Test recruits players.
- Poki Kids' developer terms.
- A Poki age split.
- Revenue per play on Poki.
- Any Reddit thread (the search tool cannot reach reddit.com).
- The Success plan's "3 rewarded views a session at 30 to 40%" figure: the Playgama page it cites gives no rewarded numbers.
