# Snake Island in 3D: feasibility (2026-12-27)

Question: can Snake Island become a 3D game where you steer a snake around a real 3D island, and is that a better bet than Granny in 3D?

Read-only study. Nothing was run, built or installed, and Poki's dashboard was not opened. **(M)** = read or counted in the files today. **(R)** = reported in the project's own notes. **(E)** = my estimate. Granny's plan of record is `ROADMAP_3D_2026-12-28.md`.

## 0. The answer

- **Achievable: yes, as one dense island on a phone. No, as the "whole Earth, open world" of the original design document.**
- **Snake Island suits 3D better than Granny does.** Its core verb is moving through a place. Granny's is throwing from a fixed spot.
- **It is not this week's bet.** Granny's 3D is a small layer on a game that is in testing now. Snake Island 3D is a new game: about 25 to 35 helper-days to something shippable (E).
- **Do one throwaway spike**, capped at 6% of a week's usage, starting Fri 1 Jan. It must not take a Granny gate, fit-test slot or helper. The Sunday 3 Jan review reads both results together.
- **Build order if it passes: concept B (3D island arena), then grow it into C (the dream). Skip A.**

## 1. What Snake Island is today

**Source of truth:** `/Users/davidstocks/Desktop/Snake Island Poki 3` (M). It is a git repo with 1,795 commits, started 2026-05-07; last game commit 2026-10-14 (v54c), last commit of any kind 2026-11-20. The local `main` is 5 commits ahead of the last known `origin/main`. I did not fetch, and the project's notes warn that GitHub has been ahead of the Mac before. The older `Snake Island` folder ("final 11", "V4 1402") is March 2026 history.

**Status:** Poki approved v53 for the public (R), and snakeisland.co.uk now sends visitors to `poki.com/en/g/snake-island` with "now lives on Poki" (M). **Unknown: its live numbers since October.**

| | |
|---|---|
| Genre | Top-down wave survival on one island, with growth, a roster of snakes and boss duels |
| Loop | Steer, bite automatically, close your body round a group to crush it, grow. Clear the wave, fight a duel, hatch or buy a snake, next wave |
| Controls | One input: a joystick on touch, or the pointer. Heading turns at up to 4.5 rad/s (M). Autobite is the only attack control since v50 (R) |
| Content | 9 snakes; soldier, special forces, scientist, navy seal, pilot, raider, snake charmer, zombie and boss sprites; shark and bird; acid, burrow, tornado, whirlpool; 18 badges; ally snakes that roam and fight |
| World | One painted island, 4,000 x 2,986 world units. The snake starts 270 units long (180 segments x 1.5). At the roughly 230 units/s implied by a code comment, crossing takes about 17 s (E) |
| Engine | None. Hand-written JavaScript on a 2D canvas. No Phaser, no WebGL, no TypeScript, no package.json |
| Size | One `index.html`: 156,937 lines, 8.2 MB, of which one script is about 123,000 lines. Roughly 34,000 lines are comments. About 1,860 functions, 287 fields on one shared `state` object, 192 in-page test suites |
| Assets | 108 WebP sprites (8.6 MB), including a 4,000 x 4,000 painted map (1.1 MB); 2 music tracks (3.7 MB); effects made in code. Upload zip 15 MB, 125 files |
| Look | Bold cartoon: heavy ink outlines, flat bright colour, a painted map seen from straight above |

**Code quality.** It is well tested and heavily tuned, but it is one shared scope. Rules, drawing, page elements, tests and experiment flags are interleaved. There is no set of pure rule files to lift out, unlike Granny's roughly 590.

**Performance today.** Phones have a 30 fps cap and a render scale of 0.8 or lower. A July note has the median phone at 39 fps; the October work found the GPU process about 93% busy on a desktop, with script at 5 to 8 ms a frame (R). The cost is canvas drawing and page elements, not rules. A WebGL renderer could therefore be *cheaper* than today's for the same crowd (inference, untested).

**Fit-test history (R).** 2:28, then 3:05 (**passed**, July), then 2:46, 2:30, 2:19, and 2:04 for v50. Its first minute was the weak spot: 39% of v50 plays ended there. Results for v51 to v54 were not found in what I read.

**What is reusable**

