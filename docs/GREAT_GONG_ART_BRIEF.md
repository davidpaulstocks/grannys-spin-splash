# The Great Gong: art brief

**Status (2026-12-22): the painted gong exists.** The owner's Gemini painting (`_art_inbox/carnival/great_gong_gemini.jpeg`, 2048 square on white: a bronze gong with an embossed sun, hung in a carved wooden stand with dragon-head tips, red tassels and a mallet) was cut by `python3 tools/cut-great-gong.py [source]` into `public/sprites/carnival/great_gong.webp` (512 x 498, white flooded in from the border, enclosed gaps over 3,000 px cleared, 4 px fringe eaten). The game fetches it on demand (`greatgong/greatGongArt.ts`, texture `carn_great_gong`); until it is in, a minimal baked stand-in shows. The struck state is code (squash, shake, an additive shine, a gold glow, three shockwave rings), so no second picture is needed.

**If it is ever repainted** (same file name, same shape so the code's constants hold: disc radius 0.255 of the picture's width, disc centred, whole stand about 1:1):

> A large ornate bronze gong with an embossed sun in the middle and a hammered rim, hanging by two ropes inside a carved dark-wood frame with gold trim, dragon heads on the top beam's ends, red silk tassels hanging, a padded mallet leaning on one foot. Front view, straight on, centred, the whole object in frame with white space round it. Painterly cartoon style matching the game's art (thick soft outlines, warm lighting from the upper left). Pure white background. 1:1.

Cut it with `tools/cut-great-gong.py`. An optional second picture of the struck state (rim blurred in a vibrating halo) could replace the code's shine: save it as `great_gong_struck.webp` and show it for 0.9 s after a hit (not built).

Behaviour is in `src/scenes/carnival/greatgong/` (rules and numbers in `greatGongRules.ts` and `greatGong.data.ts`; the sound is synthesised in `greatGongSynth.ts`). `?arm=gong:on` still switches on the old static corner Gong.
