/** Dinosaur Valley's quiet life: the mountain breathes, crust sails down the river, an egg in the nest is nearly ready, and dragonflies as long as an arm go by. Scenery: no hit, no aim. */

import type { Mesh, MeshBasicMaterial, Scene, Texture } from 'three';

import { seenAt, standAt, type Stage } from '../../diorama/dioramaRules';
import { atSeen, shownAt } from '../../look/life/lifePlace';
import { sprite } from '../../look/life/lifeSprite';
import type { Sparks } from '../../look/life/Sparks';
import { MID } from '../../project';
import type { AmbientLike } from '../placeStages';
import { BOXES, LIFE as L, THINGS_TALL, THINGS_WIDE } from './dino.data';
import { bakeOne } from './dinoBake';
import { riverSpot } from './dinoGround';
import { eggRock, puffAt } from './dinoRules';
import { coneOf } from './dinoVolcano';

/** Drawn over the valley and under every body (nothing here tests depth). */
const BEHIND = 0.1;
const between = ([a, b]: readonly [number, number]): number => a + Math.random() * (b - a);
const FLY_Z = -0.9;

export function dinoLife(scene: Scene, _sparks: Sparks, low: boolean): AmbientLike {
  const art: Texture[] = [];
  const all: Mesh[] = [];
  const made = (what: Parameters<typeof bakeOne>[0], w: number, h: number): Texture => {
    const t = bakeOne(what, w, h);
    art.push(t);
    return t;
  };
  const put = (t: Texture, z: number, order: number): Mesh => {
    const m = sprite(scene, t, z, BEHIND + order);
    (m.material as MeshBasicMaterial).depthTest = false;
    all.push(m);
    return m;
  };
  const many = (n: number, t: Texture, z: number, order: number): Mesh[] => [...Array(n).keys()].map(() => put(t, z, order));
  const puffs = many(low ? L.puffs.low : L.puffs.full, made('puff', 96, 96), -0.2, 0);
  const plates = many(low ? L.crust.low : L.crust.full, made('crust', 64, 64), -0.1, 0.01);
  for (const p of plates) p.rotation.x = -Math.PI / 2;
  const eggs = put(made('egg', 96, 120), -0.1, 0.02);
  const straw = put(made('tuft', 160, 90), -0.1, 0.03);
  const flies = many(low ? L.flies.low : L.flies.full, made('fly', 96, 96), -0.1, 0.04);
  let wait = 2;
  let fit = -1;

  const nest = (s: Stage): { x: number; y: number; z: number; h: number; w: number } => {
    const p = (s.tall ? THINGS_TALL : THINGS_WIDE).find((q) => q.prop === 'nest') ?? { x: 0, z: -1, h: 0.05 };
    const at = standAt(s, p);
    const [, , bw, bh] = BOXES.nest;
    return { x: at.x, y: at.y, z: at.z, h: at.h, w: (at.h * bw) / bh };
  };

  return {
    /** A splash near the nest makes the egg knock. */
    scare(s: Stage, x: number, y: number): void {
      const n = nest(s);
      const p = shownAt(s, n.x, n.y + n.h / 2, n.z / s.d);
      if (fit < 0 && Math.hypot(MID.x + p.x - x, MID.y - p.y - y) < L.egg.wakeNear) wait = 0;
    },
    step(s: Stage, dt: number, t: number): void {
      const c = coneOf(s);
      puffs.forEach((m, i) => {
        const q = (t / L.puffs.forS + i / puffs.length) % 1;
        const p = puffAt(q, i);
        m.position.set(c.x + p.side * c.h, c.y + c.h * (1.02 + p.up), c.z);
        m.scale.setScalar(p.size * c.h);
        m.rotation.z = i * 1.3 + q * 0.8;
        (m.material as MeshBasicMaterial).opacity = p.alpha;
      });
      plates.forEach((m, i) => {
        const q = (t / L.crust.forS + i / plates.length) % 1;
        const p = riverSpot(s, 0.06 + q * 0.94);
        m.position.set(p.x + p.half * 0.42 * Math.sin(i * 2.4 + q * 3), s.floorY + 1, p.z);
        const size = p.half * L.crust.size * (0.7 + 0.3 * Math.sin(i * 1.7)) * Math.min(1, q * 8);
        m.scale.set(size, size, 1);
        m.rotation.z = i + q * 2;
      });
      if (fit < 0) {
        if ((wait -= dt) <= 0) fit = 0;
      } else if ((fit += dt) > L.egg.forS) {
        fit = -1;
        wait = between(L.egg.everyS);
      }
      const n = nest(s);
      const rock = eggRock(fit);
      const [ew, eh] = [n.h * L.egg.size * 0.8, n.h * L.egg.size];
      const foot = n.y + n.h * L.egg.up;
      eggs.scale.set(ew, eh, 1);
      eggs.rotation.z = rock;
      eggs.position.set(n.x + n.w * L.egg.x - Math.sin(rock) * eh * 0.5, foot + Math.cos(rock) * eh * 0.5 - n.h * 0.06, n.z);
      straw.scale.set(n.w * 0.42, n.w * 0.236, 1);
      straw.position.set(n.x + n.w * L.egg.x, foot - n.h * 0.06, n.z);
      const h = ((s.tall ? L.flies.h.tall : L.flies.h.wide) * s.height) / seenAt(FLY_Z);
      flies.forEach((m, i) => {
        // It hangs, then darts: a slow ring with steps in it.
        const q = t * 0.13 + i * 2.1;
        const a = q + 0.8 * Math.sin(q * 3 + i);
        const at = atSeen(s, 0.72 * Math.sin(a) + (i - 1) * 0.12, 0.2 + 0.06 * Math.sin(a * 2.3 + i), FLY_Z);
        m.position.set(at.x, at.y + h * 0.2 * Math.sin(t * 2.2 + i), at.z);
        m.scale.set(h * (0.72 + 0.28 * Math.sin(t * L.flies.flap + i)), h, 1);
        m.rotation.z = -0.5 * Math.cos(a);
      });
    },
    destroy(): void {
      for (const m of all) {
        scene.remove(m);
        (m.material as MeshBasicMaterial).dispose();
      }
      for (const t of art) t.dispose();
    },
  };
}