| Reuse | How |
|---|---|
| The design | Coil-crush, autobite, growth, roster-as-lives, wave ladder, duels, and about 150 notes on what players found confusing or unfair |
| Numbers | Snake, enemy and wave tables, coil geometry, turn rates: copied by hand into typed data files |
| The painted map | Land/sea mask, a height map derived from it, minimap, far-view ground texture |
| Sprites | Enemies as upright cut-outs; snake heads as colour and marking reference |
| Audio, badges, fonts, logo, icon | As they are |
| Poki lessons | SDK event rules, device detection, sound unlock, ad-button rules |
| Not reusable | All drawing code, the camera, most effects, and the test suites that read the page |

## 2. Three concepts

A helper-day here is one helper on one brief for a day. Granny's roadmap budgets 20% of a week for about 4 to 5 of them, so **one helper-day is roughly 4 to 5% of a week (E)**. No concept needs paid tools to start.

### A. 3D models on the current game

*The live game with a 3D snake and enemies drawn by three.js under the existing 2D canvas.*

- **Gameplay change:** none.
- **Technology:** an orthographic, straight-down three.js layer, with the bodies' 2D drawing switched off.
- **Why it disappoints:** from straight above, a 3D snake looks much like the painted one. Tilting the camera would misplace every 2D effect, warning ring and label, because a canvas cannot apply perspective to them. That means redrawing over 100 effects inside a 123,000-line script.
- **Transfers from Granny:** toon material, outline, perf harness.
- **Assets:** 9 heads and one body system; enemies stay as sprites.
- **Cost:** 8 to 12 helper-days, about 40 to 55% of a week.
- **Risk:** high for the gain. It edits a game that is live.
- **30 fps on a phone:** uncertain. It adds a second full-screen layer to a page that is already GPU-bound.
- **Verdict: no.**

### B. A 3D island arena (recommended first)

*A new, small three.js game: the same verbs on a real 3D island, with a tilted camera that follows the snake.*

**Gameplay**
- The camera sits high behind the snake, about 50 to 55 degrees down, and **does not rotate**. Thumb up always means up the screen. This keeps today's one-thumb control and avoids fighting the camera.
- The high angle is a rule, not a taste: **the coil-crush only works if you can see your own body.** A low chase camera hides it.
- Hills, beach, shallows, trees and the pyramid give cover and routes. Rules stay on a flat x/z plane; height is only for looks and speed.
- First version: steer, bite, coil, grow, three waves, one boss. No shop, no roster, no duel arena.

**Technology**

| Part | Approach | Phone budget (E) |
|---|---|---|
| Terrain | Height grid from the painted map's land mask (distance to shore, smoothed), in chunks. Far colour from the map at 2,048 px; tiling grass, sand and rock up close, because the painting blurs near the camera | 15,000 to 20,000 triangles, 6 to 9 draw calls |
| Snake body | The head leaves a path; one tube mesh of about 64 rings by 8 sides is laid along it each frame. No skeleton. Growth changes length and radius. Outline is a second, slightly larger back-face copy | about 2,000 triangles, 2 to 4 draw calls |
| Snake head | One parametric toon head, recoloured and reshaped per species, with a hinged jaw | under 2,000 triangles |
| Enemies | Existing sprites as upright cut-outs, instanced from one atlas; they tumble when hit | 40 to 80 on screen, 1 to 3 draw calls |
| Trees, rocks | Instanced low-poly models, 2 detail levels, sway in the shader | 25,000 triangles, about 6 draw calls |
| Water | One plane, scrolling texture, foam from the shore distance. No reflections | 1 draw call |
| Collisions | 2D circles against the body path, a spatial grid, the land mask. No physics engine | under 4 ms script |
| Light | One light, toon ramp, blob shadows, fog. No shadow maps, no post-processing | |

Whole scene: **60,000 triangles and 40 draw calls**, inside Granny's hard limit of 60 and 60,000.

**Transfers from Granny's 3D work:** `toon.ts` (ramp and outline), the pixel-ratio cap and automatic off switch, the perf harness and its phone profiles, the relief builder for cut-outs, the compression scripts, per-world colour grading, and the asset log. It does *not* need the two-canvas overlay or the projection trick: this game would be three.js alone, with HTML for the interface. That removes one of Granny's main phone risks.

**Assets**

| Asset | Count | Source | Cost |
|---|---|---|---|
| Island ground | 1 | Script, from the owner's map | 0 |
| Snake body and heads | 1 for the slice, 9 to ship | Code and data | 0 |
| Enemies | 3 to 4, then 9 | Existing sprites | 0 |
| Trees, rocks, huts, boats | 12 to 15 | Free CC0 packs (Quaternius, Kenney), recoloured; check each pack's licence | 0 |
| Pyramid | 1 | Modelled in code | 0 |
| Boss | 1, then 4 to 5 | Relief or modelled; image-to-3D only if both fail | 0 to about 16 GBP |

