# Research: a 3D Granny Spin Splash (2026-12-27)

Scope: how to make the Carnival a 3D game (3D catapult/blaster, 3D creatures, camera movement) and still ship on Poki. Research only; nothing installed. **Confidence key:** facts marked (V) were seen in a search result this session; (U) are from my own background knowledge and were not re-verified; star counts and prices drift, so check before relying on them. The search tool returned mostly blogs and forums, not vendor pages, so exact bundle sizes were mostly not obtainable and are marked as estimates.

The owner's Instagram posts could not be watched by this helper (no video access); strategy below is from the brief only.

## 0. What we are starting from (repo facts)

- Phaser **3.90** (`package.json`), TypeScript, Vite. No `three` dependency today.
- `src/scenes/carnival/**`: 1,039 `.ts` files, of which about 450 import Phaser; the other ~590 are pure TS (rules, data, timing: `*Rules.ts`, `*.data.ts`, `aimLead.ts`, `waves/`, `payout/`...). That 57% pure share is the asset that makes a port plausible. The Phaser-touching 43% is rendering, tweens, particles, input and UI.
- Poki constraints (CLAUDE.md section 3): under 8 MB initial, more may load on demand, 640x360 up to desktop and phones, no external requests, SDK only through `poki.ts`. Poki says mobile/tablet support is mandatory for HTML5 games (V, sdk.poki.com).
- The game is played by 4 to 8 year olds on low-end phones, and measured "LOW_POWER" phones already ran 33 to 52 fps with 2D (CLAUDE.md). **A 3D scene is the single biggest frame-rate risk in this plan.**

## 1. Engine options for the web

| Engine | Version / licence | Size to ship | Mobile | Poki | TypeScript | Fit with our code |
|---|---|---|---|---|---|---|
| **Three.js** | r185 / npm 0.185 seen (V); MIT (U) | core is roughly 125 KB gz after tree shaking (a forum thread gave 125 KB gz at 0.181 (V)); loaders/decoders add more | WebGL2 everywhere; WebGPU backend exists with auto WebGL fallback via TSL (V) but iOS WebGPU was broken until iOS 26.4 (V), so ship WebGL | no Poki-specific guide found (V); it is plain HTML5, so SDK works as today | official types (`three-ts-types` project, V) | Best: renderer only, logic stays ours |
| **Babylon.js** | 9.x (9.26.x patch news seen, V); Apache-2.0 (U) | tree-shakeable with deep imports; forum threads show big variance (V); expect 400 KB to 1 MB gz for a modest game (U, estimate) | WebGL2/WebGPU, good | **Poki has an official "Babylon.js and Poki" page and names live games: Shell Shockers, Tunnel Rush, Temple Run 2 (V)** | written in TS, best-in-class | More engine than we need; heavier; nicer built-in animation, physics, GUI |
| **PlayCanvas** | engine 2.24.x seen (V); MIT; editor front end now open source MIT (V) | small engine (minzipped badge not read; historically about 300 to 400 KB gz, U) | WebGL2/WebGPU, very mobile-focused | HTML5, no special page found | TS typings | Strong if we wanted a visual editor, but it pulls our scenes into its entity model and cloud editor; poor fit for a codebase of 450 Phaser files |
| **Godot 4 web** | 4.6 docs seen (V); MIT | WASM about 15 to 40 MB (U); default **single-threaded** since 4.3 and called more compatible with Poki-type hosts (V) | WebGL2 only via Compatibility renderer (V) | Poki lists Godot among supported engines (U) | GDScript, not TS | Throws away all 590 pure TS files and the 8 MB budget is blown by the runtime alone: **reject** |
| **Unity WebGL** | Unity 6 (V) | docs: Brotli, size-optimised LTO; smallest community-reported build 1.8 MB (built-in) / 3.5 MB (URP), old figures (V); empty Unity 6 build about 200 MB RAM in the tab (V) | heavy on low-end phones; memory crashes | Poki accepts Unity (U) | C# | **Reject**: throws away all TS, memory risk |
| **Unreal 5** | no HTML5 export since 4.24 (V) | n/a | n/a | Pixel Streaming = video of a server GPU, not acceptable (V, and per the brief) | C++ | **Reject as runtime** (see section 2) |
| **Phaser 3 + 2.5D tricks** | current stack | 0 | fine | fine | fine | Cheapest; see option B/C |
| **Phaser 4** | released 2026-04-10, 4.2.x seen (V) | similar to 3 | WebGL2 render-node renderer | fine | fine | **It removed its small 3D classes (`Mesh`, `Plane`) and says 3D comes "in the future" (V)**, so Phaser 4 gives no 3D. Upgrading is unrelated to this goal and would be a migration of 450 files |
| **Phaser + Three.js hybrid** | n/a | Phaser + Three about 1.3 MB gz total (estimate) | two WebGL contexts is the risk on phones: share one context or use two stacked canvases and accept the cost | fine | fine | **Recommended shape** for options A and B (below). No official integration found (V), community pattern: Three renders to its own canvas under a transparent Phaser canvas, or Phaser's `Extern` game object is avoided |
| New light engines | not researched in depth: Babylon-lite style engines, `ogl`, `regl`, `luma.gl`, `Needle`, `Orillusion` (U) | ogl is about 30 KB (U) | ok | n/a | partial | Possible for a tiny toon renderer, but no skeletal animation/loader ecosystem: more work than Three.js, not worth it |

