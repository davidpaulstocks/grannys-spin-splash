import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { PLACE_BOSSES } from '../../src/scenes/carnival/bosses/placeBosses.data';
import { PLACE_BOSS_TARGETS } from '../../src/scenes/carnival/bosses/placeBossTargets';
import { poseFor } from '../../src/scenes/carnival/bosses/bossPoseRules';
import { VILLAINS } from '../../src/scenes/carnival/bosses/villains.data';
import { targetDef } from '../../src/scenes/carnival/targets.data';

const base = { defeated: false, tell: false, hurtMs: 0, stage: 0, hurtFromStage: 3 };

describe('place villains', () => {
  it('has a painted picture for every pose, henchman and entrance', () => {
    for (const v of VILLAINS) {
      const files = [
        ...Object.values(v.poses),
        ...(v.retinue?.files ?? []),
        ...(v.entrance ? [v.entrance] : []),
      ];
      for (const f of files) expect(existsSync(`public/sprites/visitors/${f}.webp`), f).toBe(true);
    }
  });
  it('gives each villain a boss def that carries its poses', () => {
    for (const v of VILLAINS) {
      const def = targetDef(`boss_p_${v.placeId}`);
      expect(def.boss).toBe(true);
      expect(def.poses?.idle).toBeTruthy();
    }
    expect(PLACE_BOSS_TARGETS.filter((d) => d.poses).length).toBe(VILLAINS.length);
  });
  it('gives every place but the Space Station a villain, in journey order', () => {
    expect(VILLAINS.map((v) => v.placeId)).toEqual(
      PLACE_BOSSES.map((c) => c.placeId).filter((id) => id !== 'space'),
    );
  });
  it('keeps names, sizes and weak points sensible', () => {
    expect(new Set(VILLAINS.map((v) => v.name)).size).toBe(VILLAINS.length);
    for (const v of VILLAINS) {
      expect(v.sizePx).toBeGreaterThanOrEqual(480);
      expect(v.weak.r).toBeGreaterThan(0.08);
      expect(Math.abs(v.weak.x)).toBeLessThan(0.4);
      expect(Math.abs(v.weak.y)).toBeLessThan(0.45);
    }
  });
});

describe('poseFor', () => {
  it('shows idle, wind-up, hurt and defeated in that order of precedence', () => {
    expect(poseFor(base)).toBe('idle');
    expect(poseFor({ ...base, tell: true })).toBe('windup');
    expect(poseFor({ ...base, tell: true, hurtMs: 100 })).toBe('hurt');
    expect(poseFor({ ...base, stage: 3 })).toBe('hurt');
    expect(poseFor({ ...base, defeated: true, hurtMs: 100, tell: true })).toBe('defeated');
  });
});
