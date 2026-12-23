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

## The Carnival: the player plays the tune, the band is built by playing (2026-12-23, not heard)

The owner, after playing on his phone: "I'm not really hearing much of the music get activated by blasting
these little characters." Measured, the note a splash played sat 11 to 23 dB under the band and 10 to 19 dB
under the splash's own impact. Now every splash plays **the next note of Granny's theme** on the place's
lead instrument (the first seat in the line-up that carries a tune), the splash's own pop tuned to the same
note; quick splashes run up the scale. The lead sits out of the waves (the player is playing its part) and
comes back at the burst. The rest of the band comes in **a layer a bar while the player splashes** and leaves
within two or three bars when they stop; each wave cleared keeps a layer. No score was changed. Details,
measurements and what was not verified: `docs/CARNIVAL_MUSIC_BUILD_2026-12-23.md`.

## The Dry Spell: one theme, twenty-five styles (direction, 2026-12-08)

**This section is the brief for every score from now on and wins over the tables below where they disagree.** The owner, 2026-12-08: the worlds' music was "all kind of pretty similar... how far can we push... so that they're really distinct, and that anyone who knows about music would be actually impressed". Cause, checked the same day: 25 scores on three sets of recordings, all in 4/4 on one grid, no synthesisers, no voices, one reverb. The engine can now do far more (`docs/DRY_SPELL_PLAN.md` section 3): other metres, 45 synthesised instruments, per-score effects, chords that resolve when the band is full.

**Rules for every score**
1. **Granny's theme** (`src/audio/scores/theme.ts`, the Garden's flute tune) is stated by the band's lead voice, in the band's own style: re-barred, re-harmonised, ornamented the way that genre ornaments a tune, but recognisable in its first two bars. A second voice may answer or harmonise it in the second half. The Garden and the Kitchen are not touched.
2. **Unmistakable on at least three of five**: tempo, metre, lead timbre, rhythm, production. The table gives each world's choices; no neighbour on the journey shares more than one.
3. **The first four in the line-up are act one of the show**: a bass, a pulse, the tune and one colour, and they must already sound like the genre (the signature rhythm is in those four).
4. `fx.fullness` so the music opens as the band fills; other effects only where the style calls for them. **Do not set `suspendUntilFull`** (changed 2026-12-08: a chord held on its fourth clashes with a tune that sings the third; only the Space Station keeps it).
7. **One tune, always there (added 2026-12-08 after the owner heard the second Pirate Ship: "zero tune, it just sounds like chaos").** The lead seat plays the whole tune, all eight bars, with no bar of rest, and it is the loudest pitched thing in the band. Other melodic seats DOUBLE that tune (an octave up, an octave down, in thirds or sixths in the second half) rather than playing lines of their own; at most one seat has a counter-melody, and it moves only where the tune holds still. Everything else keeps out of the way: bass on the beats, one instrument holding the chord, one playing the off-beats, ONE percussion part carrying the signature rhythm and the rest marking beats. Never two busy sixteenth-note figures at once. A tune is singable: mostly steps, a clear shape, a phrase that comes back, an ending on the home note.
5. Eight-bar form; every bar's token count must divide the bar; every note in the key (the tests check); seat count equals the world's full band.
6. Write it the way a player of that music would: real rhythm cells, real voicings, a bass line that moves. Never a template shared between worlds.

Journey order (the map, bottom to top or left to right). **Done** = written to this brief already.

