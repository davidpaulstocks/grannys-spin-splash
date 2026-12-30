/** The Disco's quiet life: a real mirror ball turning on its cord, the flecks of light it throws round the room, and floor tiles that light on the beat (and all together when a bomb lands). Scenery: no hit, no aim; four draws. */

import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  DoubleSide,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SphereGeometry,
  type Scene,
} from 'three';

import type { Stage } from '../../diorama/dioramaRules';
import { atSeen } from '../../look/life/lifePlace';
import { sprite } from '../../look/life/lifeSprite';
import type { AmbientLike } from '../placeStages';
import { DISCO_FLOOR, DISCO_LIFE as L } from './disco.data';
import { ballShade, ballSkin, flecks } from './discoBake';
import { beatNow, litTiles, type LitTile } from './discoRules';

/** The band's own beat, once the music's code is in (it is by the time a world is played); 0 when it is silent. */
let bandBeat: () => number | null = () => null;
const listen = (): void =>
  void import('../../../audio/AudioOrchestra').then(({ audioOrchestra }) => {
    let last = audioOrchestra.beatPhase();
    let still = 0;
    bandBeat = (): number | null => {
      const p = audioOrchestra.beatPhase();
      still = p === last ? still + 1 : 0;
      last = p;
      return still > 30 ? null : p;
    };
  });

export function discoLife(scene: Scene, _sparks: unknown, low: boolean): AmbientLike {
  listen();
  const add = <T extends Mesh>(m: T, order: number): T => {
    m.frustumCulled = false;
    m.renderOrder = order;
    scene.add(m);
    return m;
  };
  // Every order here is under the creatures' own (`ORDER.body`, 3): nothing of the room is ever drawn over one.
  const flat = { transparent: true, depthWrite: false, depthTest: false } as const;
  const cord = add(new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ ...flat, color: 0x8c93b8 })), 2.1);
  const ball = add(new Mesh(new SphereGeometry(1, 20, 14), new MeshBasicMaterial({ ...flat, map: ballSkin() })), 2.2);
  const shade = sprite(scene, ballShade(), 0, 2.3);
  (shade.material as MeshBasicMaterial).depthTest = false;
  const light = low
    ? null
    : add(
        new Mesh(
          new PlaneGeometry(1, 1),
          new MeshBasicMaterial({ ...flat, map: flecks(), blending: AdditiveBlending, opacity: L.flecks.alpha }),
        ),
        2,
      );
  // The lit tiles: one mesh of loose quads on the floor, re-coloured on each beat.
  const n = low ? L.tiles.low : L.tiles.n;
  const geo = new BufferGeometry();
  const at = new BufferAttribute(new Float32Array(n * 12), 3);
  const col = new BufferAttribute(new Float32Array(n * 12), 3);
  geo.setAttribute('position', at);
  geo.setAttribute('color', col);
  geo.setIndex([...Array(n).keys()].flatMap((i) => [0, 1, 2, 0, 2, 3].map((k) => k + i * 4)));
  const tiles = add(new Mesh(geo, new MeshBasicMaterial({ ...flat, vertexColors: true, blending: AdditiveBlending, side: DoubleSide })), 0.9);

  let beat = -1;
  let last = 0;
  let lit: readonly LitTile[] = [];
  let splash = 0;
  return {
    scare(): void {
      splash = L.tiles.splash;
    },
    step(s: Stage, dt: number, t: number): void {
      const shape = s.tall ? 'tall' : 'wide';
      const spot = atSeen(s, L.ball.nx[shape], L.ball.ny[shape], L.ball.z);
      const r = (L.ball.r[shape] * s.height) / spot.k;
      ball.position.set(spot.x, spot.y, spot.z);
      ball.scale.setScalar(r);
      ball.rotation.set(0.24, (t / L.ball.turnS) * Math.PI * 2, 0);
      shade.position.set(spot.x, spot.y, spot.z);
      shade.scale.set(r * 2, r * 2, 1);
      const up = s.height / spot.k;
      cord.position.set(spot.x, spot.y + r + up / 2, spot.z);
      cord.scale.set(r * 0.09, up, 1);
      if (light) {
        const far = atSeen(s, 0, 0.3, L.flecks.z);
        const w = (s.width * 1.5) / far.k;
        const h = (s.height * 0.95) / far.k;
        light.position.set(0, far.y, far.z);
        light.scale.set(w, h, 1);
        const map = (light.material as MeshBasicMaterial).map;
        const size = s.height * 0.62;
        map?.repeat.set(w / size, h / size);
        map?.offset.set(t / L.flecks.driftS, Math.sin(t * 0.25) * 0.04);
      }
      const now = beatNow(bandBeat(), t, L.bpm);
      if (now.phase < last || beat < 0) lit = litTiles(++beat, n);
      last = now.phase;
      splash = Math.max(0, splash - dt * 2.2);
      const cell = DISCO_FLOOR.ground / DISCO_FLOOR.tiles;
      const glow = L.tiles.alpha * (1 - now.phase * 0.75) + splash;
      lit.forEach((q, i) => {
        const [x0, z0] = [(q.col + 0.06) * cell, (q.row + 0.06) * cell];
        const side = cell * 0.88;
        const y = s.floorY + 1;
        at.set([x0, y, z0, x0 + side, y, z0, x0 + side, y, z0 + side, x0, y, z0 + side], i * 12);
        for (let k = 0; k < 4; k++) col.set(q.rgb.map((v) => v * glow), (i * 4 + k) * 3);
      });
      at.needsUpdate = true;
      col.needsUpdate = true;
    },
    destroy(): void {
      for (const m of [cord, ball, shade, light, tiles]) {
        if (!m) continue;
        scene.remove(m);
        // The sprite's square is shared by every place's life: it is not this one's to throw away.
        if (m !== shade) m.geometry.dispose();
        const own = m.material as MeshBasicMaterial;
        own.map?.dispose();
        own.dispose();
      }
    },
  };
}
