# The Cricket Pitch in 3D (2026-12-31, branch `w_cricket`)

The tenth place on the journey, built to `docs/WORLDS_TEMPLATE_2026-12-30.md` with its code fetched on demand (`docs/LAZY_WORLDS_2026-12-30.md`). Nothing here has been played by the owner, tried on a real phone or by a real finger, or heard.

## The stage (`src/r3d/worlds/cricket/`)

Its own geometry, one mesh drawn from the back forward, every picture baked on a canvas at load: no download. It follows the painted backdrop: the big cream sightscreen in the middle, the sunlit oak on the left, the shaded elm on the right.

| Part | File | What it is |
|---|---|---|
| Lying on the green | `cricketPitch.ts` | mown stripes, the pale strip with worn patches and both creases, three modelled stumps with two bails, a twisted boundary rope in an oval with its shadow |
| Round the green | `cricketGreen.ts` | the sightscreen (thirteen separate slats, a frame, stays, a steel beam, four wheels), the pavilion (front and side walls, gable, tiled roof, clock turret, porch with posts, rail, step and striped canopy), the picket fence, the far woods |
| Painted trees | `cricketTrees.ts` | oak, elm, poplars, daisy bushes, the clock's face (ten to three) |
| Painted things | `cricketProps.ts` | a scoreboard that counts in little pictures, bunting, the tea table with its urn and cakes, two deckchairs, the heavy roller, a picnic basket, bats leaning together (sideways only) |
| Life | `cricketLife.ts` | a duck leads two ducklings along the boundary, white butterflies wander; a splash makes the ducks run and the butterflies fly up |
| Air and light | `cricketAir.data.ts`, `cricketLight.data.ts` | a sunny afternoon: soft beams from the upper left, the trees' shade on the near grass, dandelion seeds |

Kill switch: `?cricketstage=0` in a test-link build (the place then plays on its painted picture). The environment's painted pavilion landmark for this place was taken out of `landmark.data.ts`: the stage has its own.

## The Sticky Wickets (`src/scenes/carnival/worlds/cricket.gang.ts`)

Ten rigs of their own (`tools/r3d/rig/cr_*.py`, shared kit `a_cricket.py`), all with the thick V brow and the club's blue and cream (caps, pads, trims).

| Member | Role | Rig | How it moves |
|---|---|---|---|
| Cherry Bomb | fodder | `cr_ball` | an angry red ball with a stitched seam that hops |
| The Three Stumps | fodder | `cr_stumps` | three stumps in one belt running on six feet; their bails jump |
| Scoffer | fodder | `cr_scone` | a cream tea scone whose two halves are its jaws |
| Crumbs | flyer | `cr_gull` | a gull after the sandwiches, the club's cap over one eye |
| The Empty Umpire | flyer, slow | `cr_coat` | an umpire's coat with a pale blue ghost in it, one white glove pointing |
| Butterfingers | thief | `cr_glove` | a wicket-keeper's glove running on its fingers with a caught ball |
| Old Scalder | the one shooter | `cr_urn` | a tea urn with a brass tap for a nose |
| Whacker | bruiser, 2 hits | `cr_bat` | a bat with a taped handle |
| Flattener | bruiser, 3 hits | `cr_roller` | the heavy roller; its drum turns as it walks |
| Out for a Duck | mini-boss, 3 hits | `cr_duck` | a mallard in cap and pads with a bat of his own |

Loot is the 3D trophy and crown. The place's set pieces and big surprises already used the pictures of the bat, the mallard, the scone, the mole and the pitch covers, so those five wear the gang's bat, duck, scone, glove and roller; `golden_cricket_ball` has its own still model (`tools/r3d/models/c_golden_cricket_ball.py`).

The stumps, glove, coat, bat, roller and urn shuffle along facing the camera (`sideways` in `cricket.pack.ts`): their faces are on one side.

## The villain (`tools/r3d/rig/howzat_rig.py`)

Sir Howzat, 21 bones, modelled over his painting: the long umpire's coat, the sun hat, the great nose, one finger always raised. He appeals with both arms up and his jaw dropped (HOWZAAAT), and bowls his missile over his shoulder. His missile is his existing row in the ammo registry (the cricket bat that comes back like a boomerang); nothing there changed. Switches: `?boss3d=0`, `?boss3dB=0`, as for the others.

## Checks and frames

All seen in headless Chrome on this Mac, driven by the capture tools, sound off:

| File | What it shows |
|---|---|
| `reports/cricket-world-phone.jpg` | 390x844: the stage in wave one, the gang in three moments of a wave |
| `reports/cricket-world-desk.jpg` | 1280x720: four moments; between this and the phone strip all ten members are on screen |
| `reports/cricket-boss-phone.jpg` | 390x844: arrived, idle, the overarm bowl (two frames), struck, up again, the last blow with its count-up |
| `reports/cricket-win-phone.jpg` | 390x844: last blow, count-up and chest, cage, card, map, on to the next place |

`hittable-log.mjs cricket --secs 40`: ball, stumps, scone, coat and gull from the gang, the trophy, the crown, the place's own set-piece star and the shared bonus pinata; nobody from another place. That is wave one only: the others were spawned by hand for the frames. With `?cricketstage=0` the painted picture comes back and the place plays on it. `npm run budget`: 376.3 KB of room under Poki's 8 MB (377.0 KB written down for main before this world).

Known and left: with the switch off (or on a device with no 3D) Cherry Bomb wears the painted bowling ball and the thief the painted mole, stand-ins from other games; from behind the ball is a plain ball with no face; the villain's cream coat stands near the cream sightscreen in colour and is parted from it by his Ink line; one loop-guard line (`setTexture` on a picture already destroyed) was logged in the first of four filmed wins, some time in the fourteen seconds that end in the next place, and did not come back in the other three, so its cause is not known; the next place (the car) is still painted here.
