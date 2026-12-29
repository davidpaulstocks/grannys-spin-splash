import { afterEach, describe, expect, it } from 'vitest';

import type { CarnivalState } from '../../src/scenes/carnival/carnivalState';
import {
  CLARITY_FEATURES,
  EYE_MOST,
  FENCE_RUN,
  LEDGE,
  NEAR_SLOW,
  POST,
  PREVIEW,
  SPOT,
} from '../../src/scenes/carnival/clarity/clarity.data';
import { clarityFor, clear, enterClarity } from '../../src/scenes/carnival/clarity/clarityFlag';
import {
  HOME,
  easeLean,
  followLean,
  pullLean,
  together,
} from '../../src/scenes/carnival/clarity/eyeRules';
import type { Incoming } from '../../src/scenes/carnival/clarity/flightWatch';
import { inBed, landForce, leafShare } from '../../src/scenes/carnival/clarity/leafRules';
import { NearSlow } from '../../src/scenes/carnival/clarity/NearSlow';
import { beadShare, previewShare } from '../../src/scenes/carnival/clarity/previewFade';
import * as props from '../../src/scenes/carnival/clarity/propRules';
import {
  easeBack,
  passes,
  rested,
  worthSlowing,
} from '../../src/scenes/carnival/clarity/slowRules';
import { dimTint, pickLit } from '../../src/scenes/carnival/clarity/spotRules';
import { BANDS } from '../../src/scenes/carnival/depthfire/depthfire.data';
import { arcPoints, depthFor } from '../../src/scenes/carnival/depthfire/depthFireRules';
import type { Cover } from '../../src/r3d/diorama/occluderRules';

describe('which features play', () => {
  afterEach(() => enterClarity(undefined));
  const all = Object.keys(CLARITY_FEATURES).filter((k) => CLARITY_FEATURES[k as keyof typeof CLARITY_FEATURES]);
  it('plays them all in the Garden and none anywhere else', () => {
    expect([...clarityFor('garden', '', true)]).toEqual(all);
    expect(clarityFor('kitchen', '', true).size).toBe(0);
    expect(clarityFor(undefined, '', true).size).toBe(0);
  });
  it('has a link to turn each off, and one for all, only where test links work', () => {
    for (const f of all) {
      const on = clarityFor('garden', `?${f}=0`, true);
      expect([...on]).toEqual(all.filter((o) => o !== f));
      expect(clarityFor('garden', `?${f}=0`, false).size).toBe(all.length);
    }
    expect(clarityFor('garden', '?clarity=0', true).size).toBe(0);
    expect(clarityFor('garden', '', true, false).size).toBe(0);
  });
  it('is off until a place is entered', () => {
    expect(clear('spot')).toBe(false);
    enterClarity('garden');
    expect(clear('spot')).toBe(true);
  });
});

describe('the short preview', () => {
  it('shows only the first stretch', () => {
    expect(beadShare(0, 0)).toBe(PREVIEW.boost);
    expect(beadShare(PREVIEW.gone, 0)).toBe(0);
    expect(beadShare(1, 0)).toBe(0);
  });
  it('fades with practice and then is gone', () => {
    const at = (n: number): number => beadShare(0.1, n);
    expect(at(PREVIEW.fadeFromShot)).toBe(at(0));
    expect(at(PREVIEW.fadeFromShot + 1)).toBeLessThan(at(0));
    expect(at(PREVIEW.hideAtShot)).toBe(0);
  });
  it('leaves the whole arc alone with the feature off', () => expect(previewShare(0.95)).toBe(1));
});

const shot = { x: 0, y: 0, endX: 0, endY: -200, reach: 10, power: 0.6 };
describe('what is worth slowing', () => {
  it('measures to the way that is left, not the line beyond it', () => {
    expect(passes(shot, { x: 30, y: -100, r: 5 })).toBeCloseTo(30);
    expect(passes(shot, { x: 0, y: -260, r: 5 })).toBeCloseTo(60);
  });
  it('slows a miss by a whisker, not a hit nor a wide miss', () => {
    const body = (x: number): { x: number; y: number; r: number } => ({ x, y: -150, r: 40 });
    expect(worthSlowing(shot, [body(60)])).toBe('near');
    expect(worthSlowing(shot, [body(20)])).toBeNull();
    expect(worthSlowing(shot, [body(60 + NEAR_SLOW.nearPx)])).toBeNull();
    expect(worthSlowing(shot, [body(60), body(0)])).toBeNull();
  });
  it('slows a golden hit, and the villain only for a big pull', () => {
    expect(worthSlowing(shot, [{ x: 0, y: -150, r: 30, big: true }])).toBe('big');
    const boss = { x: 0, y: -150, r: 80, boss: true };
    expect(worthSlowing(shot, [boss])).toBeNull();
    expect(worthSlowing({ ...shot, power: 0.9 }, [boss])).toBe('big');
  });
  it('comes back to full speed and rests', () => {
    expect(easeBack(0)).toBe(NEAR_SLOW.scale);
    expect(easeBack(NEAR_SLOW.easeMs)).toBe(1);
    expect(rested(NEAR_SLOW.coolMs - 1)).toBe(false);
  });
});

