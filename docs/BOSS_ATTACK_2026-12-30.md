# Boss attack: the thrown thing, not a glove (2026-12-30)

Owner: the purple pole with a white glove that reached from each boss was "cheap and nasty". Each boss already had a painted signature missile (`ammo/`: the Scarecrow's pumpkin, the Chef's frying pan, Rivet Rex's red-hot bolt, and so on); the fist (`bosshit/BossBlow.ts`) was drawn over it.

Now (`BOSSATK_ON` in `bosshit.data.ts`; `?bossatk=0` in test-link builds brings the glove back): no pole, no glove. The boss holds its missile over its shoulder and loads it (`BossMissiles.tell`, unchanged), throws it, and it flies in swelling toward the camera (`MinionSlam` loom, wearing the boss's own picture, spinning, with its trail and a motion streak). Telegraph: the red landing ring on the floor by Granny plus a new dotted red arc of nine baked dots marching from the boss to the ring (`AttackArc.ts`, `attackArcRules.ts`). Impact, shake, heart loss, shoot-down, hit-stop, blink safety and timing are untouched.

Cost: nine pooled baked images, no Graphics; nothing added on `LOW_POWER`. No new funnel names.

Seen (headless Chrome, 414x896, sound off): Garden (Scarecrow, pumpkin), Kitchen (Chef, frying pan): wind-up, flight growing, smash, heart break (`reports/bossatk-garden-phone.jpg`, `reports/bossatk-kitchen-phone.jpg`). Not seen: other bosses, the arc clearly at that size (faint), touch on a real phone, the white side chevrons from the owner's screenshot (not located; they did not appear in these runs).
