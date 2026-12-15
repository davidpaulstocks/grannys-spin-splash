# PFT diagnosis, 2026-12-14

Read from app.poki.dev on 2026-12-14. Read-only; nothing uploaded, started or committed.

## 1. Results

| Test | Build | Avg playtime | Under 1m | 1-2m | 2-3m | 3-4m | 4-5m | 5m+ | 3m+ |
|---|---|---|---|---|---|---|---|---|---|
| 08b | gig game | 1m30s | 246 | 150 | 61 | 19 | 10 | 14 | 9% |
| 08f | show, easy | 1m31s | 251 | 136 | 56 | 22 | 10 | 25 | 11% |
| 09a | show, jeopardy | 1m35s | ~237 | ~154 | ~53 | ~22 | ~15 | ~19 | ~11% |
| 09c | latest | **1m24s** | ~260 | ~133 | ~47 | ~27 | ~17 | ~16 | **~12%** |

09a and 09c counts are read from the chart's bar heights (the twelve bars sum to 577 px per test, scaled to 500 plays). All four fail the bar (3 min average, 25% at 3 min+). The shape has not moved in four builds: about half of players are gone inside a minute, and about 11-12% get past three minutes. The 09c average is the lowest of the show builds.

Errors page: no data (empty tables), so no frame error to report.

## 2. Game Events, build 09c (534 plays, all devices; device split not read)

| Event | Plays | Share of plays | Completed | Failed | Left |
|---|---|---|---|---|---|
| loading | 534 | 100% | 93% | 0 | 7.3% |
| Garden act 1 | 469 | 88% | 92% | 0 | 0.9% |
| Garden act 2 | 425 | 80% | 96% | 0 | 4.7% |
| Garden act 3 | 398 | 75% | 89% | 0.5% | 11% |
| leader rescued (Garden freed) | 307 | | | | |
| **Kitchen show** | 181 | 34% | 19% | **67%** | 7.2% |
| Kitchen act 2 | 167 | 31% | 83% | 10% | 5.4% |
| Kitchen act 3 | 136 | 25% | 25% | **76%** | 3.7% |
| Sir Blowdry (boss) | 88 | 16% | 40% | | |
| Workshop show | 81 | 15% | 17% | **73%** | 35% |
| Workshop act 3 | 49 | 9% | 29% | **84%** | |
| "Almost!" Workshop | 58 | | | | |
| Toy Shop show | 13 | 2.4% | | | |

## 3. Diagnosis

1. **The Garden works.** 88% start it, 307 of 469 free the bandleader (65%). About 7% leave on the loading bar. That part is fine.
2. **Hand-over loses a third.** 307 rescued the Garden's leader, 181 began the Kitchen: 41% gone between the climax and the next show (end card, map that waits for a press, 13 s or more without play). The owner chose the map as a press-through stop; the figure says it still costs.
3. **The Kitchen is where jeopardy bites, and it bites on the third act.** Of 181 who start, 67% fail the show. Act 3 is completed by only 25% (76% fail), with Sir Blowdry arriving (40% soak him). The shared 30-second clock plus a boss runs out. Players are doing what they were taught and still losing, and after a loss the same place replays or they leave.
4. **The Workshop is worse** (73% fail, act 3 84% fail, 58 "Almost!" cards) and only 81 players ever see it. A player who gets this far has about 1m30s on the clock already, so a failed Workshop is the end of the session.
5. **Cause in one line:** the game gets harder in a place the player has not yet been given a reason to care about (the 2nd and 3rd places), while the first place was made easy. Nothing hooks them between the Garden's win and the Kitchen's wall. The average sits at 1m30s because that is when most reach the Kitchen.

Note: these are plays, not unique players, and the PFT is the score, so do not read the percentages as precise.

## 4. Owner ideas, ranked

Ranking by expected effect on playtime / build cost. The diagnosis says the main loss is (a) the hand-over and (b) failure in the second and third place, so ideas that add skill or complexity score lower than ideas that add help or visible reward.

