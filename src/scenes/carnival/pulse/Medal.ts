/**
 * The milestone medal, wordless: a gold medal with ribbons drops in at the top of the play area, five pips
 * round its top (one per milestone) light up to this one (the new pip pops), the gift's pictogram sits
 * in its middle, confetti bursts, then it shrinks away. One container of baked pictures, reused.
 */

import Phaser from 'phaser';

import { lightFx } from '../../../systems/lightFx';
import { view } from '../../../utils/view';
import type { CarnivalFx } from '../CarnivalFx';
import { MEDAL, MILESTONES } from './pulse.data';
import { PULSE_ART, glyphKey, type Glyph } from './pulseArt';

type Img = Phaser.GameObjects.Image;
const k = (): 'portrait' | 'landscape' => (view.portrait ? 'portrait' : 'landscape');

/** The pips sit on an arc over the medal's top, this wide (radians). */
const ARC = Math.PI * 0.9;

export class Medal {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _glow: Img;
  private readonly _face: Img;
  private readonly _glyph: Img;
  private readonly _pips: Img[] = [];

  constructor(private readonly _scene: Phaser.Scene) {
    this._box = _scene.add.container(0, 0).setDepth(MEDAL.depth).setVisible(false);
    this._glow = _scene.add.image(0, 0, PULSE_ART.glow).setBlendMode(Phaser.BlendModes.ADD);
    this._face = _scene.add.image(0, 12, PULSE_ART.medal);
    this._glyph = _scene.add.image(0, 0, glyphKey('coin'));
    this._box.add([this._glow, this._face, this._glyph]);
    for (const _m of MILESTONES) {
      const pip = _scene.add.image(0, 0, PULSE_ART.pipOff);
      this._pips.push(pip);
      this._box.add(pip);
    }
  }

  get showing(): boolean {
    return this._box.visible;
  }

  /** Milestone `index` (0 first) was reached; `glyph` shows what it gives. */
  show(index: number, glyph: Glyph, fx: CarnivalFx): void {
    const s = this._scene;
    const r = MEDAL.r[k()];
    const x = view.centreX;
    const y = view.top + MEDAL.topPx[k()];
    s.tweens.killTweensOf([this._box, ...this._pips, this._glyph]);
    this._box
      .setPosition(x, y - r * 1.6)
      .setScale(0.2)
      .setAlpha(1)
      .setVisible(true)
      .setAngle(-8);
    // The medal picture is 256 wide for a radius of 118.
    this._face.setScale(r / 118).setY(r * 0.1);
    this._glow.setScale((r * 3.2) / 128).setAlpha(0.7);
    this._glyph.setTexture(glyphKey(glyph)).setScale((r * 1.05) / 128);
    const pr = Math.max(9, r * 0.2);
    this._pips.forEach((p, i) => {
      const a = -Math.PI / 2 - ARC / 2 + (ARC * i) / Math.max(1, this._pips.length - 1);
      const lit = i < index;
      p.setTexture(lit ? PULSE_ART.pipOn : PULSE_ART.pipOff)
        .setPosition(Math.cos(a) * r * 1.08, Math.sin(a) * r * 1.08 + r * 0.1)
        .setScale(pr / 26);
    });
    s.tweens.add({
      targets: this._box,
      y,
      scale: 1,
      angle: 0,
      duration: MEDAL.inMs,
      ease: 'Back.Out',
    });
    const now = this._pips[index];
    if (now)
      s.time.delayedCall(MEDAL.inMs, () => {
        now.setTexture(PULSE_ART.pipOn);
        s.tweens.add({
          targets: now,
          scale: { from: (pr / 26) * 2.2, to: pr / 26 },
          duration: 300,
          ease: 'Back.Out',
        });
        fx.ring(x + now.x, y + now.y, 0.6, 0xffc93c);
      });
    s.tweens.add({
      targets: this._glyph,
      scale: { from: this._glyph.scale * 0.4, to: this._glyph.scale },
      delay: MEDAL.inMs * 0.6,
      duration: 260,
      ease: 'Back.Out',
    });
    const n = lightFx() ? MEDAL.confetti[1] : MEDAL.confetti[0];
    fx.confetti(x, y - r * 0.3, n);
    fx.ring(x, y, 1.3, 0xffc93c);
    s.tweens.add({
      targets: this._box,
      scale: 0.3,
      alpha: 0,
      y: y - r,
      delay: MEDAL.inMs + MEDAL.holdMs,
      duration: MEDAL.outMs,
      ease: 'Quad.In',
      onComplete: () => this._box.setVisible(false),
    });
  }

  destroy(): void {
    this._scene.tweens.killTweensOf([this._box, ...this._pips, this._glyph]);
    this._box.destroy();
  }
}
