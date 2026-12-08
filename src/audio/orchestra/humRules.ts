/**
 * The rules of a show's hum (pure, so they are unit-tested): how loud the faint tune is as a function of
 * how many of the band are playing, and how that level moves from frame to frame. Before the first
 * musician plays, the place is not silent: its tune is heard as a faded sketch; as the band fills the
 * sketch fades away under the real musicians, and if the whole band goes quiet it comes back, softly.
 */

/** Below this mean charge of the whole band the hum is at its fullest. */
export const HUM_FULL_BELOW = 0.08;
/** At and above this mean charge (a little under a third: a first act of a third of the band, all at full, must silence it) the hum is gone. */
export const HUM_GONE_AT = 0.3;
/** How fast the level falls as the band fills, per second (it is gone in under a second). */
export const HUM_FALL_PER_SECOND = 1.5;
/** How fast it comes back when the band is quiet, per second (it takes a few seconds, "softly"). */
export const HUM_RISE_PER_SECOND = 0.35;
/** The band must have been quiet this long before the hum starts to come back, seconds. */
export const HUM_RETURN_AFTER_SECONDS = 1.8;

/** The mean of the band's charges, 0 to 1 (0 for an empty band). */
export function meanOf(charges: readonly number[]): number {
  if (charges.length === 0) return 0;
  return charges.reduce((sum, c) => sum + c, 0) / charges.length;
}

/** The level the hum is heading for at this mean charge, 0 (gone) to 1 (fullest). */
export function humTarget(mean: number): number {
  const t = (HUM_GONE_AT - mean) / (HUM_GONE_AT - HUM_FULL_BELOW);
  return Math.min(1, Math.max(0, t));
}

/** Where the hum is: its level, and how long the band has been wholly quiet. */
export interface HumState {
  readonly level: number;
  readonly quietSeconds: number;
}

/** The state at the start: the hum at its fullest. */
export const HUM_START: HumState = { level: 1, quietSeconds: 0 };

/**
 * One frame of `dt` seconds. The level falls at once toward a lower target; it rises toward a higher one
 * only after the whole band has been quiet for `HUM_RETURN_AFTER_SECONDS`, and then slowly.
 */
export function stepHum(state: HumState, mean: number, dt: number): HumState {
  const target = humTarget(mean);
  if (target < state.level) {
    return { level: Math.max(target, state.level - HUM_FALL_PER_SECOND * dt), quietSeconds: 0 };
  }
  const quietSeconds = mean <= HUM_FULL_BELOW ? state.quietSeconds + dt : 0;
  if (quietSeconds < HUM_RETURN_AFTER_SECONDS) return { level: state.level, quietSeconds };
  return { level: Math.min(target, state.level + HUM_RISE_PER_SECOND * dt), quietSeconds };
}
