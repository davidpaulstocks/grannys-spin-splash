import { describe, expect, it } from 'vitest';

import { HEAD } from '../../src/scenes/carnival/grounded/grounded.data';
import {
  hold,
  stepYaw,
  wantYaw,
  type Held,
  type HoldIn,
} from '../../src/scenes/carnival/grounded/headingRules';

const base = {
  id: 'cat',
  turn: 0.6,
  turnAt: 130,
  ageS: 5,
  squash: 0,
  aimPx: 1e9,
  rest: 0.3,
  vx: 0,
};
const held = (): Held => ({ yaw: 0, pitch: 0, roll: 0, rise: 0, deep: 1, swing: 0 });
const hin = (o: Partial<HoldIn>): HoldIn => ({
  cls: 'ground',
  id: 'cat',
  vx: 100,
  vy: 0,
  ageS: 1,
  phase: 0,
  turning: 0,
  stride: 0.5,
  walking: true,
  hop: 0,
  squash: 0,
  flungS: 0,
  back: 0,
  cheap: false,
  ...o,
});

describe('heading', () => {
  it('faces the way it travels, turning further than the old half-turn', () => {
    const r = wantYaw({ ...base, vx: 200 });
    expect(r).toBeGreaterThanOrEqual(HEAD.least);
    expect(r).toBeLessThanOrEqual(HEAD.most);
    expect(wantYaw({ ...base, vx: -200 })).toBeCloseTo(-r, 9);
  });
  it('scuttles a crab sideways, facing the camera', () => {
    expect(Math.abs(wantYaw({ ...base, id: 'crab', vx: 300 }))).toBeLessThanOrEqual(HEAD.sideways);
  });
  it('glances at the camera when new, hit or near the aim, and at rest takes its rest turn', () => {
    const go = Math.abs(wantYaw({ ...base, vx: 200 }));
    for (const o of [{ ageS: 0.1 }, { squash: 0.8 }, { aimPx: 50 }])
      expect(Math.abs(wantYaw({ ...base, vx: 200, ...o }))).toBeLessThan(go * 0.3);
    expect(wantYaw({ ...base, vx: 0 })).toBeCloseTo(0.3, 9);
  });
  it('comes round in an arc through the camera, never faster than the rate', () => {
    let yaw = 1;
    let crossed = false;
    for (let i = 0; i < 90; i++) {
      const next = stepYaw(yaw, -1, 1 / 60, 0.4);
      expect(Math.abs(next - yaw)).toBeLessThanOrEqual((HEAD.rate / 60) * 1.0001);
      if (yaw > 0 && next <= 0) crossed = true;
      yaw = next;
    }
    expect(crossed).toBe(true);
    expect(yaw).toBeLessThan(-0.9);
  });
});

describe('holding', () => {
  it("swings a walker's legs with its stride and sways its head against the step", () => {
    const a = hold(held(), hin({ stride: 0.5 }));
    const b = hold(held(), hin({ stride: 1.5 }));
    expect(a.swing).toBeGreaterThan(0);
    expect(b.swing).toBeLessThan(0);
    expect(hold(held(), hin({ cheap: true, stride: 0.25 })).yaw).toBe(0);
  });
  it('banks a flier into its turn and flaps; nose follows the climb', () => {
    const l = hold(held(), hin({ cls: 'fly', walking: false, turning: 0.4 }));
    expect(l.roll).toBeLessThan(0);
    expect(hold(held(), hin({ cls: 'fly', walking: false, vy: -400 })).pitch).toBeLessThan(0);
    expect(hold(held(), hin({ cls: 'fly', walking: false, vy: 400 })).pitch).toBeGreaterThan(0);
  });
  it('tumbles a flung creature round all three axes, along the way it was hit', () => {
    const r = hold(held(), hin({ flungS: 0.3, vx: 200 }));
    const l = hold(held(), hin({ flungS: 0.3, vx: -200 }));
    expect(r.yaw).toBeGreaterThan(0);
    expect(r.pitch).toBeLessThan(0);
    expect(r.roll).toBeGreaterThan(0);
    expect(l.yaw).toBeLessThan(0);
    expect(l.roll).toBeLessThan(0);
  });
  it('looks round while it goes behind cover, and not when fully in or out', () => {
    const mid = hold(held(), hin({ walking: false, back: 0.5, ageS: 0.2 }));
    expect(Math.abs(mid.yaw)).toBeGreaterThan(0.1);
    expect(hold(held(), hin({ walking: false, back: 1 })).yaw).toBe(0);
    expect(hold(held(), hin({ walking: false, back: 0 })).yaw).toBe(0);
  });
});
