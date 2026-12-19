/**
 * The path strip in the Concert HUD: one pip for each padlock of the place on a dotted road, and
 * the place's treasure chest at its end. A padlock that breaks sends a spark to the next pip, which
 * pops and turns gold while the mini bus hops onto it; one pip from the chest the last carries a
 * bouncing arrow. It is not a button, and every picture on it is baked once (`pathStripArt`).
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import type { SaveData } from '../../../types/save';
import { BAKED_SCALE } from '../../../utils/bake';
import { EASE } from '../../../utils/tween';
import { bakeBusArt, chestKey } from '../busArt';
import type { HudPoint } from '../concertHudLayout';
import { STRIP } from './path.data';
import { bakePathArt, bakeRoad, PATH_ART } from './pathStripArt';
import type { StripLayout } from './pathStripLayout';
import { stripModel, type StripModel } from './pathStripRules';

const COMBO_MAX = 5;

export class PathStrip {
  private readonly _pips: Phaser.GameObjects.Image[] = [];
  private readonly _bus: Phaser.GameObjects.Image;
  private readonly _chest: Phaser.GameObjects.Image;
  private readonly _arrow: Phaser.GameObjects.Image;
  private _model: StripModel;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _layout: StripLayout,
    private readonly _placeId: string,
    save: SaveData,
  ) {
    bakePathArt(_scene);
    bakeBusArt(_scene);
    const d = STRIP.depth;
    const l = _layout;
    const first = l.pips[0];
    const last = l.pips[l.pips.length - 1];
    if (first && last) {
      const width = last.x - first.x;
      _scene.add
        .image((first.x + last.x) / 2, first.y, bakeRoad(_scene, width))
        .setScale(BAKED_SCALE)
        .setDepth(d)
        .setAlpha(0.8);
    }
    this._chest = _scene.add.image(l.chest.x, l.chest.y, chestKey(_scene, false)).setDepth(d + 1);
    this._chest.setScale(l.chestSize / this._chest.height);
    for (const p of l.pips) {
      this._pips.push(
        _scene.add
          .image(p.x, p.y, PATH_ART.pipEmpty)
          .setScale((l.pipSize / 52) * BAKED_SCALE)
          .setDepth(d + 1),
      );
    }
    this._bus = _scene.add
      .image(0, 0, PATH_ART.bus)
      .setScale((l.pipSize / 20) * BAKED_SCALE * 0.95)
      .setDepth(d + 2)
      .setVisible(false);
    this._arrow = _scene.add
      .image(0, 0, PATH_ART.arrow)
      .setScale((l.pipSize / 30) * BAKED_SCALE)
      .setDepth(d + 2)
      .setVisible(false);
    this._model = stripModel(save, this._placeId);
    this._apply(this._model, null);
  }

  /** Reads the save again: new pips fill (a spark flies from `from` when given). */
  refresh(save: SaveData, from: HudPoint | null = null): void {
    const next = stripModel(save, this._placeId);
    const before = this._model;
    this._model = next;
    this._apply(next, before.pips.length === next.pips.length ? before : null, from);
  }

  /** The strip's current model (for the dev tools and tests). */
  get model(): StripModel {
    return this._model;
  }

  /** Takes everything off the scene. */
  destroy(): void {
    for (const o of [...this._pips, this._bus, this._chest, this._arrow]) {
      this._scene.tweens.killTweensOf(o);
      o.destroy();
    }
  }

  /** Brings the picture to `model`; pips that were empty in `before` and are filled now fly in and pop. */
  private _apply(model: StripModel, before: StripModel | null, from: HudPoint | null = null): void {
    model.pips.forEach((pip, i) => {
      const image = this._pips[i];
      if (!image) return;
      const wasFilled = before ? before.pips[i]?.kind === 'filled' : pip.kind === 'filled';
      const key = pip.kind === 'filled' ? PATH_ART.pipFilled : PATH_ART.pipEmpty;
      if (pip.kind === 'filled' && !wasFilled) this._fill(image, key, i, from, model.filled);
      else image.setTexture(key);
    });
    this._place(model);
  }

  /** The mini bus parks on the last filled pip; the arrow stands over the last empty one at "1 more". */
  private _place(model: StripModel): void {
    const pip = this._layout.pips[Math.max(0, model.filled - 1)];
    if (pip)
      this._bus.setPosition(pip.x, pip.y - this._layout.pipSize * 0.9).setVisible(model.filled > 0);
    const empty = this._layout.pips[model.filled];
    const showArrow = model.oneMore && empty !== undefined;
    this._arrow.setVisible(showArrow);
    this._scene.tweens.killTweensOf(this._arrow);
    if (showArrow && empty) {
      const y = empty.y - this._layout.pipSize * 1.1;
      this._arrow.setPosition(empty.x, y);
      this._scene.tweens.add({
        targets: this._arrow,
        y: y - STRIP.arrowBounce,
        duration: 380,
        yoyo: true,
        repeat: -1,
        ease: EASE.standardOut,
      });
    }
  }

  /** A pip turns gold: a spark flies in from the broken padlock, the pip pops and the bus hops over. */
  private _fill(
    image: Phaser.GameObjects.Image,
    key: string,
    index: number,
    from: HudPoint | null,
    filled: number,
  ): void {
    const scene = this._scene;
    const rest = image.scaleX;
    const land = (): void => {
      image.setTexture(key);
      scene.tweens.add({
        targets: image,
        scale: rest * STRIP.popScale,
        duration: STRIP.popMs / 2,
        yoyo: true,
        ease: EASE.bouncy,
      });
      this._hopBus(index);
      audioOrchestra.accent('combo', Math.min(COMBO_MAX, Math.max(1, filled)));
    };
    if (!from) {
      land();
      return;
    }
    const spark = scene.add
      .image(from.x, from.y, PATH_ART.spark)
      .setScale(BAKED_SCALE)
      .setDepth(STRIP.depth + 3);
    scene.tweens.add({
      targets: spark,
      x: image.x,
      y: image.y,
      duration: STRIP.sparkMs,
      ease: EASE.standardOut,
      onComplete: () => {
        spark.destroy();
        land();
      },
    });
  }

  /** The bus hops onto pip `index` in an arc, puffing a note. */
  private _hopBus(index: number): void {
    const pip = this._layout.pips[index];
    if (!pip) return;
    const y = pip.y - this._layout.pipSize * 0.9;
    this._bus.setVisible(true);
    this._scene.tweens.killTweensOf(this._bus);
    this._scene.tweens.add({
      targets: this._bus,
      x: pip.x,
      duration: STRIP.busHopMs,
      ease: EASE.standardOut,
    });
    this._scene.tweens.add({
      targets: this._bus,
      y: { from: this._bus.y, to: y },
      duration: STRIP.busHopMs,
      ease: 'Sine.Out',
      onUpdate: (tween) => {
        this._bus.y = y - Math.sin(tween.progress * Math.PI) * STRIP.busHop;
      },
      onComplete: () => this._bus.setY(y),
    });
  }
}
