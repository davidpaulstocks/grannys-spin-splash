/**
 * A sticker's one short note: the band's own chime, on the band's grid, a degree of its key (as the
 * bar's notches do, `unlock/notchNotes.ts`). The stone's note climbs a step with each wave cleared, so
 * the five waves of a world climb the scale. Silent when no band is playing.
 */

import { audioOrchestra } from '../../../../audio/AudioOrchestra';
import { coinScale } from '../../../../audio/orchestra/coinLadder';
import { playCoinNote } from '../../../../audio/orchestra/setPieces';

/** Plays degree `degree` (1 is the key's tonic) of the band's scale on the next step. */
export function stickerNote(degree: number): void {
  audioOrchestra.cue((live, at) => {
    if (live.ctx.state !== 'running') return;
    const score = audioOrchestra.activeScore();
    const scale = coinScale(score.tonic, score.mode);
    const midi = scale[Math.max(0, Math.min(scale.length - 1, Math.round(degree) - 1))];
    if (midi === undefined) return;
    playCoinNote(
      live.conductor,
      live.ctx,
      live.graph,
      midi,
      at.step,
      live.conductor.timeOfStep(at.step, at.origin),
    );
  });
}
