# Batch P0b painter's notes (2026-12-23, 16:10 to 16:35 and 18:03 to 18:25)

Only what is new against `docs/launcher-notes/painter-routine.md` (batch P0a). Everything was done in the Gemini app; Flow was not used. A usage limit paused the run between 16:35 and 18:03.

## What was used

- **18 sends, 16 pictures.** Padlock: 8 (Dull twice, Gold, a Gold outline fix, Open, an Open follow-up, Pieces, Gems). Paper Plane: 6 (rig a twice, a band-removal edit, b, a deeper b, c). Shark Soaker: 2 (b, c).
- **2 of 18 sends failed** (one "I seem to be encountering an error", one "I'm having a hard time fulfilling your request"). Both worked when the same text was sent again in the same chat. P0a saw about a third fail; today it was a ninth.
- Each picture took **about 10 to 60 s** (edits of busy rigs were the slow ones).

## Output sizes by aspect

| Aspect chosen         | Input                                          | Output                                                                        |
| --------------------- | ---------------------------------------------- | ----------------------------------------------------------------------------- |
| 1:1                   | style picture 2336x1752                        | 2048x2048                                                                     |
| 4:3                   | 2048x2048                                      | 2304x1728                                                                     |
| 3:4                   | 1878x2112 card (rig) or a 1728x2304 rig (edit) | 1728x2304                                                                     |
| default (not touched) | 768x864 (8:9 gate-six cell)                    | **1876x2112**: Gemini enlarges the input about 2.44 times and keeps its shape |

So an edit of an old 768x864 frame comes back larger than that frame. The cutter has to scale the new frames to the old one's canvas, or the old frame up to the new frames' canvas.

## How well Gemini kept edits aligned

- **Material and colour edits stay pixel-aligned.** Dull to Gold: silhouette IoU 0.999, centroid shift 0.2 px on a 2048 canvas. A follow-up outline fix: still 0.999. Open (shackle only): body IoU 1.000. Rig edits (removing bands, bending rulers or prongs): best alignment at 0,0 px over the hands and body every time.
- **Edits of edits re-draw the outlines slightly** (mean difference about 2 of 255) without moving anything. `frames.py` then paints thin red edges along every outline, and its "share in lower 45%" rises to 5 to 10% although nothing moved. Check real movement with a shift search (`_tools/shift.py`), not with that share alone.

## Traps and the sentences that fixed them

1. **A gold material edit turned the navy outline brown** (about RGB 83,48,28 against navy 37,48,65), although the prompt said "the same thick dark navy outline". A one-part follow-up fixed it and stayed aligned: "Edit this picture. Change only one thing: the thick outer outline all round the padlock and round the shackle is dark navy blue, exactly the same colour as the outline in the first picture of this chat, not brown. Keep everything else exactly as it is: ..." **Suggestion:** any prompt that turns something to gold should say "the outline stays dark navy, not brown" from the start. Check by sampling outline pixels (scan in from the left edge on a few rows).
2. **"Sprung open" was timid**: the first Open only shortened the shackle's right leg (gap about 75 px of 2048). This follow-up doubled the gap with the body untouched: "Change only the shackle: the padlock has sprung fully open, so the shackle has jumped higher and tilted up and to the left ... its free right end is now high above the body, with a wide clear gap of white ...".
3. **Rig from card, "short handle"**: when two hands must hold a short stub, Gemini lengthened the stub into a tube that fits two hands (0.38 of the plane's length against the card's 0.14). Fixed with a new chat and this sentence after the hands sentence: "The handle is SHORT, exactly as in the first picture: a small, rounded stub of folded white paper just under the tail of the aeroplane, no longer than the hands are wide; the two hands cup it from below so that it is almost hidden in them and nothing of it shows below the hands; the paper aeroplane itself ends just above the hands."
4. **The rig copied band remnants from the card**: with the handle fixed, the rig painted the card's pink rubber-band coils round both ruler tips (the card's band is tied there), although the prompt says no band anywhere. Check every rig at the tips where the card's band is tied. A one-part edit removed them cleanly ("remove the pink rubber-band loops wrapped round the two ends of the yellow ruler, so that both ruler ends are plain yellow wood"). A quick check: count strongly pink pixels above the cuffs (`r>180, g<150, b>110, r-g>60`); it went from 3,529 to 0.
5. **The spec's frame b words gave a mild bend for a ruler bow** (tips about 8% of the height lower). This follow-up gave a clear fully drawn bow: "bend the two yellow ruler limbs even further back, much more strongly curved, like a bow pulled to its limit, so that their tips come down level with the front edge of the big wings." The Shark's spec words for b and c were strong enough first time.
6. **Make frame c in a new chat with rig a attached**, not as the next edit in rig a's chat (where "this picture" is frame b by then). Do the same for both frames when the rest frame is an old file (Shark). Choose the same aspect as rig a (3:4 for a Gemini rig; leave the default for an 8:9 cell).

