import { describe, expect, it } from 'vitest';

import { ARC } from '../../src/scenes/carnival/arc.data';
import { COLD_OPEN } from '../../src/scenes/carnival/coldopen/coldOpen.data';
import {
  arcClockMs,
  beatOf,
  blowdryPose,
  holdsWaves,
  lendLeftMs,
  newOpen,
  stepOpen,
  timeScale,
  type OpenInput,
  type OpenState,
} from '../../src/scenes/carnival/coldopen/coldOpenRules';

const STEP = 16;
const IDLE: OpenInput = { pressed: false, hovering: false };

/** Runs until `untilMs` of real time, pressing at `pressAt` (or never); returns the state and when things happened. */
function run(
  pressAt: number | null,
  untilMs: number,
): { s: OpenState; fired: number | null; impact: number | null } {
  const s = newOpen();
  let fired: number | null = null;
  let impact: number | null = null;
  for (let t = 0; t < untilMs; t += STEP) {
    const ev = stepOpen(
      s,
      STEP,
      { pressed: pressAt !== null && t >= pressAt && t < pressAt + STEP, hovering: false },
      false,
    );
    if (ev.fired) fired = s.realMs;
    if (ev.impact && impact === null) impact = s.realMs;
  }
  return { s, fired, impact };
}

describe('cold open rules', () => {
  it('is hit by the press, whenever the press comes before the game steps in', () => {
    for (const at of [0, 50, 400, 900, 2500, 4000, 5900]) {
      const r = run(at, 8000);
      expect(r.fired).not.toBeNull();
      expect(Math.abs((r.fired ?? 0) - at)).toBeLessThanOrEqual(STEP * 2);
      expect(holdsWaves(r.s)).toBe(false);
    }
  });

  it('never leaves anybody stuck: with no press the shot is fired by 6.5 s and waves begin', () => {
    const r = run(null, 8000);
    expect(r.fired).not.toBeNull();
    expect(r.fired ?? Infinity).toBeLessThanOrEqual(6500);
    expect(r.impact ?? Infinity).toBeLessThanOrEqual(6500 + COLD_OPEN.hitFlightMs + STEP * 2);
  });

  it('starts the first wave within 2.5 s of the hit', () => {
    const r = run(1000, 8000);
    expect((r.impact ?? Infinity) - (r.fired ?? 0)).toBeLessThanOrEqual(2500);
  });

  it('slows the story between the miss and the hit, and only then', () => {
    const s = newOpen();
    expect(timeScale(s)).toBe(1);
    s.storyMs = COLD_OPEN.missAtMs + 1;
    expect(beatOf(s)).toBe('hold');
    expect(timeScale(s)).toBe(COLD_OPEN.slowScale);
    s.firedAtMs = 900;
    expect(timeScale(s)).toBe(1);
  });

  it('counts a hover of 350 ms as a press', () => {
    const s = newOpen();
    let fired = false;
    for (let t = 0; t < 600 && !fired; t += STEP)
      fired = stepOpen(s, STEP, { pressed: false, hovering: true }, false).fired;
    expect(fired).toBe(true);
    expect(s.realMs).toBeGreaterThanOrEqual(COLD_OPEN.hoverFireMs);
    expect(s.realMs).toBeLessThan(COLD_OPEN.hoverFireMs + STEP * 2);
  });

  it('a hover that stops starts again from nothing', () => {
    const s = newOpen();
    for (let t = 0; t < 300; t += STEP)
      stepOpen(s, STEP, { pressed: false, hovering: true }, false);
    stepOpen(s, STEP, IDLE, false);
    expect(s.hoverMs).toBe(0);
  });

  it('fires the second arc once at 3 s if nobody has pressed', () => {
    const s = newOpen();
    let n = 0;
    for (let t = 0; t < 4000; t += STEP) if (stepOpen(s, STEP, IDLE, false).autoArc) n++;
    expect(n).toBe(1);
  });

  it('holds still in hit-stop', () => {
    const s = newOpen();
    stepOpen(s, STEP, IDLE, true);
    expect(s.realMs).toBe(0);
  });

  it('keeps the cage waiting for the hit, then drops it on the usual timing, earlier by the flung-down beat', () => {
    const s = newOpen();
    expect(arcClockMs(s)).toBe(0);
    s.sinceImpactMs = 0;
    expect(arcClockMs(s)).toBe(ARC.dropAtMs - COLD_OPEN.cageDropAfterImpactMs);
    s.sinceImpactMs = COLD_OPEN.cageDropAfterImpactMs;
    expect(arcClockMs(s)).toBe(ARC.dropAtMs + ARC.dropMs);
    s.sinceImpactMs = COLD_OPEN.cageDropAfterImpactMs + 500;
    expect(arcClockMs(s)).toBe(ARC.dropAtMs + ARC.dropMs + 500);
  });

  it('flees off the top right and is done', () => {
    const s = newOpen();
    s.firedAtMs = 0;
    s.sinceImpactMs = COLD_OPEN.fleeMs;
    const p = blowdryPose(s);
    expect(p.x).toBeGreaterThan(1);
    expect(p.y).toBeLessThan(0);
    expect(beatOf(s)).toBe('done');
  });

  it('counts the loan down and ends it', () => {
    expect(lendLeftMs(null, 5000, 8000)).toBe(0);
    expect(lendLeftMs(1000, 4000, 8000)).toBe(5000);
    expect(lendLeftMs(1000, 20000, 8000)).toBe(0);
  });
});

describe("a later world's short open", () => {
  it('is hit by the game soon, with no slow-motion hang', () => {
    const s = newOpen(true);
    expect(timeScale(s)).toBe(1);
    let fired: number | null = null;
    for (let t = 0; t < 3000 && fired === null; t += STEP) {
      if (stepOpen(s, STEP, IDLE, false).fired) fired = s.realMs;
    }
    expect(fired).not.toBeNull();
    expect(fired ?? 0).toBeLessThanOrEqual(COLD_OPEN.shortHitAtMs + STEP);
    s.storyMs = COLD_OPEN.missAtMs + 100;
    expect(timeScale(newOpen(false))).toBe(1);
  });

  it('the first world keeps its long open', () => {
    expect(newOpen(false).forcedHitAtMs).toBe(COLD_OPEN.forcedHitAtMs);
    expect(newOpen(true).forcedHitAtMs).toBeLessThan(newOpen(false).forcedHitAtMs);
  });
});
