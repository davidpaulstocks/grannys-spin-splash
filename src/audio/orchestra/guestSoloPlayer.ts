/** Plays a guest's solo on the band's clock: every note scheduled up front on the step grid. */

import { GUEST_VOICES, SOLO_LEGATO } from './guestSolo.data';
import { soloMidi, soloRun } from './guestSolo';
import type { Live } from './OrchestraCore';

const FIRST_STEP_OF_BAR = 0;

/**
 * Schedules `lengthSteps` steps of guest `guestId`'s solo from `startStep`; `origin` is the clock's
 * zero. A guest with no voices plays nothing.
 */
export function scheduleGuestSolo(
  live: Live,
  startStep: number,
  origin: number,
  guestId: string,
  lengthSteps: number,
): void {
  const { ctx, graph, conductor } = live;
  const { stepsPerBar } = conductor.metre;
  const { tonic, mode } = conductor.score;
  const run = soloRun(stepsPerBar, lengthSteps);
  for (const voice of GUEST_VOICES[guestId] ?? []) {
    for (const note of run) {
      if (voice.barsOnly && note.step % stepsPerBar !== FIRST_STEP_OF_BAR) continue;
      const step = startStep + note.step;
      conductor.stinger(ctx, graph, voice.instrument, step, conductor.timeOfStep(step, origin), {
        midi: soloMidi(note, tonic, mode, voice.floor),
        gain: voice.gain,
        holdSeconds: note.steps * conductor.stepSeconds * SOLO_LEGATO,
      });
    }
  }
}