### Mobile and shader notes (V unless marked)
- Safari shipped WebGPU with Safari 26 (Sept 2025). It was unusable on iOS 26.x until a fix landed in 26.4. **Ship the WebGL2 backend; treat WebGPU as an optional later gain.**
- Toon outlines: `OutlineEffect` works only with `WebGLRenderer`; `ToonOutlinePassNode` with the WebGPU path. A cheap, safe alternative that works everywhere is an **inverted-hull outline** (a second back-face mesh scaled along normals), about +1 draw call per character and no post-processing. Prefer this on phones.
- Compression: **meshopt** (`EXT_meshopt_compression`) compresses geometry, animation and morph targets, decodes fast and is recommended for animated characters on mobile; Draco usually gives a smaller file but a larger decoder and slower decode and covers only geometry; **KTX2 / Basis Universal** keeps textures in GPU formats and cuts VRAM (V, from the 2026 guides). Tools: `gltf-transform` (CLI, `meshopt`, `draco`, `etc1s`/`uastc` KTX2) and `gltfpack` (U). Three.js needs the meshopt decoder set on `GLTFLoader` and the KTX2 transcoder (basis) files shipped locally (they are static assets; no external requests).

### Recommendation on engine
**Three.js on WebGL2, with Phaser kept for everything 2D.** Reasons: smallest credible runtime, the biggest asset ecosystem, TS types, MIT, no fight with our scene structure. Babylon is the credible alternative if we want an official Poki recipe and built-in physics/animation blending; its cost is size and an unfamiliar API for a 1,000-file codebase. Do not pick PlayCanvas (editor lock-in), Godot, Unity or Unreal.

## 2. Unreal, Blender, Godot, Unity as authoring and automation tools

