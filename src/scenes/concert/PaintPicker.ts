/**
 * The paint button: a small droplet filled with the colour of the water now in use. It shows only
 * once a second water paint is owned (a paint is a prize, won on the Gold Record path), and the
 * first time one is won the moment plays (`PaintMoment.ts`: the water changes colour with a burst
 * and the droplet flies to this button), so the player knows what the button is. Tapping it opens a
 * row of owned paints as droplets (each at least 96 px); tapping one uses that paint for the jet and
 * the splashes and puts the row away. Baked pictures only.
 */

import type Phaser from 'phaser';

import { setActivePaint } from '../../entities/waterParticle/paintState';
import { PAINTS } from '../../entities/waterParticle/paints.data';
import { paintSelected } from '../../systems/funnel';
import type { InputManager } from '../../systems/InputManager';
import { saveManager } from '../../systems/SaveManager';
import { addBaked } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import { dropKey } from './paintDrop';
import { playPaintMoment } from './PaintMoment';
import {
  DROP_RADIUS,
  MOMENT,
  PICKED_RING,
  PICKER_DEPTH,
  POT_INSET,
  POT_LIFT_SIDEWAYS,
  POT_LIFT_UPRIGHT,
  POT_SIZE,
  SWATCH_GAP,
  SWATCH_SIZE,
} from './paint.data';
import { grantPaint, ownedPaintIds, paintInUse, pickerVisible, selectPaint } from './paintRules';

/** How many paints were owned when the last Concert scene opened this session (-1 before the first): a rise is a paint just won. */
let ownedBefore = -1;

/** The droplet radius that makes a drop stand `size` px tall. */
const radiusFor = (size: number): number => Math.round((size / POT_SIZE) * DROP_RADIUS);

export class PaintPicker {
  private readonly _pot: Phaser.GameObjects.Image;
  private readonly _row: Phaser.GameObjects.Container;
  private _open = false;
  /** The paint whose moment has not played yet: the button stays hidden until it has. */
  private _pending: string | null = null;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _input: InputManager,
  ) {
    this._pot = addBaked(
      _scene,
      dropKey(_scene, paintInUse(saveManager.load()), radiusFor(POT_SIZE)),
    );
    this._pot.setDepth(PICKER_DEPTH);
    this._pot.setInteractive({ useHandCursor: true });
    this._pot.on('pointerdown', (p: Phaser.Input.Pointer) => this._tapPot(p));
    this._row = _scene.add.container(0, 0).setDepth(PICKER_DEPTH).setVisible(false);
    const save = saveManager.load();
    const count = ownedPaintIds(save).length;
    if (ownedBefore >= 0 && count > ownedBefore) this._announce(paintInUse(save));
    ownedBefore = count;
    this.refresh();
  }

  /** Where the button stands now (the view can change on a turn). */
  private _potSpot(): { x: number; y: number } {
    const lift = view.portrait ? POT_LIFT_UPRIGHT : POT_LIFT_SIDEWAYS;
    return { x: view.left + POT_INSET + POT_SIZE / 2, y: view.bottom - lift };
  }

  /** Plays the won-a-paint moment a beat after the scene opens, then lets the button appear. */
  private _announce(id: string): void {
    this._pending = id;
    this._scene.time.delayedCall(MOMENT.delayMs, () => {
      playPaintMoment(this._scene, id, this._potSpot(), () => {
        this._pending = null;
        this.refresh();
        this._scene.tweens.add({
          targets: this._pot,
          scale: { from: 1.5, to: 1 },
          duration: 300,
          ease: 'Back.Out',
        });
      });
    });
  }

  /** Shows or hides the button by whether a second paint is owned, shows the colour in use, and re-lays the open row. */
  refresh(): void {
    const save = saveManager.load();
    const visible = pickerVisible(save) && this._pending === null;
    const spot = this._potSpot();
    this._pot
      .setTexture(dropKey(this._scene, paintInUse(save), radiusFor(POT_SIZE)))
      .setPosition(spot.x, spot.y)
      .setVisible(visible);
    if (!visible) this._close();
    else if (this._open) this._layoutRow();
  }

  /** The paint in use is taken from the save and applied to the water. */
  static apply(): void {
    setActivePaint(paintInUse(saveManager.load()));
  }

  /** Owns and uses paint `id` (the dev tools); plays the moment when it is new; false for an unknown id. */
  grant(id: string): boolean {
    const before = ownedPaintIds(saveManager.load()).length;
    saveManager.save(grantPaint(saveManager.load(), id));
    const ok = this.choose(id);
    if (ok && ownedPaintIds(saveManager.load()).length > before) {
      ownedBefore = ownedPaintIds(saveManager.load()).length;
      this._announce(id);
    }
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
    this.refresh();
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
      const x = spot.x + POT_SIZE / 2 + SWATCH_GAP + SWATCH_SIZE / 2 + i * step;
      const img = addBaked(this._scene, dropKey(this._scene, id, radiusFor(SWATCH_SIZE)));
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
