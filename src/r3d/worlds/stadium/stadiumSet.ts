/** The Stadium's stage put together, farthest first: the sky, the pitch and its lines, the lamp towers and the screen, the stands, the boards, the goal and what lies about (fetched with the place: `stadiumStage.ts`). */

import type { BufferGeometry } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { drawSet, drawSetProp, standing, type PropSetData } from '../propSet';
import { bakeGrass, bakeSheet, bakeSky, SKY_PX } from './stadiumBake';
import { fenceZ } from './stadiumKit';
import { stadiumLife } from './stadiumLife';
import { boards, goal, lines } from './stadiumPitch';
import { stands } from './stadiumStands';
import { BOXES, PITCH, SHEET, THINGS_TALL, THINGS_WIDE, TOWERS } from './stadium.data';

const SET: PropSetData = {
  boxes: BOXES,
  size: SHEET,
  flat: new Set<string>(),
  hangers: new Set<string>(['bunting']),
};

/** The whole still stage. `full` false leaves out the extras. */
export function stadiumGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  const pick = (v: { readonly tall: number; readonly wide: number }): number =>
    s.tall ? v.tall : v.wide;
  sky(b, s, { box: { x: 0, y: 0, w: SKY_PX, h: SKY_PX }, px: SKY_PX });
  lawn(b, s, { far: { tall: fenceZ(s) - 0.6, wide: fenceZ(s) - 0.6 }, tile: PITCH.tile });
  lines(b, s);
  for (const d of [-1, 1])
    drawSetProp(
      SET,
      b,
      s,
      standing(s, {
        prop: 'pylon',
        x: d * pick(TOWERS.x),
        z: TOWERS.z,
        h: pick(TOWERS.h),
        flip: d > 0,
      }),
    );
  const t = TOWERS.screen;
  drawSetProp(
    SET,
    b,
    s,
    standing(s, { prop: 'screen', x: 0, z: t.z, h: pick(t.h), lift: pick(t.lift) }),
  );
  stands(b, s, full);
  boards(b, s);
  goal(b, s);
  const things = (s.tall ? THINGS_TALL : THINGS_WIDE)
    .filter((p) => full || !p.extra)
    .map((p) => standing(s, p));
  drawSet(SET, b, s, things, -9 * s.d);
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function stadiumArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return {
    flats: new Map(),
    atlas: bakeSky(k),
    grass: bakeGrass(k),
    props: bakeSheet(k),
    look: null,
  };
}

export { stadiumLife };