### Unreal Engine 5 as an asset tool (not a runtime)
- Runtime: dead end for Poki (HTML5 removed at 4.24; Pixel Streaming streams video from a GPU server, per-session cost) (V).
- Useful uses: (1) model/animate/light/bake in UE and **export** (glTF exporter plugin ships with UE; Datasmith for scenes (U)); (2) **render cinematics** with Movie Render Queue to image sequences and turn them into sprite sheets or short loops (feeds option C); (3) bake lighting into textures. Honest view: for a stylised kid game, Blender does all of this with a far lighter toolchain (UE5 install about 50 GB+ (U), editor needs a strong GPU). UE is justified only if the owner already likes it for cinematics.
- How Claude can drive it (all via the editor's built-in Python Editor Script Plugin and Remote Control API, so no C++ compile, V):
  - `unreal-engine-mcp` on PyPI (Python; Remote Control API + in-editor Python) (V).
  - `UEMCP` by ATDev (PyPI `uemcp`; `claude mcp add unreal -- uvx uemcp`; needs "Enable Remote Execution" in Project Settings) (V).
  - `runreal/unreal-mcp` (TypeScript, npx, Python remote execution) (V).
  - `ChiR24/Unreal_mcp` (TypeScript, game dev automation) (V).
  - `aadeshrao123/Unreal-MCP` (needs a C++ bridge plugin) and `kvick-games/UnrealMCP` (V).
  - Licences, star counts and last-commit dates were **not** visible in the search results; check each repo page before use. Prefer a Python-remote-execution server over the C++ plugin ones.
- Control surfaces without any MCP: Python `unreal` module inside the editor, headless `UnrealEditor-Cmd -ExecutePythonScript`, and the Remote Control HTTP/WebSocket API (U).

### Blender (recommended authoring tool)
- **Blender MCP** (`ahujasid/blender-mcp`, now renamed `mcp-for-blender`; Python; it ran an 'open source MCP to use Blender with any LLM') had about 28.6k stars at a Sept 2026 snapshot and about 34k in another listing (V, figures conflict). Can create objects, set materials, run arbitrary `bpy`, and pull from Sketchfab/Poly Haven/Hyper3D (V from README listing; check licence, MIT per my memory (U)).
- Without MCP: `blender -b file.blend --python script.py` runs headless; `bpy.ops.export_scene.gltf` exports GLB with Draco; render to PNG sequences headless (option C). Blender is GPL, but **exported files and renders are not encumbered** (U).
- glTF post-processing is done outside Blender with `gltf-transform` / `gltfpack` (meshopt, KTX2).

### Godot and Unity MCP (only relevant if we pick those engines, which we should not)
- Godot: no canonical server; `Coding-Solo/godot-mcp` is widely listed, others (`bradypp`, `yanhuifair` claims 386 tools, `hi-godot/godot-ai`) (V). No reliable star data.
- Unity: `CoplayDev/unity-mcp` ("MCP for Unity", release 10.3.0 dated 2026-10-04) is the most prominent; also `justinpbarnett/unity-mcp` (1,971 stars, undated) and `IvanMurzak/Unity-MCP` (V).

## 3. AI 3D asset pipelines and free libraries

### Generators (prices and plans are from third-party comparison blogs, V, and conflict; verify on vendor pages)
| Tool | Licence / terms | API / price signal | Notes for our use |
|---|---|---|---|
| **Tripo** | free tier generations reported CC BY 4.0; paid = commercial (V, check) | image-to-3D API about 20 to 40 credits, about $0.20 to $0.40 a model (V) | Fast; has auto-rig and animation presets (U, verify); decent for stylised characters |
| **Meshy** | free tier non-commercial; paid commercial (V) | about 20 to 35 credits a model; API access plan tier unclear (V) | Auto-rig + animation library (U, verify); texture quality good |
| **Rodin / Hyper3D** | API behind a Business route (V) | n/a | Highest geometry quality, also used by Blender MCP |
| **Hunyuan3D 2.x** (Tencent) | Community licence with **territory exclusions and user-count conditions** (V); read before commercial use | self-host about $0.05 to 0.10 an asset, or Tencent Cloud about $0.38 a textured model (V) | Open weights, can run on a rented GPU |
| **TRELLIS / TRELLIS.2** (Microsoft) | MIT (V, for TRELLIS 2) | self-host | Good quality, open |
| Stable Fast 3D, Luma | not researched | | Lower priority |

Honest quality note: all of these give **organic, high-poly, messy-topology** meshes with baked textures. For a stylised kid game they need (1) retopology/decimation to roughly 3k to 8k triangles, (2) texture atlas shrink to 256 to 512 px, (3) rigging. Plan on a **cleanup pass per creature in Blender** (Claude can script decimate, UV-pack and bake via `bpy`, but a human eye for silhouette is wanted). Our existing painted 2D creatures (24 villains, 138 visitors, 78 launchers) are an advantage: **image-to-3D from our own painted sprites keeps the art style and ownership** (the owner owns the 2D art; AI output licensing depends on the paid tier).

### Rigging and animation
- **Mixamo** (Adobe): free auto-rig and animation library for humanoids; Adobe community posts say royalty-free commercial game use is allowed, restriction is on reselling the assets and on ML training (V, forum-sourced, not Adobe's terms; read the official FAQ before relying). Works for the humanoid Granny; **not** for blobby creatures.
- For non-humanoid creatures: **procedural motion in code** (squash/stretch, bob, wobble, hit flinch on a static mesh or a few bones). That is what the 2D game already does with tweens, and it is far cheaper than authored animation. A 5-clip set (idle, hit, fly, laugh, defeat) per boss is a reasonable authored target.
- Auto-rig inside Tripo/Meshy (U): verify output and licence on their sites.

### Free CC0 libraries (V from search, per-pack licence still to be checked on each page)
- **Quaternius**: large CC0 packs, rigged/animated characters, glTF/GLB/FBX; no attribution needed.
- **Kenney**: CC0 low-poly 3D kits including animated characters, glTF included.
- **Poly Pizza**: per-model licence, **mostly CC-BY**, some CC0 (credit line needed).
- Also (U, not searched): Poly Haven (CC0 models/HDRIs/textures), ambientCG (CC0 PBR textures), Sketchfab (mixed CC0/CC-BY, filter by licence), KayKit (CC0), OpenGameArt.
- Use: stand-in props, platforms and a first greybox so the whole pipeline (load, camera, picking, compress) can be proven **before** paying for bespoke art.

### Mobile 3D budget for a low-end phone (U; engineering rules of thumb, tune by measurement)
- Whole scene on screen: 40k to 80k triangles, **under 60 draw calls**, one directional light, no real-time shadows (use a baked blob shadow quad), no post-processing, fog instead of skyboxes, pixel ratio capped at 1.25 to 1.5 (matches the existing `LOW_POWER` cap).
- Hero models: launcher 2k to 4k tris, Granny arms 3k to 5k, creature 1.5k to 4k, boss 6k to 10k.
- Textures: 256 to 512 px atlases per character, KTX2 ETC1S for flat/painted colour (about 8x smaller than PNG on the wire, a fraction of the VRAM), UASTC only where banding shows.
- Size estimate for 8 MB: runtime (Phaser + Three + decoders) about 1.5 MB gz; 3 to 4 MB for the starting world and shared assets; each further world on demand at about 400 to 700 KB (backdrop meshes, 6 to 8 creatures, 1 boss). 25 worlds x 600 KB = 15 MB on demand, which is fine as long as the **initial** download stays under 8 MB (the existing on-demand loaders in `onDemandArt.ts` and `artGate.ts` already do the plumbing for 2D).
- Painted backdrops in the 3D version can stay as 2D layers (see option B): a layered painted world is far cheaper than modelled environments.

## 4. Options and recommendation

### Option A: full 3D (Three.js scene, 3D models, 3D camera)
- Architecture: keep Phaser as the shell (scene flow, HUD, menus, SDK, save, audio, the 450 UI-heavy files). Add `src/render3d/` owning a Three.js `WebGLRenderer` on a canvas **beneath** the transparent Phaser canvas (CSS stacking), with the 3D camera, scene graph, glTF loader and a `World3D` adapter. Targets are logic objects in the existing pure TS (position, velocity, hp, hit radius on a **2D logic plane**); each frame the adapter maps logic (x,y) to a 3D position (z from depth lanes) and the hit test **projects the 3D object's centre to screen** and reuses today's screen-space hit/lead/lock code. Camera moves (sway on aim, dolly on boss entrance, shake, orbit on win) are pure presentation.
- Reusable: the ~590 pure TS files almost unchanged (waves, formations, chain, hearts, payout, economy, launcher collection, charge blast numbers, funnel/Poki). Rewritten: every Phaser-drawing file that draws a character, bomb, impact, particle, backdrop (`Arc*`, `Boss*`, `Cage*`, `*Fx`, `win/`, `impact/`, `rails/`, `launchers/`): on the order of 150 to 250 files by rough count, plus a new asset pipeline.
- Cost (estimate, one Claude lane plus the owner): **8 to 12 weeks** to parity for one world and its boss; **6+ months** for 25 worlds and 78 launchers in 3D, dominated by art, not code. Art budget: about 24 villains + 25 singers + about 40 creature types + 78 launchers + 25 worlds = **~190 3D assets**, which is only credible through image-to-3D plus automated cleanup.
- Risks: low-end Android/iPhone frame rate and RAM (two canvases = two contexts); loading size; **loss of the hand-painted look the owner's audience likes** (3D from AI looks generic unless toon-shaded and tightly art-directed); touch aiming accuracy against moving 3D targets (screen-space projection mitigates); regression of everything tested over weeks (hit/lock, bottom safe band, perf work).
- Verdict: **highest payoff, highest risk; do not commit before a 2-week spike proves frame rate on a low-end phone.**

### Option B: cheap 3D feel (2.5D hybrid)
- Keep the painted 2D world as parallax layers and all 2D creatures. Add a Three.js overlay canvas only for the **hero objects**: Granny's launcher and arms as a 3D model seen over the shoulder (a rig view already exists in the repo from the barrel-view work, `src/scenes/show/rig/`, `public/sprites/rig/`), the water bomb, and the boss as a 3D model with the 2D HUD around it. Add camera feel to the 2D world with layered parallax tied to aim, scale-by-depth, a dolly zoom on charge and boss entrance, shake, and lens vignettes (cheap CSS/Phaser camera effects).
- Reusable: nearly 100% of the Carnival; new code is `render3d/` plus the launcher/boss adapters (about 20 to 40 new files).
- Cost: **3 to 5 weeks** for a playable vertical slice (one launcher, Granny arms, one boss, one world, camera moves); **8 to 10 weeks** to cover all 78 launchers (launcher models come from image-to-3D of our painted launchers, cleaned to 2k tris) and all 24 bosses.
- Risks: mixed art styles (3D hero on 2D painted world) can look pasted-on; mitigate with toon shading, an inverted-hull outline, a baked ground shadow and matching light direction. Two-canvas cost on phones, but the 3D layer is small (a few thousand triangles).
- Verdict: **best value; delivers "3D gun, camera moves, immersive feel" with a 2D game that already works.**

### Option C: pre-rendered 3D (Blender -> sprite sheets)
- Model or AI-generate characters and launchers, render turntable and animation frames headless in Blender (`blender -b --python`) to transparent PNG/WebP sheets; keep the 2D engine. Camera "3D feel" comes from rendering the same creature at several angles (a fake aim-turn with 8 to 16 angle frames) and from parallax.
- Reusable: 100% of the Carnival; changes are asset swaps plus an angle-frame picker.
- Cost: **2 to 4 weeks** for a pipeline and one launcher/boss test; asset volume is the real cost: 16 angles x 78 launchers = 1,248 frames at about 40 KB = 50 MB total (on demand, per-world about 2 MB), so keep to 8 angles for launchers (the gun mostly turns left/right) and 1 to 3 key poses for creatures.
- Risks: size, no true camera movement, but zero runtime risk on low-end phones and the lowest chance of breaking existing play.
- Verdict: **a safe floor and a good source of 'the creatures look 3D' immediately.** It can also be the fallback render path for `LOW_POWER` devices in option B.

### Recommended plan
1. **Week 1 (spike, autonomous):** add Three.js behind a feature flag (`?r3d=1`, test links only), a `render3d/` overlay canvas, load one glTF (Quaternius/Kenney stand-in) with meshopt+KTX2 through a `gltf-transform` script, toon material + inverted-hull outline, camera sway driven by the aim, and a frame-time probe via the existing `window.__carnivalPerf()`. Measure on this Mac with throttling, then on the **owner's phone** (he must run a link). Go/no-go number: steady 30+ fps on a 2019-class phone with the 3D overlay on.
2. **Weeks 2 to 5 (option B slice):** 3D launcher + Granny arms, 3D water bomb, one boss, camera moves (sway, dolly on charge, shake, boss entrance orbit), one world. Playtest on Poki with the usual batch (owner decides).
3. **Weeks 5 to 10:** AI pipeline for all launchers and bosses: our painted sprite -> Tripo/Meshy/TRELLIS image-to-3D -> `bpy` decimate/bake/centre/scale -> `gltf-transform` meshopt+KTX2 -> manifest -> on-demand loader. Procedural animation for creatures; Mixamo only for the humanoid Granny.
4. **Decision gate at week 10:** if B performs, extend creatures and worlds toward A (replace more 2D layers with 3D) only where frame budget allows; if not, ship option C renders as the safe version and keep the 3D overlay desktop-only.

**What Claude can do autonomously:** the spike, the renderer adapter, projecting targets onto the logic plane, camera-effect code, `bpy`/`gltf-transform` pipelines, running image-to-3D APIs once a key is supplied, perf probes in headless Chrome, unit tests of the pure logic, Poki Inspector runs as before. **Needs the owner:** approving an engine and the art direction (toon vs realistic); paying for / supplying API keys (Tripo, Meshy, Rodin; each costs money and accepts terms, which Claude must not sign up for); checking licences with his lawyer-level judgment where terms conflict (Hunyuan territory clause, Poly Pizza CC-BY credits, Mixamo terms); **testing on a real low-end phone** (Claude cannot); judging whether AI-made 3D looks good enough and not 'AI slop' (Poki rejects it); deciding the cost of the usage hit and whether this rebuild displaces the current PFT work.

### Honest overall assessment
The owner's ask is achievable in its spirit via option B within about a month, but the full "everything is 3D" version (A) is a multi-month art project and the biggest threat is **low-end phone performance and the loss of the painted charm**, not engine code. Recommend: **B, built on Three.js (WebGL2), with C as the low-power fallback, after a one-week phone-tested spike.** Do not use Unreal at runtime; use Blender (scripted, with Blender MCP) as the authoring tool.

## Sources
- Three.js releases / npm: https://www.github.com/mrdoob/three.js/releases , https://npmjs.com/package/three , bundle-size thread https://discourse.threejs.org/t/8kb-gzipped-size-increase-in-0-181-0-recommendation-on-tooling-to-analyze-package-size/87880 , 2026 overview https://www.utsubo.com/blog/threejs-2026-what-changed
- Three.js TSL / toon outline: https://threejs.org/docs/pages/ToonOutlinePassNode.html , https://threejs.org/docs/pages/OutlineEffect.html ; iOS WebGPU bug https://bugs.webkit.org/show_bug.cgi?id=301627
- Babylon tree shaking: https://forum.babylonjs.com/t/pure-barrel-for-better-tree-shaking-in-babylonjs-core/63455 ; Poki and Babylon: https://documentation-c9ed8uhkc.vercel.app/extensions/Babylon.js+ExternalLibraries/BabylonJS_and_Poki ; Poki HTML5 SDK https://sdk.poki.com/html5.html ; Poki engines guide https://developers.poki.com/guide/web-game-engines
- PlayCanvas: https://playcanvas.com/products/engine , https://blog.playcanvas.com/tags/open-source
- Godot web export: https://docs.godotengine.org/en/4.6/tutorials/export/exporting_for_web.html , https://godotengine.org/article/progress-report-web-export-in-4-3/
- Unity WebGL mobile: https://docs.unity.com/en-us/engine/6000.6/manual/platform-specific/webgl/building-distribution/web-optimization-mobile , https://discussions.unity.com/t/smallest-possible-webgl-build-size/917019
- Unreal HTML5 removal: https://forums.unrealengine.com/t/could-you-bring-back-html5-support-for-ue5/2518727 , https://www.summerengine.com/make-great-games/unreal-engine-html5-export
- Unreal MCP: https://pypi.org/project/unreal-engine-mcp/ , https://pypi.org/project/uemcp/ , https://github.com/runreal/unreal-mcp , https://github.com/chir24/unreal_mcp , https://github.com/kvick-games/UnrealMCP
- Blender MCP: https://github.com/ahujasid/blender-mcp , https://www.star-history.com/ahujasid/blender-mcp ; Godot MCP: https://cdn.jsdelivr.net/gh/coding-solo/godot-mcp@main/README.md ; Unity MCP: https://raw.githubusercontent.com/CoplayDev/unity-mcp/HEAD/README.md
- 3D generators: https://www.3daistudio.com/blog/best-3d-model-generation-apis-2026 , https://agentpedia.codes/blog/best-ai-3d-model-generators-meshy-tripo-hunyuan3d-2026 , https://apidog.com/blog/best-image-to-3d-api
- Mixamo terms discussion: https://community.adobe.com/t5/mixamo-discussions/mixamo-faq-licensing-royalties-ownership-eula-and-tos/td-p/13234775
- CC0 libraries: https://quaternius.itch.io/quaternius-lowpoly-bundle , https://opengameart.org/content/all-cc0-uploader-quaternius , https://app.cinevva.com/guides/free-3d-model-sites
- glTF compression: https://app.cinevva.com/guides/optimize-glb-for-web , https://discourse.threejs.org/t/compression-draco-ktx2-example/31382
- Phaser 4: https://phaser.io/news/2026/04/phaser-4-renderer-faster-cleaner-and-built-for-modern-games , https://raw.githubusercontent.com/phaserjs/phaser/HEAD/changelog/v4/4.0/CHANGELOG-v4.0.0.md
