# Poki playtest, build 31b, mobile only (2026-12-31)

Build `granny-spin-splash-poki-2026-12-31b.zip` (version `4cf22e44-9a08-46ae-a0f0-4e435f3ae434`, main `f61831b5`). Ten recordings, 07:35 to 08:01 UTC, all upright phones, all Carnival, all starting in the Garden. The playtest is complete (ten of ten).

Read from each recording's data file (`storage.europe-west4.rep.googleapis.com/poki-playtest-recordings/<id>.json`; the `storage.googleapis.com` host refused the `.webm` this time, the europe host served both) and from frame sheets of nine of the ten videos (12 to 32 frames each). `dc54` was read from its data file only.

This is a qualitative read: where players struggled or drifted off. No durations are compared with earlier batches.

## Per player

Times are seconds from the recording's start. "Left" is `PLAYTEST: resize <w> 1` (the frame closing). fps is Poki's own figure, start to end.

| id | Path | Left | fps | Notes |
|---|---|---|---|---|
| `30b8ddee` | Garden waves 1-3, boss started 23.0, one link (gold 355) | 27.9, 5 s into the boss | 46 to 61 | First throw was a tap. 3 hearts. |
| `925251c6` | Garden waves 1-4, boss 17.9, one link | 33.0, 15 s into the boss | 19 to 60 | Tapped very fast (48 shots in 15 s). Viewport resized 411x768 at 32.6 just before leaving. 3 hearts. |
| `2aae51b7` | Garden wave 1 only, never cleared | 15.5 | 13 to 55 | Flagged `still` at 5.8. 4 shots in 15 s, all full power. Stopped shooting from about 13 s. |
| `b02dc836` | Garden wave 1, `still` at 7.3 | recording ends 12.2, no leave event | 5 to 28 | Pulling, with the power tube showing. |
| `f40d3fa3` | Garden waves 1-4, boss 43.1, lost 1 heart (87.7), two links, boss down to 2 of 8 | 121.7, mid-boss | **3 to 6 throughout** | 3D off from the start (`r3d off auto`). 110 skipped-frame entries. The boss took 78 s of real time and was not finished. |
| `dfc464b3` | Garden waves 1-2, wave 3 started 24.8 | 27.2 | 1 to 46 | Viewport resized to 360x704 at 7.5, two seconds after the first pull. 8 of 9 shots at full power. |
| `42e7ecd3` | Garden wave 1, two shots | 8.2 | **8 throughout** | 3D off. Loading finished 18.6 s before the recording, about 21 s before the first throw. |
| `ad1130c1` | Garden complete (boss 26.7 s, 1 heart lost, chest 1, Bubble Blitz), Kitchen waves 1-2, Chef Chop-Chop beaten (1 more heart lost), chest 2 opened 88.9 | 90.8, two seconds after chest 2 appeared | 3 to 71 | 3D switched on at 0.8 and **off again at 8.0** (`r3d off auto`). `exit, intent` at 31.6. 51 of 70 shots at full power. |
| `dc54107b` | Garden wave 1, wave 2 started 14.4 | recording ends 20.4, no leave event | 6 to 31 | 11 skipped-frame entries. |
| `b90297da` | Garden, one throw at 2.0 | 3.6 | 8 to 19 | Left 1.6 s after the first throw. |

No console error and no `[loop guard]` line in any of the ten. Nobody was knocked out. Nobody saw the win card or wheel except `ad11` (one world change, Garden to Kitchen).

## What the videos show

**1. The look of the world changes under the player in the first seconds.** Every 3D recording opens on the pale flat 2D garden (bright fence, sky, one tree) and one to four seconds later becomes the dense, darker 3D garden (`r3d, late, start` at 0.8 to 4.0 s): `2aae` frame 0.5 against 2.0, `dfc4` 1.0 against 4.0, `9252` 1.0 against 4.0. In `ad11` it then goes back to flat 2D at 8.0 s (`r3d, off, auto`), so that player saw three looks in thirteen seconds, mid-wave. The hands change too (patterned pink sleeves, then white gloves with pink cuffs, at about 7 s in `dfc4` and `2aae`). The scarecrow boss is drawn differently between recordings and within one (`30b8`: orange pumpkin figure at 23.5, a gingerbread-like figure at 27.0, a large top-hatted pumpkin at 28.2).

