/** Plays one of the phase-2 payloads' sounds (`paySounds.data.ts`) through the ammo's synth, panned toward where it happens. */

import { view } from '../../../../utils/view';
import { playRecipe } from '../../ammo/ammoSound';
import { PAY_SOUND, type PaySoundId } from './paySounds.data';

/** How far toward a side a sound at the screen's edge is panned (-1 to 1 would be hard left or right). */
const PAN_REACH = 0.6;

/** Plays sound `id` for something happening at screen x `x`. */
export function playPaySound(id: PaySoundId, x: number): void {
  const half = Math.max(1, view.width / 2);
  const pan = Math.max(-1, Math.min(1, (x - view.centreX) / half)) * PAN_REACH;
  playRecipe(PAY_SOUND[id], 1, pan);
}
