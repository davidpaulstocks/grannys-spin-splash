# The Dry Spell: the rebuild of Granny Spin Splash

**Plan of record from 2026-12-08.** Asked for by the owner after the first Player Fit Test failed (1m 30s average, 9% of players past 3 minutes; `reports/Granny Spin Splash retention levers.md`): "I think you should do all of this... build everything autonomously... using the most cost-effective models." Where this file disagrees with `CLAUDE.md` or the older docs about anything it covers, this file wins. Nothing here is uploaded to Poki without the owner's word.

## 1. The idea

The art is watercolour and Granny's tool is water. A **Dry Spell** has faded every place to a pale pencil sketch and silenced its music. Wherever Granny's water lands, colour bleeds back into the picture the way wet paint spreads, and the music wakes with it. Neglected things dry out again. A full band is a fully painted place that comes alive.

The goal a four-year-old can say: **bring the colour and the music back to the whole world.**

Three levels of objective:
1. **The show.** In one place, get the whole band playing and the whole picture coloured before it dries out.
2. **The map.** One tall storybook map of 25 places, all faded at first. Each restored place floods its part of the map with colour and opens the road to the next.
3. **The band.** Each place has a bandleader trapped by the Dry Spell. Restoring the place frees them and they join Granny's travelling band. The tour ends in a Grand Finale where every rescued bandleader plays together.

## 2. The Show (replaces the eight-gig ladder)

One show per place, one to three minutes, with the music never stopping.

