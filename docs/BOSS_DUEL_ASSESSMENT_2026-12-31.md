# The boss duel: is it good, and what should it be (2026-12-31)

Design assessment only. No code was changed, nothing was run, nothing on Poki was touched. Numbers are read from the data files named beside them. Where I say what a player sees, it is from the code and from the two playtest reads of today (`docs/PLAYTEST_31C_DESKTOP_2026-12-31.md`, `docs/PLAYTEST_31D_MOBILE_2026-12-31.md`), not from playing.

## 0. The verdict in ten lines

1. **The duel is not broken, and it is not a duel.** Nobody in twenty recordings lost to a boss outright; fights ran 22 to 48 s; bosses leak less than waves. It works as a finish to a world. But what the player does in it is what they did in the waves: throw at the big thing until it falls. He decides nothing.
2. **The problem is not too little complexity. It is too much, hidden.** I count twelve systems that change what a hit does (section 2). Four of them are different ways of saying "your shot did not count", each with its own look and its own rule. That is why blocked shots are unclear: the picture can be fixed, but there are four rules behind it.
3. **The skill that exists is locked behind the pull.** Counters, the block of the fast shot and the PERFECT need a drawn-back throw. Phones are taught to tap, and the tappers are the players who stay. For them the fight has no skill at all.
4. **The earlier strategy (`docs/BOSS_DIFFICULTY_STRATEGY_2026-12-31.md`) was right and none of its stage 1 was built.** No "splat it back", no tap counter, no forgiveness ladder. What was built instead today is the Garden's heavy blows (`scarebig/`), one goal a world, and health scaled to the launcher held.
5. **Recommendation: one mechanic, the same in all 25 worlds, called here "splat it back".** He winds up and throws his own thing at Granny. It glows gold. Hit it and it flies back into his face. He is dazed. Now every hit is a heavy blow. Three rounds of that and he falls. One rule for the player: **when something glows gold, hit it.**
6. **A player who never learns it still wins**, slower, by plain hits. Skill makes the fight faster and louder, never possible or impossible.
7. **Cut more than is added.** The stand, the bubble, the guard's "tink", the hit window and the fast shot go. One shield stays, as a thing with three cracks that any three hits break.
8. **Do not add** dodging, moving Granny, a block button, a second resource, quick-time prompts, element counters or words.
9. **Size:** seven packages, most of them small, four of them parallel. The largest part is deleting.
10. **Proportion:** about one play in five reaches the first boss. This will not pass the fit test by itself. It is worth doing because the players who reach a boss are the long sessions, and because a consistent duel is what makes world two feel like more of a good thing and not a second helping of noise. It should go out as a dealt arm.

## 1. What the best boss fights do

The web search for this gave general material on telegraphs and punish windows (sources at the end) and little on the named games; what follows about those games is from my own knowledge of them and should be read that way.

| # | Principle | Where it is seen | What it means for a one-thumb game |
|---|---|---|---|
| 1 | **One question, one answer.** The fight teaches a single rule and then asks it in harder ways | Mario's "three hits and learn the pattern"; Punch-Out!!, where every boxer is the same rule (read the tell, answer, punish) in a new costume | One rule for all 25 villains. A new world brings a new costume, never a new rule |
| 2 | **The enemy's attack is your weapon.** Defence and offence are the same action | Kirby inhales what the boss throws and spits it back; Zelda's tennis with Ganon's energy ball; Bowser's Bob-ombs thrown back in Mario 3D World; Plants vs. Zombies' Zomboss, whose fire and ice balls are answered with the opposite pepper | No second verb. The answer to his throw is a throw at it |
| 3 | **The telegraph is the game.** Every attack is announced the same way, long enough to answer, in one shape and colour language | Punch-Out!!'s eye flash; Cuphead's wind-up frames; Clash Royale's fixed wind-ups that players learn by feel | One warning look for "this will hurt you" and one for "hit this now". At least 0.9 s. Never two questions at once |
| 4 | **He is either open or shut, and you can tell with your eyes closed.** Two states, two looks, two sounds | Space Invaders and every shooter since with a glowing weak point; Zelda's stunned boss with the eye open; Cuphead's flashing white on a hit | One "shut" look that clangs and one "open" look that thumps. No in-between, no "a bit of damage" |
| 5 | **Count the fight in beats, not in hit points.** Phases remix the same pattern | Mario's three stomps; Punch-Out!!'s three knock-downs; Cuphead's phases | Three rounds. The bar is three chunks. The player can count how far he has to go |
| 6 | **Skill buys speed and style, never entry.** A beginner wins the slow way; an expert wins the fast way | Kirby's bosses can be worn down or beaten cleanly; Punch-Out!!'s star punch; Angry Birds' one-bird clear against the same pig a child beats with five | Plain hits always count. The counter is the fast road, with a "perfect" on top |
| 7 | **One big moment a loop.** The pay-off is held for a beat and everything else gets out of its way | Peggle's Extreme Fever (zoom, slow motion, one sound); Fruit Ninja's critical slash and its boss fruit that takes a burst of slashes; hit-stop in every good action game | The return is the moment: a hold, a crack, the thing flying back, his face. Nothing else on screen competes |
| 8 | **Fail soft.** A loss costs seconds, never progress, and the next try is visibly easier | Angry Birds' instant retry; Plants vs. Zombies keeping the lawn; this game's own kept boss health | Already here. Keep it and make the ladder explicit |

