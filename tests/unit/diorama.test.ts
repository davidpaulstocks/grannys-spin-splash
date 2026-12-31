import { floorSize } from '../../src/scenes/carnival/farvisible/farVisibleRules';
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
  type Stage,
} from '../../src/r3d/diorama/dioramaRules';
import { BEATS, MAX_HIDDEN_MS } from '../../src/r3d/diorama/occluder.data';
import {
  actPose,
  coveredShare,
  coversFor,
  duckBehind,
  emergeFrom,
  isHidden,
  vanishBehind,
  type Cover,
} from '../../src/r3d/diorama/occluderRules';
import { aimStage } from '../../src/r3d/diorama/stageLens';
import {
  isCovered,
  pullX,
  pullY,
  setHide,
} from '../../src/scenes/carnival/launchers/payloads/creatureHold';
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

  it('is the Garden and the places with a stage row only', () => {
    expect(dioramaWanted('garden', true)).toBe(true);
    expect(dioramaWanted('kitchen', true)).toBe(true);
    expect(dioramaWanted('mountains', true)).toBe(false);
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
      expect(foot).toBeLessThan(s.height * 0.3);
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
    // The far end is kept at least `FAR_VISIBLE.minSize` (farVisible.test.ts); the rest still grows.
    expect(actorSize(0)).toBeCloseTo(floorSize(ACTORS.far));
    expect(actorSize(1)).toBeCloseTo(ACTORS.near);
    expect(actorSize(0.9)).toBeGreaterThan(actorSize(0.5));
  });
});

describe("the diorama's cover", () => {
  const eyeAt = (s: Stage, x = 0) => ({ x: x * s.d, y: s.eyeY, z: s.d });
  const all = VIEWS.map((v) => stage(v));

  it('stands on the lawn inside the view, one on each side, and slides less than the fence as the eye does', () => {
    for (const s of all) {
      const rest = coversFor(s, eyeAt(s), false);
      expect(rest.map((c) => Math.sign(c.x))).toEqual([-1, 1]);
      const slid = coversFor(s, eyeAt(s, 0.07), false);
      rest.forEach((c, i) => {
        expect(Math.abs(c.x)).toBeLessThan(s.width / 2);
        expect(c.footY).toBeGreaterThan(-s.floorY - 1);
        expect(c.footY).toBeLessThan(-s.floorY + s.height * 0.05);
        const moved = Math.abs((slid[i]?.x ?? 0) - c.x);
        expect(moved).toBeGreaterThan(0);
        expect(moved).toBeLessThan(0.07 * s.d * 0.1);
      });
    }
  });

  it('hides a creature only when its middle and most of it are behind the leaves', () => {
    const c = coversFor(all[0] as Stage, eyeAt(all[0] as Stage), false)[0] as Cover;
    expect(isHidden(c, c.x, c.y, 40)).toBe(true);
    expect(coveredShare(c, c.x, c.y - c.ry * 3, 40)).toBe(0);
    expect(isHidden(c, c.x, c.y - c.ry * 1.05, 40)).toBe(false);
    expect(isHidden(c, c.x + c.rx * 0.97, c.y, 60)).toBe(false);
  });

  it('never keeps one out of reach longer than allowed, and gives it back to its own path', () => {
    for (const s of all)
      for (const c of coversFor(s, eyeAt(s), false))
        for (const kind of ['emerge', 'duck', 'vanish'] as const)
          for (const order of [0, BEATS.groupMax - 1, 40]) {
            const own = { x: 10, y: -60 };
            let hidden = 0;
            let ms = 0;
            let p = actPose(kind, order, 0, own, c, 90);
            for (; !p.done && ms < 5000; ms += 10) {
              p = actPose(kind, order, ms, own, c, 90);
              if (isHidden(c, p.x, p.y, 45)) hidden += 10;
            }
            expect(p.done).toBe(true);
            expect(hidden).toBeLessThan(MAX_HIDDEN_MS);
            if (kind === 'vanish') continue;
            expect(p.x).toBeCloseTo(own.x);
            expect(p.y).toBeCloseTo(own.y);
          }
  });

  it('starts a duck where the creature is, with no jump', () => {
    const s = all[0] as Stage;
    const c = coversFor(s, eyeAt(s), false)[1] as Cover;
    const own = { x: 40, y: -90 };
    expect(actPose('duck', 0, 0, own, c, 90)).toMatchObject(own);
  });

  it('is offered to movers that suit it, near enough, and in the open', () => {
    const s = all[0] as Stage;
    const covers = coversFor(s, eyeAt(s), false);
    const tree = covers[1] as Cover;
    // In the open, a little way from the leaves, heading for them.
    const m = {
      x: tree.x - tree.rx - 70,
      y: tree.y,
      behaviour: 'bounce',
      vx: 300,
      size: 90,
      entered: true,
    };
    expect(emergeFrom(covers, m, s.width)?.id).toBe('tree');
    expect(emergeFrom(covers, { ...m, behaviour: 'hover' }, s.width)).toBeNull();
    expect(vanishBehind(covers, m, s.width)?.id).toBe('tree');
    // Heading the other way, already behind it, or with a long way still to go.
    expect(vanishBehind(covers, { ...m, vx: -300 }, s.width)).toBeNull();
    expect(vanishBehind(covers, { ...m, x: tree.x - 20 }, s.width)).toBeNull();
    expect(vanishBehind(covers, { ...m, vx: 60 }, s.width)).toBeNull();
    expect(duckBehind(covers, { ...m, behaviour: 'orbit' }, s.width)?.id).toBe('tree');
    expect(duckBehind(covers, { ...m, x: 60, y: 900 }, s.width)).toBeNull();
  });

  it('a covered creature is out of reach and drawn at its offset, until it is let go', () => {
    const t = {};
    setHide(t, { x: 12, y: -7, covered: true });
    expect([isCovered(t), pullX(t), pullY(t)]).toEqual([true, 12, -7]);
    setHide(t, null);
    expect([isCovered(t), pullX(t), pullY(t)]).toEqual([false, 0, 0]);
  });
});
