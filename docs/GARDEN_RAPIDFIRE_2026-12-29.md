# Garden rapid fire (2026-12-29)

Owner: 4-hit creatures cannot be hit, the swinging gnome leaves early, and throws cannot come in quick succession.

Causes: the one-bomb rule made the next throw wait for the bomb in the air; reload 450 ms with a 160 ms press buffer; hold gap 300 ms and auto cadence 400 ms; quick lobs counted half a splash on multi-hit creatures (a 4-hit one took up to 6 taps); sponge knight and gnome needed 4 hits, the set-piece gnome 3 with a 9.2 s stay.

Now (all numbers in `src/scenes/carnival/rapidfire/rapidfire.data.ts`, Garden only): cooldown 180 ms (220 on phones), up to 4 bombs in flight (3 on phones), 2 and 420 ms while a boss is out; lobs count a full splash; creatures take at most 3 hits (knight 3, gnome 2, set-piece gnome and duck 2); a hit raises the body's hit radius 1.4 times for 260 ms; the swinger swings 4 times of 2.9 s with a pause at each end and, if hurt, swings 2 more; a creature that leaves hurt pays 20% of its gold per hit (max 50%).

Switches: `RAPID_ON` in the data file, `?rapid=0` in test-link builds. Measured with `tools/r3d/rapid-run.mjs` (headless Chrome, synthetic clicks): burst of presses 100 ms apart 1.25 -> 4.6 throws a second (desktop), bombs in the air 1 -> 4 (3 on phone); boss falls in 14 s of weak-point clicks instead of 12.8 of 18 hp left; a 170 ms spammer reaches wave 2 at 32 s (was 40 s) and wave 3 at 56 s (was 75 s); the swinger stays about 19 s when hurt once (8.5 s before). Not verified: real touch, real players, balance bot.
