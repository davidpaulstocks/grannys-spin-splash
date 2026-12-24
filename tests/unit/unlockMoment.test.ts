import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { BUY } from '../../src/scenes/carnival/shop/shop.data';
import { hudBottom } from '../../src/scenes/carnival/hud/hudLayout';
import { playLineFor } from '../../src/scenes/carnival/playArea';
import { launcherFor } from '../../src/scenes/carnival/launchers/launcherRules';
import {
  chimeNotes,
  feelOf,
  holdMs,
  isBigMoment,
  powerSpec,
  powerWindowMs,
  readyOpens,
  swellAt,
  tadaNotes,
  warmth,
  type ReadyAsk,
} from '../../src/scenes/carnival/unlock/unlockRules';
import {
  heldWidth,
  openSpot,
  pouchSpot,
  tagDock,
  tagMaxWidth,
  type PlaceView,
} from '../../src/scenes/carnival/unlock/unlockPlace';
import {
  CATCH,
  CHIME,
  OPEN,
  POWER,
  READY,
  TAG,
} from '../../src/scenes/carnival/unlock/unlock.data';
import { resolveUnlockArm } from '../../src/systems/btFactors';
import { ReadyGate } from '../../src/scenes/carnival/unlock/ReadyGate';
import { PowerShot } from '../../src/scenes/carnival/unlock/PowerShot';
import { stagedShow } from '../../src/scenes/carnival/prize/prizeStage';
import { prizeBeat, skipTo } from '../../src/scenes/carnival/prize/prizeRules';

/** A view `w` x `h` round the design box's centre, as `utils/view.ts` lays it out. */
const viewOf = (w: number, h: number): PlaceView => ({
  left: 640 - w / 2,
  right: 640 + w / 2,
  top: 360 - h / 2,
  bottom: 360 + h / 2,
  width: w,
  height: h,
  portrait: h > w,
});
const SIZES: readonly [number, number][] = [
  [720, 1558],
  [720, 1280],
  [1040, 1280],
  [1280, 720],
  [1560, 720],
];
const fieldOf = (v: PlaceView) => ({
  hudBottom: hudBottom(v),
  playLine: playLineFor(v.top, v.height, v.portrait),
});

const ask = (o: Partial<ReadyAsk> = {}): ReadyAsk => ({
  full: true,
  busy: false,
  sinceBuyMs: Infinity,
  sinceReadyMs: 0,
  landedAfterReadyMs: null,
  landedAfterBurstMs: Infinity,
  emptyWall: false,
  minGapMs: BUY.minGapMs,
  ...o,
});

describe('READY: when a full bar opens', () => {
  it('opens at the first shot to land at least 400 ms after READY began (900 ms after a gold burst)', () => {
    expect(readyOpens(ask({ sinceReadyMs: 500, landedAfterReadyMs: 450 }))).toBe('shot');
    expect(readyOpens(ask({ sinceReadyMs: 500, landedAfterReadyMs: READY.minMs - 1 }))).toBe(null);
    expect(
      readyOpens(ask({ sinceReadyMs: 900, landedAfterReadyMs: 600, landedAfterBurstMs: 600 })),
    ).toBe(null);
    expect(
      readyOpens(ask({ sinceReadyMs: 1200, landedAfterReadyMs: 1000, landedAfterBurstMs: 950 })),
    ).toBe('shot');
  });

  it('opens from the pouch 900 ms after READY began when nothing solid is on the wall', () => {
    expect(readyOpens(ask({ emptyWall: true, sinceReadyMs: READY.emptyMs - 1 }))).toBe(null);
    expect(readyOpens(ask({ emptyWall: true, sinceReadyMs: READY.emptyMs }))).toBe('empty');
  });

  it('opens from the pouch after 2.6 s when no shot lands', () => {
    expect(readyOpens(ask({ sinceReadyMs: READY.waitMaxMs - 1 }))).toBe(null);
    expect(readyOpens(ask({ sinceReadyMs: READY.waitMaxMs }))).toBe('wait');
  });

  it('holds while something has the stage, however long it has been full', () => {
    expect(readyOpens(ask({ busy: true, sinceReadyMs: 10000, landedAfterReadyMs: 5000 }))).toBe(
      null,
    );
    expect(readyOpens(ask({ sinceReadyMs: -1 }))).toBe(null);
  });

  it('waits 30 s after the last purchase, and never opens a bar that is not full', () => {
    expect(readyOpens(ask({ sinceBuyMs: BUY.minGapMs - 1, sinceReadyMs: 9000 }))).toBe(null);
    expect(readyOpens(ask({ sinceBuyMs: BUY.minGapMs, sinceReadyMs: READY.waitMaxMs }))).toBe(
      'wait',
    );
    expect(readyOpens(ask({ full: false, sinceReadyMs: 9000 }))).toBe(null);
  });
});

