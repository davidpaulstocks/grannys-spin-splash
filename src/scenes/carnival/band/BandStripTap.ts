/**
 * A tap on the band strip opens the Band screen (paused, as the pause card's way in pauses it). The strip
 * sits where a right thumb rests, so a throw must never be lost to it: its zone claims the press (no
 * scheme reads it as a wall press), a press that slides more than `HOLD_SLOP_PX` is handed straight to
 * the blaster as a pull begun where the finger first landed (`ControlScheme.beginPull`), and only a
 * quick still tap opens the Band. A quick tap down here was never a throw anyone wanted: it lands below
 * the play line, where nothing flies.
 */

import type Phaser from 'phaser';

import { HOLD_SLOP_PX } from '../../../ui/hold/pressHold';
import { claim, unclaim } from '../controls/schemeTypes';
import type { StripGeom } from './bandStripRules';
import { tapOpens } from './stripTapGate';

/** What the tap needs of the blaster: hand over a press that became a pull. */
export interface PullTaker {
  beginPull(p: Phaser.Input.Pointer, anchor: { x: number; y: number }, downAt: number): boolean;
}

/** A tap held longer than this is a hesitation, not a tap: it opens nothing (ms). */
const TAP_MAX_MS = 700;

interface Press {
  readonly id: number;
  readonly x: number;
  readonly y: number;
  readonly at: number;
}

export class BandStripTap {
  private readonly _zone: Phaser.GameObjects.Zone;
  private _press: Press | null = null;
  private readonly _zoneRect: StripGeom['zone'];
  private readonly _move = (p: Phaser.Input.Pointer): void => {
    const h = this._press;
    if (!h || p.id !== h.id) return;
    if (Math.hypot(p.worldX - h.x, p.worldY - h.y) <= HOLD_SLOP_PX) return;
    // A pull: the blaster takes it from where it began, as if the strip were not there.
    this._press = null;
    unclaim(p.id);
    this._taker()?.beginPull(p, { x: h.x, y: h.y }, h.at);
  };
  private readonly _up = (p: Phaser.Input.Pointer): void => {
    const h = this._press;
    if (!h || p.id !== h.id) return;
    this._press = null;
    unclaim(p.id);
    const z = this._zoneRect;
    const inZone =
      p.worldX >= z.x && p.worldX <= z.x + z.w && p.worldY >= z.y && p.worldY <= z.y + z.h;
    if (tapOpens(this._scene.time.now - h.at, inZone, TAP_MAX_MS)) this._open({ x: h.x, y: h.y });
  };

  constructor(
    private readonly _scene: Phaser.Scene,
    g: StripGeom,
    private readonly _open: (from: { x: number; y: number }) => void,
    private readonly _taker: () => PullTaker | null,
  ) {
    const z = g.zone;
    this._zoneRect = z;
    this._zone = _scene.add
      .zone(z.x + z.w / 2, z.y + z.h / 2, z.w, z.h)
      .setDepth(41)
      .setInteractive({ useHandCursor: true });
    this._zone.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this._press) return;
      claim(p.id);
      this._press = { id: p.id, x: p.worldX, y: p.worldY, at: _scene.time.now };
    });
    _scene.input.on('pointermove', this._move);
    _scene.input.on('pointerup', this._up);
    _scene.input.on('pointerupoutside', this._up);
  }

  /** Off while the strip is hidden (the end of a place, results) or touring. */
  setEnabled(on: boolean): void {
    if (this._zone.input) this._zone.input.enabled = on;
    if (!on && this._press) {
      unclaim(this._press.id);
      this._press = null;
    }
  }

  destroy(): void {
    this._scene.input.off('pointermove', this._move);
    this._scene.input.off('pointerup', this._up);
    this._scene.input.off('pointerupoutside', this._up);
    this._zone.destroy();
  }
}
