import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { stageFor } from '../../src/r3d/diorama/dioramaRules';
import { aimStage } from '../../src/r3d/diorama/stageLens';
import { MID, eyeDistance, onScreen, type CamView } from '../../src/r3d/project';
import {
  arrival,
  bossFrame,
  kick,
  newDrama,
  stepDrama,
  type BossPhase,
  type KickName,
} from '../../src/r3d/stage/dramaRules';
import { foregroundProps } from '../../src/r3d/stage/foreground';
import { arrivalRow } from '../../src/scenes/carnival/farvisible/farVisibleRules';
import { ARRIVE, DRAMA } from '../../src/r3d/stage/stage3d.data';

const VIEWS = [
  [390, 844],
  [820, 1180],
  [1280, 720],
  [720, 1558],
] as const;

const KICKS = Object.keys(DRAMA.kick) as KickName[];

/** A repeatable dice. */
function dice(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a * 1664525 + 1013904223) >>> 0;
    return a / 4294967296;
  };
}

describe('the stage drama never moves the play plane', () => {
  it('keeps every play-plane point on the pixel the game draws it, for any kick, charge and boss phase', () => {
    const phases: BossPhase[] = ['none', 'intro', 'fight', 'after'];
    for (const [w, h] of VIEWS) {
      const s = stageFor(w, h, eyeDistance(h), h / 2 - h * (h > w ? 0.6 : 0.68));
      const v: CamView = { midX: MID.x, midY: MID.y, zoom: 1, roll: 0 };
      const r = dice(w + h);
      const st = newDrama();
      for (let i = 0; i < 600; i++) {
        if (r() < 0.04) kick(st, KICKS[Math.floor(r() * KICKS.length)] ?? 'pop', r(), r() - 0.5);
        const base = { x: (r() - 0.5) * 0.26, y: (r() - 0.5) * 0.1, dolly: r() * 0.06 };
        const d = stepDrama(
          st,
          {
            charge: r() < 0.5 ? r() : 0,
            base,
            phase: phases[Math.floor(r() * 4)] ?? 'none',
            bossAgeS: r() * 3,
            shake: true,
          },
          16,
        );
        const slide = { x: base.x + d.x, y: base.y + d.y };
        const dolly = base.dolly + d.dolly;
        expect(Math.abs(slide.x)).toBeLessThanOrEqual(
          Math.max(DRAMA.maxSlideX, Math.abs(base.x)) + 1e-9,
        );
        expect(Math.abs(slide.y)).toBeLessThanOrEqual(
          Math.max(DRAMA.maxSlideY, Math.abs(base.y)) + 1e-9,
        );
        expect(dolly).toBeGreaterThanOrEqual(DRAMA.maxDollyIn - 1e-9);
        expect(dolly).toBeLessThanOrEqual(DRAMA.maxDollyOut + 1e-9);
        const cam = new PerspectiveCamera();
        aimStage(cam, s, v, dolly, slide);
        for (const p of [
          MID,
          { x: MID.x - w * 0.4, y: MID.y + h * 0.3 },
          { x: MID.x + w * 0.45, y: MID.y - h * 0.45 },
        ]) {
          const got = new Vector3(p.x - MID.x, MID.y - p.y, 0)
            .applyMatrix4(cam.matrixWorldInverse)
            .applyMatrix4(cam.projectionMatrix);
          const want = onScreen(p, v);
          expect((got.x * s.width) / 2).toBeCloseTo(want.x, 2);
          expect((-got.y * s.height) / 2).toBeCloseTo(want.y, 2);
        }
      }
    }
  });

  it('puts an arriving creature on the pixel of its 2D point, at any depth it stands back to', () => {
    const [w, h] = [390, 844];
    const s = stageFor(w, h, eyeDistance(h), h / 2 - h * 0.6);
    const v: CamView = { midX: MID.x, midY: MID.y, zoom: 1, roll: 0 };
    for (const slide of [
      { x: -0.25, y: 0.08 },
      { x: 0.28, y: -0.05 },
    ]) {
      const cam = new PerspectiveCamera();
      aimStage(cam, s, v, -0.2, slide);
      const eye = cam.position;
      for (const age of [0, 0.2, 0.5, 1, 2]) {
        const a = arrival(age, ARRIVE.small, ARRIVE.overshoot);
        const zb = -a.back * 200 * ARRIVE.depth;
        const k = (eye.z - zb) / eye.z;
        const [px, py] = [60, -120];
        const at = new Vector3(eye.x + (px - eye.x) * k, eye.y + (py - eye.y) * k, zb);
        const flat = new Vector3(px, py, 0);
        const project = (p: Vector3): Vector3 =>
          p.clone().applyMatrix4(cam.matrixWorldInverse).applyMatrix4(cam.projectionMatrix);
        expect(project(at).x).toBeCloseTo(project(flat).x, 3);
        expect(project(at).y).toBeCloseTo(project(flat).y, 3);
      }
    }
  });
});