## 2. This game's duel, mapped onto them

### The loop today

He drops in (1.8 s). He sways. Every 1.5 to 2.6 s he shows a tell (0.48 to 0.8 s) and throws a volley, fan, rain or ring of his own things (`bosses/placeBossRules.ts` `SKELETON`, `MIX`); one of them is aimed at Granny with 0.8 to 1.4 s of warning (`jeopardy/jeopardy.data.ts` `WORLD_TIERS`). Once to four times a fight he does a big attack: a lunge or a fast shot (`bigattack/bigAttack.data.ts`). The player throws at him. A hit on the weak point counts more than one on the body. He has six hearts (`bosshit/bosshit.data.ts`).

### What changes what a hit does

| # | System | What it does | Does the player know? | Where |
|---|---|---|---|---|
| 1 | Tap, pull, PERFECT | 0.35, 0.6 to 1.0, 1.4 of a hit | Partly (the meter) | `skill/shotRules.ts` |
| 2 | Weak point and body | Full or a share | Yes (ring) | `BossDamage.ts` |
| 3 | Guard, from the third world | A tap "tinks" for 0.2; open 1.5 s after each of his attacks | Poorly | `skill/skill.data.ts` `GUARD` |
| 4 | Heater shield (blue, gold star) | Every throw that meets it bounces; a pull knocks it aside 750 ms | Poorly: the owner's note | `skill/shieldRules.ts`, `shieldArt.ts` |
| 5 | Stand, first three worlds | His health freezes at 66%, 33%, 12% if the player is ahead of a par time; 3 to 8 henchmen must be knocked off | No. It punishes playing well, with no reason shown | `bosspace/bossStand.data.ts` |
| 6 | Stand bubble | The same, for a villain with no henchmen | No | `bossread2/StandBubble.ts` |
| 7 | Hit window | A struggling player gets a still boss, a bigger weak point and 1.5 times damage for 2.5 s | No (a gold ring) | `bosspace/bossPace.data.ts` |
| 8 | Rubber band, worlds 1 to 8 | A floor on every hit, and a multiplier that grows with time | No | `bosses/rubberBand.data.ts` |
| 9 | Counter | A pulled hit in a wind-up stops the attack and adds 1.5 times its damage | Only pullers | `bigattack/bigAttackRules.ts` |
| 10 | Scare big, Garden only | Every hit takes 2.5 times, never more than a third of him | Yes, it feels great | `scarebig/` |
| 11 | Launcher held | Hits scaled so a strong launcher is not stronger | No | `launchers/held/heldRules.ts` |
| 12 | Mercy, gentle mode, retry | One forgiven knock-out, slower bombs | No (rightly) | `jeopardy/mercy/` |

### Against the principles