describe('the slow motion itself', () => {
  const state = (): CarnivalState =>
    ({ slowMs: 0, slowScale: 0, freezeMs: 0 }) as unknown as CarnivalState;
  const key = {} as Incoming['key'];
  const inc = (landsInMs: number): Incoming =>
    ({ ...shot, key, landsInMs, drawnY: 0, band: null }) as Incoming;
  const near = (): { x: number; y: number; r: number }[] => [{ x: 60, y: -150, r: 40 }];

  it('holds until it lands, eases out, gives the clock back and then rests', () => {
    const s = state();
    const n = new NearSlow();
    n.step(16, s, [inc(400)], near);
    expect(s.slowScale).toBe(0);
    n.step(16, s, [inc(250)], near);
    expect(s.slowScale).toBe(NEAR_SLOW.scale);
    n.step(16, s, [], near);
    expect(s.slowScale).toBeGreaterThan(NEAR_SLOW.scale);
    for (let t = 0; t < NEAR_SLOW.easeMs; t += 16) n.step(16, s, [], near);
    expect([s.slowScale, s.slowMs, n.on]).toEqual([0, 0, false]);
    n.step(16, s, [inc(250)], near);
    expect(s.slowScale).toBe(0);
  });
  it('never touches a slow motion that is somebody else’s', () => {
    const s = state();
    s.slowMs = 400;
    s.slowScale = 0.2;
    const n = new NearSlow();
    n.step(16, s, [inc(250)], near);
    expect([s.slowMs, s.slowScale]).toEqual([400, 0.2]);
  });
  it('lets go when somebody takes it', () => {
    const s = state();
    const n = new NearSlow();
    n.step(16, s, [inc(250)], near);
    s.slowMs = 900;
    s.slowScale = 0.15;
    n.step(16, s, [inc(200)], near);
    expect([s.slowMs, s.slowScale, n.on]).toEqual([900, 0.15, false]);
  });
});

describe('the eye', () => {
  it('leans after a strong throw only, and nearer with its strength', () => {
    expect(followLean(1, -1, 0.1)).toEqual(HOME);
    expect(followLean(0.5, -1, 1).x).toBeGreaterThan(0);
    expect(followLean(0, 0, 1).dolly).toBeGreaterThan(followLean(0, 0, 0.5).dolly);
  });
  it('steps back and across as the sling is drawn', () => {
    expect(pullLean(0.5, 0).dolly).toBeCloseTo(0);
    expect(pullLean(0.5, 1).dolly).toBeLessThan(0);
    expect(pullLean(0.5, 1).x).toBeLessThan(0);
  });
  it('never goes further than is comfortable, and always comes home', () => {
    const far = together(followLean(9, -9, 9), followLean(9, -9, 9));
    expect(far).toEqual({ x: EYE_MOST.x, y: EYE_MOST.y, dolly: EYE_MOST.dolly });
    let l = far;
    for (let i = 0; i < 300; i++) l = easeLean(l, HOME, 16, 420);
    expect(Math.abs(l.x) + Math.abs(l.y) + Math.abs(l.dolly)).toBeLessThan(1e-3);
  });
});

describe('the light', () => {
  const t = (id: number, x: number, locked = false) => ({ id, x, y: 0, locked });
  const aim = { x: 0, y: 0 };
  it('goes to the lock, else the nearest to the aim, else nobody', () => {
    expect(pickLit([t(1, 10), t(2, 200, true)], aim, null, 0)).toBe(2);
    expect(pickLit([t(1, 90), t(2, 40)], aim, null, 0)).toBe(2);
    expect(pickLit([t(1, SPOT.reachPx + 1)], aim, null, 0)).toBeNull();
  });
  it('does not flicker between two', () => {
    expect(pickLit([t(1, 60), t(2, 40)], aim, 1, 9999)).toBe(1);
    expect(pickLit([t(1, 300), t(2, 40)], aim, 1, 10)).toBe(1);
    expect(pickLit([t(1, 300), t(2, 40)], aim, 1, 9999)).toBe(2);
  });
  it('dims to the share asked for', () => {
    expect(dimTint(0)).toBe(0xffffff);
    expect(dimTint(1) & 255).toBe(Math.round(255 * SPOT.dim));
  });
});

