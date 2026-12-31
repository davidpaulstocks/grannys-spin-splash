/** Puts each package's part into the seam. Each part's file belongs to its package; this one need not change. */

import { returnsPart } from './parts/d1Returns';
import { windowPart } from './parts/d2Window';
import { shieldPart } from './parts/d3Shield';
import { lungePart } from './parts/d4Lunge';
import { juicePart } from './parts/d6Juice';
import { dressingPart } from './parts/d7Dressing';
import { duelSeam } from './duelSeam';

Object.assign(duelSeam, {
  returns: returnsPart,
  window: windowPart,
  shield: shieldPart,
  lunge: lungePart,
  juice: juicePart,
  dressing: dressingPart,
});
