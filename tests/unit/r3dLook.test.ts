import type { BufferGeometry } from 'three';
import { describe, expect, it } from 'vitest';

import { cupGeometry, handsGeometry, launcherGeometry } from '../../src/r3d/launcher/launcherGeo';
import { TIP, poseLauncher, toOwn, type RigSnap } from '../../src/r3d/launcher/launcherPose';
import { sweep } from '../../src/r3d/launcher/sweep';
import { size, sub } from '../../src/r3d/launcher/vec';
import { eyeDistance } from '../../src/r3d/project';
import { BAND, LAYER } from '../../src/r3d/r3d.data';
import { SlowWatch } from '../../src/r3d/r3dPerf';
import { sharpWanted, type DeviceSays } from '../../src/r3d/sharpness';

const says = (o: Partial<DeviceSays> = {}): DeviceSays => ({
  agent: 'Mozilla/5.0 (Linux; Android 13)',
  touchPoints: 5,
  memory: 4,
  cores: 8,
  ...o,
});

describe('sharpness', () => {
  it('is whole on a computer, an iPhone, an iPad and a strong Android, not on a plain one', () => {
    expect(sharpWanted(false, says())).toBe(true);
    expect(sharpWanted(true, says({ agent: 'iPhone', memory: 0, cores: 4 }))).toBe(true);
    expect(sharpWanted(true, says({ agent: 'Macintosh', memory: 0 }))).toBe(true);
    expect(sharpWanted(true, says({ memory: 8 }))).toBe(true);
    expect(sharpWanted(true, says())).toBe(false);
    expect(sharpWanted(true, says({ memory: 8, cores: 4 }))).toBe(false);
  });
  it('is given up under its own floor, which a phone held to 30 frames a second passes', () => {
    const trips = (fps: number): boolean => {
      const w = new SlowWatch(LAYER.sharpFps);
      for (let t = 0; t < 8000; t += 1000 / fps) if (w.frame(1000 / fps)) return true;
      return false;
    };
    expect(trips(27)).toBe(true);
    expect(trips(30)).toBe(false);
  });
});

const triangles = (g: BufferGeometry): number => (g.index?.count ?? 0) / 3;

/** Every face looks away from the shape's inside: the volume its faces close is above 0. */
function volume(g: BufferGeometry): number {
  const p = g.getAttribute('position');
  const at = (i: number): [number, number, number] => [p.getX(i), p.getY(i), p.getZ(i)];
  let sum = 0;
  const idx = g.index;
  if (!idx) return 0;
  for (let i = 0; i < idx.count; i += 3) {
    const [a, b, c] = [at(idx.getX(i)), at(idx.getX(i + 1)), at(idx.getX(i + 2))];
    sum +=
      a[0] * (b[1] * c[2] - b[2] * c[1]) +
      a[1] * (b[2] * c[0] - b[0] * c[2]) +
      a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  return sum / 6;
}

describe('the shapes', () => {
  it('sweeps a closed, outward-facing shape', () => {
    const rod = sweep(
      [
        [0, 0, 0, 1],
        [0, 5, 0, 1],
        [0, 10, 0, 1],
      ],
      { colour: 0xffffff, sides: 24, rings: 6 },
    );
    // A rod of radius 1 and length 10 with round ends.
    expect(volume(rod)).toBeGreaterThan(Math.PI * 10);
    expect(volume(rod)).toBeLessThan(Math.PI * 12);
  });
  it('keeps the hands, and the whole launcher, inside their share of the 10,000 triangles', () => {
    const hands = triangles(handsGeometry());
    expect(hands).toBeGreaterThan(1200);
    expect(hands).toBeLessThan(2300);
    expect(hands + triangles(launcherGeometry()) + triangles(cupGeometry())).toBeLessThan(3900);
  });
  it.each([
    ['hands', handsGeometry],
    ['sling', launcherGeometry],
    ['pouch', cupGeometry],
  ])('has whole numbers and faces out: %s', (_n, make) => {
    const g = make();
    for (const n of ['position', 'normal'])
      expect([...g.getAttribute(n).array].every(Number.isFinite)).toBe(true);
    expect(volume(g)).toBeGreaterThan(0);
  });
});

describe('the pouch', () => {
  const D = eyeDistance(720);
  const s: RigSnap = {
    pivot: { x: 640, y: 740 },
    muzzle: { x: 640, y: 470 },
    turn: 0,
    side: 0,
    pull: 1,
    stretch: 0,
    pouch: { x: 650, y: 690 },
    nowMs: 0,
    held: 30,
  };
  it('is wider than the balloon and holds it part way out, toward the fork', () => {
    const p = poseLauncher(s, null, D);
    expect(p.cup).toBeGreaterThanOrEqual(30 * BAND.cupFit);
    expect(size(p.opens)).toBeCloseTo(1, 6);
    expect(size(sub(p.balloon, p.pouch))).toBeCloseTo(30 * BAND.balloonOut, 6);
  });
  it('ties the band where another body says', () => {
    const p = poseLauncher({ ...s, pull: 0, pouch: null }, null, D, { x: 0.4, y: 0.9, z: 0.05 });
    const right = toOwn(p, p.tips[1]);
    expect([right.x, right.y, right.z].map((n) => +n.toFixed(6))).toEqual([0.4, 0.9, 0.05]);
    expect(TIP.x).not.toBe(0.4);
  });
});
