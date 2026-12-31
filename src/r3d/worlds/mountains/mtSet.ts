/** The Mountains' stage put together, farthest first: the sky, the blue range, the peaks, the forest in the valley, the meadow with its rim, stream and path, the cable car's line, and what stands on the grass (fetched with the place: `mountainsStage.ts`). */

import type { BufferGeometry } from 'three';

import { seenAt, standAt, type Stage } from '../../diorama/dioramaRules';
import type { StageArt } from '../../diorama/stageArt';
import { Builder, hazeAt } from '../../diorama/stageBuilder';
import { lawn, sky } from '../../diorama/stageGround';
import { drawSetProp, setShadow, standing, type PropSetData } from '../propSet';
import { bakeMeadow, bakeSheet, bakeSky, SKY_PX } from './mtBake';
import {
  BOXES,
  BUNTING,
  CABLE,
  HOUSES,
  LINES,
  MEADOW,
  PATH,
  SHEET,
  STREAM,
  THINGS_TALL,
  THINGS_WIDE,
} from './mountains.data';
import { house } from './mtHouse';
import { across, pick, plain, ribbon, type P3 } from './mtKit';
import { peaks } from './mtPeaks';
import { hang } from './mtRules';

const SET: PropSetData = {
  boxes: BOXES,
  size: SHEET,
  flat: new Set<string>(),
  hangers: new Set<string>(),
};

/** A point of the cable car's rope: `t` 0 at the left pylon, 1 at the right; it runs on past both. */
export function ropeAt(s: Stage, t: number): P3 {
  const [a, b] = CABLE.posts.map((p) =>
    standAt(s, { x: pick(s, p.x), z: CABLE.z, h: pick(s, p.h) }),
  ) as [ReturnType<typeof standAt>, ReturnType<typeof standAt>];
  const [ya, yb] = [a.y + a.h * 0.955, b.y + b.h * 0.955];
  const drop = t < 0 || t > 1 ? 0 : hang(t) * CABLE.sag * a.h;
  return [a.x + (b.x - a.x) * t, ya + (yb - ya) * t - drop, a.z];
}

/** A rope drawn through points, `thick` px wide. */
function rope(
  b: Builder,
  pts: readonly P3[],
  thick: number,
  rgb: readonly number[],
  haze: number,
): void {
  for (let i = 1; i < pts.length; i++) {
    const [p, q] = [pts[i - 1], pts[i]];
    if (p && q)
      plain(
        b,
        [
          [p[0], p[1] + thick, p[2]],
          [q[0], q[1] + thick, q[2]],
          [q[0], q[1] - thick, q[2]],
          [p[0], p[1] - thick, p[2]],
        ],
        rgb,
        haze,
      );
  }
}

/** The valley's own green, behind the forest: no sky shows between the trees and the peaks' feet. */
function valley(b: Builder, s: Stage): void {
  const { z, up, rgb } = LINES.valley;
  const [w, h] = [
    (s.width / 2 / seenAt(z)) * 1.3 + s.d * 0.4,
    (pick(s, up) * s.height) / seenAt(z),
  ];
  const [top, low] = [s.floorY + h, s.floorY - s.d * 0.4];
  plain(
    b,
    [
      [-w, top, z * s.d],
      [w, top, z * s.d],
      [w, low, z * s.d],
      [-w, low, z * s.d],
    ],
    rgb,
    0.24,
  );
}

function cable(b: Builder, s: Stage): void {
  const pts = [...Array(CABLE.steps + 5).keys()].map((i) => ropeAt(s, (i - 2) / CABLE.steps));
  const haze = hazeAt(s, CABLE.z) * 0.5;
  for (const p of CABLE.posts)
    drawSetProp(
      SET,
      b,
      s,
      standing(s, { prop: 'pylon', x: pick(s, p.x), z: CABLE.z, h: pick(s, p.h) }),
    );
  rope(b, pts, (CABLE.thick * s.height) / 0.6, CABLE.rope, haze);
}

