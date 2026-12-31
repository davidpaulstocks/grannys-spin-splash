import { describe, expect, it } from 'vitest';

import { INTRO_TIME, WHEEL_TIME } from '../../src/scenes/carnival/wheel/wheel.data';
import {
  angleAt,
  beatMs,
  flightAt,
  landingAngle,
  pegsPassed,
  phaseAt,
  pressTarget,
  tileOf,
} from '../../src/scenes/carnival/wheel/wheelFrame';

const TAU = Math.PI * 2;
const norm = (a: number): number => ((a % TAU) + TAU) % TAU;

describe('the wheel frame rules', () => {
  it('always ends with the winner under the pointer, for every ring size and winner', () => {
    for (let n = 2; n <= 8; n++)
      for (let w = 0; w < n; w++) {
        const end = angleAt(1e9, n, w);
        const seg = TAU / n;
        // The winner stands at w * seg from the top and the wheel has turned by `end`.
        expect(Math.min(norm(w * seg + end), TAU - norm(w * seg + end))).toBeLessThan(1e-6);
      }
  });

  it('spins forward through at least two whole turns and never backwards', () => {
    let last = -1;
    for (let t = 0; t <= beatMs(); t += 20) {
      const a = angleAt(t, 8, 3);
      expect(a).toBeGreaterThanOrEqual(last - 1e-9);
      last = a;
    }
    expect(landingAngle(8, 3, 1)).toBeGreaterThan(1 + 2 * TAU - 1e-9);
  });

  it('phases follow each other and a press hurries the pull, then the landing, then nothing', () => {
    expect(phaseAt(0).phase).toBe('idle');
    expect(phaseAt(WHEEL_TIME.idleMs + 1).phase).toBe('spin');
    expect(phaseAt(WHEEL_TIME.idleMs + WHEEL_TIME.spinMs + 1).phase).toBe('land');
    expect(phaseAt(beatMs() - 1).phase).toBe('fly');
    expect(pressTarget(10)).toBe(WHEEL_TIME.idleMs);
    expect(pressTarget(WHEEL_TIME.idleMs + 10)).toBe(WHEEL_TIME.idleMs + WHEEL_TIME.spinMs);
    expect(pressTarget(WHEEL_TIME.idleMs + WHEEL_TIME.spinMs + 10)).toBeNull();
  });

  it('the first-ever intro is about two seconds, and the pegs tick on the way', () => {
    expect(beatMs(INTRO_TIME)).toBeLessThanOrEqual(2400);
    expect(pegsPassed(angleAt(1e9, 8, 0), 8)).toBeGreaterThan(pegsPassed(0, 8) + 8);
  });

  it('the map flight starts at the world just freed and ends on the destination, from any place to any other', () => {
    for (const [a, b] of [
      [0, 1],
      [0, 24],
      [24, 0],
      [7, 18],
    ] as const) {
      const from = tileOf(a);
      const to = tileOf(b);
      const s = flightAt(0, from, to);
      const e = flightAt(1, from, to);
      expect(Math.hypot(s.busX - from.col, s.busY - from.row)).toBeLessThan(1e-6);
      expect(Math.hypot(e.busX - to.col, e.busY - to.row)).toBeLessThan(1e-6);
      expect(Math.hypot(e.camX - to.col, e.camY - to.row)).toBeLessThan(1e-6);
      expect(e.pop).toBe(1);
      // A far hop pulls the camera further back than a near one.
      expect(flightAt(0.3, from, to).span).toBeGreaterThanOrEqual(flightAt(1, from, to).span);
    }
    expect(flightAt(0.3, tileOf(0), tileOf(24)).span).toBeGreaterThan(
      flightAt(0.3, tileOf(0), tileOf(1)).span,
    );
  });

  it('is no longer than the old painted hop by more than the wheel itself', () => {
    expect(beatMs()).toBeLessThanOrEqual(3600);
  });
});
