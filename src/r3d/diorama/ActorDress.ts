/**
 * Puts the creatures on the stage: sized by where they stand, lit, alive in the body, each with a small
 * shadow on the lawn. As the depth stage does, it dresses the pictures just before the scene is drawn
 * and puts them back just after, so the aim, the hits and the pops never see any of it.
 */

import { oneBombNow } from '../../scenes/carnival/onebomb/onebombRules';
import Phaser from 'phaser';

import type { CarnivalTarget } from '../../scenes/carnival/CarnivalTarget';
import type { TargetField } from '../../scenes/carnival/TargetField';
import { bodyLook, nearness } from '../../scenes/carnival/depth/depthRules';
import { VolumeBake } from '../../scenes/carnival/depth/volumeBake';
import { isCovered } from '../../scenes/carnival/launchers/payloads/creatureHold';
import { view } from '../../utils/view';
import { MID } from '../project';
import { DIMS } from './diorama.data';
import { actorSize, dropFor, type Stage } from './dioramaRules';
import type { StageLayer } from './StageLayer';

type Img = Phaser.GameObjects.Image;
interface Life {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ageS: number;
}
interface Was {
  img: Img;
  key: string;
  sx: number;
  sy: number;
  rot: number;
}

const FOLLOW_MS = 110;
/** The creatures' own depth in the scene is above this. */
const UNDER = 5;

export class ActorDress {
  private readonly _life = new WeakMap<CarnivalTarget, Life>();
  private readonly _was: Was[] = [];
  private readonly _dims: [Img, number][] = [];
  private readonly _bake: VolumeBake;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _layer: StageLayer,
    private readonly _field: () => TargetField | undefined,
  ) {
    this._bake = new VolumeBake(_scene);
    const e = Phaser.Scenes.Events;
    _scene.events.on(e.PRE_RENDER, this._dress, this);
    _scene.events.on(e.RENDER, this._undress, this);
  }

  /** Follows every creature and lays its shadow; before the stage is drawn. */
  step(s: Stage, dtMs: number): void {
    const field = this._field();
    const dt = Math.min(dtMs, 50) / 1000;
    const k = 1 - Math.exp((-dt * 1000) / FOLLOW_MS);
    this._layer.beginDrops();
    for (const t of field?.list ?? []) {
      this._follow(t, dt, k);
      if (!field || !t.alive || !t.image.visible || t.state !== 'live') continue;
      // Where a throw is one bomb each shadow lies on its own row (`onebomb/RowShadows.ts`).
      if (isCovered(t) || oneBombNow()) continue;
      const feet = MID.y - (t.image.y + t.size / 2);
      const tall = field.bounds.bottom - field.bounds.top;
      const d = dropFor(t.size, Math.max(0, feet - s.floorY), tall);
      this._layer.drop(t.image.x - MID.x, s.floorY, d.halfW, d.halfD, d.dark * t.image.alpha);
    }
    this._layer.endDrops();
  }

  private _follow(t: CarnivalTarget, dt: number, k: number): void {
    const l = this._life.get(t);
    if (!l) return void this._life.set(t, { x: t.x, y: t.y, vx: 0, vy: 0, ageS: 0 });
    if (dt > 0) {
      l.vx += ((t.x - l.x) / dt - l.vx) * k;
      l.vy += ((t.y - l.y) / dt - l.vy) * k;
    }
    l.x = t.x;
    l.y = t.y;
    l.ageS += dt;
  }

  /** The game's darkening over the backdrop, held down for the drawing of this frame. */
  private _lighten(): void {
    const dark = { carn_dim: 0, carn_vignette: 0 };
    let tint = 0xffffff;
    for (const o of this._scene.children.list) {
      if (!(o instanceof Phaser.GameObjects.Image) || !o.visible) continue;
      const key = o.texture.key as keyof typeof DIMS;
      const most = DIMS[key];
      // Under the creatures or over the edges only: a whole screen's own dimming (a card, a win) is let be.
      if (most === undefined || o.displayWidth < view.width) continue;
      if (key === 'carn_dim' && o.depth > UNDER) continue;
      const shade = Math.min(o.alpha, most);
      // On a lean device the still stage takes them (not red corners: a hit's must be seen over everything); otherwise they are only held down.
      const taken = this._layer.plated && (key === 'carn_dim' || !o.isTinted);
      if (key === 'carn_dim') tint = o.tintTopLeft;
      if (taken) dark[key] = Math.max(dark[key], shade);
      else if (o.alpha <= most) continue;
      this._dims.push([o, o.alpha]);
      o.setAlpha(taken ? 0 : shade);
    }
    this._layer.darken(dark.carn_dim, tint, dark.carn_vignette);
  }

  private _dress(): void {
    this._lighten();
    const field = this._field();
    if (!field) return;
    this._bake.frame();
    for (const t of field.list) {
      const img = t.image;
      if (!t.alive || !img.visible) continue;
      const key = img.texture.key;
      this._was.push({ img, key, sx: img.scaleX, sy: img.scaleY, rot: img.rotation });
      const lit = this._layer.sharp && t.state !== 'dying' ? this._bake.keyFor(key) : null;
      if (lit) img.setTexture(lit);
      // His weak point is aimed at on his body: a villain keeps his own size.
      if (t.isBoss) continue;
      const l = this._life.get(t);
      const k = actorSize(nearness(img.y, field.bounds));
      const b = bodyLook(l?.vx ?? 0, l?.vy ?? 0, l?.ageS ?? 0, (t.id * 0.37) % 1);
      const flung = t.state === 'flung';
      img.setScale(img.scaleX * k * (flung ? 1 : b.sx), img.scaleY * k * (flung ? 1 : b.sy));
      if (!flung) img.setRotation(img.rotation + b.rot);
    }
  }

  private _undress(): void {
    for (const [o, a] of this._dims) if (o.active) o.setAlpha(a);
    this._dims.length = 0;
    for (const w of this._was) {
      if (!w.img.active) continue;
      if (w.img.texture.key !== w.key) w.img.setTexture(w.key);
      w.img.setScale(w.sx, w.sy).setRotation(w.rot);
    }
    this._was.length = 0;
  }

  destroy(): void {
    const e = Phaser.Scenes.Events;
    this._scene.events.off(e.PRE_RENDER, this._dress, this);
    this._scene.events.off(e.RENDER, this._undress, this);
    this._undress();
    this._bake.destroy();
  }
}
