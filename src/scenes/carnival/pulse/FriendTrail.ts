/**
 * The next-friend trail, wordless: a short row of pips at the top (one per wave of this place and a
 * bigger one for the boss) leading to the caged friend's face in a gold frame. A pip lights with a pop
 * as each wave is cleared, so the player sees how near the free-your-friend moment is; the face bounces
 * when only the boss is left. Hidden while the boss fights (his bar has the top) and in the cage finale.
 */

import Phaser from 'phaser';

import { view } from '../../../utils/view';
import { singerPicture } from '../win/winKeys';
import { TRAIL } from './pulse.data';
import { PULSE_ART } from './pulseArt';

type Img = Phaser.GameObjects.Image;
/** The baked face's size, px. */
const FACE_PX = 128;

/** The caged friend's head and shoulders, cut into a round picture once (no mask drawn per frame); null until the picture is in. */
export function bakeFace(scene: Phaser.Scene, placeId: string): string | null {
  const src = singerPicture(placeId).key;
  const key = `pulse_face_${placeId}`;
  if (scene.textures.exists(key)) return key;
  if (!scene.textures.exists(src)) return null;
  const img = scene.textures.get(src).getSourceImage() as CanvasImageSource & {
    width: number;
    height: number;
  };
  const tex = scene.textures.createCanvas(key, FACE_PX, FACE_PX);
  if (!tex || !img.width) return null;
  const c = tex.getContext();
  c.save();
  c.beginPath();
  c.arc(FACE_PX / 2, FACE_PX / 2, FACE_PX / 2, 0, Math.PI * 2);
  c.clip();
  // The top part of the whole-body picture: a square as wide as the picture's middle, from near its top.
  const side = Math.min(img.width * 0.78, img.height * 0.62);
  const sx = (img.width - side) / 2;
  const sy = img.height * 0.04;
  c.drawImage(img, sx, sy, side, side, 0, 0, FACE_PX, FACE_PX);
  c.restore();
  tex.refresh();
  return key;
}
const k = (): 'portrait' | 'landscape' => (view.portrait ? 'portrait' : 'landscape');
/** The boss's pip is this much bigger. */
const BOSS_PIP = 1.35;

export class FriendTrail {
  private readonly _box: Phaser.GameObjects.Container;
  private readonly _pips: Img[] = [];
  private readonly _dots: Img[] = [];
  private readonly _frame: Img;
  private _face: Img | null = null;
  private _lit = -1;
  private _shown = true;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _placeId: string,
    pips: number,
  ) {
    this._box = _scene.add.container(0, 0).setDepth(TRAIL.depth);
    for (let i = 0; i < pips - 1; i++) {
      for (let d = 1; d <= 2; d++) this._dots.push(_scene.add.image(0, 0, PULSE_ART.pipOff));
    }
    for (let i = 0; i < pips; i++) this._pips.push(_scene.add.image(0, 0, PULSE_ART.pipOff));
    this._frame = _scene.add.image(0, 0, PULSE_ART.frame);
    this._box.add([...this._dots, ...this._pips, this._frame]);
    this._layout();
  }

  /** Lays it out for the view (called on build; the scene restarts when the phone turns). */
  private _layout(): void {
    const o = k();
    const pr = TRAIL.pipR[o];
    const fr = TRAIL.faceR[o];
    const gap = TRAIL.gapPx[o];
    const n = this._pips.length;
    const w = n * gap + fr;
    this._box.setPosition(view.centreX + TRAIL.xPx[o], view.top + TRAIL.yPx[o]);
    const x0 = -w / 2 + pr;
    this._pips.forEach((p, i) => {
      const r = i === n - 1 ? pr * BOSS_PIP : pr;
      p.setPosition(x0 + i * gap, 0).setScale(r / 26);
    });
    this._dots.forEach((d, j) => {
      const i = Math.floor(j / 2);
      const f = (j % 2) + 1;
      d.setPosition(x0 + i * gap + (gap * f) / 3, 0)
        .setScale((pr * 0.32) / 26)
        .setAlpha(0.8);
    });
    const fx = x0 + (n - 1) * gap + pr * BOSS_PIP + fr * 0.9;
    this._frame.setPosition(fx, 0).setScale(fr / 58);
    this._dressFace();
  }

  private _dressFace(): void {
    if (this._face) return;
    const key = bakeFace(this._scene, this._placeId);
    if (!key) return;
    const fr = TRAIL.faceR[k()];
    const img = this._scene.add.image(this._frame.x, 0, key).setScale((fr * 0.8 * 2) / FACE_PX);
    this._face = img;
    this._box.add(img);
  }

  /** `lit` pips of the trail are lit now; `visible`: it shows. */
  update(lit: number, visible: boolean): void {
    if (!this._face) this._dressFace();
    if (visible !== this._shown) {
      this._shown = visible;
      this._scene.tweens.killTweensOf(this._box);
      this._scene.tweens.add({ targets: this._box, alpha: visible ? 1 : 0, duration: 260 });
    }
    if (lit === this._lit) return;
    const before = this._lit;
    this._lit = lit;
    this._pips.forEach((p, i) => {
      const on = i < lit;
      p.setTexture(on ? PULSE_ART.pipOn : PULSE_ART.pipOff);
      if (!on || i < before || before < 0) return;
      const s = p.scale;
      this._scene.tweens.add({
        targets: p,
        scale: { from: s * 2, to: s },
        duration: TRAIL.popMs,
        ease: 'Back.Out',
      });
    });
    this._dots.forEach((d, j) =>
      d.setTexture(Math.floor(j / 2) < lit - 1 ? PULSE_ART.pipOn : PULSE_ART.pipOff),
    );
    if (before >= 0 && lit >= this._pips.length - 1 && lit > before) this._bounceFace();
  }

  private _bounceFace(): void {
    const t = [this._frame, this._face].filter((x): x is Img => !!x);
    for (const o of t) {
      const s = o.scale;
      this._scene.tweens.add({
        targets: o,
        scale: { from: s * 1.35, to: s },
        duration: 420,
        ease: 'Back.Out',
      });
    }
  }

  destroy(): void {
    this._scene.tweens.killTweensOf([this._box, ...this._pips, this._frame]);
    this._box.destroy();
  }
}
