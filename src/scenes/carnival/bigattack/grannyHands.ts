/** Where a big attack comes down: over Granny's hands, wherever she stands. */

import { view } from '../../../utils/view';
import { handsPoint } from '../ammo/ammoRules';
import type { BossHost } from '../bossHost.types';
import { activeJeopardy } from '../jeopardy/jeopardyRuntime';

export function grannyHands(h: BossHost): { x: number; y: number } {
  return handsPoint(activeJeopardy()?.grannyX() ?? h.aimPoint().x, view.bottom);
}
