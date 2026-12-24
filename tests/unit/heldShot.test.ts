/**
 * A two-part rig's shot waits in the cup until the arm swings back to rest, then flies from there to
 * the same aim; a shot held from an earlier release is set off when the next one is fired. Bolts are
 * stand-ins: only what the rules read and write.
 */

import type Phaser from 'phaser';
import { describe, expect, it } from 'vitest';

import { ARM } from '../../src/scenes/carnival/launchers/art/newArtLook.data';
import type { Bolt, SeatedLook } from '../../src/scenes/carnival/controls/fire.types';
import {
  flushHeld,
  holdBolt,
  startHeld,
  stepHeld,
  stepHeldShots,
} from '../../src/scenes/carnival/controls/heldShot';
import {
  armRestMs,
  releaseSwing,
  type ArmParts,
} from '../../src/scenes/carnival/rig/armSwingRules';

/** A picture that records what was asked of it. */
function fakeImg(): Phaser.GameObjects.Image & { laid: Record<string, unknown> } {
  const laid: Record<string, unknown> = {};
  const img = {
    laid,
    setTexture: (k: string) => ((laid.key = k), img),
    setDisplaySize: (w: number, h: number) => ((laid.size = [w, h]), img),
    setRotation: (r: number) => ((laid.rotation = r), img),
    setPosition: (x: number, y: number) => ((laid.at = [x, y]), img),
    clearTint: () => img,
    setAlpha: () => img,
    setVisible: (v: boolean) => ((laid.visible = v), img),
  };
  return img as unknown as Phaser.GameObjects.Image & { laid: Record<string, unknown> };
}

const SEATED: SeatedLook = { key: 'launcher_ammo_x', w: 40, h: 30, rotation: -1.2, at: 990 };

/** A bolt fired at (500, 100) from a muzzle at (300, 600). */
function bolt(over: Partial<Bolt> = {}): Bolt & { img: ReturnType<typeof fakeImg> } {
  return {
    img: fakeImg(),
    fixed: false,
    alive: true,
    x: 300,
    y: 600,
    prevX: 300,
    prevY: 600,
    angle: 0,
    left: 0,
    size: 1,
    pierce: 0,
    ricochets: 0,
    tier: 0,
    perfect: false,
    press: true,
    cageOnly: false,
    hits: new Set<number>(),
    seated: SEATED,
    ...over,
  } as Bolt & { img: ReturnType<typeof fakeImg> };
}

const AIM = { x: 500, y: 100, off: 0 };

describe('a shot held in the cup', () => {
  it('waits only for a rig that asks for it, and only when it was seen in the cup', () => {
    const b = bolt();
    expect(holdBolt(b, 1000, 0, AIM)).toBe(false);
    expect(b.held).toBeUndefined();
    expect(holdBolt(bolt({ seated: undefined }), 1000, 130, AIM)).toBe(false);
    expect(holdBolt(b, 1000, 130, AIM)).toBe(true);
    expect(b.held).toEqual({ at: 1000, until: 1130, ...AIM });
  });

  it('sits in the cup as it was drawn there, riding wherever the cup goes, until its time', () => {
    const b = bolt();
    holdBolt(b, 1000, 130, AIM);
    expect(stepHeld(b, 1050, { x: 320, y: 560 }, 30)).toBe(true);
    expect(b.img.laid).toMatchObject({
      key: SEATED.key,
      size: [40, 30],
      at: [320, 560],
      visible: true,
    });
    expect(stepHeld(b, 1100, { x: 340, y: 480 }, 30)).toBe(true);
    expect(b.img.laid.at).toEqual([340, 480]);
  });

  it('then flies from where the cup is toward the same aim, as far as planned', () => {
    const b = bolt({ exact: true });
    holdBolt(b, 1000, 130, AIM);
    expect(stepHeld(b, 1130, { x: 350, y: 400 }, 30)).toBe(false);
    expect(b.held).toBeUndefined();
    expect([b.x, b.y, b.prevX, b.prevY]).toEqual([350, 400, 350, 400]);
    expect(b.angle).toBeCloseTo(Math.atan2(100 - 400, 500 - 350));
    expect(b.left).toBeCloseTo(Math.hypot(150, 300));
    // Not exact: the usual overshoot is added; a fan's offset is kept.
    const c = bolt();
    holdBolt(c, 1000, 130, { ...AIM, off: 0.2 });
    startHeld(c, { x: 350, y: 400 }, 30);
    expect(c.left).toBeCloseTo(Math.hypot(150, 300) + 30);
    expect(c.angle).toBeCloseTo(Math.atan2(-300, 150) + 0.2);
  });

  it('each frame sits in the cup or leaves it, for every held bolt and only those', () => {
    const a = bolt();
    const b = bolt();
    const free = bolt();
    holdBolt(a, 1000, 130, AIM);
    holdBolt(b, 1000, 60, AIM);
    const launched: Bolt[] = [];
    stepHeldShots([a, b, free], 1070, { x: 330, y: 500 }, 30, (x) => launched.push(x));
    expect(launched).toEqual([b]);
    expect(a.held).toBeDefined();
    expect(a.img.laid.at).toEqual([330, 500]);
    expect(free.img.laid.at).toBeUndefined();
    stepHeldShots([a, b, free], 1131, { x: 340, y: 420 }, 30, (x) => launched.push(x));
    expect(launched).toEqual([b, a]);
  });

  it('is set off when the next shot is fired, never lost or doubled; a fan fired together stays held', () => {
    const a = bolt();
    const fanMate = bolt();
    holdBolt(a, 1000, 130, AIM);
    holdBolt(fanMate, 1000, 130, AIM);
    const launched: Bolt[] = [];
    // The same frame (a fan of the same release): nothing goes.
    flushHeld([a, fanMate], 1000, { x: 300, y: 600 }, 30, (b) => launched.push(b));
    expect(launched).toEqual([]);
    // A second shot 60 ms later: both go now, once each.
    flushHeld([a, fanMate], 1060, { x: 310, y: 590 }, 30, (b) => launched.push(b));
    expect(launched).toEqual([a, fanMate]);
    expect(a.held).toBeUndefined();
    flushHeld([a, fanMate], 1070, { x: 310, y: 590 }, 30, (b) => launched.push(b));
    expect(launched.length).toBe(2);
    // A bolt already burst is left alone.
    const gone = bolt({ alive: false });
    holdBolt(gone, 1000, 130, AIM);
    flushHeld([gone], 1100, { x: 0, y: 0 }, 30, (b) => launched.push(b));
    expect(launched.length).toBe(2);
  });
});

describe('how long it waits', () => {
  const arm: ArmParts = {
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

  it('is the moment the whip crosses rest on its way over', () => {
    const ms = armRestMs(arm, 1, true);
    expect(ms).toBeGreaterThan(80);
    expect(ms).toBeLessThan(ARM.whipMs);
    expect(releaseSwing(ms, 1, 0.2, true) ?? 1).toBeDefined();
    // At that moment the swing is at rest (0), just before it, still on the pull's side.
    const over = Math.abs(releaseSwing(ms + 1, 1, 0.2, true) ?? 0);
    expect(over).toBeLessThan(0.05);
  });

  it('is shorter after a weaker pull, nothing after a throw with no pull, the whole whip on a slow phone', () => {
    expect(armRestMs(arm, 0.3, true)).toBeLessThan(armRestMs(arm, 1, true));
    expect(armRestMs(arm, 0, true)).toBe(0);
    expect(armRestMs(arm, 1, false)).toBeCloseTo(ARM.whipMs);
  });
});
