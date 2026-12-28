import { readFileSync } from 'node:fs';
import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import {
  ACTORS,
  ATLAS_PX,
  FLOOR,
  PARTS,
  SKY_BOX,
  TALL,
  WIDE,
} from '../../src/r3d/diorama/diorama.data';
import { dioramaAsked, dioramaWanted } from '../../src/r3d/diorama/dioramaFlag';
import {
  actorSize,
  dropFor,
  eyeSlide,
  fenceOf,
  seenAt,
  seenY,
  stageFor,
  standAt,
} from '../../src/r3d/diorama/dioramaRules';
import { aimStage } from '../../src/r3d/diorama/stageLens';
import { MID, eyeDistance, onScreen, type CamView } from '../../src/r3d/project';

const VIEWS = [
  [720, 1558],
  [1280, 720],
  [1560, 720],
  [1040, 1280],
] as const;
const stage = ([w, h]: readonly [number, number]) =>
  stageFor(w, h, eyeDistance(h), h / 2 - h * (h > w ? 0.6 : 0.68));

describe('the diorama flag', () => {
  it('needs the link, a test build and the switch', () => {
    expect(dioramaAsked('?diorama=1', true, true)).toBe(true);
    expect(dioramaAsked('?diorama=1', false, true)).toBe(false);
    expect(dioramaAsked('?diorama=1', true, false)).toBe(false);
    expect(dioramaAsked('?verb=carnival', true, true)).toBe(false);
  });

  it('is the Garden only', () => {
    expect(dioramaWanted('garden', true)).toBe(true);
    expect(dioramaWanted('kitchen', true)).toBe(false);
    expect(dioramaWanted('garden', false)).toBe(false);
  });
});

describe("the stage's lens", () => {
  it('shows the play plane on the very pixels Phaser does, wherever the eye has slid', () => {
    for (const size of VIEWS) {
      const s = stage(size);
      const views: CamView[] = [
        { midX: MID.x, midY: MID.y, zoom: 1, roll: 0 },
        { midX: MID.x + 12, midY: MID.y - 9, zoom: 1.04, roll: 0.026 },
      ];
      for (const v of views)
        for (const slide of [
          { x: 0, y: 0 },
          { x: -0.07, y: 0.03 },
        ])
          for (const p of [MID, { x: MID.x - 300, y: MID.y + 210 }]) {
            const cam = new PerspectiveCamera();
            aimStage(cam, s, v, 0.05, slide);
            const got = new Vector3(p.x - MID.x, MID.y - p.y, 0)
              .applyMatrix4(cam.matrixWorldInverse)
              .applyMatrix4(cam.projectionMatrix);
            const want = onScreen(p, v);
            expect((got.x * s.width) / 2).toBeCloseTo(want.x, 2);
            expect((-got.y * s.height) / 2).toBeCloseTo(want.y, 2);
          }
    }
  });
});

describe('the stage', () => {
  it('has its lawn at the play line and its fence behind the play plane, inside the view', () => {
    for (const size of VIEWS) {
      const s = stage(size);
      const z = s.tall ? FLOOR.fence.tall : FLOOR.fence.wide;
      const foot = seenY(s, s.floorY, z);
      expect(foot).toBeGreaterThan(s.floorY);
      expect(foot).toBeLessThan(s.height * 0.2);
    }
  });

  it('has boards from beyond one side to beyond the other, however far the eye slides', () => {
    for (const size of VIEWS) {
      const s = stage(size);
      const boards = fenceOf(s);
      const z = (boards[0]?.z ?? 0) / s.d;
      const reach = s.width / 2 / seenAt(z) + s.d * eyeSlide(1, 0, 2.75).x * -z;
      expect(Math.min(...boards.map((b) => b.x))).toBeLessThan(-reach);
      expect(Math.max(...boards.map((b) => b.x))).toBeGreaterThan(reach);
      expect(boards.length).toBeLessThan(60);
    }
  });

  it('stands every flat at the size it was asked to show at', () => {
    const s = stage(VIEWS[0]);
    for (const p of [...TALL, ...WIDE]) {
      expect(PARTS).toContain(p.part);
      expect(p.z).toBeLessThan(1);
      const at = standAt(s, p);
      expect(at.h * seenAt(p.z)).toBeCloseTo(p.h * s.height, 5);
    }
  });

  it('numbers its flats, and finds its sky, as the packed art has them', () => {
    const cuts = JSON.parse(readFileSync('tools/r3d/diorama/garden_cuts.json', 'utf8')) as {
      atlas: number;
      cuts: Record<string, { box: number[]; loops: unknown[] }>;
    };
    const names = Object.keys(cuts.cuts).filter((n) => cuts.cuts[n]?.loops.length);
    expect([...PARTS]).toEqual(names.sort());
    expect(cuts.atlas).toBe(ATLAS_PX);
    expect(Object.values(SKY_BOX)).toEqual(cuts.cuts.sky?.box);
  });
});

describe('creatures on the stage', () => {
  it('drop a shadow only near the lawn, tightest on it', () => {
    const on = dropFor(100, 0, 800);
    const over = dropFor(100, 60, 800);
    expect(on.dark).toBe(ACTORS.dark);
    expect(over.dark).toBeLessThan(on.dark);
    expect(over.halfW).toBeGreaterThan(on.halfW);
    expect(dropFor(100, 800 * ACTORS.fadeBy, 800).dark).toBe(0);
  });

  it('grow toward the play line', () => {
    expect(actorSize(0)).toBeCloseTo(ACTORS.far);
    expect(actorSize(1)).toBeCloseTo(ACTORS.near);
    expect(actorSize(0.5)).toBeGreaterThan(actorSize(0.4));
  });
});
