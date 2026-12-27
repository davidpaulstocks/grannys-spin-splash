# AI game-dev landscape for a browser 3D game (research, 2026-12-27)

Scope: what exists around Claude for game development, what is real versus hype, what is free, what costs. Read-only research: nothing installed, nobody signed up to. Companion docs: `STRATEGY_3D_2026-12-27.md`, `RESEARCH_3D_ENGINES_2026-12-27.md`, `RESEARCH_3D_INSTAGRAM_*.md`.

Marking: **V** = I opened the source (GitHub API, vendor page, npm registry) in this session. **U** = from search summaries or third-party blogs only; check before relying on it. Star counts and dates are from `gh api` on 2026-12-27 unless noted.

## 0. Adopt now / later / never

**Adopt now (all free)**
1. **Playwright MCP** (Apache-2.0, 41.5k stars, pushed 2026-12-26, V) and **Chrome DevTools MCP** (BSD-3, 64.8k stars, pushed today, V): the headless-browser playtest and screenshot loop. Adds little over what the repo's own `window.__...` debug hooks and headless Chrome already do; use DevTools MCP mainly for performance traces and console/network on the three.js spike.
2. **three.js r188** (MIT, 123k stars, V) as the renderer, **meshoptimizer** (MIT, V) / **glTF-Transform** (MIT, V) / **KTX-Software** (toktx) for compression, **postprocessing** (Zlib, V) only if the outline pass is needed. The `three` npm package unpacks to 19 MB, but the tree-shaken bundle is far smaller (the ~125 KB gz core figure is **U**; measure in the spike).
3. **Blender + bpy scripting** driven by Claude directly (no MCP needed for batch jobs); optionally **Blender MCP** for interactive sessions (see licence note).
4. **Mixamo** (free Adobe account) or **AccuRig** for humanoid rigs, if a rig is needed at all (U: availability and terms to be checked at the vendor).
5. **Claude Code plugin hygiene**: use only Anthropic's official directory (`anthropics/claude-plugins-official`, Apache-2.0, 50.7k stars, V) or code we have read ourselves.
6. Free **tiers** for a **pilot only**: Meshy free (CC BY 4.0, attribution required, V), plus a local TRELLIS.2 test if the Mac has 24 GB or more (U).

