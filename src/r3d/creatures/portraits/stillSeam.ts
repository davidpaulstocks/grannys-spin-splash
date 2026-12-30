/** Where the scenes ask for a creature's still without knowing the stage: the stage says who answers while it has bodies up. */

import type { CarnivalTarget } from '../../../scenes/carnival/CarnivalTarget';

/** One pose of a still: its picture, and the frame cut close round the creature (`frame`) or the whole square it stands in (`whole`). */
export interface Still {
  readonly key: string;
  readonly frame: string;
  readonly whole: string;
}
export type StillPose = 'still' | 'splat';

/** `none`: it has no 3D model here, its painting is what it is. `late`: it has one, and its still is not taken yet. */
export type StillAnswer = Still | 'none' | 'late';

export interface StillSource {
  of(t: CarnivalTarget, pose: StillPose): StillAnswer;
  ofPicture(key: string, pose: StillPose): StillAnswer;
}

let source: StillSource | null = null;

export function setStills(s: StillSource): void {
  source = s;
}

/** `s` leaves; a newer one is left alone. */
export function dropStills(s: StillSource): void {
  if (source === s) source = null;
}

/** The still of a creature on the field. */
export const stillOf = (t: CarnivalTarget, pose: StillPose): StillAnswer =>
  source?.of(t, pose) ?? 'none';

/** The still of whoever a painted picture stands for in this place. */
export const stillOfPicture = (key: string, pose: StillPose): StillAnswer =>
  source?.ofPicture(key, pose) ?? 'none';

/** A still to gild: only of a creature with a skeleton (a plain model turns to gold itself, `pictures.readKey`). */
export const toGild = (s: StillAnswer): Still | null =>
  typeof s !== 'string' && s.key.includes('_rig:') ? s : null;