describe('leaves', () => {
  const c = { id: 'bush', x: 0, y: 0, rx: 100, ry: 50 } as unknown as Cover;
  it('are shaken hard by a landing in them, a little by one beside, not by one far off', () => {
    expect(leafShare(c, 100, 0)).toBe(1);
    expect(landForce(c, 0, 0)).toBeGreaterThan(landForce(c, 120, 0));
    expect(landForce(c, 120, 0)).toBeGreaterThan(0);
    expect(landForce(c, 200, 0)).toBe(0);
  });
  it('know the beds from the lawn', () => {
    expect(inBed(0.05, 0.4, false)).toBe(true);
    expect(inBed(0.5, 0.8, false)).toBe(false);
  });
});

describe('the runner on the fence', () => {
  it('peeks in, waits, then crosses and is gone', () => {
    expect(props.runnerAt(0)).toBeLessThan(0);
    const peek = props.runnerAt(FENCE_RUN.tellMs * 0.5);
    expect(props.runnerAt(FENCE_RUN.tellMs)).toBeCloseTo(peek);
    let last = peek;
    for (let ms = FENCE_RUN.tellMs; !props.runnerGone(ms); ms += 50) {
      expect(props.runnerAt(ms)).toBeGreaterThanOrEqual(last - 1e-9);
      last = props.runnerAt(ms);
    }
    expect(last).toBeGreaterThan(1);
  });
  it('pays double on the back line', () => {
    expect(props.runnerPay(8, true)).toBe(props.runnerPay(8, false) * 2);
  });
  it('comes after open play only, and asks again when it could not', () => {
    const c = new props.RunnerClock();
    expect(c.step(FENCE_RUN.firstMs - 1)).toBe(false);
    expect(c.step(1)).toBe(true);
    c.wait();
    expect(c.step(FENCE_RUN.retryMs)).toBe(true);
    c.sent();
    expect(c.step(FENCE_RUN.gapMs - 1)).toBe(false);
  });
});

describe('the prize on the fence', () => {
  it('lights a peg for any gold and the last only when it is paid for', () => {
    expect(props.pegsLit(0)).toBe(0);
    expect(props.pegsLit(0.001)).toBe(1);
    expect(props.pegsLit(0.999)).toBe(POST.pegs - 1);
    expect(props.pegsLit(1)).toBe(POST.pegs);
  });
});

describe('the chest on the shelf', () => {
  it('falls to a lob at once and to anything after enough shakes', () => {
    expect(props.knock('lob', 0)).toBe('fall');
    expect(props.knock('zinger', 0)).toBe('shake');
    expect(props.knock(null, LEDGE.shakes)).toBe('fall');
  });
  it('comes down, bounces once and ends on the grass', () => {
    expect(props.tumble(0).down).toBe(0);
    expect(props.tumble(0.7).down).toBeCloseTo(1);
    expect(props.tumble(0.85).down).toBeLessThan(1);
    expect(props.tumble(1).down).toBeCloseTo(1);
  });
  // The muzzle and the depth span as the running game reports them at 1280x720 and 414x896.
  it.each([
    {
      way: 'sideways',
      v: { left: 0, top: 0, w: 1280, h: 720 },
      at: LEDGE.at.wide,
      px: LEDGE.chestPx[0],
      muzzleY: 550,
      span: { nearY: 490, backY: 180 },
    },
    {
      way: 'upright',
      v: { left: 280, top: -419, w: 720, h: 1558 },
      at: LEDGE.at.tall,
      px: LEDGE.chestPx[1],
      muzzleY: 744,
      span: { nearY: 516, backY: 48 },
    },
  ])('can be reached by a lob, $way', ({ v, at, px, muzzleY, span }) => {
    const mid = { x: v.left + v.w * at.x, y: v.top + v.h * at.y - px / 2 };
    const from = { x: 639, y: muzzleY };
    let hits = 0;
    for (let power = 0.05; power < BANDS.lobBelow; power += 0.01)
      for (let endX = mid.x - 120; endX <= mid.x + 120; endX += 20) {
        const y = span.nearY + (span.backY - span.nearY) * depthFor(power);
        const arc = arcPoints(from, { x: endX, y }, 'lob', 24, v.top + 24);
        if (arc.some((p) => Math.hypot(p.x - mid.x, p.y - mid.y) < px * LEDGE.touch)) hits++;
      }
    expect(hits).toBeGreaterThan(20);
  });
});
