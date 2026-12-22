import { describe, expect, it } from 'vitest';

import {
  LEAD_MAX_S,
  flightSeconds,
  leadPoint,
  predictMotion,
  type Leadable,
} from '../../src/scenes/carnival/aimLead';
import { stepMotion, type Motion } from '../../src/scenes/carnival/behaviours';
import { BOLT_SPEED } from '../../src/scenes/carnival/carnival.data';
import { gapTo, type AimEntry } from '../../src/scenes/carnival/controls/aimRules';
import { ringOnBody } from '../../src/scenes/carnival/controls/shotPlan';
import { assistLine, snapLanding } from '../../src/scenes/carnival/controls/slingRules';

const bounds = { left: 0, right: 720, top: 100, bottom: 1200 };
const muzzle = { x: 360, y: 1300 };

function motion(over: Partial<Motion>): Motion {
  return {
    x: 360,
    y: 500,
    vx: 0,
    vy: 0,
    age: 1,
    dir: 1,
    phase: 0,
    cx: 360,
    cy: 500,
    amp: 0,
    life: Infinity,
    leaving: false,
    entered: true,
    ...over,
  };
}

function target(m: Motion, behaviour: Leadable['def']['behaviour'], isBoss = false): Leadable {
  return { x: m.x, y: m.y, m, size: 100, speedScale: 1, isBoss, def: { behaviour, speed: 300 } };
}

describe('leading a moving target (the snap that landed above small creatures)', () => {
  it('a still target is aimed where it is', () => {
    const t = target(motion({}), 'straight');
    expect(leadPoint(t, muzzle, bounds)).toEqual({ x: 360, y: 500 });
  });

  it('a bouncing creature falling fast is aimed below where it is now, by its fall over the flight', () => {
    const m = motion({ vy: 520, y: 400 });
    const t = target(m, 'bounce');
    const at = leadPoint(t, muzzle, bounds);
    const s = flightSeconds(Math.hypot(at.x - muzzle.x, at.y - muzzle.y));
    expect(at.y).toBeGreaterThan(400 + 520 * s * 0.8);
    // The led point is where its own motion puts it when the bomb arrives.
    const ahead = { ...m };
    for (let left = s; left > 1e-6; left -= Math.min(1 / 60, left))
      stepMotion('bounce', ahead, Math.min(1 / 60, left), bounds, 300, 100);
    // Within a few px (the prediction steps at 30 Hz; the smallest hit radius is 34 px).
    expect(Math.hypot(at.x - ahead.x, at.y - ahead.y)).toBeLessThan(12);
  });

  it('never leads by more than the flight time warrants', () => {
    const m = motion({ vx: 400, y: 300 });
    const at = leadPoint(target(m, 'straight'), muzzle, bounds);
    const s = flightSeconds(Math.hypot(at.x - muzzle.x, at.y - muzzle.y));
    expect(at.x - 360).toBeLessThanOrEqual(400 * s + 1);
    expect(flightSeconds(1e6)).toBe(LEAD_MAX_S);
    expect(flightSeconds(BOLT_SPEED)).toBeCloseTo(Math.min(1, LEAD_MAX_S));
  });

  it('a faster launcher leads less', () => {
    const m = motion({ vx: 400, y: 300 });
    const slow = leadPoint(target(m, 'straight'), muzzle, bounds, 0.8);
    const fast = leadPoint(target(m, 'straight'), muzzle, bounds, 1.3);
    expect(slow.x).toBeGreaterThan(fast.x);
  });

  it('a boss is aimed where it stands (its script moves it)', () => {
    const m = motion({ vy: 500 });
    expect(leadPoint(target(m, 'bounce', true), muzzle, bounds)).toEqual({ x: 360, y: 500 });
  });

  it('predicting does not move the target itself', () => {
    const m = motion({ vx: 300 });
    predictMotion('straight', m, 0.4, bounds, 300, 100);
    expect(m.x).toBe(360);
  });
});

describe('a led entry still answers to where the player sees it', () => {
  const seenAt = { x: 360, y: 500 };
  const led: AimEntry = { id: 4, t: { x: 360, y: 640, r: 40 }, seen: seenAt };

  it('a landing on the seen body snaps onto the led point', () => {
    expect(gapTo(led, 360, 500)).toBe(-40);
    expect(snapLanding(seenAt, [led])?.t).toEqual(led.t);
  });

  it('a line through the seen body counts as through it, and is not bent away', () => {
    const angle = Math.atan2(500 - muzzle.y, 360 - muzzle.x);
    const line = assistLine(muzzle, angle, [led], { first: false, strength: 1, forgiving: false });
    expect(line.entry?.id).toBe(4);
  });
});

describe('the ring stands on the body', () => {
  const entry = { id: 7, t: { x: 360, y: 500, r: 40 } };
  const contact = { x: 360, y: 556 };

  it('when the line reaches the creature it was aimed at, the ring is on its centre, not a radius short', () => {
    const preview = {
      points: [muzzle, contact],
      end: contact,
      hit: { id: 7 } as never,
      bounced: false,
    };
    const ring = ringOnBody(muzzle, { x: 360, y: 500 }, preview, entry);
    expect(ring?.end).toEqual({ x: 360, y: 500 });
  });

  it('something else in the way keeps the ring where the bomb will burst', () => {
    const preview = {
      points: [muzzle, contact],
      end: contact,
      hit: { id: 9 } as never,
      bounced: false,
    };
    expect(ringOnBody(muzzle, { x: 360, y: 500 }, preview, entry)).toBeNull();
  });

  it('a throw that falls short of the body is not drawn onto it', () => {
    const preview = { points: [muzzle], end: { x: 360, y: 800 }, hit: null, bounced: false };
    expect(ringOnBody(muzzle, { x: 360, y: 800 }, preview, entry)).toBeNull();
    expect(ringOnBody(muzzle, { x: 360, y: 520 }, preview, entry)?.end).toEqual({ x: 360, y: 500 });
  });
});
