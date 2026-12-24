# Medals, the pass and the stickers: the painted kit

Written 2026-12-24 by the launcher program lead, for whoever paints it and whoever puts it on screen. **State: designed, not painted.** It answers the owner's ask for "achievement badges (picture-only medals/ribbons for milestones) and a collection 'profile' look", and it paints what `docs/CARNIVAL_PROGRESS_REWARDS_STRATEGY.md` sections 4, 6 and 7 describe: six stickers, eleven medals in up to six tiers, and the pass whose metal is the rank. That document says the pictures are baked in code and that a painted set may follow; this is the painted set. Nothing here changes a rule of that design.

The baked pictures stay as the fallback: every picture below is fetched on demand, and a screen that asks before a picture has arrived draws what it draws today.

## 1. The idea: a medal is two pictures

Twenty-seven medal steps do not need twenty-seven paintings. A medal is drawn as **a frame** (a round metal ring on a ribbon, with a plain cream middle) and **a disc** (a round enamel picture) laid over the frame's middle. Eleven discs say what the medal is for; six frames say how far it has gone, in the same metals as the pass, which a child already reads as "better".

| Tier of a medal | Frame    | Looks like                                               |
| --------------- | -------- | -------------------------------------------------------- |
| 1               | `bronze` | copper-brown ring, red ribbon                            |
| 2               | `silver` | pale silver ring, blue ribbon                            |
| 3               | `gold`   | gold ring, pink ribbon                                   |
| 4               | `gem`    | gold ring set with five small gems, purple ribbon        |
| 5               | `crown`  | gold ring with a little crown on top, gold ribbon        |
| 6               | `star`   | rainbow enamel ring with a gold star on top, mint ribbon |
| not yet earned  | `blank`  | pencil-grey ring and ribbon, as if sketched              |

A medal with one tier (Splash, Gem, Roll, Untouchable, Comeback) wears `gold`. "The next three as shapes with their pictures showing through" is the `blank` frame with the disc over it at 35% alpha; "the rest as blank discs" is the `blank` frame alone.

## 2. The files

All under `public/sprites/ui/medals/`, WebP with alpha, fetched on demand (not part of the start-up download: the budget rule for this folder is added with the cut). Sizes are the pictures' own pixels; the game scales them.

| Kind         | Files                                                                                                                                                                        | Size (px)      | Most each |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | --------- |
| Medal discs  | `disc_<id>.webp` for `splash`, `chain`, `launcher`, `gem`, `roll`, `rescue`, `stars`, `untouchable`, `comeback`, `sharp`, `rich`                                             | 128 x 128      | 8 KB      |
| Medal frames | `frame_<metal>.webp` for `bronze`, `silver`, `gold`, `gem`, `crown`, `star`, `blank`                                                                                         | 176 wide, tall | 10 KB     |
| The pass     | `pass_<rank>.webp` and `pass_<rank>_big.webp` (section 6) for ranks 0 to 5 (paper, bronze, silver, gold, gold with gems, gold with a crown): the HUD's fanned cards, painted | 160 tall       | 10 KB     |
| Stickers     | `sticker_<art>.webp` for `stone`, `star`, `glove`, `chain`, `broken`, `heart` (the six pictures of `progress/stickers/stickerArt.ts`)                                        | 200 tall       | 10 KB     |

Thirty pictures, about 250 KB in all. The cutter (`tools/launcherkit/cut-medals.py`, to be written with the cut, on the pattern of `cut-purse.py`) also writes `src/scenes/carnival/progress/medalArt.data.ts`:

- `MEDAL_ART`: the key and path of every picture;
- `MEDAL_DISC_AT`: where a disc's centre sits on a frame, as shares of the frame's width and height, and `MEDAL_DISC_SHARE`: the disc's diameter as a share of the frame's width (measured from the cream middle, the same for all seven frames because they are cut to one canvas);
- `PASS_ASPECT`: each pass picture's width over its height.

**Sizes on screen** (from the strategy): a sticker is 150 px tall upright and 130 px sideways; a medal as a sticker is the same height, frame and disc together; in the pass a medal in the row is about 96 px tall; the HUD's pass icon is about 44 px tall (`lineup/LineUpPip.ts`), and large (about 160 px) at the top of the pass. The pictures are cut big enough for the largest of these on a 2x canvas only where it is cheap (the stickers are the first thing a new player sees, at 4 seconds, so they stay under 10 KB).

## 3. What each picture shows

One thing a picture, readable at 40 px, no letters or numbers anywhere. The style is the launchers' (`docs/LAUNCHER_PIPELINE.md`): one thick dark navy outline, flat candy colour with soft watercolour shading, one highlight, chunky and round. Colours from the palette: Granny Pink, Water Blue, Sunny Gold, Heat Orange, Mint Green, navy ink, cream.

**Discs** (a round enamel badge, flat coloured ground, the picture big in the middle):

| Id            | Earned by                           | Picture                                                                   | Ground |
| ------------- | ----------------------------------- | ------------------------------------------------------------------------- | ------ |
| `splash`      | the first creature splashed         | one fat water drop landing in a crown-shaped splash                       | blue   |
| `chain`       | chains of 3, 5, the cap             | three gold chain links joined in a row, a water sparkle on the middle one | pink   |
| `launcher`    | launchers owned                     | an orange Y slingshot with a blue water balloon in its pouch              | mint   |
| `gem`         | the cage's first gem                | one faceted pink gem with a four-point sparkle                            | navy   |
| `roll`        | three waves, no heart lost          | three gold stepping stones climbing like stairs                           | blue   |
| `rescue`      | singers freed                       | an open golden birdcage, its door swung wide, a music note flying out     | pink   |
| `stars`       | places won with three stars         | three gold stars in an arc, the middle one biggest                        | navy   |
| `untouchable` | a villain beaten with no heart lost | a red heart safe inside a shiny blue bubble                               | mint   |
| `comeback`    | a villain beaten on the last heart  | one red heart with a small white plaster on it and a gold arrow rising    | orange |
| `sharp`       | waves cleared without a miss        | a red and white bullseye with a blue water splash dead in its centre      | gold   |
| `rich`        | gold held at once                   | a gold bar with two gold coins leaning on it and a sparkle                | pink   |

