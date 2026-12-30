import { describe, expect, it, vi } from 'vitest';

const measure = vi.fn();
vi.mock('../../src/poki', () => ({ measure: (...a: string[]) => measure(...a) }));
vi.mock('../../src/config', () => ({ LOW_POWER: false }));

import {
  BT_EXPERIMENTS,
  BT_FACTOR_DEFS,
  type ExperimentDef,
} from '../../src/systems/experiments.data';
import { assignArm, forcedArms } from '../../src/systems/experiments';
import * as fb from '../../src/systems/funnelBreakthrough';
import * as fj from '../../src/systems/funnelJeopardy';
import * as fc from '../../src/systems/funnelCarnival';
import * as fp from '../../src/systems/funnelPlace';
import * as fv from '../../src/systems/funnelVerb';
import * as fr from '../../src/systems/funnelRoad';
import * as frush from '../../src/scenes/carnival/rush/rushFunnel';
import * as fh from '../../src/scenes/carnival/hold/holdFunnel';
import * as fhud from '../../src/scenes/carnival/hud/hudLeanFunnel';
import { ARM_MARK_SPECS, FIRST_FIFTEEN } from '../../src/systems/armMarks.data';
import { armAlive, resetArmMarks } from '../../src/systems/armMarks';
import {
  firstFifteenFrame,
  noteOwnHit,
  noteThrow,
  resetFirstFifteen,
} from '../../src/systems/firstFifteen';
import { depthAlive, resetDepthArm } from '../../src/scenes/carnival/depth/depthArm';
import { DEPTH_ALIVE_MARKS_S, DEPTH_REPORTED } from '../../src/scenes/carnival/depth/depth.data';
import { DEPTHFIRE_REPORTED } from '../../src/scenes/carnival/depthfire/depthfire.data';
import { GARDENLEN_DEALT } from '../../src/scenes/carnival/gardenlen/gardenLen.data';
import {
  r3dLate,
  r3dOffAuto,
  resetWorld3dFunnel,
  world3dAlive,
  world3dDealt,
  world3dFps,
} from '../../src/r3d/world3d/world3dFunnel';
import { FPS_BUCKETS, WORLD3D_ALIVE_MARKS_S } from '../../src/r3d/world3d/world3d.data';
import { ALIVE_MARKS_S } from '../../src/systems/aliveMarks';
import { pickSettled, resetPickFunnel } from '../../src/scenes/carnival/pick/pickFunnel';
import { PHASES, STILL_PHASES } from '../../src/systems/phaseWatch';
import * as fl from '../../src/scenes/carnival/level/levelFunnel';
import { chestEvent, resetChestFunnel } from '../../src/scenes/carnival/chest/chestFunnel';
import { chargeHeld, resetChargeFunnel } from '../../src/scenes/carnival/charge/chargeFunnel';
import {
  depthFireStarted,
  resetDepthFireArm,
} from '../../src/scenes/carnival/depthfire/depthFireArm';
import { resetGardenLen } from '../../src/scenes/carnival/gardenlen/gardenLen';
import { quickAlive } from '../../src/scenes/carnival/gardenlen/quickMarks';
import { FEAT_IDS, featUsed, resetFeatFunnel } from '../../src/systems/funnelFeat';

/** Every jeopardy event name there is (13), for the budget count. */
function jeopardyFunnelCalls(): void {
  fj.heartLost(true);
  fj.heartLost(false);
  fj.heartsLow();
  for (const b of fj.KO_NAMES) fj.knockedOut(b);
  fj.reviveFree();
  fj.reviveByAd(); // retired: sends nothing
  fj.gentleStarted();
  fj.heartGot();
}

/** Every verb event name there is (12), for the budget count. */
function verbFunnelCalls(): void {
  fv.resetVerbFunnel();
  fv.chainMade(99);
  for (let n = 0; n < fv.PRIZES_NAMED + 3; n++) fv.prizeWon();
  for (let w = 1; w <= 9; w++) fv.worldStarted(w);
}

/** Every road event name there is (2): the welcome back shown, a band of five completed. */
function roadFunnelCalls(): void {
  fr.welcomeShown();
  fr.bandCompleted();
}

/** The DEPTH arm's survival marks (each arm's), and the loop guard's one name. */
function depthFunnelCalls(): void {
  resetDepthArm();
  for (const arm of ['on', 'off'] as const) for (const s of DEPTH_ALIVE_MARKS_S) depthAlive(arm, s);
  measure('error', 'frame', 'Error');
}

/** The Garden's length arm (2), as it is while dealt. */
function gardenLenCalls(): void {
  for (const arm of ['quick', 'long'] as const) for (const s of [30, 60, 180]) quickAlive(arm, s, true);
  resetGardenLen();
}

