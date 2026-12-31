# Mystery symbols: what small marks a player sees in a fight

The owner, on a photo of the Admiral Fang fight: "This little symbol to the left of the shield is confusing to me. I've got no idea what that means. That must be a relic of previous work. We should get rid of that and anything like it."

**What it was.** The "brass" badge of the rescued musicians' perks (`encore/PerkCues.ts`, drawn in `bandpower/perkArt.ts`): a small tipped shield with two ticks in a gold ring. It popped up for about a second when a pulled throw met the villain's shield, to say that a rescued brass player had made the shield stay open longer. The strip of band faces that explained it is no longer on screen in play, so it was a relic.

**How the list was made.** `tools/shieldclear/census.mjs` plays with real touches in headless Chrome at 414 x 896 and logs every picture and word on screen by name: Antarctica's villain and waves, the Garden's and the Kitchen's villains, a wave of the Beach, and 25 s of Antarctica's waves with the full HUD. Marks the runs did not meet were read in the code and say so. Paths are under `src/scenes/carnival/`.

## Removed

| Mark | When it showed | Why it went |
|---|---|---|
| Brass badge: tipped shield in a gold ring (`encore/PerkCues.ts`) | A pulled throw met the villain's shield, with a brass friend in the line-up | The owner's symbol. Its two gold rings and trumpet note went too: gold and music at a block read as a hit. The perk still works |
| Percussion badge (drum rings) and strings badge (hourglass), the same badge for other friends | A longer splash; a PERFECT throw | The same unexplained badge. The splash's own ring and the PERFECT sparkle stay |
| Straw hat on a purple disc at the start of the villain's hearts (`bosshit/BossHearts.ts`) | Every villain fight | It was the Garden scarecrow's hat, shown for every villain, seals included. The six hearts are now centred |

No kill switch for these: nobody would want them back.

## Kept, and clear without words

| Mark | When | Reads as |
|---|---|---|
| Red hearts, gold count, pause, villain's name and gold hearts, caged friend | All fight | On the owner's keep list |
| Launcher, power gauge and its ticks, bomb in the pouch, aim dots, brackets, landing mark on the grass, small bomb where the throw will land | Aiming and pulling | They move with the finger and end at the target |
| Gold ring on the villain's weak point | Fight | A target. See "worth a decision" |
| His shield; henchmen or a bubble round him | Guard up; his stand | Things that stop throws, and now clang when they do |
| Red arrow, lane and shadow; red ring at Granny's feet with a dotted arc; hot glow | His attacks | Danger, and where |
| Angry red face and red dotted line on a creature (`shooters/`; read in code) | It is about to throw at her | A cross face and a line to her hands |
| Broken heart, "-1", splat on the glass, picture of what hit her | A heart lost | What happened and why |
| Stars round his head | Dazed | Cartoon shorthand |
| Drops over a creature's head, silver shell (`impact/HealthRows.ts`) | Creatures that take several splashes | They empty as it is hit |
| Heart balloon, golden creature and its sparkle, chevrons before a big swooper, trophies and crowns that drift by | Now and then | Things to splash |
| Painted pointing hand | The player is only tapping, or is idle | Shows the move |
| LAST ONES ring, x2 coin of a gold world, COUNTER!, BLOCKED!, chain words (`docs/WIN_AND_WHEEL_PLAN_2026-12-31.md` section 2) | As the plan says | Kept by the plan (the x2 coin was read in code) |

## Kept because the plan says so, but worth a decision

These are the marks a new player is least likely to understand. They were left because the reward plan names them.

| Mark | Where | The trouble |
|---|---|---|
| Tiny launcher and a striped disc under the right end of the villain's hearts (`goalbar/BarEnd.ts`, `FightEnd`) | Every villain fight | Meant as "beat him and you get this blaster and this friend". On a phone the disc is about 22 px, the friend behind the bars cannot be made out, and the same friend is already in the big cage at top left. Suggest dropping the disc and, if the blaster stays, drawing it bigger |
| Thin ring round the launcher that fills gold, then green (`hudtruth/LevelRing.ts`) | All play | The level bar in its lean form. Nothing says what it fills toward |
| Gold ring on the weak point while the henchmen stand round him | The first three worlds | It still says "hit here" while nothing hurts him. Throws there do clear the henchmen |

## In the code, not on screen

Not met in any run: the band strip and its Encore meter, padlock pips on the cage, the road strip with its badges, and the Line-Up badge by the pause button. The timed gifts are off with the new win and wheel (`pulse/pulseSwitch.ts`).
