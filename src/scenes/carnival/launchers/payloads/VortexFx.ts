/**
 * A vortex on screen (phase 3; rules in `vortex.ts`, the creature's hold in `creatureHold.ts`): where its
 * shot lands a whirl turns; every plain creature whose body comes within its reach is drawn toward its
 * centre over `VORTEX.seconds` (an offset added to where its own motion puts it: `CarnivalTarget` reads
 * `pullX`, `pullY`), then the whirl bursts on the clump, hitting every one it drew and anything at its
 * centre. Never a boss, a prop or the singer. A baked spiral in a small pool (fewer on a slow phone).
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { lightFx } from '../../../../systems/lightFx';
import { BAKED_SCALE } from '../../../../utils/bake';
import type { Bolt, Hittable } from '../../controls/fire.types';
import { cleanOff, holdable, laterBolt, type HitAt } from './areaHit';
import type { SplashAt } from './ClusterFx';
import { pullX, pullY, setPull } from './creatureHold';
import { VORTEX } from './payload4.data';
import { playPaySound } from './paySound';
import { P3_ART, P3_SIZE, bakePhase3Art } from './phase3Art';
import { inWhirl, pullOffset, pullShare } from './vortex';

const DEPTH = 9;
/** The spiral turns this fast, rad/s, and swells from this share of the whirl's reach. */
const TURN_RAD_S = 5;
const START_SHARE = 0.35;
const SHAKE_MS = 160;
const SHAKE = 0.004;

/** What the whirl moves of a creature: its motion's place (an offset is added to it). */
interface Drawn {
  readonly m: { x: number; y: number };
}

interface Whirl {
  img: Phaser.GameObjects.Image;
  on: boolean;
  cx: number;
  cy: number;
  r: number;
  t: number;
  life: number;
  tint: number;
  bolt: Bolt | null;
  taken: Map<number, Drawn>;
}

export class VortexFx {
  private readonly _whirls: Whirl[];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _splash: SplashAt,
    private readonly _hit: HitAt,
  ) {
    bakePhase3Art(_scene);
    const n = LOW_POWER ? Math.ceil(VORTEX.pool / 2) : VORTEX.pool;
    this._whirls = Array.from({ length: n }, () => ({
      img: _scene.add.image(0, 0, P3_ART.spiral).setDepth(DEPTH).setVisible(false),
      on: false,
      cx: 0,
      cy: 0,
      r: 0,
      t: 0,
      life: 0,
      tint: 0xffffff,
      bolt: null,
      taken: new Map<number, Drawn>(),
    }));
  }

  /** A vortex shot `b` landed at (x, y): a whirl starts turning there (a third bursts the oldest at once). */
  whirlAt(b: Bolt, x: number, y: number, things: readonly Hittable[], tint: number): void {
    const load = b.landing;
    if (!load || load.kind !== 'vortex') return;
    b.landing = null;
    const free = this._whirls.find((q) => !q.on);
    const w = free ?? this._whirls.reduce((a, q) => (q.t > a.t ? q : a));
    if (!free) this._burst(w, things);
    Object.assign(w, { on: true, cx: x, cy: y, r: load.r, t: 0, life: load.s, tint });
    w.bolt = laterBolt(b);
    w.taken.clear();
    w.img.setTint(tint).setPosition(x, y).setVisible(true);
    playPaySound('vortexWhirl', x);
  }

  /** One frame: whirls turn and draw their creatures in, and burst when their time is up. `dt` seconds. */
  update(dt: number, things: readonly Hittable[]): void {
    for (const w of this._whirls) {
      if (!w.on) continue;
      w.t += dt;
      for (const h of things) {
        if (!holdable(h) || w.taken.has(h.id)) continue;
        const ref = h.ref as Drawn | null;
        if (ref && inWhirl(h.x, h.y, h.r, w.cx, w.cy, w.r)) w.taken.set(h.id, ref);
      }
      const share = pullShare(w.t, w.life);
      for (const [id, ref] of w.taken) {
        if (!things.some((q) => q.id === id)) {
          setPull(ref, null);
          w.taken.delete(id);
          continue;
        }
        setPull(ref, pullOffset(ref.m.x, ref.m.y, w.cx, w.cy, share));
      }
      const k = START_SHARE + (1 - START_SHARE) * Math.min(1, w.t / w.life);
      w.img
        .setRotation(w.t * TURN_RAD_S)
        .setScale((BAKED_SCALE * w.r * k) / P3_SIZE.spiralR)
        .setAlpha(LOW_POWER ? 0.6 : 0.75);
      if (w.t >= w.life) this._burst(w, things);
    }
  }

  /** The burst: every drawn creature is set where it was drawn to and hit, and the centre splashes. */
  private _burst(w: Whirl, things: readonly Hittable[]): void {
    const bolt = w.bolt;
    for (const [id, ref] of w.taken) {
      ref.m.x += pullX(ref);
      ref.m.y += pullY(ref);
      setPull(ref, null);
      const h = things.find((q) => q.id === id);
      if (!h || !bolt) continue;
      bolt.angle = Math.atan2(h.y - w.cy, h.x - w.cx);
      bolt.hits.add(id);
      this._hit(h, bolt, cleanOff(h.r), h.x, h.y);
    }
    w.taken.clear();
    // Its centre splashes too (never again on one it has just hit).
    if (bolt) this._splash(bolt, w.cx, w.cy, things, w.tint, VORTEX.burstPx, true);
    if (!lightFx()) this._scene.cameras.main.shake(SHAKE_MS, SHAKE);
    playPaySound('vortexBurst', w.cx);
    w.on = false;
    w.bolt = null;
    w.img.setVisible(false);
  }

  clear(): void {
    for (const w of this._whirls) {
      for (const ref of w.taken.values()) setPull(ref, null);
      w.taken.clear();
      w.on = false;
      w.bolt = null;
      w.img.setVisible(false);
    }
  }

  destroy(): void {
    this.clear();
    for (const w of this._whirls) w.img.destroy();
  }
}