**2. Targets are hard to pick out in the 3D garden.** The 3D backdrop is saturated dark green with flowers, bushes and a tree in the middle of the play field; the targets are small, far and often the same colours (`2aae` 13 to 16 s: yellow ducks and green minions against a tree, the player has stopped shooting; `dfc4` 23.5 to 25 s: balloons and a chest among foliage). In the boss fight the screen holds the boss, his name plate twice, crows, balloons, rings, splashes and a stream of white bombs at once (`9252` 20 to 32 s, `30b8` 24 to 28 s). Both of those players left 5 to 15 s into the boss with three hearts and the boss at 5 of 8.

**3. Slow phones.** `f40d` ran at 3 to 6 fps for two minutes and `42e7` at 8 fps, both with 3D already off and light mode on (`[light] on ... already light`), so there is nothing lower to fall to. Most others spent their first 3 to 6 seconds at 1 to 19 fps while the 3D world arrived (`dfc4` 1, 3, 5, 7, 10; `ad11` 3 to 12; `b02d` 5 to 14), which is exactly when the first pull is being made. `42e7` waited about 21 s between loading finishing and a first throw.

**4. Pulls go to full power nearly every time.** Power thirds (low / mid / high) in the first 15 s: `ad11` 5/4/59, `f40d` 2/0/14, `dfc4` 0/1/8, `2aae` 0/0/3; clamped share 0.56 to 0.75. Shots land in one lane (`f40d` 0.15/0.05/0.80, `ad11` 0.11/0.17/0.71). The players who pull are not using the range. The two who tapped or flicked (`30b8`, `9252`: clamped share 0.00 to 0.01) had the best accuracy and reached the boss fastest.

**5. The page moves under a pull.** `dfc4`: the viewport changed to 360x704 at 7.5 s, two seconds after the first pull-back, which is the browser's bar showing or hiding as the page is dragged. `9252`: 411x768 twice at 32.6 s, then gone at 33.0.

**6. The Kitchen in flat 2D is nearly empty and dark** (`ad11` 57 to 89 s): a dim brown tiled wall, few targets visible at any moment, a solid black disc under the hearts at the top right through the whole world, and Chef Chop-Chop shown as a pure white silhouette at 78 and 85 s. The player beat him in 16 s and left two seconds after the chest appeared.

**7. A lone chest is where the one long session ended.** `ad11` at 88.9: chest alone on an empty wall, launcher idle, no prompt in the frame; gone at 90.8.

Not a fault: the stretched, striped picture at the end of `42e7` (from 3.2 s of video) and `ad11` (from 90.3) is the frame collapsing as the player leaves. The "tab in background" text over `f40d` is past the end of its 43-second video, which covers 127 s of real time.

Seen but not judged: a column of eight grey discs down the right edge in `f40d` only; white bombs sitting at the bottom edge of the screen in `ad11` and `9252`; a yellow wash over the whole screen as a boss arrives (`ad11` 26, `30b8` 23.5, `9252` 18.5).

## Top five, ranked

1. **The 2D to 3D swap after play has begun (and back again).** Choose once, before the first frame is shown: hold the start on the loading picture until 3D is ready or has been ruled out, and never switch a world's look mid-world (apply `r3d off auto` at the next world).
2. **Camouflaged targets and boss clutter in the 3D garden.** Desaturate and darken the 3D backdrop behind the play field, clear the centre tree and bushes, give every target a light rim or ground glow, and in the boss fight show one name plate and hold back balloons and crows while he is on.
3. **Phones at 3 to 8 fps with no lower gear, and a slow first five seconds everywhere.** Add a floor below light mode (canvas at 1x, no particles, half-rate effects) and, at under about 12 fps, shorten the boss so it cannot take over a minute.
4. **Pull always at maximum, one lane.** Make a short pull or flick the normal shot (a mid-range default), keep the tap-to-throw for the whole game on phones, not three shots, and narrow the sideways range.
5. **The page drags under the pull.** `touch-action: none` and `overscroll-behavior: none` on the page and game box, and `preventDefault` on `touchmove` inside the game.

Also worth a look: the Kitchen's flat fallback (black disc, white-silhouette chef, empty wall) and the chest that waits with nothing asking for a tap.
