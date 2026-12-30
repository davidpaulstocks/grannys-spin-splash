import { afterEach, describe, expect, it } from 'vitest';

import { bossBarLayout } from '../../src/scenes/carnival/bossBarRules';
import { heartsThatFit } from '../../src/scenes/carnival/bosshit/bossHitRules';
import { landOnBoss } from '../../src/scenes/carnival/bossread/bossLanding';
import {
  LAST_BLOW,
  PAST_PX,
  PIECE,
  READ_HEARTS,
  RECOIL,
  STAMP,
} from '../../src/scenes/carnival/bossread/bossread.data';
import {
  blowOf,
  countedPoint,
  coverPx,
  lastBlowFor,
  pieceAt,
  recoilAt,
  shardAt,
  stampPose,
  stampPx,
} from '../../src/scenes/carnival/bossread/bossReadRules';
import type { CarnivalFire } from '../../src/scenes/carnival/CarnivalFire';
import type { Bolt, Deflect, Hittable } from '../../src/scenes/carnival/controls/fire.types';
import { forceOnebar } from '../../src/scenes/carnival/goalbar/onebarActive';
import { hudRects, type HudRect, type HudView } from '../../src/scenes/carnival/hud/hudLayout';
import { setHudArm } from '../../src/scenes/carnival/hud/hudLeanState';
import { viewSizeFor } from '../../src/utils/view';

const UP = -Math.PI / 2;

describe('where a bomb comes down on the boss', () => {
  it('is the nearest point of its way to his weak point', () => {
    const at = countedPoint({ x: 0, y: 500 }, UP, 600, { x: 30, y: 100 });
    expect(at.x).toBeCloseTo(0);
    expect(at.y).toBeCloseTo(100);
    expect(at.along).toBeCloseTo(400);
  });
  it('is never further than the hit is counted', () => {
    expect(countedPoint({ x: 0, y: 500 }, UP, 100, { x: 0, y: 0 }).along).toBeCloseTo(
      100 + PAST_PX,
    );
  });

  /** Flies one bolt up at a boss as `CarnivalFire._fly` does; where it burst, and where the hit was counted. */
  function fly(speed: number, left: number, turn = 0): { burst: number[]; counted: number[] } {
    const him = { id: 7 };
    const weak = { x: 40, y: 80, r: 60 };
    const centre = { x: 40, y: 180 };
    const fire = { host: {} } as unknown as CarnivalFire;
    landOnBoss(fire, () => ({ target: him, weakNow: () => weak }) as never);
    const deflect = (fire.host as { deflect: (...a: unknown[]) => Deflect }).deflect;
    const b = { x: 0, y: 900, angle: UP, left, hits: new Set() } as unknown as Bolt;
    const h = { ...centre, r: 190, id: 7, kind: 'target', ref: him } as unknown as Hittable;
    for (let i = 0; i < 400; i++) {
      b.angle += turn;
      const step = Math.min(b.left, speed);
      const [px0, py0] = [b.x, b.y];
      const dx = Math.cos(b.angle) * step;
      const dy = Math.sin(b.angle) * step;
      const k = ((h.x - b.x) * dx + (h.y - b.y) * dy) / (step * step);
      const t = Math.max(0, Math.min(1, k));
      const met = Math.hypot(h.x - b.x - dx * t, h.y - b.y - dy * t) <= h.r;
      if (met && deflect(h, b, dx, dy) === 'no') {
        const c = countedPoint({ x: px0, y: py0 }, b.angle, b.left, weak);
        expect(b.onlyId === undefined || b.onlyId === 7).toBe(true);
        return { burst: [b.x + dx * t, b.y + dy * t], counted: [c.x, c.y] };
      }
      b.x += dx;
      b.y += dy;
      b.left -= step;
      if (b.left <= 0.5) break;
    }
    throw new Error('the bomb never landed');
  }

  for (const [speed, left] of [
    [30, 820],
    [38, 700],
    [150, 900],
    [30, 1600],
  ] as const)
    it(`bursts there at ${speed} px a frame, ${left} px thrown`, () => {
      const { burst, counted } = fly(speed, left);
      expect(burst[0]).toBeCloseTo(counted[0] as number, 3);
      expect(burst[1]).toBeCloseTo(counted[1] as number, 3);
    });
  it('no longer turns once it is over him', () => {
    const { burst, counted } = fly(30, 900, 0.004);
    expect(burst[0]).toBeCloseTo(counted[0] as number, 3);
    expect(burst[1]).toBeCloseTo(counted[1] as number, 3);
  });
  it("leaves the shield's answer alone", () => {
    const him = { id: 7 };
    const fire = { host: { deflect: () => 'bounce' } } as unknown as CarnivalFire;
    landOnBoss(fire, () => ({ target: him, weakNow: () => ({ x: 0, y: 0, r: 1 }) }) as never);
    const b = { x: 0, y: 9, angle: UP, left: 50, hits: new Set() } as unknown as Bolt;
    const h = { id: 7, kind: 'target', x: 0, y: 0, r: 5 } as Hittable;
    expect(fire.host.deflect?.(h, b, 0, -5)).toBe('bounce');
    expect(b.y).toBe(9);
  });
});

