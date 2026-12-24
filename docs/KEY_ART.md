# Key art for the launcher game (2026-12-23)

The owner's request: every piece of key art that shows Granny with the OLD WATER GUN is replaced, now that the game's weapon is a slingshot-style launcher. The Poki thumbnail matters most. Nothing here is uploaded to Poki or changes a Poki setting: finished files go to `thumbnails/` and the coordinator decides.

## What was found (read-only inventory, 2026-12-23)

A plain build always starts in the Carnival and can reach only the Carnival, its pause card and the Line-Up; Home, Shop, Map, Show and Results are test-link screens.

| Picture                                                                       | Shows the old gun?                                                  | Where it is seen                                                                                                               | Decision                                                      |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------- |
| `thumbnails/thumbnail-square-draft.png` (1024 square)                         | Yes: Granny with the Rainbow Rocket                                 | **The live Poki thumbnail**                                                                                                    | **Repaint** (below)                                           |
| `public/loading/loading_wide.webp` (1680x720), `loading_tall.webp` (900x1600) | Yes: Granny with a super-soaker among the animal band               | Every launch, and between worlds                                                                                               | **Edit**: the gun becomes the slingshot, nothing else changes |
| `thumbnails/thumbnail-static.png`, `thumbnail-animated.webm` (512x384)        | Yes: a recording of the retired gig game                            | Not in the game; no record of an upload                                                                                        | Retire; a storyboard for a new loop is below                  |
| `thumbnails/candidates/D-wide-1280x720.png`                                   | Yes (the old rear-view rig)                                         | Never uploaded                                                                                                                 | Drop                                                          |
| The six grannies' `front`, `back`, `back_firing` poses                        | No pose has a gun painted in (the gun was always a separate sprite) | The Carnival shows only `classic/front.webp` (the loading bar) and the chosen granny's `back.webp` (the tiny Granny on giants) | **No repaint**                                                |
| `public/sprites/guns/*/0.webp` (side-on blasters)                             | The gun alone                                                       | Line-Up, prize and gold bar, for launchers not yet repainted                                                                   | Replaced launcher by launcher as the cards land               |
| `public/sprites/rig/*.webp` (old rear-view rigs)                              | Yes                                                                 | No plain-build screen                                                                                                          | Leave                                                         |
| Wordmark, coin, hint hand, win and pause cards                                | No                                                                  |                                                                                                                                | Leave                                                         |

## 1. The Poki square thumbnail

1024 x 1024, no text, strong at 150 px. One clear action: **Granny, laughing, pulls back a big slingshot; funny creatures get soaked; the caged singer cheers.**

