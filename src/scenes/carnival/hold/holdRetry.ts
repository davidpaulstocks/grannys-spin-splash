/** What the free retry costs with HOLD on: the place begins again from its first wave (hearts full, the gold, launcher and level kept). */

import { showScreenCover } from '../../../utils/screenCover';
import { stopPlay } from '../../show/showState';
import type { JeopardyHost } from '../jeopardy/jeopardyHost';
import { stepPace } from './holdRules';
import { holdOn, holdPace, setHoldPace, setPlaceRestarted } from './holdState';

/** Called by the jeopardy once its own retry has filled the hearts: restarts the place, unless a boss is out (that retry stays as it was). */
export function holdRetry(h: JeopardyHost): void {
  if (!holdOn() || h.boss()) return;
  setHoldPace(stepPace(holdPace(), 'restart'));
  setPlaceRestarted(true);
  stopPlay(h.state);
  showScreenCover();
  h.scene.scene.restart({ placeId: h.placeId, gold: h.state.gold });
}
