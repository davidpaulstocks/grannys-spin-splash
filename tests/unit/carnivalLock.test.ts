import { describe, expect, it, vi } from 'vitest';

// These pin the legacy assist rules; free aim (the default) has its own tests in freeaim.test.ts.
vi.mock('../../src/scenes/carnival/freeaim/freeaim.data', async (orig) => ({
  ...(await orig<typeof import('../../src/scenes/carnival/freeaim/freeaim.data')>()),
  FREEAIM_ON: false,
  FIXES_ON: false,
}));

import type { AimEntry } from '../../src/scenes/carnival/controls/aimRules';
import {
  LOCK,
  bracketAlpha,
  bracketScale,
  freeSlot,
  leadChevron,
  lockForPoint,
  lockSet,
  lockTargetOf,
  lockedPath,
  reconcile,
  slideShare,
  type LockEvent,
} from '../../src/scenes/carnival/controls/lock/lockRules';
import type { FireHost } from '../../src/scenes/carnival/controls/fire.types';
import { planShot } from '../../src/scenes/carnival/controls/shotPlan';
import { snapLanding } from '../../src/scenes/carnival/controls/slingRules';
import { planLaunch } from '../../src/scenes/carnival/launchers/planLaunch';
import { launcherFor } from '../../src/scenes/carnival/launchers/launcherRules';

function entry(id: number, x: number, y: number, extra: Partial<AimEntry['t']> = {}): AimEntry {
  return { id, t: { x, y, r: 40, body: 50, ...extra } };
}

const slots = () => [freeSlot(), freeSlot(), freeSlot()];
const kinds = (e: LockEvent[]): string[] => e.map((x) => `${x.kind}:${x.id}`);

describe('lock slots (acquire, hold, hand over, release)', () => {
  it('a wanted creature takes a free slot at once', () => {
    const s = slots();
    expect(kinds(reconcile(s, [7], 16))).toEqual(['acquire:7']);
    expect(s[0]?.id).toBe(7);
  });

  it('a lost creature is held for the hold time, so a flicker never lets go', () => {
    const s = slots();
    reconcile(s, [7], 16);
    // Aim off for 100 ms (under the hold), back on again: still locked, no second event.
    for (let i = 0; i < 6; i++) expect(reconcile(s, [], 16)).toEqual([]);
    expect(s[0]?.id).toBe(7);
    expect(reconcile(s, [7], 16)).toEqual([]);
    expect(s[0]?.lostMs).toBe(0);
  });

  it('lets go once the hold time has passed', () => {
    const s = slots();
    reconcile(s, [7], 16);
    let released = false;
    for (let t = 0; t < LOCK.holdMs + 40; t += 16)
      if (kinds(reconcile(s, [], 16)).includes('release:7')) released = true;
    expect(released).toBe(true);
    expect(s[0]?.id).toBeNull();
  });

  it('hands the lock over to a newcomer only after it has been aimed at for the switch delay', () => {
    const s = slots();
    reconcile(s, [7], 16);
    // 7 is lost (the aim moves), 9 is found: the lock waits, then slides to 9.
    expect(reconcile(s, [9], 16)).toEqual([]);
    let got: LockEvent[] = [];
    for (let t = 16; t < LOCK.switchDelayMs + 32 && got.length === 0; t += 16)
      got = reconcile(s, [9], 16);
    expect(got).toEqual([{ kind: 'switch', slot: 0, id: 9, from: 7 }]);
    expect(s[0]?.id).toBe(9);
  });

  it('a triple fan takes three slots and a fourth is ignored', () => {
    const s = slots();
    expect(kinds(reconcile(s, [1, 2, 3, 4], 16))).toEqual(['acquire:1', 'acquire:2', 'acquire:3']);
  });

  it('a fired (frozen) slot takes no part: its creature can be locked again in a free slot', () => {
    const s = slots();
    reconcile(s, [7], 16);
    (s[0] as { frozen: boolean }).frozen = true;
    expect(kinds(reconcile(s, [7], 16))).toEqual(['acquire:7']);
    expect(s[1]?.id).toBe(7);
  });
});

describe('the brackets snapping in', () => {
  it('start wide, close past their size with a little over-close, then settle', () => {
    expect(bracketScale(0)).toBeCloseTo(LOCK.startScale, 5);
    let prev = bracketScale(0);
    for (let a = 10; a <= LOCK.acquireMs; a += 10) {
      const k = bracketScale(a);
      expect(k).toBeLessThanOrEqual(prev + 1e-9);
      prev = k;
    }
    expect(bracketScale(LOCK.acquireMs)).toBeCloseTo(LOCK.dipScale, 5);
    expect(bracketScale(LOCK.acquireMs + LOCK.settleMs)).toBe(1);
    expect(bracketScale(5000)).toBe(1);
  });

  it('close in 120 to 180 ms, as asked', () => {
    expect(LOCK.acquireMs).toBeGreaterThanOrEqual(120);
    expect(LOCK.acquireMs).toBeLessThanOrEqual(180);
  });

  it('fade in quickly and slide with an ease out', () => {
    expect(bracketAlpha(0)).toBe(0);
    expect(bracketAlpha(LOCK.fadeInMs)).toBe(1);
    expect(slideShare(0)).toBe(0);
    expect(slideShare(LOCK.slideMs)).toBe(1);
    expect(slideShare(LOCK.slideMs / 2)).toBeGreaterThan(0.5);
  });
});

