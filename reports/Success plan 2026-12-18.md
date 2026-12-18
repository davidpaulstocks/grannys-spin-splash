# What has to change for Granny Spin Splash to succeed on Poki (2026-12-18)

Built from: nine Player Fit Tests (8 Dec to 15 Dec), Game Events for 14d and 15c split by device, 40+ playtest recordings (data files for all, video frames for the early leavers), the 15c fit test and Poki's own published guidance.

## 1. The verdict in four numbers
- **Nine fit tests, nine fails, no trend.** Average playtime 1m 23s to 1m 35s every time; 8% to 11% of players reach 3 minutes (bar: 3 minutes average and 25% at 3 minutes or more). 15c: 1m 28s, about 10%. Barrel view, helpers, hit chains, a thumb stick, a climax, jeopardy, 25 worlds and eight rewritten economies moved it by about two points. **More content and more tuning will not pass this test; something structural is wrong in the first minute.**
- **About half of players are gone inside one minute** (51% under 1 min, 31% 1-2 min, 10% 2-3 min, 10% over 3). Poki's own guidance: if fewer than half pass the first minute, "the onboarding isn't good enough or the game isn't fun" ([Poki developer spotlight](https://poki.com/blog/developer-spotlight-blumgi-games-part-1); [Poki player fit docs](https://sdk.poki.com/player-fit)).
- **The game is deeper than anyone sees.** In 15c: 86% start the first act, ~55% win the Garden, 30-36% start the Kitchen, 13% the Workshop, 2% beyond. **Twenty-five worlds, 80 blasters and 138 visitors are built; about three worlds are ever seen.** Every hour spent on worlds, music and art past the third place today earns nothing in this test.
- **Monetisation cannot start until sessions pass 3 minutes.** Rewarded video is Poki's main revenue source ([Poki monetisation guide](https://developers.poki.com/guide/monetization)); web games average about 3 rewarded views a session at 30-40% of players clicking one (vendor-reported, [Playgama](https://playgama.com/blog/?p=13664)). With a 1m 28s average and almost nobody failing or finishing two places, this game shows a player almost no ads. Revenue = plays x minutes x ad slots; today all three are low.

## 2. What the recordings show (video, not just logs)
1. **A fifth of desktop newcomers never fire.** In 15c desktop, two of nine (86ad 82 s, e7af 55 s) stood in the first show with the hint hand hopping between instruments, **zero coins, empty stars**, while the water bar (the clock) drained to red. Since 14 Dec water flows only on the trigger (mouse button, Space or the FIRE button); a newcomer who only moves the mouse, which is what every earlier version taught them, gets nothing and has no idea why. Earlier batches (12-07) already showed "pressed start, never moved"; auto-fire hid it for a week and removing it brought it back.
2. **On a phone the first coin takes 16 to 19 seconds** (ffcc): a stick on the left, FIRE on the right, a pause button, a count of the instruments, and a sketch-grey wall that does not look like a toy. They played correctly and left at 25 s on the verge of the first reward.
3. **Players leave in the seams** (all batches): after the first leader is freed (4 of 9 desktop, 3 of 9 phones left within 40 s), on the map, in the climax. The 08f automatic hand-over kept 56% going to the second place; the map that waits for a press keeps about 33%.
4. **Phones are harder from the Kitchen on** (Kitchen show 42% completed against 72% on desktop on 14d; 15c shows 46% overall), and a **WebKit frame error** (`this.data.drawImage` null) appeared as Sir Blowdry arrived on one phone.

## 3. Diagnosis
The game asks a stranger to learn a verb (hold a trigger), a goal (spin the instruments), a currency, a map, bandleaders and blasters, in a **30 to 45 second loop that ends in a decision screen**. The first reward lands after 5 to 20 seconds, then a climax of 8 to 15 seconds, then a pause, then the same loop. Nothing grows inside a minute: the third show feels like the first. The players who do reach the Kitchen and buy a blaster stay for 2 to 4 minutes (best 253 s), so **the loop works for the few who get through; the funnel to it is broken and the middle has no escalation.**

