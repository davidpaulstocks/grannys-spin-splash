import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { forceSpectacle } from '../../src/scenes/carnival/spectacle/spectacleRules';
import {
  armBunch,
  armedSize,
  bunchLedger,
  noteBunchMember,
  resetBunches,
  takeBunchSlot,
  tickBunch,
} from '../../src/scenes/carnival/waves/bunchHold';
import { BUNCH, THIN } from '../../src/scenes/carnival/waves/thin.data';
import {
  bunchDue,
  bunchGapMs,
  bunchSize,
  thinAction,
  thinTime,
  waveFlowEnabled,
} from '../../src/scenes/carnival/waves/thinRules';
import { setVisibleInOpen } from '../../src/scenes/carnival/waves/thinView';
import { WaveFlow, type FlowSetup } from '../../src/scenes/carnival/waves/WaveFlow';
import { isStill } from '../../src/scenes/carnival/launchers/payloads/creatureHold';
import type { CarnivalTarget } from '../../src/scenes/carnival/CarnivalTarget';

const setup: FlowSetup = {
  quota: 6,
  gapMs: 600,
  shape: 'trickle',
  introHoldMs: 0,
  lastWave: false,
  openBurst: 0,
  group: 1,
  minAlive: 1,
  timeoutMs: 60000,
};

describe('thin field rule', () => {
  it('asks for nothing while enough are in view, something is pending or the grace is short', () => {
    expect(
      thinAction({ visible: THIN.minVisible, pending: 0, thinMs: 5000, scheduleLeft: true }),
    ).toBe('none');
    expect(thinAction({ visible: 1, pending: 1, thinMs: 5000, scheduleLeft: true })).toBe('none');
    expect(
      thinAction({ visible: 1, pending: 0, thinMs: THIN.graceMs - 1, scheduleLeft: true }),
    ).toBe('none');
  });
  it('throws the next when one or none is in view for the grace and the schedule has more, else ends the wave', () => {
    expect(thinAction({ visible: 1, pending: 0, thinMs: THIN.graceMs, scheduleLeft: true })).toBe(
      'pull',
    );
    expect(thinAction({ visible: 0, pending: 0, thinMs: THIN.graceMs, scheduleLeft: false })).toBe(
      'end',
    );
  });
  it('counts thin time only while thin', () => {
    expect(thinTime(1, 400, 100)).toBe(500);
    expect(thinTime(THIN.minVisible, 400, 100)).toBe(0);
  });
});

describe('bunch timing', () => {
  it('comes every 8 to 10 s, five to seven at a time', () => {
    for (let n = 0; n < 12; n++) {
      expect(bunchGapMs(n)).toBeGreaterThanOrEqual(8000);
      expect(bunchGapMs(n)).toBeLessThanOrEqual(10000);
    }
    expect(bunchSize(false)).toBeGreaterThanOrEqual(5);
    expect(bunchSize(false)).toBeLessThanOrEqual(7);
    expect(bunchSize(true)).toBeGreaterThanOrEqual(5);
    expect(bunchSize(true)).toBeLessThanOrEqual(7);
    expect(BUNCH.holdMs).toBe(1000);
  });
  it('is due only with its time come, throws to come and room for all of it', () => {
    expect(bunchDue(9000, 8000, 6, 6, false)).toBe(true);
    expect(bunchDue(7000, 8000, 6, 6, false)).toBe(false);
    expect(bunchDue(9000, 8000, -2, 6, false)).toBe(true);
    expect(bunchDue(9000, 8000, -3, 6, false)).toBe(false);
    expect(bunchDue(9000, 8000, 6, 6, true)).toBe(false);
  });
  it('the kill switch turns the rules off', () => {
    expect(waveFlowEnabled('?waveflow=0', true)).toBe(false);
    expect(waveFlowEnabled('?waveflow=0', false)).toBe(true);
    expect(waveFlowEnabled('', true)).toBe(true);
  });
});

