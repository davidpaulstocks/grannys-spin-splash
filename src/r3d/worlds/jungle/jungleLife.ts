/** The Jungle's quiet life: the water runs down the cliff and foams in the pool, fireflies glow at the clearing's edges, blue butterflies cross it, and somebody blinks from the leaves. Scenery: no hit, no aim, one quad each. */

import { AdditiveBlending, type Mesh, type MeshBasicMaterial, type Scene, type Texture } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import { onLawn, shownAt } from '../../look/life/lifePlace';
import { sprite } from '../../look/life/lifeSprite';
import { MID } from '../../project';
import type { AmbientLike } from '../placeStages';
import { LIFE as L } from './jungle.data';
import { bakeFriend } from './jungleBake';
import { fallOf } from './jungleGeometry';
import { butterflyAt, eyesOpen, fireflyAt, fireflyGlow } from './jungleLifeRules';

/** Drawn over the stage and under every body. */
const BEHIND = 0.1;
/** A splash this near (px) sends whoever watches from the leaves away. */
const NEAR = 130;
const between = ([a, b]: readonly [number, number]): number => a + Math.random() * (b - a);
const matOf = (m: Mesh): MeshBasicMaterial => m.material as MeshBasicMaterial;

export function jungleLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const water = bakeFriend('fall', 128, 256, true);
  water.repeat.set(1, L.fall.repeat);
  const foamTex = bakeFriend('foam', 96, 96);
  const glowTex = bakeFriend('fly', 64, 64);
  const wings = [bakeFriend('morpho', 96, 80), bakeFriend('morpho_shut', 96, 80)] as const;
  const eyesTex = bakeFriend('eyes', 96, 48);

  const fall = sprite(scene, water, -0.4, BEHIND);
  const foam = [...Array(L.foam.puffs).keys()].map(() => sprite(scene, foamTex, 0, BEHIND + 0.02));
  const flies = [...Array(low ? L.flies.low : L.flies.full).keys()].map(() => {
    const m = sprite(scene, glowTex, 0, BEHIND + 0.2);
    matOf(m).blending = AdditiveBlending;
    return m;
  });
  const butterflies = [...Array(low ? L.butterflies.low : L.butterflies.full).keys()].map(() =>
    sprite(scene, wings[0], -0.2, BEHIND + 0.15),
  );
  const eyes = sprite(scene, eyesTex, 0, BEHIND + 0.05);
  let flee = 0;
  let look = { t: -1.5, forS: 2.4 };

  const place = (m: Mesh, s: Stage, p: { nx: number; up: number; z: number }, w: number, h: number): void => {
    const at = onLawn(s, p.nx, p.z);
    m.position.set(at.x, at.y + (p.up * s.height) / at.k, at.z);
    m.scale.set(w / at.k, h / at.k, 1);
  };

  return {
    /** A splash: the butterflies go up out of the way, and whoever was looking ducks. */
    scare(s: Stage, x: number, y: number): void {
      flee = 1;
      const e = s.tall ? L.eyes.at.tall : L.eyes.at.wide;
      const at = onLawn(s, e.x, e.z);
      const p = shownAt(s, at.x, at.y, e.z);
      if (Math.hypot(MID.x + p.x - x, MID.y - p.y - y) < NEAR) look = { t: -L.eyes.hideS, forS: 2 };
    },
    step(s: Stage, dt: number, t: number): void {
      flee = Math.max(0, flee - dt * 0.5);
      const f = fallOf(s);
      water.offset.y = (water.offset.y + dt * L.fall.speed) % 1;
      fall.position.set(f.x, f.y, f.z);
      fall.scale.set(f.w, f.h, 1);
      foam.forEach((m, i) => {
        const k = (t * L.foam.hz + i / foam.length) % 1;
        const across = ((i * 0.618) % 1) - 0.5;
        const q = f.w * (0.42 + 0.3 * k);
        m.position.set(f.x + across * f.w * (0.8 + k * 0.4), s.floorY + q * (0.16 + 0.3 * k), f.z + 2);
        m.scale.set(q, q * 0.8, 1);
        matOf(m).opacity = 0.95 * (1 - k * k);
      });
      const [fs, bs, es] = [L.flies, L.butterflies, L.eyes].map((v) => (s.tall ? v.size.tall : v.size.wide) * s.height) as [number, number, number];
      flies.forEach((m, i) => {
        place(m, s, fireflyAt(i, t), fs, fs);
        matOf(m).opacity = fireflyGlow(i, t);
      });
      butterflies.forEach((m, i) => {
        const p = butterflyAt(i, t, flee);
        const shut = Math.floor(t * L.butterflies.flapHz * (1 + flee) + i * 0.7) % 2;
        matOf(m).map = wings[shut ? 1 : 0];
        place(m, s, p, bs, bs * 0.83);
        m.rotation.z = p.tilt;
      });
      look = look.t > look.forS ? { t: -between(L.eyes.everyS), forS: between(L.eyes.openS) } : { ...look, t: look.t + dt };
      const open = eyesOpen(look.t, look.forS);
      eyes.visible = open > 0;
      const e = s.tall ? L.eyes.at.tall : L.eyes.at.wide;
      place(eyes, s, { nx: e.x, up: e.y, z: e.z }, es * 2, es * open);
    },
    destroy(): void {
      for (const m of [fall, ...foam, ...flies, ...butterflies, eyes]) {
        scene.remove(m);
        matOf(m).dispose();
      }
      for (const t of [water, foamTex, glowTex, ...wings, eyesTex] as Texture[]) t.dispose();
    },
  };
}