| # | Place | Style | Key, tempo, metre | Act one (first four) | Signature | Theme on | Production |
|---|---|---|---|---|---|---|---|
| 1 | Garden | Pastoral chamber orchestra | G major, 96, 4/4 | harp, bass, flute, percussion | flowing eighths | flute | the hall. **Untouched** |
| 2 | Kitchen | Swing jazz combo | C major, 116, swung | walking bass, ride, piano, tenor sax | swing ride, walking bass | (its own tune) | small club. **Untouched** |
| 3 | Workshop | Garage rock | A minor, 136, 4/4 | drums, bass, rhythm guitar, lead guitar | backbeat, palm-muted power chords in eighths | lead guitar through the amp, bent and repeated like a riff | dry garage; keep the existing band, restate the tune |
| 4 | Toy Shop | Music box and 8-bit | C major, 132, 4/4 | `syn_chip_tri` bass, `syn_chip_noise` drums, `syn_musicbox` tune, `syn_chip_square` arpeggio | fast square-wave arpeggios (chords as three-note runs, sixteen to the bar), a wind-up `syn_rattle` at the top of every fourth bar | music box, then doubled an octave up by the chip lead | `fx.crush` (6 bits), no reverb to speak of |
| 5 | Funfair | Carousel waltz | F major, 168 to the quarter, **3/4** (12 steps, 4 to a beat) | tuba (beat 1), snare and cymbal (beats 2, 3), `syn_calliope` tune, glockenspiel | oom-pah-pah; the calliope slightly out of tune (`detuneCents`) | calliope | bandstand; `fx.wobble` a little, like a mechanical organ |
| 6 | Disco | Seventies disco | D minor, 118, 4/4 | kick, octave bass guitar, open hi-hat off-beats, `syn_strings` | four on the floor, bass bouncing root to octave in eighths, string falls at the ends of phrases | strings in octaves | ballroom; `fx.duck` under the kick; keep the mirror ball seat |
| 7 | Bowling Alley | Fifties rock and roll | E major, 168, **12/8 shuffle** (12 steps, 3 to a beat) | slap bass walking a boogie line, piano triplets high up, snare backbeat, honking tenor sax | boogie-woogie bass (1 3 5 6 b7 6 5 3), piano hammering triplets, a pin-crash (`anvil` and cymbal) on the first beat of the form | sax, growled (short repeated notes), answered by guitar | slapback: `fx.delay` one step, low feedback |
| 8 | Office | Bossa nova lounge | F major, 108, 4/4 | nylon guitar comping, soft bass on 1 and the and-of-2, rim-click clave, vibraphone | the bossa clave on the rim (x . . x . . x . . . x . . x . .), guitar chords with sevenths and ninths, `syn_tick` as a typewriter in sixteenths and a `glock` ding at the bar line | vibraphone with `tremolo`, late and lazy | soft lounge; `epiano` pads |
| 9 | Football Stadium | Samba batucada | A major, 132, 4/4 felt in two | surdo (`syn_kick_808` on 2 and 4, low), snare caixa in running sixteenths with accents, agogo (two cowbell pitches), `syn_whistle` | the teleco-teco tamborim pattern on rim or claves; call and response between whistle and band; `syn_crowd` swelling into each chorus | the crowd singing it (`syn_vox_aah`) with brass stabs answering | big open stadium reverb |
| 10 | Cricket Pitch | Calypso steel band | G major, 112, 4/4 | bass (syncopated: 1, and-of-2, 4), congas, `syn_steelpan` tune in thirds, shaker | steel pans rolling long notes as tremolo sixteenths; strummed off-beat guitar; a bat-on-ball `claves` knock and polite `syn_crowd` at the cadence | two steel pans in thirds | sunny, dry |
| 11 | In the Car | Eighties synth-pop | A major, 104, 4/4 | `syn_bass_fm` in sequenced eighths, gated `syn_snare` and kick, `syn_lead_square` tune, `syn_brass` stabs | sequenced bass, big snare on 2 and 4, `syn_tick` as the indicator on every beat, a two-note car-horn fifth at the end of the form | square lead with `fx.delay` (dotted eighth) | wide and glossy; `fx.chorus` |
| 12 | On the Train | Train-beat bluegrass | G major, 126, 4/4 in two | brush snare train beat (sixteenths, accents on the and), bass root-fifth, `syn_banjo` rolls, fiddle | the boom-chicka; banjo forward rolls in sixteenths; a three-note `syn_calliope` whistle chord at bar 8 | fiddle with double-stops, answered by `syn_harmonica` | small and close, `CARRIAGE_ROOM` |
| 13 | Wild West | Spaghetti western | D minor, 100, 4/4 | galloping toms (x . x x), twangy baritone guitar (the jazz guitar with `drive` and `tremolo`), `syn_whistle` tune, `syn_vox_aah` choir stabs | the gallop; a `syn_whip` crack on beat 4 of every other bar; a tolling low bell | a lone whistle, then a mariachi trumpet in the second half | huge and empty: long reverb, `fx.delay` |
| 14 | Desert | Arabic caravan | D hijaz, 96, 4/4 | darbuka maqsum (dum tek . tek dum . tek .: low conga and rim), drone, oud (low plucked guitar), ney (flute) | maqsum; unison melody with ornaments (grace notes, turns); finger cymbals | oud and ney in unison, then strings answering | dry dunes |
| 15 | Jungle | Afro-Cuban 12/8 | A major, 120 to the dotted quarter, **12/8** (12 steps, 3 to a beat) | the bell (x . x . x x . x . x . x) on cowbell, low drum, `syn_kalimba` tune, shaker | the bembe bell against a drum in four; call and response between kalimba and marimba | kalimba | clearing |
| 16 | Dinosaur Valley | Giant stomp | E phrygian, 80, 4/4 half-time | huge drum on 1 (`syn_kick_808` and bass drum), tuba, bone xylophone tune, low trombones | everything low and far apart; footstep silence between hits; horn calls in fourths | xylophone, slow | valley echo |
| 17 | Beach | One-drop reggae | C major, 78, 4/4 | bass (melodic, behind the beat), one-drop kick and rim on 3, off-beat `syn_organ` and guitar skank, `syn_steelpan` | nothing on beat 1; the bubble organ in sixteenth pairs; long gaps | steel pan, with a melodica (`syn_accordion`) answer | warm, a spring-reverb splash on the rim |
| 18 | Speedboat | Surf rock | E minor, 172, 4/4 | surf drums (snare on 2, and-of-2, 4), bass running eighths, tremolo-picked guitar tune in sixteenths (`drive`, `tremolo`), `syn_organ` stabs | relentless tremolo picking; tom rolls into each phrase; a low twang glissando at the cadence | lead guitar | drenched: the wettest room in the game |
| 19 | Pirate Ship | Sea shanty | D dorian, 100, **6/8** | bass, squeezebox, fiddle, stomp and clap | oom-pah-pah squeezebox, crew shouts | fiddle | open deck. **Done** |
| 20 | Under the Sea | Underwater dream | F lydian, 72, 4/4 | sub bass, harp arpeggios, `syn_bell_fm` tune at half speed, `syn_glass` pad | everything slow and blurred; whale-song `syn_theremin` glides; bubble blips rising | FM bells, each note twice as long | `fx.wobble` and `fx.chorus`, long reverb |
| 21 | Castle | Renaissance dance | G mixolydian, 108, 4/4 | tabor drum (x . x x), drone in fifths (cello and viola), recorder tune (staccato flute), lute (harp) | a drone that never moves; the tune in parallel fifths with a shawm (oboe); tambourine | recorder | stone hall |
| 22 | Haunted House | Spooky waltz | D harmonic minor, 138 to the quarter, **3/4** | pizzicato bass tiptoe, pipe organ oom-pah-pah, `syn_theremin` tune, bones (xylophone) | chromatic neighbours; a celesta (glockenspiel) music box; `syn_rattle` and a creaking `syn_wind` | theremin, sliding | mansion: long, dark reverb |
| 23 | Mountains | Alpine polka | C major, 126, 4/4 in two | tuba oom, accordion pah (`syn_accordion`), clarinet in thirds, yodel (`syn_vox_ooh` leaping sixths and octaves) | the polka two-step; alphorn (French horn) calls on open notes; pitched cowbells | accordion, with the yodel breaking the last note of each phrase up an octave | meadow |
| 24 | Antarctica | Glass and ice | E lydian, 80, 4/4 | `syn_glass` pad, glockenspiel pattern, a second glockenspiel pattern one note longer (so they drift), waddling bassoon and pizzicato bass | two patterns phasing against each other; sleigh bells; `syn_wind` | glockenspiel, spread over twice the bars | glacier: bright, long |
| 25 | Space Station | French house | A minor, 124, 4/4 | synth bass, kick, robot voice, hats | four on the floor, the band ducking under the kick, the filter opening | robot voice | **Done** |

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