describe('WARM', () => {
  it('is dark below 60% and climbs to its full strength at a full bar', () => {
    expect(warmth(0.59)).toBe(0);
    expect(warmth(0.6)).toBeCloseTo(0.1);
    expect(warmth(1)).toBeCloseTo(0.42);
    expect(warmth(0.95)).toBeGreaterThan(warmth(0.7));
  });
});

describe('the moment by rank', () => {
  it('holds from REVEAL and swells by rank (the spend comes first: open to caught 1,390 ms for a common)', () => {
    expect(holdMs(0)).toBe(520);
    expect(holdMs(6)).toBe(880);
    expect(holdMs(8)).toBe(880);
    expect(holdMs(0, true)).toBe(1020);
    expect(feelOf(0).catchMs).toBe(1390);
    expect(feelOf(6).catchMs).toBe(1750);
    expect(feelOf(0).swellPeak).toBeCloseTo(1.3);
    expect(feelOf(7).swellPeak).toBeCloseTo(1.44);
    expect(feelOf(8).swellPeak).toBeCloseTo(1.45);
    expect(feelOf(7).edgePeak).toBeCloseTo(0.35);
    expect([0, 2, 4, 6, 8].map((r) => feelOf(r).chimeNotes)).toEqual([3, 4, 5, 6, 6]);
    expect(feelOf(3, true).powerShots).toBe(2);
    expect(feelOf(3).powerShots).toBe(1);
    expect(isBigMoment(true, 9)).toBe(true);
    expect(isBigMoment(false, 2)).toBe(true);
    expect(isBigMoment(false, 3)).toBe(false);
  });

  it('swells and settles at exactly 1; with reduced motion it only falls', () => {
    for (const r of [0, 4, 8]) {
      expect(swellAt(0, r)).toBeCloseTo(feelOf(r).swellPeak);
      expect(swellAt(CATCH.swellMs, r)).toBe(1);
      expect(swellAt(CATCH.swellMs + 500, r)).toBe(1);
      expect(Math.abs(swellAt(CATCH.swellMs - 1, r) - 1)).toBeLessThan(0.01);
    }
    let last = Infinity;
    for (let t = 0; t <= CATCH.swellMs; t += 10) {
      const s = swellAt(t, 8, true);
      expect(s).toBeLessThanOrEqual(last);
      expect(s).toBeGreaterThanOrEqual(1);
      last = s;
    }
    expect(swellAt(0, 8, true)).toBeCloseTo(CATCH.reducedPeak);
    // Held big where the eye can catch it, never much under rest while it settles.
    expect(swellAt(CATCH.swellHoldMs - 1, 0)).toBeGreaterThan(1.25);
    for (let t = 0; t <= CATCH.swellMs; t += 5) expect(swellAt(t, 8)).toBeGreaterThan(0.9);
  });
});

