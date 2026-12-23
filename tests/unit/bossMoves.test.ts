import { describe, expect, it } from 'vitest';

import { releaseCeiling } from '../../src/scenes/carnival/ammo/ammoRules';
import type { RoamId, StrikeId } from '../../src/scenes/carnival/ammo/ammo.types';
import { HEAT_PULSE_HZ, heatLevel, heatStartMs } from '../../src/scenes/carnival/bosses/heatRules';
import { FLASH } from '../../src/scenes/carnival/jeopardy/damageFeel.data';
import {
  HEAD_SHARE,
  LUNGE_SCALE,
  STRIKES,
  handOf,
  lowY,
  releaseS,
  roamPose,
  strikePose,
  topY,
  windupPose,
  type BossStage,
} from '../../src/scenes/carnival/bosses/moves/bossMoveRules';

/** A villain on an upright phone (720 wide, its size scaled down) and on a sideways screen (where it nearly fills the height). */
const STAGES: Record<string, BossStage> = {
  upright: { left: 0, right: 720, headTop: 158, lineY: 768, size: 374, home: { x: 360, y: 330 } },
  sideways: { left: 0, right: 1280, headTop: 158, lineY: 490, size: 520, home: { x: 640, y: 398 } },
};
const STRIKE_IDS = Object.keys(STRIKES) as StrikeId[];
const ROAMS: RoamId[] = ['sway', 'figure8', 'pace', 'bob', 'prowl'];

function expectOnStage(
  p: { x: number; y: number; scale: number },
  s: BossStage,
  what: string,
): void {
  // Its head stays under the bar, it never sinks past the ground, and its middle stays on the stage.
  expect(p.y - s.size * HEAD_SHARE * p.scale, what).toBeGreaterThanOrEqual(s.headTop - 0.5);
  expect(p.y, what).toBeLessThanOrEqual(lowY(s) + 0.5);
  expect(p.x, what).toBeGreaterThanOrEqual(s.left + s.size * 0.1);
  expect(p.x, what).toBeLessThanOrEqual(s.right - s.size * 0.1);
  expect(p.scale, what).toBeGreaterThan(0.85);
}

