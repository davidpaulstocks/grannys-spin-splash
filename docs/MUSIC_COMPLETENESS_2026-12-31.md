# The Carnival's music: how complete is the band? (2026-12-31)

The owner's worry: the Carnival's orchestra relies on the player hitting things, so it sounds thin, and the full
orchestra is probably never reached. The code confirms it.

## How the Carnival drove the AudioOrchestra before

- `CarnivalMusic` (src/scenes/carnival/music/) seats `lineup` musicians of the world's score (Garden 12, Workshop 15,
  Kitchen and Funfair 16, Disco 21, the Pirate Ship and every later world 18, the Finale 25; a handheld at most 10).
  `RESERVED_SHARE` (20%) of them are held back for the burst, so `cap` seats play before the end: Garden 10, 18-seat
  worlds 14.
- The lead (the tune's instrument) is played by the player's splashes, not by a seat. The other seats ("the
  accompaniment", cap minus the lead: Garden 9, 18-seat worlds 13) are grouped into layers of 2, 2, 2, 3, 3, 4, 4
  (Garden 4 layers, 18-seat worlds 5).
- A world opened with **zero accompaniment seats**: `LIVE_START` is 0 layers, so only the quiet bed and one tune
  note per splash sounded. Each bar with a splash brought one layer in (two after a 4-splash rush); two quiet bars
  took the extras away again; each wave cleared kept one layer, never the top two (`floorCap`).
- Seats played by charge 0.8 (full part), light 0.3 after 4 s idle, ornaments only on a 4-8 splash streak.
- The boss opened with 2 layers, 60% of them in his middle phase, all only in his last third; the calm before him
  cut to 1 layer. Only the burst after the cage played every seat, lead and reserve included.

Result, by arithmetic (checked against the unit tests and the offline render): a player who splashed steadily heard
the Garden climb from 0 to 9 of its 9 accompaniment seats in about four bars (about 10 s), but any gap thinned it
back to the wave-clear floor (at most 2 layers = 4 seats, and only after two or three clears). A typical wave-by-wave
player heard between 0 and 6 of 12 Garden seats and most of the time under half; the top two layers (all of the top
layer in the Garden's 4) and the reserve were reachable only by sustained play or the burst. Offline render, band
alone (`__renderCarnival`, Garden): RMS 0.018 at the opening, 0.07 after five bars of play, 0.10 in the idle stretch;
Space 0.018 / 0.052; Ship 0.025 / 0.062. The first seconds were nearly silent, the opposite of a finished piece.

## What changed

`FULL_BAND` (build.data.ts): a world now opens with **75% of its layers (rounded up, never the top one)** playing
as a baseline, brought in one layer a bar (so the opening is a gentle build, not a wall). Garden: 3 of 4 layers (6
of 9 accompaniment seats); 18-seat worlds: 4 of 5 layers (9 of 13). A handheld takes 60% of a band already capped
at 10 seats (no more voices than before, so the 40-voice cap is untouched). What the player adds on top is
unchanged: the top layer (a bar's splash), the instruments hit (singers, swoopers), ornaments, spray notes and
accents, brightness, the boss phases, the burst with the reserve and the lead. The calm before the boss still
strips to one layer on purpose. Idle softening (light parts after 4 s) still applies, so an idle player hears a
quiet but complete band rather than silence.

- `layerRules.baseLayers`, `layersFor(..., base)`, `LiveBand` (baseline target, ramp, restore after a turn)
- `music/fullBand.ts`: the switch. `FULL_BAND_ENABLED` constant, and `?fullband=0` in a test-link build for the old
  bare start (also used by `__renderCarnival`, which plays the baseline too)
- tests: `tests/unit/fullBand.test.ts`; the older music tests pass `0` to keep their bare-start scripts.

## Levels (offline render at the speakers, no clipping anywhere, peak <= 0.74)

Band alone, RMS, before -> after: Garden open 0.018 -> 0.075, first5 0.070 -> 0.096, idle 0.082 -> 0.091-0.100,
burst 0.129 -> 0.144. Space open 0.018 -> 0.064, first5 0.052 -> 0.090. Ship open 0.025 -> 0.082, first5 0.062 ->
0.098. Whole mix peak: Garden 0.699 -> 0.729, Space 0.738 -> 0.630, Ship 0.739 -> 0.701. The "build" a player makes is
smaller in dB (Garden +3.0 dB -> +0.7 dB) because the floor is higher; the burst is still louder than the band (Garden
+2.8 dB over the full band, Space +3.0, Ship +1.6). Boss and cage levels unchanged within noise. Not measured:
the other 22 worlds (same code path, same numbers by construction).

## Not verifiable here

Nobody can hear this. Judge by ear: the opening bars (the one-layer-a-bar ramp), whether three quarters of the
band is still too busy under the tune, and whether the top layer still feels earned. Tune `FULL_BAND.share`.