| Rank | Idea | Effect on playtime | Build cost | Verdict |
|---|---|---|---|---|
| 1 | **Rescued creatures blast water alongside Granny** | High. It is a reward that works exactly where players fail: each place won makes the next easier, so the Kitchen and Workshop walls soften, and it gives the hand-over a reason (collect helpers). It also makes the map's parade matter. | Small-medium. Helpers sit in the existing rescued row (`src/scenes/show/row/`); each fires a weak stream at the lowest-charge instrument. Uses `Spinner` fill and existing water particles. No new art. | **Do this.** |
| 2 | Skill-based shooting with a visible stream line | Medium. It would make a shot feel more deliberate, but adds difficulty to a game that already loses players by failing. | Small | Only with an aim guide that helps (a faint line), not a harder one. Later. |
| 3 | Dirt splodges that land on Granny and cost a life | Medium-negative now. It is real jeopardy, but the data says players already fail 67-84% in the Kitchen/Workshop. More ways to lose lowers playtime until the helpers exist. | Medium | After helpers, if at all. |
| 4 | Boosted stream on treats | Small-medium. A reward for aiming, cheap. | Small | Fits with helpers. |
| 5 | Fruit-ninja split-second touch | Unknown. Tap-to-blast already exists. | Medium (new input path, timing windows, phone testing) | Skip for now. |
| 6 | Far targets needing a filled stream (depth) | Low for playtime. Mostly new difficulty. | Medium-large (new perspective maths per world) | Skip. |
| 7 | 3D / isometric / first-person look | Low for playtime, would not touch the leaks above. | Large (new art for 25 places, new camera, new layouts) | Skip. |
| 8 | Cloning the best mechanics of hit games | Undefined. Poki's own advice is "make the main action explicit and active", which tap-to-blast already is. | Large | Skip as a plan; use as a source of single borrowed features such as helpers. |

## 5. Recommended next build: "Helpers" (one day, a cheap-model helper)

**Spec.** Every rescued bandleader (those with 3 stars, the ones already shown in the rescued row and the map parade) becomes a helper in the next shows. In a show, each helper stands in the existing row and fires a thin water stream at the instrument with the lowest charge every 1.2 s (it ignores instruments held by Dry-lings and visitors), giving that instrument a fill worth 0.25 of a plain stream hit; helpers stack, capped at 6 firing at once (the most recently rescued six). A helper's stream is drawn by the existing water particle renderer in the helper's colour, and plays the existing hit sound at low volume. The shot only runs in the Kitchen and later places, and in a first-ever Garden show the row is empty, so nothing changes at the start. Add a one-line funnel event `helpers/<count>/start` per show. Re-tune only one constant (`HELPER_FILL`) if the Kitchen's act 3 still fails more than half the time. To also attack the hand-over leak, make a newly freed helper hop from the climax to the end card's front, and show on the map "N helpers" beside the counter.

**Not in scope:** new art, difficulty changes, the dirt-splodge life, any change to the Garden.

## 6. What to measure next

- Kitchen `show/kitchen` fail share (now 67%) and act 3 complete (now 25%); target fail under 45%.
- Share of Garden rescuers who start the Kitchen (now 59%).
- Share of plays reaching the Workshop (now 15%) and the Toy Shop (now 2.4%).
- PFT average and the 3m+ share (now 1m24s / about 12%). Playtests should be read for where players stop, not for durations.
- Split by device (not read here): the 7% loading loss was heavily phone, according to earlier fits; confirm.

Caveats: the version filter was applied through the dashboard; the date range was widened to 7 days. 09a's Game Events were not read separately. All shares are of plays, not of players.

## 7. Addendum (owner's follow-up): swipe combo, a more visible blast, and "swipe or aim a blaster?"

### Swipe vs aim: it is one input, not two
The water already fires by itself toward the pointer, so the player is already "aiming a blaster". The weak spots are that the stream is thin and hard to read, and nothing rewards the pointer's movement. Fruit Ninja's hook is that **crossing things in one fast gesture scores a chain**. A hose sweeping across instruments is the same gesture. So do both, with one control: the pointer aims the blaster, and a fast sweep across instruments is the swipe combo. No second input mode, nothing new to teach.

### Build B (after Helpers): "Sweep combo" (one day)
**Spec.** Track the pointer's path each frame. When the aim crosses onto a new instrument within 350 ms of crossing the previous one, increment a chain counter (x2, x3, ...); each link adds 0.15 of a plain stream hit to that instrument's fill (cap chain bonus at x8) and pops a rising note from the instrument and a small "+" number in the chain's colour. A pause over 350 ms or a miss over empty wall breaks the chain with a soft fizzle (no penalty). Show the chain as a number beside the crosshair that grows with the count. The chain also pays coins: `chain * small share of visitorScale`, capped so a first journey stays under 9,999,999 (extend `tests/unit/showEconomy.test.ts`). Sweeping across a visitor or Dry-ling counts as one link and does damage as usual. Touch: same rule on finger drag. Reuse the existing sweep gesture/ring code (`src/scenes/show/gestures.ts`, `ShowRings.ts`) rather than writing a new one. Funnel event: `sweep/<maxChain bucket>/complete` per show.

