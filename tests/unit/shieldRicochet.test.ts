import { describe, expect, it } from 'vitest';

import {
  RICOCHET,
  SHIELD_HOLD,
  faceNormal,
  heldShield,
  plateContact,
  ricochet,
  ricochetAt,
  ricochetDir,
  ricochetExit,
} from '../../src/scenes/carnival/skill/shieldRules';
import {
  DEFAULT_BOSS_PX,
  DEFAULT_WEAK,
  PLACE_BOSSES,
} from '../../src/scenes/carnival/bosses/placeBosses.data';
import type { CarnivalBoss } from '../../src/scenes/carnival/CarnivalBoss';
import type { Bolt } from '../../src/scenes/carnival/controls/fire.types';
import { shieldDeflect } from '../../src/scenes/carnival/skill/shieldDeflect';

const PHONE = { left: 0, right: 414, top: 0, bottom: 538 };
const DESK = { left: 0, right: 1280, top: 0, bottom: 490 };

describe('held shield', () => {
  it('sits lower than the weak point and covers it', () => {
    const w = { x: 200, y: 200, r: 20 };
    const p = heldShield(w, 220, 600);
    expect(p.y).toBeGreaterThan(w.y);
    expect(Math.hypot(p.x - w.x, p.y - w.y) + w.r).toBeLessThanOrEqual(p.r + 0.001);
    expect(p.r).toBeGreaterThan(w.r * 1.5);
  });

  it('never reaches the play line', () => {
    const p = heldShield({ x: 200, y: 500, r: 30 }, 260, 540);
    expect(p.y + p.r).toBeLessThanOrEqual(540 - SHIELD_HOLD.lineGap + 0.001);
  });

  it('is sized from data for every boss, small or big', () => {
    expect(PLACE_BOSSES.length).toBe(25);
    for (const row of PLACE_BOSSES) {
      const weak = row.weak ?? DEFAULT_WEAK;
      const big = row.sizePx ?? DEFAULT_BOSS_PX;
      for (const size of [big * 0.5, big]) {
        const w = { x: 0, y: weak.y * size, r: weak.r * size };
        const p = heldShield(w, size, 10000);
        expect(p.r).toBeGreaterThanOrEqual(SHIELD_HOLD.minPx);
        expect(p.r).toBeLessThanOrEqual(
          Math.max(SHIELD_HOLD.minPx, size * SHIELD_HOLD.maxShare) + 1e-9,
        );
        // It covers the weak point.
        expect(Math.hypot(p.x - w.x, p.y - w.y) + w.r).toBeLessThanOrEqual(p.r + 1e-9);
      }
    }
  });
});

describe('plate contact', () => {
  const p = { x: 0, y: 0, r: 50 };
  it('finds where a bomb going up first meets the plate', () => {
    const c = plateContact(0, 200, 0, -1, 400, p);
    expect(c?.y).toBeCloseTo(50);
  });
  it('misses a bomb that passes beside it or falls short', () => {
    expect(plateContact(80, 200, 0, -1, 400, p)).toBeNull();
    expect(plateContact(0, 200, 0, -1, 100, p)).toBeNull();
  });
  it('meets a bomb that starts inside where it is', () => {
    expect(plateContact(10, 10, 0, -1, 5, p)).toEqual({ x: 10, y: 10 });
  });
});

