/**
 * The cage finale made clear (docs/PLAYTEST_2026-12-25_boss_leavers.md): after the villain's chest the screen
 * used to go dark round a small cage with a small hand, and four of five players left there without throwing.
 * With `on` the world stays bright, the cage flies to the middle of the stage at once, big, bobbing, ringed in
 * gold, one hand shows the real gesture (a pull-back at the launcher on a sling, a press on the cage with a
 * mouse) with an arrow to the cage, and if nobody throws within `autoThrowMs` the launcher throws by itself
 * along a visible aim line. Set `on` to false for the old dark staging.
 */
export const FINALE_CLEAR = {
  on: true,
  /** The beat in which the last padlocks fall off and the cage flies to the middle, ms (the old one was 1,500 in the dark). */
  damageMs: 380,
  /** Gap between the leftover padlocks falling off, ms. */
  breakGapMs: 120,
  /** Corner to middle in 1 / this seconds (the old 1.6 took 0.63 s). */
  focusPerS: 2.8,
  /** The climax cage against the corner cage: upright there is room for a big one; sideways the stage is short. */
  scale: { portrait: 2.1, landscape: 1.6 },
  /** Upright, the climax cage's top sits this share of the field below its top (clear of the HUD). */
  portraitTopShare: 0.2,
  /** With no throw by then the launcher throws by itself, ms after the cage becomes the target (3,000 until playtest 25f). */
  autoThrowMs: 2000,
  /** Whether the launcher really throws at that moment. OFF (the owner, 2026-12-31: every throw is the player's own); the cage then frees itself with no bomb, `backstopMs` after it. */
  autoThrow: false,
  /** The aim line shows this long before that throw, ms. */
  aimLineMs: 450,
  /** If the auto-throw has somehow not freed the singer this long after it, the cage frees itself, ms. */
  backstopMs: 1200,
  /** The waiting cage gives a small rattle this often, ms, this hard, px. */
  rattleEveryMs: 900,
  rattlePx: 5,
  /** The hand is drawn this much bigger than the hint hand. */
  handScale: 1.35,
  /** The sling hand's pull: how far it drags back from the pouch, and how long a pull and its hold take, ms. */
  pullPx: 170,
  pullMs: 700,
  holdMs: 260,
  /** The mouse hand's press. */
  pressPx: 30,
  pressMs: 340,
  /** Depth of the cue (over the raised cage, under the HUD's top layers). */
  depth: 88,
} as const;
