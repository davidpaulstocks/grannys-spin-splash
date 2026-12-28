# Code-drawn stand-ins in the Carnival: audit and first repaint (2026-12-28)

The owner, on the rain cloud: "These clouds look terrible... they're lower quality than everything else", then "I'd want to see a nice, like, beautiful looking 3D rendering of a cloud".

**What this covers.** Every texture the game had drawn in code (529 canvases) was dumped from a running Garden at 1280x720 through its first boss and rated beside the painted creatures. Shapes that only appear in later worlds or rare moments may be missing. Contact sheets, all **before** the repaint: `reports/standins-audit-0.jpg` to `-3.jpg` (each picture carries its texture key). Paths are under `src/scenes/carnival/`.

**Kill switch:** `PAINTED_STANDINS_ON` in `standins/standins.data.ts` (false = every old drawing, and none of the pictures is fetched).

## Repainted

| What | Key | Was drawn in | Where it shows | Before | Now |
|---|---|---|---|---|---|
| Rain cloud | `p3_cloud` | `launchers/payloads/phase3Art.ts` | Oasis Soaker and Summit Storm shots, and their aim preview | ugly | Blender clouds: a dark one raining, a fair one behind it; a painted cloud until they arrive |
| Rain | `p3_rain` | same | under that cloud | ugly | separate tapered streaks, leaning, fading in and out; no rectangle |
| Golden balloon | `bm-balloon` | `setpiece/setPieceArt.ts` | the balloon parade | ugly | Blender |
| Pinata | `bm-pinata` | same | the pinata moment | ugly | Blender: a paper-frilled star with a happy face |
| Droplet | `carn_droplet` | `carnivalArt.ts` | every splash | ugly | a lit bead of water |
| Confetti | the droplet, tinted | `CarnivalFx.ts` | every win and pop | ugly | bent scraps of paper that turn over |
| Splash ring | `carn_ring` | `carnivalArt.ts` | hits, wins | ugly | a brush line that swells and thins |
| Bomb crown and stains | `wb_crown`, `wb_splat0-2` | `water/waterTextures.ts` | every water bomb | ugly / cheaper | washed water with a pool of light and beads |
| Wave crest | `p3_crest` | `phase3Art.ts` | wave launchers | ugly | a curling crest with foam |
| Glow, vignette, missile halo, arrival frame | `carn_glow`, `carn_vignette`, `carn_ammo_halo`, `carn_ammo_heat(_gold)` | `carnivalArt.ts`, `ammo/ammoArt.ts` | bosses, hits, hearts, the villain's arrival | ugly up close: rings and stripes | smooth gradients of about the same strength |
| Conga crown and hats | `surprise_crown`, `surprise_hat` | `surprise/surpriseArt.ts` | the conga line, its countdown | cheaper | Blender |

Before (top) and after (bottom): `reports/standins-desk-1.jpg`, `standins-desk-2.jpg`, `standins-phone-1.jpg`, `standins-phone-2.jpg`; the conga after only: `standins-conga-after.jpg`. The game deals its own events between two runs, so the scenes round the shapes differ.

`carn_ring` itself is unchanged where it is a sign (the weak-spot ring, warnings); only splash rings were repainted.

## Still to do

| Rating | What | Where drawn |
|---|---|---|
| ugly | the custard on a knock-out (`jeop_custard`) | `jeopardy/heartArt.ts` |
| ugly | splat on the lens (`feel_splat`) | `jeopardy/feelArt.ts` |
| ugly | the mystery card (`win-mystery`) | `win/winArt.ts` |
| ugly | the wave stamp, a flat gold disc (`carn_wave_stamp`) | `waves/waveArt.ts` |
| ugly | the plain red missile (`carn_missile`), the big attack's lane and arrow (`big-lane`) | `carnivalArt.ts`, `bigattack/bigAttackArt.ts` |
| cheaper | the wave's band: a hard-edged blue box (`p3_band`) | `launchers/payloads/phase3Art.ts` |
| cheaper | ice cube, flake, spiral, bola (`p3_*`) | same |
| cheaper | gifts and the bubble (`pulse_gift`, `pulse_bubble`), presents (`present-*`) | `pulse/pulseArt.ts`, `unlock/spend/presentArt.ts` |
| cheaper | treasure chest (`hoard-chest`), purse bag and bar | `progress/hoard/hoardArt.ts`, `purse/goldArt.ts` |
| cheaper | hearts, ball, whirling blades, jar | `jeopardy/heartArt.ts`, `props/`, `carnivalArt.ts` |
| cheaper | ink, bomb, warning arrow, shooter's badge, target marks | `bossBombArt.ts`, `shooters/shooterArt.ts`, `markArt.ts` |
| cheaper | wet juice stain (`carn_juice_wet`) | `juice/juiceArt.ts` |
| cheaper | shadows and glows still in rings (`depth_contact_shadow`, `feel_shadow`, `ctl-glow`) | `depth/`, `jeopardy/feelArt.ts`, `rig/bandArt.ts` |
| cheaper | the parade's chevrons (`sp-swoosh`) | `setpiece/setPieceArt.ts` |
| fine | painted coins, the shots' own looks (`pl_*`), charge and blast light (`chg_*`, `bla_*`), golden and pulse glows, the rainbow and firework, aim reticles and beads, badges, plates, music notes, sticker parts | |

Suggested next: the stamp, the chest and the gifts, which are on screen at every reward and suit the same Blender route.

## How to rebuild the pictures

`tools/standins/build.sh` models and renders them in Blender and finishes them (grain, Ink line, WebP). Nine pictures, about 70 KB, fetched behind the play; the clouds only when a rain launcher is first aimed or lands.