describe('ricochet geometry', () => {
  const p = { x: 200, y: 200, r: 50 };

  it('mirrors the way in about the face normal where it struck', () => {
    const dx = 0.2;
    const dy = -Math.sqrt(1 - dx * dx);
    const hitX = 230;
    const n = faceNormal(hitX, dx, p);
    const out = ricochetDir(dx, dy, hitX, p);
    // The angle to the normal is the same in and out, on its other side.
    const inDot = -(dx * n.nx + dy * n.ny);
    const outDot = out.dx * n.nx + out.dy * n.ny;
    expect(outDot).toBeCloseTo(inDot, 5);
    const inCross = dx * n.ny - dy * n.nx;
    const outCross = out.dx * n.ny - out.dy * n.nx;
    expect(outCross).toBeCloseTo(inCross, 5);
  });

  it('glances off to the side it struck and always rises', () => {
    for (const hitX of [150, 170, 230, 250]) {
      for (const a of [-1.2, -0.6, 0, 0.6, 1.2]) {
        const dx = Math.sin(a);
        const dy = -Math.cos(a);
        const out = ricochetDir(dx, dy, hitX, p);
        if (Math.abs(hitX - p.x) > p.r * RICOCHET.middle) {
          expect(Math.sign(out.dx)).toBe(Math.sign(hitX - p.x));
        }
        expect(out.dy).toBeLessThanOrEqual(-RICOCHET.minLift + 1e-9);
        expect(Math.hypot(out.dx, out.dy)).toBeCloseTo(1);
      }
    }
  });

  it('never sends the bomb back down at the shooter', () => {
    const out = ricochetDir(0, -1, 200, p);
    expect(out.dy).toBeLessThan(0);
    expect(Math.abs(out.dx)).toBeGreaterThanOrEqual(RICOCHET.minSide - 1e-9);
  });

  it('always leaves the stage by a side or the top, never down into the blaster band', () => {
    for (const stage of [PHONE, DESK]) {
      for (let x = stage.left + 40; x <= stage.right - 40; x += 37) {
        for (const y of [80, 200, 320]) {
          const plate = { x, y, r: 60 };
          for (let off = -55; off <= 55; off += 11) {
            for (const a of [-1, -0.4, 0, 0.4, 1]) {
              const dx = Math.sin(a);
              const dy = -Math.cos(a);
              const hit = { x: x + off, y: y + 40 };
              const r = ricochet(hit, dx, dy, plate, stage);
              expect(r.flyS).toBeLessThan(RICOCHET.maxS);
              expect(ricochetExit(r.x, r.y, r.dx, r.dy, stage)).toBeCloseTo(r.flyS);
              for (let t = 0; t <= r.flyS; t += 1 / 60) {
                expect(ricochetAt(r.x, r.y, r.dx, r.dy, t).y).toBeLessThan(stage.bottom);
              }
            }
          }
        }
      }
    }
  });
});

describe('shield deflect (the hook)', () => {
  const make = (open: boolean) => {
    const calls = { counter: [] as number[], deflect: 0, hit: 0 };
    const boss = {
      vulnerable: true,
      atk: { open, counter: (d: number) => (calls.counter.push(d), 0) },
      dmg: { quiet: false, deflect: () => calls.deflect++ },
      target: { size: 300 },
      weakNow: () => ({ x: 200, y: 150, r: 36 }),
      hit: () => calls.hit++,
    };
    return { boss: boss as unknown as CarnivalBoss, calls };
  };
  const bolt = (kind: 'lob' | 'pull', x = 200) =>
    ({
      shot: { kind, power: 0.4 },
      x,
      y: 420,
      left: 300,
      img: { y: 400, texture: { key: 'k' }, frame: { name: 0 }, scaleX: 1, tintTopLeft: 0xffffff },
    }) as unknown as Bolt;

  it('bounces a quick lob off the closed shield: no hurt, a flinch check, the picture', () => {
    const { boss, calls } = make(false);
    expect(shieldDeflect(boss, true, bolt('lob'), 0, -260)).toBe('bounce');
    expect(calls).toEqual({ counter: [0], deflect: 1, hit: 0 });
  });

  it('lets it fly on untouched while the shield is still ahead', () => {
    const { boss, calls } = make(false);
    expect(shieldDeflect(boss, true, bolt('lob'), 0, -40)).toBe('later');
    expect(calls).toEqual({ counter: [], deflect: 0, hit: 0 });
  });

  it('lets a pulled throw, an open guard or a creature through', () => {
    const a = make(false);
    expect(shieldDeflect(a.boss, true, bolt('pull'), 0, -260)).toBe('no');
    expect(shieldDeflect(a.boss, false, bolt('lob'), 0, -260)).toBe('no');
    const b = make(true);
    expect(shieldDeflect(b.boss, true, bolt('lob'), 0, -260)).toBe('no');
    expect(a.calls.deflect + b.calls.deflect).toBe(0);
  });

  it('lets a lob through that misses the plate or falls short of it', () => {
    const { boss } = make(false);
    expect(shieldDeflect(boss, true, bolt('lob', 400), 0, -260)).toBe('no');
    const short = { ...bolt('lob'), left: 100 } as Bolt;
    expect(shieldDeflect(boss, true, short, 0, -40)).toBe('no');
  });
});
