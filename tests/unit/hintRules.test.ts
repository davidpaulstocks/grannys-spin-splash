import { describe, expect, it } from 'vitest';

import {
  DRYLING_HINT_AFTER_MS,
  HINT_IDLE_MS,
  ProgressWatch,
  drylingHandSpot,
  drylingHintDue,
  gestureHintDue,
} from '../../src/scenes/show/hintRules';

describe('the progress watch', () => {
  it('counts idle time while nothing rises, and starts again when something does', () => {
    const watch = new ProgressWatch<string>();
    watch.update([['a', 0]], 0);
    expect(watch.update([['a', 0]], 1000)).toBe(1000);
    expect(watch.update([['a', 0]], 1000)).toBe(2000);
    expect(watch.update([['a', 10]], 16)).toBe(0);
    expect(watch.risen).toBe(true);
  });

  it('does not count falling speeds or a newcomer on stage as progress', () => {
    const watch = new ProgressWatch<string>();
    watch.update([['a', 50]], 0);
    watch.update([['a', 40]], 500);
    expect(
      watch.update(
        [
          ['a', 30],
          ['b', 80],
        ],
        500,
      ),
    ).toBe(1000);
    expect(watch.risen).toBe(false);
  });

  it('forgets idle time on rest but not what has been won', () => {
    const watch = new ProgressWatch<string>();
    watch.update([['a', 0]], 16);
    watch.update([['a', 20]], 16);
    watch.update([['a', 20]], 3000);
    watch.rest();
    expect(watch.idleMs).toBe(0);
    expect(watch.risen).toBe(true);
  });
});

describe('when a gesture hand is due', () => {
  it('waits for the player to be stuck', () => {
    expect(gestureHintDue({ idleMs: 0, firstShow: false, risen: true })).toBe(false);
    expect(gestureHintDue({ idleMs: HINT_IDLE_MS - 1, firstShow: false, risen: false })).toBe(
      false,
    );
    expect(gestureHintDue({ idleMs: HINT_IDLE_MS, firstShow: false, risen: false })).toBe(true);
  });

  it("opens by itself in a newcomer's first show until a first speed is won", () => {
    expect(gestureHintDue({ idleMs: 0, firstShow: true, risen: false })).toBe(true);
    expect(gestureHintDue({ idleMs: 0, firstShow: true, risen: true })).toBe(false);
    expect(gestureHintDue({ idleMs: HINT_IDLE_MS, firstShow: true, risen: true })).toBe(true);
  });
});

describe('when the Dry-ling hand is due', () => {
  it('comes after a while without water, once', () => {
    expect(drylingHintDue(DRYLING_HINT_AFTER_MS - 1, false, false)).toBe(false);
    expect(drylingHintDue(DRYLING_HINT_AFTER_MS, false, false)).toBe(true);
    expect(drylingHintDue(DRYLING_HINT_AFTER_MS, true, false)).toBe(false);
    expect(drylingHintDue(DRYLING_HINT_AFTER_MS, false, true)).toBe(false);
  });

  it('stands beside it on the side with room', () => {
    const right = drylingHandSpot({ x: 400, y: 300 }, 60, 1280);
    expect(right.x).toBeGreaterThan(400);
    const left = drylingHandSpot({ x: 1200, y: 300 }, 60, 1280);
    expect(left.x).toBeLessThan(1200);
    expect(right.y).toBeGreaterThan(300);
  });
});