/**
 * Tonight's dealt arms (WP2 `quick`, WP3 `tapfirst`) and the first fifteen seconds (WP1): the names every one of
 * them can send, counted whether or not its scene is dealt in this build. 6 + 8 + 2 + 2 = 18.
 */
function tonightCalls(): void {
  resetArmMarks();
  for (const spec of ARM_MARK_SPECS)
    for (const arm of spec.arms) for (const s of spec.marksS) armAlive(spec, arm, s);
  resetFirstFifteen();
  firstFifteenFrame(FIRST_FIFTEEN.atS * 1000); // no own hits: low
  resetFirstFifteen();
  for (let n = 0; n < FIRST_FIFTEEN.okFrom; n++) noteOwnHit();
  firstFifteenFrame(FIRST_FIFTEEN.atS * 1000); // ok
  resetFirstFifteen();
  noteThrow({ kind: 'lob' });
  resetFirstFifteen();
  noteThrow({ kind: 'pull' });
}

/** Depth firing's one event name. */
/** The dealt 3D arm's names: dealt and two survival marks in each arm, the frame-rate buckets of the 3D arm, and two plain r3d names (12). */
function world3dFunnelCalls(): void {
  resetWorld3dFunnel();
  for (const arm of ['on', 'off'] as const) {
    world3dDealt(arm);
    for (const m of WORLD3D_ALIVE_MARKS_S) world3dAlive(arm, m);
  }
  for (const b of FPS_BUCKETS) world3dFps(b.from);
  r3dLate();
  r3dOffAuto();
}

function depthFireFunnelCalls(): void {
  resetDepthFireArm();
  depthFireStarted();
}

/** Every RUSH event name: all retired while it is off, so these add nothing. */
function rushFunnelCalls(): void {
  frush.resetRushFunnel();
  for (const arm of ['on', 'off'] as const) for (const s of [60, 180]) frush.rushAlive(arm, s);
  frush.rushHit();
}

/** HOLD's names are retired (it sends nothing); the session facts are 7 (orientation, device, sound), by hand. */
function holdFunnelCalls(): void {
  fh.resetHoldFunnel();
  for (const e of fh.HOLD_EVENTS) fh.holdEvent(e);
  for (const o of ['portrait', 'landscape']) measure('env', 'orient', o);
  for (const d of ['phone', 'tablet', 'desktop']) measure('env', 'device', d);
  for (const h of ['on', 'off']) measure('env', 'sound', h);
}

/** The HUD arm's names (3): lean sessions, and each arm's 60 s mark. */
function hudFunnelCalls(): void {
  fhud.resetHudFunnel();
  for (const arm of ['lean', 'full'] as const) {
    fhud.hudDealt(arm);
    fhud.hudAlive(arm);
  }
}

/** The per-world funnel: four buckets of start, complete and fail, and the first world's waves and bosses. */
function carnivalPlaceCalls(): void {
  fp.resetPlaceFunnel();
  for (const id of ['garden', 'kitchen', 'workshop', 'beach']) {
    fp.placeStarted(id);
    fp.placeCompleted(id);
    fp.placeLost(id);
  }
  fp.placeStarted('garden');
  for (const id of ['garden', 'kitchen', 'workshop']) {
    fp.placeStarted(id);
    for (let n = 1; n <= 8; n++) fp.firstPlaceWave(n);
    for (let n = 1; n <= 3; n++) fp.firstPlaceBoss(n);
    fp.firstPlaceBoss(1);
    fp.bossKnockOut();
    fp.bossFightEnded(id, true);
  }
}

/** The level's names (3): `lvl/3`, `lvl/6`, `lvl/9` (docs/UPLIFT_2026-12-25.md package 2). */
function levelFunnelCalls(): void {
  fl.resetLevelFunnel();
  for (let l = 1; l <= 20; l++) fl.levelReached(l);
}

/** The PFT pass plan's session names: still, leave and lend. */
function sessionMarkCalls(): void {
  // Only these phases can ever be named still (`StillWatch`); every phase can be left.
  for (const ph of STILL_PHASES) fb.stillMark(ph);
  for (const ph of PHASES) fb.leaveMark(ph);
  fb.lendEvent('start');
  fb.lendEvent('complete');
  resetPickFunnel();
  pickSettled('tap');
  pickSettled('auto');
  resetChestFunnel();
  for (let n = 1; n <= 3; n++) for (const a of ['start', 'complete'] as const) chestEvent(n, a);
  resetChargeFunnel();
  chargeHeld(400);
  resetFeatFunnel();
  for (const id of FEAT_IDS) featUsed(id);
}

/** The distinct names a plain build can emit, counted by this test; the roadmap's ceiling is 115 (MAX_EVENT_NAMES 120 less five kept free). */
const PLAIN_NAME_COUNT = 115;

const SEEDS = 20_000;
const seeds = Array.from({ length: SEEDS }, (_, i) => 1 + ((i * 2654435761) % 0x7fffffff));