- **Granny** big in the lower left, about half the picture: white curls, round gold glasses, pink dress with a white collar. Her face and the slingshot are what reads at 150 px.
- **The launcher** is the Shark Soaker (the one every player holds first): a chunky blue fork with a grinning toy shark, a clear tube handle, two orange rubber bands stretched tight, a brown leather pouch with a glossy blue water balloon, pulled back to her cheek and aimed up to the right.
- **The targets** upper right: three of the game's own creatures tumbling through the air (the dust bunny, the rubber chicken, the mime pigeon), one bursting into a big splash.
- **The reason** small, upper left: a round cage with a gold padlock, the green frog with sunglasses and a flute inside, cheering.
- A sunny garden fence and bunting behind; warm, bright, saturated colours; nothing muted; no mint-teal ground (Poki's own colour).

Reference pictures (`_art_inbox/keyart/refs/`): `ref-granny-loading.png` (Granny as the loading picture paints her), `ref-launcher-shark.png`, `ref-cast.png` (the frog and five creatures), and `loading_wide_shipped.png` for the painting style.

Prompt (Flow, Nano Banana 3, 1:1, 2k, x4; or the Gemini app at 1:1):

> A square key-art picture for a children's game. No text, no letters, no numbers and no logo anywhere. Painted exactly in the style of the attached pictures: thick dark outlines, bright flat colour with soft watercolour shading, friendly and funny. IN THE FOREGROUND, big, in the lower left half of the picture: the old granny of the first attached picture (white curly hair, round gold glasses, a pink dress with a white collar), laughing with delight, seen from the front in a lively three-quarter pose. In her outstretched left hand she holds up the toy slingshot of the second attached picture: a chunky blue Y-shaped fork with a grinning toy shark riding it and a clear tube of water for a handle. With her right hand she pulls its brown leather pouch far back to her cheek; two orange rubber bands are stretched tight from the fork's two tips to the pouch; a glossy blue water balloon sits in the pouch; she aims up toward the upper right. IN THE UPPER RIGHT: three funny creatures from the third attached picture tumble through the air, the grey dust bunny, the yellow rubber chicken and the mime pigeon, surprised and comical, and one of them is bursting into a big bright splash of water with drops flying. IN THE UPPER LEFT, small: a round birdcage with a big gold padlock hangs from a branch, and inside it the green frog with sunglasses and a flute from the third attached picture cheers. Behind them a sunny garden with a wooden fence and a string of bunting. Warm, bright, saturated colours with strong contrast; a simple, bold composition that still reads when the picture is shown very small. No water gun anywhere. No text.

Judge every variant at 150 px and at 300 px beside the present thumbnail. Keep the two best as `thumbnails/thumbnail-square-launcher-A.png` and `-B.png` (1024 x 1024).

## 2. The loading pictures

An edit of each shipped painting (the Gemini app; attach the shipped picture first and `ref-launcher-shark.png` second; keep the input's shape):

> Edit the first picture. Change only one thing: the granny no longer holds a water gun. Instead she holds the toy slingshot of the second picture: in her left hand, held up and forward, its chunky blue Y-shaped fork with the grinning toy shark and the clear tube handle; with her right hand she pulls its brown leather pouch back toward her shoulder, two orange rubber bands stretched tight from the fork's two tips to the pouch, a glossy blue water balloon in the pouch, aimed up and to the right. There is no water gun and no jet or spray of water anywhere. Keep everything else exactly as it is: her face, hair, glasses, dress and shoes, every animal and its instrument, the trees, the bunting, the colours and the painting style.

Save as `_art_inbox/keyart/loading-wide.png` and `loading-tall.png`; `tools/make-loading.py` then writes the two webp files (the caps are set by the budget work: see the program log).

## 3. A storyboard for the animated thumbnail (five seconds, silent, to be captured from the Carnival later)

1. 0.0 s: Granny's hands and the Shark Soaker at the bottom; a dust bunny and a rubber chicken drift across the wall; the corner cage rattles.
2. 0.8 s: the pouch is pulled back, the band stretches and reddens, the ready ring breathes.
3. 1.4 s: release: the balloon flies, the chicken bursts into a splash, "+" coins fly.
4. 2.2 s: a chain: three creatures pop in a row, the counter grows, the rainbow wave.
5. 3.2 s: the padlock fills gold, a gem pops in, the padlock springs open and bursts.
6. 4.2 s: a new launcher is won: its card swells over rays and drops into her hands; loop.

**Captured (2026-12-24, branch `lwire`; not uploaded anywhere), second cut:** `thumbnails/thumbnail-animated-launcher.webm` (VP9, 720x720, 30 fps, 5.3 s, silent, 1.26 MB) and `.mp4` (H.264, yuv420p, same, 1.41 MB); twelve frames in `reports/keyart-animated-strip.jpg`; the first cut is kept as `thumbnail-animated-launcher-v1.webm`. One brand-new player's first play of the plain production build (storage cleared, no test arms, the Shark Soaker as dealt), sideways at 1280x720 and 1.5x, hand-stepped at 60 Hz with every second frame kept, all of it within the first half-minute after the cold open. Three takes, two cuts, each on a quiet moment: (1) 0 to 1.7 s, framed tight (530 px of the scene) between the launcher and the creatures: Shark Soaker at rest, a full pull with the band stretched and the ready ring, the release, a splash with coins, then the crop widens as the splash chains through three creatures; (2) 1.7 to 2.5 s, framed on the corner cage: the padlock takes its gem in gold rings, coins and a gold bar fly; (3) 2.5 to 5.3 s: Bubble Blitz, the new player's true first prize, its banner and card over rays, the banner flying into its label as the card lands in her hands, its power counting up, one click-shot of bubbles that pops a crab, then the new launcher at rest in the opening's framing, so the loop back is gentle. The HUD's numbers sit at the top right (x 990 on, y to 240) and stay out of every crop. Nothing staged: every frame is the game's own, and the only words are the game's (the banner, the label, the coin pops, a "WOW!"). Differences from the storyboard: a plain build has no juice, so no growing counter and no rainbow wave; the padlock takes its gem and bursts rings and coins but stays shut at this point of a world.

## 4. Achievement badges (the owner's later ask)

Picture-only medals for milestones. Painted as a kit so the game can make many badges from few pictures: **four medal blanks** (bronze, silver, gold, rainbow crystal; a ribbon above a fat round medal with an empty round face) and **one sheet of centre pictures** (the shark slingshot, a splash chain, an open padlock, the caged frog set free, three stars, a heart, the gong, the treasure chest, a villain's bloomers, the tour bus, a crown, a row of launcher shapes). A locked badge is the blank in flat grey. No words or numbers on any of them. This kit waits for the progress design the coordinator mentioned; it is not painted yet.