/** The bunting's string and its flags, and the pole at its far end. */
function bunting(b: Builder, s: Stage, full: boolean): void {
  const B = BUNTING;
  const [from, to] = [pick(s, B.from), pick(s, B.to)];
  /** `up` over the ground, as a share of the view's height. */
  const at = (x: number, up: number): P3 => {
    const p = standAt(s, { x, z: B.z, h: up });
    return [p.x, p.y + p.h, p.z];
  };
  const p = at(to[0] ?? 0, to[1] ?? 0);
  const w = s.height * 0.004;
  plain(
    b,
    [
      [p[0] - w, p[1] + w * 2, p[2]],
      [p[0] + w, p[1] + w * 2, p[2]],
      [p[0] + w, s.floorY, p[2]],
      [p[0] - w, s.floorY, p[2]],
    ],
    [0.72, 0.46, 0.32],
    0.05,
  );
  const line = (t: number): P3 =>
    at(
      (from[0] ?? 0) + ((to[0] ?? 0) - (from[0] ?? 0)) * t,
      (from[1] ?? 0) + ((to[1] ?? 0) - (from[1] ?? 0)) * t - hang(t) * B.sag,
    );
  rope(
    b,
    [...Array(17).keys()].map((i) => line(i / 16)),
    s.height * 0.0016,
    B.rope,
    0.04,
  );
  const n = full ? B.flags.full : B.flags.low;
  for (let i = 0; i < n; i++) {
    const q = line((i + 0.7) / (n + 0.4));
    const h = standAt(s, { x: 0, z: B.z, h: pick(s, B.size) }).h;
    const f = standing(s, {
      prop: i % 2 ? 'flag_a' : 'flag_b',
      x: 0,
      z: B.z,
      h: pick(s, B.size),
      sway: 0.7,
    });
    drawSetProp({ ...SET, hangers: new Set(['flag_a', 'flag_b']) }, b, s, {
      ...f,
      x: q[0],
      y: q[1] - h,
      z: q[2],
    });
  }
}

/** The whole still stage. `full` false leaves out the extras. */
export function mountainsGeometry(s: Stage, full: boolean): BufferGeometry {
  const b = new Builder();
  sky(b, s, { box: { x: 0, y: 0, w: SKY_PX, h: SKY_PX }, px: SKY_PX });
  across(b, s, 'range', LINES.range.z, pick(s, LINES.range.h), 0.24, LINES.range.drop);
  valley(b, s);
  peaks(b, s, full);
  across(b, s, 'forest', LINES.forest.z, pick(s, LINES.forest.h), 0.2, LINES.forest.drop);
  cable(b, s);
  across(b, s, 'rim', LINES.rim.z, pick(s, LINES.rim.h), 0.08, LINES.rim.drop);
  lawn(b, s, { far: { tall: MEADOW.far, wide: MEADOW.far }, tile: MEADOW.tile });
  const [path, stream] = [pick(s, PATH), pick(s, STREAM)];
  ribbon(b, s, path, PATH.steps, () => 1.35, 0.4, PATH.edge, 0.8);
  ribbon(b, s, path, PATH.steps, () => 1, 0.5, PATH.earth);
  const N = STREAM.steps;
  ribbon(b, s, stream, N, (i, side) => 1.34 + 0.12 * Math.sin(i * 1.9 + side), 0.6, STREAM.bank);
  ribbon(b, s, stream, N, () => 1, 0.7, STREAM.deep);
  ribbon(b, s, stream, N, (i) => 0.42 + 0.16 * Math.sin(i * 1.3), 0.8, STREAM.pale, 0.9, -0.16);
  ribbon(b, s, stream, N, (i) => (i % 5 < 3 ? 0.07 : 0.02), 0.9, STREAM.foam, 0.95, 0.5);
  ribbon(b, s, stream, N, (i) => (i % 7 < 4 ? 0.06 : 0.02), 0.9, STREAM.foam, 0.9, -0.62);
  // Everything that stands, from the rim to the eye.
  const all: { z: number; draw: () => void }[] = Object.values(HOUSES).map((h) => ({
    z: h.z,
    draw: () => house(b, s, h),
  }));
  for (const p of pick(s, { tall: THINGS_TALL, wide: THINGS_WIDE }))
    if (full || !p.extra) {
      const at = standing(s, p);
      all.push({
        z: p.z,
        draw: () => {
          setShadow(SET, b, s, at);
          drawSetProp(SET, b, s, at);
        },
      });
    }
  all.push({ z: BUNTING.z, draw: () => bunting(b, s, full) });
  for (const one of all.sort((p, q) => p.z - q.z)) one.draw();
  return b.done();
}

/** Bakes the three pictures (nothing is downloaded). */
export async function mountainsArt(): Promise<StageArt> {
  // The config is fetched here, not at import, so the stage tables stay free of the game engine.
  const { LOW_POWER } = await import('../../../config');
  const k = LOW_POWER ? 0.7 : 1;
  return {
    flats: new Map(),
    atlas: bakeSky(k),
    grass: bakeMeadow(k),
    props: bakeSheet(k),
    look: null,
  };
}
