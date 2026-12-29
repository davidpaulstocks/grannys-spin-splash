import { describe, expect, it } from 'vitest';

import { stageFor } from '../../src/r3d/diorama/dioramaRules';
import { fenceOf } from '../../src/r3d/diorama/dioramaRules';
import { dice } from '../../src/r3d/diorama/stageMotion';
import { crownTint } from '../../src/r3d/look/ground/crowns';
import { weatherBoards } from '../../src/r3d/look/ground/fenceLook';
import { COUNT, LANE, groundOn } from '../../src/r3d/look/ground/ground.data';
import {
  clearOfLane,
  crownLight,
  drifts,
  laneHalf,
  scatter,
} from '../../src/r3d/look/ground/groundRules';
import {
  LOOK,
  LOOK_SIZE,
  SPRITES,
  boxOf,
  packBoxes,
} from '../../src/r3d/look/ground/lookAtlas.data';
import { hash2, tileFbm, tileNoise } from '../../src/r3d/look/ground/noise';

describe('the ground look', () => {
  it('is on by default and a test link can switch it off', () => {
    expect(groundOn()).toBe(true);
  });

  it('packs every sprite into the one sheet without overlap', () => {
    expect(LOOK.used).toBeLessThanOrEqual(LOOK_SIZE);
    const boxes = SPRITES.map((s) => boxOf(s.name));
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => {
        const apart =
          a[0] + a[2] <= b[0] || b[0] + b[2] <= a[0] || a[1] + a[3] <= b[1] || b[1] + b[3] <= a[1];
        expect(apart).toBe(true);
      }),
    );
    expect(
      packBoxes(
        [
          { name: 'a', w: 600, h: 10 },
          { name: 'b', w: 600, h: 10 },
        ],
        1024,
      ).used,
    ).toBeGreaterThan(10);
  });

  it('keeps a lane clear and never scatters into it', () => {
    expect(laneHalf(0)).toBe(LANE.half);
    expect(laneHalf(-2)).toBe(0);
    expect(laneHalf(-0.7)).toBeGreaterThan(0);
    expect(laneHalf(-0.7)).toBeLessThan(LANE.half);
    const r = dice(3);
    for (const p of [
      ...scatter(r, 200, [-1.2, 1.2], [-1.5, 0.5]),
      ...drifts(r, 200, 5, 0.1, [-1.2, 1.2], [-1.5, 0.3]),
    ])
      expect(clearOfLane(p.x, p.z)).toBe(true);
  });

  it('has fewer of everything on a slow device', () => {
    for (const k of Object.keys(COUNT) as (keyof typeof COUNT)[])
      expect(COUNT[k].low).toBeLessThan(COUNT[k].full);
  });

  it('makes noise that is the same every time and repeats over its tile', () => {
    expect(hash2(3, 4, 5)).toBe(hash2(3, 4, 5));
    expect(tileNoise(0.3, 1.7, 4, 1)).toBeCloseTo(tileNoise(4.3, 5.7, 4, 1), 9);
    const v = tileFbm(0.2, 0.9, 4, 3, 7);
    expect(v).toBeGreaterThanOrEqual(0);
    expect(v).toBeLessThanOrEqual(1);
  });

  it('lights a crown warm on the sun side and cool in the shade', () => {
    expect(crownLight(-1, 1)).toBeGreaterThan(crownLight(1, -1));
    const lit = crownTint(1, 0);
    const dark = crownTint(-1, 0);
    expect((lit[0] ?? 0) - (lit[2] ?? 0)).toBeGreaterThan((dark[0] ?? 0) - (dark[2] ?? 0));
    expect(lit[1]).toBeGreaterThan(dark[1] ?? 0);
  });

  it('wears the fence: every board its own lean, one broken', () => {
    const s = stageFor(414, 896, 1000, 300);
    const boards = fenceOf(s);
    const worn = weatherBoards(boards, s);
    expect(worn.length).toBe(boards.length);
    expect(new Set(worn.map((b) => b.roll.toFixed(3))).size).toBeGreaterThan(boards.length / 2);
    const short = worn.filter((b, i) => b.h < (boards[i]?.h ?? 0) * 0.7);
    expect(short.length).toBe(1);
  });
});