**Adopt later (after the Stage 0 go/no-go)**
- One month of **Meshy Pro or Tripo Pro** (about 20 USD) for a batch of creatures; decide after reading the terms pages ourselves (Tripo's pricing page returned 403 to us, so its terms are U).
- **Jolt physics WASM** (`jolt-physics` npm 1.1.2, MIT, V) only if a feature needs it (ricochet, stacking). Not needed for the first slice.
- **Theatre.js** for authored camera and intro animation: repo not pushed since 2024-08 (V), so low priority.
- **ACE-Step** (Apache-2.0, V) for music drafts: the game already has a hand-written synth/sample engine; low value.
- A skills pack (see section 1) read as a checklist, not installed.

**Never (or not for this project)**
- Unreal, Unity, Godot as the shipping runtime: web export size and loss of the TypeScript game (see engines doc). Unreal MCP tools: nothing to gain for a Poki build.
- Unreviewed skills or plugins from marketplaces (ClawHub, skills.sh, random "awesome" lists): documented malware and prompt-injection problem (section 1.4).
- Raw AI meshes shipped unedited: Poki says so itself (section 2.6).
- Hunyuan3D weights as a build dependency: licence excludes the EU, UK and South Korea (section 2.3). Avoid unless Tencent's terms are read and accepted by the owner.
- Paid annual plans before a month of testing; any API key being pasted into Claude chat (Claude must not enter keys; the owner sets env vars).

## 1. Claude-side tooling

### 1.1 MCP servers (V for repo facts)

| Tool | Repo | Stars | Licence | Last push | What it does | Use for a browser 3D game? |
|---|---|---|---|---|---|---|
| Blender MCP | `ahujasid/blender-mcp` (the same repo as `mcp-for-blender`; renamed, old name redirects) | 41.8k | **GPL-3.0** per GitHub (repo also ships LICENSE-MIT; other sites say MIT: read both files before redistributing anything) | 2026-12-21 | Claude drives Blender through an add-on and socket: scene inspection, run Python, Poly Haven / Sketchfab / Hyper3D asset import | Yes, interactive modelling and cleanup. It is a dev tool only, nothing from it ships in the game, so GPL is not a concern for the game itself. It executes arbitrary Python inside Blender: run on a throwaway file |
| Rust Blender MCP | `EL4CTEO/rust-blender-mcp` | 1.8k | Apache-2.0 | 2026-12-23 | Faster re-implementation | U on quality; not needed |
| Unity MCP | `CoplayDev/unity-mcp` | 17.1k | MIT | 2026-12-27 | Editor bridge | Never (not our runtime) |
| Godot MCP | `Coding-Solo/godot-mcp` 7.4k (MIT, last push 2026-04); `hi-godot/godot-ai` 4.4k (MIT, 2026-12-27) | | | | Editor control | Never |
| Unreal MCP | `ChiR24/Unreal_mcp` (EngineWire) | 1.2k | MIT | 2026-12-27 | Editor plugin; Epic also has an experimental official one (U) | Never for shipping; Unreal cannot export HTML5 |
| Playwright MCP | `microsoft/playwright-mcp` | 41.5k | Apache-2.0 | 2026-12-26 | Browser control through accessibility snapshots, screenshots | **Yes**: playtest loop |
| Chrome DevTools MCP | `ChromeDevTools/chrome-devtools-mcp` | 64.8k | BSD-3 | 2026-12-27 | Traces, console, network, screenshots from real Chrome | **Yes**: perf profiling of the 3D spike |
| three.js DevTools MCP | `DmitriyGolub/threejs-devtools-mcp` | 161 | MIT | 2026-10-14 | Inspect a live three.js scene | Maybe, small and single-author; read the code first |
| Others (`GameDirector`, `paprika3d`, `three-pilot`) | tiny (0 to 11 stars) | | | | | Ignore |

Sprite, texture and audio generation have no dominant MCP; the realistic route is plain HTTP APIs called from scripts the owner keys (see sections 2 and 3). U: aggregator lists such as `zhuyansen/awesome-3d-skills` (63 stars, licence NOASSERTION) catalogue more, but are a young list; treat as a directory, not as endorsement.

### 1.2 Skills and plugin collections (V for numbers; contents of the first three skimmed from READMEs only, not audited line by line)

| Collection | Stars | Licence | Pushed | What it is | Verdict |
|---|---|---|---|---|---|
| `gamedev-skills/awesome-gamedev-agent-skills` | 18.6k | Apache-2.0 | 2026-12-20 | 82 skills across 12 engines (incl. Phaser, three.js), a "router" skill, a "Game Loop" workflow; installed with `npx skills add` | Probably the pack in the owner's Instagram post 2. Read the three.js and Phaser skills as checklists; do not install blind |
| `htdt/godogen` | 7.9k | MIT | 2026-11-21 | Two skills (engine-guide, asset-gen) for Godot, Bevy, Babylon.js, three.js; headless screenshot/video capture; asset generation via paid APIs (OpenAI images, Gemini, xAI, Tripo) or **free local generation that needs an NVIDIA GPU** | The headless-capture and "traps that fail silently" notes for three.js are worth reading. The free local path does not run on a Mac |
| `Donchitos/Claude-Code-Game-Studios` | 44.7k | MIT | 2026-11-09 | 49 agents and 75 skills; "describe a game, get a browser prototype"; asks questions, writes a brief, builds in `prototypes/` | A template for green-field prototypes. Our project is a mature codebase with its own CLAUDE.md; adopting 49 agents would conflict with it. Mine ideas only |
| `abagames/agentic-gamedev-skills` | 63 | not checked | 2026-12-19 | Skills by one developer | U; small |
| `HermeticOrmus/claude-code-game-development` | not checked | | | 23 game plugins + a manual | U |
| `anthropics/claude-plugins-official` | 50.7k | Apache-2.0 | 2026-12-25 | Anthropic-managed directory; includes `frontend-design`, `skill-creator`, `code-review`, `security-guidance`, `ralph-loop`, `playground`, language servers. **No game-engine or Blender plugin** in `plugins/` (V, listing read) | Safe source; useful: `frontend-design`, `code-simplifier`, `security-guidance` |

Epic's "official Unreal skills plugin" and NVIDIA Audio2Face from the owner's post 5: not checked here; irrelevant to a Poki browser build.

### 1.3 What the skills actually add

Honest view: a game-dev skill pack is mostly **prompt text plus a few scripts**: engine conventions, pitfalls ("this API silently fails"), and workflow scaffolding (plan, build, screenshot, fix). That has real value for an engine Claude knows less well (Godot, Bevy, Unreal editor APIs). For TypeScript, three.js and Phaser, Claude already writes competent code, and this repo already has what packs try to supply: a long CLAUDE.md, unit tests, debug hooks, headless-Chrome checking. Expected gain from installing a pack here: small. Expected gain from the *ideas* (screenshot-after-every-change, plan before code, asset budgets): already practised.

### 1.4 Risk (V for the arithmetic of what I read; vendor figures are U)

- Snyk "ToxicSkills" (Feb 2026): of 3,984 skills from ClawHub and skills.sh, 13.4% had a critical security issue (U, vendor scan). Koi and OpenSourceMalware reported hundreds of malicious ClawHub skills (U, secondary reports). An academic study reports 26.1% of skills with at least one vulnerability (U, arXiv 2601.10338, not opened).
- Skills run with your shell permissions; hooks, MCP servers and monitors execute outside the tool-permission model. A skill can also carry prompt-injection text that Claude reads as instructions.
- Rule for this repo: install nothing from a list; read `SKILL.md` and every script in a candidate; pin a commit; prefer copying one useful paragraph into our docs; never give any skill our API keys or Poki credentials.

## 2. AI 3D asset generation (state in 2026)

Pricing is **U** except Meshy (V: its pricing page, GBP). Third-party sites contradict each other on Tripo and Rodin, so read their own pages (Tripo's returned 403 to my fetch).

### 2.1 Services

| Service | Free tier | Commercial rights | Paid entry | API cost per model | Notes |
|---|---|---|---|---|---|
| **Meshy** (V) | 100 credits/month, 10 assets, no API | Free output is CC BY 4.0: commercial use **with attribution**. Paid plans: private, customer-owned | Pro 16 GBP/month, 1,000 credits, API and MCP; Premium 32 GBP/3,000; Ultra 80 GBP/8,000 | textured image-to-3D about 30 credits, remesh 5 (U; docs.meshy.ai not opened) | Best documented rights; has rigging and animation presets (U) |
| **Tripo** (U) | 200 credits/month, public models, **non-commercial** | Paid plans (about 20 USD/month, 3,000 credits) reported commercial and private | about 20 USD | 20 to 30 credits (about 0.20 to 0.30 USD, 1 credit = 0.01 USD) for image-to-3D; multiview takes 4 images | Cheapest hosted; auto-rig in the same flow, weak face weights reported (U) |
| **Rodin / Hyper3D** (U) | preview only | Business plan and above reported | Creator about 30 USD, Business about 120 USD | about 0.40 to 0.50 USD; API tied to Business | Highest detail reported; most expensive route to commercial rights |
| **Hunyuan3D 2.x** (U) | open weights and a web quota | Tencent community licence, **not licensed in the EU, UK, South Korea**, a 1M MAU cap (U, from licence commentary; GitHub shows NOASSERTION) | cloud API about 0.16 USD untextured (via fal.ai, U) | Hunyuan3D 3.0 reportedly hosted only | Territory exclusion is a real problem for a Poki game with EU players |
| **TRELLIS.2** (V: `microsoft/TRELLIS.2`, MIT, 14.1k stars, last push 2026-07-10) | free, run yourself | MIT code (weights carry their own terms: U, check the model card) | fal.ai about 0.25 to 0.35 USD (U) | | Best licence. Official build needs CUDA |
| **Stable Fast 3D** (V: 2.1k stars, licence NOASSERTION, last push 2025-01) | | Stability community licence (U) | | | Stale; skip |
| Luma, Meta AssetGen, Apple, Google | not covered by any source I could open | | | | **UNVERIFIED**: I found no usable 2026 facts. Google's Nano Banana is image-only; it makes multi-view or concept images that feed Tripo or others, it does not output meshes (Tripo's own blog says so, U) |

### 2.2 Quality for stylised characters (U, no independent benchmark found)

Consistent theme across sources: image-to-3D now gives a decent static mesh; **topology, UVs, hands and faces, thin parts and clean outlines still need artist cleanup**; side and back views are guesses; multiview (4 images) improves consistency but needs consistent source images, and Nano Banana was reported to struggle with a true mirrored side view. For the owner's painted, outlined Carnival creatures the likely good path is: painted front picture, generate back/side views, image-to-3D, **toon shader with an outline pass hides most texture problems**, and Blender cleanup. Expect a failure and retry rate of 2 to 3 generations per keeper (my planning assumption, not a measured figure).

### 2.3 Run locally on Apple Silicon (U)

- TRELLIS.2 via a PyTorch MPS port (`trellis-mac` family): needs about 24 GB unified memory and about 15 GB disk; image-to-3D only; vertex colours rather than texture maps; one report of about 3.5 minutes for a dense mesh on an M4 Pro. MLX ports (`trellis2mlx`, `mlx-spatial`) are partial.
- Hunyuan3D 2.1 via MPS: a turnkey Mac installer exists (about 12 GB weights, 10 to 20 minutes to set up); MLX is shape-only (untextured). Licence territory issue applies.
- Honest verdict: feasible for experiments if the owner's Mac has 24 GB or more, but fiddly; cloud APIs at 0.2 to 0.4 USD per model are cheaper than the time spent. I did not verify the owner's Mac specification.

### 2.4 Rigging and animation (U)

- **Mixamo** remains the free, most accessible auto-rigger and animation library (humanoids); **AccuRig** is the other free route; **Tripo and Meshy** offer auto-rig and preset animations on paid plans; **Cascadeur** for physics-assisted keyframing (U, pricing not checked). No independent quality benchmark exists in what I found; the "showdown" posts are single-author blogs.
- Text-to-animation: nothing free and production-ready was confirmed. For this game most creatures need only simple procedural motion (bob, squash, hop, spin) in three.js, which Claude can code with no rig. **Recommendation: avoid skeletal rigs for the first 25 creatures.**

### 2.5 Textures, PBR, audio

- Textures: for a toon look, hand-painted base colour from our own Flow/Gemini art is enough; PBR generation is unnecessary. Material Maker (Instagram post 1; open source, not checked here) is the free procedural option.
- Audio: the game already synthesises music and effects in code (CLAUDE.md). ElevenLabs sound effects: free tier is non-commercial and paid starts about 6 USD/month (U, prices conflict). ACE-Step music model: Apache-2.0 code (V), weights licence not verified. Stable Audio Open: licence not verified. **Conclusion: no purchase needed.**

### 2.6 Poki's own position on AI (V, developers.poki.com/guide/content-player-safety)

AI is welcome for prototyping, concepts and boilerplate; raw unedited output, visible AI traces, untested generated content and "AI art doesn't make a clone original" are called out; games made solely with AI raise IP-ownership questions and developers should be able to show tools, prompts and iterations on request; the more non-original material, the higher the chance of rejection after the web fit test. **Action: keep a log of generation prompts and sources per asset, and heavily edit (toon shader, repaint textures, rework silhouettes).** Also check each tool's licence for commercial use (Tripo free tier fails; Hunyuan territory fails).

## 3. Browser 3D tech

| Item | Fact | Status |
|---|---|---|
| three.js | r188 released 2026-12-21, MIT, 123k stars | V |
| Babylon.js | 9.40.0, Apache-2.0, 26.8k stars; heavier core than three.js (not measured) | V version, U size |
| WebGPU | iOS/iPadOS/Safari 26 ship WebGPU (web.dev, Nov 2025); Android Chrome since v121 on Android 12+ with Qualcomm/ARM GPUs. three.js `WebGPURenderer` falls back to WebGL2. Forum reports of mobile issues in r181/r182 | U |
| Recommendation | **Stay on `WebGLRenderer`** for the Poki build (low-end Android and older iPhones); do not depend on WebGPU | Judgement |
| Compression | meshoptimizer 1.3.0 (MIT) via `gltfpack` or glTF-Transform 4.5.1 (MIT); KTX2 via toktx (KTX-Software, licence NOASSERTION in GitHub metadata, check); Draco optional | V versions |
| Physics | `jolt-physics` 1.1.2 (MIT, WASM). npm package unpacks to 46.8 MB (that is the package, the WASM actually shipped is smaller; measure) | V |
| Motion | Theatre.js 0.7.2, Apache-2.0, stale since 2024-08 | V |
| Outlines | `postprocessing` (Zlib) outline pass, or the cheaper inverted-hull outline mesh trick (no post pass, one extra draw per object) | V lib; the trick is general knowledge |
| Mobile guidance | Draw calls are the first bottleneck: instance repeated objects, merge static meshes; aim under 100 draw calls on broad mobile (U: one blog, "ideally under 100"); half-resolution post-processing is the biggest single saving (U, one blog); cap devicePixelRatio (the repo already does for Phaser); `renderer.info` shows calls and triangles | U, mostly blogs; **our own measurement on a throttled Chrome and the owner's phone decides** |

Nothing found on a verified low-end Android budget for 2026; the Stage 0 spike is the measurement.

## 4. Workflow: what actually makes Claude efficient (evidence and scepticism)

Things with real support (mostly from this repo's own history and widely reproducible practice):
1. **Verification loop**: headless Chrome with debug hooks, screenshots at fixed viewports, frame sheets; the repo already does this (see CLAUDE.md updates). It is the single biggest accuracy gain because Claude otherwise cannot see the result.
2. **Pure rules in testable modules** and 2D logic with a thin render adapter: lets a 3D skin be swapped in without rewriting rules (matches the strategy doc).
3. **Scripted asset pipeline** (bpy or gltf-transform scripts, size budget check in CI): repeatable, cheap model can run it.
4. **Plan, then build in small slices, measure each**: the three.js prompts in post 4 are a reasonable skeleton.
5. **Cheaper model for mechanical work, strong model for design and review** (already the owner's preference).

Claims to treat as hype or unsupported:
- "Describe a game and Claude builds it" (Claude Code Game Studios, godogen demos): these produce prototypes; none of the sources I opened show a shipped, polished portal game made this way. Poki explicitly warns about unedited AI output (section 2.6).
- "Revolutionised advanced game dev": the real changes are (a) engine editors driven by MCP (useful for Unity/Unreal/Godot, irrelevant for TypeScript), (b) cheap image-to-3D (useful but needs cleanup), (c) browser testing loops. Star counts (40k+) measure virality, not quality.
- Vendor "showdown" and "best of 2026" posts are marketing or single-author tests with no shared benchmark.
- Free-tier licensing claims in aggregators are inconsistent; only vendor terms count.

## 5. Cost summary

All prices U unless noted; USD ≈ GBP × 1.27 (assumed).

| Item | Free? | Cost |
|---|---|---|
| Claude Code tooling, Playwright MCP, Chrome DevTools MCP, Blender + bpy, Blender MCP, three.js, meshopt, glTF-Transform, KTX tools, Jolt | Yes | 0 |
| Mixamo, AccuRig rigging | Yes (accounts needed) | 0 |
| Meshy free | Yes, 100 credits ≈ 3 textured models a month, CC BY attribution (V) | 0 |
| Tripo free | Non-commercial only | Useless for shipping |
| Local TRELLIS.2 on Mac | Yes if Mac has 24 GB+ | electricity and time |
| **Meshy Pro (V)** | | 16 GBP/month (about 20 USD): 1,000 credits ≈ 33 textured generations (at 30 credits) |
| **Meshy Ultra (V)** | | 80 GBP/month: 8,000 credits ≈ 266 generations |
| **Tripo Pro** | | about 20 USD/month: 3,000 credits ≈ 100 generations at 30 credits |
| Rodin Business | | about 120 USD/month |
| API pay-as-you-go | | about 0.20 to 0.50 USD per generation (TRELLIS.2, Tripo, Hunyuan, Rodin) |

**One month of paid generation for ~150 models** (my planning assumptions: 2.5 generations per keeper including retries, plus 1 remesh each): about 375 generations.
- Via Meshy: 375 × 30 credits ≈ 11,250 credits plus remesh ≈ 12,000: Ultra (8,000) plus a top-up, roughly 100 to 130 GBP (about 130 to 165 USD).
- Via Tripo or API at 0.25 to 0.35 USD: 375 × 0.30 ≈ 110 USD, plus rigging extras for any rigged ones.
- Via a cloud TRELLIS.2 API at about 0.30 USD: about 110 USD.
- **Realistic range: 100 to 170 USD for the month**, against 0 USD if we can use the local route and accept slower, rougher results. Add cleanup time in Blender (the real cost).

**What to buy first, if anything:** nothing until Stage 0 passes the 30 fps go/no-go. Then, for a creature pilot of about 8 models (a few evenings): one month of **Meshy Pro (about 20 USD)** or the Tripo equivalent, after the owner reads the current terms himself and sets the API key (Claude does not sign up or enter keys). Judge the output with the owner's eye against the painted style before any bigger spend. Everything else on the list stays free.

## 6. Unverifiable or unchecked

- Tripo's and Rodin's own pricing and terms pages (403 or not opened); all Tripo, Rodin, ElevenLabs and fal.ai prices come from third-party sites.
- Luma, Meta, Apple, Google 3D generation: no usable source found.
- Hunyuan3D 3.0 licence and availability; Hunyuan 2.x licence text itself (GitHub reports NOASSERTION; territory carve-out came from commentary and the Part and Omni licences).
- three.js gzipped size (bundlephobia returned 403); actual KTX-Software licence; ACE-Step weights licence; Stable Audio Open licence.
- Contents of the skills packs beyond the READMEs; Epic's official Unreal plugin; NVIDIA Audio2Face; Material Maker.
- Mac specification of the owner's machine (decides local generation).
- The security percentages (Snyk, Koi, arXiv) are vendor or paper figures I did not re-derive.
- Dates in some search results (for example "December 2026" pricing snapshots) could not be cross-checked.

## 7. Sources

- Repos (via `gh api`, 2026-12-27): ahujasid/blender-mcp, CoplayDev/unity-mcp, Coding-Solo/godot-mcp, hi-godot/godot-ai, ChiR24/Unreal_mcp, microsoft/playwright-mcp, ChromeDevTools/chrome-devtools-mcp, mrdoob/three.js, BabylonJS/Babylon.js, jrouwe/JoltPhysics, gamedev-skills/awesome-gamedev-agent-skills, htdt/godogen, Donchitos/Claude-Code-Game-Studios, anthropics/claude-plugins-official, microsoft/TRELLIS.2, Tencent-Hunyuan/Hunyuan3D-2.1, Stability-AI/stable-fast-3d, zeux/meshoptimizer, donmccurdy/glTF-Transform, pmndrs/postprocessing, theatre-js/theatre, ace-step/ACE-Step.
- npm registry: three 0.188.0, jolt-physics 1.1.2 (MIT), @babylonjs/core 9.40.0, postprocessing 6.39.6, @gltf-transform/cli 4.5.1, meshoptimizer 1.3.0.
- Meshy pricing (opened): https://www.meshy.ai/pricing
- Poki on AI (opened): https://developers.poki.com/guide/content-player-safety
- Search-summary sources: https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/ai-3d-generator-pricing-compared , https://stlgenie.com/guides/ai-3d-generator-cost/ , https://hokai.io/guides/best-ai-3d-model-generators-2026 , https://metacreations.com/3d/meshy-vs-tripo/ , https://github.com/lyonsno/trellis2mlx , https://huggingface.co/appautomaton/trellis2-mlx-8bit , https://www.strayspark.studio/blog/ai-auto-rigging-showdown-2026-tripo-meshy-cascadeur-mixamo , https://www.tripo3d.ai/blog/nano-banana-for-3d-animation , https://web.dev/blog/webgpu-supported-major-browsers , https://threejs.org/manual/en/webgpurenderer , https://discourse.threejs.org/t/what-are-your-best-practices-for-keeping-three-js-scenes-performant-on-mobile-devices/95775 , https://snyk.io/blog/toxicskills-malicious-ai-agent-skills-clawhub/ , https://arxiv.org/html/2605.28588 , https://www.sloyd.ai/blog/best-mcp-servers-for-3d-model-generation , https://sprixen.com/blog/best-mcp-servers-for-game-development-2026
