# Last-chance plan: three minutes on Poki (1 January 2027)

Written from the 31e fit test and Game Events, the 31e phone and desktop recordings, the earlier Fable analyses (8, 14 and 30 December) and the code. Read-only: nothing was built, run or opened on Poki. Where I did not check something, it says so.

## 0. The answer in eight lines

1. **The game that holds people already exists, from the second world on.** The three phone players who stayed 5 to 9 minutes were winning a world about every 55 seconds: crowd, boss, Big Win, wheel, new place. Nobody who left early ever saw that loop.
2. **The first Garden hides it.** It was lengthened on 29 December to a five-wave place of 2.5 to 3.5 minutes. Only 45% of phone plays and 23% of desktop plays reach its boss. The two best fit tests this game has had (2m03 and 2m01, 25 and 26 December) were with a 45 to 65 second Garden. Every test since it was lengthened is lower (1m48, 1m46, 1m28).
3. **So: make the first world a 40-second world, and every early world a one-minute world.** This is the first thing to build and it is mostly numbers in data files.
4. **Desktop: stop teaching a drag.** A mouse points and clicks. Today a click on a creature hits that creature 40% of the time after a one-second flight. Make a click a hit.
5. **The hand-over into a new world loses a fifth of those who get there.** Make the arrival instant and playable on the first frame.
6. Ship the tap-first lesson to every phone (it is ahead in its own test).
7. Cut, do not add. No new features, art, worlds, 3D or music work.
8. **Honest expectation: about 1m50 to 2m15 and 13 to 17% at three minutes. A pass (25%) is unlikely from this plan alone; I would put it near one chance in ten.** The reason is in section 5.

## 1. Why they do not stay, by device

### The arithmetic of the bar

25% at three minutes means keeping about 63% of players through each minute. Today:

| Alive at | Phone (66% of plays) | Desktop (23%) | Tablet (11%) |
|---|---|---|---|
| 15 s | 70% | 46% | 68% |
| 30 s | 48% | 29% | 44% |
| 60 s | 31% | 14% | 24% |
| 120 s | 16% | 6% | 8.5% |
| 180 s | 10% | 3% | 5.6% |

Two things follow. **Desktop cannot pass the test for us**: if desktop matched phones exactly, the overall figure would rise by under two points. It is worth one cheap fix, not a rebuild. **The test is won or lost on phones in the first 60 seconds**, where 69 of every 100 phone players go. After the first minute phones keep about half a minute, then 62%: near the needed rate already.

### Phones

- 30% are gone by 15 seconds. They had working controls and coins (the recordings show it). Some of this is Poki's browsing traffic and cannot be won.
- From 15 to 60 seconds the player is popping creatures one at a time in a crowd that refills, with a bar filling toward something unnamed. Two of five frame-read leavers left **at the exact moment the first wave's bar filled**: they finished something, nothing happened, they went. Poki's guide: "drifting away means it's time for a reward or a new challenge." The reward (boss, Big Win, blaster, wheel, new world) is between 60 and 150 seconds away in the long Garden.
- Of those who do reach a later world, 20% leave on the way in.

### Desktop

- 12% never start the Garden at all and only 72% start wave one (phones: 96% and 92%). Recordings: players sitting with the hint for 10 to 22 seconds, coins at 0.
- The mouse player is asked to aim a slow lobbed bomb at a moving creature on a wide screen. Measured on 30 December (`docs/WP7_MOUSE_2026-12-30.md`): the clicked creature is hit 40% of the time at best; the bomb takes about a second to land. Clicking and missing is the desktop experience. The sling drag, the charge ring and the weak "quick lob" rules were all designed for a thumb.

### What the best Poki games do in minutes 0 to 3 that this does not

| They do | Here |
|---|---|
| First input gives a full, loud result inside 2 seconds (Stickman Hook: one press, you swing) | Phones: yes. Desktop: a miss, or nothing. |
| A level ends in 10 to 25 seconds with a clear "done", and the next is visibly different | First "done" at 60 to 150 s. Waves look alike. |
| A counted ladder in sight ("Level 4") | 25 worlds exist; the player cannot see they are on a ladder until the wheel. |
| One thing to want next, shown before it is won (next character) | The next blaster is shown only at the Big Win. |
| Restart or move on in under 3 seconds | Win, buy, wheel, flight, arrival: well over 10 s, with two waits for a press. |

The game has the verb (phones) and the ladder (worlds, blasters). It does not have the **tempo**: the first rung is too tall.

### Earlier analyses: what held

- **8 December ("players are finishing, not struggling; add pushback")**: the observation held (they still leave while winning). The prescription did not: jeopardy was built three times (30-second shows, hearts, the duel) and no fit test moved.
- **14 December ("the hand-over loses a third")**: held. It is 20% today, in a different game.
- **30 December ("the leak is in the waves, not the bosses; the Garden was made longer and thinner")**: held, and 31e confirms it. Its fixes were aimed at making waves richer. Richer waves did not raise the number. Shorter ones did, twice, earlier.

The one lever with fit-test evidence behind it in this project is **how soon the loop turns**. That is what this plan spends the budget on.

