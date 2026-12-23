# Carnival music build: the player plays the tune, the band is built by playing

**Written:** 2026-12-23 · **By:** Claude (branch `music3`) · **Status:** built, unit-tested and measured by machine. **Nobody has heard it.** Every number below is a measurement (a live recording of the game's master in headless Chrome, or an offline render of the game's own code); none is a listening judgement. The owner's ear is the test.

## 1. What the owner said

After playing the latest build on his phone: "I'm not really hearing much of the music get activated by blasting these little characters. That was the entire point: musical feedback. There are sound effects, but there should also be music tracks that build up and feel richer and are clearly DRIVEN by hitting the little characters. A lot of that feels missing or not as effective as it should be."

## 2. Why the build was weak (measured before the change)

### 2.1 The note a splash played was buried

Each world rendered offline with the game's own conductor, splat voice and hit plan, apart, at the speakers (after the master's 0.65). Level in the 300 ms after each splash (a child's pace, one splash every 1.4 s), dBFS:

| World         | Band (4 musicians) | The splash's note | The splash's impact | Note's peak | Impact's peak |
| ------------- | ------------------ | ----------------- | ------------------- | ----------- | ------------- |
| Garden        | -23.4              | **-36.7**         | -26.6               | 0.055       | 0.496         |
| Kitchen       | -26.4              | **-37.1**         | -26.4               | 0.053       | 0.496         |
| Workshop      | -22.5              | **-36.5**         | -26.8               | 0.053       | 0.491         |
| Toy Shop      | -22.8              | **-46.0**         | -27.0               | 0.031       | 0.519         |
| Space Station | -22.9              | **-45.5**         | -26.6               | 0.046       | 0.489         |
| Pirate Ship   | -25.7              | **-39.3**         | -26.8               | 0.055       | 0.534         |

The note sat **11 to 23 dB under the band** and **10 to 19 dB under the impact** (by peak, about 20 dB under). With the whole band in, 13 to 26 dB under. It played on the stinger channel at a gain of 0.2, so it was trimmed with the band (0.6 to 0.85) and darkened by the room's tone control (3.6 kHz at the start in the Garden) before the master.

### 2.2 The loudest pitched sound of a hit was the impact's pop, and it did not play a tune

The impact's pop is tuned to the chord and climbs one chord tone per link of the chain. The chain (`Combo`) only halves after 1.4 s with no hit, so a child splashing steadily keeps it at 2 to 11 (read from the robot's log), which holds the pop at or near the top of its ladder: a high "bloop" on nearly the same note, hit after hit. The pitched sound the player could hear was a sound effect, not music.

### 2.3 The band arrived all at once, then stopped responding

