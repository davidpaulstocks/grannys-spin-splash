import { nearFloor } from '../../src/scenes/carnival/nearfloor/nearFloorRules';
import { describe, expect, it } from 'vitest';

import { actorSize } from '../../src/r3d/diorama/dioramaRules';
import { lawnY, type Lawn } from '../../src/scenes/carnival/depthfire/depthFireRules';
import { TARGET_DEFS } from '../../src/scenes/carnival/targets.data';
import { CLASS_OF, GROUND } from '../../src/scenes/carnival/grounded/grounded.data';
import { groundedFor } from '../../src/scenes/carnival/grounded/groundedSwitch';
import {
  centreOn,
  classOf,
  contactSquash,
  groundedAt,
  halfFeet,
  landed,
  lookOf,
  putOnLawn,
  rowOf,
  shadowOf,
  stepPhase,
} from '../../src/scenes/carnival/grounded/groundedRules';
import { WAVE_THEMES as THEMES } from '../../src/scenes/carnival/waves/waveThemes.data';

const LAWN: Lawn = { nearY: 480, footY: 300 };
const base = { sx: 1, sy: 1, rot: 0 };

describe('classification', () => {
  it('gives every target a class, never unknown', () => {
    for (const d of TARGET_DEFS)
      expect(['ground', 'hover', 'fly', 'mixed', 'still']).toContain(classOf(d.id, d.behaviour));
  });

  it('names every creature the Garden throws in the table itself', () => {
    const ids = new Set<string>(['bounce_garden', 'bigone_garden']);
    for (const t of THEMES) for (const id of [...t.pool, ...(t.lead ? [t.lead] : [])]) ids.add(id);
    for (const id of ['mop', 'squirrel', 'crab', 'bananas', 'rubber_duck', 'cat', 'gnome'])
      ids.add(id);
    const missing = [...ids].filter((id) => CLASS_OF[id] === undefined && !id.startsWith('boss'));
    expect(missing).toEqual([]);
  });

  it('classes the examples as the owner did', () => {
    expect(classOf('crab', 'dash')).toBe('ground');
    expect(classOf('dust_bunny', 'bounce')).toBe('ground');
    expect(classOf('balloons', 'rise')).toBe('hover');
    expect(classOf('seagull', 'zigzag')).toBe('fly');
    expect(classOf('some_new_thing', 'bounce')).toBe('ground');
    expect(classOf('some_new_thing', 'orbit')).toBe('hover');
  });

  it('puts only ground creatures that come in from the side on the lawn', () => {
    expect(putOnLawn('ground', 'dash')).toBe(true);
    expect(putOnLawn('ground', 'bounce')).toBe(true);
    expect(putOnLawn('ground', 'sway')).toBe(false);
    expect(putOnLawn('fly', 'zigzag')).toBe(false);
  });
});

describe('the lawn row', () => {
  it('stands a creature further back higher on the screen and smaller', () => {
    const size = 130;
    let last = Infinity;
    for (const u of [0, 0.2, 0.4, 0.6, 0.8]) {
      const feet = lawnY(u, LAWN);
      expect(feet).toBeLessThan(last);
      last = feet;
      expect(centreOn(LAWN, u, size) + halfFeet(size, u)).toBeCloseTo(feet, 6);
    }
    expect(halfFeet(size, 0.8)).toBeLessThan(halfFeet(size, 0));
    expect(halfFeet(size, 0)).toBeCloseTo(size * 0.5 * GROUND.feet * actorSize(1), 6);
  });

  it('spreads a crowd over the rows', () => {
    const rows = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => rowOf(i, false));
    expect(Math.min(...rows)).toBeGreaterThanOrEqual(GROUND.rows.min);
    expect(Math.max(...rows)).toBeLessThanOrEqual(
      Math.max(GROUND.rows.max, nearFloor() + GROUND.rows.floorRoom),
    );
    expect(new Set(rows.map((r) => r.toFixed(2))).size).toBeGreaterThan(6);
    // A hopper's ceiling is the near floor plus room for its arcs.
    expect(rowOf(3, true)).toBeLessThanOrEqual(
      Math.max(GROUND.rows.hopMax, nearFloor() + GROUND.rows.floorRoom),
    );
    expect(Math.min(...rows)).toBeGreaterThanOrEqual(nearFloor());
  });

  it('keeps a walker on its row, feet on the lawn, at any height of its path', () => {
    for (const my of [100, 250, 400, 520]) {
      const g = groundedAt({
        behaviour: 'straight',
        id: 4,
        size: 130,
        tall: 1,
        my,
        cy: my,
        lawn: LAWN,
        top: 80,
        bottom: 480,
      });
      expect(g.y).toBeCloseTo(centreOn(LAWN, g.row, 130), 4);
      expect(g.y + halfFeet(130, g.row)).toBeLessThanOrEqual(LAWN.nearY + 1e-6);
      expect(g.hop).toBe(0);
    }
  });

  it('lets a hopper leave its row and come back to it', () => {
    const at = (my: number) =>
      groundedAt({
        behaviour: 'bounce',
        id: 5,
        size: 140,
        tall: 1,
        my,
        cy: 0,
        lawn: LAWN,
        top: 80,
        bottom: 480,
      });
    const floor = 480 - 70;
    const down = at(floor);
    const up = at(floor - 120);
    expect(down.hop).toBe(0);
    expect(down.y + halfFeet(140, down.row)).toBeCloseTo(lawnY(down.row, LAWN), 4);
    expect(up.hop).toBe(120);
    expect(up.y).toBeCloseTo(down.y - 120, 4);
  });
});