**Frames**: a round ring about a fifth as thick as it is wide, with a rope-twist edge, a plain cream middle, hanging by a small loop from a short ribbon with two tails cut in a V. All seven are the same shape and size, so they are painted as edits of the gold one.

**The pass**: the three fanned cards of the HUD's icon, the front card showing a small orange slingshot. Rank 0 plain cream paper with a navy edge; 1 a bronze edge; 2 silver; 3 gold; 4 gold with a gem at each corner of the front card; 5 gold with a small crown on top of the fan. Painted as edits of rank 3.

**Stickers**: `stone` a gold stepping stone with a green tick; `star` a grinning gold star; `glove` the yellow washing-up glove of the hint hand (`public/sprites/ui/hint_hand.webp`, attached as the reference), thumb up; `chain` three gold chain links; `broken` one gold chain link snapped in two with a spark; `heart` a red heart with two small white wings. The cutter adds the sticker's cream die-cut border (6 px at 200 px tall), so the painter does not paint one.

## 4. Painting it (one painter session, about a dozen pictures)

In the Gemini app, as the padlock and the purse were painted (`docs/PADLOCK_ART.md`, `docs/PURSE_ART.md`); style references attached to every prompt: a launcher card (`_art_inbox/launchers2/v2/squirter/card.jpeg`) and the purse sheet for the gold.

1. **Discs**: two sheets of six in a 3 x 2 grid on pure white (the twelfth cell empty), each disc the same size. Prompt: the style, then "six round enamel badges, each a flat circle with a thick dark navy rim, the same size, well apart, in a 3 by 2 grid", then the six pictures and grounds from the table, then "no letters, no numbers, no ribbons, no shadows".
2. **Frames**: the gold frame alone, large; then six edits of it, each changing only the metal and the ribbon (and adding the gems, the crown, the star); the blank as "the same medal drawn in soft grey pencil on white, no colour".
3. **The pass**: rank 3 alone, large; then five edits.
4. **Stickers**: one sheet of six in a 3 x 2 grid.

Known traps (from the padlock and the launchers): an edit often returns brown outlines, repaired with the one-part edit "the outline is dark navy blue, never brown"; gold wants "warm yellow gold with an orange shadow side, not brown"; the cream middle of a frame must be shaded cream, never pure white, or the cutter opens it.

## 5. Putting it on screen (for the progress engineer)

- Stickers: `progress/stickers/stickerArt.ts` asks for the painted picture and falls back to its baked one. They are already in play, so this can be wired as soon as the pictures are cut.
- Medals (R4) and the pass (R5, R6): draw `frame_<metal>` then `disc_<id>` at `MEDAL_DISC_AT`, scaled so the disc spans `MEDAL_DISC_SHARE` of the frame. A medal sticker is the same two pictures in a container.
- The HUD's icon: `pass_<rank>` in place of the baked fanned cards, same height; the promotion's ring takes its colour from the metal as now.
- Nothing is fetched before the first press: the pictures are asked for when the Carnival's late chunk arrives, the stickers first.

## 6. Agreed with the progress engineer (2026-12-24)

The engineer who built the stickers, the hoard and the win card (R0 to R3, on `main` at 894df4ee; the medals, the rank and the pass, R4 to R6, are not built) read this contract and answered:

- **Sizes hold.** A sticker is 150 px tall upright and 130 px sideways and never draws bigger (it shrinks to 0.3 of that as it flies home); the medal row is about 96 px; the HUD's pass is about 44 px. One bigger use: the pass's large badge at the top of the pass may reach about 200 px on an upright tablet 1040 wide. So the pass is cut twice: `pass_<rank>.webp` at 160 px tall for play, and `pass_<rank>_big.webp` at 360 px tall, fetched only when the pass is opened.
- **Tiers as metals fit** the medal table, and gold for a one-tier medal is right. The promotion ring is a baked ring tinted in the new metal's colour, so `medalArt.data.ts` also carries `MEDAL_METAL_HEX`: one colour for each of bronze, silver, gold, gem, crown and star, sampled by the cutter from the frames' rings. No separate ribbon, glow or tintable white picture is needed.
- **The stickers are wired by an engineer of the launcher program**, keeping the baked fallback. `progress/stickers/stickerArt.ts` exports `bakeSticker(scene, art)`, which returns a texture key: it returns the painted key once that texture exists, with the picture's height, and `StickerStage._place` scales by that height (today it scales by `BAKED_SCALE * h / (STICKER_R * 2)`: the one line that changes). The baked sticker already has an ink-rimmed cream plate, so the cutter's cream border matches it.
- The hoard's chest (the purse's `chest_icon` and `chest_1` to `chest_5`) and the win card's flag and stars are used as they are; none needs painting.

## 7. Changed on 2026-12-24: the stickers are not painted

Another helper has cut the owner's own sticker art (his Tiko stickers) into `public/sprites/ui/stickers2/` for the celebratory toasts, so the six-sticker sheet of this kit would duplicate his art and is dropped. What is painted is twenty-four pictures: eleven discs, seven frames and six passes (each pass in two sizes). `tools/launcherkit/cut-medals.py --only discs,frames,pass` cuts them; its sticker path stays in the tool, unused.
