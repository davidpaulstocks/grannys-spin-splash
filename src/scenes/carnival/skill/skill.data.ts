/**
 * Every number of the skill pass (owner, 2026-12-23: "On the boss he can repetitively tap the boss and
 * the boss will be dead... It's just tap, tap, tap, tap."). A quick tap or click is a quick lob; a
 * drawn-back throw is the strong one; a full pull (the ready ring) is a PERFECT. Every throw is followed
 * by a short reload, so spamming gains nothing. The boss wears a guard: plain lobs go "tink" on it,
 * except in the window after each of his own attacks, when his weak point is open and glowing.
 * docs/CARNIVAL_CONTROLS.md ("Skill: reload, lobs and the boss's guard").
 */

import type { LauncherId } from '../launchers/launcher.types';

/** What a throw is worth. */
export const SHOT = {
  /** A quick lob throws as if pulled to this share of a full pull (its fan, burst and landing). */
  lobPower: 0.4,
  /** A quick lob's bomb size (a tap was 1, a click 0.95 to 1.45): a smaller splash and knock. */
  lobSize: 0.9,
  /** A quick lob's damage on the boss, as a share of a full-pull hit. */
  lobBoss: 0.35,
  /** A quick lob on a creature that takes more than one splash counts this share of a splash (a one-hit creature always pops). */
  lobMultiHit: 0.5,
  /** A pulled throw's damage on the boss: this at the lightest pull... */
  pullMin: 0.6,
  /** ...rising to this at a full pull... */
  pullMax: 1,
  /** ...and a PERFECT (released on the ready ring) does this. */
  perfect: 1.4,
} as const;

/** The reload after every throw, ms, by launcher engine (quick engines reload sooner). */
export const RELOAD_MS: Readonly<Record<LauncherId, number>> = {
  bomb: 450,
  bouncer: 450,
  triple: 450,
  puddle: 450,
  wide: 450,
  lobber: 450,
  piercer: 450,
  rapid: 360,
  // The four of the `pay` arm: a volley's whole row leaves (up to 560 ms) before the next, the mega is heavy.
  volley: 600,
  cluster: 450,
  roller: 450,
  mega: 600,
  // Phase 2: a seeker's darts leave within 180 ms; a boomerang is out 900 ms, and caught it is ready at once.
  seeker: 450,
  geyser: 450,
  sticky: 450,
  boomerang: 600,
  // The last launcher's volley of small clusters leaves as a volley does.
  macaron: 600,
  // Phase 3: a wave and a vortex are heavy.
  rain: 450,
  pinball: 450,
  wave: 600,
  bola: 450,
  freeze: 450,
  vortex: 600,
};

/** A press in the last this-many ms of a reload is kept and thrown the moment the pouch is full (never lost); earlier ones are ignored. */
export const RELOAD_BUFFER_MS = 160;

/** The boss's guard. */
export const GUARD = {
  /** After each of his attacks leaves, his weak point is open this long, ms: the first three bosses longer (world 3: 3 s a cycle). */
  openMsFirst: [1700, 1650, 3000] as readonly number[],
  /** Up to this world (1-based) his weak point is never covered: no guard, no "tink" (PFT pass plan, bet A). */
  alwaysOpenUpTo: 2,
  openMs: 1500,
  /** A quick lob on the guarded boss goes "tink": this share of what it would do (a sliver). */
  tink: 0.2,
  /** A pulled throw that lands while his weak point is open does this many times more (timing pays). */
  openBonus: 1.3,
} as const;

/**
 * Boss hit points are in full-pull hits: the old figures were in taps that the aim assist put on the
 * weak point, so they are scaled up to keep a drawn-back fight about as long as a tap fight was planned
 * to be (12 to 20 s at the first three bosses for a decent drawn-back player; `bossFightModel.ts`). The
 * scale falls a little each place so the last bosses stay well inside his 42 s patience for that player.
 */
export const SKILL_HP_SCALE = { first: 1.65, perPlace: -0.03 } as const;

/** Gold a boss hit pays follows its damage (a lob's weak-point hit pays this share of a full hit's). */
export const LOB_BOSS_GOLD = 0.35;

/** The pull hint: after this many lobs on the boss in one fight, the painted hand shows a drag-back once (ever). */
export const HINT = { afterLobs: 3, loops: 2, teachKey: 'carnivalBossPull' } as const;

/**
 * The boss's guard as a clear shield (owner, 2026-12-25, on his phone at the Toy Shop: "The shield is
 * still ambiguous, a weird shape and doesn't deflect or obviously block the projectile you fire"). On:
 * a classic heater shield held in front of him, and EVERY throw that meets it while his guard is up
 * bounces off (a pulled one also knocks it aside for `knockOpenMs`, so the next throw gets past). Off:
 * the wide oval plate that only quick lobs bounced off. docs/CARNIVAL_LEGIBILITY_2026-12-24.md.
 */
export const SHIELD_CLEAR = true;

export const SHIELD = {
  /** A pulled throw that bounces off knocks the shield aside and it stops nothing for this long, ms. */
  knockOpenMs: 750,
  /** The dent on a bounce: the shield squashes this share flat (and as much wider) and springs back. */
  dent: 0.16,
} as const;
