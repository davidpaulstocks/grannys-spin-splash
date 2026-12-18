import { describe, expect, it } from 'vitest';

import { WATER_PARTICLE_SPEED } from '../../src/actorConfig';
import {
  FLIGHT_ARC_SHARE,
  FLIGHT_FAR_SECONDS,
  FLIGHT_MAX_SECONDS,
  FLIGHT_MIN_SECONDS,
} from '../../src/entities/waterParticle/flight.data';
import {
  arcGravity,
  flightProfile,
  flightSeconds,
  isSlowed,
  profileSeconds,
} from '../../src/entities/waterParticle/flightRules';
import { depthProfileFor } from '../../src/scenes/concert/depthProfile';
import { restMuzzleY } from '../../src/scenes/show/rig/rigRules';

const natural = (d: number): number => d / WATER_PARTICLE_SPEED;
/** The 1280x720 box's Garden wall and an upright phone's view (414x896: 720 wide, 1558 tall). */
const WIDE = { bottom: 720, height: 720, portrait: false };
const PHONE = { bottom: 1139, height: 1558, portrait: true };
const WIDE_WALL = { x: 110, y: 130, width: 1060, height: 360 };
const PHONE_WALL = { x: 304, y: -175, width: 672, height: 1010 };

describe('flight time by distance', () => {
  it('the far row always takes the far time, the nearer ones a share of it', () => {
    const p = flightProfile(460, 130);
    expect(p.farPx).toBe(330);
    expect(profileSeconds(p, 330)).toBeCloseTo(FLIGHT_FAR_SECONDS, 5);
    expect(profileSeconds(p, 165)).toBeCloseTo(FLIGHT_FAR_SECONDS / 2, 5);
  });

  it('never flies faster than the natural speed and is clamped', () => {
    const p = flightProfile(460, 130);
    expect(flightSeconds(p, 2000, natural(2000))).toBeLessThanOrEqual(
      Math.max(FLIGHT_MAX_SECONDS, natural(2000)),
    );
    expect(flightSeconds(p, 5, natural(5))).toBeGreaterThanOrEqual(FLIGHT_MIN_SECONDS);
    expect(flightSeconds(null, 300, natural(300))).toBe(natural(300));
    expect(flightSeconds(p, 3000, natural(3000))).toBe(natural(3000));
  });

  it('a wide screen gets the flight times an upright phone has naturally', () => {
    const wide = depthProfileFor(WIDE, WIDE_WALL);
    const phone = depthProfileFor(PHONE, PHONE_WALL);
    const wideFar = flightSeconds(wide, wide.farPx, natural(wide.farPx));
    const phoneFar = flightSeconds(phone, phone.farPx, natural(phone.farPx));
    expect(Math.abs(wideFar - phoneFar)).toBeLessThan(0.02);
    expect(natural(wide.farPx)).toBeLessThan(0.3);
    expect(wideFar).toBeGreaterThan(0.55);
  });

  it('leaves the reference phone untouched', () => {
    const phone = depthProfileFor(PHONE, PHONE_WALL);
    for (const share of [0.2, 0.5, 0.8, 1]) {
      const d = phone.farPx * share;
      expect(isSlowed(flightSeconds(phone, d, natural(d)), natural(d))).toBe(false);
    }
  });

  it('slows wide shots and gives them an arc that sags a share of the distance', () => {
    const wide = depthProfileFor(WIDE, WIDE_WALL);
    const d = 200;
    const t = flightSeconds(wide, d, natural(d));
    expect(isSlowed(t, natural(d))).toBe(true);
    const sag = 0.5 * arcGravity(d, t) * t * t;
    expect(sag / d).toBeCloseTo(FLIGHT_ARC_SHARE, 5);
  });

  it('the muzzle stands higher on a tall rig and the profile follows the view', () => {
    expect(restMuzzleY(720, 720, false)).toBeLessThan(720);
    expect(depthProfileFor(PHONE, PHONE_WALL).farPx).toBeGreaterThan(
      depthProfileFor(WIDE, WIDE_WALL).farPx * 2,
    );
  });
});