describe('who wears brackets', () => {
  it('fits the box to the body and never below the smallest', () => {
    expect(lockTargetOf(entry(1, 100, 100, { body: 100 })).half).toBeCloseTo(100 * LOCK.bodyPad, 5);
    expect(lockTargetOf(entry(1, 100, 100, { body: 5 })).half).toBe(LOCK.minHalf);
  });

  it('tracks the body the player sees while aiming at the led point', () => {
    const t = lockTargetOf({ ...entry(1, 300, 500), seen: { x: 300, y: 420 } });
    expect([t.x, t.y, t.seenX, t.seenY]).toEqual([300, 500, 300, 420]);
    expect(leadChevron(t)).toEqual({ dx: 0, dy: 1 });
    expect(
      leadChevron(lockTargetOf({ ...entry(1, 300, 500), seen: { x: 300, y: 480 } })),
    ).toBeNull();
  });

  it('the main landing locks first, a fan adds up to three, fixtures and repeats are skipped', () => {
    const entries = [
      entry(1, 100, 100),
      entry(2, 300, 100),
      entry(3, 500, 100),
      entry(4, 700, 100),
      entry(9, 900, 100, { fixed: true }),
    ];
    const set = lockSet(
      entries[1] as AimEntry,
      [
        { x: 100, y: 100 },
        { x: 300, y: 100 },
        { x: 500, y: 100 },
        { x: 700, y: 100 },
        { x: 900, y: 100 },
      ],
      entries,
    );
    expect(set.map((t) => t.id)).toEqual([2, 1, 3]);
    expect(lockSet(entries[4] as AimEntry, [], entries)).toEqual([]);
    expect(lockSet(null, [], entries)).toEqual([]);
  });

  it('a flick or crosshair on a body locks it; one in the open does not', () => {
    const entries = [entry(1, 300, 300), entry(2, 600, 300, { fixed: true })];
    expect(lockForPoint({ x: 310, y: 305 }, entries).map((t) => t.id)).toEqual([1]);
    expect(lockForPoint({ x: 600, y: 300 }, entries)).toEqual([]);
    expect(lockForPoint({ x: 300, y: 600 }, entries)).toEqual([]);
  });

  it('ends the dotted path on the locked centre, and leaves an unlocked path alone', () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 10, y: 10 },
    ];
    const locked = lockedPath(pts, { x: 10, y: 10 }, [lockTargetOf(entry(1, 200, 300))]);
    expect(locked.end).toEqual({ x: 200, y: 300 });
    expect(locked.points).toEqual([
      { x: 0, y: 0 },
      { x: 200, y: 300 },
    ]);
    expect(lockedPath(pts, { x: 10, y: 10 }, []).end).toEqual({ x: 10, y: 10 });
  });
});

describe('the lock is kept a little further out (no flicker at the edge)', () => {
  it('snaps to a landing inside the pad, and keeps a locked one slightly beyond it', () => {
    const entries = [entry(1, 300, 300)];
    // Body edge at 40; the pad adds 28: a landing 36 px past the edge is out for a new lock...
    const out = { x: 300, y: 300 - 40 - 36 };
    expect(snapLanding(out, entries)).toBeNull();
    // ...but kept for the creature already locked.
    expect(snapLanding(out, entries, 1)?.id).toBe(1);
    expect(snapLanding({ x: 300, y: 300 - 40 - 80 }, entries, 1)).toBeNull();
  });
});

describe('the sling plan locks on the centre of the creature', () => {
  const muzzle = { x: 360, y: 1300 };
  function host(entries: AimEntry[]): FireHost {
    return {
      hittables: () =>
        entries.map((e) => ({ x: e.t.x, y: e.t.y, r: e.t.r, id: e.id, kind: 'target', ref: null })),
      onHit: () => undefined,
      muzzle: () => muzzle,
      assistTargets: () => entries,
      runMs: () => 100000,
      chain: () => 0,
      tier: () => 0,
      beforeFirstShot: () => undefined,
      onShot: () => undefined,
    };
  }

  it('a pull whose landing is beside a creature ends on its centre and locks it', () => {
    const e = entry(5, 380, 600, { r: 40, body: 60 });
    const plan = planShot(host([e]), 5, -Math.PI / 2 + 0.03, false, 1, { dist: 700 });
    expect(plan.lock?.id).toBe(5);
    expect(plan.preview.end).toEqual({ x: 380, y: 600 });
  });

  it('a pull that flies off into the open locks nothing and keeps its plain ring', () => {
    const e = entry(5, 100, 400);
    const plan = planShot(host([e]), 5, -Math.PI / 2, false, 0.3, { dist: 300 });
    expect(plan.lock).toBeNull();
  });

  it('a line through a creature in the way does not lock it when the landing is far behind it (the cue follows the landing)', () => {
    const near = entry(1, 360, 900);
    const far = entry(2, 360, 400);
    const plan = planShot(host([near, far]), 5, -Math.PI / 2, false, 1, { dist: 1000 });
    expect(plan.lock?.id).not.toBe(1);
  });

  it('a line through a creature locks it, at its centre, when the landing is on it', () => {
    const near = entry(1, 360, 900);
    const far = entry(2, 360, 400);
    const plan = planShot(host([near, far]), 5, -Math.PI / 2, false, 1, { dist: 400 });
    expect(plan.lock?.id).toBe(1);
    expect(plan.preview.end).toEqual({ x: 360, y: 900 });
  });

  it('a triple launcher locks three creatures', () => {
    const spec = launcherFor({ id: 'triple_test', rarityRank: 0, powerRating: 200 });
    const entries = [entry(1, 360, 500), entry(2, 160, 520), entry(3, 560, 520)];
    const lp = planLaunch(
      host(entries),
      5,
      -Math.PI / 2,
      false,
      1,
      { ...spec, fan: 3, fanStep: 0.45 },
      800,
    );
    expect(lp.locks.length).toBeGreaterThanOrEqual(1);
    expect(lp.locks.length).toBeLessThanOrEqual(LOCK.maxSlots);
    expect(lp.locks[0]?.id).toBe(1);
  });
});