describe('what a hit shows', () => {
  it('has one punch: the last blow, then a heart, then the weak point', () => {
    expect(blowOf(true, 2, true)).toBe('bossLast');
    expect(blowOf(true, 1, false)).toBe('bossHeart');
    expect(blowOf(true, 0, false)).toBe('bossWeak');
    expect(blowOf(false, 0, false)).toBe('bossBody');
  });
  it('stamps larger the more it took', () => {
    expect(stampPx(0)).toBe(STAMP.px);
    expect(stampPx(0.1)).toBeGreaterThan(stampPx(0.05));
    expect(stampPx(1)).toBe(STAMP.bigPx);
  });
  it('is there on the frame of contact and gone after', () => {
    expect(stampPose(0)?.alpha).toBe(1);
    expect(stampPose(STAMP.popMs + STAMP.holdMs + STAMP.goneMs)).toBeNull();
  });
  it('knocks him back and lets him return', () => {
    expect(recoilAt(0)).toBe(0);
    expect(recoilAt(RECOIL.outMs)).toBeCloseTo(1);
    expect(recoilAt(RECOIL.ms)).toBe(0);
    expect(recoilAt(-5)).toBe(0);
  });
  it('sends the shard from the hit to the very heart', () => {
    const a = { x: 10, y: 20 };
    const b = { x: 300, y: -90 };
    expect(shardAt(a, b, 0)).toEqual(a);
    expect(shardAt(a, b, 1).x).toBeCloseTo(b.x);
    expect(shardAt(a, b, 1).y).toBeCloseTo(b.y);
  });
  it('tumbles a piece out past the bottom, growing', () => {
    const p = pieceAt({ x: 0, y: 0 }, 1, 900, 1);
    expect(p.y - PIECE.nearPx / 2).toBeGreaterThanOrEqual(900);
    expect(p.px).toBe(PIECE.nearPx);
    expect(pieceAt({ x: 0, y: 0 }, 1, 900, 0.25).y).toBeLessThan(0);
  });
  it('covers the view from wherever it landed', () => {
    const at = { x: 100, y: 50 };
    const px = coverPx(at, 0, 0, 720, 1558);
    expect(at.x - px / 2).toBeLessThanOrEqual(0);
    expect(at.y + px / 2).toBeGreaterThanOrEqual(1558);
  });
});

describe('the last blow', () => {
  it('holds and slows the world on a phone that runs well and on a lighter one', () => {
    for (const feel of ['full', 'lite'] as const)
      expect(lastBlowFor(feel, 16.7)).toEqual({ holdMs: LAST_BLOW.holdMs, slowMs: 400 });
  });
  it('holds nothing where frames are too long, and nothing at all at the least feel', () => {
    expect(lastBlowFor('lite', 66).holdMs).toBe(0);
    expect(lastBlowFor('min', 16.7)).toEqual({ holdMs: 0, slowMs: 0 });
  });
});

describe('his hearts can be read, and touch nothing', () => {
  afterEach(() => {
    forceOnebar(null);
    setHudArm(null);
  });
  const SCREENS = [
    [390, 844],
    [414, 896],
    [360, 640],
    [1280, 720],
    [844, 390],
  ] as const;
  const hits = (a: HudRect, b: HudRect): boolean =>
    a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  for (const [w, h] of SCREENS)
    for (const onebar of [true, false])
      it(`${w}x${h}${onebar ? ', the one bar' : ''}`, () => {
        forceOnebar(onebar);
        setHudArm('lean');
        const s = viewSizeFor(w, h, true);
        const v: HudView = {
          left: (1280 - s.width) / 2,
          right: (1280 + s.width) / 2,
          top: (720 - s.height) / 2,
          portrait: s.portrait,
        };
        const side = s.portrait ? 'portrait' : 'landscape';
        const l = bossBarLayout(v.left, v.right, v.top, v.portrait);
        const size = READ_HEARTS.sizePx[side];
        const n = heartsThatFit(l.width, size);
        expect(n).toBe(6);
        const wide = READ_HEARTS.badgePx + n * (size + READ_HEARTS.gapPx);
        const y = l.barY + READ_HEARTS.dropPx[side];
        const row = { x: l.cx - wide / 2, y: y - size * 0.58, w: wide, h: size * 1.16 };
        if (w === 390 || w === 1280) expect(size * (w / s.width)).toBeGreaterThanOrEqual(26);
        expect(row.x).toBeGreaterThanOrEqual(v.left);
        expect(row.x + row.w).toBeLessThanOrEqual(v.right);
        for (const r of hudRects(v, 4, true))
          if (!r.name.startsWith('boss')) expect(hits(row, r.rect), r.name).toBe(false);
      });
});
