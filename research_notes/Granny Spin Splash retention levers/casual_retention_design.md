# First-session retention and session length in hyper-casual, hybrid-casual and arcade games (as of 2026-12)

Scope note: about 17 searches and fetches. Public material on exact win rates, per-level churn and first-session funnels is thin; most publisher guidance is qualitative. Where no source was found this is said under Gaps. Evidence grade is marked: [DATA] published figure, [CASE] single case study, [PRACT] practitioner opinion, [ACAD] academic study, [INF] my inference.

## 1. Challenge and failure: level length, win/fail rates, difficulty curves, near-miss, "can a game nobody loses retain?"

### Takeaway
The best published number on win rate is one case study (Azur/Ural's Taxi Run): below 50% was too hard, 90% "removed the challenge and drove players away", and they settled on roughly 70-80% with D1 rising from 20-25% to about 40%. Publishers consistently say too-easy early levels cause retention problems, and Poki says "start easy, ramp gradually, avoid sudden walls". Nothing found supports a near-zero fail rate as a retention strategy.

### Cited Findings
- [CASE][DATA] Taxi Run (Azur Games / Ural Games): first prototype D1 about 20-25%, US CPI $0.64. Dense-traffic sections pushed win rate below 50%; "raising it to 90% removed the challenge and drove players away", so the team settled on roughly 70-80%. Final D1 about 40%, CPI about $0.21, average playtime 9-10 minutes. Lesson stated: "a very high win rate can be as harmful as a low one." — [PocketGamer.biz, How level design saved the game with a 20% R1](http://www.pocketgamer.biz/how-level-design-saved-the-game-with-a-20-r1/)
- [CASE] Same case: levels cut from long empty roads to scenery/terrain changes "within 10-15 seconds" of play; about 300 generated levels replaced by 20 hand-assembled ones built from about 100 unique blocks (about 3 per level), with colour, time of day and weather varied so reused blocks felt new; block order never repeated; players "sensitive to repetition, even small repeated turns between adjacent levels". A shield after three narrow escapes rewarded risk instead of adding difficulty and raised rewarded/interstitial engagement after failures. — same source
- [PRACT] GameAnalytics lists wrong level difficulty as a common hyper-casual mistake: early levels too hard deter the main audience, too easy "causes retention problems". — [GameAnalytics, hyper-casual common mistakes](https://www.gameanalytics.com/blog/hyper-casual-game-common-mistakes) (as summarised by search result; page not fetched)
- [PRACT] CrazyLabs: first level should teach without trying to make players fail; lowering a level's difficulty reduces average fails and lets more players pass through the funnel. — [CrazyLabs, level design in hyper casual](https://www.crazylabs.com/?p=15776) (via search snippet; fetch returned 403)
- [PRACT] Supersonic (Unity): level dropoff (share of users who fail to complete a given level) is "the most important metric" for level design; high dropoff often means players do not understand the objective. Case: Color Match players stalled on level 1 (over 500 seconds); cutting it from 3 colours to 2 reduced dropoff and improved retention. No win-rate or length benchmark given. — [Supersonic](https://supersonic.com/?p=81673)
- [PRACT] A Unity-interviewed publisher wants over 40% D1 (50% is strong), D7 is "almost a cherry on top", and "it's just about the initial 5 minute experience - that's the game". Hyper-casual should be instantly understandable with a low skill ceiling and no tutorials. — [Unity, How to make hyper-casual games, part 1](https://unity.com/en/resources/how-to-make-hyper-casual-games-part-1-designing)
- [DATA, 2019, old] GameAnalytics: hyper-casual D1 under 40% probably underperforming; top-quartile casual D1 about 35%, D7 11%+, D28 about 4%; hypercasual shooters best D7 at 17% and 45 min daily playtime. — [GameAnalytics](https://gameanalytics.com/?p=16441), [GameAnalytics H1 2019 summary, PocketGamer.biz](https://www.pocketgamer.biz/five-key-takeaways-gameanalytics-h1-2019-mobile-benchmark-report/)
- [PRACT, unverified] A LinkedIn post suggests targets of over 90% completion for levels 1-5 and over 55% session-2 return; single practitioner, treat as heuristic only. — [GameAnalytics-adjacent summary](https://gameanalytics.com/?p=16441)
- [PRACT] Poki's developer guide: "Start easy, ramp gradually, and avoid sudden walls"; stalling means a difficulty problem, drifting away "means it's time for a reward or a new challenge"; "games where the player can constantly perform an action outperform games with waiting and downtime"; loops of about 3 minutes perform best. — [Poki for Developers, Engagement](https://developers.poki.com/guide/engagement)
- [DATA, platform] CrazyGames says strong web games often reach 10-15% D1; Poki's June 2026 report says typical web gamers play 11-20 minute sessions across two to three titles. Web retention benchmarks differ from mobile ones. — [CrazyGames launch metrics](https://docs.crazygames.com/resources/basic-launch-metrics/), [Poki State of Web Gaming 2026](https://poki.com/blog/state-of-web-gaming-report-2026) (via search snippets)
- [ACAD/PRACT] Near-miss: a Conversation article by a design lecturer argues Vampire Survivors' runs that end just short of 30 minutes (or just short of a chest or unlock) produce a near-miss feeling that drives "one more run". The article does not give data. — [The Conversation](https://theconversation.com/vampire-survivors-how-developers-used-gambling-psychology-to-create-a-bafta-winning-game-203613)

### Inferences
- [INF] A fail rate under 2% on a game with no depth is far outside the 70-80% win-rate zone the only quantified case found. Near-misses and "almost" states cannot occur if the player cannot lose; the near-miss argument (Vampire Survivors) needs a goal that is frequently narrowly missed.
- [INF] A steady 25-30% leave-per-level from level 1 with no flattening is consistent with each level being an independent exit point carrying a roughly constant "no new reason to continue" hazard, rather than commitment building. Compare Taxi Run, where repetition between adjacent levels was a named churn cause.
- [INF] The user's loop (about 14 s, near-certain win, chained levels) matches Poki's "short loop / constant action" advice, but Poki's own diagnosis for "drifting away" is "reward or new challenge", which suggests the leave pattern is a challenge/variety problem rather than a difficulty wall.

### Gaps
- No published level-to-level churn curves or standard "level funnel shape" figures from Voodoo, SayGames, Homa, Kwalee, Rollic, Lion, Ketchapp or Azur were found. Homa Academy pages did not surface a difficulty-curve guide in search.
- No source on "optimal level length" in seconds beyond Poki's "about 3 minute loops" and the Taxi Run 10-15 s scenery-change cadence.
- Whether a game with a under-2% fail rate retains worse than one with 20-30% fail: no direct A/B evidence found; only the Taxi Run 90% result.
- Flow-theory sources (Csikszentmihalyi, GMTK) not retrieved in this pass.

## 2. Depth of the core verb: what keeps a verb interesting for minutes

### Takeaway
Analysts attribute the stickiness of survivor-likes and endless arcade games to (a) a verb with a decision layer on top of simple input (build assembly while the attack is automatic), (b) a visible skill gap between "easy to start" and "hard to master", and (c) fast restart. I found only informal or promotional sources for Stickman Hook, Helix Jump and Crossy Road, so those are weak evidence.

### Cited Findings
- [PRACT] Vampire Survivors: weapons fire automatically so attention goes to build assembly and positioning; build "usually comes together within a few minutes or not at all" and difficulty ramps fast; large roster (49 characters per one article) and free build resets support autonomy and mastery. — [Secret Sauce of Vampire Survivors](https://jboger.substack.com/p/the-secret-sauce-of-vampire-survivors), [The Conversation](https://theconversation.com/vampire-survivors-how-developers-used-gambling-psychology-to-create-a-bafta-winning-game-203613)
- [PRACT] Same Conversation piece claims pacing alternates dominating enemies with rising tension to hold flow, and that no run feels wasted because gold and achievements always accrue. (Author's interpretation; the creator reportedly says he has "no idea" why it succeeded.) — [The Conversation](https://theconversation.com/vampire-survivors-how-developers-used-gambling-psychology-to-create-a-bafta-winning-game-203613), [SI.com](https://videogames.si.com/news/vampire-survivors-success-reasons-unknown)
- [PRACT, low authority] Crossy Road described as "easy to learn, seemingly impossible to master", endless so you always feel you could go further, with fast restart and a character unlock system as a retention driver; Helix Jump credited with endless levels, instant feedback and restarts. — [TechRadar on Crossy Road](https://www.techradar.com/computing/websites-apps/crossy-road), [CrazyGames Helix Jump listing](https://crazygames.com/game/helix-jump)
- [PRACT] Unity-interviewed publisher says hyper-casual needs a low skill ceiling and no tutorial, i.e. hyper-casual deliberately limits depth; the same interview notes changing the game often did not move KPIs much. — [Unity](https://unity.com/en/resources/how-to-make-hyper-casual-games-part-1-designing)
- [PRACT] Taxi Run: rewarding risk (a shield after three narrow escapes) rather than only raising difficulty improved ad engagement after failures. — [PocketGamer.biz](http://www.pocketgamer.biz/how-level-design-saved-the-game-with-a-20-r1/)

### Inferences
- [INF] Common thread: either the player's input has a risk/reward or timing decision with a visible mastery gap (Crossy Road, Helix Jump), or auto-action leaves a decision layer elsewhere (Vampire Survivors build choices). A verb where auto-fire does the work and one tap adds power but has no cost, risk or timing window sits in neither category, which would explain exhaustion in about 30-60 s (to be tested, not proven by sources).
- [INF] "Juice versus substance": nothing retrieved quantifies juice's effect on retention; the sources that explain stickiness name decisions, restart speed and progression, not feedback polish.

### Gaps
- No design postmortems or GDC material on Stickman Hook, Helix Jump, Fruit Ninja, Angry Birds, Flappy Bird, Subway Surfers, Archero (verb), Brotato were retrieved for this pass. "Juice it or Lose it", GMTK and Koster were not fetched.
- No data on how skill ceiling relates to session length.

## 3. Hybrid-casual progression: Archero, Survivor.io, idle games; first session structure and the evidence on choices

### Takeaway
Archero and Survivor.io pair a simple one-finger auto-aim loop with roguelike "pick 1 of 3" choices each level-up and a drip-fed meta. Reported retention is far higher than hyper-casual norms (Archero D1 near 80% early, Survivor.io mid-40%), but the evidence that choices specifically drive longer sessions is inferential, not A/B tested.

### Cited Findings
- [DATA, secondary] Survivor.io D1 in the mid-40% range; Archero's early D1 "unusually high, near 80%"; Survivor.io D30 lower than Archero's about 10%. — [Naavik, Survivor.io in Archero's footsteps](https://naavik.co/deep-dives/survivorio-archeros-footsteps/)
- [PRACT] Survivor.io: one-finger controls with auto-aim, abilities ramp fast; players can reach a strong setup "within the first couple of sessions"; normal round up to 15 minutes, boss every 5 minutes; six passive and six active temporary abilities; Archero runs were much shorter (grinding an old dungeon took a few minutes). Naavik warns "dungeon #10 will feel similar to dungeon #1" because the core does not scale enough. — [Naavik](https://naavik.co/deep-dives/survivorio-archeros-footsteps/)
- [PRACT] Archero: pick one of three skills at run start and each level-up; skills stack and reset per run; special encounters (angels, devils, lucky wheel); reels spin and slow to build anticipation; permanent talents are randomly picked by a slowing cursor; loot boxes with rarities. Article's claim: anticipation of variable rewards keeps players engaged. No numbers. — [Gamerefinery, Archero excels in engagement](https://gamerefinery.com/archero-excels-in-engagement-by-creating-an-anticipation-for-rewards)
- [PRACT] Deconstructor of Fun frames Archero as a hyper-casual core loop for retention with a simplified ARPG meta for monetization; GameAnalytics calls it a template for hybrid-casual. — [Deconstructor of Fun, Archero](https://www.deconstructoroffun.com/blog/2019/8/9/why-archero-banked-25m-but-leaves-25m-hanging-hlx9n)
- [PRACT] A summary of hybrid-casual practice recommends sessions of about 30-90 seconds with a mid-core meta added for depth and LTV (LinkedIn guide, weak source). — via search result, [LinkedIn guide](https://ua.linkedin.com/in/neytron)
- [PRACT] Archero and Survivor.io use slow drip-feed unlocking with greyed-out features until players learn the game (analyst commentary). — via search result summary of [Mobile Gamer, Habby design secrets](https://mobilegamer.biz/the-design-secrets-powering-habbys-hit-machine/) (not fetched)
- [PRACT] Idle games / Monkey Mart: fan guides describe stages (first minutes learn basics and stock first shelf, a first helper around minutes 5-15, expansion 15-60), six marts as stages. Low authority. — [Monkey Mart guide](https://dev.to/trn_thng_d1787f1dcb7f8b/how-to-play-monkey-mart-beginner-walkthrough-first-30-minutes-50k8)
- [PRACT] Poki: "about an hour of content is usually the right scope" and sprawling mobile-style progression rarely works on web. — [Poki for Developers](https://developers.poki.com/guide/engagement)

### Inferences
- [INF] Archero/Survivor.io give the player a decision each level-up and a build identity that persists through the run; the user's game hands over blasters automatically, which removes the choice (it is a reward, not a decision). This is the clearest structural difference visible in the sources.
- [INF] Survivor.io's 15-minute runs and Archero's multi-room runs imply a much longer commitment unit than a 14 s level; "investment cost of leaving" comes from a build in progress and a chapter bar, neither of which the user's chained levels have.

### Gaps
- No published first-session run lengths, funnel steps or chest/boss cadences for Archero, Survivor.io, Mob Control, Mighty Party, Cookie Clicker, AdVenture Capitalist or Idle Miner; no A/B result that pick-1-of-3 increases session length.
- Mob Control searched: nothing found.
- Evidence on "investment mechanics" raising leave cost: none beyond the general endowed-progress literature (section 5).

## 4. Variety and pacing in the first five minutes

### Takeaway
Little hard data; the best-sourced points are Taxi Run's rule of changing the scenery/challenge every 10-15 s and avoiding visible repetition, Poki's "make the first minutes brilliant", and Naavik's warning that a core which does not change across chapters feels the same at level 10 as level 1.

### Cited Findings
- [CASE] Taxi Run: environment changed abruptly every 10-15 s so the player turned/jumped/crossed terrain; reused blocks were disguised; repetition in adjacent levels hurt; "content volume matters: the game needed continual new content". — [PocketGamer.biz](http://www.pocketgamer.biz/how-level-design-saved-the-game-with-a-20-r1/)
- [PRACT] Supersonic: second tutorial level introduces a specific feature (for example a multiplier gate), i.e. new mechanics introduced early as discrete steps. — [Supersonic](https://supersonic.com/?p=81673)
- [PRACT] Naavik on Survivor.io: boss every 5 minutes inside a run; criticism that dungeon 10 feels like dungeon 1. — [Naavik](https://naavik.co/deep-dives/survivorio-archeros-footsteps/)
- [PRACT] Poki: "make the first minutes brilliant before making the tenth hour deep"; "about an hour of content" scope. — [Poki](https://developers.poki.com/guide/engagement)

### Inferences
- [INF] New worlds that are re-skins with the same verb correspond to the "content treadmill" criticism (Naavik's dungeon 10 = dungeon 1) and Taxi Run's repetition finding; changes of backdrop and band without a change in what the player must do may not count as variety to the player.

### Gaps
- No quantified recommendations on how often to insert bonus/boss/set-piece levels (the usual "every 5th level boss" rule was not found in a citable source), nor "content treadmill vs systemic depth" authoritative essay.

## 5. Reward psychology: what works and what backfires

### Takeaway
Endowed progress and goal-gradient effects are well-established in lab/loyalty-card research (car wash card: 34% vs 19% completion), but game-specific retention evidence is thin. Reward anticipation and variable reward are widely asserted by practitioners (Archero) without numbers. No source retrieved on over-rewarding backfire.

### Cited Findings
- [ACAD] Nunes and Dreze (2006): car-wash cards with 2 free stamps on a 10-stamp card were redeemed 34% of the time versus 19% for an 8-stamp blank card; endowed customers also returned sooner. — [Game Developer summary](https://gamedeveloper.com/game-platforms/the-psychology-of-games-the-endowed-progress-effect-and-game-quests); [USC paper](https://msbfile03.usc.edu/digitalmeasures/jnunes/intellcont/Endowed%20Progress%20Effect-1.pdf)
- [ACAD] Kivetz, Urminsky and Zheng (2006): the goal-gradient effect (effort rises near the goal) holds in reward programs, and illusory progress accelerates goal achievement and retention; not explained by sunk cost. — [Columbia Business School](https://business.columbia.edu/insights/chazen-global-insights/goal-gradient-hypothesis-resurrected-purchase-acceleration)
- [ACAD, game-specific] "Drawing goals nearer" (online game usage) suggests persuading players that challenging goals are achievable soon; effect sizes not confirmed. — [PolyU Research](https://research.polyu.edu.hk/en/publications/drawing-goals-nearer-using-the-goal-gradient-perspective-to-incre/)
- [PRACT] Archero: anticipation (reels, wheels, slowing cursors) of variable rewards cited as the engagement driver. — [Gamerefinery](https://gamerefinery.com/archero-excels-in-engagement-by-creating-an-anticipation-for-rewards)
- [PRACT] Poki: celebrate milestones, pair short- and long-term goals (Stickman Hook offers a new character at each level end). — [Poki](https://developers.poki.com/guide/engagement)
- [PRACT] Vampire Survivors: multi-layer progression so "no run ever feels wasted". — [The Conversation](https://theconversation.com/vampire-survivors-how-developers-used-gambling-psychology-to-create-a-bafta-winning-game-203613)

### Inferences
- [INF] The user's automatic blaster hand-over and plates showing the next prize use goal-gradient/endowed-progress ideas, but if the reward arrives without a decision or a risk, it lacks the anticipation/variability that Archero's sources credit; and in a 14 s level, goal-gradient distance (levels to next world) may be too long relative to the 25-30% per-level hazard.
- [INF] Whether more frequent or bigger rewards help is unknown; no source on rewards-without-effort or number inflation was retrieved.

### Gaps
- Loss aversion, streaks, variable-ratio and collection/set-completion in games: no citable game-retention data retrieved. Over-rewarding/number inflation backfire: not found.

## 6. Session-extension patterns in web/mobile arcade games

### Takeaway
Findings are limited to fast restart, unlock-per-level character goals (Stickman Hook), and rewarded ads after failure.

### Cited Findings
- [PRACT] Fast restart after failure produces "just one more try" in Crossy Road (low-authority fan analysis); character unlock system cited as driver. — [TechRadar](https://www.techradar.com/computing/websites-apps/crossy-road)
- [CASE] Taxi Run's shield after narrow escapes increased rewarded-ad and interstitial engagement after failures; passenger-boarding on every level was tiring and removing it performed better. — [PocketGamer.biz](http://www.pocketgamer.biz/how-level-design-saved-the-game-with-a-20-r1/)
- [PRACT] Poki: Stickman Hook example of a new character at every level end. — [Poki](https://developers.poki.com/guide/engagement)

### Inferences
- [INF] Revive-for-ad, daily goals, leaderboards and ghost rivals all require a fail state or a score to beat; a game with under 2% fails has no natural place for revive, and no sourced alternative was found.

### Gaps
- No data on revive-for-ad, daily goals, leaderboards, ghost rivals or bot races.

## 7. Why players quit in the first minute while succeeding

### Takeaway
Retrieved evidence points to three causes: not understanding the goal (Supersonic), repetition and filler (Taxi Run), and no new reason to continue (Poki's "drifting away"). I found no study dedicated to quitting-while-winning.

### Cited Findings
- [PRACT] Players leave when they do not understand how to play or what the objective is. — [Supersonic](https://supersonic.com/?p=81673)
- [CASE] Repetition between adjacent levels and long empty stretches drove churn; making win rate 90% drove players away. — [PocketGamer.biz](http://www.pocketgamer.biz/how-level-design-saved-the-game-with-a-20-r1/)
- [PRACT] Poki: drifting away means it is time for a reward or a new challenge; web players have shorter sessions and return less, so the first session is the one that counts; long unlock systems, complex menus and long intros are common web problems. — [Poki](https://developers.poki.com/guide/engagement), [Defold Poki best practices](https://defold.com/extension-poki-sdk/best-practices)
- [PRACT] Unity publisher: iteration often did not move KPIs much; weak concepts are cut rather than polished. — [Unity](https://unity.com/en/resources/how-to-make-hyper-casual-games-part-1-designing)

### Inferences
- [INF] The pattern "constant hazard, no commitment effect" fits a game where each level is a closed, repeatable unit with no accumulating state the player cares about (build, streak, score, rival). Candidate levers consistent with the sources: introduce a decision or risk per level; make win rate in the 70-80% band for a meaningful share of levels (so near-misses exist); vary the verb, not only the backdrop, every 10-15 s of play; give a visible short-horizon goal (a bar that fills in 2-3 levels) and a build that persists. These are hypotheses to test, not source-backed prescriptions.

### Gaps
- No analytics-based study of quit reasons for winning players; no published first-minute funnel from any named publisher.
