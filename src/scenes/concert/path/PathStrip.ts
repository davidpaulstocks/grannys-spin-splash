/**
 * The prize path's strip in the Concert HUD: five pips on a dotted road and a Gold Record at the
 * end, with the prize inside it as a silhouette from the first frame. A padlock that breaks
 * sends a spark to the next pip, which pops and turns gold while the mini bus hops onto it. The
 * record shakes harder with every pip and, one pip from the prize, glows, sparkles and shows a
 * bouncing arrow. It is not a button, and every picture on it is baked once (`pathStripArt`).
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { LOW_POWER } from '../../../config';
import type { SaveData } from '../../../types/save';
import { BAKED_SCALE } from '../../../utils/bake';
import { EASE } from '../../../utils/tween';
import type { HudPoint } from '../concertHudLayout';
import { STRIP } from './path.data';
import { addRecord } from './recordImage';
import { bakePathArt, bakeRoad, PATH_ART } from './pathStripArt';
import type { StripLayout } from './pathStripLayout';
import { stripModel, type StripModel } from './pathStripRules';
import { shakeRecord, sparkleAt } from './pathStripFx';
import { addSilhouette } from './pathStripSilhouette';
import { SHAKE_EVERY_MS } from '../prizePath.data';

const COMBO_MAX = 5;

export class PathStrip {
  private readonly _pips: Phaser.GameObjects.Image[] = [];
  private readonly _bus: Phaser.GameObjects.Image;
  private readonly _halo: Phaser.GameObjects.Image;
  private readonly _record: Phaser.GameObjects.Image;
  private readonly _arrow: Phaser.GameObjects.Image;
  private _icon: Phaser.GameObjects.Image | null = null;
  private _model: StripModel;
  private _prizeStep = -1;
  private _owned: readonly string[] = [];
  private readonly _timers: Phaser.Time.TimerEvent[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _layout: StripLayout,
    save: SaveData,
  ) {
    bakePathArt(_scene);
    const d = STRIP.depth;
    const l = _layout;
    const first = l.pips[0];
    const last = l.pips[l.pips.length - 1];
    if (first && last) {
      const width = last.x - first.x;
      const road = _scene.add
        .image((first.x + last.x) / 2, first.y, bakeRoad(_scene, width))
        .setScale(BAKED_SCALE)
        .setDepth(d);
      road.setAlpha(0.8);
    }
    this._halo = _scene.add
      .image(l.record.x, l.record.y, PATH_ART.halo)
      .setScale((l.recordSize / 60) * BAKED_SCALE * 1.3)
      .setDepth(d)
      .setVisible(false);
    this._record = addRecord(_scene, l.recordSize)
      .setPosition(l.record.x, l.record.y)
      .setDepth(d + 1);
    for (const p of l.pips) {
      this._pips.push(
        _scene.add
          .image(p.x, p.y, PATH_ART.pipEmpty)
          .setScale((l.pipSize / 52) * BAKED_SCALE * 1)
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
    this._owned = save.unlockedGuns;
    this._model = stripModel(save);
    this._apply(this._model, null);
    this._timers.push(
      _scene.time.addEvent({ delay: SHAKE_EVERY_MS, loop: true, callback: () => this._shake() }),
      _scene.time.addEvent({ delay: STRIP.sparkleMs, loop: true, callback: () => this._sparkle() }),
    );
  }

  /** Reads the save again: new pips fill (a spark flies from `from` when given), and the record moves on after a claim. */
  refresh(save: SaveData, from: HudPoint | null = null): void {
    this._owned = save.unlockedGuns;
    const next = stripModel(save);
    const before = this._model;
    this._model = next;
    this._apply(next, next.prizeStep === before.prizeStep ? before : null, from);
  }

  /** The strip's current model (for the dev tools and tests). */
  get model(): StripModel {
    return this._model;
  }

  /** Takes everything off the scene. */
  destroy(): void {
    for (const t of this._timers) t.remove();
    this._timers.length = 0;
    for (const o of [...this._pips, this._bus, this._halo, this._record, this._arrow, this._icon]) {
      if (o) this._scene.tweens.killTweensOf(o);
      o?.destroy();
    }
  }

  /** Brings the picture to `model`; pips that were empty in `before` and are filled now fly in and pop. */
  private _apply(model: StripModel, before: StripModel | null, from: HudPoint | null = null): void {
    model.pips.forEach((pip, i) => {
      const image = this._pips[i];
      if (!image) return;
      const wasFilled = before ? before.pips[i]?.kind !== 'empty' : model.pips[i]?.kind !== 'empty';
      const key = this._keyFor(pip.kind);
      if (pip.kind !== 'empty' && !wasFilled) this._fill(image, key, i, from, model.filled);
      else image.setTexture(key);
    });
    this._place(model);
    if (model.prizeStep !== this._prizeStep) this._setIcon(model);
    this._halo.setVisible(model.glow);
    if (model.glow && !LOW_POWER) this._pulseHalo();
    else this._scene.tweens.killTweensOf(this._halo);
  }

  private _keyFor(kind: 'filled' | 'empty' | 'free'): string {
    return kind === 'filled'
      ? PATH_ART.pipFilled
      : kind === 'free'
        ? PATH_ART.pipFree
        : PATH_ART.pipEmpty;
  }

  /** The mini bus parks on the last filled pip; the arrow stands over the last empty one at "1 more". */
  private _place(model: StripModel): void {
    const hop = model.filled - 1;
    const pip = this._layout.pips[Math.max(0, hop)];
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

  /** The record's silhouette: the next prize in Ink, bobbing a little. */
  private _setIcon(model: StripModel): void {
    this._prizeStep = model.prizeStep;
    if (this._icon) {
      this._scene.tweens.killTweensOf(this._icon);
      this._icon.destroy();
    }
    const l = this._layout;
    const icon = addSilhouette(
      this._scene,
      model.prize,
      l.recordSize * STRIP.iconShare,
      this._owned,
    )
      .setPosition(l.record.x, l.record.y)
      .setAlpha(STRIP.iconAlpha)
      .setDepth(STRIP.depth + 2);
    this._icon = icon;
    this._scene.tweens.add({
      targets: icon,
      y: l.record.y - STRIP.iconBob,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  private _pulseHalo(): void {
    const scene = this._scene;
    scene.tweens.killTweensOf(this._halo);
    const base = (this._layout.recordSize / 60) * BAKED_SCALE * 1.3;
    this._halo.setScale(base * STRIP.glowFrom);
    scene.tweens.add({
      targets: this._halo,
      scale: base * STRIP.glowTo,
      duration: STRIP.glowMs,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.InOut',
    });
  }

  /** A short burst of shaking, as hard as the pips filled say. */
  private _shake(): void {
    const px = this._model.shakePx;
    if (px <= 0 || !this._scene.sys.isActive()) return;
    shakeRecord(
      this._scene,
      this._icon ? [this._record, this._icon] : [this._record],
      this._layout.record.x,
      px,
    );
  }

  /** A sparkle rises off a glowing record. */
  private _sparkle(): void {
    if (!this._model.glow || LOW_POWER || !this._scene.sys.isActive()) return;
    const l = this._layout;
    sparkleAt(this._scene, l.record.x, l.record.y, (l.recordSize / 2) * 0.9);
  }
}
