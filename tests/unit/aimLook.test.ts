import { describe, expect, it } from 'vitest';

import { AIM_LOOK } from '../../src/scenes/carnival/controls/aim/aimLook.data';
import {
  aimDensity,
  beadBucket,
  beadLook,
  coreRadius,
  gaugeAlpha,
  gaugeTicks,
  mixColour,
  rampColour,
  reticlePulse,
  ringBucket,
} from '../../src/scenes/carnival/controls/aim/aimLookRules';
import { beadsAlong, pathLength } from '../../src/scenes/carnival/controls/previewRules';

describe('ring buckets', () => {
  it('never shows a baked ring more than about 6% off its baked size', () => {
    for (let r = AIM_LOOK.bucketMin; r < 400; r += 0.7) {
      const b = ringBucket(r);
      expect(Math.abs(r / b - 1)).toBeLessThan(0.065);
    }
  });
  it('gives the same bucket for nearby radii, so a breathing ring is not re-baked every frame', () => {
    expect(ringBucket(20)).toBe(ringBucket(20.2));
  });
  it('clamps tiny radii to the smallest bucket', () => {
    expect(ringBucket(1)).toBe(AIM_LOOK.bucketMin);
  });
});

describe('the landing reticle closes in with the power', () => {
  it('is wide at rest and tight at a full pull', () => {
    expect(coreRadius(0)).toBe(AIM_LOOK.coreMaxPx);
    expect(coreRadius(1)).toBe(AIM_LOOK.coreMinPx);
  });
  it('only ever shrinks as the power rises', () => {
    let last = Infinity;
    for (let p = 0; p <= 1.0001; p += 0.05) {
      const r = coreRadius(p);
      expect(r).toBeLessThanOrEqual(last);
      last = r;
    }
  });
  it('clamps powers outside 0..1', () => {
    expect(coreRadius(-1)).toBe(coreRadius(0));
    expect(coreRadius(2)).toBe(coreRadius(1));
  });
  it('breathes gently, more when ready', () => {
    const quarter = 1000 / AIM_LOOK.pulseHz / 4;
    expect(reticlePulse(quarter, false)).toBeCloseTo(1 + AIM_LOOK.pulse, 5);
    expect(reticlePulse(quarter, true)).toBeCloseTo(1 + AIM_LOOK.pulseReady, 5);
  });
});

describe('colour ramp', () => {
  const tint = 0x3366ff;
  it('mixes channel by channel', () => {
    expect(mixColour(0x000000, 0xffffff, 0.5)).toBe(0x808080);
    expect(mixColour(0x102030, 0x102030, 0.7)).toBe(0x102030);
  });
  it('starts Cloud, reaches the launcher colour, ends gold when ready', () => {
    expect(rampColour(0, tint, false)).toBe(AIM_LOOK.cloud);
    expect(rampColour(AIM_LOOK.rampTintAt, tint, false)).toBe(tint);
    expect(rampColour(0.3, tint, true)).toBe(AIM_LOOK.gold);
  });
  it('never reaches full gold without a ready pull', () => {
    expect(rampColour(1, tint, false)).not.toBe(AIM_LOOK.gold);
    expect(rampColour(1, tint, false)).toBe(mixColour(tint, AIM_LOOK.gold, 0.5));
  });
});

describe('beads', () => {
  it('taper and fade toward the target', () => {
    const near = beadLook(0, 300);
    const far = beadLook(300, 300);
    expect(near.r).toBe(AIM_LOOK.beadMaxPx);
    expect(far.r).toBe(AIM_LOOK.beadMinPx);
    expect(far.alpha).toBeLessThan(near.alpha);
  });
  it('are drawn from the nearest baked size', () => {
    expect(beadBucket(2.3)).toBe(2.2);
    expect(beadBucket(4.5)).toBe(4.6);
  });
  it('know how far along the line they are', () => {
    const line = [
      { x: 0, y: 0 },
      { x: 100, y: 0 },
      { x: 100, y: 50 },
    ];
    expect(pathLength(line)).toBe(150);
    const { beads, total } = beadsAlong(line, 40, 0, 10);
    expect(total).toBe(150);
    expect(beads.map((b) => b.d)).toEqual([40, 80, 120]);
    expect(beads[2]).toMatchObject({ x: 100, y: 20 });
  });
});

describe('pull gauge', () => {
  it('lights the ticks the pull has passed', () => {
    const t = gaugeTicks(0.6);
    expect(t).toHaveLength(AIM_LOOK.gaugeTicks);
    expect(t[0]?.at).toBeCloseTo(AIM_LOOK.gaugeStart);
    expect(t[t.length - 1]?.at).toBeCloseTo(1);
    expect(t.filter((x) => x.lit).every((x) => x.at <= 0.6)).toBe(true);
    expect(gaugeTicks(1).every((x) => x.lit)).toBe(true);
    expect(gaugeTicks(0).some((x) => x.lit)).toBe(false);
  });
  it('fades in over the start of a pull', () => {
    expect(gaugeAlpha(0)).toBe(0);
    expect(gaugeAlpha(AIM_LOOK.gaugeFadeIn)).toBe(1);
    expect(gaugeAlpha(1)).toBe(1);
  });
});

describe('aim bake density', () => {
  it('is twice the canvas density, between 2 and 3', () => {
    expect(aimDensity(1, false)).toBe(2);
    expect(aimDensity(1.25, false)).toBe(2.5);
    expect(aimDensity(2, false)).toBe(3);
  });
  it('is at most 2 in low-power mode', () => {
    expect(aimDensity(1.25, true)).toBe(2);
  });
  it('bakes a big picture thinner but never below the canvas density', () => {
    expect(aimDensity(2, false, 300)).toBeCloseTo(2, 5);
    expect(aimDensity(1, false, 400)).toBeCloseTo(1.28, 5);
    expect(aimDensity(1.5, false, 1000)).toBe(1.5);
  });
});
