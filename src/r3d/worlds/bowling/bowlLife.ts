/** The Bowling Alley's quiet life: the evening's lonely bowler. Every few seconds a ball rolls down one far lane and the ten pins fly, lie, and are set again; the neon breathes. Scenery: no hit, no aim. */

import { AdditiveBlending, BufferAttribute, BufferGeometry, Mesh, MeshBasicMaterial, type Scene } from 'three';

import { seenAt, type Stage } from '../../diorama/dioramaRules';
import { sprite } from '../../look/life/lifeSprite';
import { atSeen, shownAt } from '../../look/life/lifePlace';
import { MID } from '../../project';
import type { AmbientLike } from '../placeStages';
import { bakeGlow, bakeOne } from './bowlBake';
import { alleyOf, pinAt } from './bowlGeometry';
import { BOWL_LIFE as L, LIVE_LANE, NEON, PITS, TEN_PINS, WALL } from './bowling.data';
import { ballShare, pinPose, strikeLength } from './strikeRules';

const N = TEN_PINS.length;
/** Drawn over the room and under every body (nothing here tests depth): the far lane is behind whoever stands in front of it. */
const BEHIND = 0.1;

/** The ten pins of the live lane as one mesh. */
function pinMesh(scene: Scene): { mesh: Mesh; at: BufferAttribute } {
  const g = new BufferGeometry();
  const at = new BufferAttribute(new Float32Array(N * 12), 3);
  const uv: number[] = [];
  const index: number[] = [];
  for (let i = 0; i < N; i++) {
    uv.push(0, 1, 1, 1, 1, 0, 0, 0);
    const o = i * 4;
    index.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  g.setAttribute('position', at);
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(index);
  const m = new MeshBasicMaterial({ map: bakeOne('pin', 128), transparent: true, depthWrite: false, depthTest: false, side: 2 });
  m.color.setRGB(0.96, 0.92, 0.92);
  const mesh = new Mesh(g, m);
  mesh.frustumCulled = false;
  mesh.renderOrder = BEHIND + 0.1;
  scene.add(mesh);
  return { mesh, at };
}

export function bowlLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  const pins = pinMesh(scene);
  const ball = sprite(scene, bakeOne('ball_gold', 96), -0.5, BEHIND + 0.2);
  const glows = NEON.slice(0, low ? 1 : 3).map((n, i) => {
    const m = sprite(scene, bakeGlow(['255,150,190', '255,120,170', '140,235,200'][i] ?? '255,200,140'), 0, BEHIND, 0);
    (m.material as MeshBasicMaterial).blending = AdditiveBlending;
    return { m, n };
  });
  const [lo, hi] = L.everyS;
  let wait = lo * 0.6;
  let run = -1;
  let seed = 1;

  return {
    scare(s: Stage, x: number, y: number): void {
      const a = alleyOf(s);
      const p = shownAt(s, LIVE_LANE * a.pitch, s.floorY, a.back / s.d);
      if (run < 0 && Math.hypot(MID.x + p.x - x, MID.y - p.y - y) < L.wakeNear) wait = 0;
    },
    step(s: Stage, dt: number, t: number): void {
      const a = alleyOf(s);
      const x = LIVE_LANE * a.pitch;
      if (run < 0) {
        wait -= dt;
        if (wait <= 0) {
          run = 0;
          seed = (seed * 7 + 3) % 97;
        }
      } else {
        run += dt;
        if (run > strikeLength()) {
          run = -1;
          wait = lo + Math.random() * (hi - lo);
        }
      }
      const h = a.pinH;
      const w = (h * 96) / 214;
      for (let i = 0; i < N; i++) {
        const [px, py, pz] = pinAt(s, a, x, i);
        const q = pinPose(run, i, seed);
        const c = Math.cos(q.turn);
        const n = Math.sin(q.turn);
        const cx = px + q.dx * a.board;
        const cy = py + h / 2 + q.dy * h;
        [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([u = 0, v = 0], k) => {
          const dx = (u * w * q.size) / 2;
          const dy = (v * h * q.size) / 2;
          pins.at.setXYZ(i * 4 + k, cx + dx * c - dy * n, cy + dx * n + dy * c, pz);
        });
      }
      pins.at.needsUpdate = true;
      const f = ballShare(run);
      ball.visible = f >= 0;
      if (f >= 0) {
        const z = a.foul + (a.back - PITS.deep * 0.5 * s.d - a.foul) * f;
        const size = a.pitch * 0.2;
        ball.position.set(x + Math.sin(f * 3.1) * a.board * 0.12, s.floorY + size / 2, z);
        ball.scale.set(size, size, 1);
        ball.rotation.z = -f * 26;
      }
      const z = WALL.z + 0.08;
      const k = seenAt(z);
      glows.forEach(({ m, n }, i) => {
        const size = ((s.height * (s.tall ? n.h.tall : n.h.wide)) / k) * 1.7;
        m.position.set((n.x * s.width) / 2 / k, atSeen(s, 0, (s.tall ? n.y.tall : n.y.wide) * 2, z).y, z * s.d);
        m.scale.set(size, size, 1);
        (m.material as MeshBasicMaterial).opacity = L.glow * (0.72 + 0.28 * Math.sin((t * Math.PI * 2) / L.neonS + i * 2));
      });
    },
    destroy(): void {
      for (const m of [pins.mesh, ball, ...glows.map((g) => g.m)]) {
        scene.remove(m);
        (m.material as MeshBasicMaterial).map?.dispose();
        (m.material as MeshBasicMaterial).dispose();
      }
      pins.mesh.geometry.dispose();
    },
  };
}
