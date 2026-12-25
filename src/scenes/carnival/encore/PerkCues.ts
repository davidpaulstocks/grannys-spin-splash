/**
 * The perks, seen: when a line-up perk does its work (`perkCue`), a small cue shows where it happened and
 * the musician who gave it hops in the band strip. Brass: a horn blast of rings where the shield was
 * knocked open; strings: a sparkle on the PERFECT; percussion: a drum ring the size of the longer splash;
 * woodwind: the heart flies in from the face, with a swirl of notes; keys: a gold shine on the face. The
 * family's badge pops up with each, so it reads as the band's doing. Each family at most once in its
 * `CUE_GAP_MS`. Baked images and the effects' own pools only.
 */

import type Phaser from 'phaser';

import { audioOrchestra } from '../../../audio/AudioOrchestra';
import { BAKED_SCALE } from '../../../utils/bake';
import type { PerkFamily } from '../bandpower/bandpower.data';
import { familyOf } from '../bandpower/bandPowerRules';
import { BADGE_R, FAMILY_TINT, badgeKey, bakeBandPower } from '../bandpower/perkArt';
import type { CarnivalFx } from '../CarnivalFx';
import { CUE_GAP_MS } from './encore.data';
import { NOTE_R, SPARK, bakeEncore, noteKey } from './encoreArt';
import { cueDue } from './encoreRules';
import { listenPerkCues } from './perkCue';
import { stripFaces } from './stripFaces';

const DEPTH = 45;

export class PerkCues {
  private readonly _last = new Map<PerkFamily, number>();
  /** Cues shown (the debug read-out). */
  shown: PerkFamily[] = [];

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _fx: CarnivalFx,
    private readonly _ids: readonly string[],
    private readonly _light: boolean,
  ) {
    bakeBandPower(_scene);
    bakeEncore(_scene);
    listenPerkCues((f, x, y, r) => this.cue(f, x, y, r));
  }

  /** Shows the cue of `family` at (x, y) (at its musician's face when no place is given). */
  cue(family: PerkFamily, x?: number, y?: number, r?: number): void {
    const id = this._ids.find((i) => familyOf(i) === family);
    if (!id) return;
    const now = this._scene.time.now;
    if (!cueDue(this._last.get(family), now, CUE_GAP_MS[family] ?? 600)) return;
    this._last.set(family, now);
    this.shown.push(family);
    const faces = stripFaces();
    faces?.hop(id);
    const face = faces?.faceOf(id);
    const at =
      x !== undefined && y !== undefined ? { x, y } : face ? { x: face.x, y: face.y } : null;
    if (!at) return;
    const tint = FAMILY_TINT[family];
    if (family === 'brass') {
      this._fx.ring(at.x, at.y, 1.3, tint);
      this._scene.time.delayedCall(90, () => this._fx.ring(at.x, at.y, 2, tint));
      audioOrchestra.guestNote('trumpet_stac', 0, 0.22);
    } else if (family === 'percussion') {
      this._fx.ring(at.x, at.y, Math.max(1, (r ?? 120) / 60), tint);
    } else if (family === 'strings') {
      this._sparkle(at.x, at.y, 5);
    } else if (family === 'woodwind' && face) {
      this._swirl(face.x, face.y);
    } else if (family === 'keys') {
      this._sparkle(at.x, at.y, 3);
    }
    if (x !== undefined) this._badge(at.x, at.y - 46, family);
  }

  /** The family's badge pops up over the place and floats off. */
  private _badge(x: number, y: number, f: PerkFamily): void {
    const s = this._scene;
    const img = s.add
      .image(x, y, badgeKey(f))
      .setDepth(DEPTH)
      .setScale(0.1 * BAKED_SCALE);
    s.tweens.add({
      targets: img,
      scale: (BAKED_SCALE * 34) / BADGE_R,
      duration: 180,
      ease: 'Back.Out',
    });
    s.tweens.add({
      targets: img,
      y: y - 34,
      alpha: 0,
      delay: 520,
      duration: 360,
      onComplete: () => img.destroy(),
    });
  }

  private _sparkle(x: number, y: number, n: number): void {
    const s = this._scene;
    const count = this._light ? Math.min(2, n) : n;
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2;
      const img = s.add
        .image(x, y, SPARK)
        .setDepth(DEPTH)
        .setScale(BAKED_SCALE * 0.5);
      s.tweens.add({
        targets: img,
        x: x + Math.cos(a) * 64,
        y: y + Math.sin(a) * 64,
        scale: BAKED_SCALE * 1.5,
        angle: 90,
        alpha: 0,
        duration: 460,
        ease: 'Quad.Out',
        onComplete: () => img.destroy(),
      });
    }
  }

  /** A swirl of the woodwind's notes round its face (the heart flies from there). */
  private _swirl(x: number, y: number): void {
    const s = this._scene;
    const count = this._light ? 2 : 4;
    for (let k = 0; k < count; k++) {
      const img = s.add
        .image(x, y, noteKey('woodwind'))
        .setDepth(DEPTH)
        .setScale((BAKED_SCALE * 26) / (NOTE_R * 2));
      const a0 = (k / count) * Math.PI * 2;
      const o = { t: 0 };
      s.tweens.add({
        targets: o,
        t: 1,
        duration: 700,
        delay: k * 50,
        onUpdate: () => {
          const a = a0 + o.t * Math.PI * 2;
          img.setPosition(
            x + Math.cos(a) * 40 * (0.5 + o.t),
            y + Math.sin(a) * 40 * (0.5 + o.t) - o.t * 30,
          );
          img.setAlpha(1 - o.t);
        },
        onComplete: () => img.destroy(),
      });
    }
    audioOrchestra.guestNote('flute_stac', 2, 0.22);
  }

  destroy(): void {
    listenPerkCues(null);
  }
}
