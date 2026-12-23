import { describe, expect, it } from 'vitest';

import { CTL } from '../../src/scenes/carnival/controls/controls.data';
import { previewPath } from '../../src/scenes/carnival/controls/previewRules';
import { minReach, rangeFor, snapLanding } from '../../src/scenes/carnival/controls/slingRules';
import { DROPS, SPLAT } from '../../src/scenes/carnival/water/waterBomb.data';
import {
  dropCount,
  pouchSquash,
  splatScale,
  stainAlpha,
  stainDrips,
  stainPop,
} from '../../src/scenes/carnival/water/waterBombRules';

describe('water bomb rules', () => {
  it('makes bigger splats for longer chains, capped', () => {
    expect(splatScale(10)).toBeGreaterThan(splatScale(0));
    expect(splatScale(500)).toBe(splatScale(SPLAT.maxChain));
  });

  it('throws more droplets on a chain, fewer on a slow device, within limits', () => {
    expect(dropCount(10, false)).toBeGreaterThan(dropCount(0, false));
    expect(dropCount(999, false)).toBe(DROPS.max);
    expect(dropCount(0, true)).toBeLessThan(dropCount(0, false));
    expect(dropCount(0, true)).toBeGreaterThanOrEqual(3);
  });

  it('pops a stain in, holds it, then fades it to nothing', () => {
    expect(stainPop(0)).toBeLessThan(1);
    expect(stainPop(SPLAT.popS)).toBe(1);
    expect(stainAlpha(0.1)).toBe(SPLAT.alpha);
    expect(stainAlpha(SPLAT.lifeS * 0.75)).toBeLessThan(SPLAT.alpha);
    expect(stainAlpha(SPLAT.lifeS)).toBe(0);
  });

  it('drips only while the stain is young', () => {
    expect(stainDrips(0.1)).toBe(true);
    expect(stainDrips(SPLAT.lifeS * 0.9)).toBe(false);
  });

  it('jiggles the pouch balloon more when pulled harder', () => {
    const swing = (p: number): number => {
      let m = 0;
      for (let ms = 0; ms < 400; ms += 10) m = Math.max(m, Math.abs(pouchSquash(ms, p).along - 1));
      return m;
    };
    expect(swing(1)).toBeGreaterThan(swing(0));
  });
});

describe('sling range', () => {
  const MAX = 620;
  it('grows with every bit of pull and reaches the top only at a full pull', () => {
    let prev = -1;
    for (let p = 0; p <= 1.0001; p += 0.05) {
      const r = rangeFor(p, MAX);
      expect(r).toBeGreaterThanOrEqual(prev);
      prev = r;
    }
    expect(rangeFor(1, MAX)).toBe(MAX);
    expect(rangeFor(0.95, MAX)).toBeLessThan(MAX);
    expect(rangeFor(0, MAX)).toBe(CTL.rangeMinPx);
  });

  it('gives fine control near: half a pull lands well short of half the way', () => {
    expect(rangeFor(0.5, MAX)).toBeLessThan(CTL.rangeMinPx + (MAX - CTL.rangeMinPx) * 0.4);
    expect(rangeFor(0.25, MAX)).toBeLessThan(200);
  });

  it('reaches a target 150 px away with a short pull, not a long one', () => {
    let p = 0;
    while (rangeFor(p, MAX) < 150) p += 0.01;
    expect(p).toBeLessThan(0.35);
  });

  it('snaps a landing within a target onto it, and leaves a far one alone', () => {
    const e = { t: { x: 100, y: 100, r: 40 }, id: 1 } as never;
    expect(snapLanding({ x: 130, y: 100 }, [e])).toBe(e);
    expect(snapLanding({ x: 100 + 40 + CTL.snapPadPx + 5, y: 100 }, [e])).toBeNull();
  });

  it('the preview ends at the landing ring and never beyond it', () => {
    const o = { x: 640, y: 650 };
    const far = { x: 640, y: 150, r: 40, kind: 'target' };
    const open = previewPath(o, -Math.PI / 2, [far], { reach: 16, ricochet: false, farPx: 200 });
    expect(open.hit).toBeNull();
    const reached = previewPath(o, -Math.PI / 2, [far], { reach: 16, ricochet: false, farPx: 480 });
    expect(reached.hit).toBe(far);
    expect(reached.end.y).toBeGreaterThan(150);
  });
});

describe('splat size and coverage', () => {
  it('keeps splats small, fading within about 1.3 s', async () => {
    const { SPLAT, CROWN } = await import('../../src/scenes/carnival/water/waterBomb.data');
    const { splatScale } = await import('../../src/scenes/carnival/water/waterBombRules');
    expect(splatScale(24)).toBeLessThan(0.8);
    expect(SPLAT.lifeS).toBeLessThanOrEqual(1.3);
    expect(SPLAT.lifeS * SPLAT.holdShare).toBeCloseTo(0.4, 1);
    expect(CROWN.baseScale).toBeLessThan(0.7);
  });
  it('squeezes a new stain so a long chain cannot cover the screen', async () => {
    const { fitStain } = await import('../../src/scenes/carnival/water/waterBombRules');
    const { SPLAT } = await import('../../src/scenes/carnival/water/waterBomb.data');
    expect(fitStain([], 0.7)).toBe(0.7);
    const live = Array.from({ length: 9 }, () => 0.7);
    const k = fitStain(live, 0.7);
    expect(k).toBeLessThan(0.7);
    expect(k).toBeGreaterThanOrEqual(SPLAT.minScale);
    expect(fitStain([1.5, 1.5], 0.7)).toBe(SPLAT.minScale);
  });
});

describe('a little flick still reaches the creatures (Poki phone playtest, 2026-12-23)', () => {
  const muzzle = { x: 360, y: 640 };
  const lineY = 488;
  it('lands the lightest pull above the play line, never in the launcher band', () => {
    const up = -Math.PI / 2;
    const reach = minReach(muzzle, up, lineY);
    expect(muzzle.y - reach).toBeLessThanOrEqual(lineY - CTL.minLandAbovePx + 1e-9);
    const shortest = rangeFor(0, 1200, CTL.rangeCurve, reach);
    expect(muzzle.y - shortest).toBeLessThan(lineY);
    // An angled flick clears the line too.
    const angled = -Math.PI / 2 + 0.7;
    const r = rangeFor(0, 1200, CTL.rangeCurve, minReach(muzzle, angled, lineY));
    expect(muzzle.y + Math.sin(angled) * r).toBeLessThan(lineY);
  });
  it('keeps the whole pull for the field: a full pull still reaches the top, and more pull goes further', () => {
    const reach = minReach(muzzle, -Math.PI / 2, lineY);
    expect(rangeFor(1, 1200, CTL.rangeCurve, reach)).toBe(1200);
    let last = 0;
    for (let p = 0; p <= 1; p += 0.05) {
      const d = rangeFor(p, 1200, CTL.rangeCurve, reach);
      expect(d).toBeGreaterThanOrEqual(last);
      last = d;
    }
  });
  it('never goes below the plain shortest range, and leaves a sideways shot alone', () => {
    expect(minReach({ x: 0, y: 300 }, -Math.PI / 2, 488)).toBe(CTL.rangeMinPx);
    expect(minReach(muzzle, 0, lineY)).toBe(CTL.rangeMinPx);
    expect(rangeFor(0, 1200)).toBe(CTL.rangeMinPx);
    // A floor beyond the top of the screen is held to the screen.
    expect(rangeFor(0, 150, CTL.rangeCurve, 400)).toBe(150);
  });
});
