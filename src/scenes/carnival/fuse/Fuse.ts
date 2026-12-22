/** One fuse on the stage: a baked picture, a ring of pips that fill toward the next crack, a glow when ready, and shaking cracks. */

import Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { ART } from '../carnivalArt';
import { FUSE_ART, MAX_CRACK_PICTURES } from './fuseArt';
import {
  createFuse,
  isOpen,
  isReady,
  ringFill,
  type FuseOutcome,
  type FuseState,
} from './fuseRules';
import { PROP_DEPTH } from './sheet.data';
import { FUSE_HIT_RADIUS, FUSE_SIZE_PX, type FuseRow } from './fuses.data';

const PIC_BOX_PX = 160;
const PIPS = 14;
const PIP_RADIUS_X = 54;
const PIP_Y = 64;
const PIP_RADIUS_Y = 12;
const DEPTH = PROP_DEPTH;
const GLOW_PULSE_MS = 700;
const SHAKE_MS = 260;
const SHAKE_PX = 5;
const ENTER_MS = 600;
const ENTER_FROM_PX = 220;

export class Fuse {
  state: FuseState;
  x: number;
  y: number;
  private readonly _pic: Phaser.GameObjects.Image;
  private readonly _cracks: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _sign: Phaser.GameObjects.Image | null;
  private readonly _pips: Phaser.GameObjects.Image[] = [];
  private _shakeMs = 0;
  private _enterMs = ENTER_MS;
  private _wasReady = false;

  constructor(_scene: Phaser.Scene, row: FuseRow, seed: number, x: number, y: number) {
    this.state = createFuse(row, seed);
    this.x = x;
    this.y = y;
    const s = FUSE_SIZE_PX / PIC_BOX_PX;
    this._glow = _scene.add
      .image(x, y, ART.glow)
      .setDepth(DEPTH - 1)
      .setTint(COLOUR.sunnyGold)
      .setScale(BAKED_SCALE * 2)
      .setAlpha(0)
      .setBlendMode(Phaser.BlendModes.ADD);
    this._pic = _scene.add
      .image(x, y, row.look === 'button' ? FUSE_ART.button : FUSE_ART.bottle)
      .setDepth(DEPTH)
      .setScale(BAKED_SCALE * s);
    this._cracks = _scene.add
      .image(x, y, FUSE_ART.crack(1))
      .setDepth(DEPTH + 1)
      .setScale(BAKED_SCALE * s)
      .setVisible(false);
    this._sign =
      row.look === 'button'
        ? _scene.add
            .image(x + 96, y + 30, FUSE_ART.sign)
            .setDepth(DEPTH)
            .setScale(BAKED_SCALE)
        : null;
    for (let i = 0; i < PIPS; i++) {
      this._pips.push(_scene.add.image(x, y, FUSE_ART.pip).setDepth(DEPTH).setScale(BAKED_SCALE));
    }
    this._layoutPips();
  }

  get radius(): number {
    return FUSE_HIT_RADIUS;
  }

  private _layoutPips(): void {
    this._pips.forEach((p, i) => {
      const t = i / (PIPS - 1);
      p.setPosition(
        this.x + (t * 2 - 1) * PIP_RADIUS_X,
        this.y + PIP_Y + Math.sin(t * Math.PI) * PIP_RADIUS_Y,
      );
    });
  }

  /** A bolt reached the fuse (the scene's hit router calls this). */
  hitAt = (x: number, y: number): void => this.onHit?.(this, x, y);
  onHit: ((f: Fuse, x: number, y: number) => void) | null = null;

  /** A shot landed: shake, and show what it did. */
  react(outcome: FuseOutcome): void {
    this._shakeMs = SHAKE_MS;
    if (outcome === 'crack') this._refreshLook();
  }

  private _refreshLook(): void {
    const f = this.state;
    if (f.row.look === 'bottle') {
      this._pic.setScale(BAKED_SCALE * (FUSE_SIZE_PX / PIC_BOX_PX) * (1 + 0.09 * f.cracks));
      return;
    }
    if (isOpen(f)) {
      this._pic.setTexture(FUSE_ART.open);
      this._cracks.setVisible(false);
    } else if (f.cracks > 0) {
      this._cracks
        .setTexture(FUSE_ART.crack(Math.min(MAX_CRACK_PICTURES, f.cracks)))
        .setVisible(true);
    }
  }

  /** Per frame; `nowMs` is live-play time. */
  update(dtMs: number, nowMs: number): void {
    this._enterMs = Math.max(0, this._enterMs - dtMs);
    const enter = this._enterMs / ENTER_MS;
    const dy = this.state.done ? 0 : enter * enter * ENTER_FROM_PX;
    this._shakeMs = Math.max(0, this._shakeMs - dtMs);
    const sh =
      this._shakeMs > 0
        ? Math.sin(this._shakeMs * 0.12) * SHAKE_PX * (this._shakeMs / SHAKE_MS)
        : 0;
    const ready = isReady(this.state, nowMs);
    const stage = this.state.cracks / this.state.row.stages;
    // A bottle that is being shaken trembles more with every stage.
    const tremble = this.state.row.look === 'bottle' ? Math.sin(nowMs * 0.05) * 1.6 * stage : 0;
    this._pic.setPosition(this.x + sh + tremble, this.y + dy);
    this._cracks.setPosition(this.x + sh, this.y + dy);
    this._sign?.setPosition(this.x + 96, this.y + 30 + dy);
    const fill = ringFill(this.state, nowMs);
    const lit = Math.round(fill * PIPS);
    this._pips.forEach((p, i) => {
      p.setAlpha(i < lit ? 1 : 0.18);
      p.y = this.y + PIP_Y + dy + Math.sin((i / (PIPS - 1)) * Math.PI) * PIP_RADIUS_Y;
    });
    const pulse = 0.55 + 0.45 * Math.sin((nowMs / GLOW_PULSE_MS) * Math.PI * 2);
    this._glow.setPosition(this.x, this.y + dy).setAlpha(ready ? 0.55 + 0.4 * pulse : 0);
    this._wasReady = ready;
  }

  /** Whether the fuse was ready on the last frame. */
  get ready(): boolean {
    return this._wasReady;
  }

  destroy(): void {
    for (const o of [
      this._pic,
      this._cracks,
      this._glow,
      ...(this._sign ? [this._sign] : []),
      ...this._pips,
    ])
      o.destroy();
  }
}
