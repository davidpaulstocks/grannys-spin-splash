import { describe, expect, it } from 'vitest';

import type { GunDef } from '../../src/entities/gun/gun.types';
import { GUN_DEFS } from '../../src/entities/gun/gun.data';
import {
  isBanded,
  paintById,
  paintColour,
  paintedGun,
  sparkleAt,
} from '../../src/entities/waterParticle/paintLook';
import { PAINT_CHARGE, PAINT_TARGET_RADIUS } from '../../src/scenes/concert/paint.data';
import { GhostPort } from '../../src/scenes/concert/wallBuy/GhostPort';
import { DEFAULT_PAINT, PAINTS } from '../../src/entities/waterParticle/paints.data';
import {
  cycleReady,
  grantPaint,
  nextPaintId,
  ownedPaintIds,
  paintInUse,
  pickerVisible,
  selectPaint,
} from '../../src/scenes/concert/paintRules';

const base = { ownedPaints: [DEFAULT_PAINT], paint: DEFAULT_PAINT };

describe('paints table', () => {
  it('has six paints with unique ids', () => {
    expect(PAINTS.map((p) => p.id)).toEqual([
      'own',
      'rainbow',
      'gold',
      'bubblegum',
      'galaxy',
      'lava',
    ]);
  });
});

describe('paintLook', () => {
  it('the plain paint changes nothing', () => {
    const gun = GUN_DEFS[0] as GunDef;
    expect(paintedGun(gun, DEFAULT_PAINT, 1000)).toBe(gun);
    expect(paintColour(paintById('own'), 0.3)).toBeNull();
  });
  it('a single colour paint is that colour everywhere', () => {
    const gold = paintById('gold');
    expect(paintColour(gold, 0)).toBe(0xffc93c);
    expect(paintColour(gold, 0.77)).toBe(0xffc93c);
    expect(isBanded(gold)).toBe(false);
  });
  it('a rainbow cycles and wraps', () => {
    const r = paintById('rainbow');
    expect(isBanded(r)).toBe(true);
    expect(paintColour(r, 0)).toBe(0xff4d4d);
    expect(paintColour(r, 1)).toBe(paintColour(r, 0));
    expect(paintColour(r, -0.25)).toBe(paintColour(r, 0.75));
    expect(paintColour(r, 1 / 12)).not.toBe(paintColour(r, 0));
  });
  it('paints the blaster with the paint colour', () => {
    const gun = GUN_DEFS[0] as GunDef;
    const painted = paintedGun(gun, 'gold', 0);
    expect(painted.particleColour).toBe(0xffc93c);
    expect(painted.id).toBe(gun.id);
  });
  it('only galaxy-like paints sparkle, deterministically', () => {
    const galaxy = paintById('galaxy');
    let hits = 0;
    for (let i = 0; i < 400; i++) if (sparkleAt(galaxy, i, 1000)) hits++;
    expect(hits).toBeGreaterThan(60);
    expect(hits).toBeLessThan(200);
    expect(sparkleAt(galaxy, 5, 1000)).toBe(sparkleAt(galaxy, 5, 1000));
    expect(sparkleAt(paintById('rainbow'), 5, 1000)).toBe(false);
  });
  it('an unknown id is the plain paint', () => {
    expect(paintById('nope').id).toBe(DEFAULT_PAINT);
  });
});

describe('paintRules', () => {
  it('always counts the plain paint as owned', () => {
    expect(ownedPaintIds({ ownedPaints: [] })).toEqual([DEFAULT_PAINT]);
    expect(ownedPaintIds({ ownedPaints: ['gold', 'bogus'] })).toEqual([DEFAULT_PAINT, 'gold']);
  });
  it('grants once and does not select', () => {
    const a = grantPaint(base, 'lava');
    expect(a.ownedPaints).toEqual([DEFAULT_PAINT, 'lava']);
    expect(a.paint).toBe(DEFAULT_PAINT);
    expect(grantPaint(a, 'lava')).toBe(a);
    expect(grantPaint(base, 'bogus')).toBe(base);
  });
  it('selects only owned paints', () => {
    expect(selectPaint(base, 'galaxy')).toBe(base);
    const owned = grantPaint(base, 'galaxy');
    expect(selectPaint(owned, 'galaxy').paint).toBe('galaxy');
  });
  it('falls back to the plain paint when the saved one is not owned', () => {
    expect(paintInUse({ ownedPaints: [DEFAULT_PAINT], paint: 'gold' })).toBe(DEFAULT_PAINT);
  });
  it('shows the picker from the second paint', () => {
    expect(pickerVisible(base)).toBe(false);
    expect(pickerVisible(grantPaint(base, 'gold'))).toBe(true);
  });
});

describe('the paint droplet as a target', () => {
  it('cycles to the next owned paint and wraps', () => {
    const save = { ownedPaints: [DEFAULT_PAINT, 'rainbow', 'gold'], paint: DEFAULT_PAINT };
    expect(nextPaintId(save)).toBe('rainbow');
    expect(nextPaintId({ ...save, paint: 'gold' })).toBe(DEFAULT_PAINT);
  });

  it('stays on the one paint when only one is owned', () => {
    expect(nextPaintId(base)).toBe(DEFAULT_PAINT);
  });

  it('lets a hit cycle only after the gap', () => {
    expect(cycleReady(1000, 800, 350)).toBe(false);
    expect(cycleReady(1200, 800, 350)).toBe(true);
  });

  it('is hit by one shot or press near it, and not far away', () => {
    const port = new GhostPort(PAINT_CHARGE);
    let hits = 0;
    port.onFull = () => hits++;
    port.set({ x: 100, y: 500, radius: PAINT_TARGET_RADIUS }, true);
    expect(port.aimPoints).toHaveLength(1);
    expect(port.tapAt({ x: 900, y: 100 })).toBe(false);
    expect(port.tapAt({ x: 130, y: 520 })).toBe(true);
    port.update(16);
    expect(hits).toBe(1);
    expect((PAINT_TARGET_RADIUS + 44) * 2).toBeGreaterThanOrEqual(96);
  });
});
