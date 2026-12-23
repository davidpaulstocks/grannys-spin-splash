# Poki desktop playtest of the Carnival, 2026-12-23 (build 23a)

Version `572e37d2-f2ce-41b4-9206-a958e725ac22` (`granny-spin-splash-poki-2026-12-23a.zip`), ten desktop recordings (the same 640x360 frame Poki uses; two players resized their window), started about 10:20 UTC, all ten present on the Playtests page at 11:43 (dated 10:41 to 11:03, plus the longest one at 11:43; ids below). Read from each recording's data file (`<id>.json`) and from 20 frames of each video tiled into one sheet (the longest player in three sheets). Qualitative reading only; times are for orientation. No `console.error` in any of the ten; frame rate lines 57-60 on the one sample checked (desktop). Limit: sheets show 20 moments each, and I cannot hear anything or see the pointer except as a cursor in the video, so how each player clicked is inferred from what the sling and bombs did.

## Per-player timeline

| # | id | Video | What happened |
|---|----|-------|---------------|
| 0 | 441d6189 | 157 s | Cream blank and empty garden for about 4 s, cold open (scarecrow "Baron Crow-Bar" with the cage) at 0 on the clock, first waves with chains at 4 s, caged singer with gold ring and a yellow hint glove from about 19 s, launcher turns pink after the first padlock (prize 1, 48 s), toucan/pirate/cat formations, boss pumpkin scarecrow with health bar from 66 s, **won the boss and the garden at about 84 s** (no win moment visible in the 80-88 s frames: a splash fountain at 80 s, then the Kitchen at 88 s), then played the Kitchen (cook, crabs, chickens, pink guitarists, hearts shown) with a gold-ring "lock" cue; left as the Kitchen's boss red-flash warning arrived at 154-157 s. The only player to meet a boss or leave a world. |
| 1 | cff2234a | 5 s | Left on the loading screen: cream for about 4 s, an empty garden with one bubble, no villain or sling before the player went. |
| 2 | 5e8a8502 | 61 s | Cream 3 s, then the cold open scarecrow, chains (3 at 8 s, 5 at 19 s), prize 1 at 22 s (launcher pink), many creatures and a crab wave; the last 10 s are still frames (the player left, or looked away: the sling had a duck and a hedgehog knight standing in the wall unattacked). Left in wave 4. |
| 3 | f1088420 | 53 s | Played steadily with a quick start (first pull within about 2 s), prize 1 at 18 s, pink launcher; during waves 3-4 a lot of activity and hearts untouched; left in wave 4 with the action still going. "Exit intent" fired at 28 s and was dismissed (complete). |
| 4 | 8c5e8f66 | 26 s | Cold open name plate, fast pulls, chains from 4 s, gnome and laundry formation at 13-17 s, left in wave 3 at 26 s, hearts full, no padlock yet. Exit intent at 24 s. |
| 5 | 7b17dec8 | 63 s | Window was resized at 29 s (640x360 then 1031x580: the game shrinks into a black-bordered window for one frame at 30 s then recovers); played to wave 4 with big pink guitarist formation, left mid-play at 50-63 s. |
| 6 | a3da7faf | 57 s | Window resized at 28-31 s. Played to wave 5 (crab, cat, monkey, balloons, big yellow duck) at 55 s, prize 1 at 20 s. **A pause screen (grey, PLAY triangle) was on screen from about 49 s to the end**, so the player paused or lost focus and never resumed; they left at 56 s. |
| 7 | 0dc11662 | 62 s | Clean fast start, prize 1 at 14 s, prize 2 at 48 s (so two padlocks in about 50 s: the best pace of the ten), chain/5 late; fully engaged in wave 5 at the last frame, left in the middle of a formation. |
| 8 | a5a69607 | 33 s | Recording began after the cold open; pulling already. Prize 1 at 24 s, large toucan and cat pair in wave 3, left in play at 32 s. |
| 9 | cbe33e5b | 35 s | Cold open, chains from 3 s, prize 1 at 20 s, left at 34 s in wave 3 with a toucan fight in progress. |

