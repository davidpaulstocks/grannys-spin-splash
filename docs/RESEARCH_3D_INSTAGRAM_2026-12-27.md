# Research: five Instagram posts on 3D games with AI (2026-12-27)

Read-only study for the "Granny Spin Splash 3D" idea. Method: Instagram opened in the owner's already signed-in Chrome (nothing posted, liked, followed or entered); each reel's video element was seeked and 6 frames at a time tiled onto a canvas and read; the carousel was paged slide by slide. Reel audio could not be heard, so anything only spoken is missing (burned-in captions were read). Comment threads were not expanded except what the page showed (the carousel's comments are only "AI" / "Aislop" jokes). Tool facts were checked with web searches (not installed). Nothing here was run.

**Common thread:** all five are "comment GAME / 3D and I'll DM the list" lead-generation posts. They list real open-source repos and plugins but give no build steps beyond "hand the repos to Claude Code". The most useful concrete material is the repo list (posts 1 and 3), the Epic Unreal plugin and Blender MCP (post 5) and the seven prompts (post 4).

**Overall relevance to a Poki browser game (8 MB initial cap, no external requests, mobile):** most repos are C++/Godot/Unreal-oriented and do not run in a Phaser/Three.js page. What transfers: three.js (post "aipractically" technique list), Jolt Physics as WebAssembly (npm `jolt-physics`, MIT), meshoptimizer (mesh compression, works in web via glTF EXT_meshopt_compression), FastNoise (noise, JS ports exist), Blender via MCP to make low-poly glTF models, Effekseer (has a WebGL runtime), ozz-animation (C++, a wasm build would be custom work). Unreal/Godot-only items are inspiration or an alternative route (Unreal Pixel Streaming is not Poki-compatible).

---

## 1. https://www.instagram.com/reel/DhIEZmkPY1J/ (64.7 s reel)

- **Account:** nafisfaysal (verified, labelled "AI content").
- **Caption:** "Comment «GAME» for all 10 repos. Build 3D games with Claude Code using 10 open-source GitHub repos. Add Jolt physics & Terrain3D, voxel caves & smart NPC crowds, plus rigs, textures & 3D meshes. Save this for your next game." No hashtags. Likes 1,731, comments 1,751. (The page text also appended a different account's caption, aipractically, which is the next reel in the feed: a three.js technique list, see "Bonus" below.)
- **On-screen text / what it shows:** talking-head presenter with cut-ins of GitHub pages and demo GIFs; headline "These repos are insane", "You're struggling" hook; numbered #1 to #3 repos then "first 5", then a checklist (Textures, Character animation, Faster 3D models, Procedural terrain, Custom engine) ticking off; ends "comment GAME and I'll send you all 10 GitHub repositories".
- **Repos visible (read from frames):** Wicked Engine (custom engine, ray-traced lighting demo), JoltPhysics (jrouwe, "Horizon Forbidden West" physics, MIT, 12.9k stars on the shown page), Effekseer (particle effects), Terrain3D (TokisanGames; massive landscapes, grass and trees), godot_voxel / "Voxel Tools" (Zylann; destructible terrain, tunnels), Material Maker (RodZill4, free Substance-style textures), recastnavigation (NPC navmesh), ozz-animation (rigs/animation), meshoptimizer (zeux, faster 3D models), FastNoise (procedural terrain). Frames also show a character rig/animation tool and a recast/Detour NPC demo. Tile names in the gallery frame also read "Effect-TS" (an unrelated tooling tile; ignore).
- **Steps shown:** none beyond "give the repos to Claude Code"; the DM promises a prompt.
- **Relevance:** reuse the list as a menu (see post 3 which names them exactly). **Caveats:** Terrain3D and godot_voxel are Godot add-ons (Godot web export exists but is heavy, ~30+ MB wasm, over Poki's cap); Wicked Engine is a native C++ engine.

## 2. https://www.instagram.com/reel/DfZwDRDhXT7/ (55.4 s reel)

- **Account:** algorithmswithpeter ("AI-generated profile").
- **Caption:** "Claude Code can now help you build FULL video games using just one plugin! A GitHub repository featuring 77 game development skills lets Claude Code work with Unreal Engine, Unity, Godot, and browser-based games. From player movement, combat systems, and physics to level design, animations, and game mechanics... Just describe the game you want, and Claude automatically selects the relevant skills." Hashtags #ClaudeCode #GameDevelopment #GitHub #Unity #UnrealEngine. 2,808 likes, 1,895 comments.
- **On-screen text:** meme-style (Family Guy and Minecraft backgrounds) captions: "Claude Code can now build... a repository packed with... engine, Unity, Godot... from player movement to level design, entire development process? From the initial... without hiring Rockstar? ... and comment GAME". A counter reads **67** at 11 s (the caption says 77; sources disagree).
- **Shows:** Claude Code terminal screenshots, Unreal/Unity/Godot logos, car-game and level screenshots. No steps.
- **Identification (web search):** matches `gamedev-skills/awesome-gamedev-agent-skills` (Apache-2.0, a router plus ~66 skills covering Godot, Unity, Unreal, Bevy, Phaser, PixiJS, three.js, LOVE, pygame, Roblox; install `npx skills add gamedev-skills/awesome-gamedev-agent-skills`). The skill count varies by source (56 to 83 reported); confirm in its README. A different, better-known repo is Donchitos/Claude-Code-Game-Studios (agent team; see post 5).
- **Relevance:** it covers Phaser and three.js, so it is directly usable for our stack. **Caveat:** skills are prompts/knowledge, not engines; quality unproven. We have not read the repo.

## 3. https://www.instagram.com/reel/Dg-IFAHT8XT/ (64 s reel)

- **Account:** artem.novitckii (talking head, burned-in subtitles).
- **Caption:** "comment 'GAME' and i'll send you all 10 free github repos + the prompt to hand them to claude code. claude code can already build real aaa style games, it just needs the right tools: the physics from horizon forbidden west, maps your players can blow up and npcs that find their own way around." Hashtags #claude #claudecode #gamedev #github #aitools. 1,956 likes, 1,495 comments.
- **Shows (the clearest list, with GitHub owners on screen):**
  1. **Wicked Engine** (turanszkij/WickedEngine): ray-traced lighting, a game engine.
  2. **Jolt Physics** (jrouwe/JoltPhysics): used by Horizon Forbidden West and Death Stranding 2.
  3. **Effekseer** (effekseer/Effekseer): particles/effects.
  4. **Terrain3D** (TokisanGames/Terrain3D): Godot terrain, grass, trees.
  5. **Voxel Tools** (Zylann/godot_voxel): destructible voxel terrain, caves.
  6. **Material Maker** (RodZill4/material-maker): "free Adobe Substance" procedural textures.
  7. **Recast Navigation** (recastnavigation/recastnavigation): NPC pathfinding; Unreal and Unity use the same system.
  8. **ozz-animation** (guillaumeblanc/ozz-animation): skeletal animation runtime.
  9. **meshoptimizer** (zeux/meshoptimizer): faster 3D models (mesh simplification/compression).
  10. **FastNoise Lite** (Auburn/FastNoiseLite): procedural terrain noise.
  Then "Game studio" (a car game, a flying-island game and a Minecraft-style "Wildvale" screenshot) as the closing reference, then "comment GAME".
- **Steps:** none; the prompt is DM-only.
- **Relevance:** FastNoise Lite (MIT, has JS), meshoptimizer (MIT, standard in the glTF/three.js pipeline), Jolt (MIT, WASM port `jolt-physics` on npm) and Effekseer (MIT, WebGL runtime exists) are the usable ones for a web game. Material Maker is an offline texture authoring tool (Godot app; exports PNGs). Others are engine-bound. Licences from memory plus searches (Jolt MIT confirmed; others "believed MIT / zlib, verify").

## 4. https://www.instagram.com/p/Dg8OnMJHK_m/ (carousel, 9 slides, posted 14 Dec)

- **Account:** godofprompt (verified).
- **Caption:** "Comment «3D» and I'll DM you the free AI 3D guide. GPT-6.3 Astra can now copy any home into 3D from an iPhone scan..." (iPhone LiDAR scan to a Blender model, outlets and switches placed at height; author's own model built in Rhino; prompts use Blender; "Architects charge around $1,500"). It lists "7 prompts": scan, read scan, clean model, outlets, check, web page, sell home models for $1,500. 12.1k likes, 2,799 comments. **The caption does not match the slides**: the slides are about a 3D racing game, so the caption looks recycled; treat the whole post as low reliability. "GPT-6.3 Astra" is not a model I can verify exists; I did not search for it beyond this note.
- **Slides (read in full; they are the useful part):** cover "GPT-6.3 Astra just built a full 3D racing game in 1 hour. Game studios charge $50,000 for this." Then seven copy-paste prompts (any capable coding model would do; the model name is irrelevant):
  1. **Plan the game before you build:** open-world 3D browser racing game, rainy neon city; write the plan (map size, 3 districts, 4 cars, camera views, first 60 s, 5 hardest parts and how to solve each); no outside assets, everything made with code; wait for OK.
  2. **Build the first car in Blender:** Python scripts that create it from scratch (body, turning wheels, glass, glowing lights, interior); export for the web; show 4 pictures; report triangle count.
  3. **Build the city with code:** roads, lane lines, crosswalks, 3 districts, lit-window buildings, signs, lights, trees, waterfall, bridge, traffic following lanes, pedestrians; 12 building pieces reused (instancing) "so the game stays fast"; show top-down map and 3 street-level pictures; report frame rate.
  4. **Make the car feel good:** speed, brake, steer, drift with a sliding back end; run physics many times a second (fixed timestep); 4 camera views (behind, hood, inside, wide); speed dial, minimap, drift score; list keys.
  5. **Rain, light, reflections:** rain light to heavy, wet reflective road, fog, moving clouds, glow, soft shadows, slight speed blur; keep above 50 fps on a normal laptop; before/after with frame rate.
  6. **Sound, menu and more cars:** all sound synthesised in code (engine pitch, tyres, rain, traffic, hum); start menu with 4 colours and weather; a slow cinematic tour key for recording clips; test the whole game menu to 2-minute drive; give the link.
  7. **Sell branded games for $2,000 each:** web-search 15 brands, table, DM template (marketing, not relevant to us).
  Last slide: "Comment 3D and I'll DM the free AI 3D guide."
- **Tools named:** Blender (free, Python scripting), browser 3D (unnamed; implied three.js/WebGL), Rhino (author's own), a model called "GPT-6.3 Astra" (unverified).
- **Relevance:** a good prompt skeleton. Prompt 1 (plan, list hardest parts, wait for OK), 3 (instance a few pieces), 4 (fixed physics step, camera views) and 5 (performance target with before/after) map directly to a three.js first-person water-blaster. **Caveats:** targets a laptop at 50 fps, not a low-end phone on Poki (Poki phones ran 33 to 52 fps on our 2D game already, see CLAUDE.md); "no outside assets, all code" is the opposite of our painted-art identity; sound-by-code we already do.

## 5. https://www.instagram.com/reel/DghIxKKhg4v/ (46.4 s reel)

- **Account:** nick_saraev.
- **Caption (full):** "Comment "GAME" to get these 5 free Claude Code game dev plugins to build full 3D Games. ... 1. **Claude Code Game Studios**, a pack of 49 AI agents that runs your entire studio (creative director, writers, artists, QA) until release. 2. **The official Unreal Engine plugin**, lets Claude control Unreal directly and pulls from its asset library to build levels, characters, effects. 3. **Blender MCP**, connects Claude to Blender to build scenes, characters, animations and export them to your game. (MCP explained.) 4. **Audio2Face by NVIDIA**, rigs voice lines to characters' faces, lip sync and emotions. 5. **ACE-Step**, generates a full original soundtrack on your computer." Hashtags #claudecode #aigamedevs #unrealengine #blendermcp #audio2face. 3,212 likes, 1,495 comments.
- **Shows:** numbered 1 to 5 cards (blurred at first then revealed) over GitHub/marketplace screenshots: Claude Code Game Studios repo page, "Unreal Engine Skills" in the Claude marketplace ("Control Unreal Editor directly from Claude Code via MCP. Hundreds of tools exposed via Unreal's ToolsetRegistry across 30+ toolsets..."), the `mcp-for-blender` repo, the NVIDIA Audio2Face open-source blog, ACE-Step-1.5 repo.
- **Verification (web search):**
  - Claude Code Game Studios: github.com/Donchitos/Claude-Code-Game-Studios, agent-team template for Godot 4, Unity, Unreal 5; counts vary by version (48 to 49 agents, 37 to 74 skills).
  - Unreal: Epic's official `EpicGames/unreal-engine-skills-for-claude-code-plugin`, in Anthropic's plugin marketplace; also documented as "Unreal MCP in Unreal Editor" on dev.epicgames.com. Gives Claude broad live access to the running editor (Epic warns). Licence not confirmed here.
  - Blender MCP: github.com/ahujasid/blender-mcp (README now "MCP for Blender", PyPI `mcp-for-blender`), MIT code, optional telemetry with a broad data licence (turn it off). Can fetch models via Poly Haven/Sketchfab and call AI 3D generators (Hyper3D Rodin, Hunyuan3D) per its README (not re-verified here).
  - Audio2Face: NVIDIA open-sourced the models/SDK; model weights are under the NVIDIA Open Model License, not a plain open source licence; check terms.
  - ACE-Step 1.5: code MIT, music generated on a local machine, commercial use stated; weights licensing has caveats (some variants depend on Qwen weights with a non-commercial licence).
  - Also found: an official Unity plugin for Claude Code (unity.com/blog/unity-plugin-for-claude-code).
- **Relevance:** Blender MCP is the one most useful for us: Claude drives Blender to produce low-poly glTF blasters, Granny hands, instruments and props, then export `.glb` to three.js. Claude Code Game Studios is a process scaffold. Unreal/Unity routes give high fidelity but ship as native/pixel-stream builds that cannot go on Poki's HTML5 platform, so they are only useful for prototyping or marketing renders. Audio2Face is irrelevant (our characters do not speak) and ACE-Step could make music but our synthesised bands are a core feature. **Caveats:** all of it is local developer tooling, nothing of it runs inside the shipped game.

---

## Bonus: aipractically reel (appears in the feed under posts 1 and 2)

Not one of the five links, but its caption was captured twice. "You asked for a realistic scene built with code only. But you got plastic hills and a flat blue lake." Ten things listed: displacement (real mountains), procedural textures, alpha-cut foliage, instancing, soft shadows, subsurface scattering, planar reflection, animated normals (moving water), volumetric fog, emissive + bloom. "Made with Claude and three.js. No photos, no 3D models from the internet, no AI video." This is a checklist of prompt vocabulary for three.js visual quality; instancing, animated normals for water and bloom are the ones relevant to a water-blaster game on a phone.

## Summary of what is relevant to a Poki 3D version

1. **Engine for Poki:** three.js or Babylon.js in the browser (or Phaser 4 / PlayCanvas); not Unreal, not Godot web (size). Mobile frame rate and the 8 MB initial cap are the binding limits.
2. **Directly usable pieces:** three.js; Jolt Physics WASM (`jolt-physics`, MIT, adds maybe 1 to 2 MB; maybe overkill versus a simple custom ballistic model for water); meshoptimizer and glTF compression; FastNoise-style noise for procedural water/terrain; Effekseer WebGL for particle ideas (or custom three.js particles).
3. **Content pipeline:** Blender MCP (Claude drives Blender, exports glb) plus the owner's existing Flow-made art (image-to-3D services named in Blender MCP's README, unverified); the owner's painted look could be kept by billboarding painted sprites in a 3D scene (2.5D) rather than modelling everything.
4. **Process:** post 4's seven prompts (plan, hardest-5 list, fixed-step physics, camera views, performance target with before/after, tested menu-to-gameplay flow) and Claude Code Game Studios or gamedev-skills as scaffolding.
5. **Unverified or unread:** the model "GPT-6.3 Astra"; the exact contents of the two skills repos; licences of Wicked Engine, Terrain3D, godot_voxel, Material Maker, recastnavigation, ozz-animation, meshoptimizer, FastNoise Lite (believed permissive, not checked); the DM-only "full prompts" and the "free AI 3D guide".

## Sources (links from searches)

- https://github.com/gamedev-skills/awesome-gamedev-agent-skills (via https://github.com/gamedev-skills)
- https://github.com/Donchitos/Claude-Code-Game-Studios
- https://github.com/EpicGames/unreal-engine-skills-for-claude-code-plugin and https://dev.epicgames.com/documentation/unreal-engine/unreal-mcp-in-unreal-editor
- https://github.com/ahujasid/blender-mcp
- https://developer.nvidia.com/blog/nvidia-open-sources-audio2face-animation-model
- https://github.com/ace-step/ACE-Step-1.5 (via https://arxiv.org/abs/2602.00744)
- https://npmjs.com/package/jolt-physics, https://github.com/jrouwe/JoltPhysics
- https://unity.com/blog/unity-plugin-for-claude-code
