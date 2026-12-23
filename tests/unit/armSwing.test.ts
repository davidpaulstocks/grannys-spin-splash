/**
 * A two-part rig's arm. The rules are fed a made-up trebuchet; the real data is checked by what holds
 * for every launcher whose data names an arm (none today means those checks have nothing to do).
 */

import { describe, expect, it } from 'vitest';

import { NEW_LAUNCHER_ART } from '../../src/scenes/carnival/launchers/art/newArt.data';
import { ARM } from '../../src/scenes/carnival/launchers/art/newArtLook.data';
import { newArmParts } from '../../src/scenes/carnival/launchers/art/newArtRules';
import {
  armPose,
  armSeat,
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

describe('the arms in the data', () => {
  it("turn well short of a full circle and carry the cup between the frames' seats", () => {
    for (const [id, art] of Object.entries(NEW_LAUNCHER_ART)) {
      const parts = newArmParts(id, art);
      if (!parts) continue;
      const turn = Math.abs(swingTurn(parts.arm));
      expect(turn, id).toBeGreaterThan(0.3);
      expect(turn, id).toBeLessThan(2 * Math.PI - 0.3);
      expect(armSeat(parts.arm, 1)[1], id).toBeCloseTo(art.seats[1][1], 6);
    }
  });
});
