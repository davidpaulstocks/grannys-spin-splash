/**
 * One 3D version of everything (docs/UNIFY3D_2026-12-30.md): a species wears one body in a world, and the loot, the
 * cage, the padlock and the chest are models too. The kill switch: false, or `?unify3d=0` where test links work, and
 * the paintings and the old second bodies are back.
 */

import { featureOn } from '../../systems/featureSwitch';

export const UNIFY3D_ON = true;
export const UNIFY3D_PARAM = 'unify3d';

let on: boolean | null = null;
/** Asked of every picture, every frame: read once. */
export const unify3dOn = (): boolean => (on ??= featureOn(UNIFY3D_PARAM, UNIFY3D_ON));
