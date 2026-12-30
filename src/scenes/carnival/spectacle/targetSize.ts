/** A target's size on the wall, px: its table size for the view, made bigger in the lively Garden. */

import { view } from '../../../utils/view';
import { PORTRAIT_SIZE_SCALE } from '../carnival.data';
import type { TargetDef } from '../targets.data';
import { spectacleSize } from './spectacleRules';

export const targetSize = (def: TargetDef): number =>
  spectacleSize(def.size * (view.portrait ? PORTRAIT_SIZE_SCALE : 1), view.portrait, def);
