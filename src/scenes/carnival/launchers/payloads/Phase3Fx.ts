/**
 * What the `pay` arm's phase-3 payloads do on screen, for `PayloadFx` (one hook a step): where a bolt
 * lands a rain cloud parks, a wave rises, a freeze takes or a vortex turns; a bola wraps a big one it
 * meets; and a pinball rings (a sound and a flash) at every bounce its flight makes (`payFlight.ts`
 * turns it at the walls). Built only with the arm on.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import type { Bolt, Hittable } from '../../controls/fire.types';
import { WATER_ART } from '../../water/waterTextures';
import type { HitAt } from './areaHit';
import { BolaFx } from './BolaFx';
import type { SplashAt } from './ClusterFx';
import { FreezeFx } from './FreezeFx';
import { playPaySound } from './paySound';
import { RainFx } from './RainFx';
import { VortexFx } from './VortexFx';
import { WaveFx } from './WaveFx';

const RINGS = 3;
const RING_DEPTH = 46;
const CROWN_HALF_PX = 60;
/** A bounce's flash: how long, s, and how wide it grows, px. */
const RING_S = 0.3;
const RING_TO_PX = 72;

interface Ring {
  img: Phaser.GameObjects.Image;
  t: number;
}

export class Phase3Fx {
  private readonly _rain: RainFx;
  private readonly _wave: WaveFx;
  private readonly _bola: BolaFx;
  private readonly _freeze: FreezeFx;
  private readonly _vortex: VortexFx;
  private readonly _rings: Ring[];
  /** The bounces already rung, by pinball (each throw's bounce record is a fresh object). */
  private readonly _rung = new WeakMap<object, number>();

  constructor(scene: Phaser.Scene, splash: SplashAt, hit: HitAt) {
    this._rain = new RainFx(scene, hit);
    this._wave = new WaveFx(scene, hit);
    this._bola = new BolaFx(scene, hit);
    this._freeze = new FreezeFx(scene);
    this._vortex = new VortexFx(scene, splash, hit);
    this._rings = Array.from({ length: LOW_POWER ? RINGS - 1 : RINGS }, () => ({
      img: scene.add
        .image(0, 0, WATER_ART.crown)
        .setDepth(RING_DEPTH)
        .setTint(COLOUR.sunnyGold)
        .setVisible(false),
      t: 0,
    }));
  }

  /** Bolt `b` met something or came to its end at (x, y): its landing's thing starts, a bola may wrap. */
  impact(b: Bolt, x: number, y: number, things: readonly Hittable[], tint: number): void {
    if (b.bola) this._bola.met(b, things);
    const kind = b.landing?.kind;
    if (kind === 'rain') this._rain.rainAt(b, x, y, tint);
    else if (kind === 'wave') this._wave.waveAt(b, x, y, tint);
    else if (kind === 'freeze') this._freeze.freezeAt(b, x, y, things);
    else if (kind === 'vortex') this._vortex.whirlAt(b, x, y, things, tint);
  }

  /** One frame of every phase-3 effect, after the bolts have flown it. `dt` seconds. */
  update(dt: number, bolts: readonly Bolt[], things: readonly Hittable[], tint: number): void {
    for (const b of bolts) if (b.alive && b.bounce) this._ring(b.bounce);
    this._rain.update(dt, things);
    this._wave.update(dt, things);
    this._bola.update(dt, bolts, things, tint);
    this._freeze.update(dt, things);
    this._vortex.update(dt, things);
    for (const r of this._rings) {
      if (r.t <= 0) continue;
      r.t -= dt;
      const k = 1 - Math.max(0, r.t) / RING_S;
      r.img
        .setScale((BAKED_SCALE * RING_TO_PX * (0.3 + 0.7 * k)) / CROWN_HALF_PX)
        .setAlpha(1 - k)
        .setVisible(r.t > 0);
    }
  }

  /** A pinball's new bounces ring once each: a ding and a gold flash where it turned. */
  private _ring(bounce: NonNullable<Bolt['bounce']>): void {
    const rung = this._rung.get(bounce) ?? 0;
    if (bounce.dings <= rung) return;
    this._rung.set(bounce, bounce.dings);
    playPaySound('pinballDing', bounce.at.x);
    const r = this._rings.find((q) => q.t <= 0) ?? this._rings[0];
    if (!r) return;
    r.t = RING_S;
    r.img.setPosition(bounce.at.x, bounce.at.y).setVisible(true);
  }

  clear(): void {
    this._rain.clear();
    this._wave.clear();
    this._bola.clear();
    this._freeze.clear();
    this._vortex.clear();
    for (const r of this._rings) {
      r.t = 0;
      r.img.setVisible(false);
    }
  }

  destroy(): void {
    this._rain.destroy();
    this._wave.destroy();
    this._bola.destroy();
    this._freeze.destroy();
    this._vortex.destroy();
    for (const r of this._rings) r.img.destroy();
  }
}
