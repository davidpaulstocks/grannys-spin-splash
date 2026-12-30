/**
 * The depth stage: shadows, size by height, light on the paintings, life in the bodies, and a backdrop
 * at three depths. It dresses the pictures just before the scene is drawn and puts them back just
 * after, so everything that reads a creature between frames (aim, hits, pops) finds it untouched.
 */

import Phaser from 'phaser';

import { view } from '../../../utils/view';
import type { CarnivalFire } from '../CarnivalFire';
import type { CarnivalTarget } from '../CarnivalTarget';
import type { TargetField } from '../TargetField';
import { BackdropLayers, findBackdrop } from './backdropLayers';
import { BODY, HAZE, LAYERS } from './depth.data';
import { depthParts } from './depthArm';
import { bodyLook, leanFor, sizeAt, tumbleWidth } from './depthRules';
import { bakeHaze } from './hazeArt';
import { ShadowLayer } from './ShadowLayer';
import { VolumeBake } from './volumeBake';

type Img = Phaser.GameObjects.Image;

/** The scene's own fields this reads (protected there). */
interface Probe {
  _placeId?: string;
  _field?: TargetField;
  _fire?: CarnivalFire;
  _coldOpen?: { _actor?: { _body: Img | null } } | null;
}

/** How a body has been moving, followed smoothly. */
interface Life {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ageS: number;
  /** Seconds since it was sent flying. */
  flungS: number;
}

/** A picture as the game left it, to be put back. */
interface Was {
  img: Img;
  key: string;
  sx: number;
  sy: number;
  rot: number;
}

export class DepthStage {
  private readonly _p: Probe;
  private readonly _life = new WeakMap<CarnivalTarget, Life>();
  private readonly _shadows: ShadowLayer;
  private readonly _was: Was[] = [];
  private readonly _bake: VolumeBake;
  private readonly _layers = new BackdropLayers();
  private _haze: Img | null = null;
  private _hazeOf = '';
  private _ageS = 0;
  private _shown = true;
  private _parts = depthParts();

  constructor(private readonly _scene: Phaser.Scene) {
    this._p = _scene as unknown as Probe;
    this._bake = new VolumeBake(_scene);
    this._shadows = new ShadowLayer(_scene);
    const e = Phaser.Scenes.Events;
    _scene.events.on(e.POST_UPDATE, this._step, this);
    _scene.events.on(e.PRE_RENDER, this._dress, this);
    _scene.events.on(e.RENDER, this._undress, this);
    _scene.events.once(e.SHUTDOWN, this.destroy, this);
  }

  /** Shows or hides all of it at once: the same moment with and without (debug hook). */
  show(on: boolean): void {
    this._shown = on;
    if (on) return;
    this._layers.release();
    this._shadows.hide();
    this._haze?.setVisible(false);
  }

  /** The read-out for tests and the debug hook. */
  info(): Record<string, unknown> {
    return {
      parts: this._parts,
      shadows: this._shadows.shown,
      baked: this._bake.count,
      bakeMs: Math.round(this._bake.spentMs * 10) / 10,
      lean: this._layers.lean,
    };
  }

  private _step(_time: number, delta: number): void {
    if (!this._shown) return;
    this._haze?.setVisible(true);
    const dt = Math.min(delta, 50) / 1000;
    this._ageS += dt;
    this._parts = depthParts();
    const k = 1 - Math.exp((-dt * 1000) / BODY.followTauMs);
    for (const t of this._p._field?.list ?? []) this._follow(t, dt, k);
    this._stepBackdrop(dt);
  }

  private _follow(t: CarnivalTarget, dt: number, k: number): void {
    const l = this._life.get(t);
    if (!l) {
      this._life.set(t, { x: t.x, y: t.y, vx: 0, vy: 0, ageS: 0, flungS: 0 });
      return;
    }
    if (dt > 0) {
      l.vx += ((t.x - l.x) / dt - l.vx) * k;
      l.vy += ((t.y - l.y) / dt - l.vy) * k;
    }
    l.x = t.x;
    l.y = t.y;
    l.ageS += dt;
    if (t.state === 'flung') l.flungS += dt;
  }

