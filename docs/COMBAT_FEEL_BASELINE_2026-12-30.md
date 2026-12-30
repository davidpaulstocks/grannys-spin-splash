# Combat feel baseline, 30 December 2026 (main at `c0332288`)

Produced by `node tools/combatfeel/run.mjs --both --nolock` (WP-C9; see `tools/combatfeel/README.md`). Phone 390x844, touch, seed 1, tag `phone` = 60 Hz hand-stepped, `phone66` = 66 ms a frame. Hit-point brightness and timing only; they prove order and size, not feel. Frame sheets and `result.json` from the run: `reports/combatfeel-harness/<tag>/` (untracked).

Run to run the game's own randomness varies which creatures are picked, so single numbers move a little (the 66 ms run's boss scenario did not start, so its boss rows are n/a; the 60 Hz run has them).

## 60 Hz

| Row | Target | Now | Status |
|---|---|---|---|
| Impact frame: brightness jump at hit point | +18 or more, back within 6 by 100 ms | peak -10.4..+6.7; at 100ms -12.6 (ordinary hits: s1first_1=-6.1, s2tap_1=+6.7, s3pull_1=-3.2, s3pull_2=-10.4, s5multi_1=-9.0) | FAIL |
| Impact frame: brightness jump, boss hits | +18 or more | -4.0..+10.0 (s6weak=-2.9, s6body=+4.5, s6pull=-4.0, s6final=+10.0) | FAIL |
| Squash visible after a hit (ms with squash >= 0.05) | 50 ms or more | min 0.0 ms (s1first_1=17, s2tap_1=17, s3pull_1=0, s3pull_2=17, s5multi_1=100) | FAIL |
| Reward after impact (kill to first coins / +N), ms | 83 ms (5 frames) or more | 0..0 ms (s1first_1=0, s2tap_1=0, s3pull_1=0, s3pull_2=0) | FAIL |
| Kick: canvas transform amplitude / duration | 4-8 css px, 80-160 ms | 0.0 px, 0 ms | FAIL |
| Target hold (struck creature moves < 4 px for 75 ms) | under 4 px | max 56.1 px; 4 gone at once | FAIL |
| World not held (state.freezeMs in 150 ms after a hit) | 0 | max 260 ms | FAIL |
| Second bomb moves every frame (stalled frames in 150 ms) | 0 | n/a | n/a |
| Boss burst at the hit (water.burst vs hits._hitBoss, logical px) | within 24 | max 242 (s6weak=219, s6body=155, s6pull=242, s6final=210) | FAIL |
| Sound (hit voices, offline render) | U4's numbers | n/a | n/a |
| Cost (hit path vs off; 4x CPU) | within 0.3 ms; frame rate within 5% | n/a | n/a |
| Slow phone (66 ms a frame) | flash on one frame; no hold | n/a | n/a |

## 66 ms a frame

| Row | Target | Now | Status |
|---|---|---|---|
| Impact frame: brightness jump at hit point | +18 or more, back within 6 by 100 ms | peak -0.8..-0.1; at 100ms -25.0 (ordinary hits: s1first_1=-0.1, s5multi_1=-0.8) | FAIL |
| Impact frame: brightness jump, boss hits | +18 or more | n/a | n/a |
| Squash visible after a hit (ms with squash >= 0.05) | 50 ms or more | min 0 ms (s1first_1=66, s2tap_1=0, s3pull_2=0, s5multi_1=0) | FAIL |
| Reward after impact (kill to first coins / +N), ms | 83 ms (5 frames) or more | 0..0 ms (s1first_1=0, s2tap_1=0, s3pull_2=0) | FAIL |
| Kick: canvas transform amplitude / duration | 4-8 css px, 80-160 ms | 0.0 px, 0 ms | FAIL |
| Target hold (struck creature moves < 4 px for 75 ms) | under 4 px | max 5.0 px; 3 gone at once | FAIL |
| World not held (state.freezeMs in 150 ms after a hit) | 0 | max 60 ms | FAIL |
| Second bomb moves every frame (stalled frames in 150 ms) | 0 | max 0 | PASS |
| Boss burst at the hit (water.burst vs hits._hitBoss, logical px) | within 24 | n/a | n/a |
| Sound (hit voices, offline render) | U4's numbers | n/a | n/a |
| Cost (hit path vs off; 4x CPU) | within 0.3 ms; frame rate within 5% | n/a | n/a |
| Slow phone (66 ms a frame): flash shows on at least one frame, no hold | flash >= +18 on one frame; freezeMs 0 | peak -0.1; freeze 60 | FAIL |

Not in the table (n/a by design): Sound (`audio.mjs`, `audio_ana.py`) and Cost (`__carnivalPerf()` at 4x CPU) have their own tools.
