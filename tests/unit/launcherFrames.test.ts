import { describe, expect, it } from 'vitest';

import {
  FRAMES,
  approach,
  blendTies,
  drawnWanted,
  frameAlphas,
  launcherFrame,
  releasedBlend,
  restBack,
  restPouch,
  seatSpan,
  type Ties,
} from '../../src/scenes/carnival/rig/frameRules';
import { launcherArt, launcherStates } from '../../src/scenes/carnival/rig/launcherRules';
import { CUP_FILL, CUP_MIN } from '../../src/scenes/carnival/launchers/art/newArtLook.data';
import { LAUNCHER_ART } from '../../src/scenes/carnival/rig/launcherArt.data';
import { LAUNCHER_STATE_FORKS } from '../../src/scenes/carnival/rig/launcherStateForks.data';
import { LAUNCHER_STATES } from '../../src/scenes/carnival/rig/launcherStates.data';
import { FEEL, loadPop } from '../../src/scenes/carnival/rig/slingFeelRules';

describe('which frame shows', () => {
  it('wants the drawn frame past its mark and keeps it until well under (no flicker at the edge)', () => {
    expect(drawnWanted(0, 0)).toBe(false);
    expect(drawnWanted(FRAMES.drawnOn - 0.01, 0)).toBe(false);
    expect(drawnWanted(FRAMES.drawnOn, 0)).toBe(true);
    expect(drawnWanted(FRAMES.drawnOn - 0.05, 1)).toBe(true);
    expect(drawnWanted(FRAMES.drawnOff - 0.01, 1)).toBe(false);
    expect(drawnWanted(NaN, 1)).toBe(false);
  });
  it('fades in a set time, never past its target', () => {
    expect(approach(0, 1, FRAMES.drawnFadeMs / 2, FRAMES.drawnFadeMs)).toBeCloseTo(0.5);
    expect(approach(0.9, 1, 500, FRAMES.drawnFadeMs)).toBe(1);
    expect(approach(0.2, 0, 500, FRAMES.drawnFadeMs)).toBe(0);
    expect(approach(0.4, 1, -50, FRAMES.drawnFadeMs)).toBeCloseTo(0.4);
  });
  it('shows the released frame whole, then lets it go', () => {
    expect(releasedBlend(-5)).toBe(0);
    expect(releasedBlend(0)).toBe(1);
    expect(releasedBlend(FRAMES.releaseHoldMs)).toBe(1);
    expect(releasedBlend(FRAMES.releaseHoldMs + FRAMES.releaseFadeMs / 2)).toBeCloseTo(0.5);
    expect(releasedBlend(FRAMES.releaseHoldMs + FRAMES.releaseFadeMs)).toBe(0);
    expect(releasedBlend(1e9)).toBe(0);
    expect(releasedBlend(NaN)).toBe(0);
  });
});

describe('the three frames crossing', () => {
  it('is one whole frame at rest, drawn and released', () => {
    expect(frameAlphas(0, 0)).toEqual([1, 0, 0]);
    expect(frameAlphas(1, 0)).toEqual([0, 1, 0]);
    expect(frameAlphas(0, 1)).toEqual([0, 0, 1]);
    expect(frameAlphas(1, 1)).toEqual([0, 0, 1]);
  });
  it('is never see-through part way: one frame is always whole', () => {
    for (let d = 0; d <= 1; d += 0.05)
      for (let r = 0; r <= 1; r += 0.05) expect(Math.max(...frameAlphas(d, r))).toBe(1);
  });
  it('brings the upper frame in before the lower one goes', () => {
    const half = frameAlphas(0.5, 0);
    expect(half[0]).toBe(1);
    expect(half[1]).toBe(1);
    expect(frameAlphas(0.75, 0)[0]).toBeCloseTo(0.5);
    expect(frameAlphas(0, 0.25)).toEqual([1, 0, 0.5]);
  });
});

