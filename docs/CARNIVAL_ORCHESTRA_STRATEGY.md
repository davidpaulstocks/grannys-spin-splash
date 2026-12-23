# Carnival orchestra strategy: the band is kept, every splat is a note, the villain is a drum

**Written:** 2026-12-23 · **By:** Claude (Fable) · **Status:** strategy only. Nothing here is built and **nothing here has been heard**: nobody on the build side can listen. Every level and timing is a proposal, to be checked by offline render and then by the owner's ear (section 8).

**Built since (2026-12-23; nothing heard by anyone).** Phases 0 and 1 (`72d7fab`): the ratchet, splat voices, boss drums, the seam, `__carnivalMusicDebug`, `__renderCarnival`. Phases 2 and 3 (branch `orch2`), all in `src/scenes/carnival/music/` unless named:

- **The band under water** (`src/audio/orchestra/duress.ts`, wired into `OrchestraGraph` after the mix): a low-pass and two gains every world has. A cue on the _clear_ channel (`CLEAR_CHANNEL`, `ChannelRoute.clear`) is spared it. The band's own level (`bandTrim`) now rides on it too, not on the band's bus, so the damage duck on the bus can no longer leave the level wrong when it lets go; under the boss the band is trimmed a step (`BAND_TRIM.boss`) and his drums play on the clear channel.
- **Expression** (`Expression.ts`, `expressionRules.ts`): a streak of 4 / 8 splats lifts the newest one or two musicians that have an ornament written to it (never on a phone); 4 s idle softens the band past the first four to their light parts; the cage's hush plays everyone light; a knock-out leaves the bed alone (`knockedOut`), and the retry gives the band back as it was.
- **A lost heart** (read from the hearts in `musicWatch`): the band plunges under water (500 Hz, 40 ms in, 250 ms held, 600 ms back; the jeopardy's own bus duck stays), the newest playing musician steps out for two bars and comes back with its call, and an "ouch" (two falling notes on the band's knock). One heart left holds the band lightly muffled.
- **The cage** (`Climax.ts`, `climaxPlay.ts`): the band muffled and light; a heartbeat on the beat (bass drum, a soft timpani and a soft knock on the home note) quickening from every two beats to every beat to every half beat as its ring runs out; each padlock bursting off is the next note of Granny's theme on the caged singer's own instrument (`singers.ts`, from `FINALE_SCORE`), and once a bar the singer pleads the next note.
- **The burst**: the hush lets go, `onFrenzyStart` (the fanfare and the world's own written Frenzy lines, every seat), the singer carries the tune home (the end of the theme, re-timed to land its home note on the cadence), and the closing chord lands on a beat as the end-of-place moment's tally ends (`climaxTiming.ts`), where the band's clock stops (`AudioOrchestra.finishAt`, `StepClock.endAt`).
- **The roll-call** (at the win moment's stamp): every singer freed so far plays one note on its own instrument in journey order, a run up the home chord ending on the new one on the top tonic, each held so the chord builds (`climaxRules.rollCallPitches`), over the closing chord's ring (`OrchestraCore.ringCue`).
- **The seam**: the theme comes in 1.5 s after the planned chord; a new world's start fades what still rings (`OrchestraGraph.resetChannels`, 120 ms) instead of cutting it; `AudioBus.fadeIn` drops a fade-out still under way, so a between-worlds break at which Poki shows no ad no longer dips the master to silence. A world opens humming its tune on a soft sung "ooh" that holds each note (`HumDirector.voice`, `holdNotes`; a music box cannot hold, and a phone's speaker hears little else of an opening bed), lifted 1.6 times on a handheld (`hum.boost`).
- **The cadence** lands on the beat nearest 2.25 s after the burst (the win moment's tally) but never after 2.55 s (`CLIMAX.cadenceLateMs`) and never sooner than two beats, so even in the slowest world the chord is down before the stamp at 2.68 s, where the roll-call runs over its ring.
- **Measured, not heard** (headless Chrome, recordings of the master; a phone is 414x896 with touch, so `LOW_POWER`, and the CPU slowed four times): through a phone speaker's 250 Hz high-pass, from the results to 3 s into the next world, the longest stretch under -45 dBFS was 240 ms on `main` and 40 ms now on a phone (Garden to Kitchen, also with the win moment skipped); arriving in Under the Sea on a phone it was 260 ms with 1.38 s under -40 dBFS, now 20 ms with 120 ms under -40. On a desktop (no handheld lift) the same metric reads 440 ms, all inside the Kitchen's own sparse opening; full range there is no gap. In the game the hooks fired in the designed order (splat voices, the hurt with a musician away for exactly two bars, the boss's three arrangements, the breath, the hush, heartbeat, cracks and a plea, the burst with every seat, the clock ending on the cadence, the roll-call, the theme, the next band). `__renderCarnival` over all 25 worlds (the last render, with every change in): peaks 0.78 to 0.97, the loudest in the bands' own written Frenzy (Disco, Cricket), nothing at the ceiling; the tutti 3.1 to 6.9 dB over wave 1 (Train 3.1, five worlds under 3.5) and 2.0 to 6.0 dB over the boss's last phase; the boss's drums keep 0.40 to 0.75 of their level through a phone's high-pass, the cage's heartbeat 0.31 to 0.76. The new stretches are not all within a quarter of the Garden's: the cage 0.66 to 1.49 of it, the burst 0.89 to 1.32 (they follow each band's own Frenzy and line-up; no score was changed), and the roll-call grows with the collection by design.
- **`?listen`'s Carnival switch** (`src/scenes/listen/carnivalProgramme.ts`, `CarnivalListen.ts`): each world button plays that world's Carnival in under 75 s through the game's own `CarnivalAudio`: the hum, eight bars of waves (one musician to the earned band, a heart lost in the sixth), the calm, the boss in three phases, the last blow, the cage, the burst, the roll-call and the theme.

**Superseded in part (2026-12-23, `docs/CARNIVAL_MUSIC_BUILD_2026-12-23.md`).** After the owner played it ("I'm not really hearing much of the music get activated by blasting these little characters"), section 5.1's ratchet and 5.2's splat voice were replaced: a splash now plays the next note of Granny's theme on the place's lead instrument (its pop tuned to that note), and the band grows a layer a bar while the player splashes and thins within two or three bars when they stop, each wave cleared keeping a layer. The boss, the cage, the burst, the roll-call and the seam are as below. Nobody has heard it.

**The brief (owner, 2026-12-22).** Each world has a score whose instruments combine into "a really lovely sound", and that must be kept: "every time you hit a creature, you kind of add to the score". An instrument should sound like the instrument it is; for everything else "we'll need to break that logic a bit", so that "the player hears the full tune and orchestra at its climax". The boss has "no audio response when you splat" him and should be given "one of the most dramatic musical instruments". The orchestra was "an ASMR feel-good mechanism, where the more you play, the more layers to the sound are added". Also reported: the music stopped between the Garden and the Kitchen.

**How this was made.** Read: all of `src/audio/` (the engine, all 27 scores, dumped to the table in Appendix C because the tables in `BANDS.md` and `CLAUDE.md` no longer match the code), `docs/BANDS.md`, and every sound call under `src/scenes/carnival/`. Researched: how the games best known for this do it (Appendix D). It changes no score, needs no new recording, and keeps every rule of `docs/BANDS.md`.

---

## 1. The recommendation

**Make the Carnival a concert the player performs: the band is earned and kept, every splat is a note, and the villain is a drum.**

1. **Split "the band" from "the hits".** Today one leaky meter does both, and it leaks faster than a sling can fill it (section 3), so a phone player hears almost no band for the first two waves. Make the band a **ratchet**: a musician who has joined stays for the rest of the world. Hits become notes played on top of it.
2. **Every splat plays one note**: on the band's own instruments, in the chord sounding now, on the next sixteenth, with today's instant wet splat kept as the tactile half. What you hit chooses the instrument. An instrument character plays itself. Everything else plays by what it is made of: soft things pluck, hard things clonk, treasure rings, heavy things boom, flying things whistle.
3. **The boss is a drum duet.** His body is the bass drum, his weak point the timpani and cymbal (each world's own `boom`, `thump` and `crash`). The band returns section by section as his bar empties. The last blow is a held breath, then the crash and the home chord. His drums then join the orchestra.
4. **The climax is the world's own written Splash Frenzy with the freed singer's instrument carrying the tune**, ending on the closing chord. All 25 scores already contain this music. The Carnival never calls it.
5. **The music never stops.** A world ends on its closing chord, Granny's travelling theme carries the seam, and the next world is already humming its tune when its picture appears.

**Build first (phase 1, about three helper-days):** the ratchet, the splat voice, the boss voice. These change what every player hears in the first ten seconds.

**The test by ear:** at any second of a world, if you stop and listen, it sounds like music, and a little fuller than ten seconds ago.

```
 the band      .  ▂ ▃ ▃ ▄ ▅ ▅ ▆ ▆ ▇ ▇    ▂    ▄  ▆  █     ▁     ████  → seam → hum
 (kept)        hum   wave 1  2  3  4  5  calm  boss x3    cage  burst
 your notes    ·  · ·· · ··· ·· ·· ····         ♩ ♩ ♩♩ ♩♩♩   ♪ ♪ ♪  ♪♪♪♪
               harp, xylophone, glockenspiel    bass drum, timpani, cymbal   the singer's flute
```

---

## 2. What the player hears: the Garden, second by second

G major, 96 beats a minute (a bar is 2.5 s, a sixteenth 156 ms). Times are targets for a slow child (world one takes about 130 s today, `CARNIVAL_VERB_DESIGN.md`), not measurements.

| Time         | What happens              | What is heard                                                                                                                                                                                                                    | Already in the code                                            |
| ------------ | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| 0:00         | The world opens           | A held viola chord, one harp note a bar, a shaker; over it the Garden's tune on a pale music box                                                                                                                                 | `Score.bed`, `HumDirector` (never switched on in the Carnival) |
| 0:03         | First splat, a dust bunny | At once: the wet splat and a soft thud. A moment later, on the grid: one harp note. **The harp strikes up** with a "ta-da" while the bed dips for a beat. It stays                                                               | `waterSound`, `EntranceDirector`                               |
| 0:05 to 0:18 | Wave 1                    | Each bunny plucks the next note of the chord on the harp (root, third, fifth, octave). Third splat: the double bass. Sixth: **the flute takes the tune** from the music box, in time                                             | New: splat voice, ratchet                                      |
| 0:18         | Wave 1 clear              | A ting; percussion joins on the bar line. Four players: this already sounds like the Garden                                                                                                                                      | `lineup` (first four = act one)                                |
| 0:20 to 0:40 | Wave 2, flyers and treats | Balloons pop on high glockenspiel, a piggy bank rings with a triangle. A chain of three runs up three steps and the last one dings. Glockenspiel and cellos join                                                                 | New: chain rule                                                |
| 0:40         | Padlock 1                 | A clang in the chord; pizzicato joins                                                                                                                                                                                            | `waterSound.impact('metal')`                                   |
| 0:45 to 1:18 | Waves 3 and 4             | Violins, clarinet (it answers the flute), marimba. A gnome clonks on xylophone, each splash a step higher. A swooping bandleader: each hit plays **her** instrument and the band ducks under her                                 | `onSpinnerHit`, spotlight                                      |
| 1:05         | A heart is lost           | Splat; the band goes under water for half a second; the newest player stops. Two bars later it comes back with its call                                                                                                          | New: duress dip                                                |
| 1:18 to 1:35 | Wave 5, the Big Bloomers  | Each hit a timpani note, climbing; the send-off is the top note and a cymbal                                                                                                                                                     | Re-voiced `bonk`                                               |
| 1:35         | Clear, then calm          | A roll and a cymbal swell, then the band strips to bass and bass drum                                                                                                                                                            | `playAnticipation` (unused today)                              |
| 1:38         | Baron Crow-Bar lands      | Two low timpani notes and a thud                                                                                                                                                                                                 | New: boss voice                                                |
| 1:40 to 2:02 | The fight                 | Body hits: **bass drum**. Weak-point hits: **timpani and cymbal**. At two thirds of his bar the strings and wind return; at one third everyone, with the driving finale strings; the timpani climbs; a roll under the last tenth | `Score.finale` lines (unused today)                            |
| 2:02         | The last blow             | Freeze: silence for a breath. Then cymbal, timpani, bass drum and the home chord; coins run up the glockenspiel                                                                                                                  | New: final blow                                                |
| 2:05 to 2:10 | The cage                  | Dark. A bass-drum heartbeat, the band muffled. Each crack of the bars is the next note of the tune on Fern's flute                                                                                                               | `guestSolo` notes                                              |
| 2:10         | It bursts: FREE!          | The fanfare, then **all twelve** in the Garden's Splash Frenzy with Fern's flute singing the tune over the top                                                                                                                   | `playFanfare`, `Score.frenzy` (unused today)                   |
| 2:15         | The tally ends            | The closing chord, rolled on the harp, left to ring                                                                                                                                                                              | `finish()` (unused today)                                      |
| 2:15 to 2:19 | The seam                  | Under the ring, Granny's theme on the music box; then the Kitchen's walking bass and ride are already ticking with its tune hummed                                                                                               | `MenuMusic`, `HumDirector`                                     |

**The same two minutes today:** a held chord, a harp note a bar and a shaker; one glockenspiel note per hit, the same for every creature; no band until the first padlock at about 0:45 (then harp and bass); four players for the boss, whose hits make the same glockenspiel ding or nothing; a triangle ting at FREE!; a cut.

---

## 3. What a splat sounds like today (read from the code)

1. **The band is rented, not owned.** `bandLevel` (`carnivalRules.ts`) adds 0.0375 a hit and drains 0.0875 a second, so it only holds above 2.3 hits a second. A sling fires every 1.2 to 1.7 s. The band therefore sits on the padlock floor (`BAND_FLOOR_BY_LOCKS`: 0, 0.3, 0.55, 0.85), which is no seat until the first padlock, two seats after it, four for the boss, and six or seven only in the last seconds. In the two fit tests whose playtime charts are on record (`08b`, `08f`), half of all plays ended inside the first minute: most players never hear the band.
2. **Every creature is the same glockenspiel.** `CarnivalAudio.hit` calls `coinLanded`: the palette's chime, up the scale, at most one note a quarter second. It is in key and on the grid, which is right. It says nothing about what was hit.
3. **The tough-target note is outside the band.** `impact/bonk.ts` is a bare triangle wave straight to the master: off the grid, no room, no band instrument.
4. **The boss.** While he cannot be hurt (`_hitBoss`, `!boss.vulnerable`) a hit makes **no sound at all**. When he can, it is the same rate-limited glockenspiel note and a faint splash; the thud every other target gets (`showImpact`) is skipped. Nothing follows his health. His fall is a triangle ting.
5. **The written climaxes are never played.** No `onFrenzyStart`, no `setRoundProgress`, no `finish()`. Each band's own Splash Frenzy, its finale lines, the fanfare and the closing chord are unused, and only 8 of a band's 12 to 21 seats are ever seated (`BAND_SEATS`).
6. **The cage's hush does nothing in the first two worlds.** It relies on `setFullness(0)`, and the Garden and the Kitchen have no `fx.fullness`.
7. **Between worlds.** The silence is fixed on `main` (`a9252cd`: the master is restored and the old band rings for 600 ms). What remains: the next world opens with half a band at once (`CARRIED_LEVEL` 0.55) that then drains away through the same leak, which is the wrong way round.

---

## 4. What the best games do, and the rules taken from them

| Game                           | What it does                                                                                                                                                               | What we take                                                                         |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **Rez**                        | Every shot and explosion is quantised to the beat and in key, so a player with no rhythm still sounds musical; the designers call it the key discovery [1]                 | Quantise the note. Never ask the player to keep time                                 |
| **Peggle, Peggle 2**           | Each peg in a shot is one note higher; the scale follows the harmony of the phrase playing, even mid-shot; a drum roll before the last peg, then a classical finale [3][4] | Rising pitch in a streak; notes taken from the current chord; one big written payoff |
| **Incredibox**                 | Seven singers; each sound dragged on loops in time and stays until removed; the right five unlock a bonus chorus [5]                                                       | Layers are added one by one and kept. The tutti is the bonus                         |
| **Metal: Hellsinger**          | Five layers of the song follow the multiplier; the vocals only at the top [7]                                                                                              | Save the tune's lead voice for the payoff                                            |
| **Tetris Effect**              | Moves and rotations play pitched notes in the level's mode; new layers at line counts; the player in effect co-composes [8]                                                | Player notes over a band that grows with progress: the hybrid                        |
| **Spyder, Sackboy**            | Layers added as the mission progresses; one six-note reward melody plays over whatever is sounding [6]                                                                     | Layers mean progress; one small motif as the reward everywhere                       |
| **Ape Out**                    | A simulated drummer; every kill is a cymbal crash, so the player feels like the drummer [10]                                                                               | The boss fight                                                                       |
| **Super Mario World, Galaxy**  | Riding Yoshi adds bongos to the tune; effects are made to sit in the music [11]                                                                                            | A companion adds a layer; effects belong to the score                                |
| **Crypt of the NecroDancer**   | A strict beat window failed players exactly when they were stressed; it was widened to the whole beat [9]                                                                  | Forgive timing completely                                                            |
| **Bit.Trip Runner, Wii Music** | Runner takes layers away on a crash; Wii Music cannot be played wrong and reviewers found nothing to aim at [12]                                                           | Never take music away as a child's punishment; but a music toy still needs a goal    |

**Rules.**

- **R1. Two halves to every hit.** People notice a sound that is 25 to 50 ms late [15], and a sixteenth is 87 to 208 ms in these scores. So the wet splat stays instant, and the pitched note that follows on the grid reads as its echo. Never the note alone.
- **R2. Notes come from the chord sounding now**; runs use five safe notes of the mode.
- **R3. Pitch rises inside a streak** and starts again after a pause.
- **R4. Layers are progress, and are kept.**
- **R5. The lead voice and the tutti are saved for the payoff.**
- **R6. Heavy sounds are rare and earned** [2]: the bass drum, the cymbal and the timpani belong to the boss and the climax.
- **R7. Timing is forgiven completely.** No "on the beat" score, ever.
- **R8. A few well-joined adaptive features beat many** (Peggle 2's own first rule [3]).

---

## 5. The model

### 5.1 The band: earned and kept

One number, the **music meter**: creatures splashed in this world. It only goes up. Seats join in `Score.lineup` order, which every score already writes so that the first three or four sound like the style.

| Moment               | Band (of N seats, R = about a fifth held back for the end)     | Score material                    |
| -------------------- | -------------------------------------------------------------- | --------------------------------- |
| World opens          | none                                                           | `bed` and the hum of the tune     |
| Splats 1, 3, 6, 10   | seats 1 to 4 (act one, inside wave 1)                          | each with its entrance call       |
| Then to splat 60     | one seat at even steps, up to N minus R                        |                                   |
| Wave clears 1 to 5   | at least 4, then 35, 55, 75 and 100% of N minus R              | so a slow player still gets there |
| Calm before the boss | bass and pulse only (an arrangement, not a loss)               | `playAnticipation` first          |
| Boss: three phases   | bass and pulse; half; all of N minus R with the `finale` lines |                                   |
| Cage                 | heartbeat; everything else muffled                             |                                   |
| Burst                | **all N** with the `frenzy` lines and the fanfare              | then `finish()`                   |

- An **instrument target** (a wall singer, a swooper) brings its own seat in at once, out of order, for keeps.
- Hit rate still matters, as expression only: a chain lifts seats to their `ornament`; four idle seconds soften the band a little (Peggle 2 does the same [3]). It never removes a player.
- The whole line-up is seated, not eight. On a phone (`LOW_POWER`) ten, with ornaments off.

### 5.2 The splat voice

**Which instrument.** Through the palette roles every band already fills (`palette.ts`), so each world answers on its own instruments: the Garden's pluck is a harp, the Kitchen's a jazz guitar, the Toy Shop's a music box.

| What it is                        | Voice                                                                      | Now                                                       |
| --------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------- |
| An instrument (singers, swoopers) | its own seat                                                               | built: `onSpinnerHit`                                     |
| Soft: cloth, fluff, rubber        | `pluck`, middle register                                                   | dust bunny, sock puppet, wool, mop, jelly, rubber duck    |
| Hard: pottery, wood, plastic      | `tap`                                                                      | gnome, grumpy pot, chatter teeth, tea tray, sponge knight |
| Treasure: coins, metal, glass     | `chime` with a `ting`                                                      | piggy bank, trophy, crown, treasure chest, cupcake        |
| Air: birds, balloons              | the band's first woodwind seat if it has joined, else `chime` an octave up | balloons, seagull, pigeon, parrot, moths                  |
| Sneaks: thieves                   | `knock`, low and dry                                                       | cat, squirrel, crab, monkey, penny pincher                |
| Heavy: blockers, giants, machines | `thump` a splash, `boom` climbing, `crash` on the send-off                 | umbrella, dust sheet, tumble dryer, bloomers, zeppelin    |

A new creature needs no entry: kind decides first (thief, blocker, giant, treat), then how it moves (bouncers are soft, dashers hard, risers and gliders air). Bigger things sound lower. The waves are already themed by creature (`waveThemes.data.ts`), so each wave gets its own colour for free: bunnies pluck, flyers tinkle, knights clank, the big one booms.

**Which note.** A single hit: the next tone of the chord (root, third, fifth, octave, fifth, third: the engine's `SPRAY_CONTOUR`). A streak, a chain or a tough target: up a five-note ladder of the mode, one step a hit, the last landing on a chord tone with a ting.

**When.** The wet splat and thud at once, as now. The note on the next sixteenth; in the eight slow worlds (a sixteenth of 150 ms or more: Garden, Wild West, Desert, Jungle, Dinosaur Valley, Beach, Under the Sea, Antarctica) on the next half-step, so the wait is never over about 100 ms.

**How many.** One note per target per eighth and three per step (the engine's limits), eight pitched splat notes a bar; beyond that only the wet splat. The splat note **replaces** the coin ding on a hit; coins chime only when coins rain.

### 5.3 The boss: a drum duet

| Event                           | Sound                                                                                                                                      | Limit                     |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- |
| Any hit while he cannot be hurt | a dull low `knock` (never silence)                                                                                                         | one an eighth             |
| Body hit                        | `thump` (bass drum) with a stick click                                                                                                     | one an eighth             |
| Weak-point hit                  | `boom` (timpani) on the chord's root, with `crash` every fourth                                                                            | one a beat; a crash a bar |
| His bar                         | the `boom` climbs root, third, fifth, octave by quarters; the band returns by phase (`CarnivalBoss._phaseUp`); `roll` under the last tenth |                           |
| He winds up an attack           | two low notes on his own drum: the warning, by ear                                                                                         |                           |
| The last blow                   | the band cut for the freeze, then `crash`, `boom`, `thump` and the home chord                                                              | `bossHost.defeatImpact`   |

- **These are the instruments the band saves for its Frenzy** (the Garden's timpani, cymbal and snare are in no seat). So when he falls, his drums join the orchestra: he hoarded them, and the tutti gets them back.
- **Phone speakers give almost nothing below about 200 Hz** [14]. A bass drum alone will not be heard on a phone. The boss voice is always a pair: a low drum and something bright (stick click, cymbal).
- Start with this one rule for all 25 (in style everywhere, no work per world). Then give the first six villains a signature: the Workshop's Rivet Rex an anvil, the Funfair's Ringmaster a circus bass drum and cymbal with a snare roll, the Kitchen's Chef saucepan lids (Appendix B).

### 5.4 The climax and the win

From the last blow to the next world is already 13 to 20 seconds of screen time (defeat 2.6 s, cage 2.5 to 9.5 s, burst 3.6 s, FREE! 4.6 s). **No longer wait is needed**; it needs music.

1. **Last blow:** breath, crash, home chord. The coin rain runs up the glockenspiel.
2. **Cage:** heartbeat on the beat, quickening with the ring. Each of the six crack stages plays the next note of the tune on the caged singer's own instrument (`finale.ts` already gives each of the 25 bandleaders one: the frog a flute, the cat a tenor sax, the bear a music box).
3. **Burst:** fanfare, every seat, the Frenzy lines, and the singer's instrument on the tune's home-coming bars, counted back from the cadence so it ends on the closing chord as the tally ends (two or three bars in a slow world, four or five in a fast one).
4. **The collection:** as the singer flies to its place among the 25, a **roll-call**: each singer already freed plays one note on its own instrument, in rescue order, a run up the chord that ends on the new one. One note in world one; a ten-instrument run in world ten. The collection is heard growing.
5. The full band is also heard while playing: the last third of the boss fight is all of N minus R.

**Not recommended:** putting freed singers' parts into later worlds' bands for good. A frog's flute in G does not belong in a swing band in C, and `BANDS.md` rule 7 (one tune, always there) would break.

### 5.5 Chains and combos

- **Chain Splash:** make the ripple's link delay one grid step of the world's tempo (kept between 100 and 180 ms) in place of a fixed 140 ms. A chain is then a run of sixteenths: each pop the next note up, the last a chord tone and a ting, and for four or more the band's flourish (built).
- **Tough targets:** the climbing note moves from the bare oscillator onto the creature's own voice, on the grid.
- **Chain words:** today's `powerup` run. No sound when a chain eases.

### 5.6 Damage and low health

A lost heart is one event of under a second, then full recovery.

1. At once: the custard splat and a low thud (built).
2. **The band goes under water:** a low-pass on the whole band falls to about 500 Hz and its level to about 40% in 40 ms, holds a quarter second, opens over 600 ms. One filter in `effects.ts` (`setDuress`), there in every world.
3. **An "ouch" in key:** two falling notes, low, on `knock`.
4. **The newest player stops for two bars and returns with its call.** Something goes missing and comes back, without the ratchet ever going backward.
5. **One heart left:** a bass-drum heartbeat on beats one and three and the band a little muffled, until a heart is won back (filter opens, two rising notes). The usual low-health pairing [13].
6. **Knocked out:** bed only, three falling notes on the caged singer's instrument. On the retry the band is exactly as it was.

### 5.7 The Great Gong, in key

It rings at a fixed 96 Hz whatever the key. Three small changes: tune its fundamental to the world's home note (`buildStrike` already takes a `pitch`); make its second partial a major third in major-sounding modes (it is a minor third now and would rub); strike on the beat with the band on the home chord (the `full` accent, built), the band dipping under the ring for a bar.

### 5.8 Silence and breathing

ASMR is detail, softness and space, not volume.

- Only the bed fills silence. Nothing plays just to fill a gap.
- Splat voices are soft: plucks and mallets at about half a written note's level. Brass and drums are for the boss and the end.
- The beat between waves is where a newcomer joins: the band dips and it is lifted for two bars (`EntranceDirector`). A breath with a reason.
- Three written silences: the calm before the boss, the breath before the last crash, the cage.
- **The waves must be quieter than the finale**, or the finale is not big (section 7).

### 5.9 Between worlds: never cut, carry the groove

**Requirement: from FREE! to the first splat of the next world there is never silence, and never two bands in two keys at once.**

- The silence is fixed (`a9252cd`). The rest:
- **Do not cross-fade one band into the next.** The journey's keys were spread on purpose: half of the 24 seams are far apart (Workshop in A minor to Toy Shop in E flat; Dino Valley in E to the Beach in B flat; Appendix C).
- **The seam is three sounds in turn:** the closing chord ringing; under it Granny's travelling theme on its own orchestra and bus (`MenuMusic`, built for exactly this: it survives a scene change and the map already cross-fades it with a place's band); then the new world's bed and hum, the travelling theme fading as they start.
- **The new world opens on its hum, not on half a band that drains** (`CARRIED_LEVEL` goes).
- **The shared motif is already written:** most worlds' tunes state Granny's theme in their own style, so each hum is the same tune in new clothes.
- Later (phase 3): the seam is played by **the singers freed so far** (the first K seats of `FINALE_SCORE`), one instrument richer each world.
- **A watchdog** in test builds: log any stretch over 400 ms where the master is silent during play.

---

## 6. How the existing scores map on

| In every score today                                 | Carnival use                                                                                        |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `bed`                                                | From the first frame                                                                                |
| the hum (`HumDirector`)                              | From the first frame until about four seats are in                                                  |
| `lineup`                                             | The order of the ratchet                                                                            |
| `light`, full, `ornament` tiers                      | Expression: full when joined, `ornament` on a chain or in the tutti, `light` in a hush or when idle |
| `finale` lines                                       | The boss's last third                                                                               |
| `frenzy` lines, `playFanfare`                        | The cage bursting                                                                                   |
| `playAnticipation`                                   | After wave 5; before the cage bursts                                                                |
| `finish()`                                           | The end of the FREE! tally                                                                          |
| `palette` (15 roles)                                 | Splat voices, the boss's drums, the ouch                                                            |
| `guestSolo` (the tune on any instrument, any key)    | The cage's notes; the singer's statement                                                            |
| `setRoundProgress` (opens tone and room)             | Progress through the world                                                                          |
| `FINALE_SCORE` (25 bandleaders, one instrument each) | The roll-call; later the seam; the Grand Finale                                                     |
| `TRAVELLING_SCORE`, `MenuMusic`                      | The seam                                                                                            |

---

## 7. Loudness, voices and phones

- **Voices.** Recorded notes have no cap (only the 40 synth voices, 8 impacts and 4 hums do). An 18-seat tutti with splats, boss drums and a gong strike (28 oscillators for five seconds) is well past the 20 to 30 sources where mid-range phones start to struggle [14]. Give phones their own band: ten seats, no ornaments or doublings, two splat notes a step, a six-partial gong. Count voices in `__carnivalPerf`. Under load drop in this order: ornaments, late seats, splat notes; never the boss's drum, the tune or the bass.
- **One limiter for everything.** The band has one; the water, the gong and the `bonk` go straight to the master with none. Either one compressor on the master or route the Carnival's one-shots through the band's graph.
- **Headroom.** Against the tutti: the opening band about 7 dB down, the mid band 4, the boss's full band 2; a splat note 8 down, the boss's thump 4, his last crash level with the tutti. Target about -18 LUFS for a handheld [14].
- **Make room without getting louder.** Each boss drum dips the band 2 to 3 dB for a sixteenth (the `Ducker` exists).

---

## 8. Measuring it, and how the owner hears it

Claude cannot hear. The owner's ear is the acceptance test at every phase, so the work has to reach it cheaply.

1. **`?listen`, a Carnival row** (`ListenScene.ts`; test-link builds only). One button a world plays that world's Carnival in 75 seconds with a robot child hitting off the beat on purpose: hum, first splats, layers by wave, the boss duet, the blow, the cage, the tutti, the seam into the next world. A caption names each moment ("wave 2: the clarinet joins"). Four pads to tap (splat, boss, chain, ouch) so the delay can be **felt** on his phone. A today-or-new switch.
2. **A file per world.** `__renderCarnival(worldId)` (beside `src/dev/renderBand.ts`) renders the same 75 seconds offline and saves a WAV: 25 files to play anywhere.
3. **What the render checks by number:** nothing clips; the tutti is at least 3.5 dB above wave 1 and above the boss; most voices at once, and notes refused; every splat note in the scale (also a unit test over 25 worlds); the longest wait from splat to note; **the boss's voice through a 250 Hz high-pass** (a phone speaker) keeps most of its level; no silence over 400 ms across a seam.
4. **Five questions for him:** Can you tell what you hit from its sound? Does the boss's drum feel big on your phone's own speaker? Did the music ever stop or stumble? Is the end plainly bigger than the waves? Is anything harsh or too busy?
5. **In play:** `?arm=orch:on`, off until he has heard it. Playtest recordings are silent, so the only field measure is the fit test, plus one new event, `audio/running` at 10 seconds, to learn what share of players have sound at all.

---

## 9. Staged plan

S is up to a day, M two or three days, L a week. Helpers build; Claude specifies and checks; the owner listens at the end of each phase.

**Phase 0. The seam (S).** Closing chord at the tally's end; travelling theme across the restart; hum on at each world's start; `CARRIED_LEVEL` removed; the watchdog. Files: `CarnivalAudio.ts`, `freed/FreedBeat.ts`.

**Phase 1. Every splat a note, the band kept, the boss a drum (M).** Cheap, and it changes the first ten seconds.

| Lane           | What                                                                                                                    | Files                                                                                                     | Size   |
| -------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------ |
| 1A ratchet     | `unlockedSeats(...)`, pure and tested; replaces `bandLevel`; seats the whole line-up; a seat can join without being hit | new `carnival/music/musicRules.ts`; `CarnivalAudio.update`; `AudioOrchestra`                              | S      |
| 1B splat voice | `playSplat` over the palette; creature-to-voice table; panned channels; re-voice `bonk`; coin ding only for coins       | new `audio/orchestra/splatVoice.ts`, `carnival/music/voices.data.ts`; `CarnivalHits.ts`, `impact/bonk.ts` | M      |
| 1C boss voice  | `playBossHit`, the tell, the final blow; pitch by health                                                                | `splatVoice.ts`; `CarnivalHits._hitBoss`; `sceneHosts.ts` (`bossHost`); new `bossVoices.data.ts`          | S to M |
| 1D safety      | one limiter; the phone band; a voice count                                                                              | `AudioBus.ts`, `CarnivalAudio.ts`                                                                         | S      |
| 1E audition    | the `?listen` row and `__renderCarnival`                                                                                | `ListenScene.ts`, `scenes/listen/`, `src/dev/`                                                            | M      |

**Phase 2. The shape of a world (M to L).** Calm, boss crescendo with `finale` lines (S to M); cage notes and a real hush through `setDuress` (S); the burst with `onFrenzyStart`, the singer's tune and `finish()` (M); damage, low health and healing (S to M); chains on the grid with the five-note ladder in `theory.ts` (S); the Gong in key (S); a picture for each entrance through `pollEntrances` (S).

**Phase 3. The collection and the long game (M to L).** The roll-call (S); the freed singers on the seam (M); signature instruments for the first six villains, then the rest (S each, data only); creatures and attacks arriving on the beat (S to M); bombs nudged to land on the grid, the full answer to R1 (M, risky); the Grand Finale; `audio/running`.

**Reused, not rebuilt:** `EntranceDirector`, `HumDirector`, the spotlight, the palettes, all of `setPieces.ts`, `guestSolo`, `MenuMusic`, the coin ladder, `ImpactPlayer`, `renderBand.ts`, `ListenScene`.

**Not to do:** edit any score; add recordings; score the player's timing; cross-fade two bands; remove a layer for good.

---

## 10. Risks

| Risk                                    | Answer                                                                                                                                                                                    |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| It is built deaf and sounds wrong       | Rules that cannot leave the key (tested); renders; the owner's ear before the arm goes on                                                                                                 |
| Most players have the sound off         | Unknown and never measured: add `audio/running`; show each new layer as a picture                                                                                                         |
| The note feels late                     | Instant splat kept; half-step grid in slow worlds; the pads in `?listen`                                                                                                                  |
| Phones crackle                          | A ten-seat phone band, a voice count, a drop order                                                                                                                                        |
| Mud with 18 players, splats and drums   | Density limits, soft voices, headroom, ducking                                                                                                                                            |
| The boss's drum is inaudible on a phone | Always a low drum with something bright; the high-pass check                                                                                                                              |
| Files at the 300-line limit             | `AudioOrchestra.ts` is at 299 and `CarnivalScene.ts` is full: new cues live in companion files behind one small generic door (`cue()`), and all Carnival music logic in `carnival/music/` |

---

## 11. Decisions for the owner

| #   | Decision                                                                             | Recommendation                                                                                              |
| --- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| 1   | Do layers stay once earned?                                                          | **Yes.** It is the "more you play, more layers" idea made true                                              |
| 2   | Does a splat's note replace the coin ding?                                           | **Yes**: one event, one note; coins chime only when coins rain                                              |
| 3   | Accept a note up to a tenth of a second after the splat, with the wet splat instant? | **Yes**, after you have felt it on your phone                                                               |
| 4   | Boss instrument: one rule for all 25 now, signatures later?                          | **Yes.** Bass drum and stick on the body, timpani and cymbal on the weak point; then the first six villains |
| 5   | Does losing a heart take music away?                                                 | **For two bars only.** Never for good                                                                       |
| 6   | Lengthen FREE! to hear more of the tune?                                             | **No.** There are already 13 to 20 seconds; fill them. Earlier tests lost players at long endings           |
| 7   | What do freed singers do in later worlds?                                            | **A roll-call that grows, and later the music between worlds.** Not a permanent part in other bands         |
| 8   | Between worlds: travelling theme, or cross-fade the bands?                           | **Travelling theme.** Half the seams are in distant keys                                                    |
| 9   | A smaller band on phones?                                                            | **Yes**: ten players, no ornaments                                                                          |
| 10  | Should the first four musicians arrive inside wave 1 of world one?                   | **Yes.** Half of all players leave in the first minute                                                      |
| 11  | Show each new layer on screen?                                                       | **Yes, small**: the instrument's picture pops as it joins                                                   |

---

## Appendix A. Signature boss instruments (suggestions; all from sounds already in the game)

| Place         | Villain           | Default: boom, thump, crash   | Signature                                             |
| ------------- | ----------------- | ----------------------------- | ----------------------------------------------------- |
| Garden        | Baron Crow-Bar    | timpani, bass drum, cymbal    | as default: the orchestral villain                    |
| Kitchen       | Chef Chop-Chop    | soft kick, soft kick, ride    | saucepan lids (cymbal and ride bell), pots (claves)   |
| Workshop      | Rivet Rex         | low tom, kick, crash          | the anvil                                             |
| Toy Shop      | Jack Snap         | synth tom, 808 kick, open hat | the wind-up rattle and a toy drum                     |
| Funfair       | Ringmaster Grimm  | tuba, bass drum, cymbal       | circus bass drum and cymbal; snare roll for his tells |
| Disco         | Count Glitterball | low tom, kick, crash          | falling synth toms and a clap                         |
| Bowling Alley | Sir Gutterball    | low tom, kick, crash          | the rolling ball (low tom) and the pin crash          |
| Stadium       | Referee Red-Card  | 808, bass drum, cymbal        | his whistle; the crowd's gasp                         |
| Castle        | Sir Clank-a-lot   | timpani, low tom, cymbal      | the anvil as armour, kettle drums                     |
| Haunted House | Baron Boo-Hoo     | timpani, bass drum, cymbal    | a low pipe-organ stab                                 |
| The rest      |                   | each world's own three        | to be filled as players reach them                    |

## Appendix B. The seams (journey order)

Close (the same home note, or keys that share most of their notes): Garden to Kitchen, Kitchen to Workshop, Funfair to Disco, Wild West to Desert, Pirate Ship to Under the Sea, Under the Sea to Castle, Castle to Haunted House, Haunted House to Mountains. Far (never overlap): Workshop to Toy Shop, Disco to Bowling, Bowling to Office, Office to Stadium, Stadium to Cricket, Cricket to Car, Dinosaur Valley to Beach, Beach to Speedboat, Speedboat to Pirate Ship, Mountains to Antarctica, Antarctica to Space. The rest are in between. One rule covers all: closing chord, travelling theme, new hum.

## Appendix C. The 25 bands as the code has them today

`BANDS.md` and `CLAUDE.md` give older keys for several. Step is one sixteenth (or one twelfth of a bar in the three- and twelve-time worlds).

| #   | Place           | Key                        | BPM | Step ms | Seats | First four in                              |
| --- | --------------- | -------------------------- | --- | ------- | ----- | ------------------------------------------ |
| 1   | Garden          | G major                    | 96  | 156     | 12    | harp, bass, flute, percussion              |
| 2   | Kitchen         | C major, swung             | 116 | 129     | 16    | bass, ride, piano, tenor sax               |
| 3   | Workshop        | A minor                    | 136 | 110     | 15    | drums, bass, rhythm guitar, lead guitar    |
| 4   | Toy Shop        | E flat major               | 132 | 114     | 18    | chip bass, chip drums, music box, arpeggio |
| 5   | Funfair         | F major, in three          | 168 | 89      | 16    | tuba, snare, calliope, glockenspiel        |
| 6   | Disco           | D minor                    | 118 | 127     | 21    | bass, kick, hats, strings                  |
| 7   | Bowling Alley   | E mixolydian, 12/8         | 168 | 119     | 18    | bass, piano, snare, sax                    |
| 8   | Office          | F major                    | 108 | 139     | 18    | guitar, bass, rim clave, vibraphone        |
| 9   | Stadium         | A major                    | 132 | 114     | 18    | surdo, snare, whistle, agogo               |
| 10  | Cricket Pitch   | A flat major               | 112 | 134     | 18    | bass, congas, steel pan, shaker            |
| 11  | In the Car      | A major                    | 104 | 144     | 18    | synth bass, drums, square lead, brass      |
| 12  | On the Train    | G major                    | 126 | 119     | 18    | brushes, bass, banjo, fiddle               |
| 13  | Wild West       | D minor                    | 100 | 150     | 18    | toms, guitar, whistle, choir               |
| 14  | Desert          | D hijaz                    | 96  | 156     | 18    | darbuka, drone, oud, ney                   |
| 15  | Jungle          | A major, 12/8              | 120 | 167     | 18    | bell, drum, kalimba, shaker                |
| 16  | Dinosaur Valley | E phrygian                 | 80  | 188     | 18    | tuba, stomp, bone xylophone, trombones     |
| 17  | Beach           | B flat major               | 78  | 192     | 18    | bass, drums, guitar skank, steel pan       |
| 18  | Speedboat       | F sharp minor              | 172 | 87      | 18    | drums, bass, guitar, organ                 |
| 19  | Pirate Ship     | D dorian                   | 104 | 144     | 18    | bass, stomp, fiddle, crew                  |
| 20  | Under the Sea   | F lydian                   | 72  | 208     | 18    | sub bass, harp, bell, glass                |
| 21  | Castle          | G mixolydian               | 108 | 139     | 18    | tabor, drone, recorder, lute               |
| 22  | Haunted House   | D harmonic minor, in three | 138 | 109     | 18    | bass, organ, theremin, bones               |
| 23  | Mountains       | C major                    | 126 | 119     | 18    | tuba, accordion, clarinet, yodel           |
| 24  | Antarctica      | B lydian                   | 80  | 188     | 18    | glockenspiel, glass, bassoon, chimes       |
| 25  | Space Station   | A minor                    | 124 | 121     | 18    | synth bass, kick, robot voice, hats        |

## Appendix D. Sources

Read in full unless marked (s): seen only as a search summary, because the page refused the fetch.

1. Rez, an oral history: https://gamedeveloper.com/audio/oral-history-of-i-rez-i-recounts-a-marriage-of-game-and-music ; Rez: https://en.wikipedia.org/wiki/Rez_(video_game)
2. Quantising game events to music: https://gamedeveloper.com/design/planckogenesis-part-i-quantizing-events
3. Peggle 2, "Sonic Joy" (Game Audio Network Guild): https://www.audiogang.org/peggle2-sonic-joy/
4. Peggle Blast, peg hits and the music system (Audiokinetic) (s): https://blog.audiokinetic.com/en/peggle-blast-peg-hits-and-the-music-system ; Peggle: https://en.wikipedia.org/wiki/Peggle (s)
5. Incredibox: https://en.wikipedia.org/wiki/Incredibox
6. Winifred Phillips on vertical layering and on the hybrid in Sackboy: https://www.gamedeveloper.com/game-platforms/pure-vertical-layering-for-game-music-composers-from-spyder-to-sackboy-gdc-2021- ; https://www.gamedeveloper.com/game-platforms/hybrid-horizontal-vertical-structure-for-game-music-composers-from-spyder-to-sackboy-gdc-2021-
7. Metal: Hellsinger's layers: https://gamedeveloper.com/design/shredding-for-satan-how-i-metal-hellsinger-i-designed-fps-harmonies-in-hell
8. Tetris Effect, an audio analysis: https://gamedeveloper.com/audio/game-audio-analysis---tetris-effect
9. Crypt of the NecroDancer, finding the beat: https://gamedeveloper.com/audio/game-design-deep-dive-finding-the-beat-in-i-crypt-of-the-necrodancer-i-
10. Ape Out's reactive drums (s): https://nintendolife.com/news/2019/03/video_a_deeper_dive_into_ape_outs_constantly_evolving_soundtrack ; https://shacknews.com/article/110273/ape-outs-jazz-soundtrack-explored-in-devolver-digital-video
11. Yoshi's bongos (s): https://www.mariowiki.com/Ground_BGM_(Super_Mario_World) ; the Super Mario Galaxy sound team: https://iwataasks.nintendo.com/interviews/wii/super_mario_galaxy/2/3
12. Bit.Trip Runner (s): https://gamesradar.com/bittrip-runner-review ; Wii Music's reception (s): https://gamedeveloper.com/game-platforms/critical-reception-nintendo-s-i-wii-music-i-
13. A dynamic game mix (health-linked low-pass and heartbeat): https://splice.com/blog/dynamic-game-audio-mix/
14. Web game audio on phones: https://www.abratabia.com/web-game-audio/audio-performance.php ; bass on phone speakers (s): https://blog.landr.com/make-bass-audible-phone-speakers ; loudness for handhelds (s): https://audiokinetic.com/en/mastering-a-game-with-wwise-part1 ; the scheduling pattern the engine already uses: https://web.dev/articles/audio-scheduling
15. How late a sound may be before it is noticed (s): https://epub.uni-regensburg.de/59003/1/JND_Audio_Latency.pdf
