/**
 * A two-part rig's arm. The rules are fed a made-up trebuchet; the real data is checked by what holds
 * for every launcher whose data names an arm (none today means those checks have nothing to do).
 */

import { describe, expect, it } from 'vitest';

import { NEW_LAUNCHER_ART } from '../../src/scenes/carnival/launchers/art/newArt.data';
import { ARM } from '../../src/scenes/carnival/launchers/art/newArtLook.data';
import { newArmParts } from '../../src/scenes/carnival/launchers/art/newArtRules';
import {
  armAxis,
  armPose,
  armSeat,
  crossingSwing,
  tiltResidual,
  tiltTarget,
  crossWeight,
  overshootShare,
  polar,
  releaseSwing,
  swingAt,
  swingTurn,
  type ArmParts,
} from '../../src/scenes/carnival/rig/armSwingRules';

/** A square canvas; the arm up and to the right at rest, down and to the left drawn, past rest released. */
const ARM_A: ArmParts = {
  pivot: [0.5, 0.5],
  armFar: [0.4, 0, 0.9, 0.55],
  armNear: [0.1, 0.45, 0.6, 1],
  tips: [
    [0.7, 0.1],
    [0.2, 0.95],
    [0.4, 0.05],
  ],
  swing: 1,
  aspect: 1,
  seatFar: [0.72, 0.12],
  seatNear: [0.22, 0.9],
  mode: 'turn',
};

/** The angle from the pivot to a point, radians, clockwise on screen. */
const ang = (p: readonly [number, number]): number => polar(ARM_A.pivot, p, ARM_A.aspect).angle;

describe('which way and how far the arm swings', () => {
  it('turns from the far tip to the near tip the way the data says', () => {
    const turn = swingTurn(ARM_A);
    expect(turn).toBeGreaterThan(0);
    const end = ang(ARM_A.tips[0]) + turn;
    expect(Math.cos(end)).toBeCloseTo(Math.cos(ang(ARM_A.tips[1])));
    expect(Math.sin(end)).toBeCloseTo(Math.sin(ang(ARM_A.tips[1])));
    const other = swingTurn({ ...ARM_A, swing: -1 });
    expect(other).toBeLessThan(0);
    expect(turn - other).toBeCloseTo(2 * Math.PI);
  });

  it('whips past rest by frame c, kept within its limits', () => {
    const over = overshootShare(ARM_A);
    expect(over).toBeGreaterThanOrEqual(ARM.overMin);
    expect(over).toBeLessThanOrEqual(ARM.overMax);
    // Frame c leans the other way from the pull: that is past rest.
    expect(over).toBeGreaterThan(ARM.overMin);
    // A frame c short of rest still gives the least overshoot.
    expect(overshootShare({ ...ARM_A, tips: [ARM_A.tips[0], ARM_A.tips[1], [0.75, 0.15]] })).toBe(
      ARM.overMin,
    );
  });
});

describe('the two arm pictures as the pull grows', () => {
  it('are each exact at their own end', () => {
    const rest = armPose(ARM_A, 0);
    expect(rest.far).toEqual({ turn: 0, scale: 1, alpha: 1 });
    expect(rest.near.alpha).toBe(0);
    const drawn = armPose(ARM_A, 1);
    expect(drawn.near.turn).toBeCloseTo(0);
    expect(drawn.near.scale).toBeCloseTo(1);
    expect(drawn.near.alpha).toBe(1);
    expect(drawn.far.alpha).toBe(0);
  });

  it('cross over in the middle: the same turn, the same reach, both whole', () => {
    const mid = armPose(ARM_A, 0.5);
    const far = ang(ARM_A.tips[0]) + mid.far.turn;
    const near = ang(ARM_A.tips[1]) + mid.near.turn;
    expect(Math.cos(far)).toBeCloseTo(Math.cos(near));
    expect(Math.sin(far)).toBeCloseTo(Math.sin(near));
    const rf = polar(ARM_A.pivot, ARM_A.tips[0], 1).reach;
    const rn = polar(ARM_A.pivot, ARM_A.tips[1], 1).reach;
    expect(rf * mid.far.scale).toBeCloseTo(rn * mid.near.scale);
    expect(mid.far.alpha).toBe(1);
    expect(mid.near.alpha).toBe(1);
  });

  it('hand over between crossFrom and crossTo, never both gone', () => {
    expect(crossWeight(ARM.crossFrom)).toBe(0);
    expect(crossWeight(ARM.crossTo)).toBe(1);
    for (let s = 0; s <= 1.0001; s += 0.05) {
      const p = armPose(ARM_A, s);
      expect(Math.max(p.far.alpha, p.near.alpha)).toBe(1);
    }
  });

  it('carry the shot in the cup: exact at rest and drawn, moving smoothly between', () => {
    expect(armSeat(ARM_A, 0)[0]).toBeCloseTo(ARM_A.seatFar[0]);
    expect(armSeat(ARM_A, 0)[1]).toBeCloseTo(ARM_A.seatFar[1]);
    expect(armSeat(ARM_A, 1)[0]).toBeCloseTo(ARM_A.seatNear[0]);
    expect(armSeat(ARM_A, 1)[1]).toBeCloseTo(ARM_A.seatNear[1]);
    let last = armSeat(ARM_A, 0);
    for (let s = 0.02; s <= 1.0001; s += 0.02) {
      const now = armSeat(ARM_A, s);
      expect(Math.hypot(now[0] - last[0], now[1] - last[1])).toBeLessThan(0.08);
      last = now;
    }
  });
});

