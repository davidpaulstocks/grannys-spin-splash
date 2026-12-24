# Painter notes, batch P2a (2026-12-24, from 10:42 GMT)

Gemini app only; Flow was not opened. This painter used one tab and closed it.

## Stopped: the Gemini limit came back at about 10:50

- **1 picture was used in this batch:** the triceratops card, first try. The next send, the card's edit, came back with "I can create more images as soon as your limit resets", and the prompt bar showed **"Limit reached. Resets at 14:37"**. Nothing that says upgrade was pressed.
- That came 36 pictures after the 09:37 reset (P1d's 35 plus this one). This is far short of the "about a hundred a day" in the brief, so the allowance may run on a window of about five hours.

## Done and not done

- **triceratops_tank:** the card's first try is saved as `triceratops_tank/alt/card-try1.jpeg` and is NOT accepted yet. There is no `card.jpeg` and no manifest.
  - **Right:** a smiling mint-green dinosaur on four fat orange wheels; orange horns; a see-through tank with orange straps (and a small gauge) on its back; a wooden winch with a crank at the tail; two orange push handles; the rope from the limb tips to the cradle; aimed up and to the left.
  - **Wrong:** the "blue horn-shaped water dart" is painted as a big see-through trumpet or funnel with an open bell at the front. On top of the dinosaur it reads like a gun barrel. The two bow limbs are straight bars from the neck, not curved limbs growing out of the frill's edges.
  - **The edit that was refused, to send first when the limit resets** (same chat, or attach `card-try1.jpeg` to a new chat at 4:3): "Edit this picture. Change only two things. First, the blue shot in the orange cradle is a small, slim water dart shaped like a dinosaur's horn: a short, closed, blue cone with a soft rounded tip pointing forward and an orange ring round its base, no bigger than one of the brow horns, with no open end, nothing like a trumpet, a funnel or a barrel. Second, the two mint-green bow limbs grow out of the left and right edges of the big round neck frill and curve forward like the two arms of a bow, thick and curved, with their orange tips, and the rope still runs from each orange tip back to the cradle. Keep everything else exactly as it is: the same friendly dinosaur, the same tank, winch, wheels and handles, the same colours, the same position and the same size on the same pure white background."
  - The card's outline is dark (median RGB 69,40,38), so it stays unrepaired under the new rule (brightest channel 95 or less).
- **Not started:** banana_blaster, snake_blaster, chicken_egg_blaster, penguin_popper, cactus_cannon, and projectile sheet 08.

## The new prompt sentences (the lead asked)

- **The card's shot sentence** ("Paint that shot exactly as described: it is not a plain knotted water balloon unless the words say so"): on the one card painted, the shot was not a knotted balloon, so no balloon swap was needed. Gemini misread "horn-shaped" as a trumpet-like funnel instead, so an edit is still needed, for the shape.
- **The rig's loaded-state sentence** ("The first picture shows it loaded ... none of that is painted here"): untested; no rig was painted.

## Prompts prepared for the rest of P2a

Each launcher uses `prompt.py`'s card prompt plus the style sentence, plus the sentences below added at the end. The rig additions go just before "The first picture shows it loaded". The b and c prompts are as printed.

- **triceratops_tank**
  - Card: "Its face is friendly and smiling, with big round eyes. The wooden winch wheel with its crank, the small orange cradle and the two orange push handles are thick and chunky, each with the same dark navy outline."
  - Rig: "Its face, seen from behind, is hidden by the frill. The wooden winch wheel, its crank and the two orange push handles are thick and chunky, each with the same dark navy outline. The two forearms rise from the bottom edge of the picture, never from its sides."
- **banana_blaster**
  - Card: "The two orange rubber bands are thick and chunky, each with the same dark navy outline."
  - Rig: nothing added.
- **snake_blaster** (attach `_anchors/kid-snake_blaster.jpeg` third)
  - Card: "The cobra is friendly and smiling, with big round friendly eyes; its two fangs are short, soft and rounded, and nothing about it is scary. Its two orange hand grips are short, fat, round knobs that stick straight out sideways, one to the left and one to the right, from the back corners of the base, like the side handles of a bicycle pump; nothing hangs down like a pistol grip. The steel rod is thick and chunky, with the same dark navy outline."
  - Rig: "The two orange hand grips stick straight out sideways, one to the left and one to the right, from the back corners of the base, exactly as in the first picture, and the two hands hold them from below. The two forearms rise from the bottom edge of the picture, never from its sides. The big round orange pull-knob sits close behind the back of the base on a short piece of steel rod: the knob's lower edge is no lower than four fifths of the way down the picture, with clear white space below it."
- **chicken_egg_blaster** (attach `_anchors/kid-chicken_egg_blaster.jpeg` third; three frames only, no parts)
  - Card: "The white hen is shaded with soft pale blue-grey so that no part of her is pure white, and the same goes for the white dial. Its two blue hand grips are short, fat, round knobs that stick straight out sideways, one to the left and one to the right, from the back corners of the base, like the side handles of a bicycle pump; nothing hangs down like a pistol grip."
  - Rig: "The white hen is shaded with soft pale blue-grey so that no part of her is pure white. The two blue hand grips stick straight out sideways, one to the left and one to the right, from the back corners of the base, exactly as in the first picture, and the two hands hold them from below. The two forearms rise from the bottom edge of the picture, never from its sides."
- **penguin_popper**
  - Card: "The penguin's white tummy is shaded pale blue-grey so that it is not pure white. The silver coil spring is thick and chunky, with fat coils and the same dark navy outline."
  - Rig: "The silver coil spring is thick and chunky, with fat coils and the same dark navy outline."
- **cactus_cannon**
  - Card: "There are no spines or prickles anywhere: only soft, round, rubbery bumps. Its two cream hand grips are short, fat, round knobs that stick straight out sideways, one to the left and one to the right, from the back corners of the trolley, like the side handles of a bicycle pump; nothing hangs down like a pistol grip. The cream coil spring has fat, chunky coils, and the spring and the steel rod each have the same dark navy outline."
  - Rig: "The two cream hand grips stick straight out sideways, one to the left and one to the right, from the back corners of the trolley, exactly as in the first picture, and the two hands hold them from below. The two forearms rise from the bottom edge of the picture, never from its sides. The big round terracotta pull-knob sits close behind the bottom of the flowerpot on a short cream spring: the knob's lower edge is no lower than four fifths of the way down the picture, with clear white space below it."

## Other

- `~/Downloads` is back to 328 entries.
- `_review_P2a/P2a-overview.jpg` shows the triceratops card's first try.

## Resumed at 14:37 (second window)

- triceratops_tank: done (5 pictures in all, 4 in this window). Manifest written. The two-part card edit fixed the shot but not the limbs (they stay straight bars on the card; the rig gave them a gentle curve at the frill's edges).
- banana_blaster: done (5 pictures). Manifest written. Rig a came back with no band or pouch (the new rig sentence held; no removal edit); its banana outlines were golden brown (104,67,19), repaired by one edit.
- snake_blaster: done (5 pictures). Manifest written. The card's cobra had pointed fangs despite the builder's friendly-face sentence: one edit made them blunt and gave it a smile. The rig's knob still sat low (bottom 0.93) despite the builder's "lower edge no lower than four fifths" sentence; kept, since frame b still fitted (knob bottom 0.974).
- chicken_egg_blaster: done (4 pictures, no edits). Manifest written. Three frames, no parts. In c the hen turns to face us as she hops (a loose piece).
- penguin_popper: done (6 pictures). Manifest written. The card grew an extra crank lever on the bottle (removed together with a slate outline in one edit). **The rig prompt's generic pull-handle sentence made Gemini hang an orange pull ring under the bottle of a toy that has no pull handle**; one edit removed it. Suggestion for `prompt.py`: leave the pull-handle sentence out for launchers pulled by their cup or tray (penguin, and any spring launcher without a knob).
- cactus_cannon: done (4 pictures, no edits). Manifest written. The spring came out silver (the spec says cream) in card and rig; one sentence in b kept it silver.
- Projectile sheet 08: done (2 pictures: the sheet, then a navy edit because its outlines came back light, brightest channel 105). `_ammo/sheet-08.jpeg`; entry "8" added to `_ammo/sheets.json` (re-read just before writing; no "7" was in the file).
- Pictures used so far in the second window: 30 (P2a total 31 with the first window's card).
