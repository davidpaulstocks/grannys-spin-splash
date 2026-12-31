/**
 * Until the creatures' bodies are up on the stage, the pictures of those who will be bodies are not
 * drawn at all: a villain must never show as his painted sticker for a moment and then swap to his
 * model (docs/GARDEN_SCARECROW_2026-12-30.md). It gives up after `PENDING_GIVE_UP_MS`, so a model that
 * never arrives leaves the sticker, as before. `?bodyhold=0` (where test links work) switches it off.
 */

import Phaser from 'phaser';

import { lookLockOn } from '../../looklock/lookLock';
import { planNow } from '../quality/tierNow';
import { creaturesAsked } from './creaturesFlag';
import { bodyHoldOn, giveUp, holdsBack } from './holdRules';
import { bossOf } from '../bossrig/bossB';
import { bodyOf, isVillain } from './pictures';

type Img = Phaser.GameObjects.Image;

export class PendingBodies {
  private readonly _out: Img[] = [];
  private _ms = 0;
  private _on = true;

  constructor(private readonly _scene: Phaser.Scene) {
    const e = Phaser.Scenes.Events;
    _scene.events.on(e.UPDATE, this._age, this);
    _scene.events.on(e.PRE_RENDER, this._hide, this);
    _scene.events.on(e.RENDER, this._unhide, this);
  }

  private _age(_t: number, dt: number): void {
    this._ms += dt;
  }

  private _hide(): void {
    if (!this._on) return;
    for (const c of this._scene.children.list) {
      if (!(c instanceof Phaser.GameObjects.Image) || !c.visible || !c.active) continue;
      const body = bodyOf(c.texture.key);
      const villain = isVillain(body?.id ?? '') || !!bossOf(c.texture.key);
      if (!holdsBack(!!(body ?? bossOf(c.texture.key)), true, this._ms, undefined, giveUp(undefined, undefined, lookLockOn()), villain)) continue;
      c.setVisible(false);
      this._out.push(c);
    }
  }

  private _unhide(): void {
    for (const c of this._out) if (c.active) c.setVisible(true);
    this._out.length = 0;
  }

  /** The bodies are up (or will not be): the pictures are left as they are. */
  destroy(): void {
    if (!this._on) return;
    this._on = false;
    const e = Phaser.Scenes.Events;
    this._scene.events.off(e.UPDATE, this._age, this);
    this._scene.events.off(e.PRE_RENDER, this._hide, this);
    this._scene.events.off(e.RENDER, this._unhide, this);
    this._unhide();
  }
}

const held = new WeakMap<Phaser.Scene, PendingBodies>();

/** Whether this device will stand the creatures up as bodies (the stage's own test). */
export const bodiesExpected = (): boolean =>
  planNow().bodies && creaturesAsked();

/** Starts holding the pictures back in `scene` (once); called the moment the scene is built, before any 3D module is fetched. */
export function holdBodies(scene: Phaser.Scene): void {
  if (held.has(scene) || !bodyHoldOn() || !bodiesExpected()) return;
  held.set(scene, new PendingBodies(scene));
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => releaseBodies(scene));
}

/** Lets them show again: the bodies stand, or will not. */
export function releaseBodies(scene: Phaser.Scene): void {
  held.get(scene)?.destroy();
  held.delete(scene);
}