## 2. The first three minutes, second by second

**0 to 10 s.** The Garden is on screen with creatures already on the lawn. No card, no villain speech longer than 3 seconds. Phone: the hand taps one creature; the player taps; the first bomb sets off a chain (the existing opening swarm) and coins jump off zero on that first pop. Desktop: the hand and a mouse picture click one creature; the player's first click hits it, at once.

**10 to 30 s.** One crowd, about 15 seconds, then the boss's shadow is already over the lawn. The villain lands by 20 to 25 seconds at the latest. He is a three-hit boss here: no duel lesson, no guard, cannot be lost.

**30 to 60 s.** Villain falls by 35 to 40 s. Big Win: the cage bursts, the friend is free, the gold counts up, the new blaster is bought with one press, the wheel is pulled with one press, the jet flies. First throw in world two by about 55 seconds. The player has now seen the whole game.

**60 to 120 s.** World two: two crowds and a boss, about 50 seconds, with the new blaster doing something visibly different from the first. The duel ("splat it back") is taught on this boss. Second Big Win and wheel by about 1:50.

**120 to 180 s.** World three, same shape, one new creature behaviour, third blaster by about 2:45. At 3:00 the player is in world four with three friends freed and the wheel coming up again. Each world has exactly one quiet stretch of at most 20 seconds.

## 3. Desktop controls from first principles

A mouse is a pointer with a button. The natural act is: **put the cursor on the thing, click, the thing reacts.** So:

- **Click a creature and that creature is hit.** The bomb locks to the creature under or nearest the cursor at the moment of the click (a generous catch, about 60 px past its body), follows it fully, and lands in about a third of a second for a mouse, not a second. A click on open grass throws there as now.
- **Hold the button and Granny keeps throwing at whatever the cursor is on** (this exists, every 520 ms; make it about 350 ms). The player is holding the button, so every throw is still their own. No throw ever happens with the button up.
- **No drag is taught and no charge ring is shown to a mouse.** The drag-back stays in the code for anyone who does it, silently.
- **A click is a full throw for a mouse.** If the `skill` rules (a click is a weak "quick lob", the boss's steel guard goes "tink", a 450 ms reload) are live for mouse players, switch them off for a mouse: on desktop the skill is tracking a moving target, not pulling a band. *I did not confirm which of those rules are live in the plain build; the helper must check first.*
- **The boss on desktop:** click his weak point; click his bomb in flight to splat it back. Same verb.
- **The hint hand teaches one thing:** a mouse picture with its left button flashing, over one creature, until the first hit; it returns after 6 seconds idle. This is the `deskfirst` work merged this morning and not yet in any upload. Keep it.
- **Starting:** 12% of desktop plays never begin. Whatever stands between the loaded page and the first creature for a mouse (a start press, the cold open) should be gone: the lawn is live when it appears, and moving the mouse over it wakes the hint. *Not verified what that 12% are looking at.*

**Phones: the sling stays exactly as it is**, with one change: the tap-first lesson goes to every finger player. In 31e's own A/B, about 74% of tap-first phone plays were alive at 15 seconds against about 66% without (155 and 138 plays of roughly 210 each; not conclusive, but it is the better arm and costs nothing).

## 4. The ranked plan (five changes and a free first step)

**Step 0, free: read the `gardenlen` arm rows already in 31e's Game Events** (`gardenlen-quick/alive-60`, `-120`, `-180` against `-long`). Only the long arm's 30-second row was captured. If quick is ahead at 120 and 180, change 1 is confirmed before a line is written; if it is not ahead, do change 1's "express" version only as an arm and put change 2 first.

### 1. The 40-second Garden. Ship; deal one arm. Size S.

- **Build:** everyone gets the quick Garden (`GARDEN_QUICK = true` in `src/scenes/carnival/gardenlen/gardenLen.data.ts`). Then a tighter row, "express": one crowd then the villain, bar full at about 18 progress, villain no earlier than 14 s and no later than 25 s (the mercy fill from 12 s). The Garden villain takes three full hits and has no duel, guard or big attack. Deal `gardenlen` as **quick against express** (the arm and its event names exist; rename nothing).
- **Files:** `gardenlen/gardenLen.data.ts`, `gardenlen/lockMarks.ts`, `waves/placePace.data.ts`, `calm/calm.data.ts` (first crowd's size and gap), the Garden row of `boss.data.ts`, `duel/duel.data.ts`.
- **Moves:** the first Big Win from 60-150 s to 35-45 s; boss reach on phones from 45% toward 65-70%.
- **Risk:** the Garden is then too thin to teach aiming; world two must stay easy (it is).
- **Verify:** headless Chrome, fresh save, a scripted tapper at 414x896 and a clicker at 1280x720 (the harness in `tools/mousefix/` and `__carnivalScene.debug()`): log the clock at villain landing, villain fall and first throw in world two. Pass marks: 25 s, 40 s, 60 s, for a slow script (one throw every 1.5 s, half of them misses).

### 2. One-minute worlds and an instant arrival. Ship. Size M.

- **Build:** worlds two to five play two crowds and the boss (about 50 s for the same slow script). On arrival the launcher is live and creatures are on stage on the first frame; the villain's repeat cold open is dropped from world two on (he simply looms at the boss). The next world's pictures are fetched during the boss fight, so the flight never waits. From the killing blow to the first possible throw in the next world: 12 seconds at most if the player presses promptly; the BUY and wheel presses stay the player's (owner's rule) with fallbacks of 3 s each.
- **Files:** `waves/placePace.data.ts` (`OPENING_PACES`, `MIDDLE_PACE`), `win/`, `wheel/wheel.data.ts`, `win/winPrefetch.ts`, the cold-open script.
- **Moves:** minutes 1 to 3; the 20% lost entering a later world; gives "a change every 20 to 30 s".
- **Risk:** players run through worlds faster, so the blaster economy needs its per-world gold checked against the shorter world (one unit test exists for it).
- **Verify:** the same scripts carried through three worlds; assert world-complete times at about 0:40, 1:35, 2:30 and that no stretch over 3 s is unplayable except the Big Win and wheel.

### 3. Desktop: point, click, hit. Ship. Size M.

- **Build:** section 3. **Files:** `controls/MouseControl.ts`, `controls/PressSplit.ts`, `mousefix/` (catch radius, lock at click, flight time), `skill/skill.data.ts` (mouse exemption), `deskfirst/`.
- **Moves:** desktop 0 to 30 s (29% alive at 30 s; target 40% or more).
- **Risk:** makes desktop easy. That is acceptable; it is at 3%.
- **Verify:** `tools/mousefix/clicker.mjs` at 1280x720, 836x470 and 640x360: intended-creature hits 85% or more (40% today); `tools/deskfirst-probe.mjs` for the hand; a unit test that no throw leaves with the button up.

### 4. Phones' first ten seconds. Ship. Size S.

- **Build:** tap-first lesson on for every finger player (`TAPFIRST` no longer dealt). The first pop of a first-ever play always pays visible coins on that pop and the first bomb always chains. **Files:** `systems/experiments.data.ts` and the tapfirst switch, `openingSwarm.ts`, the coin HUD.
- **Verify:** touch script at 414x896: coins above 0 within 1 s of the first release.

### 5. Show the ladder. Ship. Size S. (Last; drop it if the budget runs out.)

- **Build:** one small line on the HUD from the first frame: the world's number ("1") beside a row of the next three locked world pips, and the next blaster's picture greyed at the end of the goal bar. No words. **Files:** `CarnivalHud.ts`, `goal/`.
- **Moves:** gives the 15-to-60-second player a reason that is visible before the first win.
- **Risk:** clutter; the 31 December plan cut the HUD hard. Two pictures only.
- **Verify:** screenshots at 414x896 and 640x360; nothing under the blaster's zone.

### What to cut or skip

- **Garden waves 3 to 5 on a first pass**, and the Garden's duel lesson: reasons above.
- **The repeat cold open** in every later world.
- **The BUY and wheel waits stay** (owner's decision) but at 3 s each.
- **The consent screen:** one playtest player left there in 2 s. If it is the game's own, remove it; if Poki's, leave it. Not checked.
- **Do not build:** free assisted throws (owner's rule stands; change 3 makes them unnecessary), any new jeopardy, any wheel or 3D polish, new worlds, music.
- **Loading is fine** (98% finish). Leave it.

### Order and cost

Step 0, then changes 1 and 3 in parallel worktrees (they share no files), then 2, then 4, then 5. One Sonnet helper each with this document as the brief; Opus only for change 2 if the win sequence resists. One upload, one desktop and one phone playtest read only for breakage, then one fit test.

## 5. What to expect

- **Average: 1m50 to 2m15** (31e: 1m28; best ever: 2m03).
- **Three minutes or more: 13 to 17%** (31e: 11%; best ever: 15%).
- **Reasoning:** 29% of phone plays reach a second world today and about a third of those last three minutes. If the short Garden lifts second-world reach to 45 to 50% and those players behave the same, phones reach about 15 to 17%; desktop rises from 3% to perhaps 7%. Shorter worlds cut against it a little, because a world used up sooner must be followed by another that holds.
- **The single biggest uncertainty:** whether the half of phone players who leave inside the first minute can be kept by any first world at all. Twelve fit tests across four different games here (gigs, shows, the Concert, the Carnival) have each lost 49 to 54% inside a minute. If most of that is Poki's sampling traffic and not the game, the ceiling for this design is about 15 to 18%, and no ordering of these features passes. This plan is the cheapest way to find out, because it puts the game's best loop in front of the most players in the least time. If it returns 2 minutes and 15% again, the answer is that this verb does not pass on Poki, and further spending should stop.

## 6. Not verified

No build was run for this document. Not confirmed in code: whether the `skill` rules apply to mouse clicks in the plain build; the cold open's length; what the 12% of desktop plays that never start are looking at; the current timings of the win sequence after the 31 December changes; whether later worlds' paces follow journey order once the wheel picks the world. Each helper checks its own before building.