describe('the four factors', () => {
  it('each factor is on for 48 to 52% of seeds', () => {
    for (const def of BT_EXPERIMENTS) {
      const on = seeds.filter((s) => assignArm(s, def) === 'on').length / SEEDS;
      expect(on).toBeGreaterThan(0.48);
      expect(on).toBeLessThan(0.52);
    }
  });
  it('every pair is independent to within 2 points in each cell', () => {
    for (let i = 0; i < BT_EXPERIMENTS.length; i++) {
      for (let j = i + 1; j < BT_EXPERIMENTS.length; j++) {
        const a = BT_EXPERIMENTS[i] as ExperimentDef;
        const b = BT_EXPERIMENTS[j] as ExperimentDef;
        for (const x of ['off', 'on']) {
          for (const y of ['off', 'on']) {
            const cell =
              seeds.filter((s) => assignArm(s, a) === x && assignArm(s, b) === y).length / SEEDS;
            expect(Math.abs(cell - 0.25)).toBeLessThan(0.02);
          }
        }
      }
    }
  });
  it('forces several factors from one link, dealt or settled', () => {
    expect(forcedArms('?arm=open:on,fuse:off,chain:off', BT_FACTOR_DEFS)).toEqual({
      open: 'on',
      fuse: 'off',
      chain: 'off',
    });
  });
  it('reads every arm of a link that gives `arm=` more than once', () => {
    expect(forcedArms('?arm=open:on&x=1&arm=fuse:off', BT_FACTOR_DEFS)).toEqual({
      open: 'on',
      fuse: 'off',
    });
  });
  it('deals exactly four: chain, prize, simple and jeop (the name budget holds no more)', () => {
    expect(BT_EXPERIMENTS.map((d) => d.name)).toEqual(['chain', 'prize', 'simple', 'jeop']);
  });
});

describe('the event names', () => {
  it('stay under the budget', () => {
    measure.mockClear();
    fb.reportBreakthroughArms();
    for (const m of ALIVE_MARKS_S) fb.aliveMark(m);
    for (const h of ['on', 'off'] as const) fb.audioState(h);
    for (const k of fb.INPUT_KINDS) fb.firstInput(k);
    for (const r of fb.IDLE_RUNGS) fb.idleRung(r);
    for (let n = 0; n < 9; n++) {
      fb.findFound(n);
    }
    for (const p of ['start', 'complete'] as const) {
      fb.exitIntent(p);
      fb.seamCrossing(p);
      for (const k of fb.LOOP_KINDS) fb.loopEvent(k, p);
    }
    for (const id of fb.PROP_IDS) fb.propUsed(id);
    for (const pace of [0.6, 1, 1.5]) fb.tempoAt30(pace);
    jeopardyFunnelCalls();
    verbFunnelCalls();
    roadFunnelCalls();
    rushFunnelCalls();
    levelFunnelCalls();
    holdFunnelCalls();
    hudFunnelCalls();
    sessionMarkCalls();
    const names = new Set((measure.mock.calls as string[][]).map((c) => c.join('/')));
    // Each armOf deals once per factor, so the tagged arms of the other side are counted by hand.
    const taggedBothSides = 0; // survival marks are plain `alive/<s>/start` now, no longer tagged by arm
    const armNames = BT_EXPERIMENTS.length * 2 - BT_EXPERIMENTS.length;
    const total = names.size + taggedBothSides + armNames;
    console.info(`distinct Breakthrough event names: ${total}`);
    expect(total).toBeLessThan(fb.MAX_EVENT_NAMES);
    // The plain build deals nothing (no tagged arms) but reports the Carnival's own run, wave and per-world names too.
    carnivalPlaceCalls();
    sessionMarkCalls();
    fc.carnivalStarted('garden');
    for (let n = 1; n <= 12; n++) fc.carnivalWave(n);
    for (let n = 1; n <= 5; n++) fc.carnivalBoss(n);
    fc.carnivalEnded('garden', true);
    if (DEPTHFIRE_REPORTED) depthFireFunnelCalls();
    if (DEPTH_REPORTED) depthFunnelCalls();
    measure('error', 'frame', 'Error');
    if (GARDENLEN_DEALT) gardenLenCalls();
    world3dFunnelCalls();
    tonightCalls();
    // The factors' own arms (`exp/...`) are sent only where something is dealt, never in a plain build.
    const plain = new Set(
      (measure.mock.calls as string[][])
        .map((c) => c.join('/'))
        .filter((n) => !n.startsWith('exp/')),
    );
    console.info(`distinct event names in a plain build: ${plain.size}`);
    expect(plain.size).toBe(PLAIN_NAME_COUNT);
    // The most names a build may emit is MAX_EVENT_NAMES; five are kept free for the next idea (2026-12-29).
    expect(plain.size).toBeLessThanOrEqual(fb.MAX_EVENT_NAMES - 5);
  });
});
