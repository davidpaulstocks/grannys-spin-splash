# Boss ammo audit (2026-12-30)

Owner: boss projectiles need to be painted, "what you do in code always looks terrible".

**Finding: 24 of 25 bosses already throw a painted picture** (Gemini paintings, `public/sprites/villains/ammo/<id>.webp`, cut by `tools/cut-boss-ammo.py`, 10 to 20 KB, loaded with the boss). Only the Space Station (and anything with no row) threw the code-baked bomb, and the landing ring, its ink outline and the warning arrow were code-drawn shapes. The dotted arc (`bosshit/AttackArc.ts`) is nine baked dots.

| Boss (place) | Missile | Painted? | Verdict |
|---|---|---|---|
| Crow-Bar (garden) | Jack-o'-lantern | painted | good |
| Chef (kitchen) | frying pan, egg | painted | good |
| Rivet (workshop) | red-hot bolt | painted | good |
| Jack (toyshop) | chattering teeth | painted | good |
| Grimm (funfair) | flaming hoop | painted | good |
| Glitter (disco) | disco-ball bat | painted | good, small and wide |
| Gutter (bowling) | angry pin | painted | good |
| Shred (office) | sheet-music plane | painted | good |
| Referee (stadium) | angry football | painted | good |
| Howzat (cricket) | bat | painted | ok, plain |
| Rev (car) | burning tyre | painted | good |
| Cinder (train) | red-hot coal | painted | good |
| Bart (saloon) | horseshoe | painted | ok, plain |
| Sultan (desert) | green goo | painted | good |
| Grumbo (jungle) | angry banana | painted | good |
| Rumble (dino) | bone | painted | ok, plain |
| Baron Fin (beach) | angry starfish | painted | good |
| Madmine (speedboat) | shark torpedo | painted | good |
| Cutlass (ship) | anchor | painted | good |
| Gloom (sea) | baby anglerfish | painted | good |
| Clank (castle) | rocket gauntlet | painted | good |
| Boohoo (haunted) | ghost | painted | good |
| Grizzle (mountains) | snowball | painted | good |
| Fang (antarctica) | belly-sliding penguin | painted | good |
| Captain Zorp (space) | baked bomb | **code** | replaced: painted slime orb (`alien.webp`) |
| Others with no row | baked bomb | code | replaced: painted bomb (`bomb.webp`) |

Contact sheet of the 24 pictures was read; frames at 390x844 at throw time (`tools/ammo-shots.mjs`, `reports/ammo-*.jpg`, `reports/ammo2-*.jpg`) show the painted missile small in flight (it swells toward Granny, the capture catches it at about 100 to 170 px).

**Changed (`?ammoart=0` in test-link builds turns it off; `AMMOART_ON` in `ammo/ammoArt.ts`):** painted bomb / alien orb for the no-row bosses; the landing ring is now a painted red landing decal (no ink ring) and the warning arrow a painted warning sign (`AmmoWarnings.ts`). **Not changed:** the dotted arc (still baked dots), the second tumbling poses (cut, unwired), the other 24 pictures (kept; the three plain ones, bat, horseshoe and bone, could be repainted with faces if the owner wants).
