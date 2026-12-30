# The Bowling Alley in 3D (2026-12-30, branch `w_bowling`)

The seventh place of the journey (id `bowling`, villain Sir Gutterball), built on `docs/WORLDS_TEMPLATE_2026-12-30.md`. Kill switch of its stage: `?bowlingstage=0` in a test-link build (it then plays on the painted backdrop); `?rigall=0` takes the gang's bodies away and `?boss3dB=0` the villain's (those two are for every place). What was seen and not seen is at the end.

## What exists

**A stage with its own geometry** (`src/r3d/worlds/bowling/`): real lanes in perspective (board, sunk gutters, raised caps) running to pits with ten standing pins each, masking panels over them, a teal wall with a neon pin-and-ball sign, two timber posts, a solid shoe rack and a solid ball feeder with its row of balls, a bench, a star inlay in the approach, a milkshake table, a hanging lamp and score monitor. No file is downloaded for it: props, boards and wall are drawn in code when the stage loads (`bowlProps1.ts`, `bowlProps2.ts`, `bowlNeon.ts`, `bowlBake.ts`), and `bowlGeometry.ts` builds the room, farthest first. Every number is in `bowling.data.ts`.

**A quiet life** (`bowlLife.ts`, rules in `strikeRules.ts`): every 6 to 11 seconds a ball rolls down the lane left of the middle, ten pins fly, lie, and are set again; the neon breathes. Light is league night (`BOWLING_LIGHT`), air is two lamp cones, a low shine and pink, mint and gold motes (`BOWLING_AIR`). The `placeLook`, `landmark` (a giant pin) and `env` rows already existed.

**The Gutter Gang** (`src/scenes/carnival/worlds/bowling.gang.ts`): ten rigged bodies made for this place, none shared or recoloured. Their mark is a rust bow tie with a cream button (the villain wears the biggest) and the thick V brow.

| id | name | role | body | how it moves |
|---|---|---|---|---|
| `gang_bw_pin` | Wobble Pin | fodder | a fat pin in bowling shoes | rocks from foot to foot like a struck pin |
| `gang_bw_ball` | Rolly Ball | fodder | an angry ball | stamps; tucks its shoes in and rolls when it runs |
| `gang_bw_moth` | Neon Moth | flyer | plum moth with wings of bent neon tube | beats in every clip, tips from side to side |
| `gang_bw_shoe` | Stinky Shoe | sneak | a hired shoe whose sole is its jaw | gallops heel and toe |
| `gang_bw_hamster` | Hustler Hamster | carrier (70 gold) | league shirt, visor, stolen coin overhead | tosses the coin and scurries |
| `gang_bw_glove` | Grabby Glove | thief | a wrist glove with nobody in it | creeps on four finger tips |
| `gang_bw_soda` | Fizz Rocket | the only one that throws | a shaken milkshake | flies on its own fizz, spits through its straw |
| `gang_bw_rack` | Triple Trouble | bruiser, 2 hits | three pins in one belt | each pin leans its own way; a last blow scatters them |
| `gang_bw_sweeper` | Ball Return Beast | bruiser, 3 hits | the ball return with teeth and lamp eyes | chomps a ball and stamps |
| `gang_bw_king` | King Pin | mini-boss, 3 hits | a crowned, caped pin on a marbled ball | balances; the ball shoots from under him when beaten |

Loot is the modelled trophy and crown. The lessons' stand-ins are Wobble Pin (duck) and Neon Moth (gull). Where the stage is flat each wears a painted picture (`art`).

**Set pieces and big surprises**: the star (a rack of pins that splits into three) and the co-star (a bouncing ball) keep their rows and are worn by Triple Trouble, Wobble Pin and Rolly Ball, because one picture is one species (`rigSpec.specsByPicture`). The critter was the golden pin; that picture is King Pin's now, so it is the modelled trophy, as in the Garden, Workshop and Funfair. The big bouncers and the big blocker (pin rack, ball, trophy, milkshake, hamster) all have a 3D body (unit-tested).

