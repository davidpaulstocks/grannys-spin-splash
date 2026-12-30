import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { forceOnebar } from '../../src/scenes/carnival/goalbar/onebarActive';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));

import { stripGeom } from '../../src/scenes/carnival/band/bandStripRules';
import { bossBarLayout, bossMinCentreY } from '../../src/scenes/carnival/bossBarRules';
import {
  LOW_SHARE,
  lowY,
  roamPose,
  topY,
  type BossStage,
} from '../../src/scenes/carnival/bosses/moves/bossMoveRules';
import { finalScale, homeSpot } from '../../src/scenes/carnival/cageLayout';
import { AIM_CUE, HUD_LEAN_SHARE, HUD_REPORTED } from '../../src/scenes/carnival/hud/hudLean.data';
import * as fhud from '../../src/scenes/carnival/hud/hudLeanFunnel';
import {
  cueDue,
  dealHud,
  easiest,
  resolveHudArm,
} from '../../src/scenes/carnival/hud/hudLeanRules';
import { hudLean, setHudArm } from '../../src/scenes/carnival/hud/hudLeanState';
import {
  bossRects,
  hudBottom,
  hudRects,
  launcherLayout,
} from '../../src/scenes/carnival/hud/hudLayout';
import { LEAN_FIELD, leanRest, roamOn } from '../../src/scenes/carnival/hud/leanField';
import { coinHome } from '../../src/scenes/carnival/hud/leanPurse';
import { leanGeom, leanShown, leanStart } from '../../src/scenes/carnival/hud/leanStrip';

/** The owner's phone in Safari (short), a whole-screen phone (tall) and a desktop frame. */
const SHORT = { left: 280, right: 1000, top: -271, bottom: 992, portrait: true };
const TALL = { left: 280, right: 1000, top: -419, bottom: 1139, portrait: true };
const SIDE = { left: 0, right: 1280, top: 0, bottom: 720, portrait: false };
const VIEWS = [SHORT, TALL, SIDE];

interface R {
  x: number;
  y: number;
  w: number;
  h: number;
}
const overlap = (a: R, b: R): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

afterEach(() => setHudArm(null));

// These pin the second bar's layout (the gold bar under the hearts): the one bar is off for them.
beforeAll(() => forceOnebar(false));
afterAll(() => forceOnebar(null));

describe('the hud arm', () => {
  it('is the full HUD until dealt', () => {
    expect(hudLean()).toBe(false);
  });
  it('deals half and half, and a link or the kill switch decides first', () => {
    expect(dealHud(() => HUD_LEAN_SHARE - 0.01)).toBe('lean');
    expect(dealHud(() => HUD_LEAN_SHARE)).toBe('full');
    expect(resolveHudArm(true, 'lean', () => 'full')).toBe('lean');
    expect(resolveHudArm(true, 'nonsense', () => 'full')).toBe('full');
    expect(resolveHudArm(false, 'lean', () => 'lean')).toBe('full');
  });
  it('sends three names, each once', () => {
    measure.mockClear();
    fhud.resetHudFunnel();
    for (let i = 0; i < 2; i++)
      for (const arm of ['lean', 'full'] as const) {
        fhud.hudDealt(arm);
        fhud.hudAlive(arm);
      }
    // Silent while the dealt 3D game forces the lean HUD on (HUD_REPORTED, the name budget).
    expect(measure.mock.calls.map((c) => c.join('/'))).toEqual(
      HUD_REPORTED ? ['hud/lean/start', 'hud/lean-60/start', 'hud/full-60/start'] : [],
    );
  });
});

describe('the lean layout', () => {
  it('overlaps nothing and drops the money row, with a boss out or not', () => {
    setHudArm('lean');
    for (const v of VIEWS)
      for (const boss of [false, true]) {
        const rects = hudRects(v, 3, boss);
        expect(rects.map((r) => r.name)).not.toContain('purse');
        rects.forEach((a, i) => {
          for (const b of rects.slice(i + 1)) {
            // The launcher's box is as tall as its ring; the name stands under its thin bar (next test).
            if (a.name === 'launcher' && b.name === 'bossName') continue;
            expect(overlap(a.rect, b.rect), `${a.name} over ${b.name}`).toBe(false);
          }
        });
      }
  });
  it('stands the boss name under the gold bar and clear of the ring', () => {
    setHudArm('lean');
    for (const v of VIEWS) {
      const l = launcherLayout(v);
      const n = bossRects(v).name;
      const bar = { x: l.barLeft, y: l.barY - l.barH / 2, w: l.barW, h: l.barH };
      const ring = { x: l.ringX - l.ringR, y: l.ringY - l.ringR, w: l.ringR * 2, h: l.ringR * 2 };
      expect(overlap(n, bar)).toBe(false);
      expect(overlap(n, ring)).toBe(false);
    }
  });
  it('holds everything persistent in the top 19% upright and 21% sideways, a boss included', () => {
    setHudArm('lean');
    for (const v of VIEWS) {
      const low = Math.max(...hudRects(v, 3, true).map((r) => r.rect.y + r.rect.h));
      expect((low - v.top) / (v.bottom - v.top)).toBeLessThan(v.portrait ? 0.19 : 0.21);
    }
  });
  it('is shorter than the full HUD', () => {
    const full = VIEWS.map((v) => hudBottom(v));
    setHudArm('lean');
    VIEWS.forEach((v, i) => expect(hudBottom(v)).toBeLessThan(full[i] as number));
  });
  it('keeps the climax cage as big as it was', () => {
    for (const portrait of [true, false]) {
      const f = { left: 0, centreX: 360, top: 70, bottom: 800, portrait };
      const full = homeSpot(f).h * finalScale(portrait);
      setHudArm('lean');
      expect(homeSpot(f).h * finalScale(portrait)).toBeCloseTo(full);
      setHudArm(null);
    }
  });
  it('sends the coins into the gold bar', () => {
    const full = coinHome(SHORT);
    setHudArm('lean');
    expect(coinHome(SHORT).y).toBeLessThan(full.y);
  });
});

