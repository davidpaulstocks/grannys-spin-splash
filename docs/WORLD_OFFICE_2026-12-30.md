# The Office in 3D (30 December 2026)

The eighth place on the journey (`office`), built to `docs/WORLDS_TEMPLATE_2026-12-30.md` on branch `w_office`. Switch: `?officestage=0` puts the painted office and its old cast back. No AI-made 3D and no picture downloaded for the stage.

## The stage (`src/r3d/worlds/office/`)

- An open-plan office in the morning: windows on a city, cubicle screens with notes, a whiteboard chart, a wall clock, a green carpet, a music-stave mat.
- Furniture in geometry: desk with monitor, mug and papers, filing cabinet, water cooler, plant, coat stand, bin, archive boxes, loose papers.
- Every surface is painted on a canvas as the place loads (`officeBake.ts`, fetched only by this stage). Light and air are its own rows (`office.light.data.ts`, `OFFICE_AIR`).
- The shared skyline silhouette is taken out here: the city is in the windows, and the silhouette floated in front of the wall.

## The gang (`src/scenes/carnival/worlds/office.gang.ts`)

| member | name | role | model |
| --- | --- | --- | --- |
| `gang_of_mouse` | Memo Mouse | runner with a briefcase | `of_mouse` |
| `gang_of_stapler` | Snapper | bouncer | `of_stapler` |
| `gang_of_plane` | Paper Dart | flyer | `of_plane` |
| `gang_of_tape` | Red Tape | a tape dispenser that crawls like a snail | `of_tape` |
| `gang_of_cash` | Petty Cash | treat | `of_cash` |
| `gang_of_pencil` | Pencil Pincher | thief | `of_pencil` |
| `gang_of_lamp` | Glare | shooter | `of_lamp` |
| `gang_of_chair` | Swivel | 2 hits | `of_chair` |
| `gang_of_cabinet` | Drawers | 3 hits | `of_cabinet` |
| `gang_of_copier` | The Big Copy | giant | `of_copier` |

Loot is the 3D trophy and crown. Set pieces: the swivel chair and the paper dart wear their rigs, the trophy its model. Grounded and depth-fire rows are in the shared tables.

**Big surprises.** The doughnut is a new model (`c_doughnut.py`). **The swivel chair, flying papers and office mouse are still flat paintings when they come as a big surprise**: `gather()` in `src/r3d/creatures/castList.ts` only stands a loose picture up when it has a row in `CREATURES`, and does not ask the gang's skeletons. That is shared code, so it was left. Letting it accept a `surp_big_` picture found in `specsByPicture` should fix every place at once.

## The boss: Mr Shred (`shred_rig`)

Twenty bones and seven clips: idle, attack, throw, hit, dizzy, defeat, gloat. A shredder with a mouth of rollers, a tie, and a sheet of music going through him. His missile is the existing `shred` ammo row, a paper plane folded from sheet music. His weak point is unchanged and sits on the open mouth in the wind-up.

## Checked (headless Chrome on the owner's Mac, sound off)

- 390x844: the stage, all ten members, the giant, the doughnut, the boss's landing, idle, wind-up, throw, hit and fall, and the win up to the next place. No page errors.
- 60 fps on this Mac, at most 22 draws and 45,439 triangles. That says nothing about a phone.
- `hittable-log.mjs office`, 40 s: only the Office's gang and its trophy.
- `?officestage=0`: the painted office comes back, no error.

Sheets: `reports/office-stage-gang.jpg`, `reports/office-boss.jpg`, `reports/office-win.jpg`.

## Not checked

A real phone, touch, sound, a person playing it, a tablet. The boss's gloat after a lost round was only seen in Blender. Red Tape fills the early duck-parade wave, so it is by far the commonest creature there.

## Size, and merging the next worlds

- The counted start-up size grows by about 20 KB, all of it code: 11.6 KB is the stage's painters, a file fetched only in the Office but still counted by `npm run budget`. With the Bowling Alley and the Office both in, 271 KB is left under the cap. All models and the boss load on demand.
- `grounded.data.ts` is at 297 of its 300 lines. The Office's ten rows live in `worlds/office.classes.data.ts` and are spread in; the next gang should do the same.
