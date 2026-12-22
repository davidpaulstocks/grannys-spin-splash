import { describe, expect, it } from 'vitest';

import { LAUNCHER_ART } from '../../src/scenes/carnival/rig/launcherArt.data';
import { LAUNCHER_FORKS } from '../../src/scenes/carnival/rig/launcherForks.data';
import {
  launcherForks,
  launcherPose,
  PULL_BACK_PX,
  PULL_SQUASH,
  PULL_WIDEN,
} from '../../src/scenes/carnival/rig/launcherRules';
import {
  FEEL,
  bandThin,
  creakIndex,
  damped,
  isReady,
  pouchTravel,
  readyPulse,
  releaseKick,
  snapBack,
  streak,
  tension,
} from '../../src/scenes/carnival/rig/slingFeelRules';

describe('the band stretching', () => {
  it('keeps its thickness slack and thins as it stretches, never to a thread', () => {
    expect(bandThin(100, 80)).toBe(1);
    expect(bandThin(100, 100)).toBe(1);
    expect(bandThin(100, 200)).toBeCloseTo(Math.SQRT1_2);
    expect(bandThin(100, 400)).toBeCloseTo(0.5);
    expect(bandThin(100, 5000)).toBe(FEEL.thinMin);
    expect(bandThin(0, 50)).toBe(1);
  });
  it('thins steadily: a longer band is never thicker', () => {
    let last = 1;
    for (let len = 100; len <= 900; len += 50) {
      const t = bandThin(100, len);
      expect(t).toBeLessThanOrEqual(last);
      last = t;
    }
  });
  it('strains only near a full pull', () => {
    expect(tension(0)).toBe(0);
    expect(tension(FEEL.tensionFrom)).toBe(0);
    expect(tension(0.8)).toBeGreaterThan(0.4);
    expect(tension(1)).toBe(1);
    expect(tension(7)).toBe(1);
    expect(tension(NaN)).toBe(0);
  });
});

describe('the full-power threshold', () => {
  it('is ready only at a full pull', () => {
    expect(isReady(0.5)).toBe(false);
    expect(isReady(FEEL.readyAt - 0.01)).toBe(false);
    expect(isReady(FEEL.readyAt)).toBe(true);
    expect(isReady(1)).toBe(true);
  });
  it('pulses: the ring grows and fades, then starts again', () => {
    const a = readyPulse(0);
    const b = readyPulse(FEEL.readyPulseMs * 0.5);
    expect(a.scale).toBe(1);
    expect(b.scale).toBeGreaterThan(a.scale);
    expect(b.alpha).toBeLessThan(a.alpha);
    expect(readyPulse(FEEL.readyPulseMs).scale).toBeCloseTo(1);
  });
  it('creaks rise with the pull and stop at the last step', () => {
    expect(creakIndex(0)).toBe(0);
    expect(creakIndex(FEEL.creakFrom - 0.01)).toBe(0);
    expect(creakIndex(FEEL.creakFrom)).toBe(1);
    let last = 0;
    for (let p = 0; p <= 1.001; p += 0.02) {
      const c = creakIndex(p);
      expect(c).toBeGreaterThanOrEqual(last);
      expect(c - last).toBeLessThanOrEqual(1);
      last = c;
    }
    expect(creakIndex(1)).toBe(FEEL.creakSteps);
  });
});

