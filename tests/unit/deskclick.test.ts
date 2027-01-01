import { afterEach, describe, expect, it } from 'vitest';

import { BOLT_SPEED } from '../../src/scenes/carnival/carnival.data';
import type { Bolt, Hittable } from '../../src/scenes/carnival/controls/fire.types';
import { setClickLock, takeLock, trackClick } from '../../src/scenes/carnival/deskclick/clickLock';
import { CLICK, DESKCLICK } from '../../src/scenes/carnival/deskclick/deskclick.data';
import {
  armDeskClick,
  clickReloadMs,
  deskClicking,
  forceDeskClick,
  heldThrowDue,
  mainOffset,
  pickClick,
} from '../../src/scenes/carnival/deskclick/deskclickRules';
import { bossHitFor, creatureDamage, LOB } from '../../src/scenes/carnival/skill/shotRules';
import { forceFinger } from '../../src/scenes/carnival/touchfix/touchState';
import { throwKindOf } from '../../src/systems/firstFifteen';

const entry = (id: number, x: number, y: number, more = {}) => ({
  id,
  t: { x, y, r: 40, ...more },
});

afterEach(() => {
  armDeskClick(false);
  forceDeskClick(null);
  forceFinger(null);
  setClickLock(null);
});

describe('point, click, hit (a mouse)', () => {
  it('is for the mouse scheme only, and has a switch', () => {
    forceFinger(false);
    expect(deskClicking()).toBe(false);
    armDeskClick(true);
    forceDeskClick(true);
    expect(deskClicking()).toBe(true);
    forceFinger(true);
    expect(deskClicking()).toBe(false);
    forceFinger(false);
    forceDeskClick(false);
    expect(deskClicking()).toBe(false);
  });

  it('takes the creature seen under or near the cursor, never one far off', () => {
    const a = { ...entry(1, 400, 300), seen: { x: 300, y: 300 } };
    const b = entry(2, 420, 300);
    expect(pickClick({ x: 305, y: 300 }, [a, b])?.id).toBe(1);
    expect(pickClick({ x: 415, y: 300 }, [a, b])?.id).toBe(2);
    expect(pickClick({ x: 300 + 40 + DESKCLICK.catchPx - 1, y: 300 }, [a])?.id).toBe(1);
    expect(pickClick({ x: 300, y: 300 + 40 + DESKCLICK.catchPx + 1 }, [a])).toBeNull();
    expect(pickClick({ x: 100, y: 145 }, [entry(3, 100, 90, { fixed: true })])?.id).toBeUndefined();
  });

  it('never throws with the button up, and holds its beat with it down', () => {
    for (const t of [0, 350, 5000, 1e6]) expect(heldThrowDue(false, t, 0, true)).toBe(false);
    expect(heldThrowDue(true, DESKCLICK.holdMs - 1, 0, true)).toBe(false);
    expect(heldThrowDue(true, DESKCLICK.holdMs, 0, true)).toBe(true);
    expect(heldThrowDue(true, DESKCLICK.holdMs, 0, false)).toBe(false);
  });

  it('a click is a full throw: no tink, a whole splash, counted as a tap', () => {
    expect(bossHitFor(true, 1, false, LOB).tink).toBe(true);
    const hit = bossHitFor(true, 1, false, CLICK);
    expect(hit.tink).toBe(false);
    expect(hit.damage).toBeGreaterThan(0.9);
    expect(creatureDamage(1, 4, CLICK, 0)).toBe(1);
    expect(throwKindOf(CLICK)).toBe('tap');
    expect(clickReloadMs(450, false)).toBe(180);
    expect(clickReloadMs(450, true)).toBe(DESKCLICK.bossReloadMs);
  });

  it('one bomb of a fan is the creature’s', () => {
    expect(mainOffset([-0.1, 0, 0.1])).toBe(0);
    expect(mainOffset([-0.035, 0.035])).toBe(-0.035);
  });

  it('a locked bomb meets a fast creature in a third of a second, past another in the way', () => {
    const bolt = {
      x: 0,
      y: 0,
      angle: 0,
      left: 600,
      speed: 1,
      hits: new Set<number>(),
      alive: true,
      cageOnly: false,
      pierce: 0,
      onlyId: undefined,
    } as unknown as Bolt;
    setClickLock({ id: 7, spot: { x: 600, y: 0 }, until: Infinity, where: null });
    takeLock(bolt);
    expect(bolt.onlyId).toBe(7);
    const mover = { id: 7, x: 600, y: 0, r: 30, kind: 'target', ref: {} } as Hittable;
    let t = 0;
    while (Math.hypot(mover.x - bolt.x, mover.y - bolt.y) > 30 && t < 2) {
      mover.y += 400 / 60;
      expect(trackClick(bolt, [mover], 1 / 60)).toBe(true);
      const step = Math.min(bolt.left, (BOLT_SPEED * (bolt.speed ?? 1)) / 60);
      bolt.x += Math.cos(bolt.angle) * step;
      bolt.y += Math.sin(bolt.angle) * step;
      t += 1 / 60;
    }
    expect(t).toBeLessThanOrEqual(DESKCLICK.flightS + 0.02);
    expect(t).toBeGreaterThan(0.2);
    // The creature gone, the bomb comes down where it was and may meet what stands there.
    expect(trackClick(bolt, [], 1 / 60)).toBe(true);
    expect(bolt.onlyId).toBeUndefined();
    expect(trackClick(bolt, [], 1 / 60)).toBe(false);
  });

  it('a pooled bomb forgets its last lock', () => {
    const bolt = {
      x: 0,
      y: 0,
      angle: 0,
      left: 600,
      hits: new Set<number>(),
      cageOnly: false,
    } as unknown as Bolt;
    setClickLock({ id: 7, spot: { x: 600, y: 0 }, until: Infinity, where: null });
    takeLock(bolt);
    setClickLock(null);
    takeLock(bolt);
    expect(trackClick(bolt, [], 1 / 60)).toBe(false);
  });
});
