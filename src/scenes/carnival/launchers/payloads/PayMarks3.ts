/**
 * The preview's marks for the phase-3 payloads (`pay` arm), shown by `PayMarks`: a small faint cloud
 * above a rain's ring, a pinball's first two legs as dots marching the way it will fly (spread to reach
 * the end of both, still on a slow phone), a faint band across the screen for a wave, a snowflake in a freeze's ring and spiral arms in a
 * vortex's. (A bola's wide lane is the roller's, drawn by `PayMarks`.) Baked pictures in small pools.
 */

import type Phaser from 'phaser';

import { LOW_POWER } from '../../../../config';
import { BAKED_SCALE } from '../../../../utils/bake';
import { COLOUR } from '../../../../utils/colour';
import { beadPic } from '../../controls/aim/aimArt';
import { CTL } from '../../controls/controls.data';
import { beadsAlong } from '../../controls/previewRules';
import { wantClouds } from '../../standins/standInPictures';
import type { Phase3Marks } from './payPlan4';
import { P3_ART, P3_SIZE, bakePhase3Art } from './phase3Art';

const MARKS = {
  /** The cloud is drawn at this share of the rain's column width; its alpha. */
  cloudShare: 0.7,
  cloudAlpha: 0.85,
  /** The band's alpha; the snowflake's and spiral's. */
  bandAlpha: 0.38,
  iconAlpha: 0.75,
  /** The legs' dots: radius, gap, most, march px/s, and none this near the launcher. */
  dotPx: 4,
  dotGapPx: LOW_POWER ? 30 : 22,
  dots: LOW_POWER ? 30 : 46,
  marchPxS: LOW_POWER ? 0 : 70,
  clearPx: 46,
  /** The band texture's half width, px (`phase3Art.ts`). */
  bandHalfW: 32,
} as const;

/** The length of a line through `points`, px. */
function pathLength(points: readonly { x: number; y: number }[]): number {
  let d = 0;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    if (a && b) d += Math.hypot(b.x - a.x, b.y - a.y);
  }
  return d;
}

export class PayMarks3 {
  private readonly _cloud: Phaser.GameObjects.Image;
  private readonly _band: Phaser.GameObjects.Image;
  private readonly _icon: Phaser.GameObjects.Image;
  private readonly _dots: Phaser.GameObjects.Image[] = [];

  constructor(private readonly _scene: Phaser.Scene) {
    bakePhase3Art(_scene);
    const add = (key: string): Phaser.GameObjects.Image =>
      _scene.add.image(0, 0, key).setDepth(CTL.dotDepth).setVisible(false);
    this._cloud = add(P3_ART.cloud);
    this._band = add(P3_ART.band).setDepth(CTL.dotDepth - 1);
    this._icon = add(P3_ART.flake);
    const dot = beadPic(_scene, MARKS.dotPx);
    for (let i = 0; i < MARKS.dots; i++) this._dots.push(add(dot.key).setScale(dot.scale));
  }

  /** Shows one phase-3 plan's marks, gold when `hot`, faded by `alpha`. */
  show(m: Phase3Marks, hot: boolean, alpha: number): void {
    this.hide();
    const tint = hot ? COLOUR.sunnyGold : 0xffffff;
    if (m.kind === 'cloud') {
      wantClouds(this._scene);
      const k = (m.w * MARKS.cloudShare) / P3_SIZE.cloudW;
      this._cloud
        .setPosition(m.x, m.y)
        .setScale(BAKED_SCALE * k)
        .setAlpha(MARKS.cloudAlpha * alpha);
      this._cloud.setVisible(true);
      return;
    }
    if (m.kind === 'band') {
      this._band
        .setPosition((m.left + m.right) / 2, m.y)
        .setScale(
          (BAKED_SCALE * (m.right - m.left)) / (MARKS.bandHalfW * 2),
          (BAKED_SCALE * m.h) / P3_SIZE.bandH,
        )
        .setTint(tint)
        .setAlpha(MARKS.bandAlpha * alpha)
        .setVisible(true);
      return;
    }
    if (m.kind === 'flake' || m.kind === 'spiral') {
      const key = m.kind === 'flake' ? P3_ART.flake : P3_ART.spiral;
      const r = m.kind === 'flake' ? P3_SIZE.flakeR : P3_SIZE.spiralR;
      const size = m.kind === 'flake' ? P3_SIZE.flakeR : m.r;
      this._icon
        .setTexture(key)
        .setPosition(m.x, m.y)
        .setScale((BAKED_SCALE * size) / r)
        .setRotation(m.kind === 'spiral' ? this._scene.time.now / 1000 : 0)
        .setTint(tint)
        .setAlpha(MARKS.iconAlpha * alpha)
        .setVisible(true);
      return;
    }
    const march = (this._scene.time.now / 1000) * MARKS.marchPxS;
    const gap = Math.max(MARKS.dotGapPx, pathLength(m.points) / MARKS.dots);
    const { beads, total } = beadsAlong(m.points, gap, -march, MARKS.dots);
    let i = 0;
    for (const p of beads) {
      if (p.d < MARKS.clearPx || p.d > total) continue;
      this._dots[i++]?.setPosition(p.x, p.y).setTint(tint).setAlpha(alpha).setVisible(true);
    }
  }

  hide(): void {
    this._cloud.setVisible(false);
    this._band.setVisible(false);
    this._icon.setVisible(false);
    for (const d of this._dots) d.setVisible(false);
  }

  destroy(): void {
    this._cloud.destroy();
    this._band.destroy();
    this._icon.destroy();
    for (const d of this._dots) d.destroy();
  }
}
