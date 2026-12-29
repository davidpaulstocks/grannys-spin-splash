/** The instant retry's other half: hearts are back already, so the wall is swept, the same wave starts again and a small word says so. */

import { audioOrchestra } from '../../../../audio/AudioOrchestra';
import { stepPace } from '../../hold/holdRules';
import { holdOn, holdPace, setHoldPace } from '../../hold/holdState';
import { playBottom } from '../../playArea';
import { sweepField } from '../../sceneParts';
import type { TargetField } from '../../TargetField';
import { WaveFlow } from '../../waves/WaveFlow';
import type { JeopardyHost } from '../jeopardyHost';
import { INSTANT } from './instant.data';
import { againSetup, instantRetry } from './instantRules';

/** The scene's director as this reaches it (the class is at its size limit). */
interface Parts {
  _field: TargetField;
  _director: { phase: string; _flow: WaveFlow };
}

/** False when the card's own retry should run instead. */
export function waveAgain(h: JeopardyHost, kos: number): boolean {
  if (!instantRetry(kos)) return false;
  const s = h.scene as unknown as Parts;
  let again = !!h.boss();
  if (!again) {
    sweepField(s._field, h.fire);
    const d = s._director;
    if (d.phase === 'waves' && d._flow.phase === 'run') {
      const flow = new WaveFlow(againSetup(d._flow.setup));
      // Its opening beats are swallowed: no second banner, and the wave is not counted twice.
      (flow as unknown as { _events: unknown[] })._events = [];
      d._flow = flow;
      again = true;
    }
    if (holdOn()) setHoldPace(stepPace(holdPace(), 'restart'));
  }
  audioOrchestra.accent('refill');
  // Knocked out as the wave was being won: play goes on, there is nothing to say again.
  if (!again) return true;
  const x = h.rig()?.floor().x ?? h.scene.cameras.main.midPoint.x;
  // Straight to the stage: the simple screen's rule (`keepWord`) lets only numbers through `fx.float`.
  h.fx.words.float(x, playBottom() - INSTANT.liftPx, INSTANT.word, INSTANT.colour, true);
  return true;
}
