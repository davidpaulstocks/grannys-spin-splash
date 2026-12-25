/**
 * The first full blast ever is a set piece: a quarter-second of slow motion on the release, the camera
 * kicks in and back, the band plays a one-time flourish, an extra shower of coins falls, and the blast's
 * own big "xN" stamp (`BlastFx`, which counts the pops for every full blast) lands this once inside a
 * swelling gold halo with rays and two rings, so it reads as the big moment it is. After it the lesson's
 * hand never shows again (the save's `chargeFirstBlast`).
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { view } from '../../../utils/view';
import type { ScenePieces } from '../sceneHosts';
import { FIRST_BLAST } from './chargeLesson.data';
import { LESSON_ART, warmLessonArt } from './lessonArt';

/** Just under the blast's stamp (`BlastFx` draws it at 92). */
const DEPTH = 91;
const GOLD = 0xffc93c;
const CLOUD = 0xf5f2e8;

export class FirstBlast {
  private _busyUntil = -1;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _p: ScenePieces,
  ) {
    warmLessonArt(_scene);
  }

  /** True from the release until the halo has gone. */
  get busy(): boolean {
    return this._scene.time.now < this._busyUntil;
  }

  /** The first full blast has left the launcher. */
  play(): void {
    const s = this._p.state;
    s.slowMs = Math.max(s.slowMs, FIRST_BLAST.slowMs);
    s.slowScale = FIRST_BLAST.slowScale;
    const light = lightFx();
    this._p.fx().coinRain(light ? FIRST_BLAST.coinRainLow : FIRST_BLAST.coinRain);
    this._p.audio.accent('full', 5);
    this._scene.time.delayedCall(220, () => this._p.audio.accent('cheer'));
    this._zoomKick();
    this._busyUntil = this._scene.time.now + FIRST_BLAST.stampAfterMs + FIRST_BLAST.haloMs;
    this._scene.time.delayedCall(FIRST_BLAST.stampAfterMs, () => this._halo(light));
  }

  private _zoomKick(): void {
    const cam = this._scene.cameras.main;
    const base = cam.zoom;
    this._scene.tweens.add({
      targets: cam,
      zoom: base * (1 + FIRST_BLAST.zoomKick),
      duration: FIRST_BLAST.zoomMs / 2,
      ease: 'Quad.Out',
      yoyo: true,
      onComplete: () => cam.setZoom(base),
    });
  }

  /** Where the blast's stamp stands (the same place `BlastFx` puts it). */
  private _stampAt(): { x: number; y: number } {
    return {
      x: view.portrait ? view.centreX : view.left + view.width * 0.24,
      y: view.top + view.height * (view.portrait ? 0.56 : 0.42),
    };
  }

  private _halo(light: boolean): void {
    const sc = this._scene;
    const at = this._stampAt();
    const ms = FIRST_BLAST.haloMs;
    const glow = sc.add.image(at.x, at.y, LESSON_ART.dot).setDepth(DEPTH).setTint(GOLD);
    glow.setBlendMode(Phaser.BlendModes.ADD).setScale(0.5).setAlpha(0.95);
    sc.tweens.add({ targets: glow, scale: 7, duration: ms * 0.35, ease: 'Back.Out' });
    sc.tweens.add({
      targets: glow,
      alpha: 0,
      delay: ms * 0.55,
      duration: ms * 0.45,
      onComplete: () => glow.destroy(),
    });
    const rays = sc.add
      .image(at.x, at.y, LESSON_ART.rays)
      .setDepth(DEPTH - 0.1)
      .setTint(GOLD);
    rays.setScale(0.4).setAlpha(0.85);
    sc.tweens.add({ targets: rays, scale: 2.6, rotation: 0.6, duration: ms, ease: 'Quad.Out' });
    sc.tweens.add({
      targets: rays,
      alpha: 0,
      delay: ms * 0.5,
      duration: ms * 0.5,
      onComplete: () => rays.destroy(),
    });
    for (let i = 0; i < (light ? 1 : 2); i++) {
      const ring = sc.add.image(at.x, at.y, LESSON_ART.ring).setDepth(DEPTH + 0.1);
      ring
        .setTint(i === 0 ? GOLD : CLOUD)
        .setScale(0.4)
        .setAlpha(0.9);
      sc.tweens.add({
        targets: ring,
        scale: 3.4 + i,
        alpha: 0,
        delay: i * 140,
        duration: 620,
        ease: 'Quad.Out',
        onComplete: () => ring.destroy(),
      });
    }
  }

  destroy(): void {
    this._busyUntil = -1;
  }
}
