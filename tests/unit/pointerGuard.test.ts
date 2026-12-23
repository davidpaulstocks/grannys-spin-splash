import { afterEach, describe, expect, it } from 'vitest';

import type Phaser from 'phaser';

import {
  claim,
  isClaimed,
  resetClaimsForTest,
  unclaim,
} from '../../src/scenes/carnival/controls/schemeTypes';
import { guardPointers } from '../../src/ui/pointerGuard';

type Fn = (p?: { id: number }) => void;

/** A press zone that only knows how to hold listeners and fire them. */
function fakeZone() {
  const on = new Map<string, Fn[]>();
  const add = (ev: string, f: Fn) => on.set(ev, [...(on.get(ev) ?? []), f]);
  const zone = {
    on: (ev: string, f: Fn) => (add(ev, f), zone),
    once: (ev: string, f: Fn) => (add(ev, f), zone),
    emit: (ev: string, p?: { id: number }) => (on.get(ev) ?? []).forEach((f) => f(p)),
  };
  return zone;
}

describe('a button pointer guard', () => {
  afterEach(() => resetClaimsForTest());
  const guard = { claimPointer: claim, releasePointer: unclaim };

  it('claims on the press and lets go on the release', () => {
    const z = fakeZone();
    guardPointers(z as unknown as Phaser.GameObjects.Zone, guard);
    z.emit('pointerdown', { id: 1 });
    expect(isClaimed(1)).toBe(true);
    z.emit('pointerup', { id: 1 });
    expect(isClaimed(1)).toBe(false);
  });

  it('lets go when the button is destroyed under the finger (a retry that pressed itself)', () => {
    const z = fakeZone();
    guardPointers(z as unknown as Phaser.GameObjects.Zone, guard);
    z.emit('pointerdown', { id: 1 });
    z.emit('destroy');
    // Before 2026-12-23 pointer 1 stayed claimed and every later tap on a phone was ignored.
    expect(isClaimed(1)).toBe(false);
  });

  it('a destroyed button never lets go a pointer it did not hold', () => {
    const z = fakeZone();
    guardPointers(z as unknown as Phaser.GameObjects.Zone, guard);
    claim(2);
    z.emit('pointerdown', { id: 1 });
    z.emit('pointerout', { id: 1 });
    z.emit('destroy');
    expect(isClaimed(2)).toBe(true);
  });
});
