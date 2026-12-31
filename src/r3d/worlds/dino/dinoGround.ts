/** What lies on the valley's floor as real geometry: the river of lava in its crust, lit from inside, and a trail of three-toed footprints. */

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { hazeAt, type Builder, type Rgb } from '../../diorama/stageBuilder';
import { KIND } from '../../diorama/stageMaterial';
import { PRINT, PRINTS, RIVER as R } from './dino.data';
import { dot, mul, patch } from './dinoKit';
import { riverAt, riverPath } from './dinoRules';

/** The river's middle and its half-width at `t`, in real lengths. */
export function riverSpot(s: Stage, t: number): { x: number; z: number; half: number } {
  const p = riverAt(riverPath(s.tall), t);
  const u = s.width / 2 / seenAt(p.z);
  return { x: p.x * u, z: p.z * s.d, half: p.w * u };
}

/** The river, bank first: a crust of cooled rock with a ragged edge, the red run in it, the yellow heart, and the light it throws on the ground. */
export function river(b: Builder, s: Stage): void {
  const n = R.steps;
  const spots = [...Array(n + 1).keys()].map((i) => riverSpot(s, i / n));
  // Each bank stands square to the way the river runs.
  const across = spots.map((_, i) => {
    const [p, q] = [spots[Math.max(0, i - 1)], spots[Math.min(n, i + 1)]];
    const [dx, dz] = [(q?.x ?? 0) - (p?.x ?? 0), (q?.z ?? 0) - (p?.z ?? 0)];
    const l = Math.hypot(dx, dz) || 1;
    return [dz / l, -dx / l] as const;
  });
  const ribbon = (wide: (i: number, side: number) => number, y: number, paint: (i: number) => Rgb, alpha: number, glow = false): void => {
    const ids = spots.map((p, i) => {
      const haze = glow ? 0 : hazeAt(s, p.z / s.d) * 0.6;
      const put = (side: number): number => {
        const out = side * p.half * wide(i, side);
        const [nx, nz] = across[i] ?? [1, 0];
        const at = [p.x + out * nx, s.floorY + y, p.z + out * nz] as const;
        return glow
          ? b.point(at, side, 1, paint(i), alpha, KIND.ray, 0, 0, i * 0.1)
          : dot(b, at, paint(i), haze, alpha);
      };
      return [put(-1), ...(glow ? [b.point([p.x, s.floorY + y, p.z], 0, 1, paint(i), alpha, KIND.ray, 0, 0, i * 0.1)] : []), put(1)];
    });
    for (let i = 0; i < n; i++)
      for (let k = 0; k + 1 < (ids[i]?.length ?? 0); k++)
        b.quad(ids[i]?.[k] ?? 0, ids[i]?.[k + 1] ?? 0, ids[i + 1]?.[k + 1] ?? 0, ids[i + 1]?.[k] ?? 0);
  };
  const rag = (i: number, side: number, k: number): number => 1 + k * Math.sin(i * 2.7 + side * 1.9) + k * 0.7 * Math.sin(i * 5.1 - side);
  ribbon(() => 3.4, 0.3, () => R.glow, 0.42, true);
  ribbon((i, d) => 1.5 * rag(i, d, 0.09), 0.4, (i) => mul(R.bank, 0.94 + 0.12 * (i % 2)), 1);
  ribbon((i, d) => 1.05 * rag(i, d, 0.07), 0.5, () => R.hot, 1);
  ribbon((i, d) => 0.55 * rag(i, d, 0.2), 0.6, () => R.core, 0.9);
  ribbon(() => 1.7, 0.7, () => R.glow, 0.3, true);
}

/** Where somebody very large has walked: a pad and three toes pressed into the earth, each with a lit lip. */
export function prints(b: Builder, s: Stage): void {
  const y = s.floorY + 0.35;
  for (const [x, z, size, turn] of PRINTS) {
    const u = s.width / 2 / seenAt(z);
    const [cx, cz] = [x * u, z * s.d];
    const l = size * s.d;
    const a = (turn * Math.PI) / 180;
    const [c, d] = [Math.cos(a), Math.sin(a)];
    const haze = hazeAt(s, z);
    const turned = (px: number, pz: number): readonly [number, number, number] => [cx + (px * c - pz * d) * l, y, cz + (px * d + pz * c) * l];
    // Toes point away from the eye: he went that way.
    const parts = [
      [0, 0.66, 0.34, 0.62, 0, 0],
      [0, -0.72, 0.17, 1.08, 0, 0.75],
      [-0.29, -0.22, 0.14, 0.94, 0.13, 0.75],
      [0.29, -0.22, 0.14, 0.94, -0.13, 0.75],
    ] as const;
    for (const [px, pz, w, h, t, sharp] of parts) {
      const [lx, ly, lz] = turned(px, pz);
      patch(b, [lx + l * 0.035, ly, lz + l * 0.05], [w * l * 1.12, h * l * 1.08], a - t, PRINT.lip, 0.4, haze, 0.8, sharp);
    }
    for (const [px, pz, w, h, t, sharp] of parts)
      patch(b, turned(px, pz), [w * l, h * l], a - t, PRINT.dark, 0.42, haze, 0.8, sharp);
  }
}