**Poki on AI art:** AI is welcome for concepts, but unedited output and visible AI traces are called out, and developers may be asked for tools, prompts and iterations. This plan needs no AI meshes. If one is used, it follows Granny's route M: paid plan, edited, re-textured, logged. No free-tier output ships, and Hunyuan's licence excludes the UK.

**Cost:** spike 1.5 helper-days; a playable slice 10 to 14; shippable 25 to 35 in total (about 1.2 to 1.6 full weeks of usage, so 4 to 6 calendar weeks beside other work).

**Risks:** a coil that is hard to read at an angle (the biggest); trees hiding enemies; losing the painted charm; and rebuilding six months of tuning.

**30 fps on a phone:** likely on a mid-range phone from about 2020; plausible on a 2019-class phone at pixel ratio 1.0; **unknown** on Android phones with under 2 GB of memory. Only real phones will settle it.

### C. The dream: an explorable island

*B's engine, a bigger and denser island, and reasons to go places.*

- **Gameplay:** free roaming, with waves replaced by things to find and take over. The original hand-drawn map already supplies the plan: runway, aeroplane store, submarine piers, gun and jet-pack store, lookout, snake king's castle, forest, beach. Each is a place to attack and hold. Freed snakes join you, building on the "island of snakes" idea already in the 2D game.
- **Camera:** drops low when you are alone in the grass (the moment being imagined) and rises when enemies are near or you turn hard, so the coil stays readable. This is the least certain part of the design.
- **Extra technology:** chunk loading and unloading, 3 detail levels, tree fade near the camera, climbing (the Emerald Tree Boa), swimming, a save of what is captured, a minimap, wayfinding without words, enemy bases that sleep when far away.
- **Extra assets:** 8 landmarks, 30 to 40 props, 9 snakes, 4 to 5 bosses, 3 ground biomes. About 6 to 10 MB, loaded on demand; first load stays near 3 MB.
- **Cost:** 30 to 50 helper-days on top of B, so 55 to 85 in all (E). That is roughly 2.5 to 4 full weeks of usage, or 3 months at a third of each week.
- **Risks:** an open island can be *empty*. Granny's data shows players leaving within seconds when nothing happens, and Snake Island's own testers wandered out to an empty sea and got confused. A first-time Poki player needs a bite in 2 seconds, not a view.
- **30 fps on a phone:** achievable only with hard limits on view distance and prop count. Expect fog at about 1.5 screens. "Photo-real" is not achievable on a phone in a browser; rich and stylised is.
- **Out of scope:** the whole Earth, countries, multiplayer.

### Side by side

| | A | B | C |
|---|---|---|---|
| Looks 3D to a child | Barely | Yes | Yes, and big |
| Helper-days to ship (E) | 8 to 12 | 25 to 35 | 55 to 85 including B |
| Touches the live game | Yes | No | No |
| Phone 30 fps | Uncertain | Likely, mid-range | Only with strict limits |
| Biggest unknown | Whether anyone notices | Coil at an angle | Whether exploring holds players |

## 3. Sequencing against Granny

**Rules**
1. Granny's gates, nightly fit-test slot and helpers come first. The spike uses none of them.
2. **Start Fri 1 Jan after the 15:00 usage checkpoint, only if the week is at 75% or less.** The usage comes from the roadmap's 20% reserve, which is not to be touched before Friday.
3. It may start Thu 31 Dec if gate G2 says "keep only" or "remove", since that frees the S3 lane's 12%.
4. **Cap: 6% of the week, one helper, one brief.** At the cap it stops and reports, finished or not.
5. Starting earlier is worse value: by Wednesday Granny's toon material and perf harness exist to copy, and only one headless Chrome may run at a time.

**What the Sunday 3 Jan review does**

| Granny 3D arm | Spike passes | Spike fails |
|---|---|---|
| Beat its control | Granny keeps the 3D lane. The Snake slice waits until Granny passes or stalls | Granny only |
| Did not (3D stops for the month) | Structure work stays on Granny; **the Snake slice takes the freed 3D lane**, at most 30% of a week | No 3D anywhere this month |

Granny's stop rule is not evidence against Snake Island. It would show that 3D *feel* does not fix a retention problem, which is a warning for both games.

### Spike spec

**Question:** does steering a 3D snake and closing a coil feel good on a phone at 30 fps?