describe('the stage drama rules', () => {
  it('comes to rest after every kick', () => {
    for (const name of KICKS) {
      const st = newDrama();
      kick(st, name);
      let last = { x: 1, y: 1, dolly: 1 };
      for (let i = 0; i < 400; i++)
        last = stepDrama(
          st,
          { charge: 0, base: { x: 0, y: 0, dolly: 0 }, phase: 'none', bossAgeS: 0, shake: true },
          16,
        );
      expect(Math.abs(last.dolly)).toBeLessThan(0.002);
      expect(Math.abs(last.x)).toBeLessThan(0.002);
    }
  });

  it('draws the eye in on a charge and back out when it ends', () => {
    const st = newDrama();
    const input = (charge: number) => ({
      charge,
      base: { x: 0, y: 0, dolly: 0 },
      phase: 'none' as const,
      bossAgeS: 0,
      shake: true,
    });
    let d = stepDrama(st, input(1), 16);
    for (let i = 0; i < 60; i++) d = stepDrama(st, input(1), 16);
    expect(d.dolly).toBeLessThan(-DRAMA.chargeIn * 0.9);
    for (let i = 0; i < 120; i++) d = stepDrama(st, input(0), 16);
    expect(Math.abs(d.dolly)).toBeLessThan(0.003);
  });

  it('leaves out the shake on a slow device', () => {
    const st = newDrama();
    kick(st, 'land');
    const d = stepDrama(
      st,
      { charge: 0, base: { x: 0, y: 0, dolly: 0 }, phase: 'none', bossAgeS: 0, shake: false },
      16,
    );
    expect(d.x).toBe(0);
    expect(d.y).toBe(0);
  });

  it('frames the boss from far to close and back out when he falls', () => {
    expect(bossFrame('intro', 0).dolly).toBeGreaterThan(0.1);
    expect(bossFrame('intro', 5).dolly).toBeLessThan(0);
    expect(bossFrame('after', 0).dolly).toBeGreaterThan(0);
    expect(bossFrame('none', 1)).toEqual({ dolly: 0, y: 0 });
  });

  it('grows an arrival from small and see-through to full, and ends exactly at rest', () => {
    const a0 = arrival(0, ARRIVE.small, ARRIVE.overshoot);
    expect(a0.scale).toBeCloseTo(arrivalRow(ARRIVE.small, false).fromScale, 5);
    expect(a0.solid).toBeLessThan(1);
    expect(a0.back).toBeGreaterThan(0);
    expect(arrival(ARRIVE.small.ms / 1000 + 0.1, ARRIVE.small, ARRIVE.overshoot)).toEqual({
      scale: 1,
      solid: 1,
      back: 0,
    });
    // The boss takes longer.
    expect(arrival(0.18, ARRIVE.boss, ARRIVE.overshoot).scale).toBeLessThan(
      arrival(0.18, ARRIVE.small, ARRIVE.overshoot).scale,
    );
  });

  it('stands foreground leaves only when it is on and the device is not slow', () => {
    expect(foregroundProps(true, true).length).toBeGreaterThan(0);
    expect(foregroundProps(true, false)).toEqual([]);
    for (const p of foregroundProps(false, true)) expect(p.z).toBeGreaterThan(0);
  });
});

describe('looming', () => {
  it('swells a diving creature and leaves a resting or rising one alone', async () => {
    const { loomOf } = await import('../../src/r3d/stage/dramaRules');
    const { LOOM } = await import('../../src/r3d/stage/stage3d.data');
    expect(loomOf(0)).toBe(1);
    expect(loomOf(-900)).toBe(1);
    expect(loomOf(LOOM.to)).toBeCloseTo(1 + LOOM.more, 5);
    expect(loomOf((LOOM.from + LOOM.to) / 2)).toBeGreaterThan(1);
  });
});
