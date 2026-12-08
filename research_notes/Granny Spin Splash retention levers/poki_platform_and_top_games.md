# Poki platform guidance and top games: holding players past three minutes

Scope note: ~17 tool calls. Poki primary pages were read; the top-games section (Q4) is thin because the research tools returned almost no per-game gameplay breakdowns. Everything below is labelled as Poki-stated, developer-reported, or inference. Pages carry 2026 dates on poki.com/blog.

## What Poki's developer guide says about engagement, playtime and the fit tests

### Takeaway
Poki says the first session is what counts, loops of about 3 minutes work best, players should always have something to do, and "drifting away" means they need a reward or new challenge, not an easier game. The Player Fit Test bar is average >3 min and >=25% of plays over 3 min; stronger games average 5+ min.

### Cited Findings
- "The first session is the one that counts"; web players have shorter sessions and return less than mobile players. "Make the first minutes brilliant before making the tenth hour deep." — [Poki engagement guide](https://developers.poki.com/guide/engagement)
- Benchmarks: loops of about 3 minutes perform best; about one hour of content is usually the right scope; sprawling mobile-style progression rarely translates to web. — [Poki engagement guide](https://developers.poki.com/guide/engagement)
- Ideas that work: congratulate at every milestone (Puffy Cat victory screen cited); short- and long-term goals, e.g. "Stickman Hook offers a new character at the end of every level"; gradual difficulty (Level Devil is hard but introduces new mechanics step by step); "games where players can constantly act outperform games with waiting and downtime." — [Poki engagement guide](https://developers.poki.com/guide/engagement)
- Reading recordings: "Stuck means a difficulty problem, while drifting away means it's time for a reward or a new challenge." — [Poki engagement guide](https://developers.poki.com/guide/engagement)
- Player Fit Test: 500 Poki players, ~5 hours, max 2 tests/day, needs 10 playtest recordings watched (the older sdk page said 5; a third-party review says 10) and a thumbnail. Healthy result: average playtime above 3 min and at least 25% of plays over 3 min. Stronger games average 5+ min (10+ for management/simulation). — [Poki Player Fit Test](https://developers.poki.com/guide/player-fit-test); older figure [search summary of sdk.poki.com](https://sdk.poki.com/playtesting)
- Reading the histogram (bins 0-1, 1-2 ... 5m+): "Most plays in the first two bins" = leaving early; check onboarding, control clarity, goal clarity, slow starts, load time. "Peak in the middle bins" = interested but losing interest; check content depth and whether the core mechanic sustains longer sessions. Two versions can be compared side by side; more playtest recordings can be requested between fit tests. — [Poki Player Fit Test](https://developers.poki.com/guide/player-fit-test)
- Web Fit Test: ~10,000 players over 3-5 days on real category pages. Three equally weighted metrics scored 0-5 vs category average (3 = at or above average): click-through rate, average time on page, conversion to play (share reaching first `gameplayStart()`). Example category averages given: 1.5% CTR, 4 min on page, 70% C2P. No numeric overall pass mark published. Pass triggers final review; no guarantee of release. — [Poki Web Fit Test](https://developers.poki.com/guide/web-fit-test)
- Load time/conversion: Stickman Hook 40 MB WebGL port had 29.5 s median load and 50% play conversion; a 6 MB HTML5 build gave 3.7 s and 72% conversion (article credits ~22% more plays). Brighter, colourful art "tends to garner more average plays"; unpolished visuals hurt clicks. — [Poki blog, what makes a high-quality browser game](https://poki.com/blog/what-makes-high-quality-browser-game)
- Poki (Erik, 2026): web players "behave more like TikTok viewers than Steam users"; if the first couple of seconds are not interesting they click another game; text tutorials fail; roughly a couple of percent of players lost per extra MB. Example: show powerful abilities ~10 s before taking them away. — [Poki blog, building web games 2026](https://poki.com/blog/building-web-browser-games-2026)
- Poki mainly uses rewarded video, opt-in for extra lives/currency; forced ads "frustrate and cause the player to drop a game". — [Poki blog, high-quality game](https://poki.com/blog/what-makes-high-quality-browser-game)
- Game Events tool (2026): `measure()` with category/item/action (`level 5 start/complete/fail`), funnels. Case studies: Satisbox lost >15% in levels 1-2; reordering mini-games raised average session from 4:50 to 5:43, then 6:23. Stickman Fury drop spikes after stage 56 were a bug (levels repeating mirrored), not difficulty. — [Poki Game Events blog](https://poki.com/blog/game-events-new-tool-for-understanding-your-players)

### Inferences
- The user's drop-off (25-30% per level, almost no failures) is a "drifting away" signal per Poki's own diagnostic, so Poki's prescribed fix is reward or new challenge, not difficulty tuning.
- With 14 s levels, the 3-min mark equals ~13 levels; Poki's "~3-minute loop" benchmark suggests a visible mid-term unit (e.g. a world/set of levels) near that length may matter more than the 14 s unit.
- The Game Events funnel (`level start/complete`) is the tool to locate which level index loses people; a Satisbox-style reorder of early content is a proven, cheap lever.

### Gaps
- Poki's monetisation, rewarded-ads and mobile guide pages were not read (one URL 404'd); no ad-timing numbers obtained.
- No numeric Web Fit pass threshold published.

## What Poki staff and developers say separates passing games

### Takeaway
Poki-affiliated developers stress instant fun, extreme simplicity, one-button zap-style play, surprises and rewards over difficulty, and fixing playtest-visible friction (one fix lifted engagement 2 to 10 min).

### Cited Findings
- Blumgi Games (Poki developer spotlight, 2026): "Onboarding is the hardest part of web gaming"; "On Poki, complexity is a 'no-go'"; simplest games earn most; one-button game suits an audience that likes to "zap" through games; if fewer than half get past the first minute in a 500-player test, onboarding or fun needs work (paraphrase). — [Blumgi part 1](https://poki.com/blog/developer-spotlight-blumgi-games-part-1)
- Blumgi part 2: build on "surprises and rewards rather than just difficulty"; wants players to wonder "What is the next surprise?"; keep challenge mainstream since "challenge filters players"; Stickman Hook sessions last "a very long time" (developer view, tied to player self-expression); player split now roughly 50/50 mobile/desktop; some young players struggle with a mouse as they grew up on tablets. — [Blumgi part 2](https://poki.com/blog/developer-spotlight-blumgi-games-part-2)
- OnRush Studio (playtests article, Mar 2024): recordings showed players leaving abruptly because aiming moved the mouse outside the game and they clicked other thumbnails; mouse-lock raised average engagement from 2 to 10 minutes "almost overnight". They change one metric per version. — [Poki: higher success rates with playtests](https://poki.com/blog/higher-success-rates-with-playtests)
- Poki Game Intelligence (car games, 2025-26 US data): Smash Karts averages 573 s per play vs category average ~332 s (derived); Drive Mad is 23.2% of car-game plays; Poki Score weighs session length and return visits. Fancade (Drive Mad): "Failing is part of the fun, and quick restarts make it easy to try again." — [Poki Game Intelligence: car games](https://poki.com/blog/game-intelligence-car-games); Smash Karts 3-minute matches per [search summary](https://www.digitalcitizen.life/tall-teams-smash-karts-reaches-573-second-average-playtime/) (page itself returned 403)
- Poki guidance: portrait is required and tested; asking players to rotate hurts conversion. — [Poki blog 2026](https://poki.com/blog/building-web-browser-games-2026)

### Inferences
- Several stated causes of early exit are non-design ones (stray clicks to other thumbnails, load time, unclear controls); with 25-30% leaving every level, recordings should be checked for pointer-leaves-canvas and similar before redesign.
- "Surprises and rewards" (Blumgi) fits the user's blaster/world hand-overs but implies variety per level; sameness for 14 s levels may read as no new challenge.

### Gaps
- No post-mortem found of a game that failed then passed the Player Fit Test with specifics beyond OnRush and Satisbox. No Deconstructor of Fun / Mobile Dev Memo / GDC Poki talk content found. No retention (D1) figures from Poki found.

## Poki audience 2024-2026

### Takeaway
Poki has 100M+ monthly players and a broad, increasingly mobile audience; typical web gamer sessions are 11-20 minutes across 2-3 titles, mostly at home relaxing. Poki publishes no age breakdown that I could find.

### Cited Findings
- Poki reports 100M+ monthly players in 2026 (10M in 2020); 625M players in 2025. — [State of Web Gaming Report 2026](https://poki.com/blog/state-of-web-gaming-report-2026); [2025 year in review via search](https://poki.com/blog/2025-at-poki-a-year-in-review)
- Survey (US and UK, 2,000 weekly web gamers, May 2026): most common session 11-20 min; plays 2-3 titles per session; 37% play multiple times a day; 80% play at home relaxing, 34% during short breaks, 22% commuting, 15% at school/work; 34% multitask with music/shows/social, 44% of those give the game primary attention; 46% quit a mobile game for load time. — [State of Web Gaming Report 2026](https://poki.com/blog/state-of-web-gaming-report-2026)
- Mobile share: Blumgi says roughly 50/50 mobile/desktop (developer view, above). A secondary site claims 65% mobile (unverified): [Pulse.bot](https://www.pulse.bot/consumer-tech/news/browser-gaming-is-heading-toward-3-billion-here-is-why-it-is-being-taken-seriously-76ac792e-a131-49db-b337-54232c57e6bf/)
- WebGPU-capable devices ~68% of Poki players (June 2026). — [Poki blog 2026](https://poki.com/blog/building-web-browser-games-2026)

### Inferences
- A 2-3 title/11-20 min session norm means a player who leaves after 90 s is leaving for another game, not ending a session; the game competes within that session.

### Gaps
- No Poki age bands, country split, school/Chromebook share found. Survey is US/UK adults-oriented; a 4-8 audience is not covered.

## Top Poki games' first minutes (Stickman Hook, Drive Mad, Subway Surfers, Monkey Mart, Level Devil, Smash Karts, Blumgi, idle, music)

### Takeaway
I could verify little per-game structure; only Monkey Mart, Stickman Hook, Drive Mad, Level Devil and Smash Karts have fragments from Poki or developer sources.

### Cited Findings
- Stickman Hook: a new character offered at the end of every level (Poki-stated). Developer says creative freedom drives long sessions. — [engagement guide](https://developers.poki.com/guide/engagement); [Blumgi part 2](https://poki.com/blog/developer-spotlight-blumgi-games-part-2)
- Drive Mad: first levels teach the core loop so harder levels feel manageable; transparent left/right arrows show controls; quick restarts. — [Poki blog](https://poki.com/blog/what-makes-high-quality-browser-game); [car games report](https://poki.com/blog/game-intelligence-car-games)
- Level Devil: hard but ramps with new mechanics introduced over time. — [engagement guide](https://developers.poki.com/guide/engagement)
- Smash Karts: 3-minute matches, longest average play in car category (573 s), credited to years of updates and community (Poki suggestion). — [car games report](https://poki.com/blog/game-intelligence-car-games)
- Monkey Mart (developer post, 2023): aim for players to "get into the game" within the first 5-10 minutes; first store in about 20-25 minutes; ad reward speeds it up; balanced via "playtime per mart". — [Defold blog](https://defold.com/2023/03/22/Monkey-Mart-is-bananas/)

### Inferences
- Common thread across what was found: an explicit next unlock visible at every step, quick retry, and ramping new mechanics rather than longer levels.

### Gaps
- Not found: Subway Surfers web, Blumgi games' specific loops, an idle/clicker, any rhythm/music game on Poki; level durations, fail rates, first-ad timing for any named game. Recommend direct gameplay observation if these matter.