- **Where:** new folder `/Users/davidstocks/Desktop/snake-island-3d-spike` with its own git repo. The live Snake Island folder is read only: copy the map picture and four sprites out of it. No Poki, no SDK, no push.
- **Stack:** TypeScript, Vite, three.js at the version Granny pins, `WebGLRenderer`. Copy `toon.ts` and the perf harness from Granny's `r3d` branches if they exist.
- **Build:** the terrain from the map mask; one Golden Lancehead (tube body, parametric head, hinged jaw); a touch joystick and mouse steering, 4.5 rad/s; the fixed-heading follow camera with a slider from 35 to 65 degrees; 40 sprite cut-outs that walk at you; autobite; coil-close test with a crush that throws them outward; growth on each kill; 150 instanced trees; water; one 60-second round that restarts.
- **Leave out:** menus, sound beyond 3 effects, waves, bosses, other snakes, saving.
- **Test link:** a local build for a phone on the home network. Hosting it anywhere needs the owner's word.

**Go / no-go**

| Measure | Go | No-go |
|---|---|---|
| Owner's phone, 2 minutes, 40 enemies | median 30 fps or more | under 26 |
| Oldest phone in the house | median 26 or more | under 20 |
| Headless `phone-mid` (4x CPU throttle) | median under 33 ms, 95th percentile under 50 ms | median over 40 ms |
| Scene | 40 draw calls, 60,000 triangles or fewer | over 60 draw calls or 90,000 triangles after one pass of cuts |
| Script chunk | 250 KB gz or less | over 350 KB |
| First load | 3 MB or less | over 5 MB |
| **Coil test:** 3 people who have not seen it, no help | 2 of 3 crush a group within 45 s | 0 of 3 |
| **Want test** | the owner and a child each start another round unprompted | neither does |

Between the columns means one more day, once. **The coil and want tests outrank the frame rate**: speed can be bought with cuts, feel cannot. Headless figures do not measure GPU cost, so the phone rows decide.

**If it passes:** the 10 to 14 day slice of B (three waves, one boss, sound, first-minute script), then a Poki playtest. Go on to C only if the slice's first minute holds players at least as well as the 2D game's.

## 4. Is the dream achievable, and is it the better bet?

**Achievable:** yes, in stages, for one stylised island on a mid-range phone, in about three months of part-time effort. The technology is ordinary. The hard parts are keeping the coil readable from a lower camera and filling an island so nobody is bored in the first minute.

**Better bet than Granny?**

- **This week: no.** Granny has a live test loop, a finished plan and a gap that structure may close. Stopping to start a new game would throw that away.
- **For 3D itself: yes.** Moving a creature through a place gains far more from depth than throwing from a fixed spot. If only one of the two games ever becomes a true 3D game, it should be Snake Island. I would do that before Granny's S4 dioramas.
- **As a business: probably, with a caveat.** Snake Island has passed a Player Fit Test (3:05) and is on Poki. Granny's last four builds read 1:40 to 2:03. But those are different builds, dates and possibly audiences, and Snake Island's later builds fell to 2:04. The live figures would settle this better than anything here.
- **3D will not fix retention by itself.** Snake Island's weak point was its first minute. A 3D version that opens on scenery would do worse.

The owner's instinct, Granny first and Snake Island later, is right on timing. The part I would change: do not treat Snake Island as the harder sequel to a 3D Granny. Treat it as the real 3D game, and Granny's 3D as the place its tools get made.

## 5. What to ask the owner

1. **May one spike start on Fri 1 Jan**, capped at 6% of the week, in a new folder?
2. **How is Snake Island doing on Poki?** Average playtime, day-one return, daily players and share on phones, for the last 30 days. If the 2D game is growing, improving it may beat both 3D plans.
3. **New game or replacement?** I recommend a separate game, so the live one is never at risk. Would Poki list it beside the original? That is a question for his Poki contact.
4. **Which island?** The hand-drawn one with the runway, piers and castle, or the current painted one? I recommend the current one for the spike and the drawn landmarks for C.
5. **Does the look have to be realistic?** I recommend bold and cartoon, matching the logo. Photo-real will not run on phones.
6. **Which is the oldest phone available for testing**, and can two or three children try it for five minutes?

## 6. What I did not verify

- Live Poki numbers, and whether GitHub holds newer Snake Island commits.
- Any frame rate: none was measured today, and every figure for B and C is an estimate.
- Helper-day and usage figures, which are scaled from Granny's roadmap budget, not from finished 3D work.
- Licences of individual CC0 packs, and competing 3D snake games on Poki (not researched).
- The game itself was not played. The loop is described from code, notes and capture frames.
