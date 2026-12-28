import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { aimLens } from '../../src/r3d/lens';
import {
  MID,
  eyeDistance,
  onScreen,
  toLogic,
  toSpace,
  type CamView,
  type P2,
} from '../../src/r3d/project';
import { viewSizeFor } from '../../src/utils/view';

/** Where Phaser's own camera maths (Camera.preRender / TransformMatrix) puts a point, CSS px of the window. */
function phaserPx(p: P2, c: CamView, w: number, h: number, sw: number): P2 {
  const o = onScreen(p, c);
  return { x: ((o.x + w / 2) * sw) / w, y: ((o.y + h / 2) * sw) / w };
}

describe('the play plane is one plane in both canvases', () => {
  const sizes = [
    [414, 896],
    [1280, 720],
    [820, 1180],
  ] as const;
  const cams: [
    string,
    Omit<CamView, 'midX' | 'midY'> & { dx: number; dy: number; dolly: number },
  ][] = [
    ['at rest', { dx: 0, dy: 0, zoom: 1, roll: 0, dolly: 0 }],
    ['leaning and rolled', { dx: 11, dy: -7, zoom: 1, roll: 0.026, dolly: 0 }],
    ['drawn back on a charge', { dx: 0, dy: 0, zoom: 1, roll: 0, dolly: 0.06 }],
    ['shaken in a zoom kick', { dx: -9, dy: 5, zoom: 1.08, roll: -0.02, dolly: 0.03 }],
  ];
  for (const [sw, sh] of sizes)
    for (const [name, c] of cams)
      it(`${sw}x${sh}, ${name}: a logic point is the same pixel`, () => {
        const v = viewSizeFor(sw, sh, true);
        const seen = { midX: MID.x + c.dx, midY: MID.y + c.dy, zoom: c.zoom, roll: c.roll };
        const cam = new PerspectiveCamera();
        aimLens(cam, seen, c.dolly, v.width, v.height);
        const cssH = (sw * v.height) / v.width;
        for (let i = 0; i < 20; i++) {
          const p = {
            x: MID.x + (((i * 7) % 20) / 20 - 0.5) * v.width,
            y: MID.y + (((i * 13) % 20) / 20 - 0.5) * v.height,
          };
          const s = toSpace(p, 0, eyeDistance(v.height));
          const n = new Vector3(s.x, s.y, s.z).project(cam);
          const want = phaserPx(p, seen, v.width, v.height, sw);
          expect(((n.x + 1) / 2) * sw).toBeCloseTo(want.x, 2);
          expect(((1 - n.y) / 2) * cssH).toBeCloseTo(want.y, 2);
        }
      });
  it('a point nearer the eye still shows on the pixel it was put on', () => {
    const d = eyeDistance(720);
    const at = toSpace({ x: 200, y: 650 }, 400, d);
    const back = toLogic(at, d);
    expect(back.x).toBeCloseTo(200, 6);
    expect(back.y).toBeCloseTo(650, 6);
  });
});
