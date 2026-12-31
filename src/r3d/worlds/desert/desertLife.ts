/** The Desert's quiet life: a caravan walks the skyline, the air wavers over the hot sand, a ring spreads on the pool (and more of them when water falls near it). Scenery: no hit, no aim. */

import type { Mesh, MeshBasicMaterial, Scene, Texture } from 'three';

import { standAt, type Stage } from '../../diorama/dioramaRules';
import { onLawn, shownAt } from '../../look/life/lifePlace';
import { sprite } from '../../look/life/lifeSprite';
import { BACK_ORDER, StageSplit } from '../../look/life/env/StageSplit';
import { MID } from '../../project';
import type { AmbientLike } from '../placeStages';
import { bakeOne } from './desertBake';
import { LIFE as L, THINGS_TALL, THINGS_WIDE } from './desert.data';
import { camelAt, crossed, ringAt, shimmerAt } from './desertLifeRules';

/** Drawn over the set and under every body (nothing here tests depth). */
const BEHIND = 0.1;
/** Drawn between the far land and what stands nearer than the caravan. */
const FAR_OFF = BACK_ORDER + 1;
/** A camel's picture is wider than it is tall. */
const CAMEL = { w: 150, h: 130 } as const;
/** The pool's water, a share of its picture. */
const WATER = { w: 0.26, h: 0.24, up: 0.46 } as const;
const between = ([a, b]: readonly [number, number]): number => a + Math.random() * (b - a);
const mat = (m: Mesh): MeshBasicMaterial => m.material as MeshBasicMaterial;

export function desertLife(scene: Scene): AmbientLike {
  const steps: readonly [Texture, Texture] = [
    bakeOne('camel', CAMEL.w, CAMEL.h),
    bakeOne('camel2', CAMEL.w, CAMEL.h),
  ];
  const ringTex = bakeOne('ring', 128, 64);
  const hot = bakeOne('shimmer', 256, 64);
  hot.repeat.set(3, 1);
  const free = (t: Texture, z: number, order: number): Mesh => {
    const m = sprite(scene, t, z, order);
    mat(m).depthTest = false;
    return m;
  };
  const camels = Array.from({ length: L.caravan.camels }, () => free(steps[0], L.caravan.z, FAR_OFF));
  for (const m of camels) m.visible = false;
  const air = free(hot, L.shimmer.z, FAR_OFF + 0.5);
  const rings = Array.from({ length: L.ripple.rings }, () => ({ mesh: free(ringTex, -1.5, BEHIND + 0.1), t: -1, x: 0, y: 0 }));
  for (const r of rings) r.mesh.visible = false;
  const split = new StageSplit(scene);
  // The first string is in the arch's mouth, before the sun, as the place opens.
  let walk = 22;
  let wait = 0;
  let drop = 1;
  let clock = 0;

  const poolOf = (s: Stage): ReturnType<typeof standAt> => standAt(s, (s.tall ? THINGS_TALL : THINGS_WIDE).find((p) => p.prop === 'pool') ?? THINGS_TALL[0] ?? { x: 0, z: -1, h: 0.05 });
  const ring = (): void => {
    const r = rings.find((q) => q.t < 0);
    if (r) Object.assign(r, { t: 0, x: Math.random() * 1.4 - 0.7, y: Math.random() * 1.2 - 0.6 });
  };

  return {
    /** Water that falls near the pool rings it. */
    scare(s: Stage, x: number, y: number): void {
      const p = poolOf(s);
      const at = shownAt(s, p.x, p.y + p.h / 2, p.z / s.d);
      if (Math.hypot(MID.x + at.x - x, MID.y - at.y - y) < L.ripple.wakeNear) rings.forEach(ring);
    },
    step(s: Stage, dt: number): void {
      clock += dt;
      split.update(s, L.caravan.z);
      if (wait > 0) {
        if ((wait -= dt) <= 0) walk = 0;
      } else if (crossed((walk += dt))) wait = between(L.caravan.waitS);
      const tall = s.tall ? L.caravan.size.tall : L.caravan.size.wide;
      camels.forEach((m, i) => {
        const c = camelAt(i, walk);
        const at = onLawn(s, c.across, L.caravan.z);
        const h = (tall * s.height) / at.k;
        m.visible = wait <= 0 && Math.abs(c.across) < 1.15;
        m.position.set(at.x, at.y + h * (0.5 + c.up), at.z);
        m.scale.set((h * CAMEL.w) / CAMEL.h, h, 1);
        const map = steps[c.step];
        if (mat(m).map !== map) mat(m).map = map;
      });

      const a = shimmerAt(clock);
      const at = onLawn(s, 0, L.shimmer.z);
      const h = ((s.tall ? L.shimmer.h.tall : L.shimmer.h.wide) * s.height) / at.k;
      air.position.set(0, at.y + h * 0.5, at.z);
      air.scale.set((s.width * 1.4) / at.k, h * a.tall, 1);
      hot.offset.x = a.slide;
      mat(air).opacity = a.alpha;

      if ((drop -= dt) <= 0) {
        drop = between(L.ripple.everyS);
        ring();
      }
      const p = poolOf(s);
      for (const r of rings) {
        if (r.t >= 0 && (r.t += dt / L.ripple.forS) >= 1) r.t = -1;
        r.mesh.visible = r.t >= 0;
        if (r.t < 0) continue;
        const k = ringAt(r.t);
        const w = p.h * 0.5 * k.size;
        r.mesh.position.set(p.x + r.x * p.h * WATER.w * 2.4, p.y + p.h * (WATER.up + r.y * WATER.h * 0.7), p.z + 1);
        r.mesh.scale.set(w, w * 0.4, 1);
        mat(r.mesh).opacity = k.alpha;
      }
    },
    destroy(): void {
      split.destroy();
      for (const m of [...camels, air, ...rings.map((r) => r.mesh)]) {
        scene.remove(m);
        mat(m).dispose();
      }
      for (const t of [...steps, ringTex, hot]) t.dispose();
    },
  };
}
