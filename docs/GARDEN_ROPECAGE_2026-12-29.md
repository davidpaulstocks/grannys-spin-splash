# Garden: swing ropes and the corner cage badge (2026-12-29)

Owner feedback on the 3D Garden: the gnome-on-a-swing ropes looked poor (one thin straight line), and the small caged animal top left looked like a target but is not hittable.

## Swing ropes
- `src/scenes/carnival/setpiece/SwingRope.ts` (+ `swingRope.data.ts`): two twisted, Ink-outlined ropes in an A-frame from the swing's fixed point above the screen down to the gnome's picture ropes, with a small knot at each end. The rope strip is baked once per colour into a canvas texture and tiled (two TileSprites and two knots a frame, no per-frame Graphics). They follow the gnome, so they sway with it; they sit behind the gnome (depth 9). Wired in through `SetPieceStage` / `setPieceBits.drawRope`; also used by the pinata and any other roped set piece (monkey vine, spider thread).
- Kill switch: `SWING_ROPE.on = false` brings back the old single line.
- Not done: a visible sag (the ropes are straight, the A-frame gives the shape); a visible branch (the fixed point is above the screen, so the ropes run off the top edge).

## Corner cage as a badge
- `src/scenes/carnival/hud/CageBadge.ts` (+ `cageBadge.data.ts`, `cageBadgeRules.ts`): a translucent Cloud plate with Ink outline behind the corner cage, and three padlock pips under it (grey shut, gold broken, a pop when one breaks). The corner cage is 0.8 of its old size and 85% opaque; the plate and pips fade out and the cage turns solid when the finale cage travels to the middle, whose size is unchanged. Hooked from `CageController.update`; `ArcStage` has three one-line edits (kept at 300 lines).
- The padlock break animation, rattle and auto-pop are untouched.
- Kill switch: `CAGE_BADGE.on = false`.

## Checked
Headless Chrome at 414x896 and 1280x720 (`?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=garden`, gnome thrown with `__setPieceDebug.spawn('star')`): ropes continuous with the art's ropes and the cage badge; no page errors. `tsc`, `eslint src tests`, 300-line check, `vitest`, `build`, `budget` clean.

## Not verified
Real phone and touch, `LOW_POWER` frame cost (two tile sprites a swinger, tiny), the finale cage's hand-off from the badge (seen only by logic, not frame by frame), other places' swing pieces (monkey, spider) with their colours, and the owner's eye on the ropes' thickness.
