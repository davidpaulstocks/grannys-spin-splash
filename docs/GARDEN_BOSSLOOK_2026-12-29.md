# The Garden's scarecrow boss, made to match the storybook (2026-12-29)

Owner: "the scarecrow boss looks very jagged, cheap 3D. Watch and optimise. On the whole though the 3D garden is way better."

Branch `bossquality`. Link: `?verb=carnival&r3d=1&diorama=1&creatures3d=1&place=garden`. Kill switch: `BOSSLOOK_ON` in `src/r3d/creatures/bossLook.data.ts`, or `?bosslook=0` in a test-link build (brings back the first model, the plain wash, the thin Ink and the creatures' own sway).

## What was wrong (captured at 414x896 and 1280x720, `reports/bossquality-before-after-*.jpg`)

The boss is Baron Crow-Bar, the pumpkin-headed scarecrow. Antialiasing was already on for desktop (and on for iPhones; Android needs 8 GB and 8 cores) and the canvas is at up to 2x, so the jaggedness was the model, not the edges:

1. **Low-poly lathes with hard per-face colour**: the pumpkin was 22 sides by 8 rows with every other side a different orange, the coat 15 sides with a chequerboard of patches, the hat 12 to 14 sides. Each facet read as a flat panel.
2. **The jack-o'-lantern cut-outs were straight-edged polygons** (a 12-point zigzag mouth, quad eyes) lying flat on the curve, glowing neon lemon.
3. **The tatters were sharp triangles** (11 round the hem, 13 round the neck): the "jagged" silhouette.
4. **Thin Ink**: the same 3.2 px line as a gnome, on a body five times as big, so he looked unoutlined beside the painted fence.
5. **The plain wash has a hard step** (0.43 to 0.53 on its ramp), fine on small creatures, a cut-paper look on a big body.
6. Arms and fingers were 5 to 8 sided tubes; the crows' wings were 7 sided blades with 5 sided feathers.

## What changed

- **Model** (`tools/r3d/models/c_crow_bar.py`, rebuilt by `node tools/r3d/build-models.mjs c_crow_bar`): the pumpkin is a smooth profile (a spline through the old shape) turned with 44 sides and soft rib lobes (a cosine, not alternate flat sides), its colour fading across each lobe; the face cut-outs are rounded with Chaikin corner cutting and an amber, not lemon, glow; the coat is a spline profile at 28 sides with a few large sewn patches; the hem and neck tatters are tapered rounded tabs and straw tufts; hat, crown and band are smooth profiles at 28 to 36 sides; arms 14 sided, hands and eyeballs rounded. **9,050 triangles** (was 2,975; one boss at a time; the build limit for him alone is 9,500 and 130 KB, the file is 74 KB).
- **A look for him** (`straw`, row 13 of the paint ramp; `paint.data.ts`, `paintShader.ts`): a softer, many-stepped wash, a faint burlap weave taken from the brush's own grain (no new texture), a gentle sheen. Only he wears it; the other creatures are unchanged.
- **Ink** 1.55 times the creatures' (`BOSSLOOK.ink`, applied per kind through `CreatureKind.ink`); it still widens on the shaded side and thins on the lit side.
- **Rest and hit** (`creaturePose.ts`, `bossLook.ts`): a slower, wider nod, lean and rise than the small ones (`CreatureKind.idle`), and a hit rocks him about his post, damped as the hit's fall goes (`CreatureKind.jolt`); his raised and drooping arms, wind-up and defeated faces are as before.
- **Kill switch**: the first model is kept as `crow_bar_v1.glb` (43 KB) and fetched only when the switch is off; the smooth one is not fetched then.
- **Audit of the other Garden creatures**: the crows round him had blade wings (7 sided wing, 5 sided feathers) and are now rounder (wing 8 sided, 6 to 5 sided feathers, a smoother body: 1,490 triangles against the 1,500 limit; the caged crow 2,062). Bananas, balloon dog, parade balloon, pigeon and bunny look soft already; the moths are small angular wings at phone size (left; the next candidate). The gnome, cat, bumblebee, wool and sock puppet were not re-captured.

## Checked

Headless Chrome on this Mac with the GPU (`--use-angle=metal`; software rendering is too slow and the game then gives the 3D up), sound off, `tools/r3d/boss-shot.mjs` (new: starts the Garden boss, takes frames idle and after a tap or a sling pull). 414x896 at 2x with touch and 1280x720 with a mouse; no page errors. The costs: boss scene 37k triangles before, about 55k after (the body and its Ink shell); the 60 fps line held in both sizes. `tsc`, `eslint src tests`, the 300-line check, the full unit suite, `npm run build` and `npm run budget` (6.46 MB initial, 1.54 MB headroom; the models are on demand) pass.

## Not verified

- A real phone: no GPU time was measured, and the extra 18k triangles are on the heaviest frame of the Garden. A weak phone never fetches any model (unchanged); if a capable phone dips, lower `segs` in `pumpkin()` first.
- Sound is irrelevant here; no person has seen it. The yellow faces are still the brightest thing on the stage by design (he is lit from within).
- The `?bosslook=0` path was unit-tested (model choice, kind look) but not looked at in the browser.