## The page

- After `navigate`, the page needs **about 4 s** before the prompt bar is ready (the "Images" chip and the suggestion cards appear late). The prompt bar loaded **expanded on 7 of 9 loads**. Expanded: "+" at about (546, 667), "Upload files" (610, 380), aspect chip (672, 718); the aspect menu lists 1:1 at y 530, 9:16 567, 3:4 602, 4:3 638, 16:9 675 (x 580). Collapsed: "+" (546, 718), "Upload files" (610, 427). The first click was not swallowed this time (0 of 9).
- **The aspect chip goes back to its default after every new page load**, but stays on the chosen aspect for later sends in the same chat. Zooming on the chip (region 600,700 to 740,736, scale 0.4) shows a square, portrait or landscape outline, so you can check it before sending.
- **The result's "More options" button** sits at y 69 after `__moreFor()` scrolls; x depends on the picture's shape: 985 (1:1), 1160 (4:3), 854 (3:4), 926 (8:9). Every download, second and later ones in the same chat included, was in ~/Downloads within a few seconds (the 10 to 20 s delay P0a saw did not happen).
- **Keep a JavaScript wait loop under about 40 s** (for example 16 to 18 steps of 2 s): a 25-step loop hit the tool's 45 s timeout. To be sure a new picture has arrived, wait until the count of `img` with `naturalWidth > 300` grows, rather than reading "ready" in the last answer.

## New helpers in `_tools/` (Python with PIL, numpy, scipy)

- `judge.py out.jpg a.jpeg [b.jpeg ...]`: removes the white by flooding from the border, then shows each picture at 300 px and at 70 px tall on navy #1F2138 and on grey, and prints the bounding box and centre. Enclosed white (inside a shackle loop) stays white: that is a cutter job.
- `overlay.py out.jpg A B [label]`: B at 50% over A, plus both pictures' dark lines (A red, B cyan, both navy). Prints silhouette IoU, centroid shift and a body-only IoU (rows below 45% of the height).
- `shift.py a b`: the best integer shift of b (scaled to a) over the lower half and over the hands. 0,0 means nothing moved.
- `grab.py target`: waits up to 45 s for a picture under 120 s old in ~/Downloads and moves it to `target`; it refuses to overwrite. It takes the newest matching picture, so do not run it while the owner might be downloading something.

## Review sheets

- Padlock: `_art_inbox/padlock2/_review/` (`padlock-dull-gold-open.jpg`, `overlay-gold-over-dull.jpg`, `overlay-open-over-gold.jpg`, `gems-fit-in-sockets.jpg`, `pieces-beside-gold.jpg`).
- Launchers: `_review_P0b/` (`paperplane-card-vs-riga.jpg`, `paperplane-abc.jpg`, `paperplane-diff.jpg`, `shark-abc.jpg`, `shark-diff.jpg`, `shark-old-abc-for-comparison.jpg`).
