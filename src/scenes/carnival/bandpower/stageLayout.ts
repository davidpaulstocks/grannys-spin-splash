/** Where the band stands in play (pure, unit-tested): a row left of the launcher, the first nearest Granny, below the play line. */

import { STAGE } from './bandpower.data';

export interface StageView {
  readonly left: number;
  readonly centreX: number;
  readonly bottom: number;
  readonly portrait: boolean;
}

export interface StageSpot {
  /** The musician's feet. */
  readonly x: number;
  readonly y: number;
  readonly height: number;
}

/** The feet of `count` musicians: nearest the launcher first, stepping left, the middle one a touch further back. */
export function stageSpots(count: number, v: StageView): StageSpot[] {
  const k = v.portrait ? 'portrait' : 'landscape';
  const L = STAGE[k];
  const out: StageSpot[] = [];
  const firstX = v.centreX - STAGE.launcherClear[k];
  for (let i = 0; i < count; i++) {
    // Upright there is room for two abreast: the third stands behind, between them, a touch smaller.
    const behind = v.portrait && i === 2;
    const x = behind ? firstX - L.gap / 2 : Math.max(v.left + L.side, firstX - i * L.gap);
    // Sideways the one in the middle stands a little further back: a band, not a queue.
    const back = behind ? 5 : !v.portrait && i === 1 ? 1 : 0;
    out.push({
      x,
      y: v.bottom - L.feetFromBottom - back * 14,
      height: L.height * (1 - back * 0.03),
    });
  }
  return out;
}
