# Strategy: Granny against the gang (2026-12-29)

Advice only. Nothing here is built. Read from the code and docs on `main` at `7184e495`; no browser was driven, no licence page was fetched (licences below are from memory and must be checked at source before use).

## One-page summary

**Decision.** Every world has one boss and **his gang**. Everything Granny can hit is a gang member or the gang's loot. The one friend is in the cage. Nothing friendly is ever a target.

**Premise (two sentences).** A grumpy boss and his gang of pests have taken over each place and locked its bandleader in a cage. Granny soaks the gang, breaks the padlocks, beats the boss and sets her friend free.

**The single story rule.** *If it comes at you, it is one of his. Soak it.* The owner's 2026-12-22 rule ("kids cannot tell good from bad, so splash everything") stays true in the hands; what changes is that the fiction now agrees with it, because no good character is ever thrown at the player.

**What changes on screen.**

| Today | After |
|---|---|
| Sleeping cat, smiling bumblebee, sunglasses ducks, balloon dog, pigeons are targets | They leave the target list. Cat, sparrows, butterflies, bee are scenery that cannot be hit |
| Other worlds' bandleaders were thrown as singers; a multi-hit creature goes grey, then glowing, then gold and dancing (`transform.data.ts`) | Baddies never get happier. A hit makes them wetter, dizzier, then sends them off. **Sad to happy belongs to one character only: the caged friend** |
| Treats with faces fly about | Loot is gold and has no face, or is carried by a gang member |
| The Baron's crows only circle him | Crows are the Garden's commonest minion |
| 26 static models that wobble | A library of **13 rigged body plans** with shared clips, re-skinned per world by palette, size, head and prop |

**3D route (one recommendation).** Author rigged archetypes with **our own Blender Python scripts** (Blender 5.2 is installed at `/opt/homebrew/bin/blender`; the 26 current models were made this way). Licence ours, no AI, no money, easy log. Rejected as the main route: CC0 kits (wrong look, off-theme), AI image-to-3D (cost, licence, unrigged, Poki rule), Mixamo (bipeds only), rigs built in TypeScript (worse tools for the same idea).

**Gate before committing.** One rigged crow, end to end, judged at phone size beside today's static crow. If it does not clearly beat it, the fallback is painted billboards with three poses.

**Cost.** About 13 archetypes at 30 to 45 KB each (about 0.5 MB for the whole library, on demand), plus about 30 KB of heads and props a world. The Garden's gang is about 300 KB, less than the 667 KB of static models it fetches today.

**This week.** Phase 1 (1 to 2 days, no new art): edit the Garden's pools, put angry brows and the gang's neckerchief on the models we keep, make crows targets, change the reactions. Do **not** touch aiming, firing, hit areas, wave sizes or the boss fight.

---

## 1. The premise and its rules