- **Three acts.** The band grows: act sizes are `[min(4, n), round(n * 0.6), n]` where `n` is the place's full band (the last gig's band size today; Garden 12 gives 4, 7, 12). An act is completed when every musician on stage is at full speed at the same moment.
- **Growing.** On completing an act there is a 1.5 s splash wave (colour pulse, coins), then the next act's musicians walk on. Musicians already playing keep their speed and slide to their new places within 500 ms; the music carries on (the orchestra seats the full band from the start; a musician not yet on stage simply has no charge).
- **Wetness** (0 to 1, starts at 0.5) is the life bar and the colour of the picture. Each second it moves by `GAIN * (m - 0.5)` when the band's mean charge `m` is above 0.5 and by `DRAIN * (m - 0.5) * heat` when below, where `heat = 1 + actSeconds / HEAT_RAMP_S` (the sun gets hotter the longer an act takes). Starting values: `GAIN 0.25`, `DRAIN 0.30`, `HEAT_RAMP_S 40`. Completing an act adds 0.25. **At zero the show ends: "dried out".**
- **A gentle floor.** In a player's first show wetness cannot fall below 0.15 during acts 1 and 2. Later, a player who dries out twice running in the same place gets `DRAIN` scaled by 0.7 on the next try (resetting on a win).
- **Finale.** Completing act 3 starts **Splash Frenzy: 8 seconds** in which every instrument is locked gold and every blast pays coins, then the Big Finish, then the place is restored.
- **Stars** are acts completed (0 to 3). Zero stars is "Almost!" and goes straight back in.
- **Coins** are paid as today (per half second for each spinning instrument, times the groove, times the blaster's boost). The counter on screen is the **bank**, which never resets.
- **Later in this plan (not the first cut):** visitors from act 2, a boss at act 3, the bandleader's rescue, a chest with a blaster reveal at the end, Encore (a rewarded video that refills wetness once when a show dries out).

### Colour returning (`ColourBloom`)

- At scene start the place's backdrop is copied once into a "dry" texture: greyscale, lightened, lowered in contrast, tinted toward paper (Cloud `#F5F2E8`), so it reads as a pencil sketch.
- The coloured backdrop is drawn underneath; the dry copy on top is masked so that colour shows in soft, irregular wet blots around each musician. A blot's radius follows that musician's charge (eased, so it spreads and shrinks like wet paint); overall reach also follows wetness.
- Completing an act sends a ring of colour across the whole picture. At the finale the dry layer is gone.
- The mask is a low-resolution render texture redrawn every second frame (every third when `LOW_POWER`). Blot shapes are baked textures (`src/utils/bake.ts`), never per-frame Graphics.
- Stopped instruments look dry (dimmed and greyed, as `sleepBrightness` does now); playing ones are in full colour.

### Three gestures (after the first cut)

Each instrument family is played the way the instrument is played:
- **Hold** (bowed and blown: strings, woodwind, brass, organ): the steady stream fills it; taps add little.
- **Tap** (struck: drums, percussion, piano, mallets): each blast fills it a lot, the stream only slowly. A tap that lands on the beat (a ring closes on the aimed instrument in time with the music) is a PERFECT: double fill and a combo. A mistimed tap is an ordinary blast.
- **Sweep** (strummed or run: harp, chimes, guitar): it fills by the jet crossing it; moving back and forth across it plays a glissando.
The ring on each instrument shows which: a steady ring, a pulsing ring, a streak. The hint hand demonstrates each the first time it appears.

## 3. The music

Why the worlds sounded alike (checked 2026-12-08): all 25 scores are written for three sets of recordings (`orchestra.mp3`, `kit.mp3`, `kitchen.mp3`), all in 4/4 on a sixteenth-note grid, with no synthesisers, no voices and one reverb as the only effect.

### Engine (track A, then track B)

A. **Time, harmony and effects**
- Metre: `Score.stepsPerBar` (default 16) and `Score.stepsPerBeat` (default 4). 12 steps a bar gives 3/4 (4 a beat), 6/8 (6 a beat) and 12/8 (3 a beat). A bar string's tokens must divide the bar evenly. Swing applies only on a 16-step grid. The set pieces (lean-in, fanfare, closing chord), the count-in, `beatPhase` and the light show must all work in every metre.
- Harmony that resolves: `Score.suspendUntilFull`. While the orchestra is "unresolved", every third in a chord (token `t` and the third inside `a b c d` voicings) sounds as the fourth above the root (a suspended chord). `AudioOrchestra.setResolved(true)` lets the thirds in; older scenes are always resolved.
- Fullness: `AudioOrchestra.setFullness(0..1)` drives a low-pass filter over the whole band (from the score's `fx.fullness.closedHz` up to `openHz`), so the music opens up as the band fills, like surfacing from underwater.
- Effects per score, `Score.fx`: `duck` (the named seats' notes dip the rest of the band for a few tens of milliseconds: the pumping of dance music, scheduled, no compressor), `delay` (in steps, with feedback and mix), `chorus`, `crush` (bit depth, for 8-bit worlds), `wobble` (slow pitch drift, for tape and for underwater).
- Every existing score must sound exactly as it does now when none of these is set.

B. **Synthesised instruments and the water**
- Instrument ids beginning `syn_` are played by `src/audio/orchestra/synth/` in Web Audio, costing no download, through the same per-musician fader and pan as recordings, and work on an `OfflineAudioContext`. First set: basses (`syn_bass_saw`, `syn_bass_sub`), leads (`syn_lead_square`, `syn_lead_saw`), `syn_pluck`, `syn_pad`, `syn_keys_fm`, `syn_bell_fm`, `syn_musicbox`, `syn_calliope` (steam organ), `syn_theremin` (glides between notes, with vibrato), `syn_whistle`, voices by formant filters (`syn_vox_ooh`, `syn_vox_aah`, `syn_robot`), 8-bit (`syn_chip_square`, `syn_chip_tri`, `syn_chip_noise`), drums (`syn_kick_808`, `syn_kick_909`, `syn_snare`, `syn_clap`, `syn_hat`, `syn_hat_open`, `syn_tom`, `syn_cowbell`), and effects (`syn_zap`, `syn_riser`).
- **Water that sounds like what it hits.** `WaterSound` gains `impact(material, pan, strength)` with materials brass, skin, wood, string, metal, glass and key: a short struck resonance (a few decaying partials and a noise burst) tuned to notes of the chord playing at that moment. The material comes from the instrument's family.
- **Spinners that sing.** A quiet pitched hum per aimed-at or just-hit spinner (four voices at most) rises as it speeds up and settles on a note of the current chord at full speed.
- The spray and splash sit a little higher in the mix than now. All levels are constants.

### Composition

- **One theme, 25 styles.** Granny's theme is the Garden's existing tune (heard and liked by the owner), so the Garden is untouched. Every other place states that tune in its own style. `src/audio/scores/theme.ts` holds it in scale degrees.
- **Each place must be unmistakable** on at least three of: tempo, metre, lead timbre, rhythm, production. No two neighbours on the map share more than one.
- The Garden and the Kitchen keep the music the owner approved. Everything else may be rewritten.
- New recordings only from sources whose licence file says CC0, checked and recorded in `docs/BANDS.md`; each place's bank is fetched when the place opens.
- Flagships first, written by the lead model: **Space Station** (French house: synths, a robot voice, pumping bass, 124 BPM) and **Pirate Ship** (a sea shanty in 6/8 with stomps, squeezebox, fiddle and crew shouts).
- The owner's ear is the judge (`?listen`). Nobody else can hear it.

## 4. The map

- One tall painted map, scrolled by swiping, read from the bottom (Granny's garden) to the top (the Space Station among the stars). Painted in the owner's Flow project as four upright panels joined at bands of mist, in the game's watercolour-and-ink style, with no lettering.
- The journey, bottom to top:
  1. **Home and town:** Garden, Kitchen, Workshop, Toy Shop, Funfair, Disco, Bowling Alley.
  2. **City and travel:** Office, Football Stadium, Cricket Pitch, In the Car, On the Train, Wild West.
  3. **Wild lands and sea:** Desert, Jungle, Dinosaur Valley, Beach, Speedboat, Pirate Ship, Under the Sea.
  4. **Cold, high and sky:** Castle, Haunted House, Mountains, Antarctica, Space Station.
- Each place is a round picture (its existing thumbnail) on the map at a known point, on a dotted road. A faded place is a sketch; a restored one is in colour and the map around it is coloured by the same wet-blot mask the show uses. One star on a place opens the road to the next.
- The map replaces Home as the returning player's first screen. A first-ever launch still goes straight into the Garden's show.
- Granny's marker, the rescued bandleaders riding with her, and the three pickers (Granny, Blaster, and the map itself in place of Worlds) hang off the map.

## 5. What goes

- A prize every 14 seconds: a blaster now comes from the chest at the end of a show (and from coins in the Blasters screen).
- Coin totals in the billions: prices and payouts are rescaled so the largest number a player sees is in the low millions.
- Most banners, confetti and camera kicks during play. The colour and the music are the celebration.

## 6. Order of work

1. Engine track A, then B. In parallel: the Show's first cut on a test link `?show=<place>`.
2. The map's art; the two flagship scores.
3. **Milestone 1 (owner checks on his phone):** the Space Station and the Pirate Ship as shows on the play-test site, with `?listen` for the music.
4. Gestures; visitors, boss and chest in the show; the map scene; bandleaders; saving; the switch-over (the old gig game stays reachable behind a test link).
5. The other 23 scores; blaster sounds; "your own band" in Jam; the Grand Finale; the economy rescale; the balance bot for shows.
6. Poki: only on the owner's word.

## 7. Rules for everyone building this

`CLAUDE.md` §7.3 holds: no file over 300 lines, no `any`, no magic numbers (constants in a `*.data.ts`, `config.ts` or a rules module), named exports, pure logic in its own module with unit tests, no emoji in the interface, the on-screen word is "blaster". Anything that sits on screen during play is baked, not a live Graphics object. Before handing work back: `npx tsc --noEmit`, `npx vitest run`, `npx eslint src tests`, `npx prettier --check src tests`, `npm run build && npm run budget` all pass. Never stage `src/ui/FrenzyProgress.ts`.