describe('a boss roams and strikes its own way, always on the stage', () => {
  it('keeps every roam on the stage and starts it at home, so the fight begins without a jump', () => {
    for (const s of Object.values(STAGES))
      for (const roam of ROAMS) {
        const start = roamPose(roam, 0, s);
        expect(Math.hypot(start.x - s.home.x, start.y - s.home.y), roam).toBeLessThan(1);
        for (let t = 0; t < 60; t += 0.25) expectOnStage(roamPose(roam, t, s), s, roam);
      }
  });
  it('keeps every wind-up and strike on the stage, from either side', () => {
    for (const s of Object.values(STAGES))
      for (const strike of STRIKE_IDS)
        for (const dir of [-1, 1])
          for (const fromX of [s.home.x - 120, s.home.x + 120])
            for (let i = 0; i <= 40; i++) {
              const from = { x: fromX, y: s.home.y };
              expectOnStage(windupPose(strike, i / 40, from, dir, s), s, `${strike} wind-up`);
              expectOnStage(strikePose(strike, i / 40, from, dir, s), s, `${strike} strike`);
            }
  });
  it('moves without teleporting: the strike begins where the wind-up ends', () => {
    for (const s of Object.values(STAGES))
      for (const strike of STRIKE_IDS) {
        const from = { x: s.home.x - 60, y: s.home.y };
        const a = windupPose(strike, 1, from, 1, s);
        const b = strikePose(strike, 0, from, 1, s);
        // A dash or a swoop begins from the side it backed off to; nothing jumps more than a step.
        expect(Math.hypot(a.x - b.x, a.y - b.y), strike).toBeLessThan(s.size * 0.25);
      }
  });
  it('makes the strikes different: a lunge grows, a roll turns, a swoop and a rush cross the stage, a slam drops', () => {
    const s = STAGES.upright as BossStage;
    const from = { x: s.home.x, y: s.home.y };
    const peak = (id: StrikeId, pick: (p: ReturnType<typeof strikePose>) => number): number =>
      Math.max(...Array.from({ length: 41 }, (_, i) => pick(strikePose(id, i / 40, from, 1, s))));
    expect(peak('lunge', (p) => p.scale)).toBeCloseTo(LUNGE_SCALE, 1);
    expect(peak('lunge', (p) => p.y)).toBeGreaterThan(s.home.y + 150);
    expect(peak('roll', (p) => Math.abs(p.rot))).toBeGreaterThan(Math.PI / 2);
    expect(peak('whirl', (p) => Math.abs(p.rot))).toBeGreaterThan(Math.PI * 3);
    for (const id of ['swoop', 'rush', 'roll'] as const) {
      const xs = Array.from({ length: 41 }, (_, i) => strikePose(id, i / 40, from, 1, s).x);
      expect(Math.max(...xs) - Math.min(...xs), id).toBeGreaterThan(300);
    }
    expect(strikePose('slam', 0.5, from, 1, s).y).toBeCloseTo(lowY(s), 0);
    expect(strikePose('slam', 0.2, from, 1, s).y).toBeLessThan(topY(s) + 20);
    expect(peak('slam', (p) => p.squash)).toBeGreaterThan(0.2);
    const hopYs = Array.from({ length: 41 }, (_, i) => strikePose('hop', i / 40, from, 1, s).y);
    expect(Math.max(...hopYs) - Math.min(...hopYs)).toBeGreaterThan(100);
  });
  it('grows a lunge only as far as the screen has room for', () => {
    const wide = STAGES.sideways as BossStage;
    const from = { x: wide.home.x, y: wide.home.y };
    for (let i = 0; i <= 40; i++) {
      const p = strikePose('lunge', i / 40, from, 1, wide);
      expect(p.scale).toBeLessThanOrEqual(1.2);
    }
  });
  it('lets every missile leave inside the strike, in order', () => {
    for (const strike of STRIKE_IDS) {
      const n = 9;
      const times = Array.from({ length: n }, (_, i) => releaseS(strike, i, n));
      for (let i = 1; i < n; i++) expect(times[i]).toBeGreaterThanOrEqual(times[i - 1] as number);
      expect(times[0]).toBeGreaterThanOrEqual(0);
      expect(times[n - 1]).toBeLessThanOrEqual(STRIKES[strike].strikeMs / 1000 + 1e-9);
      expect(releaseS(strike, 0, 1)).toBeGreaterThan(0);
    }
  });
  it('throws from a hand that the flight planner can always lift above the play line', () => {
    for (const [name, s] of Object.entries(STAGES))
      for (const strike of STRIKE_IDS)
        for (let i = 0; i <= 20; i++) {
          const hand = handOf(strikePose(strike, i / 20, s.home, 1, s), s.size);
          const box = { left: s.left, right: s.right, top: 70, lineY: s.lineY, bottom: 0 };
          // Wherever the hand is, the release point the planner uses is well above the line.
          expect(Math.min(hand.y, releaseCeiling(box)), `${name} ${strike}`).toBeLessThanOrEqual(
            s.lineY - 100,
          );
        }
  });
});

describe('the stage heats up, it never dims', () => {
  it('builds to its peak, holds and falls away to nothing', () => {
    const a = { peak: 0.7, riseMs: 1000, holdMs: 500, fallMs: 400 };
    expect(heatLevel(a, 0)).toBe(0);
    expect(heatLevel(a, 500)).toBeGreaterThan(0);
    expect(heatLevel(a, 500)).toBeLessThan(0.7);
    expect(heatLevel(a, 1000)).toBe(0.7);
    expect(heatLevel(a, 1400)).toBe(0.7);
    expect(heatLevel(a, 1700)).toBeLessThan(0.7);
    expect(heatLevel(a, 1900)).toBe(0);
    for (let ms = 0; ms < 2000; ms += 50) expect(heatLevel(a, ms)).toBeLessThanOrEqual(0.7);
    expect(heatLevel(a, heatStartMs(a, 0.3))).toBeCloseTo(0.3, 6);
  });
  it('pulses no more than three times a second, however hot it gets', () => {
    expect(HEAT_PULSE_HZ.from).toBeLessThanOrEqual(HEAT_PULSE_HZ.to);
    expect(HEAT_PULSE_HZ.to).toBeLessThanOrEqual(FLASH.maxPerSecond);
  });
});
