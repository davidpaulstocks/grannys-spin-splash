/**
 * THE EARNED BOSS (owner, 2026-12-26: "Sometimes the boss appears before you've cleared away the rest of the
 * enemies... It's not like you've earned the right to fight the boss"). In the round's last wave nothing
 * leaves the field by itself and the wave is over only when the player has popped everything: with a few
 * left a wordless LAST ONES cue (a pip per creature at the top, a gold ring round each, a drum roll that
 * tightens), and the last pop is a beat (a freeze, a drum hit, the screen darkening) before the boss bursts
 * in. A safety valve pops what is left, one by one, if the field has not been cleared well after the last
 * throw. Every number lives here. `BOSS_EARNED_ON = false` restores the old rule (the clock or a straggler
 * or two end the last wave, the wash takes the rest, the boss comes after 2.5 s whatever is left).
 */

export const BOSS_EARNED_ON = true;

export const EARNED = {
  /** The LAST ONES cue shows with this many creatures left or fewer. */
  lastOnesAt: 3,
  /** The safety valve: this long after the last wave's last throw with creatures left, ms... */
  valveMs: 18_000,
  /** ...they pop by themselves, one every this many ms. */
  valveGapMs: 250,
  /** The last pop's freeze-frame, ms. */
  freezeMs: 130,
  /** The wall must stand empty this long before the boss comes (the beat: freeze, drum, darkening), ms. */
  beatMs: 300,
  /** The darkening: its alpha and how long it holds and fades after the boss arrives, ms. */
  darkAlpha: 0.32,
  darkInMs: 160,
  darkOutMs: 700,
  /** A lingering creature is turned back this far inside the field's edge, px. */
  edgePx: 40,
  /** A creature that had turned to leave comes back at this speed, px/s. */
  returnSpeed: 140,
  /** No creature's age is let past this (the field's hard cap is 45 s); over it, it is set back by `ageBackS`. */
  ageCapS: 40,
  ageBackS: 10,
  /** The drum roll: a tap every `rollSlowMs` with three left, down to `rollFastMs` with one. */
  rollSlowMs: 520,
  rollFastMs: 200,
  rollGain: 0.22,
  hitGain: 0.6,
  /** The pips at the top: size, spacing and their distance under the view's top (upright, sideways), px. */
  pipPx: 34,
  pipGap: 46,
  pipTop: { portrait: 150, landscape: 96 },
  /** The ring round a last creature: its size against the creature's, and its pulse period, ms. */
  ringShare: 1.35,
  ringPulseMs: 520,
  depth: 44,
} as const;
