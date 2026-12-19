/**
 * The paint button: a droplet filled with the colour of the water now in use. It shows only once a
 * second water paint is owned (a paint is a prize, won on the Gold Record path) and, since the
 * owner could not hit it ("a little thing on the screen that you kind of aim for but you cannot
 * hit", 2026-12-19), it is a real water TARGET like the gramophone: the aim locks on it and any
 * landed shot or press splashes it and cycles to the next owned paint at once, so shooting it is
 * how the colour changes. It bobs gently, and its hit area is well over 96 px. The first time a
 * paint is won the moment plays (`PaintMoment.ts`) and the droplet flies to this spot. Baked
 * pictures only.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../config';
import { loadPaintArt } from '../../entities/waterParticle/paintArt';
import { spawnPaintSplash } from '../../entities/waterParticle/paintSplash';
import { setActivePaint } from '../../entities/waterParticle/paintState';
import { paintSelected } from '../../systems/funnel';
import { saveManager } from '../../systems/SaveManager';
import { addBaked } from '../../utils/bake';
import { COLOUR } from '../../utils/colour';
import { view } from '../../utils/view';
import { audioOrchestra } from '../../audio/AudioOrchestra';
import { dropKey } from './paintDrop';
import { playPaintMoment } from './PaintMoment';
import {
  DROP_RADIUS,
  MOMENT,
  PAINT_BOB_MS,
  PAINT_BOB_PX,
  PAINT_CYCLE_GAP_MS,
  PAINT_HIT_MS,
  PAINT_HIT_SCALE,
  PAINT_SPLASH,
  PAINT_TARGET_RADIUS,
  PICKER_DEPTH,
  POT_INSET,
  POT_LIFT_SIDEWAYS,
  POT_LIFT_UPRIGHT,
  POT_SIZE,
} from './paint.data';
import {
  cycleReady,
  grantPaint,
  nextPaintId,
  ownedPaintIds,
  paintInUse,
  pickerVisible,
  selectPaint,
} from './paintRules';
import type { GhostPort } from './wallBuy/GhostPort';

/** How many paints were owned when the last Concert scene opened this session (-1 before the first): a rise is a paint just won. */
let ownedBefore = -1;

/** The droplet radius that makes a drop stand `size` px tall. */
const radiusFor = (size: number): number => Math.round((size / POT_SIZE) * DROP_RADIUS);

export class PaintPicker {
  private readonly _pot: Phaser.GameObjects.Image;
  /** The paint whose moment has not played yet: the button stays hidden until it has. */
  private _pending: string | null = null;
  private _lastCycle = -PAINT_CYCLE_GAP_MS;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _port: GhostPort,
  ) {
    this._pot = addBaked(
      _scene,
      dropKey(_scene, paintInUse(saveManager.load()), radiusFor(POT_SIZE)),
    );
    this._pot.setDepth(PICKER_DEPTH);
    _port.onFull = () => this._hit();
    const save = saveManager.load();
    const count = ownedPaintIds(save).length;
    if (ownedBefore >= 0 && count > ownedBefore) this._announce(paintInUse(save));
    ownedBefore = count;
    if (count > 1) this._loadArt();
    this.refresh();
  }

  /** Fetches the painted droplets and splashes (once a second paint is owned) and redraws when they are in. */
  private _loadArt(): void {
    loadPaintArt(this._scene, () => this.refresh());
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

  /** Shows or hides the button by whether a second paint is owned, shows the colour in use, and sets or clears its water target. */
  refresh(): void {
    const save = saveManager.load();
    const visible = pickerVisible(save) && this._pending === null;
    const spot = this._potSpot();
    this._pot
      .setTexture(dropKey(this._scene, paintInUse(save), radiusFor(POT_SIZE)))
      .setPosition(spot.x, spot.y)
      .setVisible(visible);
    if (!visible) this._port.set(null, false);
  }

  /** One frame: the droplet bobs and its target follows it. */
  update(timeMs: number, dtMs: number): void {
    if (!this._pot.visible) return;
    const spot = this._potSpot();
    const y = spot.y + Math.sin((timeMs / PAINT_BOB_MS) * Math.PI * 2) * PAINT_BOB_PX;
    this._pot.setPosition(spot.x, y);
    this._port.set({ x: spot.x, y: spot.y, radius: PAINT_TARGET_RADIUS }, true);
    this._port.update(dtMs);
  }

  /** The paint in use is taken from the save and applied to the water. */
  static apply(): void {
    setActivePaint(paintInUse(saveManager.load()));
  }

  /** Owns and uses paint `id` (the dev tools); plays the moment when it is new; false for an unknown id. */
  grant(id: string): boolean {
    const before = ownedPaintIds(saveManager.load()).length;
    this._loadArt();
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
    this.refresh();
    return true;
  }

  /** A shot or press reached the droplet: splash it and change to the next owned paint (at most once per gap). */
  private _hit(): void {
    const now = this._scene.time.now;
    if (!cycleReady(now, this._lastCycle, PAINT_CYCLE_GAP_MS)) return;
    this._lastCycle = now;
    if (!this.choose(nextPaintId(saveManager.load()))) return;
    this._splash(paintInUse(saveManager.load()));
    audioOrchestra.accent('powerup');
  }

  /** A small burst of droplets in the new colour, a ripple and a squeeze of the button. */
  private _splash(id: string): void {
    const { x, y } = this._pot;
    spawnPaintSplash(this._scene, x, y, id);
    const small = dropKey(this._scene, id, Math.round(DROP_RADIUS * PAINT_SPLASH.dropShare));
    const count = LOW_POWER ? PAINT_SPLASH.lowPowerDrops : PAINT_SPLASH.drops;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const drop = this._scene.add
        .image(x, y, small)
        .setDepth(PICKER_DEPTH + 1)
        .setAngle((a * 180) / Math.PI + 90);
      this._scene.tweens.add({
        targets: drop,
        x: x + Math.cos(a) * PAINT_SPLASH.reach,
        y: y + Math.sin(a) * PAINT_SPLASH.reach,
        alpha: { from: 1, to: 0 },
        duration: PAINT_SPLASH.dropMs,
        ease: 'Quad.Out',
        onComplete: () => drop.destroy(),
      });
    }
    const ring = this._scene.add.circle(x, y, POT_SIZE / 2).setDepth(PICKER_DEPTH + 1);
    ring.setStrokeStyle(PAINT_SPLASH.rippleWidth, COLOUR.cloud);
    this._scene.tweens.add({
      targets: ring,
      scale: PAINT_SPLASH.rippleGrow,
      alpha: { from: 0.9, to: 0 },
      duration: PAINT_SPLASH.rippleMs,
      ease: 'Quad.Out',
      onComplete: () => ring.destroy(),
    });
    this._pot.setScale(PAINT_HIT_SCALE);
    this._scene.tweens.add({
      targets: this._pot,
      scale: 1,
      duration: PAINT_HIT_MS,
      ease: 'Back.Out',
    });
  }
}
