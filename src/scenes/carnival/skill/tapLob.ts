/** A press that never became a pull: a quick lob to where it was, once the pouch has refilled (a drag-back is the strong throw). */

import type { CarnivalFire } from '../CarnivalFire';
import { LOB } from './shotRules';

export function tapLob(fire: CarnivalFire, x: number, y: number, touch: boolean): void {
  fire.reload.request(() => {
    fire.aimAt(x, y, touch);
    fire.fireNow(fire.reload.now(), LOB);
  });
}