describe('the release', () => {
  it('whips from the pull past rest, then settles, and ends', () => {
    const over = 0.2;
    expect(releaseSwing(0, 1, over, true)).toBe(1);
    expect(releaseSwing(ARM.whipMs, 1, over, true)).toBeCloseTo(-over);
    expect(releaseSwing(ARM.whipMs + ARM.settleMs + 1, 1, over, true)).toBeNull();
    const late = releaseSwing(ARM.whipMs + ARM.settleMs * 0.9, 1, over, true) ?? 0;
    expect(Math.abs(late)).toBeLessThan(over * 0.2);
    expect(releaseSwing(-5, 1, over, true)).toBeNull();
  });

  it('on a slow phone goes straight back to rest, with no wobble', () => {
    expect(releaseSwing(ARM.whipMs * 0.5, 1, 0.2, false)).toBeGreaterThan(0);
    expect(releaseSwing(ARM.whipMs, 1, 0.2, false)).toBeNull();
  });

  it('follows the pull while one is under way, else the release, else rests', () => {
    expect(swingAt(ARM_A, { pull: 0.6, since: 10, letGo: 1 }, true)).toBe(0.6);
    expect(swingAt(ARM_A, { pull: 0, since: 1e6, letGo: 1 }, true)).toBe(0);
    expect(swingAt(ARM_A, { pull: 0, since: 0, letGo: 0.8 }, true)).toBeCloseTo(0.8);
    // A throw with no pull only twitches past rest.
    expect(swingAt(ARM_A, { pull: 0, since: ARM.whipMs, letGo: 0 }, true)).toBeLessThan(0);
  });
});

/** The same canvas with the arm coming straight at the viewer: far tip up, near tip below, on one line through the pivot. */
const TILTED: ArmParts = {
  ...ARM_A,
  tips: [
    [0.55, 0.1],
    [0.46, 0.92],
    [0.5, 0.08],
  ],
  seatFar: [0.545, 0.13],
  seatNear: [0.47, 0.88],
  mode: 'tilt',
};

describe('an arm tilted toward the viewer', () => {
  const k = ARM.tilt;

  it('keeps the far picture whole at rest and the near one whole drawn', () => {
    const rest = armPose(TILTED, 0);
    expect(rest.far.len).toBeCloseTo(1);
    expect(rest.far.wide).toBeCloseTo(1);
    expect(rest.far.alpha).toBe(1);
    expect(rest.near.alpha).toBe(0);
    const drawn = armPose(TILTED, 1);
    expect(drawn.near.len).toBeCloseTo(1);
    expect(drawn.near.wide).toBeCloseTo(1);
    expect(drawn.near.turn).toBeCloseTo(0);
    expect(drawn.near.alpha).toBe(1);
    expect(drawn.far.alpha).toBe(0);
  });

  it('sinks the far arm into the pivot by the middle; the near one takes over at the same squashed length', () => {
    const mid = armPose(TILTED, 0.5);
    expect(mid.far.len).toBeCloseTo(k.minLen);
    expect(mid.near.len).toBeCloseTo(k.minLen);
    expect(mid.far.wide).toBeCloseTo(1 + k.widen);
    expect(mid.near.wide).toBeCloseTo(1 + k.widen);
    // The far arm only shrinks on the way, the near one only grows (swelling a little past as painted).
    let last = 2;
    for (let s = 0; s <= 0.5; s += 0.05) {
      const len = armPose(TILTED, s).far.len ?? 0;
      expect(len).toBeLessThanOrEqual(last + 1e-9);
      last = len;
    }
    const lens = [0.6, 0.7, 0.8, 0.9].map((s) => armPose(TILTED, s).near.len ?? 0);
    expect(Math.max(...lens)).toBeGreaterThan(1);
    expect(Math.max(...lens)).toBeLessThan(1.12);
  });

  it('lines the two axes up at the crossing with a small turn, not a sweep through the side', () => {
    const mid = armPose(TILTED, 0.5);
    const far = armAxis(TILTED, 0) + mid.far.turn;
    const near = armAxis(TILTED, 1) + mid.near.turn;
    expect(Math.cos(far - near)).toBeCloseTo(-1);
    expect(Math.abs(tiltResidual(TILTED))).toBeLessThan(0.3);
    expect(Math.abs(mid.far.turn)).toBeLessThan(0.2);
  });

  it('shows the overshoot past rest as a little extra length', () => {
    const past = armPose(TILTED, -0.2);
    expect(past.far.len).toBeCloseTo(1 + k.overLen * 0.2);
    expect(past.far.alpha).toBe(1);
  });

  it('carries the shot in the cup along the same path: exact at the ends, through the pivot between', () => {
    expect(armSeat(TILTED, 0)[0]).toBeCloseTo(TILTED.seatFar[0]);
    expect(armSeat(TILTED, 0)[1]).toBeCloseTo(TILTED.seatFar[1]);
    expect(armSeat(TILTED, 1)[0]).toBeCloseTo(TILTED.seatNear[0]);
    expect(armSeat(TILTED, 1)[1]).toBeCloseTo(TILTED.seatNear[1]);
    const mid = armSeat(TILTED, 0.5);
    const d = Math.hypot((mid[0] - TILTED.pivot[0]) * TILTED.aspect, mid[1] - TILTED.pivot[1]);
    expect(d).toBeLessThan(0.1);
  });

  it('leaves a turned arm exactly as it was', () => {
    expect(armPose(ARM_A, 0.3).far.len).toBeUndefined();
    expect(armPose({ ...TILTED, mode: 'turn' }, 0.3).far.scale).not.toBe(1);
  });
});

