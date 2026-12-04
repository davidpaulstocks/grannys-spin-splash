# Bands — one style per venue

**Written:** 2026-11-25 · **Updated:** 2026-11-27 · **Status:** all six bands built (Garden chamber
orchestra, Kitchen jazz combo, Workshop garage rock, Funfair brass band,
Disco funk/disco band and, new on 2026-11-27, the Pirate Ship's sea-shanty band). All three sample sources approved by David on
2026-11-25 and each repository's own LICENSE file checked (CC0-1.0). David
listened to Garden and the Kitchen on 2026-11-25 and called the music "really
delightful". On 2026-11-26, after the change that makes each instrument answer
a squirt in its own voice (`9707eee`), he confirmed the instruments are now
"distinct enough". He has given no notes yet on the Workshop, Funfair and Disco
bands themselves. On 2026-11-26 each band also got its own room and its own
Frenzy fanfare, closing chord, feedback accents and results chimes, and the
Workshop was reworked as a rock band at 136 BPM (`b409eaf`); David has not heard
any of that yet. **The Pirate Ship's band (2026-11-27, `fe598f1`) has not been heard
by him either**: it is covered by unit tests (key, 18 seats, bass-harmony-tune first, room) and
was checked on screen by Claude with the sound off.

The engine separates the mechanic (each spinner is a musician with a written
part) from the style (which recordings, which score). A new band is a new
score plus a new set of recordings. No engine change.

## Plan

| Venue       | Band                  | Feel                                                                                                              | Recordings                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ----------- | --------------------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Garden      | Chamber orchestra     | G major, 96 BPM, pastoral                                                                                         | **Built.** VSCO-2 CE                                                                                                                                                                                                                                                                                                                                                                                                             |
| Kitchen     | Jazz combo            | C major, 116 BPM, swung                                                                                           | **Built.** Upright bass, ride, piano, tenor sax, brushes, vibraphone, guitar, muted trumpet, trombone (363 KB)                                                                                                                                                                                                                                                                                                                   |
| Workshop    | Garage rock band      | A minor, 136 BPM, straight eighths, backbeat                                                                      | **Built**, 15 seats in line-up order: drums, bass, rhythm guitar, lead guitar, organ, tambourine, claps, cowbell, toms, cymbals, anvil, piano, sax, horns, clean guitar. The `kit` bank plus the jazz guitar run through the amp (`Part.drive`) for the rock guitars; `src/audio/scores/workshop.ts`                                                                                                                             |
| Funfair     | Fairground brass band | F major, 120 BPM, oom-pah                                                                                         | **Built**, 16 seats: tuba, clarinets, fairground organ, snare, bass drum and cymbal, trumpet, glockenspiel, piccolo, trombone, xylophone, saxophone, French horn, bassoon, euphonium, solo clarinet, guitar. No strings; `src/audio/scores/funfair.ts`                                                                                                                                                                           |
| Disco       | Funk/disco band       | D minor, 118 BPM, four on the floor                                                                               | **Built**, 21 seats (20 musicians plus the mirror ball): bass guitar, kick, hi-hats, rhythm guitar, disco strings, snare and claps, electric piano, congas, trumpet, clavinet, saxophone, trombone, cowbell, tambourine, violins, glockenspiel, harp, violas, flute, cellos, mirror ball; `src/audio/scores/disco.ts`                                                                                                            |
| Pirate Ship | Sea-shanty band       | D minor, 104 BPM, a lilt (off-beat eighths a twelfth of a bar late), stomp on one and three, call-and-answer tune | **Built 2026-11-27**, 18 seats for the 18 spinners of its Grand Concert, **written only for instruments already recorded** (the orchestra sprite), so no new download. Line-up: double bass, squeezebox, fiddle, stomping drum, snare and tambourine, tin whistle, guitar, tuba, shaker, clarinet, ship's bell, cello, trombone, French horn, cannon drum, cymbal, harp, trumpet; `src/audio/scores/ship.ts`. Not heard by David |

### The Jungle (built 2026-11-30, not heard)

`src/audio/scores/jungle.ts`: a **percussion ensemble in A major at 112 BPM**,
straight, eighteen seats. The bass walks a three-three-two, a marimba bounces
the chords across it and a flute calls like a bird round an eight-bar form
(A, D, A, E, F sharp minor, D, E, A). Line-up: **bass, marimba and flute
first**, then congas and maracas, then xylophone, tom-toms, vibraphone, claves
(the son clave), cowbell, a big drum (timpani), piccolo, glockenspiel, harp,
bass drum, tambourine, clarinet and cymbal. Written only for instruments
already recorded (the orchestra's sprite, the kitchen's vibraphone, the kit's
congas and toms), so it costs no download. Its room is a clearing
(`CLEARING_ROOM`: 0.45 of the hall's reverb, bright from the start) and its
palette is its own drums and mallets. Its frenzy line is the shared
`tuttiFrenzy`; its finale is its own (marimba runs, the big drum, congas).
Checked by the unit tests (in key in every tier, eighteen seats, a root, a
harmony and a tune first); **nobody has heard it**.

### The Castle (built 2026-12-04, not heard)

`src/audio/scores/castle.ts`: a **royal court band in D major at 100 BPM**,
straight, eighteen seats, in four (the brief asked for three, which the bar
notation cannot write). The tuba treads the roots, a harp rolls the chords
and a trumpet plays a dotted fanfare round an eight-bar form (D, A, B minor,
G, D, G, A, D). Line-up: **tuba, harp and trumpet first**, then kettle drums
and bells, then French horn, snare, trombone, a lute (pizzicato strings),
organ, violins, cello, flute, bass drum, oboe, bassoon, tambourine and
cymbals. Written only for the orchestra's sprite, so it costs no download.
Its room is a stone great hall (`GREAT_HALL_ROOM`: 1.35 times the hall's
reverb) and its set pieces are the orchestra's. Finale and frenzy are the
shared arrangements. Checked by the unit tests; **nobody has heard it**.

### The seventeen bands of worlds nine to twenty-five (written 2026-12-04, not heard)

One score each in `src/audio/scores/<id>.ts`, written by a helper on a cheaper model to a brief and checked by the unit tests (in key in every tier, eighteen seats, a root, a harmony and a tune first, the first three musicians not all from one section, no two bands sharing key and tempo). All are written for instruments already recorded, so none costs a download; each has its own room in `rooms.ts`.

| World | Key, tempo | Opens with |
| --- | --- | --- |
| Beach | B flat major, 92, a lilt | bass, off-beat guitar, vibraphone, congas, shaker |
| Wild West | E major, 144 | bass, honky-tonk piano, fiddle, clip-clop block, guitar |
| Haunted House | C minor, 88 | bass, organ, xylophone "bones", bassoon, pizzicato |
| Toy Shop | C major, 108 | bass, toy piano, music box, drum, clarinet |
| Under the Sea | A flat major, 84, swung | cello, harp, vibraphone, horn, clarinet |
| Dinosaur Valley | E minor, 90 | tuba, cello, trombone, bass drum, bassoon |
| Space Station | F sharp minor, 124 | bass, electric piano, vibraphone, kick, hats |
| Football Stadium | G minor, 120 | tuba, stadium organ, trumpet, stomp drum, claps |
| Antarctica | B major, 88 | bassoon, vibraphone, piccolo, timpani, glockenspiel |
| Desert | B minor, 96 | bass, harp, flute, hand drums, finger cymbals |
| Speedboat | C sharp minor, 148 | bass, organ, guitar, kick, snare |
| Office | D flat major, 104, swung | bass, vibraphone, clarinet, brushes, clicks |
| Cricket Pitch | E flat major, 120 | tuba, clarinet, cornet, snare, bell |
| Bowling Alley | A major, 138, swung | bass, piano, sax, claps, snare |
| In the Car | F minor, 108 | bass, electric piano, clavinet, kick, horns |
| On the Train | G major, 126, swung | bass, guitar, clarinet, brushes, whistle |
| Mountains | D major, 118 | tuba, clarinet, accordion, cowbells, horn |

Stand-ins where nothing is recorded: the wood block is the claves, the washboard the shaker, the accordion the organ, the toy piano the piano played high; **the Space Station is not a synth band** (the brief asked for new synthesised voices; it is electric piano, clavinet and vibraphone). The train cannot speed up (one tempo a score).

### Offline renders of all twenty-five bands (2026-12-04)

`window.__renderBands()` (`src/dev/renderBand.ts`, dev build only) plays each band's eight-bar form into an offline context through the game's own signal path, with every seated musician at full speed, and reads the loudest sample, the average level (RMS) and the share of samples at the ceiling. It reproduced the figures recorded before (Garden: opening four 0.144, whole band 0.189; Workshop whole band 0.168).

**Nothing clips in any band.** Whole-band RMS before levelling ran from 0.123 (Toy Shop) to 0.199 (Under the Sea) against the first eight bands' 0.152 to 0.189, so `Score.trim` was added (a volume trim on every note a band plays) and set on eight bands: Toy Shop 1.35, Dinosaur Valley 1.28, Football Stadium and Cricket Pitch 1.15, Mountains 1.12, In the Car 1.1, Under the Sea and Space Station 0.9. After it **every whole band reads 0.15 to 0.19** (Toy Shop 0.154, Dinosaur Valley 0.163, Stadium 0.155, Cricket 0.161, Mountains 0.167, Car 0.165, Sea 0.188, Space 0.187), peaks 0.80 to 0.96. Opening fours run from 0.09 (Disco, as before) to 0.19 (Space Station). This measures loudness only: **nobody has heard any band from the Pirate Ship on.**

### Planned, not built

Every planned world has its band. If a world is added, a band is a new score plus, where its instruments are not already
recorded, a new sample bank from the approved CC0 sources below (no engine
change). A band written only for recorded instruments costs no download.
A true synth band for the Space Station would need synthesised voices the engine does
not have today: it plays recordings, and the only synthesised music voice in
the code is the plain fallback pluck.

Workshop and Disco share a rhythm-section bank, `kit` (below). Workshop and
Disco have their own frenzy and finale lines; Funfair's and the Pirate Ship's
frenzy lines are still the shared `tuttiFrenzy` arrangement. Since 2026-11-26
every band except the Garden also has a **room** and a **palette** (below).

## Sources (approved 2026-11-25)

Only CC0 / public-domain libraries: free to ship inside a commercial game, no
attribution needed. Each repository's LICENSE file was read on 2026-11-25
before any download, and the sample builder (`tools/build-orchestra-samples.ts`)
refuses any repository not on its approved list.

| Library                                                                                               | Licence                                     | Used for                                                                                                                                                              |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| VSCO-2 Community Edition (`sgossner/VSCO-2-CE`)                                                       | CC0-1.0                                     | The orchestra; muted trumpet and trombone for the jazz combo                                                                                                          |
| VCSL (`sgossner/VCSL`)                                                                                | CC0-1.0                                     | Piano, vibraphone, tenor sax, claps; conga, electric piano and clavinet in the `kit` bank. Also has hi-hat, kick, snares, toms, cowbells for rock and disco           |
| Karoryfer (`sfzinstruments/karoryfer.*`: big-rusty-drums, meatbass, emilyguitar, weresax, growlybass) | CC0-1.0                                     | Upright bass, brushes, ride, kick, sidestick, jazz guitar; kick, snare, rimshot, hats, crash, toms (big-rusty-drums) and electric bass (growlybass) in the `kit` bank |
| FreePats (freepats.zenvoid.org)                                                                       | CC0 per bank (not yet re-checked at source) | Not used yet. Wanted for Hammond organ, electric piano and distorted guitar                                                                                           |

Excluded: anything share-alike, non-commercial or "custom" licensed (Salamander
drums, jRhodes, Philharmonia, and others).

The `kit` bank (`tools/bands/kit.manifest.json`, `npm run samples -- kit`,
about 200 KB) is 13 instruments: kick, snare_kit, rimshot, hat_closed,
hat_open, crash, tom_hi, tom_lo (all `karoryfer.big-rusty-drums`), ebass and
ebass_stac (`karoryfer.growlybass`), and conga, epiano and clav (VCSL).

Distorted guitar needed no new source: `Part.drive` (0–1, in
`score.types.ts`) puts a seat through a soft-clip waveshaper and speaker-cabinet
filters (`OrchestraGraph._amp`), which turns the clean recorded jazz guitar into
the Workshop's rhythm and lead guitars at no download cost. The clavinet and
electric piano gaps were filled from VCSL. Known gaps with no free source
found: a true Rhodes, slap bass, finger snaps (the Kitchen uses claps). Each
has a workable substitute.

## How a band is built

1. A manifest per band in `tools/bands/<band>.manifest.json` names each
   instrument, its source repository and its notes.
2. `npm run samples -- <band>` downloads, trims, measures real pitch, and
   packs `public/audio/bands/<band>.mp3` + `.json`.
3. The band's instrument ids are added to `InstrumentId` and the band's name
   to `BAND_SPRITES` in `src/audio/orchestra/SampleBank.ts`; it then loads in
   the background after the orchestra.
4. A score in `src/audio/scores/` seats the musicians. A score may mix its
   own band's instruments with the orchestra's.

## Rooms and set pieces (2026-11-26)

**Rooms.** Each band plays in its own room (`Room` in `score.types.ts`, applied by
`OrchestraGraph.setRoom`, defined in `src/audio/scores/rooms.ts`): a share of the
Garden hall's reverb and an opening tone cutoff. Garden is the hall itself;
Kitchen a small club (half the reverb); Workshop a dry, bright garage (a
quarter of the reverb, tone open at 7 kHz from the start); Funfair an open
bandstand (two thirds); Disco a big glossy ballroom (1.2 times the reverb, tone
open at 6 kHz); Pirate Ship an open deck (0.3 times the reverb, tone open at
6.5 kHz, `DECK_ROOM`).

**Set pieces.** The Frenzy lean-in, fanfare, closing chord, feedback accents and
results chimes (`setPieces.ts`, `ResultsMusic.ts`) are written once as roles (the
crash, the roll, the held chord, the rising call, the chime). Each score's
`palette` (`src/audio/orchestra/palette.ts`) names the instruments that fill
those roles, so the Workshop's lands on a kit and a guitar and the Funfair's on
snare, tuba and trombone, and the Pirate Ship's on snare roll, sleigh bells,
tambourine, timpani, bass drum, pizzicato bass, French horn, violin, flute, harp,
glockenspiel and xylophone. A score with no palette gets the orchestra's, which
is what the Garden uses. The Funfair's and the Pirate Ship's frenzy lines are
still the shared `tuttiFrenzy` arrangement.

## Size

Measured 2026-11-27 on a build made at `150dccd` (`npm run budget`): **6.47 MB initial download, 1.53 MB under Poki's 8 MB cap**, plus 1.34 MB of gun reveal pictures fetched only on demand and not counted. The Pirate Ship's band added nothing to it (it uses the orchestra sprite). The
audio sprites are the orchestra (about 955 KB), the Kitchen (363 KB) and `kit`
(200 KB); the 36 painted instruments add about 0.6 MB; the art is already WebP. Every bank loads at boot, in the background.
Loading only the current venue's band on entering the venue would save up to about
560 KB of boot download, but nothing needs it today.

## Measured, not heard

Offline renders put every band in the same loudness range as the Garden from
the opening group to Frenzy, with no clipping (full-band RMS before the
2026-11-26 changes: Garden 0.189, Workshop 0.165, Disco 0.176, Funfair 0.158).
After the rooms, palettes and the Workshop rework (`b409eaf`): Workshop's
opening four 0.142 RMS against the Garden's 0.144, full band 0.166, Frenzy
0.207, no clipping; the other venues unchanged. The balance bot played gig 1 of
every venue (the five that existed then) through Frenzy with no errors; no offline loudness render of the Pirate Ship's band is recorded here. We can measure audio but not hear it.

## What is left

1. **David listens** to Workshop, Funfair and Disco, to the Workshop rework, and
   to the rooms and per-band fanfares, closing chords, accents and chimes
   (2026-11-26), and signs off or sends notes. His standing request was "could the
   rock band sound more rocky?"; whether the rework answers it is unconfirmed.
2. The Funfair's and the Pirate Ship's frenzy lines are still the shared `tuttiFrenzy` arrangement.
3. **David listens to the Pirate Ship's band**, the newest and the least checked.
4. Bands for the four planned worlds, once their styles are chosen.