| Principle | Today | Mark |
|---|---|---|
| 1. One rule | "Throw at him" is the rule, and it is the waves' rule too. The fight adds no rule of its own that a tapper can use | Weak |
| 2. His attack is your weapon | A bomb can be shot out of the air (a "Phew!" doubles its pay) but it only disappears. Nothing teaches it; the hit circle is 38 to 42 px; the mark is on the floor, not on the bomb | Half there, unused |
| 3. Telegraph | Good and getting better: one floor mark for the thing that will land, decoys small and capped at three, the red ring and crows for the lunge (`bossread2/`, `bosshit/`). But the fast shot gives 0.6 s after a 0.45 s reload: a coin-flip | Good, one bad spot |
| 4. Open or shut | Four different "shut" states (rows 3 to 6) and one hidden "extra open" (row 7). The dazed look (gold stars, closing rings) exists but is tied to low health, not to anything the player did | The main fault |
| 5. Beats | Six hearts that fall at a rate set by rows 1 to 11. No rounds. A player cannot say what he has to do three times | Weak |
| 6. Skill buys speed | The reverse in worlds 1 to 3: a player who is fast is held by the stand until the par time. Skill buys a wait | Backwards |
| 7. The moment | The heavy blow in the Garden is the best thing in the fight. Elsewhere a hit is a hit. The counter is a moment only for pullers | Garden only |
| 8. Fail soft | Strong: kept health, mercy at 25%, heart balloons, he never gives up early | Good |

### The questions asked

- **Core verb loop:** aim, throw, repeat. Same as a wave, at one big target.
- **What the player decides:** tap or pull; aim at the ring or the body. In practice nothing: the lock-on aims, and pullers go to full power every time (31d: power thirds 6/33/183, 4/14/57).
- **Where the skill is:** aim, a little. Timing only for pullers, in two rare attacks. Power: none that pays. Choosing a target: none. Counter windows: closed to a finger that taps.
- **Consistent across worlds?** The rule is consistent because there is hardly a rule. The *exceptions* vary: no shield in the first two worlds, then a shield; henchmen in some, a bubble in others; stands only in the first three; heavy blows only in the Garden. With the wheel a world's stage is how many worlds have been won, so the same villain can meet two players with different rules. To a child it looks random.
- **Telegraphs:** the tell pose, the floor mark, the red ring, the lane marker. Good parts, no single language for "hit this now".
- **Failure and forgiveness:** generous and well built. Keep all of it.

**So: is it fine as it is?** As a safe ending, yes. As the high point of a world, no. And the owner's two complaints (the scarecrow took forever; blocks are unclear) are the same fault seen twice: the fight's length and its blocks are set by hidden governors, not by anything the player does.

## 3. The recommendation: splat it back

### The three beats

```
   WIND-UP  ->  RETURN  ->  OPEN
   he rears     hit the     he is dazed:
   back and     gold thing  every hit is
   throws       in the air  a heavy blow
```

