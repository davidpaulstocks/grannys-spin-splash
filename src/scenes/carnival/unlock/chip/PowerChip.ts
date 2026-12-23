/**
 * The upgrade chip (docs/CARNIVAL_ECONOMY_LOOP_STRATEGY.md 5.3; the owner: "you upgrade the gun, it
 * feels different"): at the catch it pops in under the launcher's name, on a dark plate with a Mint Green
 * rim: a ring in the tier's colour grows from the old size (a Cloud disc) to the new round a Mint Green
 * up-arrow that hops once, the lightning bolt the menus use for POWER, and the POWER number rolling up
 * from the old launcher's to the new one's; then "+N" pops beside it. It follows the name's place and
 * scale and leaves with it (hidden, or fading at the dock). No words, no percent sign; baked pictures
 * and baked glyphs only. Numbers in `chip.data.ts`, rules in `chipRules.ts`.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR_HEX } from '../../../../utils/colour';
import { view } from '../../../../utils/view';
import { bakeGlyphs } from '../../../../ui/GlyphRow';
import { heard } from '../../late/econDebug';
import { launcherDef } from '../../launchers/launcherDefs';
import { moneyText } from '../../purse/purseRules';
import { RollingNumber } from '../../purse/RollingNumber';
import { NAME } from '../name/name.data';
import { CHIP } from './chip.data';
import { CHIP_ART, RING_ART_R, bakeChipArt, chipPlate } from './chipArt';
import {
  arrowHop,
  chipPlus,
  chipPop,
  chipPower,
  chipScale,
  chipShows,
  ringRadius,
} from './chipRules';

/** Where the chip hangs: the top centre under the name, the name's scale and alpha (null: no name). */
export interface ChipAnchor {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
  readonly alpha: number;
}

/** The characters a POWER number and its "+N" can need, baked ahead of the catch. */
const CHARS = '0123456789.,KMBT+';

export class PowerChip {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _plate: Phaser.GameObjects.Image;
  private readonly _disc: Phaser.GameObjects.Image;
  private readonly _ring: Phaser.GameObjects.Image;
  private readonly _arrow: Phaser.GameObjects.Image;
  private readonly _bolt: Phaser.GameObjects.Image;
  private readonly _num: RollingNumber;
  private readonly _plus: RollingNumber;
  private _t = -1;
  private _from = 0;
  private _to = 0;
  private _w = 0;

  constructor(private readonly _scene: Phaser.Scene) {
    bakeChipArt(_scene);
    bakeGlyphs(_scene, 'displayM', COLOUR_HEX.cloud, COLOUR_HEX.ink, CHARS);
    bakeGlyphs(_scene, 'displayM', COLOUR_HEX.mintGreen, COLOUR_HEX.ink, CHARS);
    const img = (key: string): Phaser.GameObjects.Image =>
      _scene.make.image({ x: 0, y: 0, key }, false).setScale(BAKED_SCALE);
    this._plate = img('__DEFAULT');
    this._disc = img(CHIP_ART.disc);
    this._ring = img(CHIP_ART.ring);
    this._arrow = img(CHIP_ART.arrow);
    this._bolt = img(CHIP_ART.bolt);
    this._num = new RollingNumber(_scene, 'displayM', COLOUR_HEX.cloud, COLOUR_HEX.ink);
    this._plus = new RollingNumber(_scene, 'displayM', COLOUR_HEX.mintGreen, COLOUR_HEX.ink);
    this._box = _scene.add
      .container(0, 0, [
        this._plate,
        this._disc,
        this._ring,
        this._arrow,
        this._bolt,
        this._num.box,
        this._plus.box,
      ])
      .setDepth(CHIP.depth)
      .setVisible(false);
  }

  /** Showing now (the debug read-out). */
  get shown(): boolean {
    return this._box.visible;
  }

  /** The catch: launcher `newId` in her hands in place of `oldId`, its ring in `colour` (no chip unless it is a step up). */
  start(oldId: string, newId: string, colour: number): void {
    const from = launcherDef(oldId)?.powerRating ?? 0;
    const to = launcherDef(newId)?.powerRating ?? 0;
    if (!chipShows(from, to)) return this.hide();
    this._from = from;
    this._to = to;
    this._t = 0;
    this._ring.setTint(colour);
    this._num.set(moneyText(Math.max(from, to)));
    const numW = this._num.width;
    this._num.set(moneyText(from));
    const inner = RING_ART_R * 2 + CHIP.gapPx + CHIP.boltPx + CHIP.gapPx + numW;
    const plate = chipPlate(this._scene, inner + CHIP.padPx * 2);
    this._w = plate.w;
    this._plate.setTexture(plate.key);
    const left = -plate.w / 2 + CHIP.padPx;
    const ringX = left + RING_ART_R;
    this._disc.setPosition(ringX, 0);
    this._ring.setPosition(ringX, 0);
    this._arrow.setPosition(ringX, 0);
    this._bolt.setPosition(ringX + RING_ART_R + CHIP.gapPx + CHIP.boltPx / 2, 0);
    this._num.box.setPosition(ringX + RING_ART_R + CHIP.gapPx * 2 + CHIP.boltPx, 0);
    this._plus.set(`+${moneyText(to - from)}`);
    this._plus.box.setPosition(plate.w / 2 + CHIP.gapPx, 0).setVisible(false);
    this._box.setVisible(true).setAlpha(0);
    heard('chip');
    console.info(`[econ] chip ${oldId}>${newId} power=${from}>${to}`);
  }

  /** One frame, real ms, hanging under `at` (null: the name has gone, and the chip goes with it). */
  update(dtMs: number, at: ChipAnchor | null): void {
    if (this._t < 0) return;
    if (!at) return this.hide();
    this._t += dtMs;
    const t = this._t;
    this._num.set(moneyText(chipPower(this._from, this._to, t)));
    this._num.update(dtMs);
    this._ring.setScale((BAKED_SCALE * ringRadius(t)) / RING_ART_R);
    this._arrow.setY(arrowHop(t));
    const plus = chipPlus(this._from, this._to, t);
    this._plus.box
      .setVisible(plus.scale > 0)
      .setScale(plus.scale)
      .setAlpha(plus.alpha);
    this._plus.update(dtMs);
    const s = chipScale(at.scale, NAME.dockScale) * chipPop(t);
    const plusW = plus.scale > 0 ? CHIP.gapPx + this._plus.width : 0;
    const half = (this._w / 2) * s;
    const lo = view.left + CHIP.edgePx + half;
    const hi = view.right - CHIP.edgePx - half - plusW * s;
    const x = lo > hi ? (view.left + view.right) / 2 : Math.min(hi, Math.max(lo, at.x));
    const y = Math.min(
      at.y + (CHIP.plateH / 2) * s,
      view.bottom - CHIP.edgePx - (CHIP.plateH / 2) * s,
    );
    this._box.setPosition(x, y).setScale(s).setAlpha(at.alpha);
  }

  /** Gone at once. */
  hide(): void {
    this._t = -1;
    this._box.setVisible(false);
  }

  destroy(): void {
    this._num.destroy();
    this._plus.destroy();
    this._box.destroy();
  }
}
