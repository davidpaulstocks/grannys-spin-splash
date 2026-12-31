/** The Cricket Pitch's quiet life: a duck leads her two ducklings along the boundary, and white butterflies wander over the green. Scenery: no hit, no aim, one quad each. */

import type { Mesh, MeshBasicMaterial, Scene, Texture } from 'three';

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { sprite } from '../../look/life/lifeSprite';
import type { AmbientLike } from '../placeStages';
import { bakeFriend } from './cricketBake';
import { LIFE as L } from './cricket.data';
import { fenceZ, pick } from './cricketKit';

const rand = Math.random;

interface Fly {
  readonly m: Mesh;
  readonly seed: number;
  /** How startled it is, 1 falling to 0. */
  start: number;
}

export function cricketLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const pair = (w: 'duck' | 'duckling' | 'butterfly'): readonly [Texture, Texture] => [bakeFriend(w, 0), bakeFriend(w, 1)];
  const duck = pair('duck');
  const duckling = pair('duckling');
  const wings = pair('butterfly');
  const ducks = [duck, duckling, duckling].map((t) => ({ m: sprite(scene, t[0], -0.4, 5), t }));
  const flies: Fly[] = [...Array(low ? L.butterflies.low : L.butterflies.full).keys()].map((i) => ({
    m: sprite(scene, wings[0], -0.1, 6),
    seed: i * 2.4 + rand(),
    start: 0,
  }));
  const show = (m: Mesh, t: Texture): void => void ((m.material as MeshBasicMaterial).map = t);
  let at = -1.3;
  let way = 1;
  let rest = 1.5;
  let hurry = 0;

  return {
    /** A splash on the green: the ducks run for it and the butterflies scatter upward. */
    scare(): void {
      hurry = 1.6;
      rest = 0;
      for (const f of flies) f.start = 1;
    },
    step(s: Stage, dt: number, t: number): void {
      const z = fenceZ(s) + L.ducks.off;
      const k = seenAt(z);
      const h = (pick(s, L.ducks.h) * s.height) / k;
      const half = s.width / 2 / k;
      hurry = Math.max(0, hurry - dt);
      if (rest > 0) rest -= dt;
      else at += way * L.ducks.speed * dt * (hurry > 0 ? L.ducks.flee : 1);
      if (Math.abs(at) > 1.3) {
        way = at > 0 ? -1 : 1;
        at = -way * 1.29;
        rest = L.ducks.every[0] + rand() * (L.ducks.every[1] - L.ducks.every[0]);
      }
      ducks.forEach(({ m, t: tex }, i) => {
        const q = h * (i ? L.ducks.small : 1);
        const pace = t * (hurry > 0 ? 9 : 4) + i * 0.4;
        show(m, tex[Math.floor(pace) % 2 ? 1 : 0]);
        const x = at * half - way * (i ? h * (0.35 + i * 0.62) : 0);
        m.position.set(x, s.floorY + q * 0.5 + Math.abs(Math.sin(pace * Math.PI)) * q * 0.05, z * s.d);
        m.scale.set(q * way, q, 1);
        m.rotation.z = Math.sin(pace * Math.PI) * 0.06;
      });
      const b = (pick(s, L.butterflies.h) * s.height) / seenAt(-0.3);
      for (const f of flies) {
        f.start = Math.max(0, f.start - dt * 0.6);
        const a = t * 0.23 + f.seed;
        const zz = -0.32 + Math.sin(a * 1.7) * 0.2;
        const w = s.width / 2 / seenAt(zz);
        show(f.m, wings[Math.floor(t * L.butterflies.flap * (1 + f.start) + f.seed * 3) % 2 ? 1 : 0]);
        f.m.position.set(
          Math.sin(a * 1.3 + f.seed) * w * 0.85,
          s.floorY + s.height * (0.05 + 0.03 * Math.sin(a * 5) + f.start * 0.09),
          zz * s.d,
        );
        f.m.scale.set(b, b, 1);
        f.m.rotation.z = Math.sin(a * 6) * 0.4;
      }
    },
    destroy(): void {
      for (const m of [...ducks.map((d) => d.m), ...flies.map((f) => f.m)]) {
        scene.remove(m);
        (m.material as MeshBasicMaterial).dispose();
      }
      for (const t of [...duck, ...duckling, ...wings]) t.dispose();
    },
  };
}
