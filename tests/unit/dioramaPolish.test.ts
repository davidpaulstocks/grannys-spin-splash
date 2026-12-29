import { describe, expect, it } from 'vitest';

import { MOTION, PROPS_TALL, PROPS_WIDE, PUSH } from '../../src/r3d/diorama/props.data';
import { stageFor } from '../../src/r3d/diorama/dioramaRules';
import { easePush, kickFor, kickPush } from '../../src/r3d/diorama/pushRules';
import { PROP_BOXES } from '../../src/r3d/diorama/propsAtlas.data';
import { Builder } from '../../src/r3d/diorama/stageBuilder';
import { blades, dice, drifters, footShare } from '../../src/r3d/diorama/stageMotion';
import { propPlaces } from '../../src/r3d/diorama/stageProps';
import { eyeDistance } from '../../src/r3d/project';

const VIEWS = [
  [1280, 720],
  [720, 1280],
] as const;
const stage = (w: number, h: number) => stageFor(w, h, eyeDistance(h), -120);

describe("the diorama's push-in", () => {
  it('eases back to nothing and never passes its limit', () => {
    let p = 0;
    for (let i = 0; i < 20; i++) p = kickPush(p, PUSH.boss);
    expect(p).toBe(PUSH.max);
    expect(easePush(p, 5000)).toBeLessThan(PUSH.max * 0.001);
    expect(easePush(p, 0)).toBe(p);
  });

  it('kicks for a boss, a shake and a pop, once each, and spaces the small ones', () => {
    const was = { boss: false, shaking: false, alive: 5 };
    expect(kickFor({ ...was, boss: true }, was, 1e9).amount).toBe(PUSH.boss);
    expect(kickFor({ ...was, boss: true }, { ...was, boss: true }, 1e9).amount).toBe(0);
    expect(kickFor({ ...was, shaking: true }, was, 1e9).amount).toBe(PUSH.shake);
    expect(kickFor({ ...was, alive: 4 }, was, 1e9).amount).toBe(PUSH.pop);
    expect(kickFor({ ...was, alive: 4 }, was, 10).amount).toBe(0);
    expect(kickFor({ ...was, alive: 6 }, was, 1e9).amount).toBe(0);
  });
});

describe("the diorama's props and moving extras", () => {
  it('place every prop on the packed atlas, inside the view, on the lawn side of the sky', () => {
    for (const list of [PROPS_TALL, PROPS_WIDE]) {
      for (const p of list) {
        expect(PROP_BOXES[p.prop]).toBeDefined();
        expect(Math.abs(p.x)).toBeLessThan(1.3);
        expect(p.z).toBeLessThan(0.5);
      }
    }
  });

  it('stand at the height they were asked to show at, and leave out the extras on a slow device', () => {
    for (const [w, h] of VIEWS) {
      const s = stage(w, h);
      const full = propPlaces(s, true);
      expect(full.length).toBeGreaterThan(propPlaces(s, false).length);
      for (const p of full) expect(p.h).toBeGreaterThan(0);
    }
  });

  it('keep the whole stage cheap: about a thousand triangles of blades and specks', () => {
    for (const [w, h] of VIEWS) {
      const b = new Builder();
      blades(b, stage(w, h));
      const grass = b.index.length / 3;
      drifters(b, stage(w, h));
      expect(grass).toBeLessThanOrEqual(MOTION.blades.count * MOTION.blades.rows * 4);
      expect(grass).toBeLessThan(1200);
      expect(b.index.length / 3 - grass).toBe((MOTION.motes.count + MOTION.leaves.count) * 2);
      expect(b.at.every(Number.isFinite)).toBe(true);
    }
  });

  it('finds where the lawn meets the foot of the screen, between the eye and the stage', () => {
    for (const [w, h] of VIEWS) {
      const share = footShare(stage(w, h));
      expect(share).toBeGreaterThan(0);
      expect(share).toBeLessThan(1);
    }
  });

  it('place the same every time', () => {
    const a = new Builder();
    const b = new Builder();
    blades(a, stage(1280, 720));
    blades(b, stage(1280, 720));
    expect(a.at).toEqual(b.at);
    expect(dice(3)()).toBe(dice(3)());
  });
});
