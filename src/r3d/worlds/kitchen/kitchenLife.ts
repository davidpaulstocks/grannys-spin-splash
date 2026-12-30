/** The Kitchen's quiet life: steam from the kettle and a mouse that peeks out of its hole. Scenery: no hit, no aim, one quad each. */

import type { Mesh, MeshBasicMaterial, Scene } from 'three';

import { MID } from '../../project';
import type { Stage } from '../../diorama/dioramaRules';
import { onLawn, shownAt } from '../../look/life/lifePlace';
import { sprite } from '../../look/life/lifeSprite';
import type { AmbientLike } from '../placeStages';
import { ON_TOP } from './kitchen.data';
import { KITCHEN_LIFE as L } from './kitchen.data';
import { counterOf } from './kitchenGeometry';
import { spriteTexture } from './kitchenArt';

const rand = Math.random;
const TAU = Math.PI * 2;

export function kitchenLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const meshes: Mesh[] = [];
  const kettle = ON_TOP.find((t) => t.name === 'kettle');
  const steam = [...Array(low ? 1 : L.steam.puffs).keys()].map((i) => {
    const t = spriteTexture('steam');
    const m = sprite(scene, t as NonNullable<typeof t>, -0.7, 5, 0.8);
    meshes.push(m);
    return { m, phase: i / L.steam.puffs };
  });
  const tex = spriteTexture('mouse');
  const holeTex = spriteTexture('hole');
  const hole = holeTex ? sprite(scene, holeTex, L.mouse.z, 4) : null;
  const mouse = tex ? sprite(scene, tex, L.mouse.z, 5) : null;
  if (hole) meshes.push(hole);
  if (mouse) meshes.push(mouse);
  let peek = { wait: 3 + rand() * 4, t: -1 };

  return {
    scare(s: Stage, x: number, y: number): void {
      const spot = onLawn(s, L.mouse.x, L.mouse.z);
      const seen = shownAt(s, spot.x, spot.y, L.mouse.z);
      if (Math.hypot(MID.x + seen.x - x, MID.y - seen.y - y) < L.mouse.wakeNear)
        peek = { wait: 6, t: -1 };
    },
    step(s: Stage, dt: number, t: number): void {
      const ct = counterOf(s);
      const hx = (kettle?.x ?? -0.8) * ct.half + (kettle ? (s.height * kettle.h * 0.35) / ct.k : 0);
      const hy = ct.top + (s.height * (kettle?.h ?? 0.07) * 0.8) / ct.k;
      for (const p of steam) {
        const f = (t / L.steam.riseS + p.phase) % 1;
        const sz = (s.height * L.steam.size * (s.tall ? 1 : 1.5)) / ct.k;
        p.m.position.set(
          hx + Math.sin(f * TAU + p.phase * 6) * sz * 0.5,
          hy + f * sz * 5,
          ct.z + 6,
        );
        p.m.scale.set(sz * 0.65 * (0.6 + f), sz * 1, 1);
        (p.m.material as MeshBasicMaterial).opacity = 0.7 * Math.sin(Math.PI * f);
      }
      if (!mouse || !hole) return;
      const [peekMin, peekMax] = L.mouse.peekS as readonly [number, number];
      const spot = onLawn(s, L.mouse.x, L.mouse.z);
      const sz = (L.mouse.size * s.height * (s.tall ? 1 : 1.5)) / spot.k;
      hole.position.set(spot.x, spot.y + sz * 0.5, spot.z);
      hole.scale.set(sz * 1.1, sz, 1);
      if (peek.t < 0) {
        peek.wait -= dt;
        if (peek.wait <= 0) peek = { wait: 0, t: 0 };
      } else {
        peek.t += dt;
        if (peek.t > peekMin + 2)
          peek = {
            wait: peekMin + rand() * (peekMax - peekMin),
            t: -1,
          };
      }
      const out =
        peek.t < 0 ? 0 : Math.min(1, peek.t / 0.5, Math.max(0, (peekMin + 2 - peek.t) / 0.5));
      mouse.visible = out > 0.02;
      mouse.position.set(spot.x + sz * 0.05, spot.y + sz * (0.2 + 0.42 * out), spot.z + 1);
      mouse.scale.set(sz * 0.9, sz * 0.9 * (0.4 + 0.6 * out), 1);
    },
    destroy(): void {
      for (const m of meshes) {
        scene.remove(m);
        (m.material as MeshBasicMaterial).map?.dispose();
        (m.material as MeshBasicMaterial).dispose();
      }
    },
  };
}
