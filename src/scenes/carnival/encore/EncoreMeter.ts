/**
 * The Encore's meter, worn by the band strip itself (no new bar): a gold ring of segments fills round each
 * line-up face in turn as the player pops; a face whose ring closes swells once with a glow. The rings
 * follow their faces each frame (the strip slides and bobs) and hide with them. Baked images only.
 */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { METER } from './encore.data';
import { RING_GLOW, RING_R, RING_SEG, RING_TRACK } from './encoreArt';
import { faceFill } from './encoreRules';
import { stripFaces } from './stripFaces';

interface Ring {
  readonly id: string;
  readonly track: Phaser.GameObjects.Image;
  readonly glow: Phaser.GameObjects.Image;
  readonly segs: Phaser.GameObjects.Image[];
  full: boolean;
  swellMs: number;
}

export class EncoreMeter {
  private readonly _rings: Ring[];

  constructor(scene: Phaser.Scene, ids: readonly string[]) {
    this._rings = ids.map((id) => {
      const add = (key: string) =>
        scene.add.image(0, 0, key).setDepth(METER.depth).setVisible(false);
      const segs = Array.from({ length: METER.segments }, (_, k) =>
        add(RING_SEG).setAngle((360 / METER.segments) * k),
      );
      return { id, track: add(RING_TRACK), glow: add(RING_GLOW), segs, full: false, swellMs: 0 };
    });
  }

  /** One frame: `charge` 0 to 1; `away` hides the rings (the faces are on show, or play is over). */
  update(dtMs: number, charge: number, away: boolean): void {
    const faces = stripFaces();
    const n = this._rings.length;
    this._rings.forEach((r, k) => {
      const spot = faces?.faceOf(r.id) ?? null;
      const show = !away && !!spot && spot.shown;
      const fill = faceFill(charge, k, n);
      const on = Math.round(fill * METER.segments);
      const full = on >= METER.segments;
      if (full && !r.full) r.swellMs = METER.swellMs;
      r.full = full;
      r.swellMs = Math.max(0, r.swellMs - dtMs);
      const swell = 1 + (METER.swell - 1) * Math.sin((r.swellMs / METER.swellMs) * Math.PI);
      r.track.setVisible(show);
      r.glow.setVisible(show && full);
      r.segs.forEach((s, i) => s.setVisible(show && i < on));
      if (!show || !spot) return;
      const sc = ((spot.size / 2) * METER.radiusShare * BAKED_SCALE * swell) / RING_R;
      r.track.setPosition(spot.x, spot.y).setScale(sc);
      r.glow.setPosition(spot.x, spot.y).setScale(sc);
      for (const s of r.segs) s.setPosition(spot.x, spot.y).setScale(sc);
    });
  }

  destroy(): void {
    for (const r of this._rings) {
      r.track.destroy();
      r.glow.destroy();
      for (const s of r.segs) s.destroy();
    }
  }
}
