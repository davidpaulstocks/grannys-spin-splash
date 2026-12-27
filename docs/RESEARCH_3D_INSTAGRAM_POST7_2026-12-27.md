# Research: Instagram post 7 (reel DhcADdhgt-P), 2026-12-27

Read-only capture in the owner's signed-in Chrome (no likes, comments or follow). Sources: the page text and 12 frames sampled every 2 s of a 41 s looping video.

## What it is
- Account: **xv.council** (audio "Space Bwoi, Tekken 3"). Caption: **Comment "BUILD" to get my full stack for AI games**. No hashtags on this reel. 1,122 likes, 180 comments.
- Format: a vertical reel of a browser-style 3D space racer (red ship, flying through striped rings and an asteroid field, HUD "P4 ... mph"). It starts as flat, plastic low-poly, then adds one named graphics term at a time until it looks like a film.
- On-screen text, in order: "Claude wrote this entire game in code" -> "Give it these twelve words" -> **Greebles** (panels, vents, real engines) -> **PBR materials** (plastic becomes worn metal) -> **Displacement** (smooth balls become asteroids) -> **Shadow maps** (the tunnel blocks the sun) -> **Plasma exhaust** (paper cones become fire) -> **GPU instancing** (20,000 rocks at once) -> **HDR bloom** (bright parts glow) -> **Motion blur** (now it's fast) -> **Color grade** (the game becomes a film) -> "Comment BUILD for all twelve prompts" -> "Ask for the same game; 'Make it look real' won't help".
- I saw 9 of the 12 words; the other 3 flashed between my samples (possibly in the first 2 s, or on the second loop). Unverified which.
- Note: the page text for the reels view also contained a different account's reel text (promptroad, "11 keywords" jungle cabin, "Comment JUNGLE"); that is the next reel in the feed, not this one. Same idea (a render-vocabulary list), same comment-to-get-prompts funnel.

## Tools, repos, skills named
**None.** No repo, skill, plugin or model is named or shown. The only claim is "Claude wrote this entire game in code". The 12 prompts are behind a comment-"BUILD" lead magnet (not retrieved; not commenting is a hard rule here). The "full stack for AI games" is unverified and unavailable.

## Verification of the terms (general knowledge, all standard and free)
All are standard real-time graphics techniques, available in three.js (MIT) with no paid tooling: PBR = MeshStandardMaterial/MeshPhysicalMaterial; shadow maps = built in (`renderer.shadowMap`); instancing = `InstancedMesh` (already in our strategy as "instanced world"); bloom, motion blur, colour grade = post-processing passes (three examples, or `postprocessing` by pmndrs, Zlib, already covered); displacement = `displacementMap`; greebles = small detail geometry or normal maps; plasma exhaust = particles/emissive sprites. Not re-checked against the live three.js docs in this pass.

## New vs already covered
- Already covered: three.js, `postprocessing`, instancing, mobile draw-call guidance, PBR being unnecessary for a toon look (see RESEARCH_AI_GAMEDEV_LANDSCAPE_2026-12-27.md sections 2.5 and the mobile table; STRATEGY_3D_2026-12-27.md post 4 build order).
- New, small: a **prompting lesson**. Name the specific technique ("HDR bloom", "GPU instancing") rather than "make it look real". Cheap to adopt as a style rule in our scene-polish prompts.

## Worth adopting (for Granny Spin Splash)
1. Vocabulary list as a polish checklist, applied in order of cost on phones: instancing (free win), emissive plus bloom for water/coins/gold (one half-res pass), soft shadow or blob shadows, colour grade per world (cheap, gives each of the 25 worlds identity), particles for splash.
2. **Skip for a Poki phone build**: PBR metal, displacement, volumetric/motion blur, full-res bloom. Poki's players are on weak phones and our own notes show frame cost is the risk; the reel's end look is a high-end desktop look. Test any pass on the throttled phone profile before keeping it.
3. Do not chase the lead-magnet prompts; the list above is already the content.

## Licences and cost
Nothing to licence: no assets or code taken. All techniques are free with three.js (MIT). The creator's "stack" is unknown and probably a paid or lead-magnet funnel (unverified).

## Flags
- Lead magnet ("Comment BUILD"): prompts not obtained, contents unknown.
- "Claude wrote this entire game in code": unverified, no code, repo or demo link shown; the video may be a screen recording of generated renders rather than a playable game.
- Missing 3 of 12 words.
