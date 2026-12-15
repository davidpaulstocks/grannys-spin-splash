# Mobile + tablet playtest on build 15c, 2026-12-15 (9 recordings read from the data files; no video watched)

| Player | Length | Path |
|---|---|---|
| dff5 | 253 s | Garden won (39 s), **a 2 min gap before the Kitchen** (map, 161 s), Kitchen failed ("Almost!", 201 s), first blaster bought (209 s), Workshop started (222 s) |
| 0133 | 103 s | Garden, first blaster, **Kitchen won** (99 s, boss soaked in 2 s), rescued |
| 8dd6 | 101 s | Garden, Kitchen failed at 88 s ("Almost!") |
| 0904 | 86 s | Garden, first blaster, Kitchen act 2, **boss arrived and a frame error was thrown at 81 s**; the show restarted at 84 s (the guard's fall-back) |
| f210 | 49 s | Garden act 2 only (the slowest first act: 35 s) |
| 29b9 | 48 s | Garden won (22 s), rescued, left on the map |
| 6969 | 39 s | Garden act 2, left |
| 5066 | 36 s | Garden won (29 s), left at the climax |
| ffcc | 25 s | Left before act 1 |

## What stands out
- **A real error on a phone (0904):** `[loop guard] TypeError: null is not an object (evaluating 'this.data.drawImage')`, at the moment a Dry-ling boss arrived in the Kitchen. The loop guard caught it (the game carried on and restarted the show) but it is the first frame error seen since 12-07. `this.data.drawImage` is Phaser's canvas-texture/render-texture draw with a missing source: look first at the boss's baked warm cone and `BlotPool`/`ColourBloom` render-texture draws on a Safari/WebKit phone (the message form is WebKit's). One in nine, so not fixed yet.
- Phones that reached the Kitchen: three of four (dff5, 8dd6, and 0904's restart) did not beat it; only 0133 won it. The touch ease (built after the 14d read) did not visibly change this in nine players, within the noise.
- Seven of nine won the Garden or reached its act 3; **no one passed 253 s**; most leave in the Garden or on the first map visit.
- The 14d read found phones soaking Sir Blowdry 33%; here 0133 soaked him in 2 s.