describe('the power shot', () => {
  it('keeps the payload, fattens the bomb, clamps the splash and floors the thump', () => {
    for (const rank of [0, 3, 6]) {
      for (const id of ['shark_soaker', 'garden_hose', 'bubble_blitz']) {
        const own = launcherFor({ id, rarityRank: rank, powerRating: 400 });
        const p = powerSpec(own);
        expect(p).not.toBe(own);
        for (const k of [
          'id',
          'fan',
          'fanStep',
          'burst',
          'burstGapMs',
          'bounces',
          'pierce',
        ] as const)
          expect(p[k]).toBe(own[k]);
        expect(p.puddleS).toBe(own.puddleS);
        expect(p.size).toBeCloseTo(own.size * POWER.sizeMul);
        expect(p.splash).toBeGreaterThanOrEqual(POWER.splashMin);
        expect(p.splash).toBeLessThanOrEqual(POWER.splashMax);
        expect(p.shake).toBeGreaterThanOrEqual(POWER.shakeMin);
      }
    }
    const big = { ...launcherFor({ id: 'x', rarityRank: 0, powerRating: 200 }), splash: 400 };
    expect(powerSpec(big).splash).toBe(POWER.splashMax);
    const some = { ...big, splash: 150 };
    expect(powerSpec(some).splash).toBeCloseTo(240);
    expect(powerWindowMs({ ...big, burst: 1 })).toBe(POWER.windowMs);
    expect(powerWindowMs({ ...big, burst: 3, burstGapMs: 100 })).toBe(600);
  });
});

describe('the chime', () => {
  it('climbs the chord from its root near C5, one note more every two ranks', () => {
    expect(chimeNotes([60, 64, 67], 0)).toEqual([72, 76, 79]);
    expect(chimeNotes([48, 52, 55], 3)).toEqual([72, 76, 79, 84]);
    expect(chimeNotes([], 0)).toEqual([67, 71, 74]);
    expect(chimeNotes([57, 60, 64, 67], 8)).toEqual([69, 72, 76, 79, 81, 84]);
    expect(tadaNotes([60, 64, 67])).toEqual([79, 84]);
    for (const n of chimeNotes([50, 53, 57], 6)) expect(n).toBeGreaterThan(CHIME.startNear - 7);
  });
});

describe('placement', () => {
  it('keeps the held picture whole inside the field and clear of the HUD at every size', () => {
    for (const [w, h] of SIZES) {
      const v = viewOf(w, h);
      const f = fieldOf(v);
      const width = heldWidth(v);
      expect(width).toBeGreaterThanOrEqual(OPEN.heldMinPx);
      expect(width).toBeLessThanOrEqual(OPEN.heldMaxPx);
      for (const aspect of [0.45, 0.6, 1]) {
        const corners = [
          { x: v.left, y: v.top },
          { x: v.right, y: v.top },
          { x: v.left, y: f.playLine },
          { x: v.right, y: v.bottom },
          { x: (v.left + v.right) / 2, y: f.hudBottom + 5 },
        ];
        for (const landing of corners) {
          for (const s of [
            openSpot(landing, v, f, aspect),
            openSpot(landing, v, f, aspect, { x: v.left + 100, y: f.hudBottom + 60 }),
            pouchSpot(v, f, aspect),
          ]) {
            const hh = s.w * aspect;
            expect(s.x - s.w / 2).toBeGreaterThanOrEqual(v.left + OPEN.edgePx - 0.01);
            expect(s.x + s.w / 2).toBeLessThanOrEqual(v.right - OPEN.edgePx + 0.01);
            expect(s.y - hh / 2).toBeGreaterThanOrEqual(f.hudBottom + OPEN.hudGapPx - 0.01);
            expect(s.y + hh / 2).toBeLessThanOrEqual(f.playLine - OPEN.lineGapPx + 0.01);
          }
        }
      }
    }
  });

  it('hangs above the landing, and away from a villain', () => {
    const v = viewOf(1280, 720);
    const f = fieldOf(v);
    const s = openSpot({ x: 640, y: 420 }, v, f, 0.6);
    expect(s.y).toBeLessThan(420);
    const weak = { x: 400, y: 200 };
    const b = openSpot({ x: 420, y: 300 }, v, f, 0.6, weak);
    expect(b.x).toBeGreaterThan(640);
    expect(Math.abs(b.x - weak.x)).toBeGreaterThanOrEqual(OPEN.bossClearPx);
    const centre = { x: 640, y: 200 };
    const p = pouchSpot(v, f, 0.6, centre);
    expect(Math.abs(p.x - centre.x)).toBeGreaterThanOrEqual(OPEN.bossClearPx);
  });

  it('docks the ribbon inside the view at every size', () => {
    for (const [w, h] of SIZES) {
      const v = viewOf(w, h);
      const line = playLineFor(v.top, v.height, v.portrait);
      for (const tw of [TAG.minPx, 400, 2000]) {
        const rig = { left: 640 - 90, right: 640 + 90 };
        const d = tagDock(v, rig, line, tw);
        expect(d.w).toBeLessThanOrEqual(tagMaxWidth(v));
        expect(d.x - d.w / 2).toBeGreaterThanOrEqual(v.left);
        expect(d.x + d.w / 2).toBeLessThanOrEqual(v.right);
        expect(d.y - TAG.heightPx / 2).toBeGreaterThanOrEqual(v.top);
        expect(d.y + TAG.heightPx / 2).toBeLessThanOrEqual(v.bottom);
        if (v.portrait) expect(d.y).toBe(line - TAG.aboveLinePx);
      }
    }
  });
});