(Table order is the Playtests page order by time; row 0 is the 11:43 recording, 1-9 the 10:41 to 11:03 ones read top to bottom in the id list: cff2234a, 5e8a8502, f1088420, 8c5e8f66, 7b17dec8, a3da7faf, 0dc11662 (shortened), a5a69607, cbe33e5b. The list in the page showed ten rows after 10:20; the listed ids are the first ten rows on the page.)

## Ranked problems

1. **Nearly everybody left in the middle of play, mid-wave, with full hearts.** Eight of ten were in wave 3-5 doing well (chains, prizes, hearts full) and gone within about 25-60 s. Only one player (0) stayed past a minute, and only that player ever reached a boss. This is not a difficulty or confusion problem: the sampled frames show comprehension and enjoyment of the verb. It looks like the first minute has no arc that makes a player stay: wave 5 and prize 2 arrive late (48-50 s) and the boss at about 66 s. The mobile players mostly left earlier and for confusion; desktop players leave later and for no visible reason.
2. **Loading shows cream blank and a nearly empty garden for 4-5 s** (players 0, 1, 2, 8 and the mobile batch). Player 1 left in it (5 s total).
3. **A pause overlay left on screen** (player 6, 7 s or more) shows a grey PLAY button: the Poki recorder pauses games on focus loss. Not a bug per se, but a player who comes back may not know how to resume with the mouse (only a small triangle).
4. **The window resize flicker** (players 5 and 6): when the window changes size the game shrinks into a black-bordered box for one frame, then recovers. Cosmetic.
5. **Still frames at the end** (player 2): the wall held creatures and nobody attacked; reading as the player leaving rather than a freeze.
6. **No win moment seen**, no cage burst, padlock break celebration or next-world card was visible in any sampled frame except that player 0 went from the Garden boss to the Kitchen between two sampled frames (80 s and 88 s): the 8 s gap in the frames means the new win moment may well have been shown and missed. Check a denser pass if this matters.
7. **The launcher turns from blue to pink after the first padlock** (prize 1): a clear and nice change, but nobody reacted visibly; no text says it is a new blaster.

## What worked

- Desktop players understood the verb at once: nine of ten were pulling, hitting and chaining within 2-4 s (chain/3 at 1-8 s in every player) and hearts were almost never lost.
- The lock-on brackets (gold corners) appeared on targets in nearly every sheet and players used them; big splash and ring effects read well.
- The cold open (the villain Baron Crow-Bar with the cage and a name plate) is on screen at the first frame for every player who saw it, and the hand/cage ring teaches the first padlock (gold ring, yellow glove) at about 19-35 s.
- Formations (rows of bunnies, red balls, gnome plus laundry, balloons, ducks) look good and are legible.
- Player 0 shows the whole arc working: boss with a health bar, a won boss, a new world with its own look.

## Compared with the mobile batch

Mobile players mostly left in 11-46 s after struggling to pull far enough (short flicks), with long idle stretches and only two reaching the boss, where they got stuck. Desktop players never had that problem: no one flicked or idled, and they used chains and prizes within the first 20-50 s. The desktop problem is the opposite: nothing to keep a successful player past one minute. The boss, where both batches that reached it stayed longest, was won once on desktop (player 0) and lost on mobile.

## Recommended fixes

1. Bring the arc forward on desktop: earlier second padlock, a clear "blaster won" moment, and the boss before 45 s.
2. Show a real loading screen with a progress cue instead of cream blank (also helps the mobile batch).
3. When a game is paused by focus loss, also show a big "tap to play" (a big button, not just a small triangle).
4. Hold the layout steady through a window resize (no black box flicker).
5. Add the win moment and a "new blaster" label and check it with a denser frame pass in the next batch.

## Confidence

High: that desktop players understand and enjoy the verb; that eight of ten left mid-play with no visible trouble; that player 6 sat on a pause screen. Medium: why they left (the recorder's tab loss versus real boredom cannot be told from the video; Poki's tab "visibility hidden" event appears at the end of eight of ten files, which only says they left). Low: anything about the win moment, sound, or what a click felt like.
