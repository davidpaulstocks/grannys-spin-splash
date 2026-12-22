/**
 * The small progress row under the wave dots: one picture of the wave's creature for each thing it
 * throws. A thing splashed fills its picture in gold from the left; one that got away fades from the
 * right (no red, no cross); what is still to come stands as a dark silhouette.
 */

import type Phaser from 'phaser';

import { COLOUR } from '../../../utils/colour';
import { ART } from '../carnivalArt';
import { meterLayout, type MeterLayout, type ViewBox } from './waveLayout';
import { slotState } from './waveRules';
import { setPicture } from './wavePicture';
import type { WaveTheme } from './waveThemes.data';

const DEPTH = 69;
const POP = 1.5;
const PENDING_ALPHA = 0.55;
const GHOST_ALPHA = 0.2;

interface Slot {
  readonly pic: Phaser.GameObjects.Image;
  readonly rim: Phaser.GameObjects.Image;
  state: 'pending' | 'hit' | 'ghost';
}

export class WaveMeter {
  private _slots: Slot[] = [];
  private _lay: MeterLayout | null = null;
  private _theme: WaveTheme | null = null;
  private _quota = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _view: ViewBox,
  ) {}

  /** The row for a new wave of `quota` things. */
  start(theme: WaveTheme, quota: number): void {
    this._theme = theme;
    this._build(quota);
  }

  /** The wave grew by a thing (the sub-boss): the row gets one more place. */
  grow(quota: number): void {
    if (this._theme && quota !== this._quota) this._build(quota);
  }

  /** Shows `hit` things splashed and `escaped` gone. */
  set(hit: number, escaped: number): void {
    this._slots.forEach((s, i) => {
      const st = slotState(i, this._quota, hit, escaped);
      if (st === s.state) return;
      s.state = st;
      this._paint(s, true);
    });
  }

  show(on: boolean): void {
    for (const s of this._slots) {
      s.pic.setVisible(on);
      s.rim.setVisible(on && s.state === 'hit');
    }
  }

  /** Takes the row down. */
  clear(): void {
    for (const s of this._slots) {
      s.pic.destroy();
      s.rim.destroy();
    }
    this._slots = [];
  }

  /** The row's layout, or null when none is up (for the debug read-out). */
  get layout(): MeterLayout | null {
    return this._lay;
  }

  private _build(quota: number): void {
    const had = this._slots.map((s) => s.state);
    this.clear();
    this._quota = quota;
    const lay = meterLayout(this._view, quota);
    this._lay = lay;
    for (let i = 0; i < quota; i++) {
      const x = lay.x(i);
      const rim = this._scene.add
        .image(x, lay.y, ART.ring)
        .setDepth(DEPTH)
        .setTint(COLOUR.sunnyGold)
        .setDisplaySize(lay.slot + 8, lay.slot + 8)
        .setVisible(false);
      const pic = this._scene.add.image(x, lay.y, ART.droplet).setDepth(DEPTH + 1);
      if (this._theme) setPicture(this._scene, pic, this._theme.icon, lay.slot);
      const slot: Slot = { pic, rim, state: had[i] ?? 'pending' };
      this._slots.push(slot);
      this._paint(slot, false);
    }
  }

  private _paint(s: Slot, pop: boolean): void {
    if (s.state === 'hit') {
      s.pic.clearTint().setAlpha(1);
      s.rim.setVisible(true);
      if (pop)
        this._scene.tweens.add({
          targets: s.pic,
          scale: s.pic.scale * POP,
          duration: 110,
          yoyo: true,
        });
    } else {
      s.rim.setVisible(false);
      s.pic.setTintFill(COLOUR.ink).setAlpha(s.state === 'ghost' ? GHOST_ALPHA : PENDING_ALPHA);
    }
  }
}