describe('the switch', () => {
  it('is on for the Carnival and off with ?arm=unlock:off', () => {
    expect(resolveUnlockArm('?verb=carnival', true)).toBe('on');
    expect(resolveUnlockArm('', true)).toBe('on');
    expect(resolveUnlockArm('?verb=carnival&arm=unlock:off', true)).toBe('off');
    expect(resolveUnlockArm('?verb=concert', true)).toBe('off');
    expect(resolveUnlockArm('?arm=unlock:off', false)).toBe('on');
    expect(resolveUnlockArm('?verb=concert&arm=unlock:on', true)).toBe('on');
  });

  it('adds no funnel name: nothing in the moment talks to the funnel', () => {
    const dir = join(__dirname, '../../src/scenes/carnival/unlock');
    const files = (readdirSync(dir, { recursive: true }) as string[]).filter((f) => f.endsWith('.ts'));
    expect(files.length).toBeGreaterThan(10);
    for (const file of [...files, '../purse/ShopPurse.ts']) {
      const src = readFileSync(join(dir, file), 'utf8');
      expect(src).not.toMatch(/from '[^']*funnel|PokiSDK|\.measure\(/);
    }
  });
});

describe("the shop's READY gate", () => {
  const frame = (now: number, o: Partial<Parameters<ReadyGate['step']>[0]> = {}) => ({
    next: 'garden_hose',
    share: 1,
    full: true,
    busy: false,
    now,
    sinceBuyMs: Infinity,
    emptyWall: false,
    ...o,
  });
  /** Runs frames every 10 ms from `from` to `to`; returns the first opening. */
  const run = (
    g: ReadyGate,
    from: number,
    to: number,
    o: Partial<Parameters<ReadyGate['step']>[0]> = {},
  ) => {
    for (let t = from; t <= to; t += 10) {
      const open = g.step(frame(t, o));
      if (open) return open;
    }
    return null;
  };

  it('opens at the landing of the first shot after READY began, there', () => {
    const g = new ReadyGate();
    expect(run(g, 1000, 1200)).toBe(null);
    expect(g.view.ready).toBe(true);
    g.land(300, 400, 1200);
    expect(run(g, 1210, 1500)).toBe(null);
    g.land(310, 420, 1500);
    expect(run(g, 1510, 1520)).toEqual({ by: 'shot', at: { x: 310, y: 420 } });
    expect(g.step(frame(1530, { full: false }))).toBe(null);
    expect(g.view.ready).toBe(false);
  });

  it('keeps a landing through the hit-stop it caused, and lets a stale one go', () => {
    const g = new ReadyGate();
    run(g, 0, 600);
    g.land(5, 6, 600);
    expect(run(g, 610, 700, { busy: true })).toBe(null);
    expect(g.view.dimmed).toBe(true);
    expect(run(g, 710, 720)).toEqual({ by: 'shot', at: { x: 5, y: 6 } });
    const h = new ReadyGate();
    run(h, 0, 600);
    h.land(5, 6, 600);
    run(h, 610, 600 + READY.freshMs + 100, { busy: true });
    expect(run(h, 2000, 2010)).toBe(null);
  });

  it('waits 900 ms after a gold burst, pauses its clock while the stage is taken, and opens from the pouch', () => {
    const g = new ReadyGate();
    run(g, 0, 500);
    g.burst(100);
    g.land(1, 1, 600);
    expect(run(g, 600, 700)).toBe(null);
    expect(run(g, 710, 5000, { busy: true })).toBe(null);
    expect(run(g, 5010, 5000 + READY.waitMaxMs)).toEqual({ by: 'wait', at: null });
    run(g, 6000, 6000, { full: false });
    expect(run(g, 6010, 6010 + READY.emptyMs, { emptyWall: true })).toEqual({
      by: 'empty',
      at: null,
    });
  });
});

