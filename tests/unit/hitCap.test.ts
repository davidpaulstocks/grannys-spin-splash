import { describe, expect, it } from 'vitest';

import { BANDLEADERS } from '../../src/entities/bandleader/bandleader.data';
import { LOOP_HARDER } from '../../src/scenes/carnival/carnival.data';
import { HIT_CAP, SWOOP_EXIT } from '../../src/scenes/carnival/hitcap/hitCap.data';
import {
  bodyHits,
  capCut,
  exitShare,
  hitCap,
  hitCapCut,
  isFinal,
  outstayed,
  setHitCapStage,
  swoopCap,
  trickleGold,
  TRICKLE_POOL,
} from '../../src/scenes/carnival/hitcap/hitCapRules';
import { spinOffLook, startSpinOff, stepSpinOff } from '../../src/scenes/carnival/hitcap/spinOff';
import { capHp } from '../../src/scenes/carnival/impact/soakRules';
import { DAMAGE_BY_QUALITY } from '../../src/scenes/carnival/reactions.data';
import { SET_PIECE_TARGETS } from '../../src/scenes/carnival/setpiece/setPieceTargets';
import { TARGET_DEFS, targetDef, type TargetDef } from '../../src/scenes/carnival/targets.data';
import { PLACE_CAST_TARGETS } from '../../src/scenes/carnival/waves/placeCastTargets';

/** Every creature the carnival can throw (bosses aside): the main table, set pieces, big moments, bits, each world's own. */
const ALL: readonly TargetDef[] = [...TARGET_DEFS, ...SET_PIECE_TARGETS, ...PLACE_CAST_TARGETS]
  .filter((d) => !d.boss)
  .map((d) => targetDef(d.id));
const SCALES = [0.25, 1, 1 + LOOP_HARDER, 1 + 2 * LOOP_HARDER, 1 + 5 * LOOP_HARDER, 4];

/** Splashes until it exits, as `CarnivalHits` lands them: the shield first, then the body, each splash at least 1 damage. */
function splashesToExit(d: TargetDef, scale: number, cut: number, damage: number): number {
  let shield = d.shield;
  let hp = capHp(d.hp, scale, d.shield, d.kind, cut);
  for (let n = 1; n <= 1000; n++) {
    if (shield > 0) shield--;
    else hp -= damage;
    if (hp <= 0) return n;
  }
  return Infinity;
}

