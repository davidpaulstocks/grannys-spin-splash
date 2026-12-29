# The Garden's sound, 2026-12-29

All synthesised, no download. New code in `src/audio/garden/` (data in `garden.data.ts`, pure rules in `gardenRules.ts`, tests in `tests/unit/gardenSound.test.ts`), one-line hooks in `CarnivalAudio.ts`, `attachDepthFire.ts` and `moments/momentSound.ts`, plus an optional `via` argument on `HitVoicePlayer.play`. Nobody has heard any of it; every level below was read off an offline render and is deliberately low.

**Kill switch:** `GARDEN_SOUND_ON` in `garden.data.ts`; `?sound=0` in a test-link build. Off, nothing is built and every hook is a no-op. The Garden only (`GARDEN_SOUND_PLACE`). No new funnel names. Mute and ad fades silence it: everything goes through the `garden` bus (`audioBus.bus('garden')`) and the far hits through the existing `hits` bus, both in front of the master gain.

## What it does

1. **Ambience bed** (`AmbienceBed.ts`): wind (filtered noise, slow sweep and swell), distant birds every 5 to 11 s, a bee every 14 to 26 s, crickets that rise as the player splashes more (full at 70 splashes in the world, standing in for the wave count). Fades in over 2.5 s from the world's start (audible from the first press), ducks to 35% under each big moment and returns over 0.9 s.
2. **Depth-aware impacts** (`depthMix`, `route`): `DepthFire.onThrow` queues each bomb's landing depth (`LandingQueue`); the splash that arrives within 0.5 s takes it. Depth under 0.12 is left alone (punchy). Beyond: gain falls to 0.55, a low-pass closes from 16 kHz to 2.6 kHz, a reverb tail (0.55 s generated impulse) is sent up to 0.5 wet. The back line (depth 0.97 and over) gets the 1.3 gain and a sine thump (96 to 36 Hz, 0.5 s). Throws with no queued landing (helpers, rails) stay near.
3. **Whoosh** (`whooshFor`): noise through a band that sweeps up; lob 380 to 900 Hz, throw 700 to 1.7 kHz, zinger 1.5 to 3.6 kHz; length is the flight (0.12 to 0.6 s), level up 40% with the pull.
4. **Creature pops** (`CREATURE_VOICES`): rubber duck, chicken and sock puppet squeak; balloons and balloon dog pop; dust bunny and candyfloss poof; gnome, watering can, trophies, tumble dryer and dodgem clonk. They layer over the existing material hit (`voiceFor` / `planHit` are untouched).
5. **Moments**: the synthesised ones (first pop, boom, rainbow rush, padlock fly, strain and spring, jackpot, runner's landing, fireworks) now go through one limiter (compressor at -12 dB, ratio 12) and a voice budget (`VOICE_CAP` 40, 24 on a phone; when full a higher-priority sound displaces the quietest, a lower one is refused), with per-stinger trims (`STINGER_TRIM`). The big ones duck the bed. The stingers played by the band (chain callouts, bell runs, boss slam, cage burst, roll call, `guestNote` crash and bass drum) are already the band's own instruments in the Garden's key and run through the orchestra's limiter; they are not re-routed, so they are not in the table below.

## Levels (offline render, `window.__renderGarden()` in a test-link build, master at 0.65 as in the game)

Reference: the Garden band peaks 0.73 / 0.81 / 0.83 (opening four, full band, Frenzy; RMS 0.144 / 0.188 / 0.201) from `__renderBands(['garden'])`.

| Sound | Peak | RMS | Peak dBFS |
|---|---|---|---|
| Bed, crickets 0 | 0.0148 | 0.0022 | -36.6 |
| Bed, crickets full | 0.0190 | 0.0034 | -34.4 |
| Whoosh lob / throw / zinger (full pull) | 0.049 / 0.058 / 0.068 | 0.003 / 0.003 / 0.004 | -26.2 / -24.7 / -23.3 |
| Material hit, depth 0 (near) | 0.386 | 0.0205 | -8.3 |
| Material hit, depth 0.5 | 0.325 | 0.0166 | -9.8 |
| Material hit, depth 1 (back line, thump) | 0.283 | 0.0253 | -11.0 |
| Creature squeak / balloon / poof / clonk | 0.067 / 0.033 / 0.042 / 0.048 | 0.004 / 0.001 / 0.002 / 0.003 | -23.5 / -29.7 / -27.6 / -26.3 |
| firstPop / boom / rainbow rush | 0.057 / 0.061 / 0.062 | | -24.8 / -24.3 / -24.2 |
| lockFly / lockStrain / lockSpring | 0.023 / 0.018 / 0.095 | | -32.7 / -34.9 / -20.4 |
| jackpot synth / landing / firework | 0.069 / 0.086 / 0.016 | | -23.3 / -21.3 / -36.1 |
| All synthesised moments at once | 0.219 | 0.0209 | -13.2 |

The bed's peak is 34 to 37 dBFS, about 30 dB under the band's. All stacked synth moments peak at 0.22, far under the Frenzy's 0.83. Whoosh and creature pops sit about 15 dB under a hit, by intent (texture, not hero). The moment synths are within 4 dB of each other except the small ones (lock fly and strain, firework), which are meant to be faint.

## Checks

Unit tests (depth maps are monotone and clamped, whoosh by arc and pull, creature table, cricket share, the bed under -30 dBFS, the voice budget never exceeds the cap and displaces by priority, the landing queue, `?sound=0`). Headless Chrome at 414x896, `?verb=carnival`: 14 drags in the Garden, the module active with the context running and 86 splashes counted, no console error; `?sound=0` reports it off.

## Not done / not verified

Nothing was heard. The moment stingers that play on the band were not re-levelled. Crickets follow splashes, not waves. Only the Garden is wired; other worlds are unchanged. The reverb tail and low-pass are sent per hit with one shared filter, so two far hits within a few milliseconds share the later one's settings (the hit gate already refuses hits closer than that).


## Addendum: the living soundscape (later 2026-12-29, branch `gardensound`)

### What already existed (read first, not rebuilt)

The Carnival already drives the real orchestra (`docs/CARNIVAL_MUSIC_BUILD_2026-12-23.md`, `src/scenes/carnival/music/`): the world opens humming its tune; every splash plays the next note of Granny's theme on the place's lead instrument (the hit's pop is tuned to it); each bar with a splash brings a **layer** (a seat of the world's score, in lineup order: bass, harmony, tune first) in on the next bar line, the layers leave within two or three bars when splashing stops, each wave cleared keeps a layer, an instrument that is hit joins by being hit, the boss is a drum duet, the cage a heartbeat and its burst the world's Splash Frenzy onto the closing chord, then the roll call. It is keyed by world id, so all 25 worlds use their own scores; nothing was missing per world from this side. I did not build a second band mechanic. This branch adds only the sound around it.

### What plays when (new, all in `src/audio/garden/ambience/`, all synthesised, Garden only)

| When | Sound | Hook |
|---|---|---|
| World open | bed: wind, old birds and bee, crickets with splashes; new: four bird kinds (robin, wren, dove, finch; never the same kind twice, fewer while the player is busy), leaf gusts, a gnat drifting across | `gardenSound.start`, `AmbienceExtras` |
| Band fills | the bed thins to 35% as band layers reach 6 and returns when it quiets (`bandFade`, slow 1.2 s) | `CarnivalAudio.update` -> `gardenSound.bandShare` |
| Pulling the sling | continuous creak (stick-slip noise and a low tone; pitch, level and slip rate follow the pull; no steps, so the meter's ticks stay the only ticks) | `HeatBridge.step` -> `pullSound.update` |
| Full pull held | rising hum with a shimmer, by the charge share | same |
| Release | elastic snap (click and twang, by pull; none for a nudge); the existing whoosh and knock follow | `HeatBridge.hide` -> `pullSound.release` |
| Each hit | the existing material impact and tune note, plus a soft bell pip climbing the G major pentatonic by chain link (none for link 1), and the creature's small voice (giggle, boing, hoot or squeal chosen by a hash of its id; the Garden's named pops stay as they were) | `CarnivalAudio.hit` |
| Miss | the existing soft landing thump and bush plop (not changed) | |
| Charged bomb lands | deep boom, ambience ducks | `attachSuper` |
| Bandleader freed (roll call) | bright G major arpeggio flourish over the band's own roll call | `CarnivalAudio.rollCall` |
| Padlock, cage break, boss | unchanged: the band's accents and Frenzy, the padlock's clang | |

### Switches

`GARDENAUDIO_ON` in `ambience.data.ts` (all of the Garden's sound), `?gardenaudio=0` (test-link builds), per-layer switches in `LAYERS` and `?gardenoff=birds,leaves,insects,pull,snap,chain,vocal,charge,fanfare`. The bed's own level is `AMBIENCE.masterGain`, raised from 0.04 to 0.09 so it can be heard under the band (it was 30 dB under it).

### Levels (offline, `window.__gardenAudioDebug.levels()` and `__renderGarden()`, master 0.65 as in the game)

| Sound | Peak | RMS | dBFS |
|---|---|---|---|
| Bed + birds, leaves, gnat, crickets 0 / full | 0.032 / 0.042 | 0.0050 / 0.0076 | -30.0 / -27.5 |
| Snap (full pull) | 0.124 | 0.0049 | -18.1 |
| Chain pip link 2 / 9 | 0.050 / 0.054 | 0.004 | -26.1 / -25.3 |
| Creature voice giggle / boing / hoot / squeal | 0.055 / 0.054 / 0.062 / 0.041 | 0.002 to 0.008 | -25 to -28 |
| Flourish | 0.145 | 0.020 | -16.8 |
| Charged boom | 0.253 | 0.034 | -11.9 |
| Reference: whoosh throw / material hit near / creature duck | 0.058 / 0.386 / 0.083 | | -24.7 / -8.3 / -21.7 |
| Reference: Garden band, opening four / Frenzy | 0.73 / 0.83 | 0.144 / 0.201 | |

The bed's peak is about 25% of a whoosh or pip; action effects sit 15 to 20 dB under a hit and the band is the hero. The creak and charge hum are continuous and live-only; they were not rendered offline (their gains are `CREAK.gain` 0.035 and `CHARGE.gain` 0.06, about the pip's level). All one-shots pass the limiter and the garden bus.

### Not heard by a person, not verified

Nobody has heard any of it. Not tried by touch or on a phone; the creak, charge hum and snap were checked only by unit tests of their rules and the build running without errors, never in a played gig; `bandShare` thins the bed on layers of the live band and was not read against a real session; the gnat and leaves are a first guess at taste; the per-hash creature voices are arbitrary, not matched to the characters. No instrument-pip HUD or per-creature instrument badge was added (the existing note fountain and the band's own layers carry that); other worlds get none of the ambience (Garden only).