### Holding music: the travelling theme and the show's hum (2026-12-08, not heard)

The owner: "There is also no audio upon game start, only after 3, 2, 1. This is an audio and music rich game so need a nice soundtrack for menu and holding music in worlds before you start blasting?" Two additions, neither a world's band:

- **`travelling`** (`src/audio/scores/travelling.ts`, in `ALL_SCORES` but not `SCORES`, like `finale`): the music of the map, the pickers and the pause screen. G major, 90 BPM, four to the bar, the Garden's chords, eight bars that loop without a seam. Rule 7: a **music box** (`syn_musicbox`) sings Granny's theme whole; under it a harp rocks through the chord in eighths, a viola holds it, a plucked bass lands on one and three, a shaker breathes on the off-beats, a kalimba drops one bright note every other bar and a flute shadows the tune's outline two octaves down. Seven seats, all driven at full charge, no `suspendUntilFull`, no fullness filter, empty `finale` and `frenzy` lines, the meadow room, `trim` 0.93 (offline: 0.086 to 0.088 RMS, 60 to 62% of the Garden's opening four of 0.143, peak 0.52, nothing clipped). Written only for instruments already loaded: no download.
- **The show's hum** (`HumDirector.ts`, rules in `humRules.ts`): from the moment a show's scene opens its bed plays and over it the place's tune (the first seat of the line-up whose part is written in scale degrees, whole, an octave inside 67 to 74) on one pale voice, a music box through a 2.6 kHz low-pass, in step with the band's clock. It is gone below a mean charge of 0.3 of the whole band and returns, slowly, after the whole band has been quiet for 1.8 s. Offline (`__renderHum`): Garden 0.045 RMS (31% of the opening four), Pirate Ship 0.036 (25%), Space Station 0.039 (27%), Finale 0.046 (32%); peaks 0.27 to 0.32.

Where they play is in `CLAUDE.md` (2026-12-08, holding music). The map's place bands now fade on their own sub-bus (`audioBus.bus('band')`), the travelling theme plays through a second `AudioOrchestra` on `bus('menu')`.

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