describe('the hit cap', () => {
  it('knows every creature id, and a singer is the only kind that is not popped', () => {
    expect(ALL.length).toBeGreaterThan(150);
    for (const d of ALL) expect(d.shield).toBeLessThan(HIT_CAP.max);
  });

  it('gives every creature a finite exit within the cap, at every lap, launcher and splash quality', () => {
    for (const d of ALL.filter((x) => x.kind !== 'singer'))
      for (const scale of SCALES)
        for (const cut of [0, 1])
          for (const damage of Object.values(DAMAGE_BY_QUALITY)) {
            const n = splashesToExit(d, scale, cut, damage);
            expect(Number.isFinite(n), `${d.id} at ${scale}`).toBe(true);
            expect(n, `${d.id} at ${scale}`).toBeGreaterThanOrEqual(1);
            expect(n, `${d.id} at ${scale}`).toBeLessThanOrEqual(HIT_CAP.max);
          }
  });

  it('keeps one-hit creatures one hit in every lap, and the default is one hit', () => {
    for (const d of ALL.filter((x) => x.hp <= 1 && x.shield === 0))
      for (const scale of SCALES) expect(hitCap(d.hp, d.shield, scale)).toBe(1);
    const wall = TARGET_DEFS.filter((d) => !d.boss && d.kind !== 'singer');
    const one = wall.filter((d) => hitCap(d.hp, d.shield) === 1);
    expect(one.length / wall.length).toBeGreaterThan(0.75);
  });

  it('lets the heavy ones take 2 to 4 splashes, the biggest the most', () => {
    expect(hitCap(32, 0, 0.25)).toBe(4); // a world's big one
    expect(hitCap(12, 0)).toBe(4); // the Piggy Zeppelin
    expect(hitCap(5, 0)).toBe(4); // the Grump
    expect(hitCap(3, 0)).toBe(3); // the umbrella
    expect(hitCap(2, 2)).toBe(4); // the gnome: two on its shield, two on it
    expect(hitCap(2, 0)).toBe(2);
    expect(hitCap(3, 0, 1 + 2 * LOOP_HARDER)).toBe(4);
  });

  it('takes one splash off a heavy creature for a strong launcher, never below one or below its shield and one', () => {
    expect(capCut(0)).toBe(0);
    expect(capCut(1)).toBe(0);
    expect(capCut(HIT_CAP.cutFromStage)).toBe(1);
    expect(capCut(3)).toBe(1);
    for (const d of ALL.filter((x) => x.kind !== 'singer'))
      for (const scale of SCALES) {
        const full = hitCap(d.hp, d.shield, scale, 0);
        const cut = hitCap(d.hp, d.shield, scale, 1);
        expect(cut).toBeLessThanOrEqual(full);
        expect(full - cut).toBeLessThanOrEqual(1);
        expect(cut).toBeGreaterThanOrEqual(Math.min(full, d.shield + 1));
        expect(bodyHits(d.hp, d.shield, scale, 1)).toBeGreaterThanOrEqual(1);
      }
    expect(hitCap(1, 0, 1, 1)).toBe(1);
    expect(hitCap(2, 0, 1, 1)).toBe(1);
  });

  it('follows the launcher in hand', () => {
    setHitCapStage(0);
    expect(hitCapCut()).toBe(0);
    setHitCapStage(3);
    expect(hitCapCut()).toBe(1);
    setHitCapStage(0);
  });

  it('splits the gold: a trickle on every splash before the last, the rest at the exit', () => {
    for (const [gold, total] of [
      [220, 4],
      [140, 4],
      [34, 3],
      [40, 2],
    ] as const) {
      const each = trickleGold(gold, total, 2);
      const exit = gold * exitShare(total);
      expect(exit).toBeGreaterThan(each); // the exit is the big payout
      expect(each * (total - 1) + exit).toBeGreaterThanOrEqual(gold * 0.97);
      expect(each * (total - 1) + exit).toBeLessThanOrEqual(gold * 1.05 + 2 * total);
    }
    expect(exitShare(1)).toBe(1);
    expect(TRICKLE_POOL).toBeLessThan(0.5);
    expect(isFinal(3, 3)).toBe(true);
    expect(isFinal(2, 3)).toBe(false);
  });

  it('sends anything but a boss off the stage after its time', () => {
    expect(outstayed(HIT_CAP.stageTimeoutS - 0.1, false)).toBe(false);
    expect(outstayed(HIT_CAP.stageTimeoutS + 0.1, false)).toBe(true);
    expect(outstayed(999, true)).toBe(false);
    expect(HIT_CAP.stageTimeoutS).toBeLessThanOrEqual(30);
  });
});

describe('the swoopers (the bandleaders crossing the stage: the crab, the toucan and the rest)', () => {
  it('take 1 to 4 splashes at every place, counted and never fading', () => {
    BANDLEADERS.forEach((_, idx) => {
      for (const cut of [0, 1]) {
        const cap = swoopCap(idx, cut);
        expect(cap).toBeGreaterThanOrEqual(1);
        expect(cap).toBeLessThanOrEqual(HIT_CAP.max);
      }
      expect(swoopCap(idx, 0) - swoopCap(idx, 1)).toBeLessThanOrEqual(1);
    });
    expect(swoopCap(0)).toBe(2);
    expect(swoopCap(16)).toBe(4); // the beach: Clawsome Cleo, the crab
    expect(swoopCap(16, 1)).toBe(3);
  });

  it('spin off up and away toward the nearer side, whirling, and are gone in about a second', () => {
    for (const [x, lean] of [
      [200, 1],
      [1100, -1],
      [640, 1],
    ] as const) {
      const s = startSpinOff(x, 400, 640, lean);
      let done = false;
      let steps = 0;
      while (!done && steps < 600) {
        done = stepSpinOff(s, 1 / 60, 0, 100);
        steps++;
      }
      expect(done).toBe(true);
      expect(steps / 60).toBeLessThanOrEqual(SWOOP_EXIT.seconds + 0.02);
      expect(s.y).toBeLessThan(400);
      expect(Math.abs(s.rot)).toBeGreaterThan(Math.PI * 2);
      if (x !== 640) expect(Math.sign(s.x - x)).toBe(x < 640 ? -1 : 1);
    }
    expect(spinOffLook(0.2).scale).toBeGreaterThan(1);
    expect(spinOffLook(SWOOP_EXIT.seconds).alpha).toBeCloseTo(0);
    expect(spinOffLook(0).alpha).toBe(1);
  });
});
