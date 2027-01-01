import { afterEach, describe, expect, it } from 'vitest';
import { TAPFIRST, TAP_TEACH } from '../../src/scenes/carnival/tapfirst/tapfirst.data';
import {
  isPull,
  lessonKind,
  pullDue,
  resolveArm,
  stillIds,
  tapFrame,
} from '../../src/scenes/carnival/tapfirst/tapfirstRules';
import { resetTapfirstFunnel, setTapfirstSink, tapfirstAlive, tapfirstMarkNames } from '../../src/scenes/carnival/tapfirst/tapfirstFunnel';
import { resetTapfirst, tapDepthLimit } from '../../src/scenes/carnival/tapfirst/tapfirstArm';

const base = { arm: 'on', shots: 1, pulled: false, pullShown: false, liveMs: 0 } as const;

describe('tapfirst arm', () => {
  const deal = (a: string) => () => a;
  it('is off and unmarked for a mouse or with the switch off', () => {
    expect(resolveArm({ killSwitch: true, finger: false, dealt: true, forced: 'on', deal: deal('on') })).toEqual({ arm: 'off', marked: false });
    expect(resolveArm({ killSwitch: false, finger: true, dealt: true, forced: undefined, deal: deal('on') })).toEqual({ arm: 'off', marked: false });
  });
  it('deals to a finger, and a forced arm wins', () => {
    expect(resolveArm({ killSwitch: true, finger: true, dealt: true, forced: undefined, deal: deal('on') })).toEqual({ arm: 'on', marked: true });
    expect(resolveArm({ killSwitch: true, finger: true, dealt: true, forced: 'off', deal: deal('on') }).arm).toBe('off');
    expect(resolveArm({ killSwitch: true, finger: true, dealt: false, forced: undefined, deal: deal('off') })).toEqual({ arm: 'on', marked: false });
  });
});

describe('which lesson', () => {
  it('is the old pull when the arm is off', () => {
    expect(lessonKind({ ...base, arm: 'off', shots: 0 })).toBe('pull');
  });
  it('is a tap at first, and the pull once at about 20 s if never pulled', () => {
    expect(lessonKind({ ...base, shots: 0 })).toBe('tap');
    expect(lessonKind({ ...base, liveMs: TAPFIRST.pullAtMs - 1 })).toBe('tap');
    expect(pullDue({ ...base, liveMs: TAPFIRST.pullAtMs })).toBe(true);
    expect(lessonKind({ ...base, liveMs: TAPFIRST.pullAtMs })).toBe('pull');
  });
  it('never shows the pull to a player who has pulled, or twice', () => {
    expect(pullDue({ ...base, liveMs: 30000, pulled: true })).toBe(false);
    expect(pullDue({ ...base, liveMs: 30000, pullShown: true })).toBe(false);
    expect(lessonKind({ ...base, liveMs: 30000, pullShown: true })).toBe('tap');
  });
  it('tells a pull from a tap by the drag', () => {
    expect(isPull({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(false);
    expect(isPull({ x: 0, y: 0 }, { x: 0, y: TAPFIRST.pulledPx })).toBe(true);
  });
});

describe('the tap lesson', () => {
  it('rises, presses, throws a drop and flashes, in order', () => {
    expect(tapFrame(0).hand).toBe(0);
    expect(tapFrame(TAP_TEACH.riseToMs - 1).rise).toBeGreaterThan(0.99);
    expect(tapFrame(TAP_TEACH.riseToMs + 10).down).toBe(true);
    expect(tapFrame(TAP_TEACH.pressToMs + 50).bolt).toBeGreaterThan(0);
    expect(tapFrame(TAP_TEACH.boltToMs + 50).flash).toBeGreaterThan(0);
    expect(tapFrame(TAP_TEACH.cycleMs - 1).hand).toBe(0);
  });
});

describe('still creatures', () => {
  it('are those that moved less than the limit over a window', () => {
    const before = [{ id: 1, x: 0, y: 0 }, { id: 2, x: 0, y: 0 }, { id: 3, x: 5, y: 5 }];
    const now = [{ id: 1, x: 2, y: 2 }, { id: 2, x: 40, y: 0 }, { id: 4, x: 1, y: 1 }];
    expect([...stillIds(before, now)]).toEqual([1]);
  });
});

describe('the deep tap and the marks', () => {
  afterEach(() => {
    resetTapfirst(null);
    setTapfirstSink(null);
    resetTapfirstFunnel();
  });
  it('widens the exact tap to the whole lawn only in the arm', () => {
    resetTapfirst('on');
    expect(tapDepthLimit(0.8)).toBe(TAPFIRST.tapExactMaxDepth);
    resetTapfirst('off');
    expect(tapDepthLimit(0.8)).toBe(0.8);
  });
  it('names eight marks and sends each once', () => {
    expect(tapfirstMarkNames()).toHaveLength(8);
    const seen: string[] = [];
    setTapfirstSink((c, w) => seen.push(`${c}/${w}`));
    tapfirstAlive('on', 15);
    tapfirstAlive('on', 15);
    tapfirstAlive('off', 180);
    expect(seen).toEqual(['tapfirst-on/alive-15', 'tapfirst-off/alive-180']);
  });
});