describe("the prize's stage", () => {
  it('pops at once (behind the present), holds for the rank, dives, and a press from 700 ms (once the name is seen) sends it on', () => {
    const f = feelOf(0);
    const show = stagedShow({
      held: { x: 0, y: 0, w: 300 },
      popMs: OPEN.popMs,
      flyAtMs: f.flyAtMs,
      flyMs: OPEN.flyMs,
      slowMs: OPEN.slowMs,
      skipFromMs: OPEN.skipFromMs,
      depth: OPEN.depth,
      raysBelow: OPEN.raysBelow,
      raysScale: 1,
    });
    expect(prizeBeat(0, show).phase).toBe('pop');
    expect(prizeBeat(OPEN.popMs + 10, show).phase).toBe('held');
    expect(prizeBeat(f.flyAtMs + 10, show).phase).toBe('fly');
    expect(prizeBeat(f.catchMs, show).phase).toBe('landed');
    expect(skipTo(600, show)).toBe(600);
    expect(skipTo(800, show)).toBe(f.flyAtMs);
  });
});

describe('the power shot on a live launcher', () => {
  const rig = () => {
    const own = launcherFor({ id: 'shark_soaker', rarityRank: 0, powerRating: 200 });
    const fire = {
      launcher: own,
      shots: 0,
      bombTint: 0x4db3e5,
      host: { muzzle: () => ({ x: 0, y: 0 }) },
    };
    const state = { punch: 1.06, kills: 0, slowMs: 0 };
    const calls: string[] = [];
    const fx = {
      ring: () => calls.push('ring'),
      splash: () => calls.push('splash'),
      confetti: () => calls.push('confetti'),
    };
    const pieces = { state, fx: () => fx };
    const p = new PowerShot(
      fire as unknown as ConstructorParameters<typeof PowerShot>[0],
      pieces as unknown as ConstructorParameters<typeof PowerShot>[1],
    );
    return { own, fire, state, p };
  };

  it('arms at the catch, fires once, lands a mega-splash and puts the launcher back', () => {
    const { own, fire, state, p } = rig();
    p.arm('shark_soaker', 0xff6ba8, 1);
    expect(fire.launcher).not.toBe(own);
    expect(fire.launcher.splash).toBeGreaterThanOrEqual(POWER.splashMin);
    expect(state.punch).toBeCloseTo(1.06 * POWER.punchMul);
    p.update(16);
    fire.shots = 1;
    p.update(16);
    state.kills = 3;
    p.landed(10, 10);
    expect(state.slowMs).toBe(POWER.slowMs);
    p.update(POWER.windowMs);
    expect(p.armed).toBe(false);
    expect(fire.launcher).toBe(own);
    expect(state.punch).toBeCloseTo(1.06);
  });

  it('leaves a launcher chosen meanwhile alone, and disarms after 20 s without a shot', () => {
    const { fire, p } = rig();
    p.arm('shark_soaker', 0, 1);
    const other = launcherFor({ id: 'garden_hose', rarityRank: 1, powerRating: 300 });
    fire.launcher = other;
    p.update(POWER.idleMs + 1);
    expect(p.armed).toBe(false);
    expect(fire.launcher).toBe(other);
  });

  it('gives a big moment two power shots, a press each', () => {
    const { own, fire, p } = rig();
    p.arm('shark_soaker', 0, 2);
    fire.shots = 3;
    p.update(16);
    p.update(POWER.windowMs + 10);
    expect(p.armed).toBe(true);
    fire.shots = 4;
    p.update(16);
    p.update(POWER.windowMs + 10);
    expect(p.armed).toBe(false);
    expect(fire.launcher).toBe(own);
  });
});
