/** The Stadium's quiet life: cameras flash in the stands and a few fans jump up. Scenery: no hit, no aim, one quad each. */

import type { Mesh, MeshBasicMaterial, Scene } from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import { sprite } from '../../look/life/lifeSprite';
import type { AmbientLike } from '../placeStages';
import { bakeSpark } from './stadiumBake';
import { LIFE as L } from './stadium.data';
import { bendAt, reachOf, stepsOf, type Step } from './stadiumStands';

const rand = Math.random;
const between = ([a, b]: readonly [number, number]): number => a + rand() * (b - a);

interface Turn {
  readonly m: Mesh;
  wait: number;
  t: number;
  row: number;
  at: number;
}

export function stadiumLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const flash = bakeSpark('flash');
  const fans = [0, 1, 2].map((i) => bakeSpark('fan', i));
  const turn = (m: Mesh): Turn => {
    m.visible = false;
    return { m, wait: rand() * 3, t: 0, row: 0, at: 0 };
  };
  const flashes = [...Array(low ? L.flashes.low : L.flashes.full).keys()].map(() =>
    turn(sprite(scene, flash, -0.7, 5)),
  );
  const jumpers = low
    ? []
    : [...Array(L.jumpers).keys()].map((i) =>
        turn(sprite(scene, fans[i % 3] as (typeof fans)[number], -0.5, 5)),
      );
  let steps: Step[] = [];
  let shape: Stage | null = null;
  const next = (
    q: Turn,
    wait: readonly [number, number],
    rows: readonly [number, number],
  ): void => {
    q.wait = between(wait);
    q.t = 0;
    q.row = Math.floor(between(rows));
    q.at = rand() * 1.5 - 0.75;
  };
  const place = (s: Stage, q: Turn, up: number, w: number, h: number): void => {
    const st = steps[q.row];
    if (!st) return;
    q.m.visible = true;
    q.m.position.set(q.at * reachOf(s, st.z), st.y + st.fan * up, bendAt(s, st.z + 0.016, q.at));
    q.m.scale.set(st.fan * w, st.fan * h, 1);
  };

  return {
    /** A splash on the pitch: whoever was waiting to jump up or take a picture does it now. */
    scare(): void {
      for (const q of [...flashes, ...jumpers]) q.wait = Math.min(q.wait, rand() * 0.25);
    },
    step(s: Stage, dt: number): void {
      if (shape !== s) {
        shape = s;
        steps = stepsOf(s);
      }
      for (const q of flashes) {
        q.m.visible = false;
        if ((q.wait -= dt) > 0) continue;
        q.t += dt / L.flashS;
        if (q.t >= 1) {
          next(q, L.everyS, [0, steps.length]);
          continue;
        }
        place(s, q, 0.7, 1.1, 1.1);
        (q.m.material as MeshBasicMaterial).opacity = Math.sin(Math.PI * q.t);
      }
      for (const q of jumpers) {
        q.m.visible = false;
        if ((q.wait -= dt) > 0) continue;
        q.t += dt / L.jumpS;
        if (q.t >= 1) {
          next(q, L.restS, [1, 3]);
          continue;
        }
        place(s, q, 0.35 + 0.42 * Math.sin(Math.PI * q.t), 0.92, 0.92);
      }
    },
    destroy(): void {
      for (const { m } of [...flashes, ...jumpers]) {
        scene.remove(m);
        (m.material as MeshBasicMaterial).dispose();
      }
      for (const t of [flash, ...fans]) t.dispose();
    },
  };
}