describe('footfalls and landings', () => {
  it('puts a foot down once a stride and never faster than the most steps a second', () => {
    let phase = 0;
    let feet = 0;
    for (let i = 0; i < 600; i++) {
      const r = stepPhase(phase, 5000, 1 / 60, 130, 'cat');
      phase = r.phase;
      if (r.foot) feet++;
    }
    expect(feet).toBeLessThanOrEqual(GROUND.maxHz * 10 + 1);
    expect(feet).toBeGreaterThan(GROUND.maxHz * 10 - 3);
    expect(stepPhase(0, 0, 1 / 60, 130, 'cat').foot).toBe(false);
  });

  it('steps in smaller steps for a crab', () => {
    const steps = (id: string): number => {
      let p = 0;
      let n = 0;
      for (let i = 0; i < 120; i++) {
        const r = stepPhase(p, 100, 1 / 60, 130, id);
        p = r.phase;
        if (r.foot) n++;
      }
      return n;
    };
    expect(steps('crab')).toBeGreaterThan(steps('cat'));
  });

  it('lands when the feet come down onto the row, not before', () => {
    expect(landed(40, 2)).toBe(true);
    expect(landed(40, 30)).toBe(false);
    expect(landed(2, 0)).toBe(false);
  });

  it('squashes hardest at contact and is gone when it is over', () => {
    expect(contactSquash(0, 170, 0.24)).toBeCloseTo(0.24, 6);
    expect(contactSquash(80, 170, 0.24)).toBeLessThan(0.24);
    expect(contactSquash(170, 170, 0.24)).toBe(0);
    expect(contactSquash(1e6, 170, 0.24)).toBe(0);
  });

  it('keeps a squashed walker standing on its feet', () => {
    const l = lookOf({
      cls: 'ground',
      id: 'cat',
      size: 130,
      tall: 1,
      ageS: 1,
      phase: 0,
      vx: 200,
      vy: 0,
      base,
      stride: 0.5,
      footMs: 0,
      landMs: 1e6,
      hop: 0,
      walking: true,
    });
    expect(l.sy).toBeLessThan(1);
    // The middle comes down by what the top came down by: the feet do not rise.
    expect(l.lift).toBeLessThanOrEqual(l.sy - 1 + 130 * 0.07 + 1e-9);
    expect(l.riseMul).toBe(0);
  });
});

describe('looks and shadows', () => {
  it('flaps, banks and bobs a flier; floats a floater; leaves a mixed one be', () => {
    const f = (cls: 'fly' | 'hover' | 'mixed', vy: number) =>
      lookOf({
        cls,
        id: 'x',
        size: 130,
        tall: 1,
        ageS: 0.3,
        phase: 0.2,
        vx: 100,
        vy,
        base,
        stride: 0,
        footMs: 1e6,
        landMs: 1e6,
        hop: 0,
        walking: false,
      });
    expect(f('fly', 400).rot).toBeGreaterThan(f('fly', 0).rot);
    expect(f('fly', 400).rot).toBeGreaterThan(0);
    expect(f('hover', 0).lift).not.toBe(0);
    expect(f('mixed', 0)).toEqual({ sx: 1, sy: 1, rot: 0, lift: 0, riseMul: 1 });
  });

  it('lays a ground shadow tight and dark under the feet, and a flier shadow small and soft far below', () => {
    const feet = shadowOf({
      cls: 'ground',
      x: 0,
      feetY: 400,
      size: 130,
      rowY: 400,
      hop: 0,
      lawn: LAWN,
    });
    const hop = shadowOf({
      cls: 'ground',
      x: 0,
      feetY: 340,
      size: 130,
      rowY: 400,
      hop: 60,
      lawn: LAWN,
    });
    expect(feet.y).toBeGreaterThanOrEqual(400);
    expect(hop.y).toBe(feet.y);
    expect(hop.wide).toBeLessThan(feet.wide);
    expect(hop.alpha).toBeLessThan(feet.alpha);
    const low = shadowOf({
      cls: 'fly',
      x: 0,
      feetY: 380,
      size: 130,
      rowY: 0,
      hop: 0,
      lawn: LAWN,
    });
    const high = shadowOf({
      cls: 'fly',
      x: 0,
      feetY: 200,
      size: 130,
      rowY: 0,
      hop: 0,
      lawn: LAWN,
    });
    expect(low.y).toBeGreaterThan(380);
    expect(low.y).toBeLessThanOrEqual(LAWN.nearY);
    expect(high.y).toBeGreaterThan(LAWN.footY);
    const reach = shadowOf({
      cls: 'fly',
      x: 0,
      feetY: 280,
      size: 130,
      rowY: 0,
      hop: 0,
      lawn: LAWN,
    });
    expect(reach.wide).toBeLessThan(1);
    expect(reach.alpha).toBeLessThan(1);
  });
});

describe('the switch', () => {
  it('is on in the Garden and off with ?grounded=0 where test links work', () => {
    expect(groundedFor('garden', '', false)).toBe(true);
    expect(groundedFor('garden', '?grounded=0', true)).toBe(false);
    expect(groundedFor('garden', '?grounded=0', false)).toBe(true);
    expect(groundedFor('mountains', '', false)).toBe(false);
  });
});