describe('the release', () => {
  it('a dying swing starts at 1, crosses zero and shrinks', () => {
    expect(damped(0, 100, 90)).toBe(1);
    expect(damped(50, 100, 90)).toBeLessThan(0);
    expect(Math.abs(damped(100, 100, 90))).toBeLessThan(Math.abs(damped(50, 100, 90)));
  });
  it('the band starts where the pouch was, whips past rest and wobbles out', () => {
    expect(snapBack(0, 200)).toBe(200);
    const half = snapBack(FEEL.snapPeriodMs / 2, 200) as number;
    expect(half).toBeLessThan(-40); // well in front of the rest line
    // Each swing is smaller than the one before: at least two wobbles can be seen.
    const peaks = [0, 0.5, 1, 1.5, 2].map((k) =>
      Math.abs(snapBack(k * FEEL.snapPeriodMs, 200) as number),
    );
    for (let i = 1; i < peaks.length; i++) expect(peaks[i]).toBeLessThan(peaks[i - 1] as number);
    expect(peaks[3]).toBeGreaterThan(8);
    expect(snapBack(FEEL.snapMs, 200)).toBeNull();
    expect(snapBack(-1, 200)).toBeNull();
  });
  it('the launcher starts drawn back, lunges forward taller, and settles', () => {
    const back = launcherPose(1).backPx;
    expect(releaseKick(0, 1, back)?.backPx).toBeCloseTo(back);
    const lunge = releaseKick(FEEL.kickPeriodMs / 2, 1, back);
    expect(lunge?.backPx).toBeLessThan(-10);
    expect(lunge?.stretch).toBeGreaterThan(0.02);
    const late = releaseKick(FEEL.kickMs - 20, 1, back);
    expect(Math.abs(late?.backPx ?? 99)).toBeLessThan(1);
    expect(releaseKick(FEEL.kickMs, 1, back)).toBeNull();
  });
  it('a light pull lunges less than a full one', () => {
    const light = releaseKick(FEEL.kickPeriodMs / 2, 0.3, launcherPose(0.3).backPx);
    const full = releaseKick(FEEL.kickPeriodMs / 2, 1, launcherPose(1).backPx);
    expect(Math.abs(light?.backPx ?? 0)).toBeLessThan(Math.abs(full?.backPx ?? 0));
  });
  it('the streak grows, fades and goes', () => {
    expect(streak(0)).toEqual({ len: 0, alpha: 0.7 });
    expect(streak(FEEL.streakMs * 0.6)?.len).toBe(1);
    expect(streak(FEEL.streakMs)).toBeNull();
  });
});

describe('the pouch stays on the screen', () => {
  it('travels the whole way where there is room', () => {
    expect(pouchTravel(1000, 1560, 26, 190)).toBe(190);
  });
  it('travels less on a short wide screen, and never under the least', () => {
    const t = pouchTravel(520, 720, 26, 190);
    expect(t).toBeLessThan(190);
    expect(520 + 26 + t).toBeLessThanOrEqual(720 - FEEL.pouchEdgePx);
    expect(pouchTravel(700, 720, 26, 190)).toBe(FEEL.pouchMinPx);
  });
});

describe('the pose by pull', () => {
  it('sinks, widens and draws back more the harder the pull, most in the first half', () => {
    const half = launcherPose(0.5);
    const full = launcherPose(1);
    expect(half.squash).toBeLessThan(1);
    expect(full.squash).toBeCloseTo(1 - PULL_SQUASH);
    expect(full.widen).toBeCloseTo(1 + PULL_WIDEN);
    expect(full.backPx).toBeCloseTo(PULL_BACK_PX);
    expect(half.backPx).toBeGreaterThan(PULL_BACK_PX / 2);
    let last = 0;
    for (let f = 0; f <= 1; f += 0.1) {
      expect(launcherPose(f).backPx).toBeGreaterThanOrEqual(last);
      last = launcherPose(f).backPx;
    }
  });
});

describe('where the band is tied', () => {
  it('every painted launcher has two ties inside its picture, left of right, above the hands', () => {
    for (const id of Object.keys(LAUNCHER_ART)) {
      const f = launcherForks(id, LAUNCHER_FORKS);
      expect(f, id).not.toBeNull();
      if (!f) continue;
      for (const v of [f.l.x, f.l.y, f.r.x, f.r.y]) {
        expect(v, id).toBeGreaterThanOrEqual(0);
        expect(v, id).toBeLessThanOrEqual(1);
      }
      expect(f.l.x, id).toBeLessThan(f.r.x);
      expect(Math.max(f.l.y, f.r.y), id).toBeLessThan(0.5);
    }
  });
  it('the muzzle stands between the ties', () => {
    for (const [id, x] of Object.entries(LAUNCHER_ART)) {
      const f = launcherForks(id, LAUNCHER_FORKS);
      if (!f) continue;
      expect(x, id).toBeGreaterThan(f.l.x - 0.08);
      expect(x, id).toBeLessThan(f.r.x + 0.08);
    }
  });
  it('a blaster with no picture has none (the band is drawn beside the muzzle)', () => {
    expect(launcherForks('pistol', LAUNCHER_FORKS)).toBeNull();
  });
});

describe('the pose on a wide screen', () => {
  it('sinks less, by the share given', () => {
    const tall = launcherPose(1);
    const wide = launcherPose(1, 0.45);
    expect(wide.backPx).toBeCloseTo(tall.backPx * 0.45);
    expect(1 - wide.squash).toBeCloseTo((1 - tall.squash) * 0.45);
    expect(wide.widen).toBe(tall.widen);
  });
});