describe('the boss on the bigger stage', () => {
  const size = 360;
  const stage = (): BossStage => {
    const min = bossMinCentreY(0, size, true);
    const lineY = 758;
    const y = hudLean() ? leanRest(min, lineY - size * LOW_SHARE) : min;
    return {
      left: 0,
      right: 720,
      headTop: bossMinCentreY(0, 0, true),
      lineY,
      size,
      home: { x: 360, y },
      ...(hudLean() ? { roam: LEAN_FIELD.span } : {}),
    };
  };
  const reach = (pose: typeof roamOn, s: BossStage): { x: number; y: number } => {
    const at = Array.from({ length: 1200 }, (_, i) => pose('sway', i / 10, s));
    const range = (n: number[]): number => Math.max(...n) - Math.min(...n);
    return { x: range(at.map((p) => p.x)), y: range(at.map((p) => p.y)) };
  };
  it('leaves the full HUD fight exactly as it was', () => {
    const s = stage();
    for (let t = 0; t < 30; t += 0.7) expect(roamOn('sway', t, s)).toEqual(roamPose('sway', t, s));
  });
  it('gives him at least three times the height to move in, and more width', () => {
    const full = stage();
    const was = reach(roamOn, full);
    const room = lowY(full) - topY(full);
    setHudArm('lean');
    const lean = stage();
    const now = reach(roamOn, lean);
    expect(lowY(lean) - topY(lean)).toBeGreaterThan(room * 3);
    expect(now.y).toBeGreaterThan(was.y * 3);
    expect(now.x).toBeGreaterThan(was.x);
    expect(lean.home.y).toBeLessThanOrEqual(full.home.y + 12);
  });
  it('keeps his head under the bar and his body off the blaster band', () => {
    setHudArm('lean');
    const s = stage();
    const rim = bossBarLayout(0, 720, 0, true).rimBottom;
    for (let t = 0; t < 60; t += 0.3) {
      const p = roamOn('figure8', t, s);
      expect(p.y - size * 0.46 * p.scale).toBeGreaterThanOrEqual(rim);
      expect(p.y).toBeLessThanOrEqual(lowY(s));
    }
  });
});

describe('the lean strip', () => {
  it('shows the last three freed before this place', () => {
    expect(leanStart(0, new Set())).toBe(0);
    expect(leanStart(6, new Set([0, 1, 2, 3, 4, 5]))).toBe(3);
    expect(leanStart(21, new Set([0, 1, 2, 3]))).toBe(1);
    expect(leanShown(0, new Set())).toBe(0);
    expect(leanShown(1, new Set([0]))).toBe(1);
    expect(leanShown(6, new Set([0, 1, 2, 3, 4, 5]))).toBe(3);
  });
  it('stands in the corner inside the view, with no press zone when nobody is freed', () => {
    for (const v of VIEWS) {
      const full = stripGeom(v);
      expect(leanGeom(full, 0).zone.w).toBe(0);
      const g = leanGeom(full, 3);
      for (let k = 0; k < 3; k++) {
        expect(g.first.x + k * g.step.x + g.face / 2).toBeLessThanOrEqual(v.right);
        expect(g.first.y + k * g.step.y + g.face / 2).toBeLessThanOrEqual(v.bottom);
      }
      expect(g.zone.w * g.zone.h).toBeLessThan(full.zone.w * full.zone.h);
    }
  });
});

describe('the aim cue', () => {
  it('waits for an idle player in a wave with nothing else to do', () => {
    const f = { idleMs: AIM_CUE.idleMs, playing: true, busy: false };
    expect(cueDue(f)).toBe(true);
    expect(cueDue({ ...f, idleMs: AIM_CUE.idleMs - 1 })).toBe(false);
    expect(cueDue({ ...f, playing: false })).toBe(false);
    expect(cueDue({ ...f, busy: true })).toBe(false);
  });
  it('points at the nearest easy creature well inside the field', () => {
    const box = { left: 0, right: 700, top: 0, bottom: 900 };
    const from = { x: 350, y: 1300 };
    const near = { x: 350, y: 800, need: 1 };
    const tough = { x: 350, y: 850, need: 4 };
    const edge = { x: 5, y: 880, need: 1 };
    expect(easiest([tough, near, edge], from, box)).toBe(near);
    expect(easiest([edge], from, box)).toBeNull();
  });
});