describe('the band between the frames', () => {
  const a: Ties = [0.2, 0.1, 0.8, 0.1];
  const b: Ties = [0.3, 0.05, 0.7, 0.05];
  const c: Ties = [0.1, 0.12, 0.9, 0.12];
  it('is tied where the frame on show has its tips', () => {
    expect(blendTies(a, b, c, 0, 0)).toEqual(a);
    expect(blendTies(a, b, c, 1, 0)).toEqual(b);
    expect(blendTies(a, b, c, 1, 1)).toEqual(c);
    expect(blendTies(a, b, c, 0.5, 0)[0]).toBeCloseTo(0.25);
  });
  it('hangs its slack pouch a little behind the line between the ties, never nearer than the pull starts', () => {
    expect(restBack(0)).toBe(FRAMES.restMinPx);
    expect(restBack(-40)).toBe(FRAMES.restMinPx);
    expect(restBack(70)).toBe(70 + FRAMES.restSagPx);
    expect(restBack(NaN)).toBe(FRAMES.restMinPx);
  });
  it('hangs the pouch straight down the barrel, whichever way the launcher is turned', () => {
    const up = restPouch({ x: 60, y: 170 }, { x: 140, y: 170 }, { x: 100, y: 100 }, 0);
    expect(up.restPx).toBe(70 + FRAMES.restSagPx);
    expect(up.rest.x).toBeCloseTo(100);
    expect(up.rest.y).toBeCloseTo(100 + up.restPx);
    expect(up.angle).toBeCloseTo(-Math.PI / 2);
    const turned = restPouch({ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }, Math.PI / 2);
    expect(turned.rest.x).toBeCloseTo(-FRAMES.restMinPx);
    expect(turned.rest.y).toBeCloseTo(0);
  });
  it('loads the balloon as the pull begins: it pops in, a touch too big, and settles', () => {
    expect(loadPop(0).at).toBe(0);
    expect(loadPop(0).size).toBeCloseTo(0.25);
    expect(loadPop(FEEL.loadMs).at).toBe(1);
    expect(loadPop(FEEL.loadMs).size).toBeCloseTo(1);
    expect(loadPop(FEEL.loadMs * 0.75).size).toBeGreaterThan(1);
    expect(loadPop(1e6)).toEqual({ at: 1, size: 1 });
  });
});

describe('the launchers painted in frames', () => {
  it('names each frame by its letter', () => {
    expect(launcherFrame('shark_soaker', 'b')).toEqual({
      key: 'launcher_shark_soaker_b',
      path: 'sprites/rig/launchers/shark_soaker_b.webp',
    });
  });
  it('uses the empty rest frame as the picture, and the one loaded picture where there are no frames', () => {
    const art = launcherArt('shark_soaker', { shark_soaker: 0.5 }, { shark_soaker: [0.02, 0.51] });
    expect(art).toEqual({
      key: 'launcher_shark_soaker_a',
      path: 'sprites/rig/launchers/shark_soaker_a.webp',
      muzzleX: 0.51,
      top: 0.02,
    });
    expect(launcherArt('shark_soaker', { shark_soaker: 0.5 }, {})?.key).toBe(
      'launcher_shark_soaker',
    );
    expect(launcherStates('pistol', LAUNCHER_STATES, LAUNCHER_STATE_FORKS)).toBeNull();
  });
  it('has, for every launcher cut so far, a single-picture fallback, sane headroom and ties in all three frames', () => {
    const ids = Object.keys(LAUNCHER_STATES);
    expect(ids.length).toBeGreaterThan(0);
    for (const id of ids) {
      expect(LAUNCHER_ART[id], id).toBeDefined();
      const s = launcherStates(id, LAUNCHER_STATES, LAUNCHER_STATE_FORKS);
      expect(s, id).not.toBeNull();
      if (!s) continue;
      expect(s.top, id).toBeGreaterThanOrEqual(0);
      expect(s.top, id).toBeLessThan(0.3);
      const muzzle = LAUNCHER_STATES[id]?.[1] ?? -1;
      expect(muzzle, id).toBeGreaterThan(0.2);
      expect(muzzle, id).toBeLessThan(0.8);
      for (const t of s.ties) {
        for (const v of t) {
          expect(v, id).toBeGreaterThanOrEqual(0);
          expect(v, id).toBeLessThanOrEqual(1);
        }
        expect(t[0], id).toBeLessThan(t[2]);
        // Above the hands.
        expect(Math.max(t[1], t[3]), id).toBeLessThan(0.6);
      }
    }
  });
});

describe('the largest a seated shot is drawn', () => {
  it('is CUP_FILL of the cup, never a cup narrower than CUP_MIN', () => {
    expect(seatSpan(0.3, 400)).toBeCloseTo(0.3 * 400 * CUP_FILL);
    expect(seatSpan(0.018, 400)).toBeCloseTo(CUP_MIN * 400 * CUP_FILL);
    expect(seatSpan(0.3, 400, 1.5)).toBeCloseTo(0.3 * 400 * CUP_FILL * 1.5);
    expect(CUP_MIN).toBeLessThan(0.196);
  });
});
