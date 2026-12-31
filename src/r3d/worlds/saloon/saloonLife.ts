/** The Wild West's quiet life: the saloon's doors swing as if somebody had just gone through, and a tumbleweed bounces across the far street. Scenery: no hit, no aim. */

import { DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, type Scene } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import { onLawn, shownAt } from '../../look/life/lifePlace';
import { sprite } from '../../look/life/lifeSprite';
import { MID } from '../../project';
import type { AmbientLike } from '../placeStages';
import { bakeOne } from './saloonBake';
import { HOUSES_TALL, HOUSES_WIDE, LIFE as L } from './saloon.data';
import { doorsOf } from './saloonTown';
import { doorSwing, weedAt } from './saloonLifeRules';

/** Drawn over the street and under every body (nothing here tests depth). */
const BEHIND = 0.1;
const between = ([a, b]: readonly [number, number]): number => a + Math.random() * (b - a);

export function saloonLife(scene: Scene): AmbientLike {
  const leafTex = bakeOne('leaf', 96, 160);
  const plane = new PlaneGeometry(1, 1);
  // The hinge is the leaf's left edge.
  plane.translate(0.5, 0, 0);
  const leaf = (): Mesh<PlaneGeometry, MeshBasicMaterial> => {
    const m = new Mesh(plane, new MeshBasicMaterial({ map: leafTex, transparent: true, depthWrite: false, depthTest: false, side: DoubleSide }));
    // In the shade of the awning.
    m.material.color.setRGB(0.86, 0.74, 0.7);
    m.frustumCulled = false;
    m.renderOrder = BEHIND;
    scene.add(m);
    return m;
  };
  const [left, right] = [leaf(), leaf()];
  const weedTex = bakeOne('weed', 128, 128);
  const weed = sprite(scene, weedTex, L.weed.z.tall, BEHIND + 0.2);
  weed.visible = false;
  let wait = { doors: 1.5, weed: 2.5 };
  let door = -1;
  let roll = -1;
  let way = 1;

  return {
    /** A splash near the doors sets them swinging; one on the street sends the next tumbleweed off. */
    scare(s: Stage, x: number, y: number): void {
      const d = doorsOf(s, (s.tall ? HOUSES_TALL : HOUSES_WIDE)[0]);
      const p = shownAt(s, d.left[0] + d.w, d.left[1], d.left[2] / s.d);
      if (door < 0 && Math.hypot(MID.x + p.x - x, MID.y - p.y - y) < L.weed.wakeNear) wait = { ...wait, doors: 0 };
    },
    step(s: Stage, dt: number): void {
      const d = doorsOf(s, (s.tall ? HOUSES_TALL : HOUSES_WIDE)[0]);
      if (door < 0) {
        if ((wait = { ...wait, doors: wait.doors - dt }).doors <= 0) door = 0;
      } else if ((door += dt) > L.doors.forS) {
        door = -1;
        wait = { ...wait, doors: between(L.doors.everyS) };
      }
      const a = door < 0 ? 0 : doorSwing(door);
      left.position.set(...d.left);
      left.scale.set(d.w, d.h, 1);
      left.rotation.y = a;
      right.position.set(...d.right);
      right.scale.set(-d.w, d.h, 1);
      right.rotation.y = a * 0.85;

      if (roll < 0) {
        if ((wait = { ...wait, weed: wait.weed - dt }).weed <= 0) {
          roll = 0;
          way = Math.random() < 0.65 ? 1 : -1;
        }
        return;
      }
      roll += dt / L.weed.forS;
      weed.visible = roll < 1;
      if (roll >= 1) {
        roll = -1;
        wait = { ...wait, weed: between(L.weed.everyS) };
        return;
      }
      const w = weedAt(roll);
      const z = s.tall ? L.weed.z.tall : L.weed.z.wide;
      const at = onLawn(s, w.across * way * 1.25, z);
      const size = ((s.tall ? L.weed.size.tall : L.weed.size.wide) * s.height) / at.k;
      weed.position.set(at.x, at.y + size * (0.46 + w.up * L.weed.hop), at.z);
      weed.scale.set(size * (1 + w.squash), size * (1 - w.squash), 1);
      weed.rotation.z = -w.spin * way;
    },
    destroy(): void {
      for (const m of [left, right, weed]) {
        scene.remove(m);
        (m.material as MeshBasicMaterial).dispose();
      }
      plane.dispose();
      leafTex.dispose();
      weedTex.dispose();
    },
  };
}
