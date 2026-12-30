/** WP8's small rules (pure, unit-tested): the thin-field verdict and the bunch's timing. Numbers are in `thin.data.ts`. */

import { TEST_LINKS_ENABLED, pageSearch } from '../../../systems/testSave';
import { BUNCH, THIN, WAVE_FLOW_ON, WAVE_FLOW_PARAM } from './thin.data';

/** Whether the WP8 rules play (the switch; the Garden's own gate is the caller's). */
export function waveFlowEnabled(
  search: string = pageSearch(),
  links: boolean = TEST_LINKS_ENABLED,
): boolean {
  return WAVE_FLOW_ON && !(links && new URLSearchParams(search).get(WAVE_FLOW_PARAM) === '0');
}

export interface ThinInput {
  /** Creatures in view in the open (not behind cover, not off screen). */
  readonly visible: number;
  /** Throws due and not yet thrown. */
  readonly pending: number;
  /** Ms the field has been thin with nothing pending. */
  readonly thinMs: number;
  /** The schedule has throws left. */
  readonly scheduleLeft: boolean;
}

/** What a thin field asks for: `pull` the next throws now, `end` the wave, or `none`. */
export function thinAction(i: ThinInput): 'none' | 'pull' | 'end' {
  if (i.visible >= THIN.minVisible || i.pending > 0 || i.thinMs < THIN.graceMs) return 'none';
  return i.scheduleLeft ? 'pull' : 'end';
}

/** The new thin time: it counts while the field is thin (whatever is pending: the stage's cap may be holding it back) and starts again otherwise. */
export function thinTime(visible: number, thinMs: number, dtMs: number): number {
  return visible < THIN.minVisible ? thinMs + dtMs : 0;
}

/** The run time at which bunch number `n` (0 for a wave's first) is due. */
export function bunchGapMs(n: number): number {
  return BUNCH.everyMs[n % BUNCH.everyMs.length] ?? BUNCH.everyMs[0] ?? 9000;
}

/** How many creatures a bunch has in this view. */
export function bunchSize(portrait: boolean): number {
  return portrait ? BUNCH.size.portrait : BUNCH.size.landscape;
}

/** Whether a bunch is due: its time has come, the wave still has throws to come, and the stage has room for all of it at once (the stage may run `overshoot` over its cap for a bunch). */
export function bunchDue(
  runMs: number,
  atMs: number,
  room: number,
  size: number,
  allOut: boolean,
): boolean {
  return !allOut && runMs >= atMs && room + BUNCH.overshoot >= size;
}
