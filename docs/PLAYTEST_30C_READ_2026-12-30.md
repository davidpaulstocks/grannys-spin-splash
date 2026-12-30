# Playtest of build 30c, read 2026-12-30 (qualitative)

Build: `granny-spin-splash-poki-2026-12-30c.zip`, version e0146fe3-f6f7-4713-9bce-9f22bd8987bd, playtest started 10:39 UTC.
Eleven recordings (ten short ones, 6 to 49 s, and one long phone session of 8:43 with 24 plays). Read from the data files (console, SDK events, fps) and from frame sheets of four videos (5911 desktop 2D fallback, 5a57 desktop 3D, 0f41 phone upright long session). No error lines in any console; SDK events are clean (gameplay start, stop, hidden-tab). Not compared with earlier batches.

## What happened to each player (first 4 chars of the recording id)
- 6f17, c819, 2468 (7 to 12 s, desktop): loaded, wave 1 started at 2 to 5 s, `still/wave` fired (no input for a while) and they left in the first wave. Nothing played.
- a73d (17 s): wave 1, a chain of 5 and `alive/15`, left at 17 s while still in wave 1.
- 5a57 (23 s) and 57ea (25 s), desktop at 40 to 54 fps: played properly, locked on to creatures (gold rings), reached `alive/15`, `still` then left at about 23 to 25 s, in wave 1, never completing it.
- 94cb (21 s): the only short player to complete wave 1 (at 20 s); left as wave 2 began. Frame rate about 17.
- 5911 (49 s), ce22 (22 s), 5fec (28 s): the 3D drew so slowly that the game switched 3D off by itself (`r3d/off/auto` at 5 to 11 s, frame rates 9 to 17 fps); 5911 sat in wave 1 for 40 s, the tab went to the background.
- 0f41 (long, phone, upright, 19 fps average): the engaged player. Through Garden (waves 1 to 3, boss, chest, prize), Kitchen, Workshop, into later worlds; took boss hits, got hearts, 3D switched on later (`world3d-on` at 205 s). The look and loop clearly work for someone who gets going.

## What it looks like to real players
The 3D garden reads as a rich, painted scene (fence, flowers, tree, lawn stripes, gold lock-on rings, a launcher hand, hearts and a progress bar with padlocks). The player on the 3D path sees a lot of small creatures, soft dust puffs and fog; the targets are small against the scenery. In the 2D fallback frames the first-wave creatures (a pumpkin cluster, a bush) barely move and the bar stays at a sliver: it looks stalled, not broken. The long phone player's frames are busy and exciting (stream of bubbles, tree, chests, a "Fragella Fern" banner at 102 s).

## Where they stop: drifted, not stuck
Nobody died or hit a bug. Eight of eleven left inside wave 1, 7 to 28 s in, mostly after a quiet moment (`still/wave`) or at the wave's end. That is drifting away, not difficulty. Those with bad frame rate (5 of 11 under about 20 fps) saw the 3D drop out and a slow, thin wave.

## Ranked list of what to fix
1. Wave 1 must complete itself fast and visibly (about 15 s) and flow straight into wave 2 with a reward moment; most players leave before it finishes or as it ends.
2. Bring the first hit to within 2 s and keep something to hit on screen during the `still` moments (an idle player sees nothing happen; three left with no play at all in 7 to 12 s).
3. Low-end desktops and phones: 5 of 11 ran at 9 to 19 fps and 4 of those lost the 3D by themselves; the fallback is then slower and emptier than the 3D. Make the fallback as lively as the 3D, and cut per-frame cost (fog puffs, dust) earlier.
4. Targets are small and share the screen with fog and puffs; bigger, higher-contrast first creatures and a clearer pull-back hint for newcomers.
5. The progress bar and padlocks move too slowly in wave 1 (a sliver after 40 s in 5911); first fill should be fast.
6. Tab-in-background exits (Poki shows "Game tab in background") are players leaving; the first minute has to earn their attention.
