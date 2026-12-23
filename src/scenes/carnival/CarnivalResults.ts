/**
 * The beat after a villain has got away (his patience ran out and he left): one picture, no words.
 * He laughs over the cage exactly as it stands (a padlock already broken stays broken and is shown
 * as a pale ghost, the ones left hang gold), and the green retry arrow presses itself after a few
 * seconds; a press takes it sooner. Play then goes on from the last wave with nothing lost. The
 * layout and the timing are in `resultsRules.ts`.
 */

import type Phaser from 'phaser';

import { createButton } from '../../ui/Button';
import { CountdownBar } from '../../ui/CountdownBar';
import { view } from '../../utils/view';
import { CAGE_PICTURES } from '../show/cageArt';
import { CAGE_ASPECT, PADLOCK_ASPECT } from './arc.data';
import { bossRowFor } from './bosses/placeBossRules';
import { ART } from './carnivalArt';
import { leaderKey } from './carnivalLoad';
import { claim, unclaim } from './controls/schemeTypes';
import { LOST, lostLayout, lostStep, type LostState } from './resultsRules';
import { targetDef } from './targets.data';

const DEPTH = 90;

export class CarnivalResults {
  active = false;
  private _parts: Phaser.GameObjects.GameObject[] = [];
  private _villain: Phaser.GameObjects.Image | null = null;
  private _villainY = 0;
  private _bar: CountdownBar | null = null;
  private _s: LostState = { ms: 0, pressed: false };

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _placeId: string,
  ) {}

  /** Shows the cage as it stands, `locksBroken` of its three padlocks gone, under the villain of `round`. */
  show(locksBroken: number, round: number): void {
    this.hide();
    this.active = true;
    this._s = { ms: 0, pressed: false };
    const scene = this._scene;
    const lay = lostLayout({ w: view.width, h: view.height }, view.centreX, view.centreY);
    const has = (k: string | undefined): k is string => !!k && scene.textures.exists(k);
    const add = (x: number, y: number, key: string, h: number): Phaser.GameObjects.Image => {
      const img = scene.add.image(x, y, key).setDepth(DEPTH + 1);
      img.setScale(h / img.height);
      this._parts.push(img);
      return img;
    };
    const veil = scene.add
      .image(view.centreX, view.centreY, ART.dim)
      .setDisplaySize(view.width + 8, view.height + 8)
      .setAlpha(LOST.veilAlpha)
      .setDepth(DEPTH);
    this._parts.push(veil);
    const def = targetDef(bossRowFor(this._placeId, round).defId);
    const pose = [def.poses?.laugh, def.poses?.windup, def.poses?.idle].find(has);
    if (pose) {
      this._villain = add(lay.villain.x, lay.villain.y, pose, lay.villain.h);
      this._villainY = lay.villain.y;
    }
    const [back, front, lock] = CAGE_PICTURES;
    if (has(back?.key)) {
      add(lay.cage.x, lay.cage.y, back.key, lay.cage.h).setDisplaySize(
        lay.cage.h * CAGE_ASPECT,
        lay.cage.h,
      );
    }
    const singer = leaderKey(this._placeId);
    if (has(singer)) add(lay.cage.x, lay.cage.y + lay.cage.h * 0.08, singer, lay.cage.h * 0.62);
    if (has(front?.key)) {
      add(lay.cage.x, lay.cage.y, front.key, lay.cage.h).setDisplaySize(
        lay.cage.h * CAGE_ASPECT,
        lay.cage.h,
      );
    }
    if (has(lock?.key)) {
      lay.locks.forEach((p, i) => {
        const img = add(p.x, p.y, lock.key, lay.lockH).setDisplaySize(
          lay.lockH * PADLOCK_ASPECT,
          lay.lockH,
        );
        if (i < locksBroken) img.setAlpha(LOST.brokenAlpha).setTintFill(LOST.brokenTint);
      });
    }
    const retry = createButton(scene, {
      x: lay.button.x,
      y: lay.button.y,
      label: '',
      icon: 'retry',
      variant: 'primary',
      size: 'xl',
      minWidth: LOST.buttonW,
      expandHitArea: false,
      pointerGuard: { claimPointer: claim, releasePointer: unclaim },
      onClick: () => {
        this._s.pressed = true;
      },
    });
    retry.setDepth(DEPTH + 2);
    this._parts.push(retry);
    this._bar = new CountdownBar(scene, lay.bar.x, lay.bar.y, LOST.barW, DEPTH + 2);
    this._bar.start(LOST.holdMs);
  }

  hide(): void {
    this.active = false;
    for (const p of this._parts) p.destroy();
    this._parts = [];
    this._bar?.destroy();
    this._bar = null;
    this._villain = null;
  }

  /** Returns true on the frame the beat is over (the countdown ran out, or the arrow was pressed). */
  update(dtMs: number): boolean {
    if (!this.active) return false;
    const over = lostStep(this._s, dtMs);
    const laugh = Math.sin((this._s.ms / 1000) * LOST.laughHz * Math.PI * 2);
    this._villain?.setY(this._villainY + laugh * LOST.laughPx);
    return over;
  }

  destroy(): void {
    this.hide();
  }
}
