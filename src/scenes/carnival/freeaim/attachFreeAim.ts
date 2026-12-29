/** Tells free aim which input is aiming (called once from the depth-firing hook, before its place check, so every place gets it). */

import type { CarnivalFire } from '../CarnivalFire';
import { inputNow } from './freeaimRules';

/** Reads the fire's touch flag and the scheme's variant while the scene lives; a mouse again on shutdown. */
export function attachFreeAim(
  fire: CarnivalFire | undefined,
  shutdown: (f: () => void) => void,
): void {
  if (!fire) return;
  inputNow.touch = () => fire.touch;
  inputNow.stick = () => fire.scheme.variant === 'stick';
  shutdown(() => {
    inputNow.touch = () => false;
    inputNow.stick = () => false;
  });
}