1. **Hittable means gang.** A wave may only throw gang members and loot. Bandleaders are never thrown, in any world (`FERN_ONLY_CAGED` already does this for a place's own leader; extend it to all singers).
2. **Friends are scenery.** They stand behind the play plane (`src/r3d/look/life/Ambient.ts` already has sparrows, butterflies, a ladybird, a bee). A bomb near them makes them flutter off and come back. They cost nothing, pay nothing and are not in the aim assist. I rejected "bonus when spared, combo lost when hit": it reintroduces the good-or-bad judgement the owner ruled out, and young players on phones cannot be precise enough to be fair about it.
3. **Loot is gold and faceless.** Coins, trophy, crown, treasure chest, golden balloon. A cupcake with a smiling face is not loot. Loot is best *carried* (a rat with a sack, a crow with a chest): soak the carrier, the loot spills.
4. **A hit is a soaking, and it is funny.** Angry, then shocked, then soggy and dizzy, then gone: blown off stage, rolled away, down a hole, hat left spinning. No hurt, no tears on minions, no red eyes, no teeth rows. The reference is Goombas, Raving Rabbids and the Angry Birds pigs: cross, smug and a bit stupid.
5. **Sad to happy: keep it, for one character.** The friend is sad in the cage, perks up as each padlock breaks and is overjoyed when freed. That is the emotional line of a world and it is strong *because* nothing else does it. Drop it everywhere else: the grey "dormant" tint and the gold dancing "showpiece" on multi-hit targets, and thrown singers who start singing when drenched.
6. **A gang looks like a gang.** Every member wears three things from its boss: his **accent colours**, one **item of his kit**, and the **gang brow** (one thick V). The Garden: pumpkin orange and crow purple, a ragged purple neckerchief with a pumpkin patch. Friends never wear the accent or a brow.

**Rejected: "hypnotised cute animals that water cures"** (the Sonic model). It would let us keep the cute art, but it is exactly the "sad thing turns happy" story the owner says makes no sense, it needs two looks per enemy, and a child still sees herself soaking a bunny.

**Rejected: keeping cute targets and only relabelling them.** The picture is the story. No goal bar fixes a sleeping cat in the crosshair.

## 2. Roles (no new mechanics)

Every role maps to something the code already does.

| Role | Does | Hits | Existing mechanic | Read at a glance |
|---|---|---|---|---|
| Fodder | comes in bunches | 1 | swarm bunches, Chain Splash | smallest, round, in a group |
| Flyer | crosses in the air | 1 | `fly` motion class | wide V wings, banks |
| Sneak | pops from cover, ducks back | 1 | cover, peeking, `hidden/` | helmet and eyes over a bush or hole |
| Shooter | aims, then throws at Granny | 1 | `shooters/` (red line, badge) | one arm up holding something, red badge |
| Thief | grabs coins, runs | 1 | `thief` kind | eye mask and a swag sack |
| Bruiser | soaks up water | 2 to 3 | shield, soak row, hit cap | square, helmet or shell, twice fodder size |
| Blocker | sits in the way | 3 | `blocker` kind | rooted, tall, does not move |
| Carrier | runs with loot | 1 to 2 | running chest, golden creature | gold thing on its back, sparkle |
| Elite | a tougher fodder, rare | 2 | hp scale | same body, spiked hat, bigger brow |
| Mini-boss | leads wave 4 or 5 | 3 (the cap) | "the big one", set pieces | three times fodder size, name plate |

**Reading rules for a phone.** Size is the first signal (three clear tiers). Silhouette is the second (round, winged, square, rooted). The gang accent covers at least 15% of every member. Eyes: gang members have white eyes with small pupils under one V brow; friends have big round eyes and no brow. Role icons only where behaviour threatens the player: the shooter's red badge and the thief's sack. No icon for the rest.

## 3. The Garden: Baron Crow-Bar and the Scare Crew

Boss: Baron Crow-Bar, the pumpkin-headed scarecrow in the purple coat (exists, with four stances). Crew item: his purple neckerchief with a pumpkin patch.

| # | Minion | Role | Body plan | Hits | Behaviour | Art direction | When soaked |
|---|---|---|---|---|---|---|---|
| 1 | **Crowling** | fodder flyer | bird | 1 | flocks of five, banking | fat round crow, tiny straw hat, neckerchief | feathers puff off, flaps away bald in spotty pants |
| 2 | **Pumpkin Pip** | fodder ground | small biped | 1 | hops in a line | walnut-sized pumpkin on stubby legs, carved cross grin | lid pops, seeds spray, legs run off without the head |
| 3 | **Slug Thug** | fodder ground, slow | blob | 1 | oozes in a bunch, close to the player | chubby slug, flat cap, toothpick | curls into a ball and rolls away squeaking |
| 4 | **Snail Tank** | bruiser | blob plus shell prop | 3 | slow, shell soaks two hits | shell like a saucepan helmet with a dent | shell cracks, then flies off; snail zooms away in a vest |
| 5 | **Mole Miner** | sneak | rodent | 1 | pops from molehills and behind the bush | miner's lamp, pickaxe, squint | helmet spins, drops down the hole, a puff of soil |
| 6 | **Wasp Bomber** | shooter | bug | 1 | hovers, aims, lobs a rotten tomato | pilot goggles, striped scarf, pointed body | goggles steam up, spirals off like a let-go balloon |
| 7 | **Magpie Pincher** | thief | bird (recolour) | 1 | swoops for coins | black and white, eye mask, swag sack | drops the sack, coins spill, flaps off empty |
| 8 | **Grim Gnome** | bruiser, swinger | small biped | 2 | on the swing, or marching | today's gnome with a scowl and the neckerchief | hat droops over his eyes, topples stiff as a statue |
| 9 | **Loot Rat** | carrier | rodent (recolour) | 1 to 2 | dashes across with the chest | skinny rat, chest strapped on his back | trips, chest bursts open, rat scurries off |
| 10 | **Straw Sergeant** | mini-boss | big biped | 3 | leads wave 5, points and shouts | half-size scarecrow, bucket helmet, wooden spoon | unravels into a straw heap; his boots walk off alone |

Optional later: **Weed Whip** (blocker, plant body plan) that sprouts in front of the others.

**Friends (never targets):** two sparrows on the fence, butterflies, the ladybird, the bee, and **Marmalade the cat** asleep on the bush (she opens one eye at a near miss). **Fern** the frog is in the cage only.

**Loot:** coins, trophy, crown, the chest (carried by the Loot Rat or on the fence shelf), the golden balloon. A golden Crowling or golden Pip is the Golden Frenzy trigger (`golden/` already gilds any model).

**Phase 1 mapping of today's Garden cast**

| Today | Phase 1 (this week) | Phase 2 |
|---|---|---|
| dust_bunny, ball_of_wool, sock_puppet, moth_squad | keep, add brows and neckerchief | replaced by Pips, Slugs, Crowlings |
| crow_dive, crow_cage (retinue only) | **become targets** in the flyers pool | first rigged archetype |
| gnome | keep, scowl and neckerchief | rebuilt on the small biped |
| cat | out of thieves and "bouncy"; asleep in the scenery | same |
| bumblebee, pigeon, seagull, balloon_dog, bananas | out of the Garden's pools | retired from the Garden |
| rubber_duck | only in the golden bonus parade, if kept at all | replaced by a Crowling parade |
| other worlds' singers | never thrown; not fetched in the Garden | same |
| cupcake, piggy_bank | replaced in the treats pool by trophy, crown, chest | loot carried by rats and crows |

## 4. Characters in 3D: rigged archetypes

The owner's point is right: the static models wobble, so the 3D reads as cheaper than the paintings. The fix is movement, not a retreat to flat pictures.

### How the creatures work today

`src/r3d/creatures/` draws each kind as one instanced batch (up to 26 bodies a draw). Animation is a vertex-shader trick (`creatureMaterial.ts`): each named part swings about one pivot on one axis, and faces are swapped by hiding parts. There are no bones and no clips. Models are vertex-coloured, no textures, 8 to 43 KB, packed with meshopt (`tools/r3d/models/pack.mjs`).

### Routes considered

| Route | Verdict | Why |
|---|---|---|
| **Our Blender Python scripts, with an armature and keyed clips** | **Recommended** | Already the house route (`creature.py`, `crow.py`, `singer.py`). Ours, free, no AI, the log is the script and its hash. Shapes follow the owner's paintings and the world's theme |
| CC0 rigged kits (Quaternius, Kenney; Poly Pizza is mixed CC0 and CC-BY per model) | Use as reference and as a prototype stand-in only | Faceted low-poly look, generic faces, no pumpkin imps or tin-can robots. A game cast from a public kit also weakens Poki's "originality". Verify each licence file before any use |
| Rig built in TypeScript from primitives | Rejected | Same idea as the Blender scripts with worse tools and no preview |
| AI image-to-3D | Rejected for now | Paid tiers for commercial use, unrigged dense meshes with baked textures that do not fit the vertex-colour toon material, needs retopology, and Poki requires edited output and a log. Possible later for boss sculpt reference |
| Mixamo auto-rig | Rejected for now | Humanoid bipeds only; an Adobe account and its terms to check; our clips are simple enough to key by script |

### The library: 13 body plans

1 small biped (imp, gnome, mini cook) · 2 big biped (bruiser; the same rig at boss scale) · 3 rodent (rat, mole, raccoon) · 4 bird (crow, magpie, gull, parrot, penguin) · 5 bug (wasp, moth, bat) · 6 crawler (crab, spider, beetle) · 7 blob (slug, snail, jelly, slime) · 8 plant (weed, cactus, seaweed, vine) · 9 can (tin robot, armour, dustbin) · 10 floater (balloon, ghost, jellyfish) · 11 serpent (snake, eel, fish) · 12 roller (pumpkin, bowling ball, tumbleweed) · 13 boss biped.

A world's gang is 6 to 8 of these, re-skinned four ways at no mesh cost:

- **Palette.** Vertex colours become palette slots; a world supplies 8 to 12 colours. Zero bytes.
- **Size and proportion.** Scale and two or three bone scales (big head, long legs).
- **Head and prop sockets.** Small static pieces on named bones (pumpkin head, miner's lamp, chef's hat, pirate hat, swag sack). 2 to 5 KB each, about 8 a world. This is where the theme lives.
- **Gang item.** The boss's neckerchief, helmet or badge on the chest socket.

### Budgets (phone first)

| | Fodder | Bruiser, mini-boss, friend | Boss |
|---|---|---|---|
| Triangles | 1,200 to 1,800 | up to 3,600 | up to 9,000 (today's Baron) |
| Bones | 5 to 8 | up to 12 | up to 20 |
| Bone influences per vertex | 2 | 2 | 4 |
| File, meshopt and quantised | 30 to 45 KB | up to 60 KB | up to 90 KB |

**Clips, shared per body plan, never per character:** idle, move (walk, scuttle, hop or flap), hit-react, defeat, attack throw, plus taunt for bruisers. Six or seven clips of 0.5 to 1.2 s, rotations only, keyed at 12 to 15 a second. That is a few KB per body plan after compression.

**Compression.** `@gltf-transform` and `meshoptimizer` are already in `package.json`: quantise positions to 14 bits, normals to 8, joints and weights to 8, resample and quantise the clips, meshopt the lot.

**What we can afford.** Library about 13 × 40 KB = **0.5 MB**, fetched per world as needed and cached. A world's first visit needs 6 to 8 body plans (250 to 320 KB if none is cached) plus about 30 KB of heads and props. Across 25 worlds: about 0.5 MB + 25 × 30 KB = **about 1.3 MB, all on demand**. The Garden's gang (about 300 KB) replaces 667 KB fetched today, so the initial download does not grow.

### The honest engineering risk: instancing

three.js has no instanced skinned mesh. A plain `SkinnedMesh` per creature is one or two draws each (body and Ink line) and CPU bone work. With 16 to 20 alive that is 40 draws against today's handful. Two ways through, and the prototype chooses:

- **A. Plain `SkinnedMesh` and `AnimationMixer`**, capped at about 12 rigged bodies, the rest of a crowd drawn as today's cheap instances. Simplest; one or two days.
- **B. Baked bone texture.** Each clip's bone matrices are baked to a small texture; the existing instanced batch reads clip and time per instance. Keeps one draw per kind. A week, and it is the right end state if A is too slow on phones.

Either way `LOW_POWER` phones keep the current fall-back to stickers.

### Existing models: keep, re-skin, retire

- **Keep:** `crow_bar` (rig him in Phase 2 on the boss biped), `singer_garden` (the friend; rig her leap later), `balloons`, `bm_balloon` (loot).
- **Re-skin now, replace later:** `crow_dive`, `crow_cage`, `gnome`, `dust_bunny`, `ball_of_wool`, `sock_puppet`, `moth_squad`.
- **Retire from the Garden:** `cat` (becomes scenery), `bumblebee`, `pigeon`, `seagull`, `balloon_dog`, `bananas`, `rubber_duck`, and the seven other worlds' singers, which the Garden should stop fetching (about 200 KB saved).

## 5. Art route, the Poki rule and the cheap first pass

- **Concept.** One Flow sheet per gang on pure white, sent with the boss's picture as the reference image: the 6 to 8 members in the boss's colours. These are concept pictures. We model by eye from them in Blender, as the launchers were. Raw AI output never ships as a character.
- **Log.** `docs/GANG_ASSET_LOG.md`, same shape as `docs/R3D_ASSET_LOG.md`: asset, body plan, script, concept sheet and prompt file, triangles, bones, clips, bytes, hash, date.
- **Worlds 2 to 25 before their 3D gang exists.** Each world already has six painted visitors: two blockers, two thieves, two treats (`visitor.later.ids.ts`). The thieves (raccoon, magpie, bat, spider, hermit crab, pelican...) are already naughty animals of the right theme. A script (`tools/gang-overlay.py`, with eye positions in a JSON) paints the V brow, an eye mask and the boss's badge on them and writes `<id>_gang.webp`. Blockers are objects and need nothing. Treats with faces lose their place to gold. That is about 50 edited pictures, a day's work, logged as edits of art we already own.
- **I advise against red eyes** in the overlay. Brows, mask and badge read as "baddie"; red eyes read as scary to a four-year-old and to a Poki reviewer.

**Asset count.** Bespoke would be 25 worlds × 8 minions = 200 models. The kit is 13 rigs, about 25 × 8 = 200 small heads and props (most are a hat or a tool; many repeat across worlds), 25 palettes and 25 concept sheets.

## 6. Motivation and rewards

- **The goal reads in one look.** The goal bar (`goalbar/`) already has the friend's face in a cage, a fill, a counter and padlock milestones. Make the flying pieces the gang's patch and put the **boss's face at the right-hand end**. Left: who you save. Fill: the gang you have soaked. Right: who stands in the way. When the counter is full the wave must end; an endless stream after "24 / 24" breaks the promise the bar makes.
- **Padlocks are the gang's defeats.** Each cleared gang wave cracks one. Unchanged.
- **Rewards come from the gang.** Loot Rat and golden minions are the surprises; the mini-boss drops the big chest; the boss's hoard is the count-up (`payout/`). Loot stops being random flying cupcakes and becomes "they stole it, you won it back".
- **Threat is legible.** Only shooters and the boss can take a heart, and shooters now *look* like shooters instead of a random bunny turning red.
- **Collection.** Freed friends fill the band shelf; later, a "gang album" of soaked minions per world is a cheap long goal.

## 7. Risks, tests and what not to touch

| Risk | Mitigation |
|---|---|
| The game loses charm, or looks less wholesome | Funny-evil only; friends stay visible in every scene; Granny and the freed friend stay on the thumbnail |
| The 3D gang still looks cheap | The crow gate in Phase 2 step 1; fallback to painted billboards |
| Phones slow down with skinned bodies | Cap rigged bodies, measure on a real phone before the gang is built |
| Gang and scenery are confused | Friends are behind the play plane, smaller, pale and brow-less; nothing friendly crosses the field |
| The change muddies a fit-test read | Ship Phase 1 as a dealt factor `gang` in `src/systems/experiments.ts` |

**Pictorial test, no words (children 4 to 8, two minutes each).** Show one still of the Garden with six characters: "Who do you soak? Who is your friend? Who is the boss?" Pass: four of five children point to every gang member, never to the cat or sparrows, and name the caged frog as the friend.

**Proxies in the next Poki playtest and fit test.** Share of throws landing nearest a shooter while it aims (should rise); hearts lost to shooters per Garden play (should fall); time to first pop (must not rise); Garden completion and plays reaching the boss by arm; in recordings, nobody lobbing repeatedly at scenery.

**Do not change this week:** aiming and firing (`rapidfire/`, `aimread2/`, `powermeter/`, `pullfeel/`, `depthcue/`), hit radii, `GARDEN_WAVES`, the boss fight and heart-loss layer, the goal bar's layout, payouts. Phase 1 changes pictures, pool membership and reactions only.

## 8. Phases and the engineers' list

**Phase 1: the fiction, with what we have (1 to 2 days)**

| # | Item | Where | Size |
|---|---|---|---|
| 1 | Per-place wave pools, so the Garden can differ from other worlds (pools are global today) | `waves/waveThemes.data.ts`, `waves/wavePools.ts`, `waves/placeCast.data.ts` | M |
| 2 | Garden pools: crows in, cat, bee, pigeon, gull, balloon dog, bananas, cupcake, piggy bank out; `BOUNCY_PICTURE.garden` no longer `cat`; fix `EARLY_IDS` | same, `targets.data.ts` | S |
| 3 | Crow as a target def with motion class `fly` | `targets.data.ts`, `grounded/grounded.data.ts`, `r3d/creatures/cast.data.ts` | S |
| 4 | No singer is ever thrown, in any world | `fern/singerIds.ts` | S |
| 5 | Baddie recipes: no grey start, no halo, no gold dance; wet and dizzy only | `transform.data.ts`, `transformFor.ts` | S |
| 6 | Brow and neckerchief parts in the Blender kit; rebuild the kept models | `tools/r3d/models/creature.py`, `crow.py`, `c_*.py`, `pack.mjs` | M |
| 7 | Cat asleep in the scenery | `src/r3d/look/life/Ambient.ts` | S |
| 8 | Only shooter-role defs may be angry | `shooters/shooterPick.ts` | S |
| 9 | Goal bar: gang-patch pieces, boss face at the right end; wave ends when the count is full | `goalbar/` | M |
| 10 | Stop fetching other worlds' singers in the Garden | `r3d/creatures/loadCreatures.ts` | S |
| 11 | Factor `gang` with a kill switch | `src/systems/experiments.data.ts` | S |
| 12 | Rewrite the rule doc: "if it comes at you, it is one of his" | `docs/CARNIVAL_RULES.md` | S |

**Phase 2: the Garden gang in rigged 3D**

| # | Item | Where | Size |
|---|---|---|---|
| 13 | **Gate:** one rigged Crowling: armature, five clips, toon and Ink, heading and gait, hit-react and defeat in the live pipeline; phone-size side-by-side with the static crow; draw calls and frame time on a real phone | new `tools/r3d/models/rig.py`, `src/r3d/creatures/` | L |
| 14 | Decide A (capped `SkinnedMesh`) or B (baked bone texture) from the gate | `CreatureBatch.ts`, `creatureMaterial.ts` | M or L |
| 15 | Palette slots and head/prop sockets | `creatureMaterial.ts`, `rig.py` | M |
| 16 | Body plans for the Garden: bird, small biped, blob, rodent, bug, big biped (six of the 13) and the ten minions as skins | `tools/r3d/models/` | L |
| 17 | Gang data: one row per world (boss, palette, gang item, minion per role) driving pools and shooters | new `src/scenes/carnival/gang/gang.data.ts` | M |
| 18 | Comic defeats per minion mapped to the defeat clip and existing exits | `reactions.data.ts` | S |
| 19 | Rig the Baron on the boss biped | `c_crow_bar.py` | M |
| 20 | Asset log | `docs/GANG_ASSET_LOG.md` | S |

**Phase 3: the template across worlds**

| # | Item | Size |
|---|---|---|
| 21 | Overlay pass on the 48 painted thieves so every world is coherent before its 3D gang (`tools/gang-overlay.py`) | M |
| 22 | The other seven body plans | L |
| 23 | Per world: concept sheet, palette, about eight heads and props, one row of gang data; three worlds first (Kitchen, Workshop, Toy Shop), then by batch | L |
| 24 | The diorama stage for each world is a separate track (`docs/ROADMAP_3D_2026-12-28.md`); a 3D gang on a flat wall is acceptable in the meantime | n/a |

## What I could not verify

- The licences of Quaternius, Kenney, Poly Pizza and Mixamo were not read at source.
- No phone was measured; the draw-call concern for skinned bodies is reasoning, not a reading.
- File sizes for rigged archetypes are estimates from today's static files plus skin and clip data.
- "Sad to happy" was located in `transform.data.ts`, the thrown singers and the grumpy "splash is the fix" rule; the owner may also mean something I did not find.