## 4. What to change, in order
**A. Fix the first 20 seconds (small, near-certain, do first).**
- **Water flows by itself for a first-time player** until they have pressed FIRE once; the trigger becomes the way to *burst* (pressure, MAX), not the way to start. Also start the first show with one instrument already humming at half speed and the first coin inside 3 seconds, on every device.
- On a phone the first show has no stick: finger down aims and fires where it lands (the stick appears from the second place).
- Hide the pause button, instrument counts and the FIRE ring in show one; show them as they are needed.
- Measure it: add `first/press`, `first/coin` (time since GO) and `first/act1` events and read them in Game Events.
- Expected effect: under-1-minute bucket from 51% toward 35%. Cheap, and it also fixes a fifth of desktop players outright.

**B. One continuous run for the first three minutes (medium, the biggest lever on the 2-3 to 3+ step).**
- Chain the first three places automatically (a road trip: the end card is one second, the road scrolls, the next place begins; a thin progress bar across the top shows "place 2 of 3") and show the map only after the third place or after a failure. The data supports it: automatic hand-over kept 56% to the second place against 33% with a press-to-continue map.
- Make each show escalate inside itself: the band seats arrive faster and the groove multiplier builds visibly across the three acts so minute 2 feels bigger than minute 1.
- Let the **spend moment come during play**, not after it: a coin counter that fills a blaster bar at the top, a mid-show "NEW BLASTER" pop (already built in the earlier gig version, and the one thing the 7-year-old loved: "new guns quite frequently").

**C. Add an engagement loop that survives a minute (bigger, decide before building).** The reference games that hold Poki players for 5 to 10 minutes (idle and "active idle" games, Stickman Hook-style character unlocks) have a loop where **every 20 to 30 seconds the player spends something and gets visibly stronger**. We have the pieces (coins, blasters, rescued bandleaders as helpers) but spending is a rare event on a map. Build a **between-acts upgrade pick** (three cards: a stronger jet, a new helper, a bigger groove) inside every show from the first, so that the player makes about 6 meaningful choices in 3 minutes.

**D. Ad design that earns without costing the minute (after A and B).**
- Rewarded (clapperboard icon, never green; the standard button beside it): (1) **x2 the climax shower** right as the gold coins fall (earned, unlike the removed "double coins"), (2) **a free blaster** from the map's offer, (3) the existing Encore. Target 1 to 2 offers a minute at natural breaks, never mid-show.
- Commercial breaks: one every second show after minute 2 (Poki paces them itself), only on an automatic hand-over, never in the first 90 seconds.
- Do this **after** sessions pass 3 minutes; ads placed on a 90-second session just shorten it.

**E. Stop building breadth.** No new worlds, blasters, scores or art until a fit test passes. Everything past place 3 is a long-term retention asset that can wait for a game that has players.

**F. Reliability.** Find the WebKit `drawImage` error (boss's baked cone or the colour-bloom render textures), cut the 5-9% who leave on load (first download 3.2 MB; show a first-frame image and Granny at once), and keep the touch ease if the Kitchen does not clear on phones.

## 5. How to test it (Poki allows two fit tests a day; use them as exams, not as feedback)
1. Build A, run a playtest of ten desktop and ten phone recordings; the pass mark is "every recording gets a first coin inside 5 s of pressing anything" and "under 20% leave in the first minute". No fit test.
2. Add B and C; playtest again; pass mark: a median recording past 2 minutes.
3. Only then a fit test, with D in.

## 6. Honest odds
A alone is certain to help and will not by itself reach 25% at 3 minutes. A + B + C is a credible path to 15-20%, and D is what turns that into revenue; reaching the bar likely needs C to work as an actual loop, which is the one part I cannot predict without building a prototype. Poki also scores thumbnail click-through, which no test has measured yet (the square thumbnail uploaded 12-07 has never been compared).