describe('WaveFlow with the rules on', () => {
  beforeEach(() => {
    forceSpectacle(true);
    resetBunches();
  });
  afterEach(() => {
    forceSpectacle(null);
    setVisibleInOpen(null);
    resetBunches();
  });

  it('ends a wave whose throws are all out when the field stands thin in view for a second, with a straggler left behind cover', () => {
    const f = new WaveFlow({ ...setup, quota: 2, gapMs: 100 });
    setVisibleInOpen(0);
    let reason: string | undefined;
    for (let ms = 0; ms < 3000 && !reason; ms += 50) reason = f.step(50, 3, 6, 1).reason;
    expect(reason).toBe('quota');
  });

  it('does not end a wave while enough are in view', () => {
    const f = new WaveFlow({ ...setup, quota: 2, gapMs: 100 });
    setVisibleInOpen(THIN.minVisible);
    let reason: string | undefined;
    for (let ms = 0; ms < 3000 && !reason; ms += 50) reason = f.step(50, 5, 6, 1).reason;
    expect(reason).toBeUndefined();
  });

  it('pulls the next throw forward when the field is thin and the schedule has more', () => {
    const f = new WaveFlow({ ...setup, quota: 4, gapMs: 20000, minAlive: 0 });
    setVisibleInOpen(1);
    let thrown = f.step(50, 5, 6, 1).due;
    for (let ms = 0; ms < THIN.graceMs + 200 && thrown < 2; ms += 50)
      thrown += f.step(50, 5, 6, 1).due;
    expect(thrown).toBeGreaterThanOrEqual(2);
  });

  it('throws a bunch of five to seven together when its time comes, arming the crowd', () => {
    const f = new WaveFlow({ ...setup, quota: 40, gapMs: 600 });
    setVisibleInOpen(8);
    let bunch = 0;
    for (let ms = 0; ms < 9000 && bunch === 0; ms += 50) {
      const s = f.step(50, 8, 12, 1);
      if (armedSize() > 0) bunch = armedSize();
      expect(s.due).toBeLessThanOrEqual(12);
    }
    expect(bunch).toBeGreaterThanOrEqual(5);
    expect(bunch).toBeLessThanOrEqual(7);
    expect(bunchLedger.thrown).toBe(1);
  });

  it('keeps the bunch clock across waves, so a short wave does not skip one', () => {
    setVisibleInOpen(8);
    const a = new WaveFlow({ ...setup, quota: 40, gapMs: 600 });
    for (let ms = 0; ms < 6000; ms += 50) a.step(50, 8, 12, 1);
    expect(bunchLedger.thrown).toBe(0);
    const b = new WaveFlow({ ...setup, quota: 40, gapMs: 600 });
    for (let ms = 0; ms < 4000; ms += 50) b.step(50, 8, 12, 1);
    expect(bunchLedger.thrown).toBe(1);
  });

  it('does not throw a bunch with the switch off in the world (not the lively Garden)', () => {
    forceSpectacle(false);
    const f = new WaveFlow({ ...setup, quota: 40, gapMs: 600 });
    for (let ms = 0; ms < 12000; ms += 50) f.step(50, 8, 12, 1);
    expect(bunchLedger.thrown).toBe(0);
  });
});

describe('the crowd', () => {
  afterEach(() => resetBunches());
  const fake = (x: number): CarnivalTarget =>
    ({
      alive: true,
      state: 'live',
      x,
      y: 300,
      size: 80,
      def: { behaviour: 'drift' },
    }) as unknown as CarnivalTarget;

  it('names the first, then the members, skipping the ordinary spawns before it', () => {
    armBunch(2, 3);
    expect(takeBunchSlot()).toBeNull();
    expect(takeBunchSlot()).toBeNull();
    expect(takeBunchSlot()).toBe('first');
    expect(takeBunchSlot()).toBe('member');
    expect(takeBunchSlot()).toBe('member');
    expect(takeBunchSlot()).toBeNull();
  });

  it('stands still for a second once wholly in view, then goes on; an unused arming is dropped', () => {
    const a = fake(100);
    const b = fake(200);
    noteBunchMember(a, true);
    noteBunchMember(b, false);
    tickBunch(400, 800, 100);
    expect(isStill(a)).toBe(true);
    expect(bunchLedger.shown).toBe(1);
    tickBunch(400, 800, 900);
    expect(isStill(a)).toBe(true);
    tickBunch(400, 800, 100);
    expect(isStill(a)).toBe(false);
    armBunch(0, 5);
    tickBunch(400, 800, 16);
    expect(takeBunchSlot()).toBeNull();
  });

  it('is not held while a member is still off screen, and is given up after its time', () => {
    const a = fake(100);
    const b = fake(-300);
    noteBunchMember(a, true);
    noteBunchMember(b, false);
    tickBunch(400, 800, 100);
    expect(isStill(a)).toBe(false);
    tickBunch(400, 800, BUNCH.readyTimeoutMs);
    expect(bunchLedger.shown).toBe(0);
  });
});