Live recording of the Garden in headless Chrome with sound on (`--autoplay-policy=no-user-gesture-required`), analysers on the master and on the band's and the hits' buses. A robot splashes real targets through the scene's own hit code: one every 1.4 s (a child's pace), then eight quickly (0.2 s apart), then nothing for 8 s, then on through the waves and the boss to the win (`arm=idle:off`, so the game's own idle show does not throw for it). dBFS at the master (after its 0.65); "band" is the band's own bus before the master. The phone is Chrome's emulation: touch, so `LOW_POWER` (a ten-seat band), and the CPU slowed four times.

| Moment (before the change)                | Desktop: master / band | Phone: master / band |
| ----------------------------------------- | ---------------------- | -------------------- |
| World opens, no splash yet (bed and hum)  | -33.9 / -30.1          | -29.6 / -25.9        |
| Splashes 1 to 5                           | -20.3 / -16.8          | -20.4 / -16.9        |
| 3 s after the 5th splash, still splashing | -22.5 / -19.2          | -23.7 / -20.2        |
| Eight quick splashes                      | -19.1 / -15.7          | -20.5 / -17.2        |
| The player stops: 3.5 to 8 s later        | -24.1 / -20.3          | -25.0 / -21.2        |
| Boss, first third                         | -24.5 / -21.7          | -25.7 / -22.6        |
| The cage bursts (the win)                 | -17.8 / -14.1          | -16.7 / -13.1        |

**Splashing against stopping differed by 1.6 dB on the desktop and 1.3 dB on the phone.**

- The band jumped from the bed and the hum to four musicians within the first second or two of splashing (the first four join at splats 1, 3, 6 and 10, and one throw that ripples is several splats), then grew a musician every few splashes with almost no change in level: from five splashes to fifteen the band's level moved by about 1 dB.
- Stopping changed nothing for four seconds and then only softened the band a little; a musician who had joined never left. The music did not depend on the player in any way they could hear.
- The boss's first third played two musicians (in the Garden the harp and the double bass): 51% (phone) to 82% (desktop) of the band's energy there was below 400 Hz, which a phone's speaker barely plays.

### 2.4 Loading on a phone

On a phone profile (touch, CPU slowed four times) the orchestra's recordings were decoded 0.3 s after the world was built from a local server, and 2.8 s after it when their download was held back 3 s to stand in for a slow connection. Until then the bed's recorded instruments play the stand-in pluck and the percussion nothing; the hum (a synthesised "ooh") plays from the first frame. The first world does not wait 30 to 60 s for its band. The bands of later worlds (`kitchen`, `kit`) were only fetched when such a world started, so its first seconds could play on stand-in voices; they are now fetched when the world before it reaches its boss.

## 3. The design: a four-year-old hears cause and effect

1. **Every splash plays the next note of Granny's theme** (`themeRules.ts`, `SplatSinger.ts`). The Nth splash plays the Nth note of the theme (`soloNotes`, re-barred for three-time worlds), in the world's own key and mode, so a child splashing things hears the tune appear one note at a time. A miss is not a splash and a note held back by a limit is not counted, so nothing a player does can break the tune.
2. **On the place's lead instrument.** The lead is the first seat in the line-up that carries a melody (written in scale degrees, above the bass, 16 notes or more, 4 or more different notes): the Garden's flute, the Kitchen's tenor sax, the Toy Shop's music box, the Space Station's robot voice, the Pirate Ship's fiddle; every world has one. That seat sits out of the waves (the player is playing its part) and comes back at the burst, where the band plays the tune with it.
3. **One hit, one note.** The splash's own voice doubles the note for its attack (a harp for soft things, a xylophone for hard ones, a bell for treasure and flying things, a marimba under thieves, a timpani and a bass drum under heavy things), an octave up, or down for a big thing; and the impact's pop is tuned to the same note (`hitPlan.ts`, `note`), so the instant splash and the note that follows it are heard as one musical note. The impact's level and layers are untouched.
4. **On the beat grid, within 60 ms.** The note lands on a grid of whole parts of the world's step, none longer than 45 ms, so it is never more than about 57 ms after the splash (measured 38 to 55 ms across eleven worlds).
5. **A chain climbs.** A splash less than 420 ms after the last sounded note (a cascade, a double tap) plays one scale step above the last, up to seven steps, and the top rings the band's ting; the tune carries on where it was after the run.
6. **The band starts nearly bare and grows a layer a bar while the player plays** (`layerRules.ts`, `LiveBand.ts`). The world opens on its bed (a soft pad and a harp pulse in the Garden) and the hum of its tune. The rest of the band (the line-up without the lead and the seats held back for the burst) is grouped into layers of two, two, two, three, three and four in line-up order, so the first layers are each style's own foundation (bass and pulse, then drums, then harmony). **Every bar in which something was splashed brings one more layer in on the next bar line** (two after a rush of four or more splashes), with the band's shimmer and a soft swell on the downbeat and each newcomer's own entrance call.
7. **The music depends on the player.** A bar with no splash keeps half the layers above what the waves kept, the next none: **two to three bars after the last splash only the kept layers play.** Between waves, when there is nothing to splash, the band holds.
8. **Progress is kept.** Each wave cleared keeps one more layer for the world, never the top two, which always need the player. Three singers at their showpiece keep more.
9. **The hum hands over.** The tune hummed at the opening stops when the band's first layer comes in: the tune is the player's from then on.
10. **The boss, the cage, the burst and the roll-call are as before**, except that the boss's first third plays the first two layers (four musicians in the Garden) instead of two musicians, and the band's tone is brighter from the start (a phone's speaker plays little but the middle).

## 4. What was built

| File                                                                                                         | What                                                                                                                                              |
| ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/scenes/carnival/music/build.data.ts`                                                                    | Every number of the build: `THEME`, `LEAD`, `LAYERS`, `BRIGHT`                                                                                    |
| `src/scenes/carnival/music/themeRules.ts`                                                                    | The tune (pure): `ThemeCursor` (Nth splash, Nth note; runs), `fitToChord`, `scaleUp`, `noteTime`/`subGrid` (the 60 ms grid), `NoteGate`, `leadOf` |
| `src/scenes/carnival/music/themePlay.ts`                                                                     | One note of the tune: the lead, the splash's double, the ting, on the clear channel                                                               |
| `src/scenes/carnival/music/SplatSinger.ts`                                                                   | Rewritten: sings the theme and says which pitch it played                                                                                         |
| `src/scenes/carnival/music/layerRules.ts`                                                                    | The layers (pure): grouping, the bar line, the kept floor, the boss's and the calm's arrangements, the mask                                       |
| `src/scenes/carnival/music/LiveBand.ts`                                                                      | The band the player builds: counts splashes a bar, moves the layers on, keeps a layer a wave, holds between waves                                 |
| `src/scenes/carnival/music/BarClock.ts`                                                                      | The bar the band is in (the band's own steps, else the clock), a moment ahead of the downbeat                                                     |
| `src/scenes/carnival/music/CarnivalMusic.ts`                                                                 | Wired to the two; the ratchet is gone; `splat()` returns the pitch                                                                                |
| `src/scenes/carnival/music/musicRules.ts`, `music.data.ts`                                                   | The old ratchet's rules and numbers removed; the band's level and tone retuned                                                                    |
| `src/scenes/carnival/music/splatPlay.ts`                                                                     | The old splat voice removed; `playLayerEntrance` added                                                                                            |
| `src/scenes/carnival/hitsound/hitPlan.ts`                                                                    | `HitAsk.note`: the pop and the ting sound the tune's note                                                                                         |
| `src/scenes/carnival/CarnivalAudio.ts`                                                                       | Passes the note to the impact; the hum hands over; the next bands are fetched at the boss                                                         |
| `src/audio/orchestra/HumDirector.ts`                                                                         | A boost of 0 stops the hum                                                                                                                        |
| `src/scenes/listen/carnivalProgramme.ts`                                                                     | `?listen`'s robot child: four bars at a child's pace, a cascade, two quiet bars, then on                                                          |
| `src/dev/renderCarnival.ts`, `carnivalRenderScript.ts`, `carnivalRenderPlayer.ts`, `carnivalRenderClimax.ts` | `__renderCarnival` rebuilt on the game's own `LiveBand`, `SplatSinger` and hit plan, at the speakers, the parts rendered apart                    |
| `tests/unit/themeRules.test.ts`, `layerRules.test.ts`                                                        | The pure rules; `carnivalMusic*.test.ts`, `hitPlan.test.ts` updated                                                                               |

No score, recording or funnel event was added or changed. The orchestra's API is unchanged.

## 5. Measured after the change

### 5.1 Live recording, the same robot, before and after

The same robot and the same plan as in 2.3, run on `main` (before) and on this branch (after), one headless Chrome at a time. dBFS: master / the band's own bus.

| Moment                                    | Desktop before | Desktop after     | Phone before  | Phone after       |
| ----------------------------------------- | -------------- | ----------------- | ------------- | ----------------- |
| World opens, no splash yet (bed and hum)  | -33.9 / -30.1  | -34.4 / -30.6     | -29.6 / -25.9 | -30.2 / -26.4     |
| Splashes 1 to 5                           | -20.3 / -16.8  | -19.7 / -16.3     | -20.4 / -16.9 | -18.2 / -14.6     |
| 3 s after the 5th splash, still splashing | -22.5 / -19.2  | **-17.2 / -13.6** | -23.7 / -20.2 | **-19.0 / -15.6** |
| Eight quick splashes                      | -19.1 / -15.7  | -18.8 / -15.5     | -20.5 / -17.2 | -19.1 / -15.7     |
| The player stops: first 3.5 s             | -21.4 / -17.7  | -22.4 / -18.7     | -23.9 / -20.2 | -23.6 / -19.9     |
| The player stops: 3.5 to 8 s later        | -24.1 / -20.3  | **-25.4 / -21.6** | -25.0 / -21.2 | **-26.8 / -23.0** |
| Wave 1 cleared                            | -18.8 / -15.2  | -19.8 / -16.3     | -19.5 / -15.9 | -20.0 / -16.3     |
| Wave 2 cleared                            | -20.6 / -17.0  | -19.2 / -15.7     | -21.8 / -18.3 | -20.3 / -16.7     |
| Wave 3 cleared                            | -16.4 / -12.8  | -21.3 / -17.9     | -18.3 / -14.6 | -20.7 / -17.3     |
| Padlock 1                                 | -19.5 / -15.9  | -20.0 / -16.6     | -21.2 / -17.6 | -21.6 / -18.1     |
| Padlock 2                                 | -23.9 / -20.5  | -19.6 / -16.0     | -21.7 / -18.2 | -20.9 / -17.3     |
| Padlock 3 (at the burst)                  | -17.6 / -13.9  | -18.1 / -14.4     | -16.4 / -12.6 | -15.8 / -12.1     |
| Boss arrives                              | -25.5 / -21.7  | -21.6 / -17.9     | -23.7 / -19.9 | -24.9 / -21.1     |
| Boss, first third                         | -24.5 / -21.7  | -22.8 / -19.6     | -25.7 / -22.6 | -25.1 / -21.8     |
| Boss, second third                        | -22.2 / -18.8  | -22.9 / -19.7     | -21.6 / -18.1 | -21.6 / -18.1     |
| Boss, last third                          | -19.5 / -16.1  | -19.9 / -16.6     | -21.1 / -18.0 | -23.7 / -21.1     |
| Last blow                                 | -17.8 / -14.1  | -18.3 / -14.6     | -19.4 / -15.7 | -19.0 / -15.4     |
| The cage bursts (the win)                 | -17.8 / -14.1  | -17.7 / -14.1     | -16.7 / -13.1 | -16.0 / -12.3     |
| After the win                             | -20.8 / -17.6  | -19.6 / -16.2     | -20.0 / -16.6 | -18.8 / -15.3     |

- **Splashing against stopping: 1.6 dB before, 8.2 dB after (desktop); 1.3 dB before, 7.8 dB after (phone).** While splashing the band is about 5 dB louder; when the player stops it falls below where it used to sit.
- Each run follows the game, so the moments do not line up exactly (the waves end when the targets do; in the after run wave 3 was cleared just after the eight-second stop, so the band was still thin).
- How much a single splash lifts the band's bus in the 300 ms after it (median of 13 or 14 lone splashes): 0.9 dB before, 1.5 dB after (desktop); 1.7 and 2.8 dB (phone). This live measure is weak evidence: the band's own beats move a 300 ms window by about 3 dB, and a splash that ripples through a formation plays a run for most of a second, which lifts the window before the next splash too. The offline measure below separates the parts and is the one to trust.
- **In the game, live** (the music's read-out every half second, Garden, a splash every 1.4 s): the first splash's bar brought two layers in (it rippled through four or more targets: a rush); the band reached all nine of its musicians on the third bar line; after the last splash it fell to four musicians 3.5 s later and to the two kept by the first wave cleared 6 s later (2.4 bars); it held through the wave's clear and breather; splashing again brought it back a layer a bar. The theme's notes came out in order (D, B, D, G, D, F sharp, E, D, A: Granny's theme in G major), and a rippling throw ran up the scale (C, D, E, F sharp).

### 5.2 Offline, the game's own code, eleven worlds

`window.__renderCarnival()` (rebuilt for this change: `src/dev/renderCarnival.ts`) renders a scripted world with the game's own `LiveBand`, `SplatSinger`, hit plan, conductor, room and limiter, at the speakers (the band and the impacts meet at the master's 0.65), and renders its parts apart (the band alone, the notes alone, the impacts alone). The scripted player: the bed and the hum for 4 s; a splash every 1.4 s to 18 s; a cascade of six splashes 0.15 s apart; a splash every 1.4 s to 26 s; nothing from 26 to 34 s; a splash every 1.4 s to 41.5 s; waves cleared at 11 and 38 s; then the boss (42 to 56 s), the last blow, the cage, the burst and the roll-call as before. The splash's voices rotate through soft, hard, treasure, air, sneak and heavy. Eleven worlds:

| World         | Note vs band, 300 ms after each splash | Note vs its impact | Longest wait, splash to note | Band: full against its first five splashes | The player stops: band drop through a phone's 250 Hz high-pass (plain RMS) | Burst vs the boss's last third | Peak at the speakers | Band's own peak (before the master) |
| ------------- | -------------------------------------- | ------------------ | ---------------------------- | ------------------------------------------ | -------------------------------------------------------------------------- | ------------------------------ | -------------------- | ----------------------------------- |
| Garden        | +0.7 dB                                | +7.8 dB            | 48 ms                        | +3.4 dB                                    | -2.7 dB (-2.3)                                                             | +3.7 dB                        | 0.66                 | 0.85                                |
| Kitchen       | +3.1                                   | +7.8               | 53                           | +4.0                                       | -8.5 (-6.9)                                                                | +6.2                           | 0.71                 | 0.88                                |
| Workshop      | +0.4                                   | +8.4               | 49                           | +3.8                                       | -8.5 (-7.1)                                                                | +5.2                           | 0.77                 | 0.93                                |
| Toy Shop      | -1.5                                   | +3.3               | 38                           | +5.7                                       | -8.9 (-7.7)                                                                | +5.3                           | 0.77                 | 0.86                                |
| Funfair       | +4.3                                   | +7.9               | 55                           | +5.8                                       | -11.5 (-9.2)                                                               | +8.4                           | 0.63                 | 0.80                                |
| Disco         | -1.4                                   | +6.4               | 54                           | +3.0                                       | -6.6 (-5.0)                                                                | +5.9                           | 0.71                 | 0.92                                |
| Pirate Ship   | -4.4                                   | +2.9               | 48                           | +4.6                                       | -10.0 (-7.5)                                                               | +3.8                           | 0.78                 | 0.85                                |
| Space Station | +1.8                                   | +7.3               | 48                           | +4.0                                       | -8.9 (-5.8)                                                                | +5.0                           | 0.65                 | 0.79                                |
| Beach         | +1.6                                   | +3.6               | 50                           | +7.4                                       | -0.8 (-1.0)                                                                | +6.3                           | 0.65                 | 0.90                                |
| Speedboat     | -1.1                                   | +8.3               | 55                           | +3.2                                       | -9.8 (-8.6)                                                                | +5.4                           | 0.78                 | 0.96                                |
| Cricket Pitch | -3.6                                   | +4.4               | 55                           | +2.7                                       | -7.9 (-6.3)                                                                | +4.8                           | 0.69                 | 0.91                                |

- **The note**: before, 11 to 23 dB under the band and 10 to 19 dB under its impact (section 2.1); now within 4.5 dB of the band either way and 3 to 8 dB above its impact, in every world. 86 to 94% of its level survives a phone speaker's 250 Hz high-pass.
- **The wait** is 38 to 55 ms; before, up to a sixteenth (87 to 208 ms) or a half step (up to about 104 ms) in the slow worlds.
- **Stopping** drops the band 6.6 to 11.5 dB through a phone's high-pass in nine worlds: from the whole live band to the layers the waves kept. In the Garden (-2.7 dB) and the Beach (-0.8 dB) the first kept layer (harp and double bass; bass and drums) carries most of that range, so the level hardly falls while seven of nine (eleven of thirteen) musicians stop.
- **Peaks**: nothing above 0.78 reaches the speakers. The band's own limiter output peaks at 0.79 to 0.96 in the bands' written Splash Frenzy, as before this change (the strategy's renders read 0.78 to 0.97).

Level of each stretch at the speakers, the whole mix, dBFS:

| World         | Opens (bed and hum) | Splashes 1-5 | 3 s after the 5th | After the 15th | Cascade | Before stopping | Stopped 0.8-3.5 s | Stopped 4.5-8 s | Full band, splashing | Boss: first / last third | Cage  | Burst |
| ------------- | ------------------- | ------------ | ----------------- | -------------- | ------- | --------------- | ----------------- | --------------- | -------------------- | ------------------------ | ----- | ----- |
| Garden        | -34.9               | -21.1        | -18.5             | -17.9          | -16.5   | -18.9           | -21.4             | -21.8           | -18.7                | -24.9 / -21.0            | -26.4 | -17.3 |
| Kitchen       | -39.2               | -22.6        | -21.0             | -19.9          | -17.4   | -20.0           | -22.4             | -28.4           | -20.9                | -28.2 / -23.6            | -23.3 | -17.5 |
| Workshop      | -37.1               | -20.7        | -19.3             | -19.2          | -17.9   | -18.5           | -19.7             | -26.2           | -18.5                | -23.9 / -21.2            | -28.0 | -16.0 |
| Toy Shop      | -36.5               | -24.6        | -21.2             | -20.5          | -18.3   | -19.7           | -21.8             | -27.7           | -20.3                | -26.7 / -22.2            | -22.3 | -16.8 |
| Funfair       | -35.4               | -23.9        | -22.5             | -20.8          | -17.8   | -20.9           | -27.3             | -32.0           | -21.1                | -28.6 / -24.0            | -26.2 | -15.6 |
| Disco         | -30.2               | -21.4        | -19.7             | -18.8          | -17.1   | -19.0           | -20.4             | -25.2           | -19.0                | -26.2 / -21.4            | -27.3 | -15.5 |
| Pirate Ship   | -32.0               | -22.9        | -20.9             | -18.1          | -16.1   | -19.3           | -20.4             | -27.5           | -18.9                | -25.5 / -20.3            | -25.8 | -16.4 |
| Space Station | -34.9               | -21.5        | -20.0             | -19.9          | -18.6   | -18.0           | -22.5             | -26.0           | -19.3                | -25.4 / -22.0            | -25.0 | -17.1 |
| Beach         | -34.4               | -26.7        | -23.2             | -20.1          | -18.4   | -21.2           | -23.2             | -23.7           | -21.7                | -25.2 / -23.6            | -28.0 | -17.3 |
| Speedboat     | -38.4               | -20.0        | -17.2             | -17.5          | -15.9   | -17.7           | -21.8             | -26.4           | -17.7                | -22.9 / -20.4            | -22.7 | -15.1 |
| Cricket Pitch | -35.9               | -21.7        | -19.3             | -18.6          | -17.0   | -18.7           | -19.3             | -25.4           | -19.0                | -25.5 / -21.3            | -27.5 | -16.5 |

### 5.3 The targets

Documented so the next change can be checked against them (all at the speakers, from `__renderCarnival`; the parts rendered apart):

| What                                                    | Target                                                           | Measured, eleven worlds                                                    |
| ------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------- |
| The bare opening (bed and the hum of the tune)          | quiet but there from the first second: -40 to -30 dBFS           | -39.2 to -30.2                                                             |
| The full live band while the player splashes            | -22 to -17 dBFS                                                  | -21.7 to -17.7                                                             |
| A splash's note against the band, 300 ms after it       | within 5 dB either way (the lead voice, not a whisper)           | -4.4 to +4.3 dB                                                            |
| A splash's note against its own impact                  | above it                                                         | +2.9 to +8.4 dB                                                            |
| The wait from a splash to its note                      | at most 60 ms                                                    | 38 to 55 ms                                                                |
| The band when the player stops, against while splashing | a plain drop through a phone's high-pass, and the musicians gone | -6.6 to -11.5 dB in nine worlds; -2.7 and -0.8 in the Garden and the Beach |
| The burst against the boss's last third                 | at least 3.5 dB                                                  | +3.7 to +8.4 dB                                                            |
| The loudest sample at the speakers                      | under 0.95                                                       | 0.63 to 0.78                                                               |

## 6. Not verified

- **Nobody has heard any of it.** Not the tune from the splashes, not the layers coming and going, not the balance on a phone's speaker. The levels were set by measurement only.
- Whether the theme played at a child's pace (one note every second or so) is recognisable to a child as a tune; whether the run on a cascade is pleasant or busy; whether the shimmer on every new layer is too much.
- Not tried on a real phone; the phone profile is Chrome's emulation (touch, `LOW_POWER`, CPU slowed four times).
- The robot splashes targets through the scene's hit code directly; it does not throw, so the shot sounds and the throw's own timing are not in the live recordings.
- The coin chimes (each coin reaching the counter sings up the scale) were left as they were; they now sit well under the tune, but they are a second climbing line.
- No picture shows a layer joining (the optional icons over the singer were not built).

## 7. How to hear it, and how to check it

- **`?listen`** (test-link builds): the Carnival switch plays each world through the game's own `CarnivalAudio`. The robot child now splashes at a child's pace for four bars (the tune appears a note at a time and the band grows a layer a bar), throws a cascade in the fifth (a run up the scale), stops for two bars (the band thins to what the waves kept; a heart is lost in the first), splashes again in the eighth, then the calm, the boss, the cage and the burst as before.
- **`window.__carnivalMusicDebug.state()`** now also reads `tune` (notes of the theme played), `layers`, `live` (layers playing), `floor` (layers kept) and `lead` (the seat whose instrument plays the tune); `notes` lists `tune:<voice>` and `run:<voice>` with their pitch.
- **`window.__renderCarnival([ids])`** gives the table of 5.2 for any worlds (about four minutes a world).
- Five questions for the owner: when you splash something, do you hear a note of a tune you know? Does a quick string of splashes run up? When you stop, can you hear the band thin out, and come back when you start again? Is the note too loud, too soft or too busy against the splash itself? Is the shimmer on each new layer pleasant or too much?
