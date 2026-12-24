/**
 * A mega on screen (the `pay` arm; rules in `mega.ts`): from the moment it leaves, a marker on the
 * ground where it will land tightens to its splash and a shadow grows under it; where it lands it
 * thumps (the splash and the camera knock are `LauncherFx`'s), and from stage 2 an aftershock ring
 * wider still follows, hitting what the landing missed. Baked pictures, a few of each.
 */

import type Phaser from 'phaser';

import { lightFx } from '../../../../systems/lightFx';
import { waterSound } from '../../../../audio/WaterSound';
import { BAKED_SCALE } from '../../../../utils/bake';
import { DESIGN_WIDTH } from '../../../../utils/view';
import type { Bolt, Hittable } from '../../controls/fire.types';
import { dashedPic, reticlePic } from '../../controls/aim/aimArt';
import { LOOK_ART, SHADOW_PX } from '../../projlook/bakeLook';
import { SHADOW } from '../../projlook/look.data';
import type { SplashAt } from './ClusterFx';
import { speedMulFor } from '../flight/flightTimeRules';
import { aftershockOf, landingOf, megaMarker } from './mega';
import { MEGA } from './payload.data';

const MARKS = 3;
const DEPTH = { marker: 29.5, shadow: 29.4, centre: 29.6 } as const;
const SHAKE_MS = 140;
const SHAKE_PER_UNIT = 0.0008;
/** How loud the landing's thump and the aftershock's are (the blaster's own one-shot). */
const THUMP = 1;
const AFTER_THUMP = 0.6;

interface Mark {
  marker: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Image;
  /** The target on the spot itself (the ring is often wider than the screen). */
  centre: Phaser.GameObjects.Image;
  bolt: Bolt | null;
  x: number;
  y: number;
  total: number;
  splash: number;
}

interface After {
  bolt: Bolt;
  x: number;
  y: number;
  r: number;
  t: number;
  tint: number;
  shake: number;
}

/** -1 (left) to 1 (right) for a sound at screen x. */
const panOf = (x: number): number => Math.max(-1, Math.min(1, (x / DESIGN_WIDTH) * 2 - 1));

export class MegaFx {
  private readonly _marks: Mark[];
  private readonly _after: After[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _splash: SplashAt,
  ) {
    const img = (key: string, depth: number): Phaser.GameObjects.Image =>
      _scene.add.image(0, 0, key).setDepth(depth).setVisible(false);
    this._marks = Array.from({ length: MARKS }, () => ({
      marker: img('__DEFAULT', DEPTH.marker),
      shadow: img(LOOK_ART.shadow, DEPTH.shadow),
      centre: img(reticlePic(_scene, MEGA.centrePx).key, DEPTH.centre),
      bolt: null,
      x: 0,
      y: 0,
      total: 1,
      splash: 0,
    }));
  }

  /**
   * Bolt `b` is in flight: a mega not yet marked puts its marker down where it will land, in `tint`
   * (`fromCup`: set off late from a trebuchet's cup, it is timed again from there for its 850 ms).
   */
  watch(b: Bolt, tint: number, fromCup: boolean): void {
    if (!b.mega || this._marks.some((q) => q.bolt === b)) return;
    if (fromCup) b.speed = speedMulFor('mega', b.left);
    const m = this._marks.find((q) => !q.bolt) ?? this._marks[0];
    if (!m) return;
    const at = landingOf(b.x, b.y, b.angle, b.left);
    Object.assign(m, {
      bolt: b,
      x: at.x,
      y: at.y,
      total: Math.max(1, b.left),
      splash: b.splash ?? 0,
    });
    const pic = dashedPic(this._scene, Math.max(1, m.splash), MEGA.markerDashes);
    m.marker.setTexture(pic.key).setTint(tint);
    m.centre.setTint(tint);
    m.shadow.setTexture(LOOK_ART.shadow);
    this._place(m, 0);
  }

  /** Mega `b` has landed at (x, y): its marker goes, the thump, and from its stage the aftershock to come (once). */
  landed(b: Bolt, x: number, y: number, tint: number): void {
    if (!b.mega) return;
    const a = aftershockOf(b.aftershock ?? 0);
    b.mega = false;
    b.aftershock = 0;
    waterSound.blast(panOf(x), THUMP);
    if (!a) return;
    const bolt: Bolt = { ...b, hits: new Set(b.hits) };
    const shake = (b.shake ?? 0) * MEGA.aftershockShake;
    this._after.push({ bolt, x, y, r: a.r, t: a.ms / 1000, tint, shake });
  }

  /** One frame: markers tighten and shadows grow; aftershocks come due. `dt` seconds. */
  update(dt: number, things: readonly Hittable[]): void {
    for (const m of this._marks) {
      if (!m.bolt) continue;
      if (!m.bolt.alive || !m.bolt.mega) {
        m.bolt = null;
        m.marker.setVisible(false);
        m.shadow.setVisible(false);
        m.centre.setVisible(false);
        continue;
      }
      this._place(m, 1 - Math.max(0, m.bolt.left) / m.total);
    }
    for (let i = this._after.length - 1; i >= 0; i--) {
      const a = this._after[i] as After;
      a.t -= dt;
      if (a.t > 0) continue;
      this._after.splice(i, 1);
      this._splash(a.bolt, a.x, a.y, things, a.tint, a.r, true);
      waterSound.blast(panOf(a.x), AFTER_THUMP);
      if (a.shake > 0 && !lightFx())
        this._scene.cameras.main.shake(SHAKE_MS, a.shake * SHAKE_PER_UNIT);
    }
  }

  private _place(m: Mark, progress: number): void {
    const k = megaMarker(progress, m.splash);
    const pic = dashedPic(this._scene, Math.max(1, m.splash), MEGA.markerDashes);
    m.marker
      .setPosition(m.x, m.y)
      .setScale((pic.scale * k.ring) / Math.max(1, m.splash))
      .setRotation(progress * Math.PI * 0.5)
      .setAlpha(k.ringAlpha)
      .setVisible(true);
    const s = (k.shadow / SHADOW_PX) * BAKED_SCALE;
    m.shadow
      .setPosition(m.x, m.y)
      .setScale(s, s * SHADOW.flat)
      .setAlpha(k.shadowAlpha)
      .setVisible(true);
    const c = reticlePic(this._scene, MEGA.centrePx);
    m.centre
      .setPosition(m.x, m.y)
      .setScale(c.scale * k.centre)
      .setAlpha(k.ringAlpha)
      .setVisible(true);
  }

  clear(): void {
    this._after.length = 0;
    for (const m of this._marks) {
      m.bolt = null;
      m.marker.setVisible(false);
      m.shadow.setVisible(false);
      m.centre.setVisible(false);
    }
  }

  destroy(): void {
    for (const m of this._marks) {
      m.marker.destroy();
      m.shadow.destroy();
      m.centre.destroy();
    }
  }
}
