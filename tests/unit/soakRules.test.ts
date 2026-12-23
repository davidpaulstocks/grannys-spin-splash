import { describe, expect, it } from 'vitest';

import { LIGHT } from '../../src/scenes/carnival/impact/impact.data';
import { killGlowPx } from '../../src/scenes/carnival/impact/impactRules';
import { BONK, PIPS, SENDOFF, SOAK } from '../../src/scenes/carnival/impact/soak.data';
import {
  bonkLadder,
  bonkStep,
  capHp,
  finalShare,
  hitBoost,
  outstayers,
  pipCount,
  pipFill,
  sendOffFor,
  soakDrops,
  soakShare,
  softGold,
  wetLook,
} from '../../src/scenes/carnival/impact/soakRules';
import { SOAK_HIT_GOLD } from '../../src/scenes/carnival/splash.data';
import { TARGET_DEFS } from '../../src/scenes/carnival/targets.data';

describe('a splash that does not finish its target', () => {
  it('never makes anything tougher, and caps how many splashes anything needs', () => {
    for (const d of TARGET_DEFS.filter((x) => !x.boss)) {
      for (const scale of [0.25, 1, 1.35, 2.05, 4]) {
        const hp = capHp(d.hp, scale, d.shield, d.kind);
        expect(hp).toBeGreaterThanOrEqual(1);
        expect(hp).toBeLessThanOrEqual(Math.max(1, Math.ceil(d.hp * scale)));
        const cap = d.kind === 'giant' ? SOAK.maxSplashesGiant : SOAK.maxSplashes;
        expect(hp + d.shield).toBeLessThanOrEqual(Math.max(cap, 1 + d.shield));
      }
    }
    expect(capHp(1, 1, 0, 'plain')).toBe(1);
    // The hit cap: a one-hit creature stays one hit in every lap.
    expect(capHp(1, 3, 0, 'plain')).toBe(1);
    expect(capHp(32, 1, 0, 'giant')).toBe(SOAK.maxSplashesGiant);
  });

  it('one hit stays the default: most kinds on the wall fall to one splash', () => {
    const wall = TARGET_DEFS.filter((d) => !d.boss && d.kind !== 'singer');
    const one = wall.filter((d) => capHp(d.hp, 1, d.shield, d.kind) + d.shield === 1);
    expect(one.length / wall.length).toBeGreaterThan(0.75);
  });

  it('kicks harder with every splash, up to the cap, and not at all for a one-hit target', () => {
    expect(hitBoost(1, 1)).toBe(1);
    let last = 1;
    for (let k = 1; k <= 5; k++) {
      const b = hitBoost(k, 6);
      expect(b).toBeGreaterThan(last);
      last = b;
    }
    expect(hitBoost(5, 6)).toBeCloseTo(SOAK.boostMax);
    expect(hitBoost(99, 6)).toBeCloseTo(SOAK.boostMax);
  });

  it('pays every splash a share, and the pool plus the send-off is the whole prize', () => {
    for (const [base, total] of [
      [240, 8],
      [40, 5],
      [28, 4],
      [140, 4],
      [30, 3],
    ] as const) {
      const each = softGold(base, total);
      expect(each).toBeGreaterThanOrEqual(SOAK_HIT_GOLD);
      const all = each * (total - 1) + base * finalShare(total);
      expect(all).toBeGreaterThanOrEqual(base * 0.98);
      expect(all).toBeLessThanOrEqual(base + SOAK_HIT_GOLD * (total - 1));
    }
    expect(finalShare(1)).toBe(1);
    expect(softGold(10, 1)).toBe(SOAK_HIT_GOLD);
  });

  it('sounds a note that only climbs, the send-off on top', () => {
    for (const total of [2, 3, 5, 6, 8, 12]) {
      let last = -1;
      for (let k = 1; k <= total; k++) {
        const s = bonkStep(k, total);
        expect(s).toBeGreaterThanOrEqual(last);
        expect(s).toBeLessThan(BONK.steps);
        last = s;
      }
      expect(bonkStep(total, total)).toBe(BONK.steps - 1);
      expect(bonkStep(total - 1, total)).toBeLessThan(BONK.steps - 1);
    }
    expect([1, 2, 3].map((k) => bonkStep(k, 3))).toEqual([0, 1, BONK.steps - 1]);
  });

  it('builds its ladder from the chord sounding now, rising', () => {
    const ladder = bonkLadder([48, 52, 55], BONK.floorMidi, BONK.steps);
    expect(ladder).toHaveLength(BONK.steps);
    for (let i = 1; i < ladder.length; i++) expect(ladder[i]).toBeGreaterThan(ladder[i - 1] ?? 0);
    for (const m of ladder) expect([0, 4, 7]).toContain(m % 12);
    expect(bonkLadder([], 57, 4)).toHaveLength(4);
  });

  it('shows two to five drops, empty before the first splash and full exactly at the send-off', () => {
    expect(pipCount(1)).toBe(PIPS.min);
    expect(pipCount(3)).toBe(3);
    expect(pipCount(8)).toBe(PIPS.max);
    for (const total of [2, 3, 4, 5, 6, 8]) {
      const n = pipCount(total);
      const sum = (k: number): number =>
        Array.from({ length: n }, (_, i) => pipFill(i, k, total, n)).reduce((a, b) => a + b, 0);
      expect(sum(0)).toBe(0);
      expect(sum(total)).toBeCloseTo(n);
      for (let k = 1; k < total; k++) {
        expect(sum(k)).toBeGreaterThan(sum(k - 1));
        expect(sum(k)).toBeLessThan(n);
      }
    }
  });

  it('gets wetter: bluer, saggier and drippier, from dry to soaked through', () => {
    expect(wetLook(0).tint).toBe(0xffffff);
    expect(wetLook(1).tint).toBe(SOAK.wetTint);
    expect(wetLook(1).droop).toBeCloseTo(SOAK.droop);
    expect(wetLook(1).dripEveryS).toBeLessThan(wetLook(0.2).dripEveryS);
    expect(soakShare(1, 2)).toBe(1);
    expect(soakShare(2, 5)).toBe(0.5);
    expect(soakDrops(1, false)).toBeGreaterThan(soakDrops(0, false));
    expect(soakDrops(1, true)).toBeLessThan(soakDrops(1, false));
  });
});

