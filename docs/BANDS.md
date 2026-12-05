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
| Pirate Ship | Sea-shanty band       | D dorian, 104 BPM (recomposed 2026-12-04; was D minor), a lilt (off-beat eighths a twelfth of a bar late), stomp on one and three, call-and-answer tune | **Built 2026-11-27**, 18 seats for the 18 spinners of its Grand Concert, **written only for instruments already recorded** (the orchestra sprite), so no new download. Line-up: double bass, squeezebox, fiddle, stomping drum, snare and tambourine, tin whistle, guitar, tuba, shaker, clarinet, ship's bell, cello, trombone, French horn, cannon drum, cymbal, harp, trumpet; `src/audio/scores/ship.ts`. Not heard by David |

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
palette is its own drums and mallets. Its finale is its own (marimba runs,
the big drum, congas) and, since 2026-12-04, so is its Splash Frenzy (a
marimba montuno, the flute dancing over it, congas and cowbell).
Checked by the unit tests (in key in every tier, eighteen seats, a root, a
harmony and a tune first); **nobody has heard it**.

### The Castle (built 2026-12-04, recomposed the same day, not heard)

`src/audio/scores/castle.ts`: a **royal court band in D major at 100 BPM**,
straight, eighteen seats, in four (the brief asked for three, which the bar
notation cannot write). It is built the way court music was: over a **ground
bass**, a bass line that steps down the scale and never changes (D, A over C
sharp, B minor, F sharp minor over A, G, D over F sharp, E minor, A), while
the tune above it is a **trumpet voluntary** in dotted rhythm, a violin
descant climbs over the second half and a flute echoes the trumpet's last
notes. Line-up: **tuba, harp and trumpet first**, then kettle drums and
bells, then the rest of the court. Written only for the orchestra's sprite,
so it costs no download. Its room is a stone great hall (`GREAT_HALL_ROOM`:
1.35 times the hall's reverb). Its finale and Splash Frenzy are its own.
Checked by the unit tests; **nobody has heard it**.

### Recomposed 2026-12-04: every band its own piece (not heard)

The owner asked how distinct the music was per world, and for it to sound "like a composer did it. Big variety. Delightful." The honest answer, measured first: **not distinct enough.** Of the twenty-five bands, twenty-one closed on the identical Splash Frenzy (`tuttiFrenzy`), most shared the identical finale (`drivingFinale`), and the seventeen helper-written bands shared between five and seventeen of their eighteen parts note for note with another band (Toy Shop 17, Castle 16, Stadium, Cricket, Speedboat and Train 15). They differed in key, tempo and instrument names, and little else.

So twenty bands were recomposed by hand (the Pirate Ship, the Castle and worlds nine to twenty-five; the Jungle got its own Splash Frenzy). **The first five (Garden, Workshop, Kitchen, Funfair, Disco) were left exactly as they were**, because the owner has heard and approved them. What was applied, band by band:

- **A mode that carries the place**, not just major or minor. The engine learned six more scales (`theory.ts`: dorian, mixolydian, lydian, phrygian, harmonic minor and hijaz) and four more chords (sixths, minor sixths, suspended seconds, diminished). Lydian's raised fourth floats (Under the Sea, Space Station); phrygian's flattened second is heavy and ancient (Dinosaur Valley); hijaz's flattened second under a major third is the sound of the caravan (Desert); mixolydian's flattened seventh is the terrace chant and the open road (Football Stadium, On the Train); dorian is the folk minor of shanties and funk (Pirate Ship, In the Car).
- **A groove that belongs to the style**: a reggae one-drop, ragtime's left hand against a syncopated right, a bossa nova rim pattern, the maqsum hand-drum rhythm, a surf beat, a boogie-woogie bass, a train beat on brushed snare, sixteenth-note slap funk, a stomp-stomp-clap, an alpine oom-pah-pah lilt.
- **A tune a child could sing back**: eight bars written as a question and an answer (bars one to four ask, five to eight answer and come home), built from one small motif that repeats and varies, with a second instrument that answers in the gaps instead of playing over the tune.
- **A harmony that moves**: every band has its own eight-bar chord progression (a ground bass in the Castle, a ii-V turnaround in the Office, a twelve-bar-blues outline in the Bowling Alley, drones and one borrowed chord in the modal worlds).
- **Its own ending**: each of the twenty has its own finale lines and its own Splash Frenzy, written in its style.

| World | Key, tempo | Style | Opens with |
| --- | --- | --- | --- |
| Pirate Ship | D dorian, 104, a lilt | sea shanty, call and answer | bass, squeezebox, fiddle |
| Castle | D major, 100 | court music over a ground bass | tuba, harp, trumpet |
| Beach | B flat major, 84 | one-drop reggae | bass, off-beat guitar, vibraphone |
| Wild West | E major, 144 | ragtime | bass, honky-tonk piano, fiddle |
| Haunted House | C harmonic minor, 92 | a creepy tiptoe, xylophone bones and finger snaps | bass, organ, bones |
| Toy Shop | E flat major, 126 | music-box march | bass, toy piano, music box |
| Under the Sea | F lydian, 76, swung | slow and floating | cello, harp, vibraphone |
| Dinosaur Valley | E phrygian, 86 | heavy low brass | tuba, cellos, trombone |
| Space Station | A lydian, 124 | bright, pulsing arpeggios | bass, arpeggio, vibraphone |
| Football Stadium | C mixolydian, 126 | terrace chant, stomp-stomp-clap | tuba, stadium organ, trumpet |
| Antarctica | B major, 80 | still and glassy, suspended chords | bassoon, vibraphone, piccolo |
| Desert | G hijaz, 100 | caravan dance on the maqsum rhythm | bass, oud, ney |
| Speedboat | B minor, 152 | surf rock, a twanging guitar | bass, organ, guitar |
| Office | F sharp major, 104 | bossa nova | bass, guitar, vibraphone |
| Cricket Pitch | A flat major, 112 | village brass band, euphonium countermelody | tuba, clarinet, cornet |
| Bowling Alley | G major, 140, shuffled | fifties rock and roll, boogie bass | bass, piano, sax |
| In the Car | G dorian, 104 | road-trip funk, slap bass | bass, electric piano, trumpet |
| On the Train | D mixolydian, 128 | train beat, boom-chicka guitar, a two-note whistle | bass, guitar, clarinet |
| Mountains | B flat major, 108, a lilt | alpine yodel with an alphorn | tuba, accordion, yodelling clarinet |

Across all twenty-five there are now eight modes, twenty distinct home keys and tempos from 76 to 152 BPM. `tests/unit/bandVariety.test.ts` keeps it that way: every band outside the Garden and Funfair has a Splash Frenzy no other band plays, every band from the Pirate Ship on has its own finale, every band has its own chord progression, and no two bands share more than three pitched parts note for note.

All twenty are still written for instruments already recorded, so none costs a download. Stand-ins where nothing is recorded: the wood block is the claves, the washboard the shaker, the accordion and squeezebox the organ, the oud and banjo the harp, the ney the flute, the toy piano the piano played high, the yodel a clarinet; **the Space Station is not a synth band** (it is electric piano, clavinet and vibraphone). The train cannot speed up (one tempo a score), and the Castle is in four, not three.

**To hear them: the `?listen` test link** (`ListenScene.ts`, `scenes/listen/`): one button per world; a tap plays that band through the real orchestra as a good gig would build it (the first three musicians, half the band, everyone, the last push, Splash Frenzy, the closing chord), in 25 to 65 seconds. It is a test link and must be removed with `?venue=&gig=` and `?jam=` before submission.

### The first five bands enhanced (2026-12-05, not heard)

The owner, after the recomposition: "Enhance the original music for those initial worlds too. I want them all to sound amazing." He had heard and liked these five, so nothing he approved was replaced: each keeps its key, tempo, feel, tune and opening line-up, and gains what a composer would add next.

- **Garden:** the clarinet stopped holding chord notes and now **answers the flute**, moving where the flute holds still. The harmony gained sevenths, a bass that steps (G, F sharp, E, C, B, E, A, C, D) and a **4-3 suspension at the cadence** (D sus 4 falling to D). The violins climb above their line in the second half, the horn calls a rising fourth at the end of each half, the cellos step toward the next chord. Its Splash Frenzy is the orchestra's tutti with a flute run and held horns on top.
- **Kitchen:** the bass used to climb the same four chord notes every bar; it now **walks** (four notes a bar, the last always a step from the next root). The trombone plays the **guide tones** (the third of one chord is the seventh of the next, so one held note carries each ii-V). The piano comps a two-bar rhythm.
- **Workshop:** at full speed a second guitar joins the hook **a third above** (twin-lead harmony), and the bass pops the octave into every fourth bar.
- **Funfair:** the bass line now moves (F, A, G, C in place of F, F, C, C). The **euphonium sings a countermelody** under the carousel tune, falling where the tune rises; the solo clarinet runs up the chord in the two bars where the tune holds. It has **its own Splash Frenzy**, a circus gallop (it borrowed the orchestra's before).
- **Disco:** sevenths on every chord and a turnaround through A minor 7 that pulls bar eight back to the top; the electric piano plays those sevenths; the octave bass walks up into every fourth bar.

Every one of the twenty-five bands now has a Splash Frenzy no other band plays (`bandVariety.test.ts`). Offline render after the changes: Garden 0.189 RMS whole band (as before), Workshop 0.169, Kitchen 0.142, Funfair 0.154, Disco 0.175; nothing clips.

### Offline renders of all twenty-five bands (2026-12-04, after the recomposition)

`window.__renderBands()` (`src/dev/renderBand.ts`, dev build only) plays each band's eight-bar form into an offline context through the game's own signal path, with every seated musician at full speed, and reads the loudest sample, the average level (RMS) and the share of samples at the ceiling.

**Nothing clips in any band.** `Score.trim` (a volume trim on every note a band plays) was reset for the new arrangements: Cricket Pitch 1.4, Football Stadium 1.3, Dinosaur Valley and Haunted House 1.15, Antarctica and In the Car 1.1, Speedboat 0.95; the earlier trims went with the old arrangements. After it **every whole band reads 0.147 to 0.192 RMS** against the Garden's 0.189 (quietest Cricket Pitch 0.147, Kitchen 0.149, Stadium 0.151; loudest Under the Sea 0.192, Speedboat 0.191), whole-band peaks 0.78 to 0.93, Splash Frenzy peaks up to 0.98. Opening fours run from 0.09 (Disco, as before) to 0.20 (Under the Sea). This measures loudness only. It says nothing about whether the music is any good: **nobody has heard any band from the Pirate Ship on, and Claude cannot hear at all.**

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