### Build C (can run beside B, no dependency): "Make the blast visible and punchy" (one day)
Cheap changes that make the blaster feel like a weapon you control:
1. **Wider, brighter stream** with a bright core and a darker rim, thickness scaling with the blaster's POWER. (`WaterJet.ts`, already a tapering ribbon; raise base width and add a bright core.)
2. **An always-on aim line**: a faint dotted arc from the nozzle to the crosshair that thickens while the stream is landing on an instrument. The owner's "visible stream line always on screen".
3. **Impact**: a bigger splash ring and droplets where the stream lands, an instrument squash-and-stretch hit, a tiny camera kick on a full-speed arrival. Mind the cost on slow phones: bake the splash into a texture and keep `LOW_POWER` lighter.
4. **Recoil**: Granny and the blaster kick back a few pixels with the stream's rhythm; blaster turns smoothly toward the aim.
5. **Boosted stream on treats**: when the crosshair is on a treat, the stream widens and glows gold for a second, and the treat pays a little more.
6. **Sound**: the stream hiss rises in pitch with charge (the water sound layer already exists).

### What to leave out for now
A harder shooting mechanic (limited ammo, reload, recoil that spoils aim) would raise failure again; the data says failures are already the problem. Keep aiming forgiving, make hits feel big.

### Suggested order and measurement
A: Helpers (fixes the Kitchen/Workshop wall and the hand-over). B and C together next (make the core action more fun in the first minute). Measure: the first-minute loss (now about 52% under 1m on the PFT), Garden act 1/2/3 "left" share (now 0.9 / 4.7 / 11%), and the PFT average and 3m+ share. Use a playtest batch for "does the stream read and does the sweep feel good" and the PFT for the number.

## 8. Build D (owner's direction): "a powerful blaster in your hands"

Owner's brief: the magic is how it feels to shoot. An obvious direction control, an obvious fire button to mash, more skill, a slightly dipping stream, targets with depth, targets that move, and big "Fruit Ninja" style feedback when a target is hit. Fairground water cannon.

Two things from the data to keep in mind: players already fail 67-84% in the Kitchen and Workshop, and the Garden's first minute loses about half the players. So the skill is introduced **gradually and with help**, never in the Garden's first show, and the idle trickle (below) keeps a do-nothing player from stalling.

