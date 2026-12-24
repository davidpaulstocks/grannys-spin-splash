/**
 * The band leans in (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md 3.5), from the late chunk: as the gold the
 * bar shows first passes 25, 50, 75 and 90% (`shop/barCues.ts`), the band's own chime plays degree 1, 3,
 * 5, then 5 and 8 of its key on the next step (as the coins' song does, `setPieces.playCoinNote`). This
 * replaces the unlock moment's synthesised cue at 90% (`unlockSound.cue`), which now plays only when no
 * band is playing, so the two never stack. Never the "boss is coming" lean-in (`onFrenzyNear`).
 */

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { coinScale } from '../../../audio/orchestra/coinLadder';
import { playCoinNote } from '../../../audio/orchestra/setPieces';
import { barCues } from '../shop/barCues';
import type { NotchStep } from '../shop/shop.data';
import { NOTCH_NOTES } from './notch.data';
import { notchMidis } from './notchRules';
import { unlockSound } from './unlockSound';

/** The notch that has the old synthesised cue when no band plays. */
const CUE_STEP: NotchStep = 90;

/** Gives the bar's notches the band's voice; `heard` is told of each (and of each the band played). Returns what silences them again. */
export function voiceNotches(heard: (cue: string) => void = () => undefined): () => void {
  barCues.onNotch = (step) => {
    heard('notch');
    const score = audioOrchestra.activeScore();
    const notes = notchMidis(step, coinScale(score.tonic, score.mode));
    let played = false;
    audioOrchestra.cue((live, at) => {
      // Never queued on a context that is not running (it would hold the notes and play them at once later).
      if (live.ctx.state !== 'running') return;
      played = true;
      notes.forEach((midi, i) => {
        const s = at.step + i * NOTCH_NOTES.stepsApart;
        playCoinNote(
          live.conductor,
          live.ctx,
          live.graph,
          midi,
          s,
          live.conductor.timeOfStep(s, at.origin),
        );
      });
    });
    if (played) heard('notchBand');
    else if (step === CUE_STEP) unlockSound.cue();
  };
  return () => {
    barCues.onNotch = null;
  };
}
