/** The WAVE CLEAR stamp: a gold badge with the wave's stars, slammed down above the banner word, then gone. */

import type Phaser from 'phaser';

import { BAKED_SCALE } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { WAVE_ART, bakeWaveArt } from './waveArt';
import type { WaveLayout } from './waveLayout';
import type { Stars } from './waveRules';

const DEPTH = 67;
const EARNED_TINT = 0xffd34a;
const STAR_SPREAD = 46;
const STAR_UP = 6;
const SLAM_MS = 260;
const HOLD_MS = 900;
const GONE_MS = 260;

export class WaveStamp {
  constructor(private readonly _scene: Phaser.Scene) {
    bakeWaveArt(_scene);
  }

  /** Slams the stamp down with `stars` of three earned (the rest dark). */
  play(lay: WaveLayout, stars: Stars): void {
    const sc = this._scene;
    const base = (lay.stampR / 64) * BAKED_SCALE;
    const badge = sc.add
      .image(lay.stampX, lay.stampY, WAVE_ART.stamp)
      .setDepth(DEPTH)
      .setScale(base * 2.4)
      .setAlpha(0)
      .setAngle(-14);
    const parts: Phaser.GameObjects.Image[] = [badge];
    for (let i = 0; i < 3; i++) {
      const dx = (i - 1) * STAR_SPREAD * (lay.stampR / 64);
      const dy = (i === 1 ? -STAR_UP : STAR_UP) * (lay.stampR / 64);
      const star = sc.add
        .image(lay.stampX + dx, lay.stampY + dy, WAVE_ART.star)
        .setDepth(DEPTH + 1)
        .setScale(base * 1.5)
        .setAlpha(0)
        .setTint(i < stars ? EARNED_TINT : COLOUR.softSlate);
      parts.push(star);
    }
    const star0 = parts.slice(1);
    sc.tweens.add({
      targets: badge,
      scale: base,
      alpha: 1,
      angle: -4,
      duration: SLAM_MS,
      ease: 'Back.easeOut',
    });
    star0.forEach((st, i) =>
      sc.tweens.add({
        targets: st,
        alpha: 1,
        scale: base * 1.5 * (i < stars ? 1.0 : 0.85),
        duration: 180,
        delay: SLAM_MS * 0.6 + i * 110,
        ease: 'Back.easeOut',
      }),
    );
    sc.tweens.add({
      targets: parts,
      alpha: 0,
      delay: SLAM_MS + HOLD_MS,
      duration: GONE_MS,
      onComplete: () => parts.forEach((p) => p.destroy()),
    });
  }
}
