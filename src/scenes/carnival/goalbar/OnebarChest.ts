/**
 * The prize at the goal bar's right end (owner, 2026-12-29: "release the creature, get a gun"): a painted
 * treasure chest with the next launcher's ring rising out of it (the ring is the launcher shop's, drawn
 * where `launcherLayout` puts it). Shut and calm while the launcher is being saved for, it hops as each
 * padlock breaks, glows and bobs when the launcher can be had, twinkles now and then, and stands open for a
 * moment as it is handed over. Wordless; two painted pictures loaded behind the play, a baked box until
 * they are in; nothing is drawn per frame.
 */

import Phaser from 'phaser';

import { LOW_POWER } from '../../../config';
import { bakeGraphicsRect } from '../../../utils/bake';
import { COLOUR } from '../../../utils/colour';
import { ART } from '../carnivalArt';
import { GB_KEYS } from './goalbarArt';
import { ONEBAR as O } from './onebar.data';
import { chestLook, hopsDue, type Slot } from './onebarRules';
import { slotState } from './onebarState';

const STAND_IN = 'ob_chest_standin';

export class OnebarChest {
  private readonly _img: Phaser.GameObjects.Image;
  private readonly _glow: Phaser.GameObjects.Image;
  private readonly _spark: Phaser.GameObjects.Image;
  private _t = 0;
  private _hopMs = 0;
  private _seenHops = 0;

  constructor(
    private readonly _scene: Phaser.Scene,
    private readonly _slot: Slot,
  ) {
    for (const k of ['closed', 'open'] as const)
      if (!_scene.textures.exists(O.chestKey[k])) _scene.load.image(O.chestKey[k], O.chestPath[k]);
    if (!_scene.load.isLoading()) _scene.load.start();
    bakeGraphicsRect(_scene, STAND_IN, 60, 54, (g) => {
      g.fillStyle(COLOUR.ink, 1).fillRoundedRect(-58, -48, 116, 96, 14);
      g.fillStyle(0x9a5b2a, 1).fillRoundedRect(-52, -42, 104, 84, 10);
      g.fillStyle(COLOUR.sunnyGold, 1).fillRect(-8, -42, 16, 84);
    });
    this._img = _scene.add.image(0, 0, STAND_IN).setDepth(O.depth).setVisible(false);
    this._glow = _scene.add
      .image(0, 0, ART.glow)
      .setDepth(O.depth - 1)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(COLOUR.sunnyGold)
      .setVisible(false);
    this._spark = _scene.add
      .image(0, 0, GB_KEYS.star)
      .setDepth(O.depth + 3)
      .setTintFill(0xffffff)
      .setVisible(false);
  }

  /** One frame: `pose` is where the bar's root stands (a lesson moves and scales it), `alpha` the bar's own fade. */
  update(dtMs: number, pose: { dx: number; dy: number; s: number }, alpha: number): void {
    const st = slotState;
    this._t += dtMs;
    st.openMs = Math.max(0, st.openMs - dtMs);
    if (hopsDue(this._seenHops, st.hops) > 0) this._hopMs = O.hopMs;
    this._seenHops = st.hops;
    this._hopMs = Math.max(0, this._hopMs - dtMs);
    const look = chestLook(st.share, st.openMs);
    const a = st.hold ? alpha : st.fade;
    const vis = a > 0.02;
    const key = look === 'open' ? O.chestKey.open : O.chestKey.closed;
    const have = this._scene.textures.exists(key);
    this._img.setVisible(vis);
    this._glow.setVisible(vis && look !== 'shut');
    this._spark.setVisible(vis && !LOW_POWER && look !== 'open');
    if (!vis) return;
    if (have && this._img.texture.key !== key) this._img.setTexture(key);
    const c = this._slot.chest;
    const hop = Math.sin((this._hopMs / O.hopMs) * Math.PI) * O.hopPx;
    const bob = look === 'ready' ? Math.sin(this._t / 180) * 3 : 0;
    const w = c.w * pose.s;
    this._img
      .setAlpha(a)
      .setPosition(pose.dx + c.x * pose.s, pose.dy + (c.y - hop - bob) * pose.s)
      .setScale(w / this._img.frame.width);
    this._glow
      .setAlpha(a * (look === 'open' ? 0.7 : 0.45 + 0.2 * Math.sin(this._t / 220)))
      .setPosition(this._img.x, this._img.y - w * 0.1)
      .setScale((w * 1.5) / 240);
    const tw = (this._t % O.twinkleMs) / O.twinkleMs;
    const k = tw < 0.25 ? Math.sin((tw / 0.25) * Math.PI) : 0;
    this._spark
      .setAlpha(a * k)
      .setScale(0.9 * k * pose.s)
      .setRotation(tw * 6)
      .setPosition(this._img.x + w * 0.3, this._img.y - w * 0.28);
  }

  destroy(): void {
    this._img.destroy();
    this._glow.destroy();
    this._spark.destroy();
  }
}
