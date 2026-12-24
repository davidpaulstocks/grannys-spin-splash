/**
 * The notch notes as a pure rule (unit-tested in `tests/unit/notchNotes.test.ts`): which notes of the
 * band's scale (`coinScale`, rising from the chime's floor) a notch plays.
 */

import type { NotchStep } from '../shop/shop.data';
import { NOTCH_NOTES } from './notch.data';

/** The MIDI notes notch `step` plays from `scale` (low to high, degree 1 first); none for an empty scale. */
export function notchMidis(step: NotchStep, scale: readonly number[]): number[] {
  return NOTCH_NOTES.degrees[step]
    .map((d) => scale[d - 1])
    .filter((m): m is number => m !== undefined);
}
