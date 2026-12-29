/** A bomb that landed wide: it reads differently from a hit (a pale ring, a cold splash and a small "Whoosh!", no red, no heart). */

import type { CarnivalFx } from '../CarnivalFx';
import { COLOUR } from '../../../utils/colour';

export function nearMiss(fx: CarnivalFx, x: number, y: number): void {
  fx.splash(x, y, 8, 1, 0xff8a3d);
  fx.ring(x, y, 1.2, COLOUR.cloud);
  fx.float(x, y - 40, 'Whoosh!', '#F5F2E8');
}

export { infoOr } from './hitSources';
export type { HitInfo } from './hitSources';
