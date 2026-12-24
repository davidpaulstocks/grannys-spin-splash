# Batch P1c painter's notes (2026-12-24, from about 05:50): Teddy Blaster, Stapler Squirter, Tea Kettle Torrent, Soaker 3000

Only what is new since `NOTES-P1b.md`. Everything in the Gemini app. Review sheets are in `_art_inbox/launchers2/v2/_review_P1c/`.

## Routine that held for the whole batch

- One batch call per step with fixed coordinates worked every time: "+" at (548, 718) collapsed or (548, 670) expanded (read the "Upload and tools" button's centre first), "Upload files" at (620, 427) or (620, 379); aspect chip (676, 719) then 3:4 at (600, 603) or 4:3 at (600, 639), checked by the chip's aria-label ("Aspect ratio, 3:4").

## Teddy Blaster (sling, class 2)

- Everything was right on the first answer with the prompts as printed: the card (warm, smiling bear; arms up as the fork with gold paw bands; heart bottle of glitter; two orange bands to a leather pouch with a heart balloon), rig a (the bear from behind, no band remnants at the paws), b (arms bent inward over the head until the paws nearly touch, 23.0%) and c (arms flung wide nearly level, 29.7%), all pixel-aligned.
- Only repair: the card's outline came back plum-brown (41,26,42); the navy repair made it 10,11,31.

## Stapler Squirter (crossbow, class 2)

- **Card chat 1 (as printed) drew a realistic stapler with thin, grey-outlined wire paperclips** (a cut-out risk: silver wire on white) and the bottle under the nose. Chat 2 added "giant, chunky toy paperclips bent from thick, rounded silver wire as thick as a child's finger, each with the same bold dark navy outline all round ... a chunky, rounded toy stapler" and "the short, fat ink bottle stands upright straight under the middle of the stapler": both took. **Suggestion for `prompt.py`:** put that paperclip sentence into the spec; any thin silver part needs "thick ... with a navy outline all round" from the start.
- Chat 2 loaded the stapler with a knotted balloon instead of the ink drop; a one-part edit swapped it, then the navy repair; both pixel-aligned. Gemini added a small silver ring at the stapler's back end; it is kept in every view (it reads as the string's anchor).
- **Rig a copied the card's string** (a V from both clip tips to the stapler), although the prompt says no string; the one-part removal edit worked first time, pixel-aligned (as P0b found for bands). b (limbs bent back, 23.5%) and c (limbs snapped up into a V, jaw popped, 37.1%) were right first time.

## The Gemini app ran out at about 06:20: the rest went to Flow

- After 16 Gemini pictures in this batch (and 37 in P1b) the Gemini prompt bar showed **"Limit reached. Resets at 09:37"** ("Upgrade plan · Limit resets at 09:37" in the "+" menu; never pressed). The brief's Flow fallback was used for everything after the kettle's card.
- **A Gemini trap that cost nothing but was close:** in one load the "+" menu was taller (an "Upgrade plan" item had been added), so my fixed "Upload files" click at (620, 387) landed on **"Add from Drive"** and opened the owner's Google Drive picker with one of his photos selected. I deselected it (Escape) and closed the picker with its cross; nothing was inserted. Always read the "Upload files" menu item's position by script just before clicking (the P1a snippet), never a fixed y.

## Flow for rigs and edits (new)

- Flow's settings popover (the "Nano Banana 3 · x4" chip): the aspect dropdown lists 8:1 to 1:1; 3:4 "Portrait" sits at about (836, 257) when the popover is open; switch to 3:4 for rig frames and back to 4:3 at the end.
- Uploads: the file-input catcher works; "+" in the prompt bar (or the "Add ingredients to the prompt box" button, found by `find`) opens the asset picker; "Upload media" sits at its bottom left (its y moves with the picker: 648 or 542); the upload becomes the top row; click it, then "Add to prompt". Add the card first and the hands second; the order holds.
- **Rig from card in Flow held the identity, like the Gemini app** (one generation, four variants; pick the one with the grips straight out sideways and the pull handle close to the body).
- **Edits in Flow are pixel-aligned:** a generated tile added to the prompt with its menu's "Add to prompt", plus the "Edit this picture ..." text, gave four variants that all lie on rig a (best shift 0,0, like the Gemini app's edits). Download one variant with the tile's "More options" > "Download" > "2K Original size" (never the 4K/8K "Upgrade" rows).
- After a generation, the prompt box empties and its ingredients are removed; add the rig-a tile again for each frame (its row moves down one place per generation).
- A Flow generation took about 45 to 60 s for four 1752x2336 pictures.

## Tea Kettle Torrent (pump, class 2)

- Card (Gemini) right on every part except the shot: it put a knotted balloon in the spout; a one-part edit swapped in the spec's puff of water, then the navy repair (78,63,60 to 7,10,26).
- Rig a, b and c in Flow. b (ring pulled far down, lid lifted with steam under it, 20.0%) first time. **c's "the lid is shut tight" made all four variants close the little whistle cap on the spout as well**; adding "The little brass whistle cap still hangs open on its hinge beside the spout, exactly as now; only the kettle's round lid on top, with its brass knob, is shut tight" fixed it (10.5%, puff of steam above the spout). **Suggestion for `prompt.py`:** name "the round lid on top" in the kettle's `released` line.

## Flow ran out too (about 06:33): Soaker 3000 and sheet 05 not painted

- After four Flow generations (kettle rig a, b and two c tries: 16 pictures), the fifth (the Soaker 3000 card, the owner's `ref-owner-blasters-sheet1.jpg` asset and an uploaded copy of the MEGA CANNON card as ingredients, 4:3) came back as four **"Failed: You've reached your usage limit. Please try again later or upgrade for higher limits. You have not been charged for this generation."** A retry after a minute failed the same way. Nothing was pressed that says upgrade.
- Flow's settings were put back as found (Image, 4:3, Nano Banana 3, 2k, Thinking High, x4). Left in the owner's Flow project: three uploads (`tk-card.jpeg`, `hands.jpeg`, `anchor-mega-cannon-card.jpeg`), the kettle generations, and the four failed Soaker tiles (empty placeholders; not deleted).
- **Still to paint:** the Soaker 3000 (card, rig a, b, c; its prompts are ready in `prompt.py`) and projectile sheet 05. The Gemini app's limit resets at 09:37 on 2026-12-24; Flow's reset time was not shown (P0a: 24 hours after the day's first picture).

## Totals (05:50 to 06:37 on 2026-12-24)

- **Gemini app: 16 pictures from 16 sends, no failed send**, until its limit: Teddy 5 (card, navy repair, rig a, b, c), Stapler 8 (card chat 1, card chat 2, ink-drop edit, navy repair, rig a, string removal, b, c), Kettle 3 (card, puff edit, navy repair).
- **Flow: 4 generations of four (16 pictures: kettle rig a, b, c first try, c second try; one of each kept) and 1 failed generation (4 failed tiles, the Soaker 3000 card).**
- `~/Downloads` held 328 entries before and after; every download was moved at once with `grab.py`.
- Review sheets in `_review_P1c/`: `P1c-overview.jpg` (card, a, b, c for the three finished launchers), `<id>-card-abc.jpg`, `<id>-abc.jpg`, `<id>-diff.jpg`, `<id>-card-tries.jpg`, `stapler_squirter-riga-string-fix.jpg`.