### D1: Control and trigger (one day; the first thing to build)
- **Direction control, always visible.** Sideways/desktop: the blaster in Granny's hands pivots to the pointer, with a clear crosshair and a dotted aim line from the nozzle that thickens while water is landing. Upright phone: a round aim dial under the left thumb (a baked ring with a knob; dragging it swings the aim around the wall) so the control looks like a control. The dial is the default on a touchscreen; dragging directly on the wall still works.
- **Big FIRE button.** Right thumb on a phone (a 112 px round button, baked, Heat Orange, never green; `MIN_TAP` 96 px respected, kept clear of notch and bars). On desktop: left click or Space/Enter held fires; the same button is drawn on screen and also clickable. Release returns to the trickle. Space is fire while held, never an on/off switch (the old toggle bug).
- **Pressure to mash.** A gauge on the blaster (reusing the water bar's look): each press adds pressure, it drains slowly; more pressure means a fatter, faster jet and more fill per hit, up to a "MAX!" surge for 2 seconds that rings the gun gold. Holding gives a steady 0.6 jet; mashing gives up to 1.5. Idle trickle stays at 0.25 so a player who does nothing still sees water. Tap-to-blast bursts (existing `TapBlast.ts`) become the fire button's pulse.
- **Feel.** Recoil kick on each pulse, nozzle flash, hiss that rises with pressure, a light camera nudge on MAX. Bake every shape (never leave a Graphics object on screen).
- Accessibility: the optional-FIRE rule from before: a held touch on the wall still charges a medium jet for players who will not use two thumbs.
- Funnel: `control/<dial|wall>/<fire|nofire>` once per show; `pressure/max` count.

### D2: Skill: dip, depth and moving targets (one to two days; build after D1 is felt)
- **Dipping stream.** Water follows a shallow ballistic arc (gravity about 0.35 of a drop over the wall's width at full jet; higher pressure flattens it). The aim line shows the arc, so the skill is lifting the aim slightly for far targets. Free aim stays (no snapping; the owner disliked it) but keep a small hit-assist radius that shrinks as places advance.
- **Depth.** Each instrument has a depth row: far rows draw 20-35% smaller and need a longer fill (the stream arrives weaker over distance unless pressure is high), near rows are large and easy. Layout per place, from the Kitchen on; the Garden stays flat and near.
- **Moving targets.** A number of instruments slide or bob along a path (the Funfair already moves targets; reuse that code), faster in later places. The aim line leads by a visible lead marker for the first moving places.
- **Where it starts.** Garden: all of it off. Kitchen: dip on, still targets. Workshop: some far rows. Toy Shop onward: moving targets. Helpers (Build A) carry the load for weaker players. Retune from recordings, not from a bot (a bot is not a child).

### D3: Hit feedback ("Fruit Ninja" juice), runs with D1 (half a day)
- On every instrument arrival at full speed: a 60 ms hit-stop, a squash-and-stretch pop, a ring and a handful of baked droplets, a rising note from its seat, and a floating "+N".
- **Combo**: consecutive hits within 1 s build a chain counter beside the crosshair (B's sweep combo and this are the same counter): x3, x5, x8 get bigger words (NICE, WOW, SPLASH!) and a coloured screen-edge glow. A miss fizzles softly; no penalty.
- A "bullseye" ring: a hit near an instrument's centre pays a little more and pops a gold star.
- Everything pays through the existing coin paths, with the economy test extended so a first journey stays under 9,999,999.

### Sizing and order
D1 + D3 together are about a day and a half for a cheap-model helper with this spec. D2 is a second build. Revised order: **D1+D3 first** (it is what the owner wants and a trickle makes it no harder), then **A (helpers)** to soften the Kitchen/Workshop, then **D2** (dip, depth, moving) in the places where helpers can support it, then B folded into D3's combo.

### Risks
- Two inputs on touch: the FIRE button must stay optional (held touch charges a jet).
- More skill means more failing. Gate D2 behind helpers and the place's number; do not touch the Garden.
- Mouse players who only move and never press: the trickle keeps them progressing (batch three's lesson).
- The bot cannot judge feel. Judge D1/D3 in a playtest batch ("does it feel like holding a cannon"), then the Player Fit Test.

## 9. Correction: the Garden must feel amazing (owner's note)

Section 8 said "Garden: all of it off". That was wrong for the parts that make the game feel good. Replacement rule:

- **Always on, Garden included, from the very first show:** the visible aim (crosshair, dotted aim line, blaster pivoting with recoil), the FIRE button and pressure mashing with the MAX surge, and all of D3's hit juice (freeze, squash pop, droplets, rising notes, "+N", the combo words and screen glow, bullseye stars). The first show is where players decide to stay, so it gets the full feel. The opening show's tuning (instruments that hold full speed, fast fill) stays so that a first mash visibly sets off a Splash Frenzy within seconds.
- **Garden gets a gentle taste of skill, not none:** a very slight dip (about a third of the later strength, with the aim line showing it, no lead needed), two or three bobbing instruments in the last act only, and a clear near/far difference in size so "far is harder" is visible without being punishing. Assist stays generous (large hit radius).
- **Held back until later places:** the full dip, far rows that need real pressure, fast-moving targets, and anything that raises the chance of failing. These arrive from the Kitchen on, with helpers.
- Teaching: the painted hand shows the FIRE button once in the first show (press and hold, then mash); nothing else is explained in words.
- The Garden's win rule is unchanged (a player who only uses the trickle still passes), so more feel never means more failing.

## 10. Depth for far targets (owner: repainting in Google Flow is allowed if needed)

**Step 1, no repaint (try first, about half a day):** size (far 20-35% smaller), height (far rows higher on the wall), haze (far slightly paler), a soft ground shadow (smaller and lighter for far), slower drift for far targets and bigger splash for near ones. Check each backdrop's painted horizon and ground line and shift the rows to suit; where a backdrop clashes, use size and haze only. Judge it on the Garden in a screenshot at 1280x720 and 414x896 before anything else is done.

**Step 2, only if step 1 looks flat or odd: repaint in Flow.** Not full isometric (it would clash with the flat painted backdrops and need every picture redone). Instead a **three-quarter, slightly from-above view** of the Garden's instruments (the first band, about 12 pictures, one sheet) as a trial, painted in the owner's Flow project on pure white like the other sheets, cut with `npm run instruments`, and swapped in for the Garden only. Compare in-game against the flat set. Roll out to the other worlds only if it clearly wins; each later world is one more sheet (8 to 12 pictures) and visitors would stay front-on (they appear over the wall, not in the rows). The existing painted instruments stay as the fallback, and a Flow sheet is started only with the usage headroom to finish and check it (Flow's settings must be put back to Pro, 9:16, x4 each time).

**Decision rule:** repaint only after step 1 has been seen to fail, and start with one sheet.