describe('the send-off', () => {
  it('is bigger the more work the target was and the bigger it is', () => {
    const titch = sendOffFor(2, 140, 'baddie', 'bounce', false);
    const knight = sendOffFor(5, 140, 'baddie', 'straight', false);
    const zeppelin = sendOffFor(8, 330, 'giant', 'sway', false);
    expect(knight.weight).toBeGreaterThan(titch.weight);
    expect(zeppelin.weight).toBeGreaterThan(knight.weight);
    expect(zeppelin.stars).toBeGreaterThan(knight.stars);
    expect(zeppelin.ring).toBeGreaterThan(knight.ring);
    expect(zeppelin.stopMs).toBeGreaterThan(titch.stopMs);
    expect(zeppelin.stopMs).toBeLessThanOrEqual(SENDOFF.stopMaxMs);
    expect(zeppelin.bigKick).toBe(true);
    expect(titch.bigKick).toBe(false);
    expect(titch.spinMul).toBeGreaterThan(zeppelin.spinMul);
  });

  it('whirls a mover off the stage, pops a sitter like a cork and lets a treat spill its coins', () => {
    expect(sendOffFor(5, 140, 'baddie', 'straight', false).reaction).toBe('spinfly');
    expect(sendOffFor(8, 330, 'giant', 'sway', false).reaction).toBe('spinfly');
    expect(sendOffFor(5, 190, 'blocker', 'anchor', false).reaction).toBe('popup');
    expect(sendOffFor(4, 150, 'treat', 'sway', false).reaction).toBeNull();
  });

  it('is lighter on a slow phone', () => {
    const full = sendOffFor(8, 330, 'giant', 'sway', false);
    const low = sendOffFor(8, 330, 'giant', 'sway', true);
    expect(low.stars).toBeLessThan(full.stars);
    expect(low.drops).toBeLessThan(full.drops);
    expect(low.stopMs).toBeLessThan(full.stopMs);
  });
});

describe('a child landing one splash a second', () => {
  it('was kept waiting by these before the cap', () => {
    const before = outstayers(TARGET_DEFS, 1, 6, 1, false).map((r) => r.id);
    expect(before).toEqual(expect.arrayContaining(['bloomers', 'piggy_zeppelin']));
  });

  it('now outstays nothing past four seconds (the hit cap), in any round', () => {
    for (const scale of [1, 1.35, 1.7, 2.05]) {
      expect(outstayers(TARGET_DEFS, 1, SOAK.maxSplashesGiant, scale)).toEqual([]);
      expect(outstayers(TARGET_DEFS, 1, 3, scale).map((r) => r.id)).toEqual(
        expect.arrayContaining(['bloomers', 'piggy_zeppelin']),
      );
    }
  });
});

describe("a kill's light", () => {
  it('is sized to the target and the chain, inside its limits, and mostly see-through', () => {
    expect(killGlowPx(150, 0)).toBeGreaterThan(killGlowPx(110, 0) - 1);
    expect(killGlowPx(200, 10)).toBeGreaterThan(killGlowPx(200, 0));
    expect(killGlowPx(40, 0)).toBe(LIGHT.killMinPx);
    expect(killGlowPx(900, 99)).toBe(LIGHT.killMaxPx);
    expect(LIGHT.glowAlpha).toBeLessThan(0.5);
    expect(LIGHT.lifeS).toBeLessThanOrEqual(0.12);
  });
});