  private _stepBackdrop(dt: number): void {
    const back = findBackdrop(this._scene);
    this._layers.follow(this._parts.layers ? back : null);
    const f = this._p._fire;
    if (this._parts.layers && f) {
      const want = leanFor(
        (f.aimX - view.centreX) / (view.width / 2),
        (f.aimY - view.centreY) / (view.height / 2),
        this._ageS,
      );
      const e = 1 - Math.exp((-dt * 1000) / LAYERS.tauMs);
      const { x, y } = this._layers.lean;
      this._layers.lean = { x: x + (want.x - x) * e, y: y + (want.y - y) * e };
    }
    this._stepHaze(back);
  }

  /** Made for the picture that is up, and again when the scene swaps it for a better one. */
  private _stepHaze(back: Img | null): void {
    const of = this._parts.haze && back ? back.texture.key : '';
    if (of === this._hazeOf) return;
    this._hazeOf = of;
    this._haze?.destroy();
    this._haze = null;
    const key = of && back ? bakeHaze(this._scene, back) : null;
    if (!key) return;
    this._haze = this._scene.add
      .image(view.centreX, view.centreY, key)
      .setDepth(HAZE.depth)
      .setDisplaySize(view.width + 40, view.height + 40);
  }

  private _dress(): void {
    if (!this._shown) return;
    this._bake.frame();
    this._shadows.begin(this._p._placeId ?? '');
    for (const t of this._p._field?.list ?? []) if (t.alive && t.image.visible) this._body(t);
    this._shadows.end();
    const villain = this._p._coldOpen?._actor?._body;
    if (villain?.active) this._light(villain, villain.texture.key, true);
  }

  private _body(t: CarnivalTarget): void {
    const img = t.image;
    const f = this._p._field?.bounds;
    const l = this._life.get(t);
    if (!f) return;
    const key = img.texture.key;
    this._light(img, key, t.state !== 'dying');
    const { scaleX, scaleY, rotation } = img;
    let sx = scaleX;
    let sy = scaleY;
    let rot = rotation;
    if (t.isBoss) {
      // His weak point is aimed at on his body: he only breathes.
      const b = Math.sin(this._ageS * BODY.breathHz * Math.PI * 2) * BODY.bossBreath;
      sx *= 1 - b;
      sy *= 1 + b;
    } else {
      const look = bodyLook(l?.vx ?? 0, l?.vy ?? 0, l?.ageS ?? 0, (t.id * 0.37) % 1);
      const s = sizeAt(img.y, f);
      const flying = t.state === 'flung' && t.exit?.tumble !== false;
      sx *= s * (flying ? tumbleWidth(l?.flungS ?? 0) : look.sx);
      sy *= s * (flying ? 1 : look.sy);
      if (!flying) rot += look.rot;
    }
    img.setScale(sx, sy).setRotation(rot);
    this._shadows.add(t, key, f);
  }

  /** Notes `img` as it is, and gives it its lit picture when it has one. */
  private _light(img: Img, key: string, lit: boolean): void {
    this._was.push({ img, key, sx: img.scaleX, sy: img.scaleY, rot: img.rotation });
    const vol = lit && this._parts.volume ? this._bake.keyFor(key) : null;
    if (vol) img.setTexture(vol);
  }

  private _undress(): void {
    for (const w of this._was) {
      if (!w.img.active) continue;
      if (w.img.texture.key !== w.key) w.img.setTexture(w.key);
      w.img.setScale(w.sx, w.sy).setRotation(w.rot);
    }
    this._was.length = 0;
  }

  destroy(): void {
    const e = Phaser.Scenes.Events;
    this._scene.events.off(e.POST_UPDATE, this._step, this);
    this._scene.events.off(e.PRE_RENDER, this._dress, this);
    this._scene.events.off(e.RENDER, this._undress, this);
    this._undress();
    this._layers.release();
    this._haze?.destroy();
    this._shadows.destroy();
    this._bake.destroy();
  }
}
