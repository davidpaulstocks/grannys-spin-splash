# R3D asset log

Route P (procedural): each launcher is drawn by our own Blender script, `tools/r3d/models/<id>.py` (Blender 5.2.2 LTS), and packed by `node tools/r3d/build-models.mjs`. No AI service, no network, no bought or downloaded part. Licence: ours. Modelled by eye on the owner's painting `public/sprites/launchers/rig/<id>_a.webp`. No textures: vertex colours only. "Outlined" is how many of the triangles are drawn a second time for the Ink line.

| asset | kind | archetype | source file | script version | triangles | outlined | bytes | sha256 (first 16) |
|---|---|---|---|---|---|---|---|---|
| bubble_blitz | launcher | rapid | `tools/r3d/models/bubble_blitz.py` | v1 | 3792 | 2600 | 34496 | a04733fba436d89e |
| hydro_blaster | launcher | wide | `tools/r3d/models/hydro_blaster.py` | v1 | 3472 | 2888 | 30844 | aaff6729b1dcd129 |
| paper_plane_launcher | launcher | piercer | `tools/r3d/models/paper_plane_launcher.py` | v1 | 1268 | 1008 | 20660 | 23b84fe7a00d3305 |
| penguin_popper | launcher | lobber | `tools/r3d/models/penguin_popper.py` | v1 | 3708 | 3272 | 35548 | 58ae152f85b3aeeb |
| shark_soaker | launcher | bomb | `tools/r3d/models/shark_soaker.py` | v1 | 3300 | 2464 | 26332 | de60a4c5cf6f47ce |
| slime_slinger | launcher | puddle | `tools/r3d/models/slime_slinger.py` | v1 | 3870 | 3018 | 35604 | e8940c4c07d07c28 |
| splashjr | launcher | bouncer | `tools/r3d/models/splashjr.py` | v1 | 3982 | 3760 | 36900 | f94dd1363c3454ac |
| squirter | launcher | triple | `tools/r3d/models/squirter.py` | v1 | 3210 | 2426 | 27620 | 5566b02563f6e2b3 |

The eight 3D shots (`src/r3d/projectiles/`) are built in code at run time: no files.
