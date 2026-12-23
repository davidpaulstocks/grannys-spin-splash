# The premium padlock (2026-12-23)

The owner, on the corner cage: "This padlock looks super cheap. You probably want to paint a better one." The one big padlock was the old small gold padlock, tinted and cropped from the bottom by `goal/LockFill.ts`, with two thin notch bars that read as an "=" sign.

## The design (one object in every picture)

A fat, rounded, heavy padlock, a little wider than tall, with a thick raised rim; a bold round shackle; a big round keyhole plate; a big rivet in each corner; and **three round gem sockets in a row** across the top of the body. Thick, even, dark navy outline, rich shading, readable at 60 to 90 px.

| Picture | What it is | How it is made | File |
| --- | --- | --- | --- |
| **Dull** | Locked and unlit: dark blue-grey iron, dull old brass trim, grey steel shackle, empty sockets | A new picture | `public/sprites/ui/padlock2/dull.webp` |
| **Gold** | The same padlock in bright, shaded, polished gold; sockets still empty | An edit of Dull, so the two lie exactly over each other | `gold.webp` |
| **Open** | Gold, the shackle sprung open | An edit of Gold; the body does not move | `open.webp` |
| **Pieces** | The gold padlock in six chunky pieces: two shackle halves, two body halves with a jagged crack, the keyhole plate, a rivet | A new picture from Gold | `piece_1.webp` to `piece_6.webp` |
| **Gems** | Three round glowing gems: pink, blue, mint | A new picture | `gem_1.webp` to `gem_3.webp` |

## How the game uses them

- **The fill.** Dull is the padlock. Gold lies exactly over it, cropped from the bottom to how far the fight has come: real shaded gold rising, not a tint.
- **The milestones.** The three sockets replace the two notch bars: each milestone passed sets its gem in its socket with a small pop (gems are separate pictures laid on the measured sockets, so the rising gold never lights one early).
- **The break.** At the end the padlock is Open for a beat, then bursts into the six pieces.

## The prompts (Gemini app, Images; attach the style picture first)

Style picture for the first prompt: `_art_inbox/launchers2/v2/squirter/card.jpeg` (the new look: thick navy line, rich gold).

1. **Dull** (new chat, 1:1): "One big toy padlock for a children's game, alone in the middle of a pure white background, seen straight from the front, upright, the whole padlock in frame with a clear white margin all round. Painted exactly in the style of the attached picture: one thick, even, dark navy outline; big flat areas of colour with soft watercolour shading; chunky rounded toy shapes; one soft highlight on each surface. Use the attached picture only for its painting style, not for its subject. THE PADLOCK: a fat, rounded, heavy padlock body, a little wider than tall, with a thick raised rim; a bold, thick, round shackle looped over the top; in the lower middle of the body a big round keyhole plate with a dark keyhole; one big round rivet in each of the four corners; and across the top of the body, above the keyhole plate, a row of three round gem sockets, each an empty dark round hole with a metal ring round it. It is LOCKED and unlit: the body is dull dark iron, blue-grey, the rim, rivets, keyhole plate and socket rings are dull, dark old brass, the shackle is dull grey steel, and nothing glows. A little ornate, friendly, and easy to read when very small. No text, no ground shadow, no sparkles, no motion lines, no thin lines, no chain, no hands."
2. **Gold** (same chat): "Edit this picture. Change only the material and the light: the whole padlock, shackle and all, is now made of bright, polished, glowing GOLD: rich warm yellow gold with orange-gold shading and bright cream highlights, and two small bright star-shaped glints on its surface, inside its outline. The three round gem sockets stay empty and dark, and the keyhole stays dark. Keep exactly the same padlock: the same shapes, the same thick dark navy outline, the same position and the same size on the same pure white background, so that the two pictures lie exactly over each other. No rays, no glow and no sparkles outside the padlock's outline, no text."
3. **Open** (same chat, from Gold): "Edit this picture. Change only one thing: the padlock has sprung OPEN. The right leg of the shackle has popped up out of the body and the shackle has swung up and to the left on its left leg, so there is a clear gap between the free right end of the shackle and the top of the body. Keep the body exactly as it is: the same gold body in the same place and the same size, with the same keyhole plate, rivets and empty sockets, on the same pure white background. No motion lines, no sparkles outside the padlock, no text."
4. **Pieces** (new chat, Gold attached, 4:3): "The attached picture shows a gold toy padlock. Paint THE SAME padlock broken into SIX separate chunky pieces, laid out apart from each other in a 3 by 2 grid on pure white, none touching, each with a clear white margin, in exactly the same painting style and the same gold colours, each piece with the same thick dark navy outline all the way round: (1) the left half of the shackle; (2) the right half of the shackle; (3) the left half of the body, broken off along a jagged crack; (4) the right half of the body, with the matching jagged edge; (5) the round keyhole plate on its own; (6) one big round rivet. Chunky cartoon pieces, no sharp splinters. No text, no shadows, no motion lines, no sparkles."
5. **Gems** (new chat, Gold attached for the style, 4:3): "Three round cut gems for a children's game, in one row on pure white, none touching, each with a clear white margin, seen straight from the front, all the same size, painted in exactly the style of the attached picture (one thick, even, dark navy outline; flat bright colour; one soft highlight; a soft glow inside the gem): the first bright pink, the second bright blue, the third mint green. Each sits in a thin gold ring. No text, no sparkles around them, no shadows, no motion lines."

Raws go to `_art_inbox/padlock2/` as `dull.jpeg`, `gold.jpeg`, `open.jpeg`, `pieces.jpeg`, `gems.jpeg`.

## The identity check

Dull, Gold and Open laid over each other: the body's outline must coincide (Open's shackle apart). The pieces must be that padlock's parts, in its gold. The gems must fit the sockets.