1. **Wind-up (0.9 to 1.4 s).** He rears back in his wind-up pose with the rising sting (both exist) and throws **one** of his own things at Granny: the pumpkin, the frying pan, the penguin (`ammo/bossAmmo.data.ts` already has one for every villain). It is big, slow, comes straight down the middle of the screen, and wears a **gold rim that pulses**. Its floor mark shows where it lands.
2. **Return.** Any throw that touches it, tap or pull, sends it back along its own path into his face. A return in its last 0.4 s (today's "Phew!" window, `PHEW_S`) is a **perfect return**: it flies back faster and the open window is longer. If nobody hits it, it lands and costs a heart, as now.
3. **Open (2.5 s, 3.5 s after a perfect).** He is dazed: the ring of gold stars and the closing rings on his weak point (`bossread2/` `DAZE`, `CHANCE`, built and waiting). His shield, if he has one, is knocked out of his hands. Every hit now is a heavy blow in the Garden's manner (`scarebig/` `BIG_BLOW`), tap or pull alike, and takes a big bite. The window cannot take more than one third of him (the `minHits` rule that already exists), so the fight is **three rounds**.

Then he shakes it off and winds up again.

### The rules around it

- **He can always be hurt.** Outside the open window a hit on him counts, but small: about a quarter of an open hit. A child who never returns anything still wins by plain throws in about twice the time, with the rubber band kept as the silent floor. Nobody is ever stuck.
- **His bar is three chunks.** The six hearts stay, drawn as three pairs. A round takes a pair. A player can see "two more".
- **One gold thing in the air at a time.** Always. Other things he throws are small, pale and harmless, as the decoys are now.
- **The lunge is the same question.** When he lunges, *he* is the gold thing: he wears the gold rim in his wind-up, and any hit on him then (tap included) is the return: he reels back, dazed, open. The pull-only counter and its "three taps" variants are not needed.
- **The shield is the same answer.** From the fourth world he holds the one shield (the blue one with the gold star, the look another helper is making clear). Shots clang off it. A return knocks it away. So does any three hits on it: it shows one crack, two cracks, then breaks for that round. It is a thing to splash, with its own little health, never a rule to be read.
- **No words.** `COUNTER!` and `BLOCKED!` come off the banner list (`reward/reward.data.ts` `PLAY_BANNERS`). The return is said by the hold, the sound and his face. Many Poki players do not read English, and the owner asked for no mid-fight words.

### Why this one

- It is the verb the player already has, and the rule the game already states: splash everything (`docs/CARNIVAL_RULES.md`).
- It is open to a tap. The earlier strategy's central finding stands: a defence a tapper cannot use is a coin-flip.
- Most of it exists: thrown things per villain, shoot-down, the "Phew!" window, the dazed look, the heavy blow, the three-hit floor, the lunge's wind-up. The new part is the thing flying back and the state it puts him in.
- It makes blocks honest. A block now has a cause (he has his shield up) and a cure the player just learned (send his own thing back).
- It gives the fight a shape a seven-year-old can describe: "he throws it, you hit it back, then you get him."

### Where the skill is, after

| Skill | How | Who can use it |
|---|---|---|
| Timing | Hit the gold thing; later is better (perfect return) | Everyone |
| Aim | The gold thing is a moving target; the weak point in the open window | Everyone |
| Choosing a target | Keep chipping him, or leave him and take the gold thing; later, the gold one among decoys | Everyone |
| Power | A PERFECT pull in the open window takes the most. A bonus, never needed | Pullers |
| Nerve | Waiting for the last 0.4 s | Players who want it |

### How it scales, with no cliff

Difficulty is **how many questions he asks before he opens, and how mixed they are**. It is never how much a mistake costs. Stage is worlds won, as the wheel already has it (`wheel/stage.ts`).

| Stage | Before he opens | Warning | New dressing of the same rule | Length aimed at |
|---|---|---|---|---|
| 1 to 3 | 1 gold throw | 1.4 to 1.2 s | The return itself. Stage 2 adds the lunge (he is gold) | 20 to 30 s |
| 4 to 8 | 1, throw or lunge | 1.1 s | The shield, with its three cracks | 25 to 35 s |
| 9 to 16 | 2 in a row, the second 0.8 s after the first is answered | 1.0 s | Decoys fly with the gold one; he moves while winding up | 30 to 40 s |
| 17 to 25 | 3, mixed | 0.9 s | On his last pair of hearts the rhythm is quicker, and a perfect return takes the whole pair | 35 to 45 s |

Held constant everywhere: a hit on Granny is one heart; three hearts; warning never under 0.9 s; one gold thing at a time; every question answerable with a tap; health in rounds, always three.

A missed question is not a reset. If the first of two is returned and the second lands, he opens for a shorter time (1.5 s) and Granny loses the heart. Partial credit keeps the curve smooth.

**Forgiveness ladder** (from the earlier strategy, still right): first knock-out as now (his health kept, bombs at 0.8 speed); second: warning plus 20%, one question fewer, the gold thing's hit circle plus 20%; third: he opens by himself after every throw, a fourth heart, a win is certain for anyone who throws.

**Slow phones.** Timing at 5 frames a second is not a skill. When the feel tier reads a slow page (`hitfeel/` already follows the measured rate), the warning is 1.5 times as long and any hit on him during a wind-up counts as the return.

### One thumb

- A tap on the gold thing hits it at any depth (as `tapfirst` does for creatures).
- For a pull, the gold thing takes the aim before anything else, as prizes do, and is hit by a throw of any power whose line crosses it. Depth is not asked for.
- Hit circle for a finger: 60 px, not 38 to 42.
- The gold thing never crosses the bottom 40% of the screen before it can be answered (`playArea.ts`).
- Reload in a boss fight is 420 ms (`rapidfire.data.ts`); the shortest warning is more than twice that, so a throw already in the air never costs the answer.

### The juice

| Moment | Picture | Sound | Feel |
|---|---|---|---|
| Wind-up | His pose; the gold rim pulses faster as it nears | The rising sting, in the band's key | None |
| **Return** | 80 ms hold; the thing squashes flat on the water bomb, flips, leaves a gold streak back up the screen | A bat's crack, bright and dry, unlike any hit sound in the waves | Short buzz |
| **Perfect return** | 140 ms hold, a brief slow motion (0.25 s), a white ring, the streak twice as thick | The crack plus a rising chime | Longer buzz |
| It hits him | His hurt pose, pieces fly, the shield spins off and lands on the floor where it lies for the round | A comic bonk, then the stars' twinkle | Camera kick |
| Open, each hit | The Garden's heavy blow as built: freeze, white, thrown back, ring | Deep **thump** with the boss drum | Buzz |
| Shut, a hit on the shield | The shield flashes, dents, shows a crack; the bomb ricochets off stage (`ShieldRicochet`) | High **clang**, metal, no low end at all | None: a block must not feel like a hit |
| A chunk falls | A pair of hearts cracks off the bar with shards | The band's stab | |
| Last blow | The Big Win, as planned (`docs/WIN_AND_WHEEL_PLAN_2026-12-31.md`) | | |

The clang and the thump must be told apart on a phone speaker with no bass: the clang lives above 2 kHz and is short; the thump has a body in the phone's range and a wet tail (`hitsound/` already voices hits this way). The other helper's block work should be held to this pair.

## 4. All 25 worlds: the same duel, their own dressing

Every row is the same three beats. Only the thrown thing, the wind-up pose and the way he looks when it comes back differ. The thrown things are the ones already in `ammo/bossAmmo.data.ts`; the last two columns are proposals and need no new rule.

| World | Villain | He throws (gold-rimmed) | When it comes back | His lunge (he is gold) |
|---|---|---|---|---|
| Garden | Baron Crow-Bar | Jack-o'-lantern pumpkin | It lands on his head as a hat; straw flies | The fist, as built |
| Kitchen | Chef Chop-Chop | Frying pan with a fried egg | The pan rings on his hat; egg on his face | A charge with the ladle |
| Workshop | Rivet Rex | Red-hot rusty bolt | It pings round inside his helmet | A hammer swing |
| Toy Shop | Jack Snap | Wind-up chattering teeth | They clamp on his nose | He springs out of his box at her |
| Funfair | Ringmaster Grimm | Flaming circus hoop | It drops over him like a quoit and pins his arms | A whip crack, the tip gold |
| Disco | Count Glitterball | Disco-ball bat | Glitter in his eyes; he spins | A dance-floor slide |
| Bowling Alley | Sir Gutterball | Angry bowling pin | He is the pin: he topples and wobbles upright | He bowls himself |
| Office | Mr Shred | Sheet-music paper plane | It goes into his own shredder; ribbons | A filing-drawer slam |
| Stadium | Referee Red-Card | Angry football | Off his whistle; the whistle sticks in his mouth | A sliding tackle |
| Cricket Pitch | Sir Howzat | Cricket bat | Stumps and bails fly | A run-up and a bowl |
| In the Car | Roadhog Rev | Burning tyre | It rings him; smoke | A rev and a swerve |
| On the Train | Black Cinder | Red-hot lump of coal | Soot face, white eyes | A steam charge |
| Wild West | Black Bart | Lucky horseshoe | It hooks his hat off | A lasso throw, the loop gold |
| Desert | Sting Sultan | Blob of green goo | He is stuck to the floor | A tail strike |
| Jungle | Grumbo | Angry banana | He slips on it | A vine swing |
| Dinosaur Valley | Rex Rumble | Dinosaur bone | It lodges in his jaws | A stomp |
| Beach | Baron Fin | Angry starfish | It sticks over his eye | A wave ride |
| Speedboat | Mad Mine | Shark-grin torpedo | It turns and chases him a lap | He rams |
| Pirate Ship | Captain Cutlass | Ship's anchor | It drags him to the deck | A rope swing |
| Under the Sea | Deep Gloom | Baby anglerfish | Its lamp dazzles him | A tentacle slap |
| Castle | Sir Clank-a-lot | Rocket-punch gauntlet | He punches himself; visor spins | A lance charge |
| Haunted House | Baron Boo-Hoo | Cheeky little ghost | It goes "boo" at him; he jumps out of his sheet | A swoop |
| Mountains | Grizzle | Angry snowball | He is a snowman for a second | A roll downhill |
| Antarctica | Admiral Fang | Belly-sliding penguin | It bowls him over on the ice; his blue star shield slides away | A belly slide |
| Space Station | Captain Zorp | Angry little planet | It orbits his head in place of the stars | A saucer dive |

The fourth column is one short clip or a stamp on the existing hurt pose. Where there is no time for it, the shared dazed look alone is enough: the rule reads without the joke.

## 5. Keep, add, cut

Ranked within each list.

**Keep**
1. The heavy blow (`scarebig/`): make it the open window's hit in every world, not the Garden's every hit.
2. The dazed stars and closing rings (`bossread2/`): now caused by the player.
3. The floor mark, the capped decoys, the red ring and crows (`bossread2/`, `bosshit/`).
4. Six hearts for him, three for her, one heart a hit, mercy at 25%, kept health on a retry, heart balloons.
5. The rubber band as a silent floor, in every stage, weaker than today's.
6. Each villain's own thrown thing and its sounds (`ammo/`).
7. Health scaled to the launcher held (`launchers/held/`): invisible and fair.
8. PERFECT pull as a bonus in the open window.

**Add**
1. The return: a hit on the gold thing sends it back and dazes him. Tap or pull.
2. The open window as the place where damage is done, capped at a third of him.
3. The gold rim: one look that means "hit this now", used for the thrown thing and for him in a lunge.
4. Shield cracks: three hits break it for the round.
5. The perfect return.
6. Chunked hearts (three pairs).
7. One wordless lesson: at the Garden's first gold pumpkin time slows for a moment and the hand taps it, once ever.
8. The forgiveness ladder's second and third rungs.

**Cut**
1. **The stand** (`bosspace/BossStand.ts`, its henchmen ring) and **the stand bubble** (`bossread2/StandBubble.ts`). Their job, stopping an eight-second win, is done by the three-round cap. This is the largest single gain in clarity.
2. **The guard's "tink"** and the open-after-attack timer (`GUARD` in `skill.data.ts`). He is shut because the shield is up and open because the player knocked it off.
3. **The hit window** (`bossPace.data.ts` `window`). The open window replaces it; the ladder covers the struggling player.
4. **The fast shot** (`bigAttack.data.ts` `fastMs`). A 1,700 px/s streak cannot be a fair question for a thumb. Late stages get a second gold throw instead.
5. **The pull-only counter** (`interrupts` in `bigAttackRules.ts`). Any hit on a gold lunge is the return.
6. **`COUNTER!` and `BLOCKED!`** on the banner.
7. **Tap worth 0.35** in the open window (`SHOT.lobBoss`). Open means open for everyone. Outside it the quarter rule replaces the tap discount.
8. **Scare big as a Garden-only rule.** Its feel moves into the open window; its 0.4 share is replaced by the round structure.

## 6. What not to add

| Idea | Why not |
|---|---|
| Moving Granny, dodging, a shield to drag | A second mode for one thumb; fights the sling drag; the launcher is fixed in every layout |
| A block or parry button | A second verb. The return is the parry |
| Quick-time prompts, swipe directions | Reading; and not this game's verb |
| Element or blaster counters ("this blaster beats that villain") | Reads as a wall; needs a menu |
| A different mechanic per villain | The owner asked for consistent. Costume, not rule |
| More phases, more health | Length is the scarecrow complaint. Three rounds, always |
| A stamina, rage or super meter in the fight | Another bar, against one goal a world |
| Minions that must be cleared first | It is the stand again |
| Words of any kind | Owner's steer, and Poki's audience |
| Two gold things at once | Breaks one thumb, one question |
| Attacks on the band's beat as a rule | Lovely as flavour later; as a rule it needs sound, which many players have off |

## 7. Build packages

Everything behind one switch, `DUEL_ON` (`?duel=0` where test links work), off gives today's fight exactly. D0 goes first and alone. D1 to D4 then run in parallel worktrees; D5 and D6 follow them; D7 is last. Each package edits only the files it owns; anything else goes through the seam.

**D0. The contract** (small, alone, first)
- Owns: new `src/scenes/carnival/duel/` with `duel.data.ts` (every number of sections 3 and 4), `duelRules.ts` (the pure state machine: `rest`, `windup`, `flight`, `returned`, `open`, `recover`; what a hit does in each; the chunk cap; partial credit), `duelSeam.ts` (nullable hooks so a missing package is a no-op), `duelOn.ts`; `tests/unit/duelRules.test.ts`.
- Accepts when: the state machine is unit-tested for every transition; with the switch off no number of today's fight changes (the existing boss tests pass untouched); a fight driven through the rules alone always ends in exactly three open windows or by plain hits.

**D1. The return** (the heart of it)
- Owns: `duel/Returnable.ts`, `duel/ReturnFlight.ts`, `duel/goldRim.ts`; `BossMissiles.ts`, `BossAttacks.ts`, `missileRules.ts`; the shoot-down hook in `jeopardy/Jeopardy.ts` and `jeopardyRules.ts` (`isPhew`); aim priority in `controls/lock/` and `aimLead.ts`.
- Does: one aimed, gold-rimmed thing a throw; any hit returns it along its path; perfect in the last 0.4 s; 60 px finger circle; tap hits at any depth; a pull of any power hits it.
- Accepts when: a scripted tapper returns the Garden's first pumpkin on a 414x896 frame and on 1280x720; never two gold things in the air (asserted every frame of a 60 s run in all four stage bands); an unanswered one costs exactly one heart; Poki's start and stop events are unchanged.

**D2. The open window and the damage rule**
- Owns: `BossDamage.ts`, `skill/shotRules.ts`, `skill/bossSkill.ts`, `skill/skill.data.ts`, `scarebig/` (all), `bosspace/` (all), `bosses/rubberBand.data.ts`, `bosses/rubberBand.ts`, `bosshit/BossHearts.ts`, `bossBarRules.ts`.
- Does: quarter damage shut, heavy blows open, the cap of a third; hearts drawn as three pairs; the stand, the hit window and the Garden-only scare rule off under `DUEL_ON`; the rubber band reshaped as the plain-hit floor.
- Accepts when: `bossStand`, `scareBig` and `bossBarRules` tests pass with the switch off; with it on, a model player who returns everything wins in three rounds in 18 to 30 s at stage 1 and a model player who returns nothing wins in under 55 s with at least one heart at stages 1 to 3.

**D3. One shield**
- Owns: `skill/BossGuardLook.ts`, `shieldArt.ts`, `shieldRules.ts`, `shieldDeflect.ts`, `ShieldRicochet.ts`, `guardPlate.ts`, `guardPose.ts`, `guardArt.ts`; `bossread2/StandBubble.ts`, `bossread2/clearRules.ts`.
- Does: the one shield from stage 4; three cracks; knocked off by a return or the third hit, back when he recovers; no tink; the bubble gone. **Starts from the branch of the helper now making blocks clear**, so the two do not collide.
- Accepts when: frame sheets at phone and desktop size show shut and open told apart with the sound off; a hit on the shield never moves his hearts and never plays the thump.

**D4. The lunge is the same question**
- Owns: `bigattack/` (all), `bosshit/BossBlow.ts`, `bosshit/AttackArc.ts`, `bosshit/bossHitRules.ts`, `bosses/moves/` (all).
- Does: gold rim on him through the lunge's wind-up; any hit returns it; the fast shot off; the banner words off.
- Accepts when: a tap during the wind-up dazes him at every stage; a villain beaten or dazed mid-lunge leaves no arrow or ring behind (the fault fixed today in `7b05ecb9` stays fixed).

**D5. The curve and the ladder** (after D1, D2, D4)
- Owns: new `duel/duelTiers.data.ts`, `duel/ladder.ts`; `jeopardy/jeopardy.data.ts` (`WORLD_TIERS`), `jeopardy/mercy/`, `bosses/placeBossRules.ts` (`SKELETON`, `MIX`), `skill/bossFightModel.ts`, `tests/unit/duelBands.test.ts`, `tools/pft-gate.mjs`.
- Does: the stage table of section 3; the three-rung ladder; the slow-phone rule; the fight model taught to return with a chance per profile and warning time (a tapping child about 40% at 0.9 s and 75% at 1.4 s; a decent player 70% and 95%: guesses, to be fitted).
- Accepts when: 2,000 seeded fights a stage keep first-try wins at 95 to 90% (stages 1 to 3), 85 to 80% (4 to 8), 75 to 65% (9 to 16), 60 to 50% (17 to 25), second tries above 90% everywhere, and no third try lost; the gate bot is never knocked out in the first three worlds.

**D6. Juice and sound** (after D1, D2, D3)
- Owns: `duel/ReturnFx.ts`, `duel/returnAudio.ts`; `hitfeel/`, `hitsound/`, `bosshit/bossHitAudio.ts`, `bosshit/BlowBurst.ts`, `jeopardy/damageAudio.ts`.
- Does: the table in section 3; the clang and thump pair; the caps for slow phones (no slow motion and no full-screen ring under the feel tier's floor; baked shapes only, as the performance rule asks).
- Accepts when: an offline render shows the clang's energy above 2 kHz and the thump's inside 200 to 800 Hz with no clipping; frame work in a Garden fight does not rise against today's on the measuring harness; one full-screen flash at most in any second.

**D7. The lesson, the dressing and the measure** (last)
- Owns: `duel/ReturnTeach.ts`; `ammo/bossAmmo.data.ts` (a "came back" stamp per villain); `FirstHand.ts`; funnel names in `systems/funnel.ts`.
- Does: the once-ever slowed first pumpkin with the hand; the 25 come-back dressings of section 4, cheapest first; marks for boss start, complete, knock-out, attempt number and returns, inside the event-name cap by reusing buckets.
- Accepts when: a first-ever Garden boss shows the hand once and never again; every villain's thrown thing reads as his at phone size in a frame sheet; the count of event names does not grow.

**After the build:** deal `duel` as an arm, 50/50. Read first in ten recordings for one thing only: does anyone hit the gold thing without being shown twice. Then in the fit test: boss complete over boss start, and the share of world-one winners who start a second boss.

## 8. Decided here, for the owner to overrule

1. The shield stays, as one object with cracks. The alternative is no blocks at all, which is simpler still and loses the one clean reason to learn the return. If the first recordings show children throwing at the shield and not at the gold thing, cut it.
2. No words at all in the fight, `COUNTER!` and `BLOCKED!` included.
3. Three rounds in every world, including the last. Later worlds are harder questions, not more rounds.
4. The fast shot is cut, not slowed.
5. A tap is worth a full hit in the open window.

## 9. Not verified

- I did not run the game, the fight model or the gate bot. Fight lengths in section 3 are aims.
- The return chances for the model are guesses.
- Which of the twelve systems are live for a given player in the plain 3D build was read from switches' defaults, not seen. In particular I did not see Admiral Fang's shield on screen; "blue star shield" is matched to `skill/shieldArt.ts` from its description.
- Whether the stage 0 funnel marks of the earlier strategy were built was not checked. Its stages 1 and 2 were not: there is no splat-back switch, `interrupts` still needs a pull, the fast shot still warns for 0.6 s, a tap is still 0.35.
- No player data exists for any boss past the third world a player reaches.
- The come-back dressings in section 4 are proposals; none is drawn.
- What the games in section 1 do is from memory, not from the sources below, which cover telegraphs and punish windows in general.

## Sources

- [Enemy attacks and telegraphing (Game Developer)](https://gamedeveloper.com/design/enemy-attacks-and-telegraphing)
- [Boss battle design and structure (Game Developer)](https://www.gamedeveloper.com/design/boss-battle-design-and-structure)
- [Designing for difficulty: readability in ARPGs (Game Developer)](https://www.gamedeveloper.com/game-platforms/designing-for-difficulty-readability-in-arpgs)
- [How to design a boss that teaches its own pattern (Bugnet)](https://bugnet.io/blog/how-to-design-a-boss-that-teaches-its-own-pattern)
- [Boss phases: readable, learnable, beatable](https://molbv.github.io/blog/2025-07-08-boss-phases.html)
- [How Cuphead's bosses try to kill you (Game Maker's Toolkit, transcript)](https://amara.org/subtitles/TbmQ6Ac3Z6pb/en/1/download/How%20Cupheads%20Bosses%20Try%20to%20Kill%20You%20%20Game%20Makers%20Toolkit.en.srt)
- [Reworking Punch-Out for mobile (Game Developer)](https://gamedeveloper.com/business/reworking-punch-out-for-mobile-an-extremely-deep-dive-into-election-year-knockout)
- [Kirby at 30 (Game Developer, GDC 2023)](https://gamedeveloper.com/gdc2023/kirby-at-30)
- [Kirby and the Forgotten Land developers on aiming help (Nintendo Everything)](https://nintendoeverything.com/kirby-and-the-forgotten-land-dev-on-why-it-took-so-long-for-a-3d-kirby-game/)
- [Kirby's Dream Land and accessibility (GB Studio Central)](https://gbstudiocentral.com/?p=3091)
