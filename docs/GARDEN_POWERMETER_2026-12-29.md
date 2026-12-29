# Garden pull power meter (2026-12-29)

Owner: "Wouldn't it be better for the depth cue to be like a standard kind of power meter... like you get on the Nintendo Switch Sports golf, where you can tell how powerful it's going to be by how much you charge the indicator."

## What it is (kill switch `POWERMETER_ON` in `src/scenes/carnival/powermeter/powermeter.data.ts`; `?powermeter=0` in a test build)
- A chunky vertical gauge (Ink outline, Cloud rim, dark well, gold-to-orange liquid) that stands at the launcher's height, 190 px right of the screen's middle (left only if the press began well right of the middle; latched for the pull so it never flips). Only while the sling is pulled (also on a desktop drag-back); fades in 80 ms, snaps down in about 110 ms on release.
- Fills continuously with no lag from `depthFor(DepthFire._power)`, the same power and depth range the landing mark uses (no separate calculation). Gauge = how hard; the landing mark = where.
- Three row ticks (rows of the creature lanes, `rowTicks` from the lane thirds through `depthAt`) with 1, 2 and 3 pips beside each band; a gold handle line and a round knob at the current level; a mint band and arrow at the nearest live creature's depth (the knob turns mint when the level is on it); a gold glow, beating knob and a short flash at a full pull. No words.
- The landing mark's inner closing ring is not drawn while the meter is on (redundant); the mark's gold at full, its perspective and the bomb ghost stay.
- Baked pictures, pooled, nothing drawn per frame; no flash or beat on `LOW_POWER`. Hooks: `PreviewLine._drawGauge` (one line), `attachDepthFire` (three lines).

## Seen (headless Chrome, touch drags at 414x896 and mouse at 1280x720, sound off)
`reports/powermeter-phone-0-25-50-75-100.jpg` (pulls 5/25/50/75/100%), `reports/powermeter-desktop.jpg`, `reports/powermeter-killswitch-phone.jpg` (`?powermeter=0`, no bar).

## Not verified
A real phone, a real thumb (the bar's place was chosen to clear the stick and FIRE zones by eye), whether a 7 year old reads the pips; frame cost; the first three shots saturate a light pull (the existing forgiving floor), so the bar jumps to full early then; the bar can sit over a tree or bush and relies on its outline for contrast. Row ticks come from the lane thirds, not from measured creature rows.