**Sir Gutterball** (`tools/r3d/rig/gutter_rig.py`; row `gutter` in `src/r3d/bossrig/bossB.data.ts`): drawn over his painting: black marbled ball, finger holes, rust waistcoat over a cream shirt, fists like mallets, bowling shoes. Two things are ours, not the painting's: an ember in each hollow eye, so his look reads at a distance, and the bow tie. His face changes by sliding whole faces in and out of the ball: smirk, roar (wind-up, throw, gloat), and spirals with a plaster, tears and a cracked crown once hit. The throw is a bowler's follow-through. His missile is the existing `gutter` row of the ammo registry (the angry pin). His weak point was already on his face and was not moved.

## Files and sizes

Eleven models, all from our own scripts on `tools/r3d/rig/bowlkit.py`, `bosskit_b.py` and `rigkit.py`; triangles, bones, bytes and hashes in `docs/R3D_ASSET_LOG.md`. Rebuild: `BLENDER=/opt/homebrew/bin/blender node tools/r3d/rig/build-rig.mjs <id>` and `build-boss-b.mjs gutter_rig`. The models are fetched when the place is played. No funnel name was added.

**The counted initial download grew by 30.1 KB**: headroom 347.2 KB on `a582b732`, 317.1 KB here, both built and measured the same day. It is all code: about 23 KB of stage in the `backstage` chunk and 7.5 KB of gang rows in `index`. No picture or model is in it. Every world of this kind adds about as much, so the stages of later worlds are worth moving into chunks of their own, which `tools/budget-check.ts` would also have to be told about.

## Shared tables touched (rows only)

`stagePlaces.data.ts`, `placeStages.ts`, `lightRows.data.ts`, `depthfire.data.ts`, `gangSets.ts`, `grounded.data.ts`, `rigged.data.ts`, `rigArt.data.ts`, `bossB.data.ts`, one word in `setPieces.data.ts`, one section in `docs/R3D_ASSET_LOG.md`. The rigs' ids, kinds and owners are in `src/r3d/worlds/bowling/bowlingRigs.data.ts` and only spread into the shared tables.

## Seen (headless Chrome on this Mac, sound off, driven by scripts)

- `reports/bowling-phone.jpg` (390x844): the stage, two waves with their gang, the villain beaten with the count-up, the cage, the freed singer's card.
- `reports/bowling-gang.jpg`: nine of the ten members close up in play. The tenth, the hamster, was seen in a second capture that was not kept.
- `reports/bowling-boss-1.jpg`, `-2.jpg`: landing, idle, two wind-ups with the angry pin at his fist, throws, the gloat, hits, worn down, the last blow, the win. In the lunge he turns right over, so his face is upside down for a moment. The white flash when he is beaten is the game's own and is on the other villains too.
- `reports/bowling-desk.jpg` (1280x720): a wave and the boss. The neon sign is mostly hidden behind the score bar there.
- `?bowlingstage=0`: the painted room and painted creatures, no error.
- Hittables over 40 s: eight of the gang, the trophy, and `piggy_zeppelin` (the big moment every gang world shares; the template lists it as known). No other world's creature. The sweeper and King Pin did not come up in that run.
- At most 32 draw calls and 44,482 triangles; about 60 frames a second on this Mac, which says nothing about a phone.
- Found on screen and fixed: the live lane's pins and ball were drawn over the gang and the boss (`BEHIND` in `bowlLife.ts`), and the moth was too dark against the wall.

## Not seen

Touch, a real phone, any sound, a person playing, the owner. The tablet shape was shot only with the empty stage. The balance of the wave (who comes when, the bruisers' hits) follows the other worlds and was not played. The stand-ins in the lessons and each big surprise in its 3D body were checked by tests, except the giant Rolly Ball, which was seen.
