/** The Disco's stage and its row in `worlds/placeStages.ts`: the curtain, the dance floor, the wall of speakers, the props and the coloured beams of the rig, as one geometry (farthest first) through the Garden's own builder and material. */

import type { BufferGeometry } from 'three';

import { EYE, FLOOR } from '../../diorama/diorama.data';
import { pastView, seenAt, seenY, standAt, type Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder } from '../../diorama/stageBuilder';
import { lawn } from '../../diorama/stageGround';
import { KIND } from '../../diorama/stageMaterial';
import type { PlaceStage } from '../placeStages';
import { drawSet, standing, type PropSetData, type SetStanding } from '../propSet';
import { bakeCurtain, bakeDanceFloor, bakeDiscoAtlas } from './discoBake';
import { discoLife } from './discoLife';
import {
  DISCO_AIR,
  DISCO_BEAMS,
  DISCO_BOXES,
  DISCO_FLAT,
  DISCO_FLOOR,
  DISCO_HANGERS,
  DISCO_SIZE,
  DISCO_STACKS,
  DISCO_TALL,
  DISCO_WALL,
  DISCO_WIDE,
} from './disco.data';

const DISCO_PROPS: PropSetData = { boxes: DISCO_BOXES, size: DISCO_SIZE, flat: DISCO_FLAT, hangers: DISCO_HANGERS };

/** The curtain, from beyond the top to below the floor, and the lit skirting at its foot. */
function curtain(b: Builder, s: Stage): void {
  const z = DISCO_WALL.z;
  const k = seenAt(z);
  const w = s.width / 2 / k + s.d * pastView(z, 0.3);
  const top = s.eyeY + (s.height / 2 - s.eyeY) / k + s.d * 0.1;
  const low = s.floorY - s.d * 0.4;
  const foot = s.floorY + (s.height * 0.035) / k;
  const tile = s.height * 1.7;
  const p = (x: number, y: number, v: number, lit: number): number =>
    b.point([x, y, z * s.d], x / tile, v, [lit, lit, lit], 1, KIND.paint, 0, -1);
  b.quad(p(-w, top, 0.01, 1.05), p(w, top, 0.01, 1.05), p(w, foot, 0.8, 1.45), p(-w, foot, 0.8, 1.45));
  b.quad(p(-w, foot, 0.81, 1.2), p(w, foot, 0.81, 1.2), p(w, low, 0.99, 1), p(-w, low, 0.99, 1));
}

/** The wall of speakers that stands where the Garden's fence does. */
function stacks(s: Stage): SetStanding[] {
  const z = s.tall ? FLOOR.fence.tall : FLOOR.fence.wide;
  const base = standAt(s, { x: 0, z, h: s.tall ? DISCO_STACKS.tall : DISCO_STACKS.wide });
  const [, , bw, bh] = DISCO_BOXES.stack_a;
  const half = s.width / 2 / seenAt(z) + s.d * EYE.swayX * Math.max(1.3, -z * 1.05);
  const step = base.h * (bw / bh) * 0.92;
  const n = Math.ceil(half / step);
  const of = <T>(list: readonly T[], j: number): T => list[j % list.length] as T;
  return [...Array(2 * n + 1).keys()].map((j) => ({
    prop: of(DISCO_STACKS.parts, j),
    x: (j - n) * step,
    y: base.y,
    z: base.z,
    h: base.h * of(DISCO_STACKS.heights, j),
    flip: j % 3 === 1,
    lit: of(DISCO_STACKS.lights, j),
    sway: 0,
  }));
}

/** The rig's coloured beams, from the lamps on the truss down to the floor. */
function beams(b: Builder, s: Stage): void {
  DISCO_BEAMS.forEach((r, i) => {
    const k = seenAt(r.z);
    const z = r.z * s.d;
    const half = s.width / 2 / k;
    const w = (r.w * s.width) / 2 / k;
    // As high as the truss is seen, whatever the beam's own depth.
    const top = s.eyeY + (seenY(s, s.floorY, r.z) + s.height * (s.tall ? 0.42 : 0.52) - s.eyeY) / k;
    const p = (x: number, y: number, u: number, v: number): number =>
      b.point([x, y, z], u, v, r.rgb, r.a, KIND.ray, 0, 0, i * 1.7);
    for (const e of [-1, 1])
      b.quad(
        p(r.from * half + e * w * 0.12, top, e, 1),
        p(r.from * half, top, 0, 1),
        p(r.to * half, s.floorY, 0, 0.16),
        p(r.to * half + e * w, s.floorY, e, 0.16),
      );
  });
}

/** The whole still stage. `full` false leaves out the extra props. */
export function discoGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  const props = (s.tall ? DISCO_TALL : DISCO_WIDE).filter((p) => full || !p.extra).map((p) => standing(s, p));
  const wall = stacks(s);
  curtain(b, s);
  lawn(b, s, { far: { tall: FLOOR.fence.tall - 0.9, wide: FLOOR.fence.wide - 0.9 }, tile: DISCO_FLOOR.ground });
  drawSet(DISCO_PROPS, b, s, [...props, ...wall], wall[0]?.z ?? 0);
  beams(b, s);
  return b.done();
}

/** Bakes the room's three pictures and hands the stage its own rules. */
async function discoArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return { flats: new Map(), atlas: bakeCurtain(k), grass: bakeDanceFloor(k), props: bakeDiscoAtlas(k), look: null };
}

export const DISCO_STAGE: PlaceStage = {
  id: 'disco',
  art: discoArt,
  geometry: discoGeometry,
  air: DISCO_AIR,
  life: discoLife,
};