describe('a tilted arm under a pull', () => {
  const { gap, hold, crossMs } = ARM.tilt;

  it('follows the pull on its side, never closer to the crossing than the gap', () => {
    expect(tiltTarget(0, false)).toEqual({ s: 0, near: false });
    expect(tiltTarget(0.25, false).s).toBeCloseTo((0.5 - gap) * 0.5);
    expect(tiltTarget(0.5, false)).toEqual({ s: 0.5 - gap, near: false });
    expect(tiltTarget(1, true)).toEqual({ s: 1, near: true });
    expect(tiltTarget(0.5, true).s).toBeCloseTo(0.5 + gap);
  });

  it('changes side only past the middle by the hold, and back only below it by the hold', () => {
    expect(tiltTarget(0.5 + hold * 0.5, false).near).toBe(false);
    expect(tiltTarget(0.5 + hold, false).near).toBe(true);
    expect(tiltTarget(0.5 - hold * 0.5, true).near).toBe(true);
    expect(tiltTarget(0.5 - hold, true).near).toBe(false);
    // Never end-on while held: every swing it rests at is at least the gap from the crossing.
    for (let p = 0; p <= 1.0001; p += 0.01)
      for (const near of [false, true])
        expect(Math.abs(tiltTarget(p, near).s - 0.5)).toBeGreaterThanOrEqual(gap - 1e-9);
  });

  it('crosses over in a moment, easing in and out', () => {
    expect(crossingSwing(0.4, 0.6, 0)).toBeCloseTo(0.4);
    expect(crossingSwing(0.4, 0.6, crossMs / 2)).toBeCloseTo(0.5);
    expect(crossingSwing(0.4, 0.6, crossMs)).toBe(0.6);
    expect(crossingSwing(0.4, 0.6, crossMs * 9)).toBe(0.6);
  });
});

describe('the arms in the data', () => {
  it("are tilted when their tips lie on about one line, and carry the cup between the frames' seats", () => {
    for (const [id, art] of Object.entries(NEW_LAUNCHER_ART)) {
      const parts = newArmParts(id, art);
      if (!parts) continue;
      const turn = Math.abs(swingTurn(parts.arm));
      expect(turn, id).toBeGreaterThan(0.3);
      expect(turn, id).toBeLessThan(2 * Math.PI - 0.3);
      // The kit's rule: within 35 degrees of one straight line through the pivot is a tilt.
      const apart = Math.abs(Math.cos(armAxis(parts.arm, 1) - armAxis(parts.arm, 0)));
      const straight = Math.cos(armAxis(parts.arm, 1) - armAxis(parts.arm, 0)) < 0;
      const tilt = straight && apart >= Math.cos((35 * Math.PI) / 180);
      if (art.parts?.mode) expect(parts.arm.mode === 'tilt', id).toBe(tilt);
      expect(armSeat(parts.arm, 1)[1], id).toBeCloseTo(art.seats[1][1], 6);
    }
  });
});
