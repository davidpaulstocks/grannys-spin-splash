/**
 * The paint pot: a small round pot near the rig's corner that shows only once a second water paint
 * is owned. Tapping it opens a row of owned paints as swatches (each at least 96 px); tapping a
 * swatch uses that paint for the jet and the splashes and puts the row away. Baked pictures only.
 */

import type Phaser from 'phaser';

import { setActivePaint } from '../../entities/waterParticle/paintState';
import { paintById, paintColour } from '../../entities/waterParticle/paintLook';
import { PAINTS, type PaintDef } from '../../entities/waterParticle/paints.data';
import { paintSelected } from '../../systems/funnel';
import type { InputManager } from '../../systems/InputManager';
import { saveManager } from '../../systems/SaveManager';
import { addBaked, bakeGraphics } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import {
  PICKED_RING,
  PICKER_DEPTH,
  PICKER_OUTLINE,
  POT_INSET,
  POT_LIFT_SIDEWAYS,
  POT_LIFT_UPRIGHT,
  POT_SIZE,
  SWATCH_GAP,
  SWATCH_SIZE,
} from './paint.data';
import { grantPaint, ownedPaintIds, paintInUse, pickerVisible, selectPaint } from './paintRules';

const STRIPES = 6;
const KEY = 'paint-swatch|';

/** Bakes a round swatch of `paint` (its colours as stripes) at `size`; returns the texture key. */
function swatchKey(scene: Phaser.Scene, paint: PaintDef, size: number): string {
  const key = `${KEY}${paint.id}|${size}`;
  bakeGraphics(scene, key, size / 2 + PICKED_RING, (g) => {
    const r = size / 2;
    g.fillStyle(COLOUR.ink, 1).fillCircle(0, 0, r);
    g.fillStyle(COLOUR.cloud, 1).fillCircle(0, 0, r - PICKER_OUTLINE);
    for (let i = 0; i < STRIPES; i++) {
      const colour = paintColour(paint, i / STRIPES) ?? COLOUR.waterBlue;
      const a0 = (i / STRIPES) * Math.PI * 2;
      const a1 = ((i + 1) / STRIPES) * Math.PI * 2;
      g.fillStyle(colour, 1)
        .slice(0, 0, r - PICKER_OUTLINE * 2, a0, a1, false)
        .fillPath();
    }
    if (paint.sparkle > 0) g.fillStyle(0xffffff, 1).fillCircle(-r * 0.3, -r * 0.3, r * 0.1);
  });
  return key;
}

export class PaintPicker {
  private readonly _pot: Phaser.GameObjects.Image;
  private readonly _row: Phaser.GameObjects.Container;
  private _open = false;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _input: InputManager,
  ) {
    this._pot = addBaked(_scene, swatchKey(_scene, paintById('rainbow'), POT_SIZE));
    this._pot.setDepth(PICKER_DEPTH);
    this._pot.setInteractive({ useHandCursor: true });
    this._pot.on('pointerdown', (p: Phaser.Input.Pointer) => this._tapPot(p));
    this._row = _scene.add.container(0, 0).setDepth(PICKER_DEPTH).setVisible(false);
    this.refresh();
  }

  /** Where the pot stands now (the view can change on a turn). */
  private _potSpot(): { x: number; y: number } {
    const lift = view.portrait ? POT_LIFT_UPRIGHT : POT_LIFT_SIDEWAYS;
    return { x: view.left + POT_INSET + POT_SIZE / 2, y: view.bottom - lift };
  }

  /** Shows or hides the pot by whether a second paint is owned, and re-lays the open row. */
  refresh(): void {
    const save = saveManager.load();
    const visible = pickerVisible(save);
    const spot = this._potSpot();
    this._pot.setPosition(spot.x, spot.y).setVisible(visible);
    if (!visible) this._close();
    else if (this._open) this._layoutRow();
  }

  /** The paint in use is taken from the save and applied to the water. */
  static apply(): void {
    setActivePaint(paintInUse(saveManager.load()));
  }

  /** Owns and uses paint `id` (a paint prize's effect, the dev tools); false for an unknown id. */
  grant(id: string): boolean {
    saveManager.save(grantPaint(saveManager.load(), id));
    const ok = this.choose(id);
    this.refresh();
    return ok;
  }

  /** Chooses `id` as the paint in use; false when it is not owned. */
  choose(id: string): boolean {
    const save = saveManager.load();
    const next = selectPaint(save, id);
    if (next === save) return false;
    saveManager.save(next);
    setActivePaint(id);
    paintSelected(id);
    this._close();
    return true;
  }

  private _tapPot(pointer: Phaser.Input.Pointer): void {
    this._claim(pointer);
    if (this._open) this._close();
    else {
      this._open = true;
      this._layoutRow();
    }
  }

  /** Keeps this press from also being a blast, until the finger lifts. */
  private _claim(pointer: Phaser.Input.Pointer): void {
    this._input.claimPointer(pointer.id);
    this._scene.input.once('pointerup', () => this._input.releasePointer(pointer.id));
  }

  private _close(): void {
    this._open = false;
    this._row.setVisible(false);
  }

  private _layoutRow(): void {
    this._row.removeAll(true);
    const save = saveManager.load();
    const inUse = paintInUse(save);
    const spot = this._potSpot();
    const step = SWATCH_SIZE + SWATCH_GAP;
    const owned = ownedPaintIds(save).filter((id) => PAINTS.some((p) => p.id === id));
    owned.forEach((id, i) => {
      const paint = paintById(id);
      const x = spot.x + POT_SIZE / 2 + SWATCH_GAP + SWATCH_SIZE / 2 + i * step;
      const img = addBaked(this._scene, swatchKey(this._scene, paint, SWATCH_SIZE));
      img.setPosition(x, spot.y).setInteractive({ useHandCursor: true });
      img.on('pointerdown', (p: Phaser.Input.Pointer) => {
        this._claim(p);
        this.choose(id);
      });
      this._row.add(img);
      if (id === inUse) {
        const ring = this._scene.add.circle(x, spot.y, SWATCH_SIZE / 2 + PICKED_RING / 2);
        ring.setStrokeStyle(PICKED_RING, COLOUR.sunnyGold);
        this._row.add(ring);
      }
    });
    this._row.setVisible(true);
  }
}
