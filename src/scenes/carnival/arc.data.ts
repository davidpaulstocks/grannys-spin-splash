/** The run's story, told without words: a dancing creature, the boss swoops, the cage drops, colour and music drain; three padlocks hold it. */

/** Opening beats, ms from the round's start (all of it plays while the player can already shoot). */
export const ARC = {
  swoopAtMs: 1200,
  swoopMs: 900,
  dropAtMs: 2400,
  dropMs: 320,
  drainMs: 1400,
} as const;

/** Progress units that break each padlock (a minion pop is 1, a fully drenched singer 6); each later round asks this much more. */
export const LOCK_THRESHOLDS: readonly number[] = [12, 30, 54];
export const LOCK_ROUND_SCALE = 0.3;
export const DRENCH_PROGRESS = 6;
/** If the player is slow the cage gives anyway: progress added per second after this long. */
export const MERCY_FROM_MS = 50000;
export const MERCY_PER_S = 1.6;

/** The grey that drains the place: tint and the alpha it reaches when fully drained (0.6 turned the Kitchen's bright wall to slate for the whole world; a hint is enough). */
export const DRAIN_TINT = 0x9aa0b4;
export const DRAIN_ALPHA = 0.14;

/** Cage and creature layout: height share of the field, creature height inside it, and where the three padlocks hang. */
export const CREATURE_SHARE = 0.74;
/** One big padlock hangs centred on the cage's front (2026-12-23): the first two internal locks share its spot and are never drawn; the third is it. */
export const PADLOCK_X_SHARES: readonly number[] = [0.5, 0.5, 0.5];
/** Low on the door and a little smaller (2026-12-25, "free your friends"): the caged friend's face stays clear above it. */
export const PADLOCK_Y_SHARE = 0.8;
export const PADLOCK_HEIGHT_SHARE = 0.32;
/** Only this internal lock (the last) is drawn; the others are the first two milestones' invisible stand-ins. */
export const VISIBLE_LOCK = 2;
export const CAGE_ASPECT = 286 / 360;
export const PADLOCK_ASPECT = 256 / 360;
export const CAGE_DROP_FROM_PX = 420;

/** The boss: hover size share, weak-state size share, the hits to beat it weak, and the rescue's length, ms. */
export const BOSS_HOVER_SHARE = 0.58;
export const BOSS_WEAK_SHARE = 0.95;
export const BOSS_WEAK_HP_BASE = 4;
export const BOSS_WEAK_HP_PER_ROUND = 2;
export const BOSS_GROW_S = 1.2;
export const CELEBRATE_MS = 3000;

export const LIT_DEPTH = 30;
/** While a padlock can be sprayed the cage swells this much and steps this far toward the player. */
export const FLASH_MS = 90;
export const FLASH_TINT = 0xfff0b0;
export const ARC_CELEBRATE_MS = ARC.dropMs * 10;

/** Owner, 2026-12-22: no small copy of the villain perching by the coin counter; the cold open already shows him. */
export const WARDEN_SHOWN = false;
