/**
 * The Encore's charge made visible, beside the meter rings: a spark on each segment as it lights, a hop
 * and a ring in the friend's colour (and a chime) when its ring closes, and the READY beat before it
 * fires: a ring round the whole strip pulsing gold, the faces bouncing in turn, a rising roll of notes.
 * Baked images only (the ring round the strip is baked once at its size).
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../../audio/AudioOrchestra';
import { BAKED_SCALE, bakeGraphicsRect } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { familyOf } from '../../bandpower/bandPowerRules';
import { FAMILY_TINT } from '../../bandpower/perkArt';
import type { CarnivalFx } from '../../CarnivalFx';
import { METER } from '../encore.data';
import { SPARK } from '../encoreArt';
import { faceFill } from '../encoreRules';
import { stripFaces } from '../stripFaces';
import { FILL, READY, READY_MS } from './encoreClear.data';

export class EncoreCharge {
  private readonly _lit: number[];
  private _frame: Phaser.GameObjects.Image | null = null;
  private _readyMs = 0;
  private _note = 0;
  private _hop: number[];
  /** Times the READY beat showed (the debug read-out). */
  readies = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
    private readonly _ids: readonly string[],
    private readonly _light: boolean,
  ) {
    this._lit = _ids.map(() => 0);
    this._hop = _ids.map(() => 0);
  }

  /** One frame: `charge` 0 to 1; `ready` the meter is full and waiting to fire; `away` hides it all. */
  update(dtMs: number, charge: number, ready: boolean, away: boolean): void {
    const faces = stripFaces();
    const n = this._ids.length;
    this._ids.forEach((id, k) => {
      const on = Math.round(faceFill(charge, k, n) * METER.segments);
      const was = this._lit[k] ?? 0;
      this._lit[k] = on;
      const spot = faces?.faceOf(id);
      if (away || !spot || !spot.shown || on <= was) return;
      // A spark on the newest segment, round the face at its angle.
      const a = -Math.PI / 2 + ((on - 0.5) / METER.segments) * Math.PI * 2;
      const r = (spot.size / 2) * METER.radiusShare;
      this._spark(spot.x + Math.cos(a) * r, spot.y + Math.sin(a) * r);
      if (on >= METER.segments && was < METER.segments) {
        faces?.hop(id, FILL.fullHop);
        this._fx.ring(spot.x, spot.y, 1.3, FAMILY_TINT[familyOf(id)]);
        audioOrchestra.guestNote('triangle', k % 3, FILL.chimeGain);
      }
    });
    if (ready && !away) this._ready(dtMs);
    else this._unready();
  }

  /** How long the READY beat has shown, ms. */
  get readyMs(): number {
    return this._readyMs;
  }

  /** Whether the READY beat has run its length (the Encore may fire). */
  get readyDone(): boolean {
    return this._readyMs >= READY_MS;
  }

  private _spark(x: number, y: number): void {
    const s = this._scene;
    const img = s.add
      .image(x, y, SPARK)
      .setDepth(READY.depth + 1)
      .setScale(0.2);
    s.tweens.add({
      targets: img,
      scale: (FILL.sparkPx * BAKED_SCALE) / 44,
      angle: 90,
      alpha: 0,
      duration: FILL.sparkMs,
      onComplete: () => img.destroy(),
    });
  }

  private _ready(dtMs: number): void {
    const faces = stripFaces();
    const spots = this._ids.map((id) => faces?.faceOf(id)).filter((f) => !!f && f.shown);
    if (this._readyMs === 0) {
      this.readies++;
      audioOrchestra.guestNote('snare_roll', null, READY.gain);
    }
    this._readyMs += dtMs;
    if (spots.length === 0) return;
    const xs = spots.map((f) => f?.x ?? 0);
    const ys = spots.map((f) => f?.y ?? 0);
    const half = Math.max(...spots.map((f) => (f?.size ?? 0) / 2)) * METER.radiusShare;
    const w = Math.max(...xs) - Math.min(...xs) + half * 2 + READY.padPx * 2;
    const h = Math.max(...ys) - Math.min(...ys) + half * 2 + READY.padPx * 2;
    this._frameAt(
      (Math.min(...xs) + Math.max(...xs)) / 2,
      (Math.min(...ys) + Math.max(...ys)) / 2,
      w,
      h,
    );
    // The faces bounce in turn.
    this._ids.forEach((id, k) => {
      this._hop[k] = (this._hop[k] ?? 0) - dtMs;
      if ((this._hop[k] ?? 0) > 0) return;
      this._hop[k] = READY.hopMs;
      this._scene.time.delayedCall(k * READY.hopStaggerMs, () =>
        stripFaces()?.hop(id, READY.hopScale),
      );
    });
    this._note -= dtMs;
    if (this._note <= 0) {
      this._note = READY.noteGapMs;
      const step = Math.floor(this._readyMs / READY.noteGapMs);
      audioOrchestra.guestNote('flute_stac', step % 5, READY.gain, 67 + step * 2);
    }
  }

  private _frameAt(x: number, y: number, w: number, h: number): void {
    const key = `enc_ready_${Math.round(w / 8)}x${Math.round(h / 8)}`;
    bakeGraphicsRect(this._scene, key, w / 2 + 14, h / 2 + 14, (g) => {
      const r = Math.min(w, h) / 2;
      g.lineStyle(16, COLOUR.sunnyGold, 0.3).strokeRoundedRect(-w / 2, -h / 2, w, h, r);
      g.lineStyle(9, COLOUR.ink, 0.9).strokeRoundedRect(-w / 2, -h / 2, w, h, r);
      g.lineStyle(5, COLOUR.sunnyGold, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, r);
    });
    if (!this._frame || this._frame.texture.key !== key) {
      this._frame?.destroy();
      this._frame = this._scene.add.image(x, y, key).setDepth(READY.depth);
    }
    const pulse = this._light
      ? 1
      : 1 + 0.05 * Math.sin((this._readyMs / READY.pulseMs) * Math.PI * 2);
    this._frame
      .setPosition(x, y)
      .setScale(pulse)
      .setAlpha(0.75 + 0.25 * Math.abs(Math.sin(this._readyMs / 190)));
  }

  private _unready(): void {
    this._readyMs = 0;
    this._note = 0;
    this._hop = this._ids.map(() => 0);
    this._frame?.destroy();
    this._frame = null;
  }

  destroy(): void {
    this._unready();
  }
}
