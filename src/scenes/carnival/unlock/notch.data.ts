/**
 * The band leans in as the gold rises (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md 3.5): as the bar passes
 * each notch the band's own chime plays a note of its key on the next step, climbing the scale; at 90%
 * two notes, the fifth then the octave. Played through the orchestra's `cue` (its clock and its palette's
 * chime), so it is in time and in key; nothing here touches the band's own music.
 */

import type { NotchStep } from '../shop/shop.data';

export const NOTCH_NOTES = {
  /** The scale degrees (1 the key's tonic, 8 its octave) played at each notch, in order. */
  degrees: { 25: [1], 50: [3], 75: [5], 90: [5, 8] } as Readonly<
    Record<NotchStep, readonly number[]>
  >,
  /** A second note follows the first this many steps (sixteenths) later. */
  stepsApart: 2,
} as const;
