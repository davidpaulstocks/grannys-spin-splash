/** The one rule, "splash everything": nothing is punished for being hit. These are its numbers and words. */

import type { TargetKind } from './targets.data';

/** Kinds that look grumpy: what they do (steal, silence) only happens while they are ignored. */
export const THREAT_KINDS: readonly TargetKind[] = ['baddie', 'thief', 'blocker', 'giant'];
/** Kinds whose grumpy mark carries a coin purse (they take coins); a blocker carries a muted note. */
export const PURSE_KINDS: readonly TargetKind[] = ['thief', 'giant'];
/** Coins a friendly singer pays for every splash (its note joins the band; the big prize is still the drench). */
export const SINGER_HIT_GOLD = 6;
/** Coins for a splash that only soaks (a shield, a boss that cannot be hurt yet): small, never nothing. */
export const SOAK_HIT_GOLD = 3;
/** Extra pay for fixing a threat (the comeback), on top of the baddie bonus. */
export const THREAT_FIX_BONUS = 1.25;
/** Words a soaked threat splutters as it flees or tips over. */
export const COMEBACK_WORDS: readonly string[] = ['Sputter!', 'Glub glub!', 'Soggy!', 'Blub!'];

/** The grumpy aura: a red-brown ring that pulses (px of reach, cycles a second, colours). */
export const AURA = {
  ring: 0x9a4a2e,
  steam: 0xc9a08a,
  pulseHz: 1.6,
  pulseDepth: 0.12,
  /** Ring size as a share of the target's size. */
  share: 0.62,
  alpha: 0.75,
  /** Icon bubble: radius px, how far above the head (share of size), bob px. */
  bubbleR: 22,
  bubbleLift: 0.62,
  bob: 3,
  /** A friendly sparkle: size px, orbit radius share, turns a second. */
  sparkleR: 14,
  orbit: 0.58,
  turns: 0.35,
} as const;
